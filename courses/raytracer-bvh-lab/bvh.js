// bvh.js — axis-aligned boxes and a bounding volume hierarchy over triangles.
import { vec, sub, cross, normalize, pointAt, intersectTriangle, triangleNormal } from './raytracer-core.js';

// ---------- boxes ----------
export const emptyBox = () => ({ min: vec(Infinity, Infinity, Infinity), max: vec(-Infinity, -Infinity, -Infinity) });
export function growBox(box, p) {
  return {
    min: vec(Math.min(box.min.x, p.x), Math.min(box.min.y, p.y), Math.min(box.min.z, p.z)),
    max: vec(Math.max(box.max.x, p.x), Math.max(box.max.y, p.y), Math.max(box.max.z, p.z)),
  };
}
export const unionBox = (a, b) => growBox(growBox(a, b.min), b.max);
export const triangleBox = (tri) => growBox(growBox(growBox(emptyBox(), tri.a), tri.b), tri.c);
export const boxCentroid = (b) => vec((b.min.x + b.max.x) / 2, (b.min.y + b.max.y) / 2, (b.min.z + b.max.z) / 2);
export function boxSurfaceArea(b) {
  const d = sub(b.max, b.min);
  if (d.x < 0) return 0;
  return 2 * (d.x * d.y + d.y * d.z + d.z * d.x);
}

// 1/dir for each axis. A zero component becomes +/-Infinity, which the slab test must survive.
export const invDirOf = (dir) => vec(1 / dir.x, 1 / dir.y, 1 / dir.z);

// Slab test: for each axis, the ray is inside the slab between tNear and tFar.
// The box is hit when the three intervals overlap.
// `naive: true` keeps the textbook min/max, which lets a NaN leak through when
// the ray origin sits exactly on a box face and that axis direction is 0.
export function intersectAABB(r, invDir, box, tMin = 0, tMax = Infinity, naive = false) {
  let t0 = tMin, t1 = tMax;
  for (const k of ['x', 'y', 'z']) {
    const inv = invDir[k];
    let tNear = (box.min[k] - r.origin[k]) * inv;
    let tFar = (box.max[k] - r.origin[k]) * inv;
    if (tNear > tFar) [tNear, tFar] = [tFar, tNear];
    if (naive) {
      t0 = Math.max(t0, tNear);
      t1 = Math.min(t1, tFar);
    } else {
      // Guard: NaN comparisons are always false, so NaN never replaces t0/t1.
      if (tNear > t0) t0 = tNear;
      if (tFar < t1) t1 = tFar;
    }
    // Textbook: keep going only while the overlap is a real interval.
    // A NaN in t1 makes `t0 <= t1` false, so the box is reported as a miss.
    if (naive ? !(t0 <= t1) : t1 < t0) return null;
  }
  return { t0, t1 };
}

// ---------- building ----------
let nextId = 0;

// Returns { root, nodes, steps }. `steps` records each split for the visualizer.
export function buildBVH(triangles, opts = {}) {
  const o = { leafSize: 2, split: 'sah', maxDepth: 32, ...opts };
  nextId = 0;
  const items = triangles.map((tri, index) => ({ tri, index, box: triangleBox(tri) }));
  const nodes = [], steps = [];
  const root = buildNode(items, 0, o, nodes, steps);
  return { root, nodes, steps, triangles };
}

function buildNode(items, depth, o, nodes, steps) {
  let box = emptyBox();
  for (const it of items) box = unionBox(box, it.box);
  const node = { id: nextId++, box, depth, left: null, right: null, items: null, axis: -1, splitPos: null };
  nodes.push(node);
  if (items.length <= o.leafSize || depth >= o.maxDepth) {
    node.items = items;
    steps.push({ id: node.id, depth, box, leaf: true, count: items.length });
    return node;
  }
  const choice = o.split === 'sah' ? sahSplit(items, box) : midpointSplit(items, box);
  if (!choice || choice.left.length === 0 || choice.right.length === 0) {
    node.items = items;
    steps.push({ id: node.id, depth, box, leaf: true, count: items.length });
    return node;
  }
  node.axis = choice.axis;
  node.splitPos = choice.pos;
  steps.push({ id: node.id, depth, box, leaf: false, axis: choice.axis, pos: choice.pos, count: items.length, cost: choice.cost ?? null });
  node.left = buildNode(choice.left, depth + 1, o, nodes, steps);
  node.right = buildNode(choice.right, depth + 1, o, nodes, steps);
  return node;
}

const AXES = ['x', 'y', 'z'];

// Cut the longest axis at its middle.
export function midpointSplit(items, box) {
  const d = sub(box.max, box.min);
  const axisIndex = d.x >= d.y && d.x >= d.z ? 0 : d.y >= d.z ? 1 : 2;
  const k = AXES[axisIndex];
  const pos = (box.min[k] + box.max[k]) / 2;
  const left = items.filter((it) => boxCentroid(it.box)[k] < pos);
  const right = items.filter((it) => boxCentroid(it.box)[k] >= pos);
  return { axis: axisIndex, pos, left, right };
}

