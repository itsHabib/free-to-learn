import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as RT from '../raytracer-core.js';
import * as BVH from '../bvh.js';
import { lessons } from '../lessons.js';

const close = (a, b, eps = 1e-9) => Math.abs(a - b) < eps;
const vclose = (a, b, eps = 1e-9) => close(a.x, b.x, eps) && close(a.y, b.y, eps) && close(a.z, b.z, eps);

// ---------- Lesson 1: shadow acne ----------
test('L1: tMin = 0 reproduces self-hits on the lit side; tMin = 1e-4 removes them', () => {
  const scene = RT.demoScene();
  const cam = RT.makeCamera();
  const bad = BVH.newStats(), good = BVH.newStats();
  RT.render(scene, cam, 60, 45, { tMin: 0, precision: 'f32', stats: bad });
  RT.render(scene, cam, 60, 45, { tMin: 1e-4, precision: 'f32', stats: good });
  assert.ok(bad.shadowRays > 500, 'enough shadow rays fired');
  assert.ok(bad.selfHits / bad.shadowRays > 0.3, `self-hit rate ${bad.selfHits}/${bad.shadowRays} should be high`);
  assert.equal(good.selfHits, 0);
});

test('L1: one concrete point: 32-bit hit point self-intersects at a tiny |t|', () => {
  const s = RT.demoScene().spheres[0];
  const r = RT.ray(RT.vec(0.2, 3, 0.3), RT.vec(0, -1, 0));
  const t = RT.intersectSphere(r, s, 1e-4);
  const p = RT.f32(RT.pointAt(r, t));
  const q = RT.sphereQuadratic(RT.ray(p, RT.normalize(RT.vec(-0.4, 1, 0.6))), s);
  const tiny = Math.min(Math.abs(q.t0), Math.abs(q.t1));
  assert.ok(tiny < 1e-6 && tiny > 0, `tiny root ${tiny}`);
  assert.ok(Math.max(q.t0, q.t1) < 1e-6, 'the other root is behind the point');
});

test('L1: 64-bit hit points still self-hit with tMin = 0 (transfer check)', () => {
  const scene = RT.demoScene();
  const stats = BVH.newStats();
  RT.render(scene, RT.makeCamera(), 60, 45, { tMin: 0, precision: 'f64', stats });
  assert.ok(stats.selfHits > 0);
});

// ---------- Lesson 2: ray-sphere discriminant ----------
test('L2: discriminant sign classifies miss, graze, hit', () => {
  const s = RT.sphere(RT.vec(0, 0, 0), 1, RT.material());
  const at = (y) => RT.sphereQuadratic(RT.ray(RT.vec(-3, y, 0), RT.vec(1, 0, 0), s), s);
  assert.ok(at(1.5).disc < 0);
  assert.ok(close(at(1).disc, 0));
  assert.ok(at(0).disc > 0);
  const q = at(0);
  assert.ok(close(q.t0, 2) && close(q.t1, 4));
});

test('L2: intersectSphere returns nearest root; miss returns null; inside picks the forward root', () => {
  const s = RT.sphere(RT.vec(0, 0, 0), 1, RT.material());
  assert.ok(close(RT.intersectSphere(RT.ray(RT.vec(-3, 0, 0), RT.vec(1, 0, 0)), s), 2));
  assert.equal(RT.intersectSphere(RT.ray(RT.vec(-3, 2, 0), RT.vec(1, 0, 0)), s), null);
  assert.equal(RT.intersectSphere(RT.ray(RT.vec(3, 0, 0), RT.vec(1, 0, 0)), s), null, 'sphere behind the ray');
  const q = RT.sphereQuadratic(RT.ray(RT.vec(0, 0, 0), RT.vec(1, 0, 0)), s);
  assert.ok(q.t0 < 0 && q.t1 > 0);
  assert.ok(close(RT.intersectSphere(RT.ray(RT.vec(0, 0, 0), RT.vec(1, 0, 0)), s), 1));
});

// ---------- Lesson 3: normals, Lambert, shadows ----------
test('L3: sphere normal has unit length and points outward', () => {
  const s = RT.sphere(RT.vec(1, 2, 3), 2, RT.material());
  const n = RT.sphereNormal(s, RT.vec(1, 4, 3));
  assert.ok(close(RT.length(n), 1));
  assert.ok(vclose(n, RT.vec(0, 1, 0)));
  const n2 = RT.sphereNormal(s, RT.vec(1 + 2 / Math.SQRT2, 2 + 2 / Math.SQRT2, 3));
  assert.ok(close(RT.length(n2), 1));
});

