import test from "node:test";
import assert from "node:assert/strict";
import { randomInt } from "node:crypto";
import { buildSAHBVH, traceClosestHit, traceShadowRay, renderTile } from "./solution.mjs";

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let z = Math.imul(s ^ (s >>> 15), 1 | s);
    z = (z + Math.imul(z ^ (z >>> 7), 61 | z)) ^ z;
    return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
  };
}

const minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dotp = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const crossp = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// Oracle, independent of solution.mjs: meet the triangle's plane, then require the point to be
// on the inner side of all three edges. Brute force over every triangle, no tree involved.
function oracleHit(tri, o, d, lo, hi) {
  const n = crossp(minus(tri[1], tri[0]), minus(tri[2], tri[0]));
  const denom = dotp(n, d);
  if (denom * denom <= 1e-24 * dotp(n, n) * dotp(d, d)) return null;
  const t = dotp(n, minus(tri[0], o)) / denom;
  if (!(t > lo && t < hi)) return null;
  const p = [o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t];
  for (let k = 0; k < 3; k++) {
    const a = tri[k], b = tri[(k + 1) % 3];
    if (dotp(n, crossp(minus(b, a), minus(p, a))) < 0) return null;
  }
  return t;
}

function oracleClosest(tris, o, d, lo = 0, hi = Infinity) {
  let best = null;
  tris.forEach((tri, index) => {
    const t = oracleHit(tri, o, d, lo, best ? best.t : hi);
    if (t !== null) best = { t, index };
  });
  return best;
}

const oracleBlocked = (tris, from, to) =>
  tris.some((tri) => oracleHit(tri, from, minus(to, from), 1e-9, 1 - 1e-9) !== null);

// Brightness oracle. Distance and angle to the light are measured at the true hit point p.
// The nudged point exists only to start the visibility segment clear of the surface.
function oracleShade(tris, eye, dir, light) {
  const hit = oracleClosest(tris, eye, dir);
  if (!hit) return { want: 0, kind: "missed" };
  const tri = tris[hit.index];
  let n = crossp(minus(tri[1], tri[0]), minus(tri[2], tri[0]));
  const s = (dotp(n, dir) < 0 ? 1 : -1) / Math.sqrt(dotp(n, n));
  n = n.map((c) => c * s);
  const p = [0, 1, 2].map((k) => eye[k] + dir[k] * hit.t);
  const toLight = minus(light.position, p), d2 = dotp(toLight, toLight);
  const cosine = dotp(n, toLight) / Math.sqrt(d2);
  const nudge = Math.max(1e-5, 1e-4 * Math.max(...p.map(Math.abs)));
  const start = p.map((c, k) => c + n[k] * nudge);
  const visible = cosine > 0 && !oracleBlocked(tris, start, light.position);
  return { want: light.ambient + (visible ? (light.power * cosine) / d2 : 0), kind: visible ? "lit" : "shadowed" };
}

const pixelDir = (camera, px, py) =>
  minus([0, 1, 2].map((k) => camera.corner[k] + camera.stepX[k] * px + camera.stepY[k] * py), camera.eye);

function soup(seed, count, spread, size) {
  const r = rng(seed), pick = (s) => (r() * 2 - 1) * s;
  return Array.from({ length: count }, () => {
    const a = [pick(spread), pick(spread), pick(spread)];
    return [a, [a[0] + pick(size), a[1] + pick(size), a[2] + pick(size)], [a[0] + pick(size), a[1] + pick(size), a[2] + pick(size)]];
  });
}

const quad = (z, h = 1) => [
  [[-h, -h, z], [h, -h, z], [h, h, z]],
  [[-h, -h, z], [h, h, z], [-h, h, z]],
];
const walls = (count, gap) => Array.from({ length: count }, (_, k) => quad(k * gap)).flat();
const leafSet = (node) => (node.tris ? [...node.tris] : [...leafSet(node.left), ...leafSet(node.right)]).sort((a, b) => a - b);
const close = (got, want, tol, msg) => assert.ok(Math.abs(got - want) <= tol, `${msg}: got ${got}, want ${want}`);

