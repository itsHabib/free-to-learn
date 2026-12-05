import test from 'node:test';
import assert from 'node:assert/strict';
import { implementation } from './implementation.mjs';
const { receive } = await implementation('snapshot');

test('publication A remains valid after the producer reuses its region for B', () => {
  const shelf = new Uint8Array(new SharedArrayBuffer(12));
  const slot = shelf.subarray(4, 8);
  slot.set([2, 0, 8, 9]);
  const first = receive(slot);
  slot.set([2, 0, 3, 4]);
  const second = receive(slot);
  assert.deepEqual([...first.payload], [8, 9]);
  assert.deepEqual([...second.payload], [3, 4]);
  first.payload.fill(0);
  assert.deepEqual([...slot], [2, 0, 3, 4]);
});

test('packet boundaries apply to the published view', () => {
  const slab = Buffer.from([1, 0, 3, 99]);
  assert.equal(receive(slab.subarray(0, 2)).reason, 'short payload');
  assert.equal(receive(slab.subarray(0, 3)).reason, 'accepted');
  assert.equal(receive(slab).reason, 'trailing bytes');
  assert.equal(receive(new Uint8Array(67)).reason, 'over capacity');
  assert.equal(receive(null).reason, 'bytes required');
});