test('L3: Lambert is cos(angle) clamped at zero', () => {
  const n = RT.vec(0, 1, 0);
  const l = (deg) => RT.vec(Math.sin((deg * Math.PI) / 180), Math.cos((deg * Math.PI) / 180), 0);
  assert.ok(close(RT.lambert(n, l(0)), 1));
  assert.ok(close(RT.lambert(n, l(60)), 0.5));
  assert.ok(close(RT.lambert(n, l(90)), 0, 1e-12));
  assert.equal(RT.lambert(n, l(120)), 0);
  assert.ok(close(RT.lambert(RT.vec(0, 2, 0), l(0)), 2), 'unnormalized normal doubles brightness');
});

test('L3: shadow ray marks the floor under the ball as unlit, open floor as lit', () => {
  const scene = RT.demoScene();
  scene.light.dir = RT.vec(0, 1, 0);
  const o = RT.defaultOptions();
  assert.equal(RT.litBySun(scene, RT.vec(0, 0, 0), o), false);
  assert.equal(RT.litBySun(scene, RT.vec(3, 0, 0), o), true);
  assert.equal(RT.litBySun(scene, RT.vec(0, 0, 0), RT.defaultOptions({ shadows: false })), true);
});

// ---------- Lesson 4: reflection and depth ----------
test('L4: reflection vector mirrors across the normal and keeps length', () => {
  const v = RT.normalize(RT.vec(1, -1, 0));
  const r = RT.reflect(v, RT.vec(0, 1, 0));
  assert.ok(vclose(r, RT.normalize(RT.vec(1, 1, 0))));
  assert.ok(close(RT.length(r), 1));
  assert.ok(vclose(RT.reflect(RT.vec(0, -1, 0), RT.vec(0, 1, 0)), RT.vec(0, 1, 0)));
});

test('L4: highlight shrinks with shininess and peaks at the mirror direction', () => {
  const n = RT.vec(0, 1, 0), l = RT.normalize(RT.vec(1, 1, 0)), v = RT.normalize(RT.vec(-1, 1, 0));
  assert.ok(close(RT.blinnPhong(n, l, v, 64), 1));
  const off = RT.normalize(RT.vec(-0.7, 1, 0));
  assert.ok(RT.blinnPhong(n, l, off, 256) < RT.blinnPhong(n, l, off, 16));
});

test('L4: maxDepth 0 makes a mirror fall through to plain shading; deeper shows the scene', () => {
  const scene = RT.demoScene({ mirror: true });
  const cam = RT.makeCamera();
  const r = RT.ray(RT.vec(-1.4, 0.5, 3), RT.vec(0, 0, -1));
  const o0 = RT.defaultOptions({ maxDepth: 0 });
  const o2 = RT.defaultOptions({ maxDepth: 2 });
  const c0 = RT.shade(scene, r, o0), c2 = RT.shade(scene, r, o2);
  assert.ok(!vclose(c0, c2, 1e-3), 'depth changes the mirror pixel');
  void cam;
});

// ---------- Lesson 5: Snell and Schlick ----------
test('L5: refract bends toward the normal entering glass and returns null on total internal reflection', () => {
  const n = RT.vec(0, 1, 0);
  const inc = RT.normalize(RT.vec(Math.sin(Math.PI / 4), -Math.cos(Math.PI / 4), 0));
  const bent = RT.refract(inc, n, 1 / 1.5);
  assert.ok(bent !== null);
  assert.ok(close(RT.length(bent), 1, 1e-9));
  const sinT = Math.abs(bent.x);
  assert.ok(close(sinT, Math.sin(Math.PI / 4) / 1.5, 1e-9), 'Snell: sin t = sin i / 1.5');
  // from inside glass at 60 deg: sin 60 * 1.5 = 1.3 > 1
  const inside = RT.normalize(RT.vec(Math.sin(Math.PI / 3), -Math.cos(Math.PI / 3), 0));
  assert.equal(RT.refract(inside, n, 1.5), null);
  // straight on passes straight through
  assert.ok(vclose(RT.refract(RT.vec(0, -1, 0), n, 1 / 1.5), RT.vec(0, -1, 0)));
});