const FLOOR = [
  [[-2, 0, -2], [2, 0, -2], [2, 0, 2]],
  [[-2, 0, -2], [2, 0, 2], [-2, 0, 2]],
];

test("[INV-1] Baseline: a lit floor renders the hand-computed brightness and misses stay 0", () => {
  const bvh = buildSAHBVH(FLOOR);
  const camera = { eye: [0, 4, 0], corner: [-3, 0, -3.3], stepX: [1.5, 0, 0], stepY: [0, 0, 1.5] };
  const light = { position: [0, 3, 0], power: 18, ambient: 0.1 };
  const image = renderTile(bvh, camera, light, { x0: 0, y0: 0, width: 4, height: 4 });
  assert.equal(image.length, 16);
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const x = -3 + 1.5 * (col + 0.5), z = -3.3 + 1.5 * (row + 0.5);
      const onFloor = Math.abs(x) <= 2 && Math.abs(z) <= 2;
      const want = onFloor ? 0.1 + (18 * 3) / Math.pow(x * x + 9 + z * z, 1.5) : 0;
      // Tight on purpose: brightness is measured at the floor point itself, not at a nudged copy.
      close(image[row * 4 + col], want, 1e-9, `pixel (${col}, ${row})`);
    }
  }
  const hit = traceClosestHit(bvh, [0.5, 4, -1], [0, -2, 0]);
  close(hit.t, 2, 1e-12, "straight down from height 4 with a direction of length 2");
  [0.5, 0, -1].forEach((c, k) => close(hit.p[k], c, 1e-12, `hit point coordinate ${k}`));
});

test("[INV-2] Tree validity: each triangle sits in exactly one leaf and every box encloses its contents", () => {
  for (const tris of [soup(11, 150, 6, 1.2), Array.from({ length: 30 }, () => FLOOR[0]), walls(9, 0.25)]) {
    const bvh = buildSAHBVH(tris);
    assert.equal(bvh.triangles, tris);
    assert.deepEqual(leafSet(bvh.root), tris.map((_, i) => i));
    const inside = (box, p) => p.every((c, k) => c >= box.min[k] && c <= box.max[k]);
    const walk = (node) => {
      if (node.tris) {
        assert.ok(node.tris.length >= 1);
        for (const i of node.tris) assert.ok(tris[i].every((p) => inside(node.box, p)), "vertex outside its leaf box");
        return;
      }
      for (const child of [node.left, node.right]) {
        assert.ok(inside(node.box, child.box.min) && inside(node.box, child.box.max), "child box leaks out of parent");
        walk(child);
      }
    };
    walk(bvh.root);
  }
});

test("[INV-3] Area-weighted split: the root cut falls in the empty gap, not at the median count", () => {
  const r = rng(5);
  const tiny = (x, y, z) => [[x, y, z], [x + 0.5, y, z + 0.2], [x, y + 0.5, z + 0.3]];
  const farPair = [tiny(0, r(), r()), tiny(1, r(), r())];
  const cluster = Array.from({ length: 10 }, (_, k) => tiny(100 + k, r(), r()));
  const alongX = buildSAHBVH([...farPair, ...cluster]);
  assert.ok(!alongX.root.tris, "twelve separated triangles must not stay one leaf");
  const sidesX = [leafSet(alongX.root.left), leafSet(alongX.root.right)].sort((a, b) => a.length - b.length);
  assert.deepEqual(sidesX, [[0, 1], [2, 3, 4, 5, 6, 7, 8, 9, 10, 11]]);

  const low = Array.from({ length: 9 }, (_, k) => tiny(r(), k, r()));
  const high = Array.from({ length: 3 }, (_, k) => tiny(r(), 400 + k, r()));
  const alongY = buildSAHBVH([...low, ...high]);
  const sidesY = [leafSet(alongY.root.left), leafSet(alongY.root.right)].sort((a, b) => a.length - b.length);
  assert.deepEqual(sidesY, [[9, 10, 11], [0, 1, 2, 3, 4, 5, 6, 7, 8]]);

  // Splitting one quad into its two halves cannot pay: both halves fill the same box.
  assert.deepEqual(buildSAHBVH(quad(3)).root.tris.slice().sort(), [0, 1]);
});

