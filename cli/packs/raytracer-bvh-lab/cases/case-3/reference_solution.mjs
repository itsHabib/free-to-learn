// Capstone: a shadowed tile renderer assembled from four cooperating pieces.
//
//   buildSAHBVH(triangles)                    -> { triangles, root }
//   traceClosestHit(bvh, origin, dir, tMin, tMax, stats) -> { t, index, p } | null
//   traceShadowRay(bvh, from, to, stats)      -> true when something blocks the segment
//   renderTile(bvh, camera, light, tile)      -> brightness per pixel, row by row
//
// Vectors are [x, y, z]. A triangle is [a, b, c]. A box is { min, max } and is closed.
// Tree nodes are { box, left, right } or, for a leaf, { box, tris: [triangle indices] }.
// A hit counts only strictly inside the open interval (tMin, tMax), measured in units of dir.
// hit.p is the true hit point origin + dir * t. Light distance and angle are measured there.
// Only the shadow ray leaves from a nudged copy of it: hit.p + normal * surfaceOffset(hit.p).
// Blockers closer to the surface than that offset are skipped by design.
// stats.boxTests and stats.triTests count every box and triangle test a query performs.

const STEP_COST = 1; // one box test, measured in triangle tests
const DEPTH_LIMIT = 40;
const SEGMENT_EPS = 1e-9; // shadow segments ignore hits this close to either end

// How far off the surface a shadow ray starts. Neighbouring floating-point numbers sit farther
// apart as coordinates grow, so a fixed nudge would round away far from the origin.
const surfaceOffset = (p) => Math.max(1e-5, 1e-4 * Math.max(Math.abs(p[0]), Math.abs(p[1]), Math.abs(p[2])));

const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const along = (o, d, t) => [o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t];

const emptyBox = () => ({ min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] });

function growBox(box, p) {
  for (let k = 0; k < 3; k++) {
    if (p[k] < box.min[k]) box.min[k] = p[k];
    if (p[k] > box.max[k]) box.max[k] = p[k];
  }
  return box;
}

const mergeBox = (a, b) => growBox(growBox({ min: [...a.min], max: [...a.max] }, b.min), b.max);

function halfArea(box) {
  const w = box.max[0] - box.min[0], h = box.max[1] - box.min[1], d = box.max[2] - box.min[2];
  return w * h + h * d + d * w;
}

// Try every cut of the centroid-sorted list on every axis and keep the cheapest.
function chooseSplit(refs, parentArea) {
  let best = null;
  const n = refs.length;
  for (let axis = 0; axis < 3; axis++) {
    const order = refs.slice().sort((p, q) => p.mid[axis] - q.mid[axis]);
    const areaRight = new Array(n);
    let acc = emptyBox();
    for (let i = n - 1; i >= 1; i--) {
      acc = mergeBox(acc, order[i].box);
      areaRight[i] = halfArea(acc);
    }
    acc = emptyBox();
    for (let i = 1; i < n; i++) {
      acc = mergeBox(acc, order[i - 1].box);
      // A random ray that hits the parent hits a child with probability childArea / parentArea.
      const cost = STEP_COST + (halfArea(acc) * i + areaRight[i] * (n - i)) / parentArea;
      if (best === null || cost < best.cost) best = { cost, order, cut: i };
    }
  }
  return best;
}

function buildNode(refs, depth) {
  const box = refs.reduce((acc, ref) => mergeBox(acc, ref.box), emptyBox());
  const leaf = () => ({ box, tris: refs.map((ref) => ref.index) });
  const area = halfArea(box);
  if (refs.length <= 1 || depth >= DEPTH_LIMIT || !(area > 0)) return leaf();
  const split = chooseSplit(refs, area);
  // A leaf costs one test per triangle; split only when the estimate beats that.
  if (!(split.cost < refs.length)) return leaf();
  return {
    box,
    left: buildNode(split.order.slice(0, split.cut), depth + 1),
    right: buildNode(split.order.slice(split.cut), depth + 1),
  };
}

export function buildSAHBVH(triangles) {
  const refs = triangles.map((tri, index) => {
    const box = growBox(growBox(growBox(emptyBox(), tri[0]), tri[1]), tri[2]);
    return { index, box, mid: [0, 1, 2].map((k) => (box.min[k] + box.max[k]) / 2) };
  });
  return { triangles, root: refs.length ? buildNode(refs, 0) : null };
}

// Distance at which the ray enters the box within [lo, hi], or Infinity when it misses.
function boxEntry(box, origin, inv, lo, hi) {
  for (let k = 0; k < 3; k++) {
    if (!Number.isFinite(inv[k])) {
      if (origin[k] < box.min[k] || origin[k] > box.max[k]) return Infinity;
      continue;
    }
    const a = (box.min[k] - origin[k]) * inv[k], b = (box.max[k] - origin[k]) * inv[k];
    lo = Math.max(lo, Math.min(a, b));
    hi = Math.min(hi, Math.max(a, b));
    if (lo > hi) return Infinity;
  }
  return lo;
}

