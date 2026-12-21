(async () => {
"use strict";
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res, err) => function() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};

// raytracer-core.js
function sphereQuadratic(r, s) {
  let oc = sub(r.origin, s.center), a = dot(r.dir, r.dir), b = 2 * dot(oc, r.dir), c = dot(oc, oc) - s.radius * s.radius, disc = b * b - 4 * a * c;
  if (disc < 0) return { a, b, c, disc, t0: NaN, t1: NaN };
  let sq = Math.sqrt(disc);
  return { a, b, c, disc, t0: (-b - sq) / (2 * a), t1: (-b + sq) / (2 * a) };
}
function intersectSphere(r, s, tMin = 1e-4, tMax = 1 / 0) {
  let q = sphereQuadratic(r, s);
  if (q.disc < 0) return null;
  for (let t of [q.t0, q.t1])
    if (t > tMin && t < tMax) return t;
  return null;
}
function intersectTriangle(r, tri, tMin = 1e-4, tMax = 1 / 0) {
  let e1 = sub(tri.b, tri.a), e2 = sub(tri.c, tri.a), p = cross(r.dir, e2), det = dot(e1, p);
  if (Math.abs(det) < 1e-12) return null;
  let inv = 1 / det, s = sub(r.origin, tri.a), u = dot(s, p) * inv;
  if (u < 0 || u > 1) return null;
  let q = cross(s, e1), v = dot(r.dir, q) * inv;
  if (v < 0 || u + v > 1) return null;
  let t = dot(e2, q) * inv;
  return t > tMin && t < tMax ? t : null;
}
function refract(v, n, eta) {
  let cosI = -dot(v, n), sin2T = eta * eta * (1 - cosI * cosI);
  if (sin2T > 1) return null;
  let cosT = Math.sqrt(1 - sin2T);
  return add(scale(v, eta), scale(n, eta * cosI - cosT));
}
function schlick(cosTheta, ior) {
  let r0 = (1 - ior) / (1 + ior);
  return r0 = r0 * r0, r0 + (1 - r0) * Math.pow(1 - cosTheta, 5);
}
function blinnPhong(n, l, v, shininess) {
  let h = normalize(add(l, v));
  return Math.pow(Math.max(0, dot(n, h)), shininess);
}
function defaultOptions(opts = {}) {
  return {
    tMin: 1e-4,
    // where a ray is allowed to start counting hits
    maxDepth: 4,
    // mirror/glass bounce limit
    shadows: !0,
    specular: !0,
    precision: "f64",
    // 'f32' rounds hit points to 32-bit floats
    samples: 1,
    // samples per pixel
    sampling: "center",
    // 'center' | 'random' | 'stratified'
    seed: 1,
    accel: null,
    // optional BVH for triangles: { hit(ray,tMin,tMax) }
    stats: null,
    // optional counter object
    ...opts
  };
}
function hitScene(scene, r, tMin, tMax, o) {
  let best = null;
  for (let s of scene.spheres || []) {
    let t = intersectSphere(r, s, tMin, tMax);
    if (o && o.stats && o.stats.sphereTests++, t !== null && (best === null || t < best.t)) {
      let p = o && o.precision === "f32" ? f32(pointAt(r, t)) : pointAt(r, t);
      best = { t, p, n: sphereNormal(s, p), material: s.material, object: s };
    }
  }
  if (o && o.accel) {
    let h = o.accel.hit(r, tMin, best ? best.t : tMax, o.stats);
    h && (best = h);
  } else
    for (let tri of scene.triangles || []) {
      let t = intersectTriangle(r, tri, tMin, tMax);
      if (o && o.stats && o.stats.triTests++, t !== null && (best === null || t < best.t)) {
        let p = pointAt(r, t);
        best = { t, p, n: triangleNormal(tri), material: tri.material, object: tri };
      }
    }
  return best;
}
function litBySun(scene, p, o) {
  if (!o.shadows) return !0;
  let shadowRay = ray(p, scene.light.dir), h = hitScene(scene, shadowRay, o.tMin, 1 / 0, o);
  return o.stats && o.stats.shadowRays++, h && o.stats && h.t < 1e-3 && o.stats.selfHits++, h === null;
}
function skyColor(scene, dir) {
  let t = 0.5 * (dir.y + 1), a = scene.sky?.bottom || vec(1, 1, 1), b = scene.sky?.top || vec(0.6, 0.75, 1);
  return add(scale(a, 1 - t), scale(b, t));
}
function shade(scene, r, o, depth = 0) {
  let hit = hitScene(scene, r, o.tMin, 1 / 0, o);
  if (!hit) return skyColor(scene, r.dir);
  let m = hit.material, n = hit.n, outside = dot(r.dir, n) < 0;
  if (outside || (n = neg(n)), m.kind === "mirror" && depth < o.maxDepth) {
    let bounced = ray(hit.p, reflect(r.dir, n));
    return mulv(m.color, shade(scene, bounced, o, depth + 1));
  }
  if (m.kind === "glass" && depth < o.maxDepth) {
    let eta = outside ? 1 / m.ior : m.ior, cosI = Math.min(1, -dot(r.dir, n)), refracted = refract(r.dir, n, eta), kr = refracted === null ? 1 : o.fresnel === !1 ? 0 : schlick(cosI, m.ior), col = vec(0, 0, 0);
    return kr > 0 && (col = add(col, scale(shade(scene, ray(hit.p, reflect(r.dir, n)), o, depth + 1), kr))), kr < 1 && (col = add(col, scale(shade(scene, ray(hit.p, refracted), o, depth + 1), 1 - kr))), mulv(m.color, col);
  }
  let l = scene.light.dir, lit = litBySun(scene, hit.p, o) ? 1 : 0, diffuse = lambert(n, l) * lit, ambient = scene.ambient ?? 0.08, c = scale(m.color, ambient + diffuse * (scene.light.intensity ?? 1));
  if (o.specular && m.specular > 0 && lit) {
    let spec = blinnPhong(n, l, neg(r.dir), m.shininess) * m.specular;
    c = add(c, vec(spec, spec, spec));
  }
  return c;
}
function makeCamera(opts = {}) {
  let pos = opts.position || vec(0, 1, 5), look = opts.lookAt || vec(0, 0.5, 0), fov = opts.fov || 50, forward = normalize(sub(look, pos)), right = normalize(cross(forward, vec(0, 1, 0))), up = cross(right, forward), scaleY = Math.tan(fov * Math.PI / 360);
  return { pos, forward, right, up, scaleY };
}
function cameraRay(cam, px, py, w, h, sx = 0.5, sy = 0.5) {
  let aspect = w / h, u = (px + sx) / w * 2 - 1, v = 1 - (py + sy) / h * 2, dir = normalize(add(add(cam.forward, scale(cam.right, u * cam.scaleY * aspect)), scale(cam.up, v * cam.scaleY)));
  return ray(cam.pos, dir);
}
function mulberry32(seed) {
  let a = seed >>> 0;
  return function() {
    a = a + 1831565813 >>> 0;
    let t = a;
    return t = Math.imul(t ^ t >>> 15, t | 1), t ^= t + Math.imul(t ^ t >>> 7, t | 61), ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function sampleOffsets(mode, samples, rnd) {
  if (mode === "center" || samples === 1) return [[0.5, 0.5]];
  if (mode === "random") return Array.from({ length: samples }, () => [rnd(), rnd()]);
  let n = Math.max(1, Math.round(Math.sqrt(samples))), out = [];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) out.push([(i + rnd()) / n, (j + rnd()) / n]);
  return out;
}
function clamp01(x) {
  return x < 0 ? 0 : x > 1 ? 1 : x;
}
function render(scene, cam, w, h, opts = {}) {
  let o = defaultOptions(opts), rnd = mulberry32(o.seed), out = new Float32Array(w * h * 3);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let offs = sampleOffsets(o.sampling, o.samples, rnd), acc = vec(0, 0, 0);
      for (let [sx, sy] of offs) acc = add(acc, shade(scene, cameraRay(cam, x, y, w, h, sx, sy), o));
      acc = scale(acc, 1 / offs.length);
      let i = (y * w + x) * 3;
      out[i] = acc.x, out[i + 1] = acc.y, out[i + 2] = acc.z;
    }
  return out;
}
function toRGBA(floats, w, h) {
  let px = new Uint8ClampedArray(w * h * 4);
  for (let i = 0, j = 0; i < floats.length; i += 3, j += 4)
    px[j] = 255 * Math.sqrt(clamp01(floats[i])), px[j + 1] = 255 * Math.sqrt(clamp01(floats[i + 1])), px[j + 2] = 255 * Math.sqrt(clamp01(floats[i + 2])), px[j + 3] = 255;
  return px;
}
function imageDiff(a, b) {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]);
  return s / a.length;
}
function demoScene(opts = {}) {
  return {
    light: { dir: normalize(vec(-0.4, 1, 0.6)), intensity: 1 },
    ambient: 0.08,
    sky: { bottom: vec(1, 1, 1), top: vec(0.55, 0.7, 1) },
    spheres: [
      sphere(vec(0, 0.6, 0), 0.6, material({ color: vec(0.9, 0.35, 0.3), specular: opts.specular ?? 0, shininess: 64 })),
      sphere(vec(0, -1e3, 0), 1e3, material({ color: vec(0.7, 0.72, 0.6) })),
      ...opts.mirror ? [sphere(vec(-1.4, 0.5, -0.4), 0.5, material({ color: vec(0.9, 0.9, 0.95), kind: "mirror" }))] : [],
      ...opts.glass ? [sphere(vec(1.3, 0.5, 0.3), 0.5, material({ color: vec(1, 1, 1), kind: "glass", ior: opts.ior ?? 1.5 }))] : []
    ],
    triangles: opts.triangles || []
  };
}
var vec, add, sub, scale, mulv, dot, cross, length, normalize, neg, f32, ray, pointAt, sphereNormal, triangleNormal, reflect, lambert, sphere, material, init_raytracer_core = __esm({
  "raytracer-core.js"() {
    vec = (x = 0, y = 0, z = 0) => ({ x, y, z }), add = (a, b) => vec(a.x + b.x, a.y + b.y, a.z + b.z), sub = (a, b) => vec(a.x - b.x, a.y - b.y, a.z - b.z), scale = (a, s) => vec(a.x * s, a.y * s, a.z * s), mulv = (a, b) => vec(a.x * b.x, a.y * b.y, a.z * b.z), dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z, cross = (a, b) => vec(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x), length = (a) => Math.sqrt(dot(a, a)), normalize = (a) => {
      let l = length(a);
      return l === 0 ? vec(0, 0, 0) : scale(a, 1 / l);
    }, neg = (a) => vec(-a.x, -a.y, -a.z), f32 = (a) => vec(Math.fround(a.x), Math.fround(a.y), Math.fround(a.z)), ray = (origin, dir) => ({ origin, dir }), pointAt = (r, t) => add(r.origin, scale(r.dir, t));
    sphereNormal = (s, p) => normalize(sub(p, s.center));
    triangleNormal = (tri) => normalize(cross(sub(tri.b, tri.a), sub(tri.c, tri.a))), reflect = (v, n) => sub(v, scale(n, 2 * dot(v, n)));
    lambert = (n, l) => Math.max(0, dot(n, l));
    sphere = (center, radius, material2) => ({ center, radius, material: material2 }), material = (opts = {}) => ({
      color: vec(0.8, 0.8, 0.8),
      kind: "diffuse",
      ior: 1.5,
      specular: 0,
      shininess: 64,
      ...opts
    });
  }
});