test("[INV-4] Closest hit equals brute force for 300 seeded rays and 100 clipped segments", () => {
  const tris = soup(21, 160, 5, 2.5);
  const bvh = buildSAHBVH(tris);
  const r = rng(77), pick = (s) => (r() * 2 - 1) * s;
  let hits = 0;
  for (let i = 0; i < 400; i++) {
    const origin = [pick(9), pick(9), pick(9)];
    const dir = minus([pick(4), pick(4), pick(4)], origin);
    const lo = i < 300 ? 0 : r() * 0.4, hi = i < 300 ? Infinity : lo + 0.2 + r() * 0.8;
    const want = oracleClosest(tris, origin, dir, lo, hi);
    const got = traceClosestHit(bvh, origin, dir, lo, hi);
    if (want === null) {
      assert.equal(got, null, `ray ${i} should miss`);
      continue;
    }
    hits++;
    assert.ok(got, `ray ${i} should hit`);
    close(got.t, want.t, 1e-9, `ray ${i} distance`);
    close(oracleHit(tris[got.index], origin, dir, lo, hi), want.t, 1e-9, `ray ${i} reported triangle`);
  }
  assert.ok(hits >= 120, `the soup must stop plenty of rays, saw ${hits}`);
});

test("[INV-5] A found hit tightens the search: the first of 40 walls ends the query after a handful of tests", () => {
  const tris = walls(40, 5);
  const bvh = buildSAHBVH(tris);
  for (const [origin, dir, wantWall, wantT] of [
    [[0.3, 0.4, -10], [0, 0, 1], 0, 10],
    [[-0.2, 0.6, 300], [0, 0, -2], 39, 52.5],
    [[0.1, -0.5, 97], [0, 0, 1], 20, 3],
  ]) {
    const stats = { boxTests: 0, triTests: 0 };
    const hit = traceClosestHit(bvh, origin, dir, 0, Infinity, stats);
    close(hit.t, wantT, 1e-9, "distance to the first wall in the way");
    assert.equal(Math.floor(hit.index / 2), wantWall);
    assert.ok(stats.triTests >= 1 && stats.boxTests >= 1, "tests must be counted");
    assert.ok(stats.triTests <= 6, `tested ${stats.triTests} of 80 triangles`);
    assert.ok(stats.boxTests <= 34, `tested ${stats.boxTests} boxes`);
  }
});

test("[INV-6] Shadow segments: only blockers strictly between surface and light count, and one is enough", () => {
  const scene = [...FLOOR, ...quad(0, 1).map((tri) => tri.map(([x, y]) => [x, 5, y]))];
  const bvh = buildSAHBVH(scene);
  assert.equal(traceShadowRay(bvh, [0, 0, 0], [0, 8, 0]), true, "plate at height 5 blocks a light at height 8");
  assert.equal(traceShadowRay(bvh, [0, 0, 0], [0, 3, 0]), false, "plate above the light cannot shadow it");
  assert.equal(traceShadowRay(bvh, [0.5, 0, 0.5], [0.5, 5, 0.5]), false, "a light resting on the plate is not blocked by it");
  assert.equal(traceShadowRay(bvh, [5, 1, 5], [9, 3, 9]), false, "segment that leaves the scene");

  const tris = soup(31, 120, 4, 2);
  const tree = buildSAHBVH(tris);
  const r = rng(404), pick = (s) => (r() * 2 - 1) * s;
  let blocked = 0;
  for (let i = 0; i < 250; i++) {
    const from = [pick(5), pick(5), pick(5)], to = [pick(5), pick(5), pick(5)];
    const want = oracleBlocked(tris, from, to);
    if (want) blocked++;
    assert.equal(traceShadowRay(tree, from, to), want, `segment ${i}`);
  }
  assert.ok(blocked >= 40 && blocked <= 210, `need a mix of blocked and clear segments, saw ${blocked}`);

  const stats = { boxTests: 0, triTests: 0 };
  assert.equal(traceShadowRay(buildSAHBVH(walls(40, 5)), [0.3, 0.4, -10], [0.3, 0.4, 250], stats), true);
  assert.ok(stats.triTests >= 1 && stats.triTests <= 6, `an occlusion query stops at the first blocker, tested ${stats.triTests}`);
});

