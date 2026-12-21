import assert from 'node:assert/strict';
import { select } from './example.mjs';

const samples = [
  { time: 3, height: 7 },
  { time: 5, height: 10 },
  { time: 6, height: 10 },
  { time: 7, height: 8 },
];
const still = select(samples, 3, 'ArrowLeft');
assert.equal(still.index, 2);
assert.equal(still.cursor, 0.75);
assert.equal(still.change, 0);
assert.deepEqual(still, select(samples, 2));
assert.deepEqual(select(samples, 0, 'ArrowLeft'), select(samples, 0));
assert.equal(select(samples, 0).change, null);
assert.equal(select(samples, 0, 'ArrowRight').change, 3);
assert.deepEqual(select(samples, 3, 'ArrowRight'), select(samples, 3));
assert.equal(select(samples, 3).change, -2);
console.log('Seeking and stepping select the same pose, cursor and previous observation.');