test('L5: Schlick reflectance is 4% head-on for IOR 1.5, rises to 1 at grazing, stays in [0,1]', () => {
  assert.ok(close(RT.schlick(1, 1.5), 0.04));
  assert.ok(close(RT.schlick(0, 1.5), 1));
  assert.ok(close(RT.schlick(1, 1.0), 0), 'IOR 1 reflects nothing head-on');
  for (let i = 0; i <= 90; i++) {
    for (const ior of [1.0, 1.33, 1.5, 2.4]) {
      const r = RT.schlick(Math.cos((i * Math.PI) / 180), ior);
      assert.ok(r >= 0 && r <= 1 + 1e-12);
    }
  }
  assert.ok(RT.schlick(0.5, 1.5) > RT.schlick(1, 1.5));
});

// ---------- Lesson 6: AABB slab test ----------
test('L6: slab test hits, misses, and handles a ray starting inside the box', () => {
  const box = { min: RT.vec(0, 0, 0), max: RT.vec(1, 1, 1) };
  const hit = BVH.intersectAABB(RT.ray(RT.vec(-1, 0.5, 0.5), RT.vec(1, 0, 0)), BVH.invDirOf(RT.vec(1, 0, 0)), box);
  assert.ok(hit && close(hit.t0, 1) && close(hit.t1, 2));
  assert.equal(BVH.intersectAABB(RT.ray(RT.vec(-1, 2, 0.5), RT.vec(1, 0, 0)), BVH.invDirOf(RT.vec(1, 0, 0)), box), null);
  const inside = BVH.intersectAABB(RT.ray(RT.vec(0.5, 0.5, 0.5), RT.vec(1, 0, 0)), BVH.invDirOf(RT.vec(1, 0, 0)), box);
  assert.ok(inside && inside.t0 <= 0 && inside.t1 > 0);
  assert.equal(BVH.intersectAABB(RT.ray(RT.vec(2, 0.5, 0.5), RT.vec(1, 0, 0)), BVH.invDirOf(RT.vec(1, 0, 0)), box), null, 'box behind ray');
});

test('L6: axis-parallel ray gives invDir = Infinity; origin on the face makes NaN that the guard survives', () => {
  const box = { min: RT.vec(0, 0, 0), max: RT.vec(1, 1, 1) };
  const dir = RT.vec(1, 0, 0);
  const inv = BVH.invDirOf(dir);
  assert.equal(inv.y, Infinity);
  assert.equal(inv.z, Infinity);
  const onFace = RT.ray(RT.vec(-1, 1, 0.5), dir);
  assert.ok(Number.isNaN((box.max.y - onFace.origin.y) * inv.y), '0 * Infinity is NaN');
  assert.equal(BVH.intersectAABB(onFace, inv, box, 0, Infinity, true), null, 'textbook max/min loses the hit');
  assert.ok(BVH.intersectAABB(onFace, inv, box, 0, Infinity, false) !== null, 'guarded version keeps it');
  // Parallel ray off the slab must still miss with the guard
  assert.equal(BVH.intersectAABB(RT.ray(RT.vec(-1, 2, 0.5), dir), inv, box), null);
  // Negative direction: invDir = -Infinity
  const invNeg = BVH.invDirOf(RT.vec(-1, 0, 0));
  assert.equal(invNeg.x, -1);
  assert.ok(BVH.intersectAABB(RT.ray(RT.vec(2, 0.5, 0.5), RT.vec(-1, 0, 0)), invNeg, box) !== null);
});

test('L6: brute force costs one triangle test per triangle per ray', () => {
  const tris = BVH.randomTriangles(1000);
  const stats = BVH.newStats();
  BVH.intersectBrute(tris, RT.ray(RT.vec(0, 1, 6), RT.vec(0, 0, -1)), 1e-4, Infinity, stats);
  assert.equal(stats.triTests, 1000);
});

test('L6: triangle intersection hit, miss and backface', () => {
  const tri = RT.triangle(RT.vec(-1, 0, -1), RT.vec(1, 0, -1), RT.vec(0, 0, 1), RT.material());
  assert.ok(close(RT.intersectTriangle(RT.ray(RT.vec(0, 2, 0), RT.vec(0, -1, 0)), tri), 2));
  assert.equal(RT.intersectTriangle(RT.ray(RT.vec(5, 2, 0), RT.vec(0, -1, 0)), tri), null);
  assert.ok(close(RT.length(RT.triangleNormal(tri)), 1));
});