// Surface Area Heuristic: try a few cuts on every axis, keep the cheapest.
// cost = area(left)*count(left) + area(right)*count(right)
export function sahSplit(items, box, buckets = 8) {
  let best = null;
  for (let axisIndex = 0; axisIndex < 3; axisIndex++) {
    const k = AXES[axisIndex];
    const lo = box.min[k], hi = box.max[k];
    if (hi - lo <= 0) continue;
    for (let b = 1; b < buckets; b++) {
      const pos = lo + ((hi - lo) * b) / buckets;
      const left = items.filter((it) => boxCentroid(it.box)[k] < pos);
      const right = items.filter((it) => boxCentroid(it.box)[k] >= pos);
      if (left.length === 0 || right.length === 0) continue;
      let lb = emptyBox(), rb = emptyBox();
      for (const it of left) lb = unionBox(lb, it.box);
      for (const it of right) rb = unionBox(rb, it.box);
      const cost = boxSurfaceArea(lb) * left.length + boxSurfaceArea(rb) * right.length;
      if (!best || cost < best.cost) best = { axis: axisIndex, pos, left, right, cost };
    }
  }
  return best;
}

// ---------- traversal ----------
// Closest triangle hit. `stats` (optional) counts box tests, node visits and triangle tests.
// `trace` (optional array) records every node visited, for the visualizer.
export function intersectBVH(bvh, r, tMin = 1e-4, tMax = Infinity, stats = null, trace = null) {
  const invDir = invDirOf(r.dir);
  let best = null;
  const stack = [bvh.root];
  while (stack.length) {
    const node = stack.pop();
    if (stats) { stats.nodeVisits++; stats.boxTests++; }
    const span = intersectAABB(r, invDir, node.box, tMin, best ? best.t : tMax);
    if (trace) trace.push({ id: node.id, hit: span !== null });
    if (!span) continue;
    if (node.items) {
      for (const it of node.items) {
        if (stats) stats.triTests++;
        const t = intersectTriangle(r, it.tri, tMin, best ? best.t : tMax);
        if (t !== null) best = { t, index: it.index, tri: it.tri };
      }
      continue;
    }
    // Visit the nearer child first so the far one can often be skipped.
    const k = AXES[node.axis];
    const nearFirst = r.dir[k] >= 0;
    stack.push(nearFirst ? node.right : node.left);
    stack.push(nearFirst ? node.left : node.right);
  }
  if (!best) return null;
  const p = pointAt(r, best.t);
  return { t: best.t, p, n: triangleNormal(best.tri), material: best.tri.material, object: best.tri, index: best.index };
}

// Same answer, no tree. Counts every triangle test.
export function intersectBrute(triangles, r, tMin = 1e-4, tMax = Infinity, stats = null) {
  let best = null;
  triangles.forEach((tri, index) => {
    if (stats) stats.triTests++;
    const t = intersectTriangle(r, tri, tMin, best ? best.t : tMax);
    if (t !== null) best = { t, index, tri };
  });
  if (!best) return null;
  const p = pointAt(r, best.t);
  return { t: best.t, p, n: triangleNormal(best.tri), material: best.tri.material, object: best.tri, index: best.index };
}

// Adapter so the shader can use the tree: scene option accel = bvhAccel(bvh).
export const bvhAccel = (bvh) => ({ hit: (r, tMin, tMax, stats) => intersectBVH(bvh, r, tMin, tMax, stats) });

export const newStats = () => ({ nodeVisits: 0, boxTests: 0, triTests: 0, sphereTests: 0, shadowRays: 0, selfHits: 0 });

export function countNodes(node) { return node ? 1 + countNodes(node.left) + countNodes(node.right) : 0; }
export function treeDepth(node) { return node ? 1 + Math.max(treeDepth(node.left), treeDepth(node.right)) : 0; }

// ---------- a repeatable triangle field for the lessons ----------
export function randomTriangles(count, seed = 7, extent = 3, size = 0.25, material = null) {
  let a = seed >>> 0;
  const rnd = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const tris = [];
  for (let i = 0; i < count; i++) {
    const c = vec((rnd() * 2 - 1) * extent, rnd() * extent * 0.6 + 0.1, (rnd() * 2 - 1) * extent);
    const p = (s) => vec(c.x + (rnd() - 0.5) * s, c.y + (rnd() - 0.5) * s, c.z + (rnd() - 0.5) * s);
    const tri = { a: p(size), b: p(size), c: p(size), material: material || { color: vec(0.3, 0.6, 0.9), kind: 'diffuse', specular: 0, shininess: 32 } };
    tris.push(tri);
  }
  return tris;
}