test("[INV-7] End to end: the rendered tile matches a brute-force image, shadows and back faces included", () => {
  const tris = [
    [[-9, 0, -9], [9, 0, -9], [9, 0, 9]],
    [[-9, 0, -9], [9, 0, 9], [-9, 0, 9]],
    ...soup(58, 70, 4, 1.6).map((tri) => tri.map(([x, y, z]) => [x, y * 0.5 + 3, z])),
  ];
  const bvh = buildSAHBVH(tris);
  const camera = { eye: [1, 9, -12], corner: [-8, 6, 0], stepX: [1, 0, 0], stepY: [0, -0.75, 0.5] };
  const light = { position: [3, 3.4, 2], power: 20, ambient: 0.05 }; // inside the cloud: some triangles lie beyond it
  const tile = { x0: 2, y0: 1, width: 12, height: 10 };
  const image = renderTile(bvh, camera, light, tile);
  assert.equal(image.length, 120);
  let lit = 0, shadowed = 0, missed = 0;
  for (let row = 0; row < tile.height; row++) {
    for (let col = 0; col < tile.width; col++) {
      const px = tile.x0 + col + 0.5, py = tile.y0 + row + 0.5;
      const { want, kind } = oracleShade(tris, camera.eye, pixelDir(camera, px, py), light);
      if (kind === "lit") lit++; else if (kind === "shadowed") shadowed++; else missed++;
      close(image[row * tile.width + col], want, 1e-9, `pixel (${col}, ${row})`);
    }
  }
  assert.ok(lit >= 15 && shadowed >= 15, `scene must mix lit (${lit}) and shadowed (${shadowed}) pixels; missed ${missed}`);
});

test("[INV-8] Thin triangles: a slender triangle stops a perpendicular ray, while zero-area triangles and parallel rays never do", () => {
  // One edge is 1 long, the opposite corner sits 1e-13 off it: thin, but it has a real plane.
  const sliver = [[0, 0, 0], [1, 0, 0], [1, 1e-13, 0]];
  const origin = [0.75, 2.5e-14, 1], down = [0, 0, -1];
  close(oracleHit(sliver, origin, down, 0, Infinity), 1, 1e-12, "oracle distance to the sliver");
  for (const [tris, index] of [[[sliver], 0], [[...quad(-3), sliver], 2], [[sliver, ...quad(-3)], 0]]) {
    const bvh = buildSAHBVH(tris);
    const hit = traceClosestHit(bvh, origin, down);
    assert.ok(hit, "a perpendicular ray aimed inside a slender triangle must hit it");
    close(hit.t, 1, 1e-9, "distance to the sliver");
    assert.equal(hit.index, index);
    assert.equal(traceShadowRay(bvh, origin, [0.75, 2.5e-14, -1]), true, "the sliver blocks a segment through it");
    assert.equal(traceClosestHit(bvh, [0.75, 3e-13, 1], down, 0, 2), null, "just past the thin side is a miss");
  }
  // The same idea at other sizes and tilts: the answer must not depend on how thin it is.
  for (const [len, width] of [[1, 1e-9], [40, 1e-11], [1e-3, 1e-15], [3, 2]]) {
    const tri = [[0, 0, 0], [len, 0, len], [len, width, len]];
    const target = [0.7 * len, 0.3 * width, 0.7 * len], from = [target[0] - 2, target[1], target[2] + 2];
    const hit = traceClosestHit(buildSAHBVH([tri]), from, minus(target, from));
    assert.ok(hit, `sliver ${len} by ${width} must be hit`);
    close(hit.t, 1, 1e-6, `sliver ${len} by ${width} distance`);
  }
  // No area means no plane: collinear and repeated corners can never be hit.
  const flat = [[[0, 0, 0], [1, 0, 0], [3, 0, 0]], [[0, 0, 0], [0, 0, 0], [1, 1, 0]], [[2, 2, 0], [2, 2, 0], [2, 2, 0]]];
  const flatTree = buildSAHBVH(flat);
  for (const from of [[0.5, 0, 1], [2, 0, 1], [0.5, 0.5, 1], [2, 2, 1]]) {
    assert.equal(traceClosestHit(flatTree, from, down), null, "zero-area triangle reported a hit");
    assert.equal(traceShadowRay(flatTree, from, [from[0], from[1], -1]), false, "zero-area triangle cast a shadow");
  }
  // A ray travelling inside or alongside the plane of a triangle never meets it.
  const floorTree = buildSAHBVH(FLOOR);
  assert.equal(traceClosestHit(floorTree, [-5, 0, 0.3], [1, 0, 0]), null, "ray lying in the floor plane");
  assert.equal(traceClosestHit(floorTree, [-5, 1e-3, 0.3], [3, 0, 1]), null, "ray skimming above the floor");
});

