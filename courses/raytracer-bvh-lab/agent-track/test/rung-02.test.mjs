import assert from 'node:assert/strict';
import { vec, ray } from '../../raytracer-core.js';
import { compare } from './compare.mjs';

const box = { min: vec(-1, -1, -1), max: vec(1, 1, 1) };
function ordinary({ slab }) {
  assert.deepEqual(slab(ray(vec(3, 0, 0), vec(-1, 0, 0)), box), { near: 2, far: 4 });
  assert.equal(slab(ray(vec(3, 2, 0), vec(-1, 0, 0)), box), null);
  assert.deepEqual(slab(ray(vec(), vec(0, 1, 0)), box, 0.2, 0.7), { near: 0.2, far: 0.7 });
  assert.equal(slab(ray(vec(3, 0, 0), vec(-1, 0, 0)), box, 0, 1), null);
}
function boundary({ slab }) {
  for (const face of [-1, 1]) {
    for (const zero of [0, -0]) {
      assert.deepEqual(slab(ray(vec(face, 1, -3), vec(zero, zero, 1)), box),
        { near: 2, far: 4 }, 'parallel ray on a closed edge');
    }
  }
  assert.deepEqual(slab(ray(vec(-1, 0, -3), vec(Number.MIN_VALUE, 0, 1)), box),
    { near: 2, far: 4 }, 'tiny nonzero component remains on the face during this interval');
  assert.equal(slab(ray(vec(), vec(0, 1, 0)), box, 2, 1), null);
}
await compare('02', ordinary, boundary, /parallel ray on a closed edge/);
