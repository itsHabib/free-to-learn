import test from 'node:test';
import assert from 'node:assert/strict';
import { implementation } from './implementation.mjs';
const { fits, parseFrame, triage } = await implementation('frame');

test('only whole intervals contained in the view fit', () => {
  for (const n of [-1, NaN, Infinity, 0.5, '1', 2 ** 53]) {
    assert.equal(fits(8, 2, n), false);
    assert.equal(fits(8, n, 2), false);
    assert.equal(fits(n, 0, 0), false);
  }
  assert.equal(fits(Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER, 1), false);
  assert.equal(fits(8, 8, 0), true);
  assert.equal(fits(8, 9, 0), false);
});

test('triage preserves record order and the first reason', () => {
  const cases = [
    [[0], 'short header'], [[1, 0], 'short payload'], [[0, 0, 1], 'trailing bytes'],
    [[0, 1], 'over capacity'], [[0, 0], 'accepted'], [[1, 0, 9], 'accepted'],
  ];
  const records = cases.map(([bytes], id) => ({ id, bytes: Uint8Array.from(bytes) }));
  const expected = cases.map(([, reason], id) => ({ id, reason }));
  assert.deepEqual(triage(records), expected);
  assert.deepEqual(triage(records), expected);
});

test('a subview owns exactly the payload it accepted', () => {
  const backing = Buffer.from([88, 2, 0, 5, 6, 77]);
  assert.equal(parseFrame(backing.subarray(1, 4)).reason, 'short payload');
  const parsed = parseFrame(backing.subarray(1, 5));
  backing.fill(0);
  assert.deepEqual([...parsed.payload], [5, 6]);
  const max = new Uint8Array(66);
  max[0] = 64;
  assert.equal(parseFrame(max).reason, 'accepted');
  assert.equal(parseFrame(new Uint8Array(new SharedArrayBuffer(2))).reason, 'private bytes required');
});
