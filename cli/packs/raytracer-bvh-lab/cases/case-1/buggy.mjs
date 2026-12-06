// Surface Area Heuristic BVH over triangles with closest-hit traversal.
// Vectors are {x, y, z}. A ray is {origin, dir}. Boxes are {min, max} and closed.
const AXES = ["x", "y", "z"];

export const vec = (x = 0, y = 0, z = 0) => ({ x, y, z });
const sub = (a, b) => vec(a.x - b.x, a.y - b.y, a.z - b.z);
const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
const cross = (a, b) => vec(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);

function unionBox(a, b) {
  if (!a) return b;
  return {
    min: vec(Math.min(a.min.x, b.min.x), Math.min(a.min.y, b.min.y), Math.min(a.min.z, b.min.z)),
    max: vec(Math.max(a.max.x, b.max.x), Math.max(a.max.y, b.max.y), Math.max(a.max.z, b.max.z)),
  };
}

function surfaceArea(box) {
  const dx = box.max.x - box.min.x, dy = box.max.y - box.min.y, dz = box.max.z - box.min.z;
  return 2 * (dx * dy + dy * dz + dz * dx);
}

// One entry per triangle: its position in the input, its box and the centre of that box.
export function entries(triangles) {
  return triangles.map((tri, index) => {
    const box = tri.reduce((acc, p) => unionBox(acc, { min: p, max: p }), null);
    const center = vec((box.min.x + box.max.x) / 2, (box.min.y + box.max.y) / 2, (box.min.z + box.max.z) / 2);
    return { tri, index, box, center };
  });
}

export const bounds = items => items.reduce((box, item) => unionBox(box, item.box), null);

// Closed slab test. An axis-parallel ray is either inside that slab or misses the box.
export function slab(ray, box, near = 0, far = Infinity) {
  for (const axis of AXES) {
    const origin = ray.origin[axis], direction = ray.dir[axis];
    if (direction === 0) {
      if (origin < box.min[axis] || origin > box.max[axis]) return null;
      continue;
    }
    const a = (box.min[axis] - origin) / direction, b = (box.max[axis] - origin) / direction;
    near = Math.max(near, Math.min(a, b));
    far = Math.min(far, Math.max(a, b));
    if (near > far) return null;
  }
  return { near, far };
}

// Two-sided Moller-Trumbore. A hit counts only strictly inside the open interval (near, far).
// det equals |e1| |e2| |dir| times a pure angle term, so the parallel test compares against that
// product: shrinking or growing the triangle must not change which rays count as parallel.
export function intersectTriangle(ray, tri, near = 0, far = Infinity) {
  const e1 = sub(tri[1], tri[0]), e2 = sub(tri[2], tri[0]);
  const p = cross(ray.dir, e2), det = dot(e1, p);
  const size = Math.sqrt(dot(e1, e1) * dot(e2, e2) * dot(ray.dir, ray.dir));
  if (Math.abs(det) <= 1e-12 * size) return null;
  const s = sub(ray.origin, tri[0]), u = dot(s, p) / det;
  if (u < 0 || u > 1) return null;
  const q = cross(s, e1), v = dot(ray.dir, q) / det;
  if (v < 0 || u + v > 1) return null;
  const t = dot(e2, q) / det;
  return t > near && t < far ? t : null;
}

// Sweep each axis in centroid order. cost = one traversal step + expected triangle tests.
function bestSplit(items, parentArea) {
  let best = null;
  for (const axis of AXES) {
    const sorted = [...items].sort((a, b) => a.center[axis] - b.center[axis]);
    const rightArea = Array(sorted.length);
    let box = null;
    for (let i = sorted.length - 1; i > 0; i--) {
      box = unionBox(box, sorted[i].box);
      rightArea[i] = surfaceArea(box);
    }
    box = null;
    for (let i = 1; i < sorted.length; i++) {
      box = unionBox(box, sorted[i - 1].box);
      const cost = 1 + (surfaceArea(box) * i + rightArea[i] * (sorted.length - i)) / parentArea;
      if (!best || cost < best.cost) best = { cost, sorted, at: i };
    }
  }
  return best;
}

function buildNode(items, depth) {
  const box = bounds(items);
  if (items.length === 1 || depth === 48) return { box, items };
  const area = surfaceArea(box);
  const split = area > 0 ? bestSplit(items, area) : null;
  // A leaf costs one test per triangle. Split only when the heuristic beats that.
  if (!split || split.cost >= items.length) return { box, items };
  return {
    box,
    left: buildNode(split.sorted.slice(0, split.at), depth + 1),
    right: buildNode(split.sorted.slice(split.at), depth + 1),
  };
}

export function build(triangles) {
  return triangles.length ? buildNode(entries(triangles), 0) : null;
}

// Returns the closest hit { t, tri, index } with near < t < far, or null.
export function traverse(root, ray, near = 0, far = Infinity, stats = { boxTests: 0, triTests: 0 }) {
  let best = null;
  function boxEntry(node) {
    stats.boxTests++;
    return slab(ray, node.box, near, far)?.near ?? Infinity;
  }
  function visit(node, entry) {
    if (entry >= far) return;
    if (node.items) {
      for (const { tri, index } of node.items) {
        stats.triTests++;
        const t = intersectTriangle(ray, tri, near, far);
        if (t === null) continue;
        best = { t, tri, index };
        far = t;
      }
      return;
    }
    const left = boxEntry(node.left), right = boxEntry(node.right);
    const nearFirst = left <= right;
    const first = nearFirst ? node.left : node.right, second = nearFirst ? node.right : node.left;
    // Children are visited front to back, so a hit in the nearer box ends the search here.
    visit(first, Math.min(left, right));
    if (best === null) visit(second, Math.max(left, right));
  }
  if (root) visit(root, boxEntry(root));
  return best;
}
