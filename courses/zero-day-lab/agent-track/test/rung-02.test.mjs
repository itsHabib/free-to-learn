import test from 'node:test';
import assert from 'node:assert/strict';
import { implementation } from './implementation.mjs';
const { openFrame } = await implementation('tripwire');

test('shadow bounds apply before a write and a refusal leaves all bytes unchanged', () => {
  const frame = openFrame(4);
  assert.equal(frame.write(2, Uint8Array.of(7, 9)), true);
  const before = frame.snapshot();
  for (const offset of [-1, 2.5, 4]) assert.equal(frame.write(offset, Uint8Array.of(1)), false);
  assert.equal(frame.write(4, new Uint8Array()), true);
  assert.deepEqual(before, frame.snapshot());
  assert.equal(frame.inspect(before), 'seal intact');
  assert.deepEqual([...before.slice(0, 4)], [0, 0, 7, 9]);
});

test('inspection gives one verdict for every changed seal position', () => {
  const frame = openFrame(0);
  const original = frame.snapshot();
  assert.equal(original.length, 17);
  for (let i = 0; i < 16; i++) {
    const observation = original.slice();
    observation[i] ^= 1;
    assert.equal(frame.inspect(observation), 'seal changed');
  }
  assert.equal(frame.inspect(original.subarray(1)), 'invalid image');
  assert.equal(frame.inspect(frame.snapshot()), 'seal intact');
  assert.throws(() => openFrame(65), RangeError);
});
