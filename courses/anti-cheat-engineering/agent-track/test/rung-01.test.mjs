import test from 'node:test';
import assert from 'node:assert/strict';
import { implementation } from './implementation.mjs';
const { spawn, move } = await implementation('01');
const east = (seq, clientDt) => ({ seq, dx: 1, dy: 0, clientDt });

test('one tenth of a server second buys one metre, shared by arrivals', () => {
  const start = spawn(1000);
  const one = move(start, east(1, 75), 1100);
  const two = move(one, east(2, 75), 1100);
  assert.equal(one.x, 0.75);
  assert.equal(two.x, 1);
  assert.equal(two.creditMs, 0);
  assert.equal(start.x, 0);
});

test('diagonal travel, idle cap and later credit', () => {
  let state = move(spawn(), { ...east(1, 2000), dx: 0.6, dy: 0.8 }, 5000);
  assert.deepEqual([state.x, state.y], [1.2, 1.6]);
  state = move(state, east(2, 1000), 5025);
  assert.equal(state.x, 1.45);
});

test('stale and invalid requests preserve the authoritative state', () => {
  const state = move(spawn(), east(1, 0), 10);
  for (const request of [east(1, 50), east(2, -9), { ...east(2, 10), dx: NaN }, { ...east(2, 10), dy: 1 }]) {
    assert.deepEqual(move(state, request, 100), state);
  }
  assert.throws(() => move(state, east(2, 20), 9), RangeError);
});

test('splitting 128 ms among 128 arrivals buys the same distance', () => {
  let state = spawn();
  for (let seq = 1; seq <= 128; seq++) state = move(state, east(seq, 100), seq);
  assert.ok(Math.abs(state.x - 1.28) < 1e-12);
});
