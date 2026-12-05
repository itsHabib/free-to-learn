import assert from 'node:assert/strict';
import { vec, ray, mulberry32 } from '../../raytracer-core.js';
import { intersectBrute, triangleBox, unionBox } from '../../bvh.js';
import { intersectTriangle } from '../src/reference/rung-01.mjs';
import { slab } from '../src/reference/rung-02.mjs';
import { build } from '../src/reference/rung-03.mjs';
import { compare, close } from './compare.mjs';

function triangleAt(x, y, z) {
  return { a: vec(x - 1, y - 1, z), b: vec(x + 1, y - 1, z), c: vec(x, y + 1, z) };
}
function ordinary({ traverse }) {
  const random = mulberry32(607);
  const triangles = Array.from({ length: 36 }, () => triangleAt(random() * 6 - 3, random() * 6 - 3, 1 + random() * 8));
  const tree = build(triangles);
  let hits = 0;
  for (let i = 0; i < 350; i++) {
    const origin = vec(random() * 6 - 3, random() * 6 - 3, i % 2 ? 0 : 10);
    const line = ray(origin, vec(0.03, -0.04, i % 2 ? 1 : -1));
    const far = 1 + random() * 10;
    const brute = intersectBrute(triangles, line, 0, far);
    const hit = traverse(tree, line, 0, far);
    assert.equal(hit?.index, brute?.index);
    if (hit) { close(hit.t, brute.t); hits++; }
  }
  assert.ok(hits > 50 && hits < 300, 'fixture contains hits and misses');
  assert.equal(traverse(null, ray(vec(), vec(0, 0, 1))), null);
}
function boundary({ traverse }) {
  function leaf(z, index) {
    const tri = triangleAt(0, 0, z);
    return { box: triangleBox(tri), items: [{ tri, index }] };
  }
  const a = leaf(6, 0), b = leaf(2, 1);
  for (const [left, right] of [[a, b], [b, a]]) {
    const root = { box: unionBox(left.box, right.box), left, right };
    const stats = { triTests: 0, boxTests: 0 };
    const calls = { triTests: 0, boxTests: 0 };
    const geometry = {
      slab(...args) { calls.boxTests++; return slab(...args); },
      intersectTriangle(...args) { calls.triTests++; return intersectTriangle(...args); }
    };
    const hit = traverse(root, ray(vec(), vec(0, 0, 1)), 0, Infinity, stats, geometry);
    assert.deepEqual(stats, calls, 'counters match independently observed calls');
    assert.equal(hit.index, 1);
    assert.equal(stats.triTests, 1, 'skip the far triangle after the near hit');
    assert.ok(stats.boxTests >= 2, 'count the child box tests');
  }
}
await compare('04', ordinary, boundary, /skip the far triangle/);
