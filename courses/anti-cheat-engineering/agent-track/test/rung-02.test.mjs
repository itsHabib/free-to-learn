import test from 'node:test';
import assert from 'node:assert/strict';
import { implementation } from './implementation.mjs';
const { rewind, hitscan } = await implementation('02');
const sample = (ms, x, life = 1) => ({ ms, x, y: 2, life });
const history = [sample(0, -50), sample(800, 0), sample(900, 10), sample(1000, 30, 2)];
const ray = x => [{ x, y: 0 }, { x, y: 4 }];

test('rewind has closed endpoints, same-life interpolation and a 200 ms ceiling', () => {
  for (const [age, x] of [[-1, 30], [0, 30], [100, 10], [150, 5], [200, 0], [9999, 0]]) {
    assert.deepEqual(rewind(history, 1000, age), { x, y: 2 });
  }
});

test('a respawn preserves both observed endpoints and leaves the gap unknown', () => {
  assert.equal(rewind(history, 1000, 50), null);
  assert.equal(hitscan(history, 1000, 50, ...ray(20), 1), false);
  assert.equal(hitscan(history, 1000, 0, ...ray(30), 1), true);
  assert.equal(hitscan(history, 1000, 100, ...ray(10), 1), true);
});

test('finite shot segment, grazing hit and absent history', () => {
  assert.equal(hitscan(history, 1000, 150, ...ray(6), 1), true);
  assert.equal(hitscan(history, 1000, 150, ...ray(6.01), 1), false);
  assert.equal(hitscan(history, 1000, 150, {x: 5, y: 8}, {x: 5, y: 7}, 1), false);
  assert.equal(rewind(history.slice(-1), 1000, 100), null);
  assert.throws(() => rewind(history.slice().reverse(), 1000, 0), RangeError);
});