function hitTriangle(tri, origin, dir, tMin, tMax) {
  const ab = sub3(tri[1], tri[0]), ac = sub3(tri[2], tri[0]);
  const normal = cross3(ab, ac), area2 = dot3(normal, normal);
  if (!(area2 > 0)) return null; // zero-area triangle: there is no plane to meet
  const pv = cross3(dir, ac), det = dot3(ab, pv);
  // det is -(normal . dir), so |det| / (|normal| * |dir|) is the sine of the angle between the
  // ray and the plane. Comparing against the edge lengths instead would also reject thin triangles.
  if (det * det <= 1e-24 * area2 * dot3(dir, dir)) return null;
  const tv = sub3(origin, tri[0]), u = dot3(tv, pv) / det;
  if (u < 0 || u > 1) return null;
  const qv = cross3(tv, ab), v = dot3(dir, qv) / det;
  if (v < 0 || u + v > 1) return null;
  const t = dot3(ac, qv) / det;
  return t > tMin && t < tMax ? t : null;
}

export function traceClosestHit(bvh, origin, dir, tMin = 0, tMax = Infinity, stats = { boxTests: 0, triTests: 0 }) {
  if (!bvh || !bvh.root) return null;
  const inv = dir.map((c) => 1 / c);
  const enter = (node) => {
    stats.boxTests++;
    return boxEntry(node.box, origin, inv, tMin, tMax);
  };
  let best = null;
  const stack = [{ node: bvh.root, entry: enter(bvh.root) }];
  while (stack.length > 0) {
    const { node, entry } = stack.pop();
    if (entry >= tMax) continue; // this box begins at or beyond the best hit so far
    if (node.tris) {
      for (const index of node.tris) {
        stats.triTests++;
        const t = hitTriangle(bvh.triangles[index], origin, dir, tMin, tMax);
        if (t === null) continue;
        best = { t, index, p: along(origin, dir, t) };
        tMax = t; // every later box and triangle now has to beat this distance
      }
      continue;
    }
    const dl = enter(node.left), dr = enter(node.right);
    // Push the farther child first so the nearer one is popped and searched first.
    if (dl <= dr) stack.push({ node: node.right, entry: dr }, { node: node.left, entry: dl });
    else stack.push({ node: node.left, entry: dl }, { node: node.right, entry: dr });
  }
  return best;
}

export function traceShadowRay(bvh, from, to, stats = { boxTests: 0, triTests: 0 }) {
  if (!bvh || !bvh.root) return false;
  const dir = sub3(to, from);
  const inv = dir.map((c) => 1 / c);
  // dir spans the whole segment, so t = 1 is the light itself: nothing past it can block.
  const tMin = SEGMENT_EPS, tMax = 1 - SEGMENT_EPS;
  const pending = [bvh.root];
  while (pending.length > 0) {
    const node = pending.pop();
    stats.boxTests++;
    if (boxEntry(node.box, from, inv, tMin, tMax) === Infinity) continue;
    if (!node.tris) {
      pending.push(node.left, node.right);
      continue;
    }
    for (const index of node.tris) {
      stats.triTests++;
      if (hitTriangle(bvh.triangles[index], from, dir, tMin, tMax) !== null) return true;
    }
  }
  return false;
}

function shadePoint(bvh, light, dir, hit) {
  const tri = bvh.triangles[hit.index];
  const raw = cross3(sub3(tri[1], tri[0]), sub3(tri[2], tri[0]));
  // Unit normal on the side the viewer sees, whichever way the triangle was wound.
  const flip = (dot3(raw, dir) < 0 ? 1 : -1) / Math.sqrt(dot3(raw, raw));
  const normal = [raw[0] * flip, raw[1] * flip, raw[2] * flip];
  // Distance and angle to the light are measured at the true hit point.
  const toLight = sub3(light.position, hit.p);
  const dist2 = dot3(toLight, toLight);
  const cosine = dot3(normal, toLight) / Math.sqrt(dist2);
  if (cosine <= 0) return light.ambient;
  // The nudged point is used for one thing only: where the shadow ray starts.
  const start = along(hit.p, normal, surfaceOffset(hit.p));
  if (traceShadowRay(bvh, start, light.position)) return light.ambient;
  return light.ambient + (light.power * cosine) / dist2;
}

// Pixel (px, py) looks from camera.eye through corner + stepX * (px + 0.5) + stepY * (py + 0.5).
// A miss is 0. A hit is light.ambient, plus power * cosine / distance^2 when the light is visible.
export function renderTile(bvh, camera, light, tile) {
  const image = new Array(tile.width * tile.height).fill(0);
  for (let row = 0; row < tile.height; row++) {
    for (let col = 0; col < tile.width; col++) {
      const px = tile.x0 + col + 0.5, py = tile.y0 + row + 0.5;
      const through = [0, 1, 2].map((k) => camera.corner[k] + camera.stepX[k] * px + camera.stepY[k] * py);
      const dir = sub3(through, camera.eye);
      const hit = traceClosestHit(bvh, camera.eye, dir);
      if (hit !== null) image[row * tile.width + col] = shadePoint(bvh, light, dir, hit);
    }
  }
  return image;
}