test("[INV-9] Shading position: brightness comes from the true hit point, and a tilted plate far from the origin stays evenly lit", () => {
  // The same scene at three sizes. With power scaled by size squared the image must not change,
  // which only holds when brightness is measured at the hit point and the nudge scales with it.
  const plate = quad(0, 1).map((tri) => tri.map(([x, y]) => [x * 0.6 + 1, 2, y * 0.6 - 0.45]));
  const images = [1, 4096, 1e9].map((size) => {
    const grow = (v) => v.map((c) => c * size);
    const tris = [...FLOOR, ...plate].map((tri) => tri.map(grow));
    const camera = { eye: grow([0.4, 6, 0.2]), corner: grow([-2, 0, -2]), stepX: grow([0.5, 0, 0]), stepY: grow([0, 0, 0.5]) };
    const light = { position: grow([0.5, 3, 0]), power: 18 * size * size, ambient: 0.1 };
    const tile = { x0: 0, y0: 0, width: 8, height: 8 };
    const image = renderTile(buildSAHBVH(tris), camera, light, tile);
    for (let i = 0; i < 64; i++) {
      const { want } = oracleShade(tris, camera.eye, pixelDir(camera, (i % 8) + 0.5, Math.floor(i / 8) + 0.5), light);
      close(image[i], want, 1e-9, `size ${size} pixel ${i}`);
    }
    return image;
  });
  assert.ok(images[0].some((b) => b === 0.1) && images[0].some((b) => b > 0.5), "the plate must shadow part of a lit floor");
  for (let i = 0; i < 64; i++) {
    close(images[1][i], images[0][i], 1e-9, `size 4096 pixel ${i}`);
    close(images[2][i], images[0][i], 1e-9, `size 1e9 pixel ${i}`);
  }

  // A tilted plate 3e10 units from the origin, where neighbouring numbers sit 3.8e-6 apart.
  // Computed hit points land a hair to either side of the plate, and a fixed 1e-6 nudge rounds
  // away entirely there, so half the plate would shadow itself.
  const far = 3e10, onPlate = (a, s) => [far + 2 * a, far - a, s]; // the plate's normal is (1, 2, 0) / sqrt(5)
  const tilted = [[onPlate(-4, -8), onPlate(4, -8), onPlate(4, 8)], [onPlate(-4, -8), onPlate(4, 8), onPlate(-4, 8)]];
  const above = (h) => [far + h / Math.sqrt(5), far + (2 * h) / Math.sqrt(5), 0], height = 40;
  const lamp = { position: above(height), power: 5000, ambient: 0.1 };
  const camera = { eye: above(90), corner: onPlate(-2.2, -6), stepX: [0.74, -0.37, 0], stepY: [0, 0, 1] };
  const image = renderTile(buildSAHBVH(tilted), camera, lamp, { x0: 0, y0: 0, width: 12, height: 12 });
  for (let row = 0; row < 12; row++) {
    for (let col = 0; col < 12; col++) {
      const a = -2.2 + 0.37 * (col + 0.5), s = -6 + row + 0.5; // where this pixel lands on the plate
      const want = 0.1 + (5000 * height) / Math.pow(5 * a * a + s * s + height * height, 1.5);
      const got = image[row * 12 + col];
      assert.ok(Math.abs(got - want) <= 1e-4 * want, `far plate pixel (${col}, ${row}): got ${got}, want ${want}`);
    }
  }
});