// ---------- Lesson 7: BVH ----------
test('L7: BVH gives the same closest hit as brute force on many rays, for SAH and midpoint', () => {
  const tris = BVH.randomTriangles(600, 3);
  for (const split of ['sah', 'midpoint']) {
    const bvh = BVH.buildBVH(tris, { split });
    const rnd = RT.mulberry32(5);
    let hits = 0;
    for (let i = 0; i < 300; i++) {
      const r = RT.ray(RT.vec((rnd() - 0.5) * 6, rnd() * 3, 6), RT.normalize(RT.vec((rnd() - 0.5) * 0.6, -(rnd() * 0.4), -1)));
      const a = BVH.intersectBVH(bvh, r), b = BVH.intersectBrute(tris, r);
      if (b) hits++;
      assert.equal(a === null, b === null, `${split}: hit/miss agreement`);
      if (a) { assert.ok(close(a.t, b.t, 1e-12)); assert.equal(a.index, b.index); }
    }
    assert.ok(hits > 20, 'test rays actually hit things');
  }
});

test('L7: BVH visits far fewer nodes than brute-force triangle tests at 1,000 triangles', () => {
  const tris = BVH.randomTriangles(1000);
  const bvh = BVH.buildBVH(tris);
  const rnd = RT.mulberry32(9);
  let bvhWork = 0, bruteWork = 0;
  for (let i = 0; i < 200; i++) {
    const r = RT.ray(RT.vec((rnd() - 0.5) * 6, rnd() * 3, 6), RT.normalize(RT.vec((rnd() - 0.5) * 0.6, -(rnd() * 0.4), -1)));
    const s1 = BVH.newStats(), s2 = BVH.newStats();
    BVH.intersectBVH(bvh, r, 1e-4, Infinity, s1);
    BVH.intersectBrute(tris, r, 1e-4, Infinity, s2);
    bvhWork += s1.boxTests + s1.triTests;
    bruteWork += s2.triTests;
  }
  assert.equal(bruteWork, 200 * 1000);
  assert.ok(bvhWork * 5 < bruteWork, `speedup ${(bruteWork / bvhWork).toFixed(1)}x should exceed 5x`);
});

test('L7: tree structure: every triangle in exactly one leaf, child boxes inside parent boxes, steps recorded', () => {
  const tris = BVH.randomTriangles(200, 4);
  const bvh = BVH.buildBVH(tris, { leafSize: 2 });
  const seen = new Set();
  const walk = (node) => {
    if (node.items) { for (const it of node.items) { assert.ok(!seen.has(it.index)); seen.add(it.index); } return; }
    for (const child of [node.left, node.right]) {
      for (const k of ['x', 'y', 'z']) { assert.ok(child.box.min[k] >= node.box.min[k] - 1e-12); assert.ok(child.box.max[k] <= node.box.max[k] + 1e-12); }
      walk(child);
    }
  };
  walk(bvh.root);
  assert.equal(seen.size, 200);
  assert.equal(bvh.steps.length, BVH.countNodes(bvh.root));
  assert.ok(BVH.treeDepth(bvh.root) >= 7 && BVH.treeDepth(bvh.root) <= 32);
});

test('L7: SAH cost is area x count and prefers the cheaper cut', () => {
  const m = RT.material();
  const items = [
    { tri: RT.triangle(RT.vec(0, 0, 0), RT.vec(1, 0, 0), RT.vec(0, 1, 0), m) },
    { tri: RT.triangle(RT.vec(10, 0, 0), RT.vec(11, 0, 0), RT.vec(10, 1, 0), m) },
  ].map((it, index) => ({ ...it, index, box: BVH.triangleBox(it.tri) }));
  let box = BVH.emptyBox();
  for (const it of items) box = BVH.unionBox(box, it.box);
  const s = BVH.sahSplit(items, box);
  assert.equal(s.axis, 0);
  assert.equal(s.left.length, 1);
  assert.equal(s.right.length, 1);
  assert.ok(close(s.cost, 2 * 1 * 1 + 2 * 1 * 1, 1e-9) || s.cost < 10, 'two flat unit boxes are cheap');
  assert.ok(close(BVH.boxSurfaceArea({ min: RT.vec(0, 0, 0), max: RT.vec(1, 2, 3) }), 22));
});

