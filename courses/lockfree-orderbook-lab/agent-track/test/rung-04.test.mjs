// Rung 4: cache-line padding and generation-tagged (ABA-safe) slot handles.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as reference from '../src/reference/rung-04-padded-handles.mjs';
import * as trap from '../src/traps/rung-04-padded-handles.mjs';

const CORE_COUNTERS = ['producerHead', 'consumerTail', 'fills', 'rejects'];

function checkPaddedLayout(impl) {
  const packed = impl.packedOffsets(CORE_COUNTERS);
  const padded = impl.paddedOffsets(CORE_COUNTERS);
  assert.equal(impl.sharesLine(packed), true, 'the packed layout puts counters on one line');
  assert.equal(impl.sharesLine(padded), false, 'the padded layout gives each counter its own line');
  for (const offset of Object.values(padded)) assert.equal(offset % impl.CACHE_LINE, 0);
}

function checkCountersWork(impl) {
  const counters = impl.createCounters(impl.paddedOffsets(CORE_COUNTERS));
  counters.add('fills', 3n);
  counters.add('rejects');
  assert.equal(counters.get('fills'), 3n);
  assert.equal(counters.get('rejects'), 1n);
  assert.equal(counters.get('producerHead'), 0n);
}

function checkStaleCancelIsRefused(impl) {
  const pool = impl.createSlotPool(1);
  const oldHandle = pool.place({ id: 'old', qty: 5 });
  assert.equal(pool.cancel(oldHandle), true);
  const newHandle = pool.place({ id: 'new', qty: 7 });
  assert.equal(impl.handleSlot(newHandle), impl.handleSlot(oldHandle), 'the slot was recycled');
  assert.equal(pool.cancel(oldHandle), false, 'a late duplicate cancel must not reach the new order');
  assert.deepEqual(pool.get(newHandle), { id: 'new', qty: 7 });
}

function checkDoubleCancel(impl) {
  const pool = impl.createSlotPool(4);
  const handle = pool.place({ id: 'x' });
  assert.equal(pool.cancel(handle), true);
  assert.equal(pool.cancel(handle), false);
  assert.equal(pool.get(handle), null);
}

function checkPoolBounds(impl) {
  const pool = impl.createSlotPool(2);
  pool.place({ id: 1 });
  pool.place({ id: 2 });
  assert.throws(() => pool.place({ id: 3 }), /full/);
  assert.equal(pool.cancel(999999), false);
}

const checks = {
  'padding gives each hot counter its own 64-byte line': checkPaddedLayout,
  'padded counters read and add through Atomics': checkCountersWork,
  'a stale handle cannot cancel the order that reused its slot': checkStaleCancelIsRefused,
  'a second cancel of the same handle is refused': checkDoubleCancel,
  'the pool is bounded and rejects unknown handles': checkPoolBounds,
};

for (const [name, check] of Object.entries(checks)) {
  test(`reference: ${name}`, () => check(reference));
}

test('trap: recycling a slot without a new generation is caught', () => {
  assert.throws(() => checkStaleCancelIsRefused(trap), assert.AssertionError);
});