// bvh.js
function growBox(box, p) {
  return {
    min: vec(Math.min(box.min.x, p.x), Math.min(box.min.y, p.y), Math.min(box.min.z, p.z)),
    max: vec(Math.max(box.max.x, p.x), Math.max(box.max.y, p.y), Math.max(box.max.z, p.z))
  };
}
function boxSurfaceArea(b) {
  let d = sub(b.max, b.min);
  return d.x < 0 ? 0 : 2 * (d.x * d.y + d.y * d.z + d.z * d.x);
}
function intersectAABB(r, invDir, box, tMin = 0, tMax = 1 / 0, naive = !1) {
  let t0 = tMin, t1 = tMax;
  for (let k of ["x", "y", "z"]) {
    let inv = invDir[k], tNear = (box.min[k] - r.origin[k]) * inv, tFar = (box.max[k] - r.origin[k]) * inv;
    if (tNear > tFar && ([tNear, tFar] = [tFar, tNear]), naive ? (t0 = Math.max(t0, tNear), t1 = Math.min(t1, tFar)) : (tNear > t0 && (t0 = tNear), tFar < t1 && (t1 = tFar)), naive ? !(t0 <= t1) : t1 < t0) return null;
  }
  return { t0, t1 };
}
function buildBVH(triangles, opts = {}) {
  let o = { leafSize: 2, split: "sah", maxDepth: 32, ...opts };
  nextId = 0;
  let items = triangles.map((tri, index) => ({ tri, index, box: triangleBox(tri) })), nodes = [], steps = [];
  return { root: buildNode(items, 0, o, nodes, steps), nodes, steps, triangles };
}
function buildNode(items, depth, o, nodes, steps) {
  let box = emptyBox();
  for (let it of items) box = unionBox(box, it.box);
  let node = { id: nextId++, box, depth, left: null, right: null, items: null, axis: -1, splitPos: null };
  if (nodes.push(node), items.length <= o.leafSize || depth >= o.maxDepth)
    return node.items = items, steps.push({ id: node.id, depth, box, leaf: !0, count: items.length }), node;
  let choice = o.split === "sah" ? sahSplit(items, box) : midpointSplit(items, box);
  return !choice || choice.left.length === 0 || choice.right.length === 0 ? (node.items = items, steps.push({ id: node.id, depth, box, leaf: !0, count: items.length }), node) : (node.axis = choice.axis, node.splitPos = choice.pos, steps.push({ id: node.id, depth, box, leaf: !1, axis: choice.axis, pos: choice.pos, count: items.length, cost: choice.cost ?? null }), node.left = buildNode(choice.left, depth + 1, o, nodes, steps), node.right = buildNode(choice.right, depth + 1, o, nodes, steps), node);
}
function midpointSplit(items, box) {
  let d = sub(box.max, box.min), axisIndex = d.x >= d.y && d.x >= d.z ? 0 : d.y >= d.z ? 1 : 2, k = AXES[axisIndex], pos = (box.min[k] + box.max[k]) / 2, left = items.filter((it) => boxCentroid(it.box)[k] < pos), right = items.filter((it) => boxCentroid(it.box)[k] >= pos);
  return { axis: axisIndex, pos, left, right };
}
function sahSplit(items, box, buckets = 8) {
  let best = null;
  for (let axisIndex = 0; axisIndex < 3; axisIndex++) {
    let k = AXES[axisIndex], lo = box.min[k], hi = box.max[k];
    if (!(hi - lo <= 0))
      for (let b = 1; b < buckets; b++) {
        let pos = lo + (hi - lo) * b / buckets, left = items.filter((it) => boxCentroid(it.box)[k] < pos), right = items.filter((it) => boxCentroid(it.box)[k] >= pos);
        if (left.length === 0 || right.length === 0) continue;
        let lb = emptyBox(), rb = emptyBox();
        for (let it of left) lb = unionBox(lb, it.box);
        for (let it of right) rb = unionBox(rb, it.box);
        let cost = boxSurfaceArea(lb) * left.length + boxSurfaceArea(rb) * right.length;
        (!best || cost < best.cost) && (best = { axis: axisIndex, pos, left, right, cost });
      }
  }
  return best;
}
function intersectBVH(bvh, r, tMin = 1e-4, tMax = 1 / 0, stats = null, trace = null) {
  let invDir = invDirOf(r.dir), best = null, stack = [bvh.root];
  for (; stack.length; ) {
    let node = stack.pop();
    stats && (stats.nodeVisits++, stats.boxTests++);
    let span = intersectAABB(r, invDir, node.box, tMin, best ? best.t : tMax);
    if (trace && trace.push({ id: node.id, hit: span !== null }), !span) continue;
    if (node.items) {
      for (let it of node.items) {
        stats && stats.triTests++;
        let t = intersectTriangle(r, it.tri, tMin, best ? best.t : tMax);
        t !== null && (best = { t, index: it.index, tri: it.tri });
      }
      continue;
    }
    let k = AXES[node.axis], nearFirst = r.dir[k] >= 0;
    stack.push(nearFirst ? node.right : node.left), stack.push(nearFirst ? node.left : node.right);
  }
  if (!best) return null;
  let p = pointAt(r, best.t);
  return { t: best.t, p, n: triangleNormal(best.tri), material: best.tri.material, object: best.tri, index: best.index };
}
function intersectBrute(triangles, r, tMin = 1e-4, tMax = 1 / 0, stats = null) {
  let best = null;
  if (triangles.forEach((tri, index) => {
    stats && stats.triTests++;
    let t = intersectTriangle(r, tri, tMin, best ? best.t : tMax);
    t !== null && (best = { t, index, tri });
  }), !best) return null;
  let p = pointAt(r, best.t);
  return { t: best.t, p, n: triangleNormal(best.tri), material: best.tri.material, object: best.tri, index: best.index };
}
function randomTriangles(count, seed = 7, extent = 3, size = 0.25, material2 = null) {
  let a = seed >>> 0, rnd = () => {
    a = a + 1831565813 >>> 0;
    let t = a;
    return t = Math.imul(t ^ t >>> 15, t | 1), t ^= t + Math.imul(t ^ t >>> 7, t | 61), ((t ^ t >>> 14) >>> 0) / 4294967296;
  }, tris = [];
  for (let i = 0; i < count; i++) {
    let c = vec((rnd() * 2 - 1) * extent, rnd() * extent * 0.6 + 0.1, (rnd() * 2 - 1) * extent), p = (s) => vec(c.x + (rnd() - 0.5) * s, c.y + (rnd() - 0.5) * s, c.z + (rnd() - 0.5) * s), tri = { a: p(size), b: p(size), c: p(size), material: material2 || { color: vec(0.3, 0.6, 0.9), kind: "diffuse", specular: 0, shininess: 32 } };
    tris.push(tri);
  }
  return tris;
}
var emptyBox, unionBox, triangleBox, boxCentroid, invDirOf, nextId, AXES, bvhAccel, newStats, init_bvh = __esm({
  "bvh.js"() {
    init_raytracer_core();
    emptyBox = () => ({ min: vec(1 / 0, 1 / 0, 1 / 0), max: vec(-1 / 0, -1 / 0, -1 / 0) });
    unionBox = (a, b) => growBox(growBox(a, b.min), b.max), triangleBox = (tri) => growBox(growBox(growBox(emptyBox(), tri.a), tri.b), tri.c), boxCentroid = (b) => vec((b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, (b.min.z + b.max.z) / 2);
    invDirOf = (dir) => vec(1 / dir.x, 1 / dir.y, 1 / dir.z);
    nextId = 0;
    AXES = ["x", "y", "z"];
    bvhAccel = (bvh) => ({ hit: (r, tMin, tMax, stats) => intersectBVH(bvh, r, tMin, tMax, stats) }), newStats = () => ({ nodeVisits: 0, boxTests: 0, triTests: 0, sphereTests: 0, shadowRays: 0, selfHits: 0 });
  }
});

// lessons.js
var startHere, lessons, init_lessons = __esm({
  "lessons.js"() {
    startHere = {
      id: "start-here",
      navLabel: "0 · Start Here: What & Why",
      title: "What Is Ray Tracing & a BVH Tree, and Why Do Pixar Films & Game GPUs Care?",
      subtitle: "A 3-minute, zero-jargon guide to how virtual light rays draw realistic shadows, mirrors, and glass—and how bounding-box trees skip 99% of empty space.",
      rayStages: [
        {
          id: "primary",
          label: "1. Camera Shoots a Ray",
          title: "One virtual ray leaves each pixel on your screen",
          body: "Instead of simulating trillions of sun photons bouncing around a room, a raytracer works backward. From your virtual camera, it shoots one straight arrow—a primary ray—through the center of a single pixel and asks: what object do I hit first?",
          badge: "Output: Finds the nearest visible surface (e.g. a red ball at distance t = 2.0)."
        },
        {
          id: "shadow",
          label: "2. Shadow Check",
          title: "A second ray checks if the sun can see that spot",
          body: "Once the primary ray hits a surface point, the shader fires a second ray straight toward the sun. If another ball blocks that line of sight, the point sits in shadow. Otherwise it gets direct sunlight scaled by the surface angle.",
          badge: "Output: Crisp, physically accurate shadows with zero pre-baked shadow textures."
        },
        {
          id: "mirror",
          label: "3. Mirror Bounce",
          title: "Shiny surfaces bounce a new ray like a pool ball",
          body: "A mirror does not store a paint color of its own. When a ray hits a mirror, the renderer flips the ray across the surface direction and fires a fresh bounce ray into the scene—capturing reflections of reflections automatically.",
          badge: "Output: Real reflections of moving objects around corners."
        },
        {
          id: "glass",
          label: "4. Glass Bend & Split",
          title: "Transparent glass both bends light inside and reflects outside",
          body: "At a glass sphere, part of the light bounces off the outside sheen (more at grazing angles) and the rest bends inward into the glass, crosses the sphere, and bends back out—making objects behind the glass look flipped and magnified.",
          badge: "Output: Realistic glass lenses, water surfaces, and sparkling highlights."
        }
      ],
      glossary: [
        {
          title: "Primary & Shadow Rays",
          tone: "info",
          body: "A straight line with a start point and a direction. Primary rays go from the camera eye into the scene to find what is visible; shadow rays go from a hit surface toward a light source."
        },
        {
          title: "Shader & Surface Normal",
          tone: "safe",
          body: "A shader is the math rule that picks a pixel color after a hit. It relies on the surface normal—an arrow of length 1 sticking straight out of the surface—to measure how directly sunlight hits."
        },
        {
          title: "Bounding Box (AABB)",
          tone: "info",
          body: "An axis-aligned bounding box: a simple rectangular crate wrapped around a messy shape. Checking if a ray hits 6 flat box walls is 20x cheaper than testing hundreds of triangles."
        },
        {
          title: "Box Tree (BVH)",
          tone: "safe",
          body: "A Bounding Volume Hierarchy: big boxes split into smaller nested boxes down to tiny triangle leaves. If a ray misses the left half of a room, it skips 500,000 triangles in one check."
        }
      ],
      acts: [
        {
          kicker: "Act I · Lessons 1–3",
          title: "Shooting Rays, Fixing Bugs & Shading Surfaces",
          desc: "Catch the subtle floating-point self-hit speckle bug, classify ray-sphere hits with one quadratic number, and compute sun brightness and shadows."
        },
        {
          kicker: "Act II · Lessons 4–5",
          title: "Mirrors, Highlights & Bending Light Through Glass",
          desc: "Bounce rays recursively across facing mirrors, shrink shiny specular spots, and split glass light into bent (refracted) and Fresnel (grazing-angle mirror glare) paths."
        },
        {
          kicker: "Act III · Lessons 6–8",
          title: "Scaling to Thousands of Triangles & Smooth Edges",
          desc: 'Guard axis-aligned box math against 0 × Infinity = NaN ("Not-a-Number" math errors), build a fast SAH (Surface Area Heuristic) box tree (BVH), and smooth jagged pixel stairs with jittered samples.'
        }
      ]
    }, lessons = [
      {
        id: 1,
        act: "Act I · Lesson 1 of 8",
        navLabel: "1 · Self-Hit Bug",
        title: "The self-hit speckle bug",
        subtitle: "Why a brand-new raytracer covers a sunlit ball in black dots—and the one-number fix.",
        hook: [
          "Games and films draw real-looking scenes by tracing light <b>rays</b> backward from each screen pixel. A <b>bounding volume hierarchy (BVH)</b> wraps shapes in nested boxes so each ray skips empty space instead of checking every triangle.",
          "Below, a red ball sits on a floor under one sun. A <b>primary ray</b> (from camera) finds the visible surface, then a <b>shader</b> (surface coloring math) fires a <b>shadow ray</b> toward the sun. Rounding the hit point to 32 bits shifts it by ~0.0000001 (<code>1e-7</code>) while the minimum hit-distance floor <code>tMin = 0</code>."
        ],
        teach: `<p>Every computer number has finite decimal digits. When your primary ray hits the surface of the red ball at distance <code>t</code>, the exact point sits right on the sphere skin. Storing that coordinate in standard 32-bit GPU math rounds it by roughly <code>0.0000001</code> (<code>1e-7</code>).</p>
<p>Half of the time, that tiny rounding error nudges the stored hit point <em>inside</em> the sphere by a hair's breadth. Next, the shader fires a shadow ray outward toward the sun to ask: "Is anything blocking the sun?"</p>
<p>If your intersection check accepts any distance <code>t &gt; 0</code> (with <code>tMin = 0</code>), the shadow ray immediately collides with the sphere's own skin just <code>0.00000002</code> units away! The ball thinks it is blocking its own sunlight, turning lit pixels black—an artifact graphics programmers call <strong>shadow acne</strong>.</p>`,
        worked: {
          title: "Worked Example: How a 32-Bit Rounded Point Shadows Itself",
          steps: [
            "A primary ray hits a sphere of radius <code>1.0</code> at exact math coordinates <code>(0.20000000, 0.93273791, 0.30000000)</code>.",
            "Saving the point in 32-bit float rounds it slightly inward to <code>(0.20000000, 0.93273789, 0.30000000)</code>—about <code>2 × 10^-8</code> inside the skin.",
            "Fire a shadow ray toward the sun. Solving for sphere crossings returns two hits: one behind (<code>t ≈ -1.8</code>) and one right in front at <code>t = +2.3 × 10^-8</code>.",
            "With <code>tMin = 0</code>, <code>2.3 × 10^-8 &gt; 0</code> counts as a hit! Setting <code>tMin = 1e-4</code> ignores self-hits smaller than <code>0.0001</code> and keeps the real floor/other balls intact."
          ],
          result: "Setting a small safety floor tMin = 1e-4 eliminates 100% of self-hits without hiding real shadows."
        },
        labIntro: "Flip tMin between 0 and 1e-4 to see self-shadow speckles vanish, and rotate the 3D BVH laser stage to preview how bounding boxes prune empty space.",
        labSteps: [
          "Notice the red ball top is speckled with black dots while <code>tMin = 0</code>.",
          "Click <strong>tMin = 1e-4</strong> and watch the self-hit counter drop straight to <code>0</code>.",
          "In the 3D BVH stage below, drag the ray angle or toggle <strong>Brute Force (check every triangle)</strong> vs. <strong>BVH Hierarchy (skip empty boxes)</strong>."
        ],
        predict: {
          question: "The top of the ball faces the sun. What does the render show when tMin = 0?",
          options: ["A smooth lit top", "A dark top", "A lit top speckled with black dots"],
          answer: 2,
          reveal: "Speckles. The start point rounds in 32-bit float, landing a hair inside or outside the ball. About half the points re-hit the ball at a distance like <code>2e-8</code> and shadow themselves."
        },
        interactive: "acne",
        code: [
          "const p = f32(pointAt(cameraRay, t));   // stored with 32-bit rounding",
          "const shadowRay = ray(p, sunDir);",
          "const hit = intersectSphere(shadowRay, ball, tMin);",
          "// tMin = 0     -> hit at t = 2e-8 counts: self-shadow",
          "// tMin = 1e-4  -> that hit is ignored: clean"
        ],
        codeNote: "A tiny positive floor <code>tMin</code> skips microscopic rounding noise right at the ray origin.",
        codeWalkthrough: [
          { line: "const p = f32(pointAt(cameraRay, t));", note: "Rounds the surface hit point to 32-bit precision, nudging it slightly inside or outside." },
          { line: "intersectSphere(shadowRay, ball, tMin)", note: "Ignores any crossing closer than tMin so the ray clears its own surface." }
        ],
        flip: "Flip <code>tMin</code> between <code>0</code> and <code>1e-4</code>. Watch the self-hit counter.",
        transfer: {
          question: "You switch the hit points to 64-bit floats but keep tMin = 0. The rounding error shrinks to about 1e-16. What happens to the speckles?",
          options: ["They vanish, 64-bit is exact", "They stay: sign of a tiny error is still random", "They turn white"],
          answer: 1,
          explain: "Smaller error is still error with a random sign. In this scene about 1 point in 5 still self-shadows (2,315 of 11,000). The fix is the floor on t, not more digits."
        },
        takeaway: {
          summary: "Floating-point coordinates never land exactly on a mathematical surface, so every raytracer needs a small positive tMin floor to avoid self-shadowing.",
          next: "Now that shadow rays leave cleanly, how does the computer decide whether a ray hits a sphere in the first place?"
        }
      },
      {
        id: 2,
        act: "Act I · Lesson 2 of 8",
        navLabel: "2 · Hit or Miss",
        title: "Primary rays and the sphere discriminant",
        subtitle: "How one high-school quadratic formula classifies every pixel as miss, graze, or hit.",
        hook: [
          "The camera fires a <b>primary ray</b> through each pixel. Where it hits a ball, the pixel gets the ball's colour. Where it misses, the pixel gets sky.",
          "Hit or miss comes from one number. Plug distance <code>t</code> along the ray into the ball's equation and you get a quadratic <code>a·t² + b·t + c = 0</code>. Its <b>discriminant</b> <code>b² − 4ac</code> tells you how many solutions exist."
        ],
        teach: `<p>Every point along a ray can be written as <code>start + t × direction</code>, where <code>t</code> is how far forward the ray has traveled. A sphere of radius <code>r</code> is simply the set of all points at distance <code>r</code> from its center.</p>
<p>When you ask "At what distance <code>t</code> does the ray land at distance <code>r</code> from the center?", algebra turns that question into a classic quadratic equation: <code>a·t² + b·t + c = 0</code>.</p>
<p>You do not even need the square root until you know whether the ray hits! The expression inside the square root—<code>b² − 4ac</code>, the <strong>discriminant</strong>—gives the answer immediately: negative means zero hits (sky), zero means one grazing touch, and positive means the ray enters at <code>t0</code> and exits at <code>t1</code>.</p>`,
        worked: {
          title: "Worked Example: Firing a Ray at a Unit Sphere at (0, 0, 0)",
          steps: [
            "Sphere sits at <code>(0, 0, 0)</code> with radius <code>r = 1</code>. Ray starts at <code>(-3, y, 0)</code> pointing right <code>(1, 0, 0)</code>.",
            "Plug <code>(-3 + t, y, 0)</code> into the unit-sphere formula: <code>(-3 + t)² + y² = 1 → t² − 6t + (8 + y²) = 0</code>.",
            "At height <code>y = 0</code> (aimed at the middle): <code>a = 1, b = -6, c = 8</code>. Discriminant <code>b² − 4ac = 36 − 32 = +4</code>.",
            "Two positive solutions: entry <code>t0 = (6 − 2) / 2 = 2</code> and exit <code>t1 = (6 + 2) / 2 = 4</code>. Raise to <code>y = 1.0</code> for <code>disc = 0</code> (graze at <code>t = 3</code>), or <code>y = 1.5</code> for <code>disc = -5 &lt; 0</code> (miss)."
          ],
          result: "One subtraction (b² - 4ac) sorts millions of pixels into misses, grazes, and hits—and picks the closer root t0."
        },
        labIntro: "Slide the ray up and down across a radius-1 sphere and watch the discriminant sign and green intersection dots update live.",
        labSteps: [
          "Drag <strong>Ray height</strong> to <code>0.00</code> and verify two hits at <code>t0 = 2.000</code> and <code>t1 = 4.000</code>.",
          "Slide slowly up to <code>1.00</code> to watch the two green dots merge into one grazing touch where <code>b² − 4ac = 0</code>.",
          "Push past <code>1.05</code> and confirm <code>b² − 4ac</code> turns negative and both roots disappear."
        ],
        predict: {
          question: "A ray just grazes the edge of the ball, touching at one point. What is b² − 4ac?",
          options: ["Negative", "Exactly zero", "Positive"],
          answer: 1,
          reveal: "Zero: one touch point, one root. Negative means the ray misses (no real root). Positive means it enters and leaves, two roots <code>t0 &lt; t1</code>. The nearer one, <code>t0</code>, is the visible surface."
        },
        interactive: "discriminant",
        code: [
          "const oc = sub(ray.origin, sphere.center);",
          "const a = dot(ray.dir, ray.dir);",
          "const b = 2 * dot(oc, ray.dir);",
          "const c = dot(oc, oc) - r * r;",
          "const disc = b * b - 4 * a * c; // < 0 miss; >= 0 hit (graze counts)",
          "const t0 = (-b - Math.sqrt(disc)) / (2 * a);"
        ],
        codeNote: "Here <code>sub</code> subtracts two 3D vectors (so <code>oc = ray.origin - sphere.center</code>), and <code>dot</code> is the component-wise multiply-and-sum (<code>x1*x2 + y1*y2 + z1*z2</code>). When <code>disc &lt; 0</code>, the function returns <code>null</code> right away without taking a square root.",
        codeWalkthrough: [
          { line: "const oc = sub(ray.origin, sphere.center);", note: "Builds the offset vector oc from the sphere center to the ray start point." },
          { line: "const disc = b * b - 4 * a * c;", note: "Negative means the ray misses the sphere completely." },
          { line: "const t0 = (-b - Math.sqrt(disc)) / (2 * a);", note: "Picks the smaller root first (closest point in front of the ray)." }
        ],
        flip: "Slide the ray up and down. Watch the sign of the discriminant and the two roots.",
        transfer: {
          question: "The camera is placed inside the ball and fires outward. The quadratic has two roots. What are their signs?",
          options: ["Both positive", "One negative, one positive", "Both negative"],
          answer: 1,
          explain: "From inside, one crossing lies behind the camera (negative t) and one ahead (positive t). That is why the code checks t > tMin on each root in turn."
        },
        takeaway: {
          summary: "Ray-sphere intersection reduces to checking the sign of b² − 4ac and taking the smallest positive root t > tMin.",
          next: "Once we know where a ray hits, how do we shade the surface bright toward the sun and dark on the back side?"
        }
      },
      {
        id: 3,
        act: "Act I · Lesson 3 of 8",
        navLabel: "3 · Sun & Shadows",
        title: "Normals, the cosine law and shadow rays",
        subtitle: "Why surfaces facing the sun shine brightest—and why vectors must have length 1.",
        hook: [
          "A <b>normal</b> is the direction pointing straight out of a surface. For a ball it is the line from the centre through the hit point, scaled to length 1.",
          "That second ray toward the sun is a <b>shadow ray</b>. Brightness follows one rule: the <b>dot product</b> (component-wise multiply-and-sum) of the normal and the sun direction, clamped at 0 (negatives set to 0). Two unit vectors (length 1) dotted give the cosine of the angle between them."
        ],
        teach: `<p>Picture holding a solar panel outside. Point it straight at the sun (<code>0°</code> angle) and it catches 100% of the beam. Tilt it <code>60°</code> sideways and the sun's rays spread over twice as much area, cutting brightness in half (<code>cos 60° = 0.5</code>).</p>
<p>Tilt it past <code>90°</code> onto the shady back side of the ball and the cosine turns negative. Real light cannot subtract brightness, so we clamp negatives to <code>0</code> with <code>Math.max(0, ...)</code>.</p>
<p>In 3D code, you never even call <code>cos()</code>! If both the surface <strong>normal</strong> <code>n</code> and sun direction <code>l</code> are scaled to length <code>1</code> (normalized), their dot product <code>n.x*l.x + n.y*l.y + n.z*l.z</code> equals <code>cos(angle)</code> automatically. Finally, a <strong>shadow ray</strong> checks whether anything blocks the sun.</p>`,
        worked: {
          title: "Worked Example: Computing Brightness at Three Angles",
          steps: [
            "At the top of the ball, surface normal points straight up: <code>n = (0, 1, 0)</code> (length <code>1</code>).",
            "Sun directly overhead (<code>0°</code>): <code>l = (0, 1, 0)</code>. Dot product <code>0×0 + 1×1 + 0×0 = 1.00</code> (full brightness).",
            "Sun tilted <code>60°</code> sideways: <code>l = (0.866, 0.5, 0)</code>. Dot product <code>n · l = 0.50</code> (50% brightness).",
            "Sun below the horizon at <code>120°</code>: <code>n · l = -0.50</code>, clamped by <code>Math.max(0, -0.5)</code> to <code>0.00</code> (plus shadow ray check for cast shadows on the floor)."
          ],
          result: "Matte (Lambert) shading is literally two lines: dot(n, l) clamped at 0, multiplied by 1 if the shadow ray sees the sun or 0 if blocked."
        },
        labIntro: "Sweep the sun around the sky and toggle shadow rays on and off to separate surface tilt shading from cast shadows.",
        labSteps: [
          "Set <strong>Sun angle from the normal</strong> to <code>0°</code> and confirm brightness reads <code>1.00</code>.",
          "Drag to <code>60°</code> (brightness drops to <code>0.50</code>) and past <code>90°</code> (clamps flat at <code>0.00</code>).",
          "Return the sun to <code>30°</code> and flip <strong>Shadow rays</strong> Off vs. On to watch the floor shadow under the ball appear and disappear."
        ],
        predict: {
          question: "The sun is 60° away from the normal. Brightness is between 0 and 1. What is it?",
          options: ["0.87", "0.5", "0.33"],
          answer: 1,
          reveal: "cos 60° = 0.5. Surfaces facing the sun get 1. Surfaces at 90° get 0. Anything past 90° would be negative, which the clamp turns into 0."
        },
        interactive: "lambert",
        code: [
          "const n = normalize(sub(hitPoint, sphere.center));",
          "const brightness = Math.max(0, dot(n, sunDir));",
          "const lit = litBySun(scene, hitPoint) ? 1 : 0;   // shadow ray",
          "colour = scale(ballColour, ambient + brightness * lit);"
        ],
        codeNote: "Both <code>n</code> and <code>sunDir</code> must be unit vectors (length <code>1</code>) so their dot product stays in <code>[-1, +1]</code>. <code>ambient</code> adds baseline room fill light so shadows are not pitch black.",
        codeWalkthrough: [
          { line: "const n = normalize(sub(hitPoint, sphere.center));", note: "Divides by radius so the outward surface arrow has exact length 1." },
          { line: "const brightness = Math.max(0, dot(n, sunDir));", note: "Computes cos(angle) and clamps negatives to 0 on back-facing sides." },
          { line: "colour = scale(ballColour, ambient + brightness * lit);", note: "Adds baseline room fill light (ambient) plus direct sunlight when the shadow ray is unblocked." }
        ],
        flip: "Drag the sun around. Then turn shadow rays off and watch the floor under the ball.",
        transfer: {
          question: "You forget to normalize the normal, and the ball has radius 2. What happens to the lit side?",
          options: ["Nothing changes", "It is twice as bright, and clips to white", "It goes black"],
          answer: 1,
          explain: "An unnormalized normal has length 2, so the dot product doubles. Normalize first; the cosine law only works with unit vectors."
        },
        takeaway: {
          summary: "Matte shading combines unit-normal cosine brightness with a shadow ray check toward the light.",
          next: "Matte clay scatters light everywhere. What happens when a surface acts like chrome or polished plastic?"
        }
      },
      {
        id: 4,
        act: "Act II · Lesson 4 of 8",
        navLabel: "4 · Mirrors",
        title: "Highlights and mirror bounces",
        subtitle: "How one recursive ray call turns any triangle or sphere into a crisp mirror.",
        hook: [
          "A <b>highlight</b> is the bright spot where the sun reflects off a shiny surface. It depends on where you look from, not just where the sun is.",
          "A <b>mirror</b> ball does not have a colour of its own. When a ray hits it, the code fires a new ray in the reflected direction and uses whatever that ray sees. Each new ray is one <b>bounce</b>. The limit is <code>maxDepth</code>."
        ],
        teach: `<p>Unlike matte paint, a mirror does not have a color of its own—it steals its color from whatever sits in the reflected direction. To compute that reflected arrow, take the incoming ray direction <code>d</code> and flip only the piece pointing into the surface: <code>d - 2 * dot(d, n) * n</code>.</p>
<p>Then call the exact same <code>shade()</code> function recursively on that reflected ray! Each bounce increments <code>depth</code> by <code>1</code>. Without a cap <code>maxDepth</code>, two facing mirrors would bounce forever and freeze your browser.</p>
<p>Plastic and painted surfaces sit in between: they have a matte base color plus a glossy <strong>highlight</strong> where the halfway arrow between the sun and camera lines up with the surface normal. Higher <code>shininess</code> exponents shrink that highlight into a razor-sharp glint.</p>`,
        worked: {
          title: "Worked Example: Tracing Bounces Between Two Facing Mirrors",
          steps: [
            "Ray hits Mirror A at <code>depth = 0</code>. With <code>maxDepth = 1</code>, <code>0 &lt; 1</code> is true, so it fires Bounce #1 toward Mirror B.",
            "Bounce #1 arrives at Mirror B with <code>depth = 1</code>. Check <code>depth &lt; maxDepth</code>: <code>1 &lt; 1</code> is false!",
            "Mirror B refuses to bounce again and falls through to plain background shading (the sky color).",
            "Result: Mirror A shows Mirror B as a sky-colored ball. Raise <code>maxDepth</code> to <code>3</code> and Mirror A shows Mirror B reflecting Mirror A reflecting the room."
          ],
          result: "maxDepth caps recursion cleanly: depth 0 disables mirrors, depth 1 shows one reflection layer, depth 3+ reveals nested mirror tunnels."
        },
        labIntro: "Step maxDepth from 0 to 5 to watch nested reflections appear inside the mirrors, and sweep shininess to tighten the red ball highlight.",
        labSteps: [
          "Drag <strong>maxDepth</strong> down to <code>0</code>: both mirror balls turn flat gray with zero reflections.",
          "Set <strong>maxDepth</strong> to <code>1</code>: the big mirror reflects the small mirror, which appears blank sky-colored inside.",
          "Slide <strong>maxDepth</strong> up to <code>4</code> and adjust <strong>shininess</strong> from <code>16</code> to <code>256</code> to watch the highlight shrink."
        ],
        predict: {
          question: "Two mirror balls face each other. maxDepth = 1. What does the mirror show in the reflection of the other mirror?",
          options: ["An endless tunnel", "Black", "The sky colour"],
          answer: 2,
          reveal: "After the last allowed bounce, the code stops bouncing and treats the mirror like a plain surface, which here falls through to the sky. With a tiny depth, mirrors reflect only one layer."
        },
        interactive: "mirror",
        code: [
          "const reflected = sub(d, scale(n, 2 * dot(d, n)));",
          'if (m.kind === "mirror" && depth < maxDepth) {',
          "  return shade(scene, ray(hitPoint, reflected), depth + 1);",
          "}",
          "const h = normalize(add(sunDir, toCamera));           // halfway vector",
          "highlight = Math.pow(Math.max(0, dot(n, h)), shininess);"
        ],
        codeNote: "Recursion stops cleanly once <code>depth === maxDepth</code> so two facing mirrors never loop forever.",
        codeWalkthrough: [
          { line: "const reflected = sub(d, scale(n, 2 * dot(d, n)));", note: "Mirrors incoming direction d across surface normal n." },
          { line: "highlight = Math.pow(Math.max(0, dot(n, h)), shininess);", note: "Higher powers crush off-center angles, shrinking the shiny spot." }
        ],
        flip: "Slide maxDepth from 0 to 4 and watch the mirror. Slide shininess to see the spot shrink.",
        transfer: {
          question: "Shininess goes from 16 to 256. The highlight becomes…",
          options: ["Larger and softer", "Smaller and sharper", "Brighter overall"],
          answer: 1,
          explain: "A higher power punishes any angle away from the perfect reflection, so the spot shrinks. The peak stays at 1."
        },
        takeaway: {
          summary: "Mirrors recurse with a reflected ray up to maxDepth, while glossy highlights tighten as the Blinn-Phong exponent grows.",
          next: "Mirrors bounce light away. What happens when light travels through a clear glass sphere instead?"
        }
      },
      {
        id: 5,
        act: "Act II · Lesson 5 of 8",
        navLabel: "5 · Glass & Fresnel",
        title: "Glass, Snell and Fresnel",
        subtitle: "Why glass looks clear head-on, turns mirror-like at grazing edges, and traps steep rays inside.",
        hook: [
          "Light bends when it enters glass. <b>Snell's law</b> gives the bent direction from one number, the <b>index of refraction</b> (<b>IOR</b>): how much slower light moves in the material. Air is 1.0, glass about 1.5, diamond 2.4.",
          "Glass also reflects. That split between reflected and bent light, called the <b>Fresnel</b> effect, changes with angle. <b>Schlick's formula</b> approximates it with one line using <code>eta</code>, the index ratio (from / to)."
        ],
        teach: `<p>Look straight down into a clear shop window and you see right through it—only about <strong>4%</strong> of light reflects back at you. Walk sideways until you view the same glass at a shallow grazing angle and it turns into a shiny mirror reflecting nearly <strong>100%</strong> of the street!</p>
<p>That angle-dependent split between reflection and transmission is the <strong>Fresnel</strong> effect. <strong>Schlick's formula</strong> computes it fast: start from the head-on reflection fraction <code>r0 = ((1 - IOR) / (1 + IOR))²</code> and climb steeply toward <code>1</code> as the angle approaches <code>90°</code>.</p>
<p>For the light that enters, <strong>Snell's law</strong> bends the ray toward the normal when slowing down (air → glass, <code>eta = 1 / 1.5</code>) and away from the normal when speeding back up (glass → air, <code>eta = 1.5</code>). When an inside ray hits too steeply, <code>sin²(exit) &gt; 1</code> has no real angle—creating <strong>total internal reflection</strong> (the sparkle inside diamonds).</p>`,
        worked: {
          title: "Worked Example: Head-On Glass Reflection vs. Steep Exit Trap",
          steps: [
            "For glass with <code>IOR = 1.5</code>, head-on reflectance is <code>r0 = ((1 - 1.5) / (1 + 1.5))² = (-0.5 / 2.5)² = (-0.2)² = 0.04</code> (only <strong>4%</strong> reflects).",
            "Tilt your viewing angle to <code>80°</code> (grazing edge): <code>(1 - cos 80°)⁵ ≈ 0.39</code>, pushing reflectance up above <strong>41%</strong> (and <code>100%</code> at <code>90°</code>).",
            "Now trace a ray <em>inside</em> glass hitting the exit wall at <code>60°</code>: <code>eta = 1.5</code>, so <code>sin(exit) = 1.5 × sin(60°) = 1.5 × 0.866 = 1.30</code>.",
            "Because sine can never exceed <code>1.0</code>, no exit ray exists! The ray bounces 100% back inside the glass (total internal reflection)."
          ],
          result: "Schlick blends reflection and refraction smoothly by angle, and Snell triggers total internal reflection whenever sin²T > 1."
        },
        labIntro: "Sweep the glass Index of Refraction (IOR) and viewing angle to watch the Schlick reflectance curve and rendered glass ball update together.",
        labSteps: [
          "At <code>IOR = 1.50</code> and <code>0°</code>, confirm <code>r0 = 4.0%</code>—almost completely see-through in the center.",
          "Drag <strong>Viewing angle</strong> past <code>75°</code> and watch the curve shoot up toward <code>100%</code> (bright rim on the ball).",
          "Toggle <strong>Fresnel split</strong> Off vs. On to see how flat glass looks without grazing rim reflections."
        ],
        predict: {
          question: "You look straight down at a glass pane with IOR 1.5. What fraction of light reflects?",
          options: ["About 4%", "About 50%", "About 90%"],
          answer: 0,
          reveal: "r0 = ((1 − 1.5)/(1 + 1.5))² = 0.04. Head-on, glass is almost clear. Near a grazing angle the term (1 − cos)⁵ takes over and the reflection climbs toward 100%."
        },
        interactive: "glass",
        code: [
          "const cosI = -dot(d, n), eta = outside ? 1 / ior : ior;",
          "const sin2T = eta * eta * (1 - cosI * cosI);",
          "if (sin2T > 1) return null;                    // total internal reflection",
          "const bent = add(scale(d, eta), scale(n, eta * cosI - Math.sqrt(1 - sin2T)));",
          "let r0 = ((1 - ior) / (1 + ior)) ** 2;",
          "const reflectance = r0 + (1 - r0) * (1 - cosI) ** 5;"
        ],
        codeNote: "When <code>refract()</code> returns <code>null</code>, the shader uses the reflected direction 100% of the time.",
        codeWalkthrough: [
          { line: "if (sin2T > 1) return null;", note: "Catches total internal reflection when a ray inside glass tries to exit steeper than the critical angle." },
          { line: "const reflectance = r0 + (1 - r0) * (1 - cosI) ** 5;", note: "Schlick approximation: 4% head-on for glass, climbing rapidly to 100% at grazing edges." }
        ],
        flip: "Slide the IOR and the viewing angle. Watch the reflectance curve and the glass ball together.",
        transfer: {
          question: "A ray inside glass (IOR 1.5) reaches the surface at 60° from the normal. sin 60° × 1.5 = 1.3. What happens?",
          options: ["It bends out at a wider angle", "It cannot leave: total internal reflection", "It passes straight through"],
          answer: 1,
          explain: "Snell needs sin of the exit angle ≤ 1. Here it would be 1.3, so refract() returns null and all the light reflects back inside."
        },
        takeaway: {
          summary: "Realistic glass combines Snell bending, total internal reflection inside steep walls, and Schlick Fresnel rim reflections.",
          next: "Spheres are easy, but real games and films use thousands or millions of triangles. Why does naive ray tracing grind to a halt?"
        }
      },
      {
        id: 6,
        act: "Act III · Lesson 6 of 8",
        navLabel: "6 · Box Shortcut",
        title: "Why brute force dies at 1,000 triangles",
        subtitle: "How a 6-wall box test skips thousands of triangles—and the NaN trap hiding on axis-aligned rays.",
        hook: [
          "Real models are made of <b>triangles</b>. With no shortcut, every ray tests every triangle. One ray against 1,000 triangles is 1,000 tests. A small image fires tens of thousands of rays, each with a shadow ray on top.",
          "The shortcut is a cheap test first. An <b>AABB</b> is a box aligned with the x, y, z axes. If a ray misses the box, it misses everything inside."
        ],
        teach: `<p>Checking 1,000 triangles for every single pixel (plus every shadow ray) multiplies into tens of millions of checks per frame—even for rays pointing at empty sky! Instead, wrap a group of triangles inside a tight <strong>AABB</strong> (Axis-Aligned Bounding Box).</p>
<p>The fastest AABB check is the <strong>slab method</strong>: picture a box as the overlap of three infinite pairs of parallel walls (left/right along <code>x</code>, bottom/top along <code>y</code>, front/back along <code>z</code>). A ray hits the box if and only if the time interval inside all three wall pairs overlaps (<code>t0 &lt;= t1</code>).</p>
<p>To go fast, precompute <code>invDir = 1 / dir</code> once per ray so wall checks use multiplication instead of division. Watch out for one subtle trap: when a ray flies parallel to an axis (<code>dir.y = 0</code>), <code>invDir.y = Infinity</code>. If the ray also grazes the exact wall (<code>box.max.y - origin.y = 0</code>), JavaScript computes <code>0 * Infinity = NaN</code>—and textbook <code>Math.max(t0, NaN)</code> poisons the whole result with <code>NaN</code>!</p>`,
        worked: {
          title: "Worked Example: Grazing a Unit Box Face (0 × Infinity = NaN)",
          steps: [
            "Box spans <code>[0, 1]</code> on every axis. Ray starts on the top edge at <code>(0, 1, 0.5)</code> pointing right <code>dir = (1, 0, 0)</code>.",
            "Precompute inverse direction: <code>invDir = (1, Infinity, Infinity)</code>.",
            "Test the <code>y</code> slab: <code>tNear = (0 - 1) × Infinity = -Infinity</code>, and <code>tFar = (1 - 1) × Infinity = 0 × Infinity = NaN</code>.",
            "<code>Math.min(t1, NaN)</code> returns <code>NaN</code>, falsely reporting a miss! By contrast, <code>if (tFar &lt; t1)</code> evaluates <code>NaN &lt; t1</code> as <code>false</code>, safely ignoring the <code>NaN</code> and keeping the hit."
          ],
          result: "Replacing Math.max/Math.min with explicit < and > comparisons makes the slab test NaN-safe with zero extra branches."
        },
        labIntro: "Drag the triangle count from 10 to 1,500 to feel brute-force render times climb, then toggle the NaN comparison guard on an axis-grazing ray.",
        labSteps: [
          "Slide <strong>Triangle count</strong> from <code>100</code> up to <code>1500</code> and watch total triangle tests jump into the tens of millions.",
          "Below the divider, notice <strong>textbook max/min</strong> turns <code>0 × ∞ = NaN</code> into <code>MISS (wrong)</code>.",
          "Click <strong>NaN guard</strong> to switch to <code>if (tNear &gt; t0)</code> and watch the grazing ray immediately recover <code>HIT</code>."
        ],
        predict: {
          question: "The box test uses invDir = 1 / dir. The ray runs exactly along x, so dir.y = 0 and invDir.y = Infinity. The ray starts exactly on the box's y face. What does (min.y − origin.y) × invDir.y give?",
          options: ["Infinity", "0", "NaN"],
          answer: 2,
          reveal: "0 × Infinity is NaN. Textbook <code>Math.max(t0, NaN)</code> returns NaN, every comparison with NaN is false, and the ray reports a miss on its own box. Plain <code>if (tNear &gt; t0)</code> ignores NaN. A ray lying in a triangle's own plane is the mirror case: its flat box says hit, yet the triangle test sees a zero determinant and reports a miss."
        },
        interactive: "brute",
        code: [
          'for (const k of ["x", "y", "z"]) {',
          "  let tNear = (box.min[k] - o[k]) * invDir[k];",
          "  let tFar  = (box.max[k] - o[k]) * invDir[k];",
          "  if (tNear > tFar) [tNear, tFar] = [tFar, tNear];",
          "  if (tNear > t0) t0 = tNear;   if (tFar < t1) t1 = tFar;   // NaN-safe",
          "  if (t1 < t0) return null; }"
        ],
        codeNote: "Because any comparison with <code>NaN</code> is <code>false</code>, <code>if (tNear &gt; t0)</code> leaves <code>t0</code> untouched instead of poisoning it.",
        codeWalkthrough: [
          { line: "let tNear = (box.min[k] - o[k]) * invDir[k];", note: "Finds when the ray crosses the min wall on axis k using fast multiplication." },
          { line: "if (tNear > t0) t0 = tNear; if (tFar < t1) t1 = tFar;", note: "NaN-safe interval tightening: ignores NaN on exact edge grazes." }
        ],
        flip: "Raise the triangle count and watch tests per ray. Then toggle the NaN guard on the edge case.",
        transfer: {
          question: "A ray starts inside a box and points along +x. On the x axis, what are the signs of tNear and tFar?",
          options: ["Both positive", "tNear negative, tFar positive", "Both negative"],
          answer: 1,
          explain: "The near face is behind the start point and the far face ahead. The interval still overlaps the others, so a ray that starts inside a box counts as hitting it."
        },
        takeaway: {
          summary: "A NaN-safe AABB slab test filters empty space fast—but one box around 1,000 triangles still forces every hitting ray to test all 1,000.",
          next: "How do we nest boxes inside boxes so a ray narrows 1,000 triangles down to 2 in a dozen steps?"
        }
      },
      {
        id: 7,
        act: "Act III · Lesson 7 of 8",
        navLabel: "7 · BVH Tree",
        title: "Building a BVH tree",
        subtitle: "Nesting boxes inside boxes to turn 1,000 triangle tests per ray into ~50 cheap box checks.",
        hook: [
          "One box around everything still makes a ray test every triangle once it enters. The cure is boxes inside boxes: a <b>bounding volume hierarchy</b> (<b>BVH</b>). Each node is a box. A node with children splits its triangles into two smaller boxes. A node with no children, a <b>leaf</b>, holds a few triangles.",
          "Where to cut? <b>Midpoint</b> cuts the longest axis in half. The <b>surface area heuristic</b> (<b>SAH</b>) tries several cuts and picks the first axis/cut with strictly lowest cost (box area × triangle count summed across sides). Ties keep the earlier cut (x, then y, then z), and any zero-width axis is skipped."
        ],
        teach: `<p>Instead of one giant crate around the whole room, put two medium crates inside it, then two smaller crates inside each of those, repeating until each tiny <strong>leaf</strong> crate holds only 2 triangles. That tree of nested boxes is a <strong>BVH</strong>.</p>
<p>When a ray arrives, it tests the big root crate first. If it misses, it stops immediately. If it hits, it peeks into the left and right child crates—skipping any branch whose box it misses entirely. Out of 1,000 triangles, a single ray usually enters only a small handful of boxes along its path.</p>
<p>How should we choose each split? Splitting blindly at the geometric <strong>midpoint</strong> works when triangles are spread evenly, yet leaves huge bloated boxes when triangles cluster on one side. The <strong>Surface Area Heuristic (SAH)</strong> scores candidate cuts by <code>surfaceArea × triangleCount</code> because a box's surface area directly measures how likely a random ray is to hit it!</p>`,
        worked: {
          title: "Worked Example: Brute Force vs. Balanced 1,000-Triangle BVH",
          steps: [
            "With <code>1,000</code> triangles and leaf size <code>2</code>, a balanced binary tree has <code>~500</code> leaves and depth <code>log₂(500) ≈ 9–11</code> levels.",
            "At each level the ray tests <code>2</code> child boxes. It usually enters 1 child and skips the sibling—occasionally clipping both.",
            "Total work along the path: roughly <code>50–100</code> fast AABB checks and only <code>2–6</code> triangle tests (vs. <code>1,000</code> triangle tests for brute force).",
            "SAH prefers tight boxes around dense clusters plus big empty gaps, slashing ray work far more than blind midpoint splits."
          ],
          result: "Every pixel matches brute-force rendering bit-for-bit while cutting triangle work by 10x–50x (and 1,000x+ on large scenes)."
        },
        labIntro: "Step through the BVH tree build box by box, sweep the ray in 2D or 3D, and compare SAH vs. Midpoint splits against brute force.",
        labSteps: [
          "Drag <strong>Build step</strong> from <code>0</code> upward to watch the root box recursively split into tighter blue inner boxes and green leaves.",
          "Drag the <strong>Ray direction</strong> slider (or drag in the 3D viewport) and compare <code>brute force triangle tests</code> vs. <code>tree box tests</code>.",
          "Toggle <strong>SAH</strong> vs. <strong>Midpoint</strong> at <code>1000</code> triangles and verify <code>same hit: yes</code> with a fraction of the tests."
        ],
        predict: {
          question: "1,000 triangles, leaves of 2, a balanced tree. About how many boxes does a ray that hits one triangle test?",
          options: ["About 1,000", "About 50 to 100", "About 2"],
          answer: 1,
          reveal: "A balanced tree over 1,000 items is 10 to 12 levels deep. A ray walks down one path, peeking into siblings whose boxes it clips. About 50 to 100 box tests replace a thousand triangle tests."
        },
        interactive: "bvh",
        code: [
          "function build(items, depth) {",
          "  const box = union(items.map(boxOf));",
          "  if (items.length <= 2) return leaf(box, items);",
          "  const { left, right } = sahSplit(items, box);   // or midpointSplit",
          "  return node(box, build(left, depth + 1), build(right, depth + 1));",
          "}"
        ],
        codeNote: "The tree never changes the answer—it only skips boxes a ray cannot possibly hit.",
        codeWalkthrough: [
          { line: "if (items.length <= 2) return leaf(box, items);", note: "Stops splitting once a box holds at most 2 triangles." },
          { line: "const { left, right } = sahSplit(items, box);", note: "Chooses the cut that minimizes area × count across the two child boxes." }
        ],
        flip: "Step through the build. Switch midpoint ↔ SAH. Move the ray and compare box tests to brute-force triangle tests.",
        transfer: {
          question: "All 1,000 triangles are stacked at almost the same spot, so every child box overlaps every other. What happens to the ray count?",
          options: ["Still about 50 to 100 tests", "Close to brute force: the boxes stop cutting anything away", "Zero tests"],
          answer: 1,
          explain: "A box only helps when a ray can miss it. Overlapping boxes let the ray through everywhere. A tree is as good as its cuts."
        },
        takeaway: {
          summary: "A BVH wraps geometry in a tree of tight boxes scored by surface area (SAH), pruning away 90–99% of empty space.",
          next: "Our raytracer is fast and physically accurate—yet look closely at the ball edges. Why are they still jagged staircases?"
        }
      },
      {
        id: 8,
        act: "Act III · Lesson 8 of 8",
        navLabel: "8 · Antialiasing",
        title: "Antialiasing and Monte Carlo convergence",
        subtitle: "Why 1 ray per pixel draws jagged edges—and how stratified sampling smooths them cleanly.",
        hook: [
          "One ray per pixel asks the colour at one exact point. Along the ball's edge, a pixel that is half ball and half sky comes out all one or all the other: jagged stairs, called <b>aliasing</b>.",
          "The fix is to average several rays per pixel at different spots inside it. Picking spots at random is <b>Monte Carlo</b> sampling, and steady <b>convergence</b> toward the exact colour follows the sample count. <b>Stratified</b> sampling splits the pixel into a grid and jitters one sample inside each cell, so no region is left empty."
        ],
        teach: `<p>Every pixel is actually a tiny square window, not an infinitely thin needle. Firing just one ray through the exact dead center <code>(0.5, 0.5)</code> forces an edge pixel to be either 100% red ball or 100% blue sky—creating ugly staircase jaggies called <strong>aliasing</strong>.</p>
<p>If instead we shoot <code>N</code> rays spread across each pixel square and average their colors, a pixel covered 40% by the ball blends smoothly to 40% red + 60% sky. Picking those spots randomly is <strong>Monte Carlo</strong> sampling.</p>
<p>Plain random points sometimes clump together by bad luck, leaving blind spots. <strong>Stratified sampling</strong> fixes that by dividing the pixel into a neat <code>√N × √N</code> sub-grid (like <code>4 × 4</code> for 16 samples) and putting one jittered ray inside every single sub-cell—cutting noise faster for the same render budget.</p>`,
        worked: {
          title: "Worked Example: Error Scaling & Seeded Reproducibility",
          steps: [
            "Monte Carlo averaging noise shrinks with <code>1 / √N</code>, where <code>N</code> is the sample count per pixel.",
            "Increasing from <code>4</code> samples to <code>16</code> samples multiplies <code>N</code> by <code>4×</code>, which cuts error by <code>√4 = 2×</code>.",
            "With <strong>Stratified</strong> <code>4 × 4</code> sampling, every <code>0.25 × 0.25</code> quadrant inside the pixel gets exactly one sample—eliminating clumps.",
            "Using a deterministic seeded generator (<code>seed = 1</code>) guarantees two runs produce identical pixels to the last bit so automated tests can verify every change."
          ],
          result: "Averaging 16 stratified samples per pixel turns jagged pixel stairs into smooth edges while staying 100% deterministic."
        },
        labIntro: "Compare 1, 4, and 16 samples per pixel across center, random, and stratified modes against a 64-sample ground-truth reference.",
        labSteps: [
          "Start at <code>1</code> sample (<code>pixel centre</code>) and zoom your eyes onto the curved silhouette of the red ball—notice the stair-stepped jaggies.",
          "Switch to <strong>random</strong> and step samples from <code>4</code> to <code>16</code>: watch the mean error drop roughly in half.",
          "Keep <code>16</code> samples and switch <strong>random → stratified</strong> to see the error drop even lower at the exact same sample count."
        ],
        predict: {
          question: "Going from 4 random samples to 16 cuts the error by…",
          options: ["4×", "2×", "16×"],
          answer: 1,
          reveal: "Random averaging shrinks error with the square root of the sample count. 4× the samples halves the noise. Stratified samples do better than plain random for the same count because they never clump."
        },
        interactive: "aa",
        code: [
          "for (const [sx, sy] of sampleOffsets(mode, samples, rnd)) {",
          "  acc = add(acc, shade(scene, cameraRay(cam, x, y, w, h, sx, sy)));",
          "}",
          "pixel = scale(acc, 1 / offsets.length);",
          "// stratified: [(i + rnd()) / n, (j + rnd()) / n] per grid cell"
        ],
        codeNote: "Averaging jittered sub-pixel rays replaces hard binary edges with smooth partial coverage.",
        codeWalkthrough: [
          { line: "for (const [sx, sy] of sampleOffsets(mode, samples, rnd))", note: "Generates sub-pixel offsets inside [0, 1) × [0, 1) for each pixel." },
          { line: "// stratified: [(i + rnd()) / n, (j + rnd()) / n]", note: "Places one jittered ray inside each sub-cell so samples never clump." }
        ],
        flip: "Change the sample count and the sampling mode. The number is the mean difference from a 64-sample reference.",
        transfer: {
          question: "Two runs of the random sampler use the same seed. The images are…",
          options: ["Slightly different, randomness is random", "Identical to the last bit", "Identical only at 1 sample"],
          answer: 1,
          explain: "The random numbers come from a seeded generator. Same seed, same sequence, same picture. That is what makes a renderer testable."
        },
        takeaway: {
          summary: "Stratified Monte Carlo sampling inside each pixel eliminates stair-step aliasing and converges predictably while remaining bit-reproducible via seeds.",
          next: "You now have every piece of a real raytracer: primary rays, shadows, mirrors, Fresnel glass, NaN-safe AABB slabs, SAH BVH trees, and stratified antialiasing."
        }
      }
    ];
  }
});

// 3d-stage.js
function mat4Multiply(a, b) {
  let o = new Float32Array(16);
  for (let c = 0; c < 4; c++) {
    let b0 = b[c * 4], b1 = b[c * 4 + 1], b2 = b[c * 4 + 2], b3 = b[c * 4 + 3];
    o[c * 4] = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3, o[c * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3, o[c * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3, o[c * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
  }
  return o;
}
function mat4Perspective(fovRad, aspect, near, far) {
  let f = 1 / Math.tan(fovRad / 2), nf = 1 / (near - far), o = new Float32Array(16);
  return o[0] = f / Math.max(0.1, aspect), o[5] = f, o[10] = (far + near) * nf, o[11] = -1, o[14] = 2 * far * near * nf, o;
}
function mat4LookAt(eye, target) {
  let zx = eye[0] - target[0], zy = eye[1] - target[1], zz = eye[2] - target[2], zl = Math.hypot(zx, zy, zz) || 1;
  zx /= zl, zy /= zl, zz /= zl;
  let xx = zz, xy = 0, xz = -zx, xl = Math.hypot(xx, xy, xz) || 1;
  xx /= xl, xz /= xl;
  let yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx, o = new Float32Array(16);
  return o[0] = xx, o[4] = xy, o[8] = xz, o[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]), o[1] = yx, o[5] = yy, o[9] = yz, o[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]), o[2] = zx, o[6] = zy, o[10] = zz, o[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]), o[15] = 1, o;
}
function mat4TRS(pos, rot, scale2) {
  let [tx, ty, tz] = pos, [rx, ry, rz] = rot, [sx, sy, sz] = scale2, cx = Math.cos(rx), sxr = Math.sin(rx), cy = Math.cos(ry), syr = Math.sin(ry), cz = Math.cos(rz), szr = Math.sin(rz), o = new Float32Array(16);
  return o[0] = cy * cz * sx, o[1] = cy * szr * sx, o[2] = -syr * sx, o[4] = (sxr * syr * cz - cx * szr) * sy, o[5] = (sxr * syr * szr + cx * cz) * sy, o[6] = sxr * cy * sy, o[8] = (cx * syr * cz + sxr * szr) * sz, o[9] = (cx * syr * szr - sxr * cz) * sz, o[10] = cx * cy * sz, o[12] = tx, o[13] = ty, o[14] = tz, o[15] = 1, o;
}
function projectPoint(vp, p, w, h) {
  let x = vp[0] * p[0] + vp[4] * p[1] + vp[8] * p[2] + vp[12], y = vp[1] * p[0] + vp[5] * p[1] + vp[9] * p[2] + vp[13], z = vp[2] * p[0] + vp[6] * p[1] + vp[10] * p[2] + vp[14], pw = vp[3] * p[0] + vp[7] * p[1] + vp[11] * p[2] + vp[15];
  if (pw <= 0.05) return { sx: 0, sy: 0, z: -1, visible: !1 };
  let nx = x / pw, ny = y / pw;
  return { sx: (nx * 0.5 + 0.5) * w, sy: (1 - (ny * 0.5 + 0.5)) * h, z: z / pw, visible: nx >= -1.35 && nx <= 1.35 && ny >= -1.35 && ny <= 1.35 };
}
function buildBox() {
  let faces = [
    [[0, 0, 1], [-0.5, -0.5, 0.5], [0.5, -0.5, 0.5], [0.5, 0.5, 0.5], [-0.5, 0.5, 0.5]],
    [[0, 0, -1], [0.5, -0.5, -0.5], [-0.5, -0.5, -0.5], [-0.5, 0.5, -0.5], [0.5, 0.5, -0.5]],
    [[0, 1, 0], [-0.5, 0.5, 0.5], [0.5, 0.5, 0.5], [0.5, 0.5, -0.5], [-0.5, 0.5, -0.5]],
    [[0, -1, 0], [-0.5, -0.5, -0.5], [0.5, -0.5, -0.5], [0.5, -0.5, 0.5], [-0.5, -0.5, 0.5]],
    [[1, 0, 0], [0.5, -0.5, 0.5], [0.5, -0.5, -0.5], [0.5, 0.5, -0.5], [0.5, 0.5, 0.5]],
    [[-1, 0, 0], [-0.5, -0.5, -0.5], [-0.5, -0.5, 0.5], [-0.5, 0.5, 0.5], [-0.5, 0.5, -0.5]]
  ], tri = [];
  for (let [n, a, b, c, d] of faces) for (let v of [a, b, c, a, c, d]) tri.push(...v, ...n);
  let corners = [
    [-0.5, -0.5, -0.5],
    [0.5, -0.5, -0.5],
    [0.5, 0.5, -0.5],
    [-0.5, 0.5, -0.5],
    [-0.5, -0.5, 0.5],
    [0.5, -0.5, 0.5],
    [0.5, 0.5, 0.5],
    [-0.5, 0.5, 0.5]
  ], wire = [];
  for (let [i, j] of [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]])
    wire.push(...corners[i], 0, 1, 0, ...corners[j], 0, 1, 0);
  return { tri: new Float32Array(tri), wire: new Float32Array(wire) };
}
function buildSphere(latBands = 14, lonBands = 20) {
  let pts = [];
  for (let lat = 0; lat <= latBands; lat++) {
    let t = lat * Math.PI / latBands, st = Math.sin(t), ct = Math.cos(t);
    for (let lon = 0; lon <= lonBands; lon++) {
      let p = lon * TAU / lonBands, x = Math.cos(p) * st, y = ct, z = Math.sin(p) * st;
      pts.push([x * 0.5, y * 0.5, z * 0.5, x, y, z]);
    }
  }
  let v = [], s = lonBands + 1;
  for (let lat = 0; lat < latBands; lat++)
    for (let lon = 0; lon < lonBands; lon++) {
      let a = pts[lat * s + lon], b = pts[(lat + 1) * s + lon], c = pts[(lat + 1) * s + lon + 1], d = pts[lat * s + lon + 1];
      v.push(...a, ...b, ...c, ...a, ...c, ...d);
    }
  return new Float32Array(v);
}
function buildCyl(segs = 16) {
  let v = [];
  for (let i = 0; i < segs; i++) {
    let a0 = i / segs * TAU, a1 = (i + 1) / segs * TAU, x0 = Math.cos(a0), z0 = Math.sin(a0), x1 = Math.cos(a1), z1 = Math.sin(a1);
    v.push(
      x0 * 0.5,
      -0.5,
      z0 * 0.5,
      x0,
      0,
      z0,
      x1 * 0.5,
      -0.5,
      z1 * 0.5,
      x1,
      0,
      z1,
      x1 * 0.5,
      0.5,
      z1 * 0.5,
      x1,
      0,
      z1,
      x0 * 0.5,
      -0.5,
      z0 * 0.5,
      x0,
      0,
      z0,
      x1 * 0.5,
      0.5,
      z1 * 0.5,
      x1,
      0,
      z1,
      x0 * 0.5,
      0.5,
      z0 * 0.5,
      x0,
      0,
      z0
    );
  }
  return new Float32Array(v);
}
function buildPrism() {
  let top = [0, 0.58, 0], bot = [0, -0.58, 0], ring = [];
  for (let i = 0; i < 6; i++) {
    let a = i / 6 * TAU;
    ring.push([Math.cos(a) * 0.52, 0, Math.sin(a) * 0.52]);
  }
  let v = [], tri = (a, b, c) => {
    let ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz) || 1;
    nx /= l, ny /= l, nz /= l, v.push(...a, nx, ny, nz, ...b, nx, ny, nz, ...c, nx, ny, nz);
  };
  for (let i = 0; i < 6; i++) {
    let p0 = ring[i], p1 = ring[(i + 1) % 6];
    tri(top, p1, p0), tri(bot, p0, p1);
  }
  return new Float32Array(v);
}
function buildTorus(majorR = 0.5, tubeR = 0.04, segs = 36, tSegs = 8) {
  let v = [], pt = (u, w) => {
    let cu = Math.cos(u), su = Math.sin(u), cw = Math.cos(w), sw = Math.sin(w), r = majorR + tubeR * cw;
    return [r * cu, tubeR * sw, r * su, cw * cu, sw, cw * su];
  };
  for (let i = 0; i < segs; i++) {
    let u0 = i / segs * TAU, u1 = (i + 1) / segs * TAU;
    for (let j = 0; j < tSegs; j++) {
      let w0 = j / tSegs * TAU, w1 = (j + 1) / tSegs * TAU, a = pt(u0, w0), b = pt(u1, w0), c = pt(u1, w1), d = pt(u0, w1);
      v.push(...a, ...b, ...c, ...a, ...c, ...d);
    }
  }
  return new Float32Array(v);
}
function hitAABB(orig, dir, center, size) {
  let tmin = -1 / 0, tmax = 1 / 0;
  for (let i = 0; i < 3; i++) {
    let lo = center[i] - size[i] * 0.5, hi = center[i] + size[i] * 0.5, inv = 1 / (dir[i] || 1e-9), t0 = (lo - orig[i]) * inv, t1 = (hi - orig[i]) * inv;
    if (inv < 0) {
      let tmp = t0;
      t0 = t1, t1 = tmp;
    }
    if (tmin = Math.max(tmin, t0), tmax = Math.min(tmax, t1), tmax < tmin) return null;
  }
  return tmax > 0 ? Math.max(0, tmin) : null;
}
function mountRaytracer3dStage(hostEl, initialOpts = {}) {
  let wrap = document.createElement("div");
  wrap.className = "rt-3d-wrap";
  let viewport = document.createElement("div");
  viewport.className = "rt-3d-viewport";
  let glCanvas = document.createElement("canvas");
  glCanvas.className = "rt-3d-gl", glCanvas.setAttribute("aria-label", "Interactive 3D BVH Sibling Bounding Boxes and Laser Ray Stage");
  let hudCanvas = document.createElement("canvas");
  hudCanvas.className = "rt-3d-hud", hudCanvas.setAttribute("aria-hidden", "true"), viewport.append(glCanvas, hudCanvas);
  let bar = document.createElement("div");
  bar.className = "rt-3d-bar";
  let presets = [
    ["iso", "Isometric 3D"],
    ["top", "Top-Down"],
    ["close", "Close-Up"]
  ], cam = { yaw: 0.48, pitch: 0.44, dist: 8.6, target: [0, 0.18, 0] }, goal = { ...cam, target: [...cam.target] };
  for (let [key, label] of presets) {
    let b = document.createElement("button");
    b.type = "button", b.className = "rt-3d-btn", b.textContent = label, b.addEventListener("click", () => {
      key === "top" ? goal = { yaw: 0, pitch: 1.34, dist: 8.3, target: [0, 0.1, 0] } : key === "close" ? goal = { yaw: 0.82, pitch: 0.28, dist: 5.9, target: [0.9, 0.15, 0] } : goal = { yaw: 0.48, pitch: 0.44, dist: 8.6, target: [0, 0.18, 0] };
    }), bar.append(b);
  }
  let hint = document.createElement("span");
  hint.className = "rt-3d-hint", hint.textContent = "Drag orbit · Shift+Drag ray · Scroll zoom", bar.append(hint), wrap.append(viewport, bar), hostEl.append(wrap);
  let gl = glCanvas.getContext("webgl", { antialias: !0, alpha: !1 }) || glCanvas.getContext("experimental-webgl", { antialias: !0, alpha: !1 }), hctx = hudCanvas.getContext("2d"), prog = null, loc = {}, meshes = {};
  if (gl) {
    let compile = (type, src) => {
      let s = gl.createShader(type);
      return gl.shaderSource(s, src), gl.compileShader(s), s;
    };
    prog = gl.createProgram(), gl.attachShader(prog, compile(gl.VERTEX_SHADER, VS)), gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FS)), gl.linkProgram(prog), loc = {
      aPos: gl.getAttribLocation(prog, "aPos"),
      aNorm: gl.getAttribLocation(prog, "aNorm"),
      uModel: gl.getUniformLocation(prog, "uModel"),
      uVP: gl.getUniformLocation(prog, "uVP"),
      uColor: gl.getUniformLocation(prog, "uColor"),
      uEmissive: gl.getUniformLocation(prog, "uEmissive"),
      uEye: gl.getUniformLocation(prog, "uEye"),
      uUnlit: gl.getUniformLocation(prog, "uUnlit")
    };
    let mk = (arr) => {
      let buf = gl.createBuffer();
      return gl.bindBuffer(gl.ARRAY_BUFFER, buf), gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW), { buf, count: arr.length / 6 };
    }, box = buildBox();
    meshes = {
      box: mk(box.tri),
      boxWire: mk(box.wire),
      sphere: mk(buildSphere()),
      cyl: mk(buildCyl()),
      prism: mk(buildPrism()),
      torus: mk(buildTorus())
    }, gl.enable(gl.DEPTH_TEST), gl.enable(gl.BLEND);
  }
  let state = {
    mode: "bvh",
    // "bvh" | "brute"
    rayAngleDeg: 8,
    rayElev: 0,
    triCount: 2048,
    boxTests: null,
    triTests: null,
    onRayDrag: null,
    ...initialOpts
  }, dragging = !1, dragMode = "orbit", lx = 0, ly = 0;
  glCanvas.addEventListener("pointerdown", (ev) => {
    dragging = !0, lx = ev.clientX, ly = ev.clientY, dragMode = ev.shiftKey ? "ray" : "orbit", glCanvas.setPointerCapture(ev.pointerId);
  }), glCanvas.addEventListener("pointermove", (ev) => {
    if (!dragging) return;
    let dx = ev.clientX - lx, dy = ev.clientY - ly;
    lx = ev.clientX, ly = ev.clientY, dragMode === "ray" ? (state.rayAngleDeg = clamp(state.rayAngleDeg + dx * 0.35, -45, 45), state.rayElev = clamp(state.rayElev - dy * 8e-3, -0.55, 0.75), state.onRayDrag?.(Math.round(state.rayAngleDeg), state.rayElev)) : (goal.yaw -= dx * 85e-4, goal.pitch = clamp(goal.pitch + dy * 7e-3, 0.1, 1.46));
  });
  let end = () => {
    dragging = !1;
  };
  glCanvas.addEventListener("pointerup", end), glCanvas.addEventListener("pointercancel", end), glCanvas.addEventListener("wheel", (ev) => {
    ev.preventDefault(), goal.dist = clamp(goal.dist + ev.deltaY * 6e-3, 4.4, 13.8);
  }, { passive: !1 });
  let raf = 0, render2 = (now) => {
    let t = now * 1e-3, rect2 = viewport.getBoundingClientRect(), w = Math.max(260, Math.round(rect2.width || 560)), h = Math.max(220, Math.round(rect2.height || 310)), dpr = Math.min(2, window.devicePixelRatio || 1);
    (glCanvas.width !== Math.round(w * dpr) || glCanvas.height !== Math.round(h * dpr)) && (glCanvas.width = hudCanvas.width = Math.round(w * dpr), glCanvas.height = hudCanvas.height = Math.round(h * dpr)), cam.yaw = lerp(cam.yaw, goal.yaw, 0.1), cam.pitch = lerp(cam.pitch, goal.pitch, 0.1), cam.dist = lerp(cam.dist, goal.dist, 0.1), cam.target[0] = lerp(cam.target[0], goal.target[0], 0.1), cam.target[1] = lerp(cam.target[1], goal.target[1], 0.1), cam.target[2] = lerp(cam.target[2], goal.target[2], 0.1);
    let cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch), eye = [
      cam.target[0] + cam.dist * cp * Math.sin(cam.yaw),
      cam.target[1] + cam.dist * sp,
      cam.target[2] + cam.dist * cp * Math.cos(cam.yaw)
    ], vp = mat4Multiply(mat4Perspective(42 * Math.PI / 180, w / h, 0.1, 60), mat4LookAt(eye, cam.target)), draws = [], labels = [], box = (pos, scale2, color, opts = {}) => draws.push({ mesh: "box", pos, rot: opts.rot || [0, 0, 0], scale: scale2, color, ...opts }), wire = (pos, scale2, color, opts = {}) => draws.push({ mesh: "boxWire", mode: "lines", pos, rot: opts.rot || [0, 0, 0], scale: scale2, color, unlit: !0, ...opts }), sphere2 = (pos, r, color, opts = {}) => draws.push({ mesh: "sphere", pos, rot: [0, 0, 0], scale: [r * 2, r * 2, r * 2], color, ...opts }), prism = (pos, scale2, color, opts = {}) => draws.push({ mesh: "prism", pos, rot: opts.rot || [0, 0, 0], scale: scale2, color, ...opts }), torus = (pos, scale2, color, opts = {}) => draws.push({ mesh: "torus", pos, rot: opts.rot || [0, 0, 0], scale: scale2, color, ...opts }), cyl = (pos, scale2, color, opts = {}) => draws.push({ mesh: "cyl", pos, rot: opts.rot || [0, 0, 0], scale: scale2, color, ...opts }), beam = (a, b, r, color, opts = {}) => {
      let dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], len = Math.hypot(dx, dy, dz) || 1, rx = Math.acos(clamp(dy / len, -1, 1)), ry = Math.atan2(dx / len, dz / len);
      draws.push({ mesh: "cyl", pos: [(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5, (a[2] + b[2]) * 0.5], rot: [rx, ry, 0], scale: [r * 2, len, r * 2], color, ...opts });
    };
    cyl([0, -1.45, 0], [6.5, 0.16, 6.5], [...PAL.deck, 1]), torus([0, -1.36, 0], [6.45, 0.45, 6.45], [...PAL.cyan, 0.25], { unlit: !0, additive: !0 });
    let rootCenter = [0, 0.15, 0], rootSize = [4.85, 2.5, 2.65], leftCenter = [-1.35, 0.12, -0.3], leftSize = [1.72, 1.85, 1.72], rightCenter = [1.2, 0.15, 0.15], rightSize = [1.9, 1.95, 1.9], rayStart = [-2.85, 0.15 + state.rayElev * 1.4, 2.15], yawRad = state.rayAngleDeg * Math.PI / 180, baseTarget = [1.2, 0.15 + state.rayElev * 2.2, 0.15], dx0 = baseTarget[0] - rayStart[0], dz0 = baseTarget[2] - rayStart[2], rxDir = dx0 * Math.cos(yawRad) - dz0 * Math.sin(yawRad), rzDir = dx0 * Math.sin(yawRad) + dz0 * Math.cos(yawRad), ryDir = baseTarget[1] - rayStart[1], rLen = Math.hypot(rxDir, ryDir, rzDir) || 1, dir = [rxDir / rLen, ryDir / rLen, rzDir / rLen], tRoot = hitAABB(rayStart, dir, rootCenter, rootSize), tLeft = tRoot !== null ? hitAABB(rayStart, dir, leftCenter, leftSize) : null, tRight = tRoot !== null ? hitAABB(rayStart, dir, rightCenter, rightSize) : null, isBvh = state.mode === "bvh", hitLeft = tLeft !== null, hitRight = tRight !== null, hitAny = hitLeft || hitRight, pulse = 0.5 + 0.5 * Math.sin(t * 4), rootCol = isBvh ? tRoot === null ? PAL.crimson : PAL.cyan : PAL.amber;
    wire(rootCenter, rootSize, [...rootCol, 0.85]), box(rootCenter, rootSize, [...rootCol, tRoot === null ? 0.14 : 0.05], { additive: !0 });
    let leftCol = isBvh ? hitLeft ? PAL.emerald : PAL.slate : PAL.amber;
    wire(leftCenter, leftSize, [...leftCol, hitLeft || !isBvh ? 0.9 : 0.45]);
    for (let i = 0; i < 6; i++) {
      let a = i / 6 * TAU;
      prism(
        [leftCenter[0] + Math.cos(a) * 0.36, leftCenter[1] + (i % 2 - 0.5) * 0.32, leftCenter[2] + Math.sin(a) * 0.36],
        [0.34, 0.38, 0.34],
        [...isBvh && !hitLeft ? [0.35, 0.41, 0.51] : hitLeft ? PAL.emerald : PAL.amber, 0.78],
        { rot: [i * 0.5, t * 0.2 + i, 0] }
      );
    }
    let rightCol = isBvh ? hitRight ? PAL.emerald : PAL.slate : PAL.amber;
    wire(rightCenter, rightSize, [...rightCol, hitRight || !isBvh ? 0.92 : 0.45]), isBvh && wire(rightCenter, [1.28, 1.32, 1.32], [...hitRight ? PAL.emerald : PAL.slate, hitRight ? 0.95 : 0.3]), prism(rightCenter, [1.05, 1.15, 1.05], [...PAL.cyan, 0.42], { rot: [0, t * 0.25, 0] }), sphere2(rightCenter, 0.28, [...PAL.silver, 1], { emissive: [0.08, 0.16, 0.22] });
    let hitDist = 6.2, impactPt = null;
    hitLeft && (!hitRight || tLeft < tRight) ? (hitDist = tLeft + 0.45, impactPt = [rayStart[0] + dir[0] * hitDist, rayStart[1] + dir[1] * hitDist, rayStart[2] + dir[2] * hitDist]) : hitRight && (hitDist = tRight + 0.55, impactPt = [rayStart[0] + dir[0] * hitDist, rayStart[1] + dir[1] * hitDist, rayStart[2] + dir[2] * hitDist]);
    let rayEnd = impactPt || [rayStart[0] + dir[0] * 5.8, rayStart[1] + dir[1] * 5.8, rayStart[2] + dir[2] * 5.8], rayCol = hitAny ? PAL.amber : PAL.crimson;
    beam(rayStart, rayEnd, 0.045, [...rayCol, 1], { emissive: [rayCol[0] * 0.6, rayCol[1] * 0.6, rayCol[2] * 0.6], unlit: !0 }), sphere2(rayStart, 0.13, [...rayCol, 1], { emissive: [0.45, 0.28, 0.04] }), impactPt && (sphere2(impactPt, 0.12 + pulse * 0.05, [...PAL.emerald, 0.92], { additive: !0 }), beam(impactPt, [impactPt[0] + 1.35, impactPt[1] - 0.55, impactPt[2] - 0.95], 0.03, [...PAL.emerald, 0.85], { additive: !0, unlit: !0 }));
    let triShown = state.triTests ?? (isBvh ? hitAny ? 7 : 0 : state.triCount);
    if (labels.push({
      p: [leftCenter[0], 1.28, 0],
      text: isBvh ? hitLeft ? "Left Leaf Hit" : "Left Box: Skipped" : `Brute: ${state.triCount} tris`,
      b: isBvh ? hitLeft ? "#10b981" : "#64748b" : "#f59e0b"
    }), labels.push({
      p: [rightCenter[0], 1.45, 0],
      text: isBvh ? hitRight ? `Right Leaf Hit (${triShown} tris)` : tRoot === null ? "Root Miss (0 tris)" : "Right Leaf: Skipped" : "All Boxes Checked",
      b: hitRight ? "#10b981" : tRoot === null ? "#ef4444" : "#38bdf8"
    }), labels.push({
      p: rayStart,
      text: `Laser Ray (${Math.round(state.rayAngleDeg)} deg)`,
      b: "#f59e0b"
    }), gl && prog) {
      gl.viewport(0, 0, glCanvas.width, glCanvas.height), gl.clearColor(0.047, 0.078, 0.141, 1), gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT), gl.useProgram(prog), gl.uniformMatrix4fv(loc.uVP, !1, vp), gl.uniform3fv(loc.uEye, new Float32Array(eye));
      let drawPass = (items, mask, add2) => {
        gl.depthMask(mask), gl.blendFunc(gl.SRC_ALPHA, add2 ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
        for (let d of items) {
          let m = meshes[d.mesh];
          gl.bindBuffer(gl.ARRAY_BUFFER, m.buf), gl.enableVertexAttribArray(loc.aPos), gl.vertexAttribPointer(loc.aPos, 3, gl.FLOAT, !1, 24, 0), gl.enableVertexAttribArray(loc.aNorm), gl.vertexAttribPointer(loc.aNorm, 3, gl.FLOAT, !1, 24, 12), gl.uniformMatrix4fv(loc.uModel, !1, mat4TRS(d.pos, d.rot, d.scale)), gl.uniform4f(loc.uColor, d.color[0], d.color[1], d.color[2], d.color[3] ?? 1);
          let em = d.emissive || [0, 0, 0];
          gl.uniform3f(loc.uEmissive, em[0], em[1], em[2]), gl.uniform1f(loc.uUnlit, d.unlit ? 1 : 0), gl.drawArrays(d.mode === "lines" ? gl.LINES : gl.TRIANGLES, 0, m.count);
        }
      };
      drawPass(draws.filter((d) => !d.additive && (d.color[3] ?? 1) >= 0.99), !0, !1), drawPass(draws.filter((d) => d.additive || (d.color[3] ?? 1) < 0.99), !1, !0), gl.depthMask(!0);
    }
    if (hctx) {
      hctx.save(), hctx.setTransform(dpr, 0, 0, dpr, 0, 0), hctx.clearRect(0, 0, w, h);
      let compact = w < 460;
      hctx.font = compact ? "700 10px Menlo, Consolas, monospace" : "700 11px Menlo, Consolas, monospace", hctx.textBaseline = "middle";
      let padX = compact ? 5 : 7, bh = compact ? 18 : 20, margin = 5, pts = labels.map((lb) => ({ ...lb, pt: projectPoint(vp, lb.p, w, h) })).filter((x) => x.pt.visible).map((lb) => {
        let tw = hctx.measureText(lb.text).width, bw = Math.min(w - 16, tw + padX * 2), ax = clamp(lb.pt.sx, 10, w - 10), ay = clamp(lb.pt.sy, 10, h - 10);
        return { ...lb, ax, ay, x: clamp(ax - bw / 2, 8, w - bw - 8), y: clamp(ay - bh / 2, 8, h - bh - 8), bw, bh };
      }).sort((a, b) => a.ay - b.ay || a.ax - b.ax), placed = [], overlaps = (r1, r2) => r1.x < r2.x + r2.bw + margin && r1.x + r1.bw + margin > r2.x && r1.y < r2.y + r2.bh + margin && r1.y + r1.bh + margin > r2.y;
      for (let boxItem of pts) {
        let bx = boxItem.x, by = boxItem.y, cands = [[0, 0]];
        for (let s = 1; s <= 8; s++) {
          let dy = s * (bh + 5);
          if (cands.push([0, -dy], [0, dy]), s <= 4) {
            let dx = s * 30;
            cands.push([-dx, -dy * 0.5], [dx, -dy * 0.5], [-dx, dy * 0.5], [dx, dy * 0.5]);
          }
        }
        for (let [ox, oy] of cands) {
          let cx = clamp(boxItem.x + ox, 8, w - boxItem.bw - 8), cy = clamp(boxItem.y + oy, 8, h - boxItem.bh - 8), cand = { x: cx, y: cy, bw: boxItem.bw, bh: boxItem.bh };
          if (!placed.some((p) => overlaps(cand, p))) {
            bx = cx, by = cy;
            break;
          }
        }
        boxItem.x = bx, boxItem.y = by, placed.push(boxItem);
      }
      for (let lb of placed) {
        let cx = lb.x + lb.bw / 2, cy = lb.y + lb.bh / 2;
        Math.hypot(cx - lb.ax, cy - lb.ay) > 12 && (hctx.strokeStyle = lb.b, hctx.lineWidth = 1.2, hctx.beginPath(), hctx.moveTo(lb.ax, lb.ay), hctx.lineTo(cx, cy), hctx.stroke(), hctx.fillStyle = lb.b, hctx.beginPath(), hctx.arc(lb.ax, lb.ay, 2.5, 0, TAU), hctx.fill()), hctx.fillStyle = "#0f172a", hctx.strokeStyle = lb.b, hctx.lineWidth = 1.25, hctx.beginPath(), hctx.roundRect(lb.x, lb.y, lb.bw, lb.bh, 5), hctx.fill(), hctx.stroke(), hctx.fillStyle = "#f8fafc", hctx.fillText(lb.text, lb.x + padX, lb.y + lb.bh / 2 + 0.5, lb.bw - padX * 2);
      }
      hctx.restore();
    }
    raf = requestAnimationFrame(render2);
  };
  return raf = requestAnimationFrame(render2), {
    update(next) {
      state = { ...state, ...next };
    },
    destroy() {
      raf && cancelAnimationFrame(raf);
    }
  };
}
var TAU, clamp, lerp, VS, FS, PAL, init_d_stage = __esm({
  "3d-stage.js"() {
    TAU = Math.PI * 2, clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), lerp = (a, b, t) => a + (b - a) * t;
    VS = `
attribute vec3 aPos;
attribute vec3 aNorm;
uniform mat4 uModel;
uniform mat4 uVP;
varying vec3 vWP;
varying vec3 vWN;
void main() {
  vec4 wp = uModel * vec4(aPos, 1.0);
  vWP = wp.xyz;
  vWN = mat3(uModel) * aNorm;
  gl_Position = uVP * wp;
}`, FS = `
precision mediump float;
uniform vec4 uColor;
uniform vec3 uEmissive;
uniform vec3 uEye;
uniform float uUnlit;
varying vec3 vWP;
varying vec3 vWN;
void main() {
  if (uUnlit > 0.5) { gl_FragColor = vec4(uColor.rgb + uEmissive, uColor.a); return; }
  vec3 N = normalize(vWN);
  vec3 V = normalize(uEye - vWP);
  vec3 L = normalize(vec3(5.0, 9.0, 6.0));
  float diff = max(dot(N, L), 0.0);
  float spec = pow(max(dot(N, normalize(L + V)), 0.0), 34.0) * 0.65;
  float rim = pow(1.0 - max(dot(N, V), 0.0), 2.6) * 0.48;
  vec3 col = uColor.rgb * (0.3 + 0.7 * diff) + vec3(0.95, 0.98, 1.0) * spec + (uColor.rgb + 0.3) * rim + uEmissive;
  gl_FragColor = vec4(col, uColor.a);
}`, PAL = {
      cyan: [0.13, 0.83, 0.93],
      emerald: [0.06, 0.72, 0.51],
      amber: [0.92, 0.58, 0.06],
      crimson: [0.88, 0.17, 0.18],
      slate: [0.24, 0.31, 0.42],
      silver: [0.76, 0.82, 0.9],
      deck: [0.11, 0.16, 0.25]
    };
  }
});