test('L7: rendering through the BVH matches brute-force rendering pixel for pixel', () => {
  const tris = BVH.randomTriangles(150, 8);
  const scene = RT.demoScene({ triangles: tris });
  const cam = RT.makeCamera({ position: RT.vec(0, 2.2, 6), lookAt: RT.vec(0, 0.8, 0), fov: 55 });
  const a = RT.render(scene, cam, 40, 30);
  const b = RT.render(scene, cam, 40, 30, { accel: BVH.bvhAccel(BVH.buildBVH(tris)) });
  assert.ok(RT.imageDiff(a, b) < 1e-12);
});

// ---------- Lesson 8: sampling ----------
test('L8: sample offsets stay inside the pixel, stratified covers every cell', () => {
  const rnd = RT.mulberry32(3);
  assert.deepEqual(RT.sampleOffsets('center', 1, rnd), [[0.5, 0.5]]);
  const strat = RT.sampleOffsets('stratified', 16, rnd);
  assert.equal(strat.length, 16);
  const cells = new Set(strat.map(([x, y]) => `${Math.floor(x * 4)},${Math.floor(y * 4)}`));
  assert.equal(cells.size, 16);
  for (const [x, y] of RT.sampleOffsets('random', 50, rnd)) assert.ok(x >= 0 && x < 1 && y >= 0 && y < 1);
});

test('L8: jittered renders are deterministic for a seed and differ across seeds', () => {
  const scene = RT.demoScene();
  const cam = RT.makeCamera();
  const a = RT.render(scene, cam, 24, 18, { samples: 4, sampling: 'random', seed: 42 });
  const b = RT.render(scene, cam, 24, 18, { samples: 4, sampling: 'random', seed: 42 });
  const c = RT.render(scene, cam, 24, 18, { samples: 4, sampling: 'random', seed: 43 });
  assert.deepEqual(Array.from(a), Array.from(b));
  assert.ok(RT.imageDiff(a, c) > 0);
});

test('L8: more samples converge toward the reference, and stratified beats plain random', () => {
  const scene = RT.demoScene();
  const cam = RT.makeCamera({ position: RT.vec(0, 0.9, 2.2), lookAt: RT.vec(0, 0.7, 0), fov: 40 });
  const ref = RT.render(scene, cam, 32, 24, { samples: 64, sampling: 'stratified', seed: 99 });
  const e1 = RT.imageDiff(RT.render(scene, cam, 32, 24, { samples: 1 }), ref);
  const e4 = RT.imageDiff(RT.render(scene, cam, 32, 24, { samples: 4, sampling: 'random', seed: 1 }), ref);
  const e16 = RT.imageDiff(RT.render(scene, cam, 32, 24, { samples: 16, sampling: 'random', seed: 1 }), ref);
  const s16 = RT.imageDiff(RT.render(scene, cam, 32, 24, { samples: 16, sampling: 'stratified', seed: 1 }), ref);
  assert.ok(e4 < e1 && e16 < e4, `errors ${e1} ${e4} ${e16}`);
  assert.ok(s16 < e16, `stratified ${s16} < random ${e16}`);
});

// ---------- lesson text quality ----------
const jargon = ['BVH', 'AABB', 'SAH', 'IOR', 'Lambert', 'Fresnel', 'Snell', 'discriminant', 'normal', 'Monte Carlo', 'stratified', 'aliasing', 'bounce', 'highlight', 'shadow ray'];
test('Lesson text: every term is defined (bold) the first time it appears in a hook, and no lesson ends with a pitch', () => {
  const strip = (s) => s.replace(/<[^>]+>/g, '');
  const pitch = /try this course|subscribe|sign up|next course|buy|enrol|share this|follow us/i;
  for (const L of lessons) {
    assert.ok(L.hook.length >= 1 && L.hook.join(' ').split(/\s+/).length <= 180, `L${L.id} hook under 180 words`);
    assert.ok(L.code.length <= 6, `L${L.id} code slice ≤ 6 lines`);
    assert.ok(L.predict.options.length >= 2 && L.transfer.options.length >= 2);
    for (const text of [...L.hook, L.predict.reveal, L.transfer.explain, L.flip]) assert.ok(!pitch.test(strip(text)), `L${L.id} has no pitch`);
  }
  const all = lessons.map((L) => L.hook.join(' ')).join(' ');
  for (const term of jargon) {
    const first = all.search(new RegExp(`\\b${term}`, 'i'));
    if (first < 0) continue;
    const bolded = all.search(new RegExp(`<b>[^<]*${term}`, 'i'));
    assert.ok(bolded >= 0 && bolded <= first, `${term} is bolded (defined) at first use`);
  }
});
