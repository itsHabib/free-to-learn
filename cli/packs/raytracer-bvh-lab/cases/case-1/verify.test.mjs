import test from "node:test";
import assert from "node:assert/strict";
import { bounds, build, entries, intersectTriangle, traverse } from "./solution.mjs";

const v = (x, y, z) => ({ x, y, z });
const ray = (origin, dir) => ({ origin, dir });

function lcg(seed) {
  let state = seed >>> 0;
  return () => (state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 4294967296;
}

const sub = (a, b) => v(a.x - b.x, a.y - b.y, a.z - b.z);
const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
const cross = (a, b) => v(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);

// Oracle primitive, independent of solution.mjs: meet the triangle's plane, then require the
// point to lie on the inner side of all three edges. Parallel means an angle, whatever the size.
function planeHit(r, tri, near, far) {
  const [a, b, c] = tri;
  const normal = cross(sub(b, a), sub(c, a));
  const facing = dot(normal, r.dir);
  if (facing * facing <= 1e-24 * dot(normal, normal) * dot(r.dir, r.dir)) return null;
  const t = dot(normal, sub(a, r.origin)) / facing;
  if (!(t > near && t < far)) return null;
  const p = v(r.origin.x + t * r.dir.x, r.origin.y + t * r.dir.y, r.origin.z + t * r.dir.z);
  const inner = (from, to) => dot(normal, cross(sub(to, from), sub(p, from))) >= 0;
  return inner(a, b) && inner(b, c) && inner(c, a) ? t : null;
}

// Oracle: the closest hit over every triangle, with no acceleration structure.
function closest(triangles, r, near = 0, far = Infinity) {
  let best = null;
  triangles.forEach((tri, index) => {
    const t = planeHit(r, tri, near, best ? best.t : far);
    if (t !== null) best = { t, index };
  });
  return best;
}

// A wall facing the z axis at depth z. It covers the square |x|,|y| < half.
const wall = (z, half = 1) => [v(-half, -half, z), v(3 * half, -half, z), v(-half, 3 * half, z)];
const close = (a, b) => Math.abs(a - b) < 1e-9;

test("[INV-1] separated walls: the nearest wall along the ray wins in both directions", () => {
  const root = build(Array.from({ length: 8 }, (_, i) => wall(i + 1)));
  const forward = traverse(root, ray(v(0, 0, -1), v(0, 0, 1)));
  assert.equal(forward.index, 0);
  assert.ok(close(forward.t, 2), `forward t = ${forward.t}`);
  const backward = traverse(root, ray(v(0.25, 0.25, 10), v(0, 0, -1)));
  assert.equal(backward.index, 7);
  assert.ok(close(backward.t, 2), `backward t = ${backward.t}`);
  assert.equal(traverse(root, ray(v(0, 0, -1), v(0, 0, -1))), null, "a ray pointing away misses");
  assert.equal(traverse(build([]), ray(v(0, 0, -1), v(0, 0, 1))), null, "an empty scene has no hit");
});

test("[INV-2] overlapping sibling boxes: a nearer triangle inside the later-entered box still wins", () => {
  // The ramp lies in the plane z = 9 + x. Its box begins at z = 0, yet this ray meets it at z = 9.
  const ramp = [v(-9, -5, 0), v(1, -5, 10), v(-2, 20, 7)];
  const items = entries([ramp, wall(5)]);
  const leaf = item => ({ box: item.box, items: [item] });
  const root = { box: bounds(items), left: leaf(items[0]), right: leaf(items[1]) };
  const r = ray(v(0, 0, -1), v(0, 0, 1));
  assert.ok(close(intersectTriangle(r, ramp), 10), "the ramp itself is hit at t = 10");
  const hit = traverse(root, r);
  assert.equal(hit.index, 1, `returned triangle ${hit.index} at t = ${hit.t}; the wall at t = 6 is closer`);
  assert.ok(close(hit.t, 6));
  const swapped = { box: root.box, left: root.right, right: root.left };
  assert.equal(traverse(swapped, r).index, 1, "the stored child order must not change the answer");
});

test("[INV-3] closest hit equals the brute-force answer for 400 rays through a 240-triangle soup", () => {
  const random = lcg(7);
  const point = size => v((random() - 0.5) * size, (random() - 0.5) * size, (random() - 0.5) * size);
  const soup = Array.from({ length: 240 }, () => {
    const c = point(20);
    return [0, 1, 2].map(() => {
      const o = point(5);
      return v(c.x + o.x, c.y + o.y, c.z + o.z);
    });
  });
  const root = build(soup);
  let hits = 0;
  for (let i = 0; i < 400; i++) {
    const origin = point(40), target = point(10);
    const r = ray(origin, v(target.x - origin.x, target.y - origin.y, target.z - origin.z));
    const want = closest(soup, r), got = traverse(root, r);
    if (!want) {
      assert.equal(got, null, `ray ${i} should miss`);
      continue;
    }
    hits++;
    assert.ok(got, `ray ${i} lost its hit`);
    assert.equal(got.index, want.index, `ray ${i}: got triangle ${got.index} at t = ${got.t}, closest is ${want.index} at t = ${want.t}`);
    assert.ok(close(got.t, want.t));
  }
  assert.ok(hits > 100, `only ${hits} rays hit the soup`);
});

test("[INV-4] a near hit tightens far: subtrees beyond the hit are never tested, and the tests that ran are counted", () => {
  const root = build(Array.from({ length: 64 }, (_, i) => wall(i + 1)));
  const stats = { boxTests: 0, triTests: 0 };
  const hit = traverse(root, ray(v(0, 0, -1), v(0, 0, 1)), 0, Infinity, stats);
  assert.equal(hit.index, 0);
  // A hit cannot be found without testing its triangle and the boxes above it. Zeros mean the work went uncounted.
  assert.ok(stats.triTests >= 1, `a hit was returned with ${stats.triTests} triangle tests counted`);
  assert.ok(stats.boxTests >= 3, `a hit in a 64-wall tree was returned with ${stats.boxTests} box tests counted`);
  assert.ok(stats.triTests <= 4, `${stats.triTests} triangle tests for a ray stopped by the first of 64 walls`);
  assert.ok(stats.boxTests <= 24, `${stats.boxTests} box tests for a ray stopped by the first of 64 walls`);
  // The same counters keep accumulating over a second query, this one stopped by the last wall.
  const before = { ...stats };
  const back = traverse(root, ray(v(0.25, 0.25, 100), v(0, 0, -1)), 0, Infinity, stats);
  assert.equal(back.index, 63);
  const triTests = stats.triTests - before.triTests, boxTests = stats.boxTests - before.boxTests;
  assert.ok(triTests >= 1 && triTests <= 4, `${triTests} triangle tests counted for a ray stopped by the last of 64 walls`);
  assert.ok(boxTests >= 3 && boxTests <= 24, `${boxTests} box tests counted for a ray stopped by the last of 64 walls`);
  // A ray that leaves the scene sideways still pays for the root box, and for nothing below 64 triangles.
  const missStats = { boxTests: 0, triTests: 0 };
  assert.equal(traverse(root, ray(v(50, 50, -1), v(0, 0, 1)), 0, Infinity, missStats), null);
  assert.ok(missStats.boxTests >= 1 && missStats.triTests < 64, `miss counted ${JSON.stringify(missStats)}`);
});

test("[INV-5] segment queries honour the open (near, far) interval used by shadow rays", () => {
  const root = build([wall(2), wall(4), wall(6)]);
  const r = ray(v(0, 0, 0), v(0, 0, 1));
  assert.equal(traverse(root, r, 0, 2), null, "a surface exactly at far does not occlude");
  assert.equal(traverse(root, r, 0, 1.5), null);
  assert.equal(traverse(root, r, 0, 2.0001).index, 0);
  assert.equal(traverse(root, r, 2, Infinity).index, 1, "a ray leaving the wall at t = 2 does not hit it again");
  assert.equal(traverse(root, r, 4.5, 5.5), null);
});

test("[INV-6] triangle size does not change the answer: legs from 1e-7 to 1e4 are hit at the hand-computed distance", () => {
  for (const leg of [1e-7, 1e-3, 1, 1e4]) {
    // Right triangle in the plane z = 1 with both legs of this length. A ray up the z axis from
    // (leg/4, leg/4, 0) meets that plane at t = 1, inside the triangle because leg/4 + leg/4 < leg.
    const tri = [v(0, 0, 1), v(leg, 0, 1), v(0, leg, 1)];
    const inside = ray(v(leg / 4, leg / 4, 0), v(0, 0, 1));
    const t = intersectTriangle(inside, tri);
    assert.ok(t !== null && close(t, 1), `legs of ${leg}: intersectTriangle returned ${t}, the plane is met at t = 1`);
    const hit = traverse(build([tri]), inside);
    assert.ok(hit && hit.index === 0 && close(hit.t, 1), `legs of ${leg}: traverse returned ${JSON.stringify(hit && hit.t)}`);
    // Same ray with twice the direction: half the parameter.
    const fast = intersectTriangle(ray(inside.origin, v(0, 0, 2)), tri);
    assert.ok(fast !== null && close(fast, 0.5), `legs of ${leg}: direction (0, 0, 2) gave t = ${fast}`);
    // Past the hypotenuse (x + y = 1.5 leg) is a miss, and so is a ray sliding along the plane itself.
    assert.equal(intersectTriangle(ray(v(0.75 * leg, 0.75 * leg, 0), v(0, 0, 1)), tri), null, `legs of ${leg}: outside point hit`);
    assert.equal(intersectTriangle(ray(v(-leg, leg / 4, 1), v(1, 0, 0)), tri), null, `legs of ${leg}: in-plane ray hit`);
  }
});