// course.js
var course_exports = {};
function paint(canvas, scene, cam, opts) {
  let t = performance.now(), floats = render(scene, cam, W, H, opts), ms = performance.now() - t;
  return canvas.getContext("2d").putImageData(new ImageData(toRGBA(floats, W, H), W, H), 0, 0), { floats, ms };
}
function sliderRow(label, min, max, step2, value, oninput, show = (v) => v) {
  let input = el("input", { type: "range", min, max, step: step2, value }), val = el("b", { text: show(value) });
  return input.addEventListener("input", () => {
    val.textContent = show(parseFloat(input.value)), oninput(parseFloat(input.value));
  }), el("label", {}, [el("span", {}, [document.createTextNode(label + ": "), val]), input]);
}
function toggle(options, value, onchange, labelText) {
  let wrap = el("div", { class: "toggle", role: "group", ...labelText ? { "aria-label": labelText } : {} }), buttons = options.map(([v, text]) => {
    let btn = el("button", { type: "button", text, "aria-pressed": String(v === value), onclick: () => {
      for (let o of buttons) o.setAttribute("aria-pressed", "false");
      btn.setAttribute("aria-pressed", "true"), onchange(v);
    } });
    return btn;
  });
  return buttons.forEach((b) => wrap.append(b)), labelText ? el("div", {}, [el("span", { class: "toggle-label", text: labelText }), wrap]) : wrap;
}
function workedDiagram(id) {
  let pic = svg("svg", { viewBox: "0 0 640 165", role: "img", "aria-label": `Worked example diagram for lesson ${id}` });
  return id === 1 ? pic.append(
    svg("text", { x: 18, y: 24, class: "lbl" }, "32-bit float rounding nudges the hit point slightly inside the sphere"),
    svg("path", { d: "M 40 130 Q 320 40 600 130", fill: "#fdf2f2", stroke: "#800000", "stroke-width": 2.5 }),
    svg("circle", { cx: 290, cy: 84, r: 6, fill: "#1a6b2f" }),
    svg("text", { x: 165, y: 66, class: "lbl ok" }, "Exact hit on skin"),
    svg("circle", { cx: 315, cy: 96, r: 6, fill: "#800000" }),
    svg("text", { x: 332, y: 112, class: "lbl bad" }, "Rounded 32-bit point (-2e-8 inside)"),
    svg("line", { x1: 315, y1: 96, x2: 390, y2: 36, stroke: "#b45309", "stroke-width": 2.5, "stroke-dasharray": "5 3" }),
    svg("circle", { cx: 338, cy: 78, r: 5, fill: "#800000" }),
    svg("text", { x: 398, y: 42, class: "lbl" }, "Shadow ray -> sun hits skin at t = 2e-8!"),
    svg("text", { x: 18, y: 152, class: "lbl ok" }, "Fix: ignore hits closer than tMin = 1e-4 so the shadow ray escapes cleanly.")
  ) : id === 2 ? pic.append(
    svg("text", { x: 18, y: 24, class: "lbl" }, "Sphere at (0,0,0), radius 1 · Discriminant b² − 4ac classifies every ray"),
    svg("circle", { cx: 460, cy: 92, r: 48, fill: "#f3c7c1", stroke: "#800000", "stroke-width": 2 }),
    svg("line", { x1: 30, y1: 36, x2: 590, y2: 36, stroke: "#800000", "stroke-width": 2, "stroke-dasharray": "5 4" }),
    svg("text", { x: 34, y: 52, class: "lbl bad" }, "y = 1.5 -> disc = -5 (< 0): MISS"),
    svg("line", { x1: 30, y1: 44, x2: 590, y2: 44, stroke: "#b45309", "stroke-width": 2 }),
    svg("circle", { cx: 460, cy: 44, r: 5, fill: "#b45309" }),
    svg("line", { x1: 30, y1: 92, x2: 590, y2: 92, stroke: "#1a6b2f", "stroke-width": 2.5 }),
    svg("circle", { cx: 412, cy: 92, r: 5, fill: "#1a6b2f" }),
    svg("circle", { cx: 508, cy: 92, r: 5, fill: "#1a6b2f" }),
    svg("text", { x: 34, y: 84, class: "lbl ok" }, "y = 0 -> disc = +4 (> 0): t0 = 2, t1 = 4"),
    svg("text", { x: 34, y: 148, class: "lbl muted" }, "y = 1.0 grazes the rim (disc = 0, single root t = 3).")
  ) : id === 3 ? pic.append(
    svg("text", { x: 18, y: 24, class: "lbl" }, "Unit Normal n · Sun Direction l = cos(angle)"),
    svg("rect", { x: 20, y: 40, width: 186, height: 88, rx: 6, fill: "#eef6ef", stroke: "#1a6b2f" }),
    svg("text", { x: 113, y: 68, "text-anchor": "middle", class: "lbl ok" }, "0° Overhead"),
    svg("text", { x: 113, y: 94, "text-anchor": "middle", class: "lbl mono" }, "cos 0° = 1.00"),
    svg("text", { x: 113, y: 114, "text-anchor": "middle", class: "lbl muted" }, "100% brightness"),
    svg("rect", { x: 226, y: 40, width: 186, height: 88, rx: 6, fill: "#eef4ff", stroke: "#1d4ed8" }),
    svg("text", { x: 319, y: 68, "text-anchor": "middle", class: "lbl cobalt" }, "60° Tilted"),
    svg("text", { x: 319, y: 94, "text-anchor": "middle", class: "lbl mono" }, "cos 60° = 0.50"),
    svg("text", { x: 319, y: 114, "text-anchor": "middle", class: "lbl muted" }, "50% brightness"),
    svg("rect", { x: 432, y: 40, width: 188, height: 88, rx: 6, fill: "#fdf2f2", stroke: "#800000" }),
    svg("text", { x: 526, y: 68, "text-anchor": "middle", class: "lbl bad" }, "120° Back Side"),
    svg("text", { x: 526, y: 94, "text-anchor": "middle", class: "lbl mono" }, "max(0, -0.5) = 0"),
    svg("text", { x: 526, y: 114, "text-anchor": "middle", class: "lbl muted" }, "Clamped to dark"),
    svg("text", { x: 20, y: 150, class: "lbl muted" }, "Plus a shadow ray to the sun: if blocked, direct light multiplies by 0.")
  ) : id === 4 ? pic.append(
    svg("text", { x: 18, y: 24, class: "lbl" }, "Two Facing Mirrors with maxDepth = 1"),
    svg("rect", { x: 22, y: 44, width: 140, height: 74, rx: 6, fill: "#eef4ff", stroke: "#1d4ed8" }),
    svg("text", { x: 92, y: 74, "text-anchor": "middle", class: "lbl cobalt" }, "Camera Ray"),
    svg("text", { x: 92, y: 98, "text-anchor": "middle", class: "lbl mono" }, "depth = 0"),
    svg("line", { x1: 162, y1: 81, x2: 212, y2: 81, stroke: "#1d4ed8", "stroke-width": 2 }),
    svg("rect", { x: 214, y: 44, width: 170, height: 74, rx: 6, fill: "#dff0e2", stroke: "#1a6b2f" }),
    svg("text", { x: 299, y: 74, "text-anchor": "middle", class: "lbl ok" }, "Mirror A Reflects"),
    svg("text", { x: 299, y: 98, "text-anchor": "middle", class: "lbl mono" }, "depth 0 < 1 -> OK"),
    svg("line", { x1: 384, y1: 81, x2: 434, y2: 81, stroke: "#800000", "stroke-width": 2 }),
    svg("rect", { x: 436, y: 44, width: 182, height: 74, rx: 6, fill: "#fdf2f2", stroke: "#800000" }),
    svg("text", { x: 527, y: 74, "text-anchor": "middle", class: "lbl bad" }, "Mirror B Stops"),
    svg("text", { x: 527, y: 98, "text-anchor": "middle", class: "lbl mono" }, "depth 1 == 1 -> sky"),
    svg("text", { x: 22, y: 146, class: "lbl muted" }, "Raise maxDepth to 3 to bounce back and forth into an infinite-looking mirror tunnel.")
  ) : id === 5 ? pic.append(
    svg("text", { x: 18, y: 24, class: "lbl" }, "Glass (IOR = 1.5): Clear Head-On (4%), Mirror Rim (100%), Internal Trap"),
    svg("rect", { x: 20, y: 40, width: 280, height: 88, rx: 6, fill: "#eef6ef", stroke: "#1a6b2f" }),
    svg("text", { x: 34, y: 66, class: "lbl ok" }, "Head-On (0°): r0 = 4%"),
    svg("text", { x: 34, y: 92, class: "lbl mono" }, "((1 - 1.5)/(1 + 1.5))² = 0.04"),
    svg("text", { x: 34, y: 114, class: "lbl muted" }, "96% bends inside via Snell"),
    svg("rect", { x: 320, y: 40, width: 300, height: 88, rx: 6, fill: "#fdf2f2", stroke: "#800000" }),
    svg("text", { x: 334, y: 66, class: "lbl bad" }, "Inside Glass at 60°: Trapped"),
    svg("text", { x: 334, y: 92, class: "lbl mono" }, "sin(60°) × 1.5 = 1.30 > 1"),
    svg("text", { x: 334, y: 114, class: "lbl muted" }, "Total internal reflection = 100%"),
    svg("text", { x: 20, y: 150, class: "lbl muted" }, "At grazing angles near 90° outside, (1 - cos)^5 pushes outer reflection toward 100%.")
  ) : id === 6 ? pic.append(
    svg("text", { x: 18, y: 24, class: "lbl" }, "AABB Edge Case: Ray on Top Face (y = 1) with dir = (1, 0, 0)"),
    svg("rect", { x: 20, y: 42, width: 260, height: 86, rx: 6, fill: "#eef4ff", stroke: "#1d4ed8" }),
    svg("text", { x: 34, y: 68, class: "lbl mono" }, "invDir.y = 1 / 0 = Infinity"),
    svg("text", { x: 34, y: 92, class: "lbl mono" }, "tFar.y = (1 - 1) × ∞ = NaN"),
    svg("text", { x: 34, y: 116, class: "lbl bad" }, "Math.min(t1, NaN) -> NaN (MISS!)"),
    svg("rect", { x: 310, y: 42, width: 310, height: 86, rx: 6, fill: "#eef6ef", stroke: "#1a6b2f" }),
    svg("text", { x: 324, y: 68, class: "lbl ok" }, "NaN-Safe Guard:"),
    svg("text", { x: 324, y: 92, class: "lbl mono" }, "if (tFar < t1) t1 = tFar;"),
    svg("text", { x: 324, y: 116, class: "lbl ok" }, "NaN < t1 is false -> keeps HIT!"),
    svg("text", { x: 20, y: 150, class: "lbl muted" }, "One < comparison avoids NaN poisoning without needing an extra if(isNaN).")
  ) : id === 7 ? pic.append(
    svg("text", { x: 18, y: 24, class: "lbl" }, "1,000 Triangles: Brute Force vs. SAH Bounding-Box Tree (BVH)"),
    svg("rect", { x: 20, y: 44, width: 580, height: 32, rx: 4, fill: "#f9d2d2", stroke: "#800000" }),
    svg("text", { x: 32, y: 65, class: "lbl bad" }, "Brute Force: 1,000 triangle tests on EVERY ray"),
    svg("rect", { x: 20, y: 90, width: 72, height: 32, rx: 4, fill: "#dff0e2", stroke: "#1a6b2f" }),
    svg("text", { x: 102, y: 111, class: "lbl ok" }, "BVH (SAH): ~50 cheap box tests + ~3 triangle tests (15x+ faster)"),
    svg("text", { x: 20, y: 148, class: "lbl muted" }, "SAH scores cuts by box surfaceArea × count so empty space is pruned first.")
  ) : pic.append(
    svg("text", { x: 18, y: 24, class: "lbl" }, "One Pixel Square: 1 Center Ray vs. 4×4 Stratified Grid (16 Rays)"),
    svg("rect", { x: 36, y: 42, width: 92, height: 92, fill: "#f3c7c1", stroke: "#1b1b1b", "stroke-width": 2 }),
    svg("circle", { cx: 82, cy: 88, r: 5, fill: "#800000" }),
    svg("text", { x: 144, y: 74, class: "lbl bad" }, "1 center sample"),
    svg("text", { x: 144, y: 98, class: "lbl muted" }, "All red or all sky -> jagged stairs"),
    svg("rect", { x: 360, y: 42, width: 92, height: 92, fill: "#eef6ef", stroke: "#1a6b2f", "stroke-width": 2 }),
    svg("line", { x1: 383, y1: 42, x2: 383, y2: 134, stroke: "#b9b4a8" }),
    svg("line", { x1: 406, y1: 42, x2: 406, y2: 134, stroke: "#b9b4a8" }),
    svg("line", { x1: 429, y1: 42, x2: 429, y2: 134, stroke: "#b9b4a8" }),
    svg("line", { x1: 360, y1: 65, x2: 452, y2: 65, stroke: "#b9b4a8" }),
    svg("line", { x1: 360, y1: 88, x2: 452, y2: 88, stroke: "#b9b4a8" }),
    svg("line", { x1: 360, y1: 111, x2: 452, y2: 111, stroke: "#b9b4a8" }),
    svg("text", { x: 468, y: 74, class: "lbl ok" }, "16 stratified rays"),
    svg("text", { x: 468, y: 98, class: "lbl muted" }, "1 jittered ray per sub-cell -> smooth edge")
  ), pic;
}
function choiceBlock(spec, kind) {
  let name = `${kind}-${Math.random().toString(36).slice(2)}`, choices = el("div", { class: "choices" });
  spec.options.forEach((text, i) => choices.append(el("label", {}, [el("input", { type: "radio", name, value: i }), document.createTextNode(text)])));
  let verdict = el("div", { class: "verdict", hidden: "" }), btn = el("button", {
    type: "button",
    class: "classic-button",
    text: kind === "predict" ? "Check my answer" : "Check transfer case",
    onclick: () => {
      let picked = choices.querySelector("input:checked");
      if (!picked) {
        verdict.hidden = !1, verdict.className = "verdict", verdict.textContent = "Pick one option first.";
        return;
      }
      let right = parseInt(picked.value, 10) === spec.answer;
      verdict.hidden = !1, verdict.className = "verdict " + (right ? "right" : "wrong"), verdict.innerHTML = (right ? "Right. " : `Not quite — the answer is "${spec.options[spec.answer]}". `) + (spec.reveal || spec.explain);
    }
  });
  return el("div", { class: "predict" }, [el("p", { class: "q", text: spec.question }), choices, btn, verdict]);
}
function mountHeroStage(parent) {
  let box = el("div", { class: "lab" }), stageHost = el("div"), mode = "bvh", rayAngle = 8, readout = el("div", { class: "readout" }), angleRow = sliderRow("Laser ray angle", -45, 45, 1, rayAngle, (v) => {
    rayAngle = v, sync();
  }, (v) => v + "°"), angleInput = angleRow.querySelector("input"), angleVal = angleRow.querySelector("b"), stage3d = mountRaytracer3dStage(stageHost, {
    mode,
    rayAngleDeg: rayAngle,
    triCount: 2048,
    onRayDrag: (deg) => {
      rayAngle = deg, angleInput && (angleInput.value = String(deg)), angleVal && (angleVal.textContent = deg + "°"), sync();
    }
  });
  activeStages.push(stage3d);
  let sync = () => {
    let triTests = mode === "bvh" ? Math.abs(rayAngle) > 34 ? 0 : 7 : 2048;
    stage3d.update({ mode, rayAngleDeg: rayAngle, triCount: 2048, triTests }), readout.innerHTML = mode === "bvh" ? `Traversal: <b>BVH Hierarchy (skip empty boxes)</b> · ray ${rayAngle}° · <span class="ok">${triTests}</span> triangle checks (sibling box pruned)` : `Traversal: <b>Brute Force (check every triangle)</b> · ray ${rayAngle}° · <b>2,048</b> triangle checks across all boxes`;
  };
  box.append(
    el("h3", { text: "Interactive 3D BVH & Ray Stage" }),
    stageHost,
    el("div", { class: "controls" }, [
      el("span", { class: "toggle-label", text: "Traversal mode" }),
      toggle([["bvh", "BVH Hierarchy (skip empty boxes)"], ["brute", "Brute Force (check every triangle)"]], mode, (v) => {
        mode = v, sync();
      }),
      angleRow,
      readout
    ])
  ), parent.append(box), sync();
}
function step(label, ...children) {
  return el("section", { class: "step" }, [el("span", { class: "label", text: label }), ...children]);
}
function renderStartHere(art) {
  let p1Svg = svg("svg", { viewBox: "0 0 640 148", role: "img", "aria-label": "Forward sun photons waste 99.9999% of rays, while backward camera rays hit only what your eye sees" });
  p1Svg.append(
    svg("rect", { x: 16, y: 14, width: 292, height: 118, rx: 6, fill: "#fdf2f2", stroke: "#800000", "stroke-width": 2 }),
    svg("text", { x: 30, y: 40, class: "lbl bad" }, "Naive: Trace Sun Photons Forward"),
    svg("text", { x: 30, y: 66, class: "lbl muted" }, "Sun fires trillions of photons everywhere."),
    svg("text", { x: 30, y: 88, class: "lbl muted" }, "99.9999% miss your tiny camera lens."),
    svg("text", { x: 30, y: 114, class: "lbl bad" }, "Takes hours for one noisy frame"),
    svg("rect", { x: 332, y: 14, width: 292, height: 118, rx: 6, fill: "#eef6ef", stroke: "#1a6b2f", "stroke-width": 2 }),
    svg("text", { x: 346, y: 40, class: "lbl ok" }, "Smart: Trace Backward From Pixels"),
    svg("text", { x: 346, y: 66, class: "lbl muted" }, "Fire 1 ray from the camera per pixel."),
    svg("text", { x: 346, y: 88, class: "lbl muted" }, "Follow bounces back toward lights."),
    svg("text", { x: 346, y: 114, class: "lbl ok" }, "Every single ray draws a real pixel!")
  );
  let part1 = el("section", { class: "primer-section" }, [
    el("span", { class: "primer-kicker", text: "Part 1 · The Big Idea" }),
    el("h3", { text: "Why Shoot Virtual Light Rays Backward From the Camera?" }),
    el("p", { html: "Real sunlight bounces billions of times before one photon happens to enter your eye. Simulating every photon leaving the sun would waste 99.9999% of the computer’s work on rays that hit walls behind you." }),
    el("p", { html: "<strong>Ray tracing</strong> flips the direction: start at your virtual camera, shoot one straight line through each pixel on your screen, see what it hits, and check whether the sun or a mirror feeds light onto that spot. Pixar movies and modern game GPUs use this exact loop for realistic shadows, chrome reflections, and clear glass." }),
    p1Svg
  ]), stageIdx = 0, stageSvg = svg("svg", { viewBox: "0 0 640 190", role: "img", "aria-label": "Interactive 4-stage ray lifecycle diagram" }), stageCaption = el("div", { class: "stage-caption" }), drawRayStage = () => {
    let st = startHere.rayStages[stageIdx];
    stageSvg.replaceChildren(), stageSvg.append(
      svg("rect", { x: 24, y: 74, width: 88, height: 52, rx: 6, fill: "#fff", stroke: "#1b1b1b", "stroke-width": 2 }),
      svg("text", { x: 68, y: 105, "text-anchor": "middle", class: "lbl" }, "Camera"),
      svg("circle", { cx: 340, cy: 116, r: 46, fill: stageIdx === 3 ? "#dbeafe" : "#f3c7c1", stroke: stageIdx === 3 ? "#1d4ed8" : "#800000", "stroke-width": 2 }),
      svg("text", { x: 340, y: 121, "text-anchor": "middle", class: "lbl" }, stageIdx === 3 ? "Glass Ball" : "Red Ball"),
      svg("circle", { cx: 556, cy: 40, r: 22, fill: "#fef3c7", stroke: "#b45309", "stroke-width": 2 }),
      svg("text", { x: 556, y: 45, "text-anchor": "middle", class: "lbl" }, "Sun")
    ), stageIdx === 0 ? stageSvg.append(
      svg("line", { x1: 112, y1: 100, x2: 294, y2: 112, stroke: "#1d4ed8", "stroke-width": 3 }),
      svg("circle", { cx: 294, cy: 112, r: 6, fill: "#1a6b2f" }),
      svg("text", { x: 202, y: 88, "text-anchor": "middle", class: "lbl cobalt" }, "Primary ray"),
      svg("text", { x: 294, y: 176, "text-anchor": "middle", class: "lbl ok" }, "Hits surface at distance t = 2.0")
    ) : stageIdx === 1 ? stageSvg.append(
      svg("line", { x1: 112, y1: 100, x2: 296, y2: 104, stroke: "#1d4ed8", "stroke-width": 2.5 }),
      svg("line", { x1: 296, y1: 104, x2: 534, y2: 46, stroke: "#b45309", "stroke-width": 3, "stroke-dasharray": "6 4" }),
      svg("text", { x: 425, y: 58, "text-anchor": "middle", class: "lbl" }, "Shadow ray -> sun"),
      svg("text", { x: 340, y: 176, "text-anchor": "middle", class: "lbl ok" }, "Unblocked = lit · Blocked by another object = shadow")
    ) : stageIdx === 2 ? stageSvg.append(
      svg("line", { x1: 112, y1: 100, x2: 300, y2: 96, stroke: "#1d4ed8", "stroke-width": 2.5 }),
      svg("line", { x1: 300, y1: 96, x2: 455, y2: 26, stroke: "#1a6b2f", "stroke-width": 3 }),
      svg("rect", { x: 455, y: 14, width: 64, height: 34, rx: 4, fill: "#eef6ef", stroke: "#1a6b2f" }),
      svg("text", { x: 487, y: 36, "text-anchor": "middle", class: "lbl ok" }, "Sky/Obj"),
      svg("text", { x: 340, y: 176, "text-anchor": "middle", class: "lbl ok" }, "Mirror flips ray across surface normal -> reflection")
    ) : stageSvg.append(
      svg("line", { x1: 112, y1: 100, x2: 296, y2: 108, stroke: "#1d4ed8", "stroke-width": 2.5 }),
      svg("line", { x1: 296, y1: 108, x2: 384, y2: 128, stroke: "#000080", "stroke-width": 3 }),
      svg("line", { x1: 384, y1: 128, x2: 560, y2: 144, stroke: "#000080", "stroke-width": 2.5, "stroke-dasharray": "5 3" }),
      svg("line", { x1: 296, y1: 108, x2: 368, y2: 36, stroke: "#800000", "stroke-width": 2 }),
      svg("text", { x: 340, y: 176, "text-anchor": "middle", class: "lbl cobalt" }, "Splits: 4% rim reflection + 96% bent ray through glass")
    ), stageCaption.innerHTML = `<strong>${st.title}:</strong> ${st.body}<br><span class="note">${st.badge}</span>`;
  }, part2 = el("section", { class: "primer-section" }, [
    el("span", { class: "primer-kicker", text: "Part 2 · How One Ray Draws Shadows, Mirrors & Glass" }),
    el("h3", { text: "Click Each Stage of a Virtual Light Ray" }),
    toggle(startHere.rayStages.map((s, idx) => [idx, s.label]), stageIdx, (v) => {
      stageIdx = v, drawRayStage();
    }, "Ray Stage"),
    stageSvg,
    stageCaption
  ]);
  drawRayStage();
  let triCount = 1e4, traversal = "bvh", bvhSvg = svg("svg", { viewBox: "0 0 640 135", role: "img", "aria-label": "Brute force triangle checks vs BVH box-tree checks" }), bvhVerdict = el("div", { class: "verdict-box" }), drawBvhCalc = () => {
    let bvhBoxChecks = Math.round(12 + 4.5 * Math.log2(Math.max(4, triCount))), bvhTriChecks = 4, bvhTotal = bvhBoxChecks + bvhTriChecks, checksPerRay = traversal === "bvh" ? bvhTotal : triCount, skippedPct = ((1 - bvhTotal / triCount) * 100).toFixed(2), barW = traversal === "bvh" ? Math.max(12, Math.round(bvhTotal / triCount * 560)) : 560;
    bvhSvg.replaceChildren(
      svg("text", { x: 24, y: 26, class: "lbl" }, `1 ray against ${triCount.toLocaleString()} triangles`),
      svg("rect", { x: 24, y: 42, width: 560, height: 28, rx: 4, fill: "#eee9de", stroke: "#d9d3c6" }),
      svg("rect", { x: 24, y: 42, width: barW, height: 28, rx: 4, fill: traversal === "bvh" ? "#1a6b2f" : "#800000" }),
      svg(
        "text",
        { x: 24, y: 94, class: traversal === "bvh" ? "lbl ok" : "lbl bad" },
        traversal === "bvh" ? `BVH Tree: ${bvhBoxChecks} box checks + ${bvhTriChecks} triangle checks = ${bvhTotal} total (${skippedPct}% skipped)` : `Brute Force: ${triCount.toLocaleString()} triangle checks per single ray (0% skipped)`
      ),
      svg("text", { x: 24, y: 118, class: "lbl muted" }, "Multiply by 2,000,000 screen pixels to see why modern GPUs build BVH hardware.")
    ), bvhVerdict.className = "verdict-box " + (traversal === "bvh" ? "safe" : "danger"), bvhVerdict.innerHTML = traversal === "bvh" ? `<strong>${Math.round(triCount / bvhTotal).toLocaleString()}x FASTER:</strong> Wrapping ${triCount.toLocaleString()} triangles in nested bounding boxes lets each ray skip <b>${skippedPct}%</b> of the scene while rendering the exact same picture.` : `<strong>BRUTE FORCE CRAWL:</strong> At ${triCount.toLocaleString()} triangles, checking every triangle for every pixel requires <b>${(triCount * 2).toLocaleString()}</b> tests per pixel (primary + shadow)—grinding real-time graphics to a halt.`;
  }, part3 = el("section", { class: "primer-section" }, [
    el("span", { class: "primer-kicker", text: "Part 3 · Why Games & GPUs Need a Bounding-Box Tree (BVH)" }),
    el("h3", { text: "Interactive Scene Complexity Explorer: Brute Force vs. Box Tree" }),
    el("p", { html: "Real 3D characters and movie sets are built out of hundreds of thousands of triangles. Testing every triangle for every ray is way too slow—so renderers pack triangles into nested boxes called a <strong>BVH</strong>." }),
    el("div", { class: "controls" }, [
      toggle([["bvh", "BVH Box Tree (Skip Empty Space)"], ["brute", "Brute Force (Check Everything)"]], traversal, (v) => {
        traversal = v, drawBvhCalc();
      }, "Search Method"),
      sliderRow("Triangles in 3D Scene", 200, 1e5, 200, triCount, (v) => {
        triCount = v, drawBvhCalc();
      }, (v) => v.toLocaleString())
    ]),
    bvhSvg,
    bvhVerdict
  ]);
  drawBvhCalc();
  let part4 = el("section", { class: "primer-section" }, [
    el("span", { class: "primer-kicker", text: "Part 4 · Four Terms You Will Use Throughout the Course" }),
    el("h3", { text: "Zero-Jargon Field Guide" }),
    el("div", { class: "primer-grid" }, startHere.glossary.map(
      (g) => el("div", { class: `primer-card ${g.tone}`, html: `<strong>${g.title}</strong><p>${g.body}</p>` })
    ))
  ]), part5 = el("section", { class: "primer-section" }, [
    el("span", { class: "primer-kicker", text: "Your 8-Lesson Roadmap" }),
    el("h3", { text: "What You Will Build Across Three Acts" }),
    el("div", { class: "primer-grid three" }, startHere.acts.map(
      (a) => el("div", { class: "primer-card info", html: `<strong>${a.kicker}</strong><p><b>${a.title}</b></p><p>${a.desc}</p>` })
    )),
    el("div", { class: "cta-row" }, [
      el("button", {
        type: "button",
        class: "cta-btn",
        text: "Start Lesson 1: Fix the Self-Hit Speckle Bug →",
        onclick: () => renderLesson(0)
      })
    ])
  ]);
  art.replaceChildren(
    el("p", { class: "lesson-eyebrow", text: "Start Here · 3-Minute Visual Primer" }),
    el("h2", { text: startHere.title }),
    el("p", { class: "lesson-subtitle", text: startHere.subtitle }),
    part1,
    part2,
    part3,
    part4,
    part5
  );
}
function renderLesson(i) {
  for (let s of activeStages) s.destroy();
  activeStages = [];
  let art = $("#lesson");
  if (i === -1) {
    renderStartHere(art);
    for (let b of $("#lesson-nav").children) b.setAttribute("aria-current", String(parseInt(b.dataset.i, 10) === -1));
    $("#prev").disabled = !0, $("#next").disabled = !1, $("#pager-label").textContent = "Start Here · Visual Primer", history.replaceState(null, "", "#start-here"), window.scrollTo({ top: 0, behavior: "instant" });
    return;
  }
  let L = lessons[i], hookWrap = el("div", { class: "hook" });
  L.hook.forEach((p) => hookWrap.append(el("p", { html: p })));
  let teachWrap = el("div", { class: "teach-prose", html: L.teach }), workedCard = el("div", { class: "worked-card" }, [
    workedDiagram(L.id),
    el("div", { class: "worked-title", text: L.worked.title }),
    el("ol", { class: "worked-steps" }, L.worked.steps.map((s) => el("li", { html: s }))),
    el("div", { class: "worked-result", html: `<strong>Result:</strong> ${L.worked.result}` })
  ]), tryBox = el("div", { class: "try-box" }, [
    el("h3", { text: "Try This 20-Second Experiment" }),
    el("ol", { class: "try-steps" }, L.labSteps.map((s) => el("li", { html: s })))
  ]), labContainer = el("div", { class: "lab" }), labChildren = [tryBox, el("p", { html: L.labIntro })];
  if (L.id === 1) {
    let heroHost = el("div");
    mountHeroStage(heroHost), labChildren.push(heroHost);
  }
  labChildren.push(labContainer);
  let codeWalk = el("ul", { class: "code-walkthrough" }, L.codeWalkthrough.map(
    (w) => el("li", { html: `<code>${w.line}</code> — ${w.note}` })
  )), takeawayBox = el("div", { class: "takeaway-box" }, [
    el("h3", { text: "Key Takeaway & Next Up" }),
    el("p", { text: L.takeaway.summary }),
    el("p", { html: `<strong>Next:</strong> ${L.takeaway.next}` })
  ]);
  art.replaceChildren(
    el("p", { class: "lesson-eyebrow", text: L.act }),
    el("h2", { text: `${L.id}. ${L.title}` }),
    el("p", { class: "lesson-subtitle", text: L.subtitle }),
    step("1 · The Big Idea", hookWrap, teachWrap),
    step("2 · Worked Step-by-Step Example", workedCard),
    step("3 · Hands-On Lab: See It Live", ...labChildren),
    step("4 · Concept Check", choiceBlock(L.predict, "predict")),
    step("5 · How It Looks in Code", el("pre", {}, [el("code", { text: L.code.join(`
`) })]), el("p", { class: "note", html: L.codeNote }), el("p", { class: "flip", html: L.flip }), codeWalk),
    step("6 · Apply It to a New Case", choiceBlock(L.transfer, "transfer"), takeawayBox)
  ), interactives[L.interactive](labContainer);
  for (let b of $("#lesson-nav").children) b.setAttribute("aria-current", String(parseInt(b.dataset.i, 10) === i));
  $("#prev").disabled = !1, $("#next").disabled = i === lessons.length - 1, $("#pager-label").textContent = `Lesson ${i + 1} / ${lessons.length}`, history.replaceState(null, "", `#lesson-${L.id}`), window.scrollTo({ top: art.offsetTop - 12, behavior: "instant" });
}
var activeStages, $, el, svgNS, svg, fmt, W, H, newCanvas, interactives, nav, current, fromHash, init_course = __esm({
  "course.js"() {
    init_raytracer_core();
    init_bvh();
    init_lessons();
    init_d_stage();
    activeStages = [], $ = (sel, root2 = document) => root2.querySelector(sel), el = (tag, attrs = {}, children = []) => {
      let n = document.createElement(tag);
      for (let [k, v] of Object.entries(attrs))
        k === "html" ? n.innerHTML = v : k === "text" ? n.textContent = v : k.startsWith("on") ? n.addEventListener(k.slice(2), v) : n.setAttribute(k, v);
      for (let c of children) n.append(c);
      return n;
    }, svgNS = "http://www.w3.org/2000/svg", svg = (tag, attrs = {}, text) => {
      let n = document.createElementNS(svgNS, tag);
      for (let [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
      return text !== void 0 && (n.textContent = text), n;
    }, fmt = (x, d = 3) => Number.isNaN(x) ? "NaN" : Math.abs(x) < 1e-3 && x !== 0 ? x.toExponential(1) : x.toFixed(d), W = 160, H = 120;
    newCanvas = (label) => el("canvas", { class: "render", width: W, height: H, role: "img", "aria-label": label });
    interactives = {
      acne(root2) {
        let canvas = newCanvas("Render of a red ball on a floor"), readout = el("div", { class: "readout" }), scene = demoScene(), cam = makeCamera(), tMin = 0, draw = () => {
          let stats = newStats(), { ms } = paint(canvas, scene, cam, { tMin, precision: "f32", stats });
          readout.innerHTML = `tMin = <b>${tMin}</b><br>shadow rays: ${stats.shadowRays}<br>self-hits (t &lt; 1e-3): <b class="big">${stats.selfHits}</b>render: ${ms.toFixed(0)} ms`;
        };
        root2.append(el("div", { class: "lab-row" }, [canvas, el("div", { class: "controls" }, [
          el("span", { class: "toggle-label", text: "tMin (minimum distance that counts as a hit)" }),
          toggle([[0, "tMin = 0"], [1e-4, "tMin = 1e-4"]], 0, (v) => {
            tMin = v, draw();
          }),
          readout
        ])])), draw();
      },
      discriminant(root2) {
        let canvas = newCanvas("Primary rays: ball colour where hit, sky where missed"), scene = demoScene();
        scene.spheres = [scene.spheres[0]];
        let cam = makeCamera();
        paint(canvas, scene, cam, { shadows: !1 });
        let diagram = svg("svg", { class: "diagram", viewBox: "0 0 400 240", role: "img", "aria-label": "A ray crossing a circle, with the discriminant shown" }), readout = el("div", { class: "readout" }), sphere2 = sphere(vec(0, 0, 0), 1, material()), offset = 0.4, draw = () => {
          diagram.replaceChildren();
          let cx = 260, cy = 120, R = 70;
          diagram.append(svg("circle", { cx, cy, r: R, fill: "#f3c7c1", stroke: "#800000", "stroke-width": 2 }));
          let y = cy - offset * R;
          diagram.append(svg("line", { x1: 20, y1: y, x2: 380, y2: y, stroke: "#000080", "stroke-width": 2 })), diagram.append(svg("circle", { cx: 20, cy: y, r: 5, fill: "#000080" }));
          let r = ray(vec(-3, offset, 0), vec(1, 0, 0)), q = sphereQuadratic(r, sphere2);
          if (q.disc >= 0)
            for (let t of [q.t0, q.t1]) {
              let x = cx + (-3 + t) * R;
              diagram.append(svg("circle", { cx: x, cy: y, r: 6, fill: "#2d7a2d" }));
            }
          diagram.append(svg(
            "text",
            { x: 20, y: 30, "font-size": 18, fill: q.disc < 0 ? "#800000" : "#2d7a2d" },
            `b² − 4ac = ${fmt(q.disc, 2)}  →  ${q.disc < 0 ? "miss" : q.disc === 0 ? "graze" : "hit"}`
          )), readout.innerHTML = `ray height = <b>${offset.toFixed(2)}</b> (radius 1)<br>a = ${fmt(q.a, 2)}  b = ${fmt(q.b, 2)}  c = ${fmt(q.c, 2)}<br>t0 = <b>${fmt(q.t0, 3)}</b>  t1 = ${fmt(q.t1, 3)}`;
        };
        root2.append(el("div", { class: "lab-row" }, [diagram, el("div", { class: "controls" }, [
          sliderRow("Ray height", -1.5, 1.5, 0.05, offset, (v) => {
            offset = v, draw();
          }, (v) => v.toFixed(2)),
          readout
        ])])), root2.append(el("p", { class: "flip", text: "Every pixel does this once. The picture below is 19,200 such tests, one per pixel." })), root2.append(canvas), draw();
      },
      lambert(root2) {
        let canvas = newCanvas("Ball lit by a movable sun, with shadows"), diagram = svg("svg", { class: "diagram", viewBox: "0 0 400 240", role: "img", "aria-label": "Normal and sun direction with the angle between them" }), readout = el("div", { class: "readout" }), scene = demoScene(), cam = makeCamera(), angle = 30, shadows = !0, draw = () => {
          let a = angle * Math.PI / 180;
          scene.light.dir = normalize(vec(Math.sin(a), Math.cos(a), 0.4));
          let n = vec(0, 1, 0), l = normalize(vec(Math.sin(a), Math.cos(a), 0)), nl = lambert(n, l);
          diagram.replaceChildren();
          let cx = 200, cy = 200;
          diagram.append(
            svg("path", { d: `M 60 ${cy} A 140 140 0 0 1 340 ${cy}`, fill: "#f3c7c1", stroke: "#800000", "stroke-width": 2 }),
            svg("line", { x1: cx, y1: cy, x2: cx, y2: cy - 120, stroke: "#000", "stroke-width": 3 }),
            svg("text", { x: cx + 6, y: cy - 100, "font-size": 16 }, "normal n"),
            svg("line", { x1: cx, y1: cy, x2: cx + 120 * Math.sin(a), y2: cy - 120 * Math.cos(a), stroke: "#c58a00", "stroke-width": 3 }),
            svg("text", { x: cx + 120 * Math.sin(a) + 6, y: cy - 120 * Math.cos(a), "font-size": 16, fill: "#8a5a00" }, "sun l"),
            svg("text", { x: 20, y: 30, "font-size": 18 }, `n · l = cos ${angle}° = ${nl.toFixed(2)}`),
            svg("rect", { x: 20, y: 40, width: 200 * nl, height: 14, fill: "#000080" })
          );
          let stats = newStats();
          paint(canvas, scene, cam, { shadows, stats }), readout.innerHTML = `brightness on top of ball: <b class="big">${nl.toFixed(2)}</b>shadow rays: ${shadows ? "on" : "off"}`;
        };
        root2.append(el("div", { class: "lab-row" }, [diagram, el("div", { class: "controls" }, [
          sliderRow("Sun angle from the normal", 0, 180, 5, angle, (v) => {
            angle = v, draw();
          }, (v) => v + "°"),
          el("span", { class: "toggle-label", text: "Shadow rays" }),
          toggle([[!0, "On"], [!1, "Off"]], !0, (v) => {
            shadows = v, draw();
          }),
          readout
        ])])), root2.append(canvas), draw();
      },
      mirror(root2) {
        let canvas = newCanvas("Red ball, a mirror ball and a shiny highlight"), readout = el("div", { class: "readout" }), maxDepth = 2, shininess = 64, cam = makeCamera({ position: vec(0.6, 1.1, 4.6), lookAt: vec(-0.3, 0.5, 0) }), draw = () => {
          let scene = demoScene({ mirror: !0, specular: 0.6 });
          scene.spheres[0].material.shininess = shininess, scene.spheres.push(sphere(vec(-1.1, 0.35, 1.2), 0.35, material({ color: vec(0.95, 0.95, 1), kind: "mirror" })));
          let { ms } = paint(canvas, scene, cam, { maxDepth });
          readout.innerHTML = `maxDepth = <b class="big">${maxDepth}</b>shininess = <b>${shininess}</b><br>render: ${ms.toFixed(0)} ms`;
        };
        root2.append(el("div", { class: "lab-row" }, [canvas, el("div", { class: "controls" }, [
          sliderRow("maxDepth (bounces allowed)", 0, 5, 1, maxDepth, (v) => {
            maxDepth = v, draw();
          }),
          sliderRow("shininess (highlight power)", 4, 256, 4, shininess, (v) => {
            shininess = v, draw();
          }),
          readout,
          el("span", { text: "At maxDepth 0 both mirrors go flat. At 1 the small mirror shows the big one as sky. Higher depths show the ball inside the mirror inside the mirror." })
        ])])), draw();
      },
      glass(root2) {
        let canvas = newCanvas("A glass ball next to a red ball"), diagram = svg("svg", { class: "diagram", viewBox: "0 0 400 240", role: "img", "aria-label": "Schlick reflectance against viewing angle" }), readout = el("div", { class: "readout" }), ior = 1.5, angle = 0, fresnel = !0, cam = makeCamera({ position: vec(0.8, 1, 4.4), lookAt: vec(0.5, 0.5, 0) }), draw = () => {
          diagram.replaceChildren();
          let x0 = 50, y0 = 200, w = 320, h = 170;
          diagram.append(svg("line", { x1: x0, y1: y0, x2: x0 + w, y2: y0, stroke: "#000" })), diagram.append(svg("line", { x1: x0, y1: y0, x2: x0, y2: y0 - h, stroke: "#000" }));
          let d = "";
          for (let i = 0; i <= 90; i++) {
            let r = schlick(Math.cos(i * Math.PI / 180), ior);
            d += `${i === 0 ? "M" : "L"} ${x0 + i / 90 * w} ${y0 - r * h} `;
          }
          diagram.append(svg("path", { d, fill: "none", stroke: "#000080", "stroke-width": 3 }));
          let rr = schlick(Math.cos(angle * Math.PI / 180), ior);
          diagram.append(svg("circle", { cx: x0 + angle / 90 * w, cy: y0 - rr * h, r: 7, fill: "#800000" }));
          let lab = (x, y, t, extra = {}) => diagram.append(svg("text", { x, y, "font-size": 15, ...extra }, t));
          lab(x0, y0 + 24, "0° head-on"), lab(x0 + w - 90, y0 + 24, "90° grazing"), lab(x0 - 40, y0 - h + 5, "100%"), lab(x0 - 30, y0 + 5, "0%"), lab(x0 + 10, 28, `reflects ${(rr * 100).toFixed(1)}% at ${angle}°`, { "font-size": 18 });
          let scene = demoScene({ glass: !0, ior }), { ms } = paint(canvas, scene, cam, { maxDepth: 5, fresnel });
          readout.innerHTML = `IOR = <b class="big">${ior.toFixed(2)}</b>r0 (head-on) = <b>${(schlick(1, ior) * 100).toFixed(1)}%</b><br>Fresnel: ${fresnel ? "on" : "off (bend only)"}<br>render: ${ms.toFixed(0)} ms`;
        };
        root2.append(el("div", { class: "lab-row" }, [diagram, el("div", { class: "controls" }, [
          sliderRow("Index of refraction", 1, 2.4, 0.05, ior, (v) => {
            ior = v, draw();
          }, (v) => v.toFixed(2)),
          sliderRow("Viewing angle from the normal", 0, 90, 1, angle, (v) => {
            angle = v, draw();
          }, (v) => v + "°"),
          el("span", { class: "toggle-label", text: "Fresnel split" }),
          toggle([[!0, "On"], [!1, "Off"]], !0, (v) => {
            fresnel = v, draw();
          }),
          readout
        ])])), root2.append(canvas), draw();
      },
      brute(root2) {
        let canvas = newCanvas("A field of triangles rendered by brute force"), readout = el("div", { class: "readout" }), diagram = svg("svg", { class: "diagram", viewBox: "0 0 400 200", role: "img", "aria-label": "A ray starting on the face of a box" }), edge = el("div", { class: "readout" }), count = 100, naive = !0, cam = makeCamera({ position: vec(0, 2.2, 6), lookAt: vec(0, 0.8, 0), fov: 55 }), drawRender = () => {
          let scene = demoScene({ triangles: randomTriangles(count) });
          scene.spheres = [scene.spheres[1]];
          let stats = newStats(), { ms } = paint(canvas, scene, cam, { stats, shadows: !0 });
          readout.innerHTML = `triangles: <b class="big">${count}</b>triangle tests per ray: <b>${count}</b><br>total triangle tests: ${stats.triTests.toLocaleString()}<br>render: <b>${ms.toFixed(0)} ms</b>`;
        }, drawEdge = () => {
          diagram.replaceChildren(), diagram.append(
            svg("rect", { x: 150, y: 60, width: 160, height: 100, fill: "#e8ecf5", stroke: "#000080", "stroke-width": 2 }),
            svg("line", { x1: 40, y1: 60, x2: 360, y2: 60, stroke: "#800000", "stroke-width": 3 }),
            svg("circle", { cx: 150, cy: 60, r: 6, fill: "#800000" }),
            svg("text", { x: 40, y: 40, "font-size": 16 }, "ray starts on the top face, dir = (1, 0, 0)")
          );
          let box = { min: vec(0, 0, 0), max: vec(1, 1, 1) }, r = ray(vec(0, 1, 0.5), vec(1, 0, 0)), inv = invDirOf(r.dir), res = intersectAABB(r, inv, box, 0, 1 / 0, naive), tNear = (box.min.y - r.origin.y) * inv.y, tFar = (box.max.y - r.origin.y) * inv.y;
          edge.innerHTML = `invDir.y = <b>${inv.y}</b><br>tNear.y = (0 − 1) × ∞ = ${fmt(tNear)}<br>tFar.y = (1 − 1) × ∞ = <b>${fmt(tFar)}</b><br>${naive ? "Math.max / Math.min" : "if (tNear > t0) / if (tFar < t1)"} → <b class="big">${res ? "HIT" : "MISS (wrong)"}</b>`;
        };
        root2.append(el("div", { class: "lab-row" }, [canvas, el("div", { class: "controls" }, [
          sliderRow("Triangle count", 10, 1500, 10, count, (v) => {
            count = v, drawRender();
          }),
          readout
        ])])), root2.append(el("h3", { text: "The box test edge case" })), root2.append(el("div", { class: "lab-row" }, [diagram, el("div", { class: "controls" }, [
          el("span", { class: "toggle-label", text: "Slab comparison" }),
          toggle([[!0, "textbook max/min"], [!1, "NaN guard"]], !0, (v) => {
            naive = v, drawEdge();
          }),
          edge
        ])])), drawRender(), drawEdge();
      },
      bvh(root2) {
        let diagram = svg("svg", { class: "diagram", viewBox: "0 0 400 400", role: "img", "aria-label": "Top-down view of triangle boxes and the tree boxes built so far" }), canvas = newCanvas("The triangle field rendered through the tree"), readout = el("div", { class: "readout" }), buildOut = el("div", { class: "readout" }), count = 200, split = "sah", stepNum = 0, rayAngle = 10, tris, bvh, stageHost = el("div"), stage3d = mountRaytracer3dStage(stageHost, {
          mode: "bvh",
          rayAngleDeg: rayAngle,
          triCount: count,
          onRayDrag: (deg) => {
            rayAngle = deg, angleInput && (angleInput.value = String(deg)), angleVal && (angleVal.textContent = deg + "°"), drawTree();
          }
        });
        activeStages.push(stage3d);
        let rebuild = () => {
          tris = randomTriangles(count, 11, 3, 0.3), bvh = buildBVH(tris, { split }), stepSlider.max = bvh.steps.length, stepNum = Math.min(stepNum, bvh.steps.length), stepSlider.value = stepNum;
        }, X = (x) => 200 + x * 60, Z = (z) => 200 + z * 60, drawTree = () => {
          diagram.replaceChildren();
          for (let tri of tris) {
            let b = triangleBox(tri);
            diagram.append(svg("rect", { x: X(b.min.x), y: Z(b.min.z), width: (b.max.x - b.min.x) * 60, height: (b.max.z - b.min.z) * 60, fill: "#c8d7ea", stroke: "none" }));
          }
          let shown = bvh.steps.slice(0, stepNum), trace = [], a = rayAngle * Math.PI / 180, r = ray(vec(-3.3, 1, 3.3), normalize(vec(Math.cos(a + Math.PI / 4), 0, -Math.sin(a + Math.PI / 4)))), s1 = newStats(), s2 = newStats(), hit = intersectBVH(bvh, r, 1e-4, 1 / 0, s1, trace);
          intersectBrute(tris, r, 1e-4, 1 / 0, s2), stage3d.update({ mode: "bvh", rayAngleDeg: rayAngle, triCount: count, boxTests: s1.boxTests, triTests: s1.triTests });
          let visited = new Map(trace.map((t) => [t.id, t.hit]));
          for (let s of shown) {
            let v = visited.get(s.id), stroke = v === void 0 ? s.leaf ? "#2d7a2d" : "#000080" : v ? "#c58a00" : "#999";
            diagram.append(svg("rect", { x: X(s.box.min.x), y: Z(s.box.min.z), width: Math.max(1, (s.box.max.x - s.box.min.x) * 60), height: Math.max(1, (s.box.max.z - s.box.min.z) * 60), fill: "none", stroke, "stroke-width": v === void 0 ? 1.2 : 2.5, "stroke-dasharray": v === !1 ? "4 3" : "none" }));
          }
          let far = pointAt(r, 8);
          diagram.append(svg("line", { x1: X(r.origin.x), y1: Z(r.origin.z), x2: X(far.x), y2: Z(far.z), stroke: "#800000", "stroke-width": 2.5 })), hit && diagram.append(svg("circle", { cx: X(hit.p.x), cy: Z(hit.p.z), r: 6, fill: "#800000" }));
          let last = shown[shown.length - 1];
          buildOut.innerHTML = last ? `step ${stepNum} / ${bvh.steps.length}: node ${last.id}, depth ${last.depth}, ${last.count} triangles<br>${last.leaf ? "<b>leaf</b>" : `split <b>${"xyz"[last.axis]}</b> at ${last.pos.toFixed(2)}${last.cost != null ? `, SAH cost ${last.cost.toFixed(1)}` : ""}`}` : "step 0: nothing built yet", readout.innerHTML = `one ray, ${count} triangles<br>brute force triangle tests: <b>${s2.triTests}</b><br>tree box tests: <b class="big">${s1.boxTests}</b>tree triangle tests: <b>${s1.triTests}</b><br>same hit: <b>${(hit?.t ?? null) === (intersectBrute(tris, r)?.t ?? null) ? "yes" : "no"}</b>, t = ${hit ? hit.t.toFixed(3) : "miss"}`;
        }, drawRender = () => {
          let scene = demoScene({ triangles: tris });
          scene.spheres = [scene.spheres[1]];
          let stats = newStats(), cam = makeCamera({ position: vec(0, 2.2, 6), lookAt: vec(0, 0.8, 0), fov: 55 }), { ms } = paint(canvas, scene, cam, { stats, accel: bvhAccel(bvh) });
          renderOut.innerHTML = `render through the tree: <b>${ms.toFixed(0)} ms</b>, ${stats.triTests.toLocaleString()} triangle tests (brute force would be ${(count * (W * H + stats.shadowRays)).toLocaleString()})`;
        }, renderOut = el("div", { class: "readout" }), stepSlider = el("input", { type: "range", min: 0, max: 1, step: 1, value: 0 });
        stepSlider.addEventListener("input", () => {
          stepNum = parseInt(stepSlider.value, 10), drawTree();
        });
        let stepLabel = el("label", {}, [el("span", { text: "Build step (drag to watch boxes split)" }), stepSlider]), angleRow = sliderRow("Ray direction", -45, 45, 1, rayAngle, (v) => {
          rayAngle = v, drawTree();
        }, (v) => v + "°"), angleInput = angleRow.querySelector("input"), angleVal = angleRow.querySelector("b");
        root2.append(stageHost, el("div", { class: "lab-row" }, [diagram, el("div", { class: "controls" }, [
          el("span", { class: "toggle-label", text: "Split rule" }),
          toggle([["sah", "SAH"], ["midpoint", "Midpoint"]], "sah", (v) => {
            split = v, rebuild(), drawTree(), drawRender();
          }),
          sliderRow("Triangle count", 20, 1e3, 20, count, (v) => {
            count = v, rebuild(), drawTree(), drawRender();
          }),
          stepLabel,
          el("button", { type: "button", class: "classic-button", text: "Build all", onclick: () => {
            stepNum = bvh.steps.length, stepSlider.value = stepNum, drawTree();
          } }),
          buildOut,
          angleRow,
          readout,
          el("span", { html: 'Blue outline: inner node. Green: leaf. <b class="bvh-hit-box">Orange</b>: box the ray entered. Dashed grey: box the ray skipped, with everything inside it.' })
        ])])), root2.append(canvas, renderOut), rebuild(), stepNum = bvh.steps.length, stepSlider.value = stepNum, drawTree(), drawRender();
      },
      aa(root2) {
        let canvas = newCanvas("Edge of the ball with the chosen sampling"), readout = el("div", { class: "readout" }), scene = demoScene({ specular: 0.5 }), cam = makeCamera({ position: vec(0, 0.9, 2.2), lookAt: vec(0, 0.7, 0), fov: 40 }), reference = render(scene, cam, W, H, { samples: 64, sampling: "stratified", seed: 99 }), samples = 1, sampling = "center", draw = () => {
          let { floats, ms } = paint(canvas, scene, cam, { samples, sampling, seed: 1 }), err = imageDiff(floats, reference), used = sampling === "center" ? 1 : samples, note = sampling === "center" && samples > 1 ? " (centre mode fires 1 ray)" : "";
          readout.innerHTML = `samples per pixel: <b>${used}</b>${note}, mode: <b>${sampling}</b><br>mean error vs 64-sample reference: <b class="big">${err.toFixed(5)}</b>render: ${ms.toFixed(0)} ms`;
        };
        root2.append(el("div", { class: "lab-row" }, [canvas, el("div", { class: "controls" }, [
          el("span", { class: "toggle-label", text: "Samples per pixel" }),
          toggle([[1, "1"], [4, "4"], [16, "16"]], 1, (v) => {
            samples = v, draw();
          }),
          el("span", { class: "toggle-label", text: "Where the samples land" }),
          toggle([["center", "pixel centre"], ["random", "random"], ["stratified", "stratified"]], "center", (v) => {
            sampling = v, draw();
          }),
          readout
        ])])), draw();
      }
    };
    nav = $("#lesson-nav");
    nav.append(el("button", { type: "button", "data-i": -1, text: startHere.navLabel, onclick: () => renderLesson(-1) }));
    lessons.forEach((L, i) => nav.append(el("button", { type: "button", "data-i": i, text: L.navLabel, "aria-label": `${L.id}. ${L.title}`, onclick: () => renderLesson(i) })));
    current = () => parseInt([...nav.children].find((b) => b.getAttribute("aria-current") === "true")?.dataset.i ?? "-1", 10);
    $("#prev").addEventListener("click", () => renderLesson(Math.max(-1, current() - 1)));
    $("#next").addEventListener("click", () => renderLesson(Math.min(lessons.length - 1, current() + 1)));
    fromHash = parseInt((location.hash.match(/lesson-(\d+)/) || [])[1], 10);
    renderLesson(Number.isInteger(fromHash) && fromHash >= 1 && fromHash <= lessons.length ? fromHash - 1 : -1);
  }
});

// studio-model.js
init_bvh();
init_raytracer_core();
function bounds(triangles) {
  let points = triangles.flat();
  return {
    x: Math.min(...points.map((p) => p[0])),
    right: Math.max(...points.map((p) => p[0])),
    y: Math.min(...points.map((p) => p[1])),
    bottom: Math.max(...points.map((p) => p[1]))
  };
}
function firstEdge(triangle, height) {
  let nearest = 1 / 0;
  for (let i = 0; i < 3; i++) {
    let [x, y] = triangle[i], [x2, y2] = triangle[(i + 1) % 3];
    if (height < Math.min(y, y2) || height > Math.max(y, y2)) continue;
    let hit = y === y2 ? Math.min(x, x2) : x + (x2 - x) * (height - y) / (y2 - y);
    nearest = Math.min(nearest, hit);
  }
  return nearest;
}
var patches = [
  [95, 84],
  [166, 67],
  [214, 92],
  [258, 77],
  [305, 176],
  [365, 188],
  [411, 166],
  [458, 192]
].map(([x, y]) => [[x, y + 22], [x + 19, y - 19], [x + 41, y + 16]]), crates = [patches.slice(0, 4), patches.slice(4)].map((parts) => ({ parts, box: bounds(parts) })), depthCrates = [
  [[[322, 70], [361, 130], [307, 183]], [[370, 75], [387, 112], [361, 104]]],
  [[[96, 74], [137, 82], [129, 91]], [[106, 184], [151, 100], [188, 177]]]
].map((parts) => ({ parts, box: bounds(parts) }));
function traceCrates(depth, mode, height) {
  let objects = depth ? depthCrates : crates, order = depth && mode === "near" ? [1, 0] : [0, 1], visited = [], tested = [], nearest = 1 / 0;
  for (let index of order) {
    let { box, parts } = objects[index], outside = height < box.y || height > box.bottom;
    if (!((depth || mode === "boxes") && (outside || box.x > nearest))) {
      visited.push(index);
      for (let triangle of parts)
        tested.push(triangle), nearest = Math.min(nearest, firstEdge(triangle, height));
    }
  }
  return { objects, visited, tested, nearest, height };
}
function shadowPixels(rule, angle) {
  let sun = vec(Math.sin(angle * Math.PI / 180), Math.cos(angle * Math.PI / 180), 0.35), light = normalize(sun), pixels = [], ball = { center: vec(), radius: 1 }, lit = 0, blocked = 0;
  for (let row = -14; row <= 14; row++)
    for (let col = -14; col <= 14; col++) {
      let x = col / 14.5, y = row / 14.5, z2 = 1 - x * x - y * y;
      if (z2 <= 0) continue;
      let normal = vec(x, y, Math.sqrt(z2)), brightness = dot(light, normal);
      if (brightness <= 0) continue;
      let point = f32(normal), origin = rule === "outside" ? add(point, scale(normal, 1e-4)) : point, hit = intersectSphere(ray(origin, light), ball, 0);
      lit++, hit !== null && blocked++, pixels.push({ x, y, brightness, blocked: hit !== null });
    }
  return { pixels, lit, blocked };
}
function splitRoom(rule, wallLength) {
  let props = [
    { x: 82, y: 131, w: 42, h: 38 },
    { x: 153, y: 142, w: 38, h: 32 },
    { x: 330, y: 135, w: 42, h: 38 },
    { x: 408, y: 132, w: 42, h: 38 },
    { x: 267 - wallLength / 2, y: 70, w: wallLength, h: 17 }
  ], items = props.map(({ x, y, w, h }) => ({
    box: growBox(growBox(emptyBox(), vec(x, y, 0)), vec(x + w, y + h, 14))
  })), combine = (list) => list.reduce((b2, item) => unionBox(b2, item.box), emptyBox()), parent = combine(items), split = rule === "area" ? sahSplit(items, parent) : midpointSplit(items, parent), boxes = [split.left, split.right].map(combine), work = [split.left, split.right].reduce((cost, list, i) => cost + boxSurfaceArea(boxes[i]) / boxSurfaceArea(parent) * list.length, 0), [a, b] = boxes, overlap = Math.min(a.max.x, b.max.x) > Math.max(a.min.x, b.min.x) && Math.min(a.max.y, b.max.y) > Math.max(a.min.y, b.min.y);
  return { props, boxes, overlap, work };
}
function glassSamples(samples, angle) {
  let radians = angle * Math.PI / 180, reflection = schlick(Math.cos(radians), 1.5), random = mulberry32(427), tiles = [];
  for (let pixel = 0; pixel < 252; pixel++) {
    let reflected = 0;
    for (let i = 0; i < samples; i++) random() < reflection && reflected++;
    tiles.push(reflected / samples);
  }
  return { reflection, tiles, radians };
}

// <stdin>
function renderCrates(depth, rule, height, reveal) {
  let run = traceCrates(depth, rule, height), { objects, tested, nearest, visited } = run, shapes = "";
  depth || (shapes += rect(86, 38, 424, 185, "outer-crate"));
  for (let [index, { box, parts }] of objects.entries()) {
    let active = reveal && visited.includes(index);
    shapes += rect(box.x - 3, box.y - 3, box.right - box.x + 6, box.bottom - box.y + 6, active ? "crate checked" : "crate");
    for (let triangle of parts)
      shapes += '<polygon class="facet' + (active ? " checked" : "") + '" points="' + triangle.map((p) => p.join(",")).join(" ") + '"/>';
  }
  let hits = Number.isFinite(nearest), end = reveal && hits ? nearest : 528;
  shapes += '<path class="lens" d="M19 0h12v-5l13 5v12l-13-5v3H19z" transform="translate(0 ' + (height - 4) + ')"/>', shapes += line(46, height, end, height, reveal ? "beam" : "aim"), reveal && hits && (shapes += circle(end, height, 5, "hit"));
  let outcome, answer, repair;
  return depth ? (answer = visited.includes(0) ? "Yes" : "No", outcome = "Far crate " + (visited.includes(0) ? "opened" : "skipped") + " · " + tested.length + " triangle tests", rule === "far" ? repair = "The far crate was still in reach when the ray checked it. Switch to near and keep the ray at the same height." : visited.includes(0) ? repair = "The ray passed through a gap between the near triangles, so it still needed the far crate. Set the distance from the top to 136 and try again." : repair = "The near triangle ended the search before the far crate began. Set the distance from the top to 96 to aim through the gap in the near crate.") : (answer = String(tested.length), outcome = tested.length + " of 8 triangles tested · " + (hits ? "surface hit" : "empty sky"), rule === "all" ? repair = "Every triangle got a test, even the ones inside missed crates. Set the rule to boxes and keep the aim fixed." : tested.length ? repair = "The ray entered one crate. Only its four triangles needed tests. Set the distance from the top to 132 to aim through the gap." : repair = "The ray missed both crates, so every triangle test could be skipped. Set the distance from the top to 80 to aim through the top crate."), { shapes, answer, outcome, repair };
}
var rect = (x, y, w, h, cls) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" class="' + cls + '"/>', line = (x, y, xx, yy, cls) => '<line x1="' + x + '" y1="' + y + '" x2="' + xx + '" y2="' + yy + '" class="' + cls + '"/>', circle = (x, y, r, cls) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" class="' + cls + '"/>';
function renderShadow(rule, angle, reveal) {
  let { pixels, blocked, lit } = shadowPixels(rule, angle), r = 83, cx = 254, cy = 139, a = angle * Math.PI / 180, shapes = '<circle cx="254" cy="139" r="83" fill="url(#ball)"/>';
  if (reveal)
    for (let p of pixels) p.blocked && (shapes += circle(cx + r * p.x, cy - r * p.y, 2.5, "speck"));
  let dx = Math.sin(a), dy = -Math.cos(a);
  return shapes += line(cx + dx * (r + 4), cy + dy * (r + 4), cx + dx * (r + 32), cy + dy * (r + 32), "sunlight"), shapes += circle(cx + dx * (r + 42), cy + dy * (r + 42), 8, "sun"), {
    shapes,
    answer: blocked ? "Some" : "None",
    outcome: blocked + " of " + lit + " sunlit points falsely shadowed",
    repair: blocked ? "Rounding put some starting points just inside the ball. Their rays crossed the same skin on the way out. Change surface to outside and trace again." : "A tiny step outward, perpendicular to the skin, put each starting point in air. Tilt the light to test a different set of points."
  };
}
function renderRoom(rule, length2, reveal) {
  let { props, boxes, overlap, work } = splitRoom(rule, length2), shapes = "";
  if (reveal)
    for (let [i, b] of boxes.entries()) shapes += rect(b.min.x, b.min.y, b.max.x - b.min.x, b.max.y - b.min.y, i ? "group-b" : "group-a");
  for (let [i, p] of props.entries()) {
    if (i === props.length - 1) {
      shapes += rect(p.x, p.y, p.w, p.h, "wall");
      continue;
    }
    let bodyWidth = p.w - 10;
    shapes += '<g transform="translate(' + p.x + " " + p.y + ')"><path class="cup-handle" d="M' + (bodyWidth - 2) + " 5 Q" + (p.w + 10) + " 3 " + (p.w - 4) + " 19 Q" + (p.w - 8) + " 24 " + (bodyWidth - 2) + ' 23"/>', shapes += '<path class="cup" d="M0 0 h' + bodyWidth + " l-3 " + (p.h - 9) + ' q-1 9 -13 9 q-13 0 -14 -9z"/></g>';
  }
  return {
    shapes,
    answer: overlap ? "Overlap" : "Separate",
    outcome: (overlap ? "Boxes overlap" : "Boxes separate") + " · surface-area cost " + work.toFixed(2) + " expected object tests per ray through the room",
    repair: overlap ? "The middle cut put the long wall in one group and cups in both. Its box reaches across the other group. Try area to compare the box footprints." : "Scoring each box by its surface area and object count put the wall in a box of its own. Change the wall length to test the same split on a different room."
  };
}
function renderGlass(samples, angle, reveal) {
  let { radians, reflection, tiles } = glassSamples(Number(samples), angle), x = 193, y = 137, dx = Math.sin(radians) * 124, dy = Math.cos(radians) * 124, exit = Math.asin(Math.sin(radians) / 1.5), shapes = rect(24, y, 338, 81, "glass") + line(x, 8, x, 215, "normal") + line(x - dx, y - dy, x, y, "beam");
  if (reveal && (shapes += '<g stroke="#ab482f" stroke-width="' + (1.5 + 11 * reflection) + '">' + plainLine(x, y, x + dx, y - dy) + "</g>", shapes += '<g stroke="#205f5a" stroke-width="' + (1.5 + 11 * (1 - reflection)) + '">' + plainLine(x, y, x + Math.sin(exit) * 81, y + Math.cos(exit) * 81) + "</g>"), shapes += circle(x, y, 4, "hit") + rect(385, 67, 126, 126, "swatch"), reveal)
    for (let [i, brightness] of tiles.entries()) {
      let color = [46, 83, 83].map((c, j) => Math.round(c + ([251, 235, 181][j] - c) * brightness));
      shapes += '<rect x="' + (385 + i % 18 * 7) + '" y="' + (67 + Math.floor(i / 18) * 9) + '" width="7" height="9" fill="rgb(' + color.join(",") + ')"/>';
    }
  return {
    shapes,
    answer: reflection > 0.5 ? "Reflect" : "Pass through",
    outcome: Math.round(100 * reflection) + "% reflection chance · " + samples + " sampled " + (samples === "1" ? "bounce" : "bounces") + " per pixel",
    repair: "The reflected branch grows as you look along the pane. The patch samples a bright reflection against dark glass. " + (samples === "64" ? "Keep the same angle and switch to one bounce per pixel to see the noise return." : "Try 64 bounces at the same angle to average out isolated bright pixels.")
  };
}
var plainLine = (x1, y1, x2, y2) => '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '"/>', rungs = [
  {
    tab: "Crates",
    title: "Which triangles can the camera skip?",
    intro: "A film camera traces a line through each pixel. Here eight triangles sit inside two crates. Aim between them and test how much work one pixel takes.",
    picture: "Two crates sit inside one dashed outer box. The camera looks right; move the sightline (called a ray) up or down to aim through a crate or the gap.",
    prompt: "With this aim and search rule, how many triangles get tested?",
    choices: ["0", "4", "8"],
    key: "search",
    options: ["all", "boxes"],
    hint: "<code>all</code> tests every triangle; <code>boxes</code> checks each crate first.",
    knob: "Distance from top",
    min: 48,
    max: 204,
    start: 132,
    unit: "",
    model: (rule, knob, reveal) => renderCrates(!1, rule, knob, reveal)
  },
  {
    tab: "Shadows",
    title: "Why does a smooth ball get black specks?",
    intro: "To shade a point on this ball, send a ray from its skin toward the sun. A hit on the way means something blocked the light. The stored starting point is rounded.",
    picture: "The dark-green sphere is the ball. The small gold light marks the sun’s direction.",
    prompt: "How many sunlit points will mistake their own skin for a blocker?",
    choices: ["None", "Some"],
    key: "start",
    options: ["surface", "outside"],
    hint: "<code>surface</code> starts at the stored point; <code>outside</code> steps a hair outward.",
    knob: "Sun tilt",
    min: -60,
    max: 60,
    start: 32,
    unit: "°",
    model: renderShadow
  },
  {
    tab: "Splits",
    title: "Can two boxes cover the same space?",
    intro: "Pack a long wall and four cups into two boxes. A middle cut sorts objects by their centers. Each box must still stretch around every object it owns.",
    picture: "Four cups stand under a long wall. The run draws the two group boxes around them.",
    prompt: "What will the two group boxes do?",
    choices: ["Overlap", "Separate"],
    key: "split",
    options: ["middle", "area"],
    hint: "<code>middle</code> cuts the room in half; <code>area</code> scores the wrapping area and object count.",
    knob: "Wall length",
    min: 180,
    max: 400,
    start: 354,
    unit: "",
    model: renderRoom
  },
  {
    tab: "Order",
    title: "Does the far crate need opening?",
    intro: "The camera only draws the first surface it meets. After a hit, shorten the search line to that surface. Two crates sit in its path. Choose which to open first.",
    picture: "Two crates sit along a left-to-right camera ray. The nearer crate has a gap between its two triangles.",
    prompt: "Will this search open the far crate?",
    choices: ["Yes", "No"],
    key: "first",
    options: ["near", "far"],
    hint: "<code>near</code> starts at the front; <code>far</code> opens the back crate first.",
    knob: "Distance from top",
    min: 76,
    max: 174,
    start: 136,
    unit: "",
    model: (rule, knob, reveal) => renderCrates(!0, rule, knob, reveal)
  },
  {
    tab: "Glass",
    title: "When does a window turn into a mirror?",
    intro: "A ray hitting glass can bounce back or pass through. Tilt the sightline toward the pane. Each pixel in the square samples the bright reflected sky or the dark view through the window.",
    picture: "The incoming orange ray meets a flat glass pane. The square on the right will show the sampled pixels.",
    prompt: "At this angle, what will most rays do?",
    choices: ["Reflect", "Pass through"],
    key: "bounces",
    options: ["1", "8", "64"],
    hint: "Use <code>1</code>, <code>8</code> or <code>64</code> random bounces per pixel.",
    knob: "Angle from straight on",
    min: 0,
    max: 87,
    start: 84,
    unit: "°",
    model: renderGlass
  }
];
function readRule(text, rung) {
  let match = /^\s*([a-z]+)\s*=\s*([a-z]+|\d+)\s*$/.exec(text);
  if (!match || match[1] !== rung.key || !rung.options.includes(match[2]))
    throw new Error("Use " + rung.key + " = " + rung.options[0] + " or change the value to " + rung.options.slice(1).join(" or ") + ".");
  return match[2];
}
function startStudio(host) {
  let $2 = (s) => host.querySelector(s), $all = (s) => [...host.querySelectorAll(s)], base = host.dataset.course, project = host.dataset.project, brand = (project.endsWith(".zip"), "<span>Free to Learn</span>"), chaptersURL = base + "?chapters", studioShellTag = host.closest("main") ? "section" : "main", studioShellAria = studioShellTag === "section" ? ' aria-label="Interactive ray studio"' : "";
  host.innerHTML = `
    <a class="studio-skip" href="#prediction">Skip to experiment</a>
    <header class="studio-mast">${brand}<span>Graphics / Watch &amp; Poke</span></header>
    <${studioShellTag} class="studio-main"${studioShellAria}>
      <header class="studio-heading"><p>Raytracer &amp; BVH Shader Lab</p><h1>Trace a pixel.</h1></header>
      <nav class="studio-tabs" aria-label="Shorts and studio parts"></nav>
      <section aria-labelledby="experiment-title" class="experiment">
        <div class="experiment-heading"><p class="part-number"></p><h2 id="experiment-title"></h2><p id="experiment-intro"></p></div>
        <div class="bench">
          <div class="instrument">
            <figure><svg id="diagram" viewBox="0 0 550 245" role="img" aria-labelledby="diagram-caption"></svg><figcaption id="diagram-caption"></figcaption></figure>
            <label class="knob"><span id="knob-name"></span><output id="knob-value" for="knob"></output><input id="knob" type="range"></label>
          </div>
          <form id="prediction">
            <label class="rule-label" for="rule">Edit the tracing rule</label><input id="rule" type="text" aria-describedby="rule-hint" spellcheck="false" autocomplete="off" required><p id="rule-hint"></p>
            <fieldset><legend></legend><div id="options"></div></fieldset>
            <button class="trace-now" type="submit">Trace this ray <span aria-hidden="true">→</span></button>
            <p id="experiment-error" role="alert"></p>
          </form>
        </div>
        <div class="outcome" tabindex="-1" aria-live="polite" aria-atomic="true" hidden><p id="feedback"></p><strong id="observed"></strong><p id="repair"></p></div>
        <details id="history" hidden><summary>Your predictions on this device</summary><ol></ol></details>
      </section>
      <footer class="studio-footer"><a href="${chaptersURL}">Explore the eight chapters →</a><a href="${project}">${project.endsWith(".zip") ? "Download the agent project (.zip)" : "Open the agent project guide"} →</a></footer>
    </${studioShellTag}>`;
  let tabs = $2(".studio-tabs");
  rungs.forEach((rung, i) => {
    let link = document.createElement("a");
    link.href = "#part-" + (i + 1), link.innerHTML = "<span>0" + (i + 1) + "</span> " + rung.tab, tabs.append(link);
  });
  let index, drafts = /* @__PURE__ */ new Map(), historyPrefix = "ftl-ray-studio:v1:";
  function showHistory() {
    let history2 = $2("#history"), list = history2.querySelector("ol");
    list.replaceChildren();
    try {
      let rows = Object.keys(localStorage).filter((k) => k.startsWith(historyPrefix)).map((k) => JSON.parse(localStorage.getItem(k))).filter((r) => r.part === index + 1).sort((a, b) => a.time.localeCompare(b.time));
      for (let row of rows) {
        let entry = document.createElement("li");
        entry.textContent = row.question + " “" + row.prediction + "” · " + row.rule + " · " + row.knob + " " + row.value + " · " + row.observed, list.append(entry);
      }
    } catch {
    }
    history2.hidden = !list.childElementCount;
  }
  function renderScene(reveal, rule = rungs[index].options[0]) {
    let rung = rungs[index], value = Number($2("#knob").value);
    $2("#knob-value").textContent = value + rung.unit;
    let run = rung.model(rule, value, reveal), sunX = 50 + 32 * Math.sin(value * Math.PI / 180), sunY = 50 - 32 * Math.cos(value * Math.PI / 180);
    return $2("#diagram").innerHTML = '<defs><radialGradient id="ball" cx="' + sunX + '%" cy="' + sunY + '%" r="78%"><stop offset="0%" stop-color="#bad3bc"/><stop offset="66%" stop-color="#628f81"/><stop offset="100%" stop-color="#284f50"/></radialGradient></defs>' + run.shapes, run;
  }
  function resetPrediction() {
    $2("#experiment-error").textContent = "", $2(".outcome").hidden = !0;
    for (let input of $all('[name="answer"]')) input.checked = !1;
    renderScene(!1);
  }
  function load() {
    index !== void 0 && drafts.set(index, { rule: $2("#rule").value, knob: $2("#knob").value }), index = Number(/^#part-([1-5])$/.exec(location.hash)?.[1] || 1) - 1;
    let rung = rungs[index], draft = drafts.get(index);
    [...tabs.children].forEach((t, i) => t.setAttribute("aria-current", i === index ? "step" : "false")), $2(".part-number").textContent = "Part " + (index + 1) + " of 5", $2("#experiment-title").textContent = rung.title, $2("#experiment-intro").textContent = rung.intro, $2("#diagram-caption").textContent = rung.picture, $2("#rule-hint").innerHTML = rung.hint, $2("#rule").value = draft?.rule ?? rung.key + " = " + rung.options[0], $2("#knob-name").textContent = rung.knob, Object.assign($2("#knob"), { min: rung.min, max: rung.max, value: draft?.knob ?? rung.start }), $2("legend").textContent = rung.prompt, $2("#options").innerHTML = rung.choices.map((choice, i) => '<label><input type="radio" name="answer" value="' + i + '" required> ' + choice + "</label>").join(""), resetPrediction(), showHistory();
  }
  $2("#knob").addEventListener("input", resetPrediction), $2("#rule").addEventListener("input", resetPrediction), $2("#options").addEventListener("change", () => {
    $2(".outcome").hidden || ($2(".outcome").hidden = !0, renderScene(!1));
  }), $2("#prediction").addEventListener("submit", (event) => {
    event.preventDefault();
    let rung = rungs[index], field = $2("#rule");
    try {
      let rule = readRule(field.value, rung), answer = rung.choices[Number(new FormData(event.target).get("answer"))], run = rung.model(rule, Number($2("#knob").value), !0), time = (/* @__PURE__ */ new Date()).toISOString(), record = { part: index + 1, time, question: rung.prompt, prediction: answer, rule: field.value, knob: rung.knob, value: $2("#knob-value").textContent, observed: run.outcome };
      try {
        localStorage.setItem(historyPrefix + time + ":" + Math.random(), JSON.stringify(record));
      } catch {
        throw new Error("This browser could not save your prediction. Allow local site storage and trace again.");
      }
      renderScene(!0, rule), $2("#feedback").textContent = "You predicted “" + answer + "”. " + (answer === run.answer ? "Your prediction held." : "The ray did something different."), $2("#observed").textContent = run.outcome, $2("#repair").textContent = run.repair, $2("#experiment-error").textContent = "", $2(".outcome").hidden = !1, $2(".outcome").focus(), showHistory();
    } catch (error) {
      $2("#experiment-error").textContent = error.message;
    }
  }), window.addEventListener("hashchange", () => {
    /^#part-[1-5]$/.test(location.hash) && load();
  }), load();
}
var root = document.querySelector("#studio"), chapters = document.querySelector("#chapters"), chapterMode = chapters && (new URLSearchParams(location.search).has("chapters") || /^#(?:lesson-\d+|start-here)$/.test(location.hash));
chapterMode ? (root.hidden = !0, chapters.hidden = !1, document.body.classList.remove("studio-page"), await Promise.resolve().then(() => (init_course(), course_exports))) : startStudio(root);

})();