test("[INV-10] Fresh seed: closest hits, shadow segments and shaded pixels match brute force on a scene drawn at run time", () => {
  const seed = randomInt(1, 0x7fffffff);
  try {
    const r = rng(seed), pick = (s) => (r() * 2 - 1) * s;
    const count = 40 + Math.floor(r() * 50), spread = 3 + r() * 3, size = 1 + r() * 2;
    const tris = [...FLOOR.map((tri) => tri.map(([x, y, z]) => [x * 5, y - spread - 1, z * 5])), ...soup(seed ^ 0x5bd1e995, count, spread, size)];
    const bvh = buildSAHBVH(tris);
    assert.deepEqual(leafSet(bvh.root), tris.map((_, i) => i));
    const near = (got, want, msg) => assert.ok(Math.abs(got - want) <= 1e-7 * (1 + Math.abs(want)), `${msg}: got ${got}, want ${want}`);
    // Every third ray and segment is aimed through the middle of a triangle, so each run is
    // certain to exercise real hits and real blockers whatever scene the seed draws.
    const middle = (i) => [0, 1, 2].map((k) => (tris[i % tris.length][0][k] + tris[i % tris.length][1][k] + tris[i % tris.length][2][k]) / 3);
    let hits = 0, blocked = 0;
    for (let i = 0; i < 150; i++) {
      const origin = [pick(9), pick(9), pick(9)], dir = minus(i % 3 === 0 ? middle(i) : [pick(3), pick(3), pick(3)], origin);
      const lo = i < 100 ? 0 : r() * 0.4, hi = i < 100 ? Infinity : lo + 0.3 + r();
      const want = oracleClosest(tris, origin, dir, lo, hi), got = traceClosestHit(bvh, origin, dir, lo, hi);
      if (want === null) {
        assert.equal(got, null, `ray ${i} should miss`);
      } else {
        hits++;
        assert.ok(got, `ray ${i} should hit`);
        near(got.t, want.t, `ray ${i} distance`);
        near(oracleHit(tris[got.index], origin, dir, lo, hi), want.t, `ray ${i} reported triangle`);
      }
      const from = [pick(spread), pick(spread), pick(spread)];
      const to = i % 3 === 0 ? middle(i + 1).map((c, k) => 2 * c - from[k]) : [pick(spread), pick(spread), pick(spread)];
      const shade = oracleBlocked(tris, from, to);
      if (shade) blocked++;
      assert.equal(traceShadowRay(bvh, from, to), shade, `segment ${i}`);
    }
    assert.ok(hits >= 30 && blocked >= 30, `aimed rays and segments must find their triangles: ${hits} hits, ${blocked} blocked`);
    const camera = { eye: [pick(2), spread + 6, pick(2)], corner: [-4, 0, -4], stepX: [1, 0, 0], stepY: [0, 0, 1] };
    const light = { position: [pick(2), spread + 2 + r(), pick(2)], power: 30 + r() * 30, ambient: 0.05 };
    const image = renderTile(bvh, camera, light, { x0: 0, y0: 0, width: 8, height: 8 });
    for (let i = 0; i < 64; i++) {
      const { want } = oracleShade(tris, camera.eye, pixelDir(camera, (i % 8) + 0.5, Math.floor(i / 8) + 0.5), light);
      near(image[i], want, `pixel ${i}`);
    }
  } catch (err) {
    throw new Error(`seed=${seed} ${err.message}`, { cause: err });
  }
});
