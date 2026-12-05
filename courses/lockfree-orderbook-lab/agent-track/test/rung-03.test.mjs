// Rung 3: SPSC ring over SharedArrayBuffer. Publication order, full check,
// ticket wraparound and a real two-thread handoff.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Worker } from 'node:worker_threads';
import * as reference from '../src/reference/rung-03-spsc-ring.mjs';
import * as trap from '../src/traps/rung-03-spsc-ring.mjs';

const order = (n) => ({ id: n, side: n % 2, price: 1000 + n, qty: n * 3 + 1 });

// After every producer store, a consumer view of the same memory looks at the
// ring. Whatever it can see must already be the complete record.
function checkNoTornReads(impl) {
  const capacity = 4;
  const buffer = new SharedArrayBuffer(impl.ringBytes(capacity));
  const consumer = new impl.SpscRing(capacity, { buffer });
  let expected = null;
  const probe = () => {
    const seen = consumer.peek();
    if (seen) assert.deepEqual(seen, expected, 'consumer saw a record before its fields were written');
  };
  const producer = new impl.SpscRing(capacity, { buffer, probe });
  for (let n = 1; n <= 10; n++) {
    expected = order(n);
    assert.equal(producer.tryPush(expected), true);
    assert.deepEqual(consumer.tryPop(), expected);
  }
}

function checkFullBuffer(impl) {
  const ring = impl.createRing(4);
  for (let n = 0; n < 4; n++) assert.equal(ring.tryPush(order(n)), true);
  assert.equal(ring.tryPush(order(99)), false, 'a ring holding capacity records must refuse another push');
  assert.equal(ring.size(), 4);
  for (let n = 0; n < 4; n++) assert.deepEqual(ring.tryPop(), order(n));
  assert.equal(ring.tryPop(), null);
}

function checkTicketWraparound(impl) {
  const capacity = 4;
  const buffer = new SharedArrayBuffer(impl.ringBytes(capacity));
  const i32 = new Int32Array(buffer);
  Atomics.store(i32, impl.HEAD, -2);
  Atomics.store(i32, impl.TAIL, -2);
  const ring = new impl.SpscRing(capacity, { buffer });
  for (let n = 0; n < 4; n++) assert.equal(ring.tryPush(order(n)), true);
  assert.equal(ring.tryPush(order(9)), false);
  for (let n = 0; n < 4; n++) assert.deepEqual(ring.tryPop(), order(n));
  assert.equal(ring.size(), 0);
}

function checkLayout(impl) {
  assert.equal((impl.TAIL - impl.HEAD) * 4, 64, 'head and tail sit on separate 64-byte lines');
  assert.throws(() => impl.createRing(6), /power of two/);
}

const checks = {
  'consumer never sees a published record with stale fields': checkNoTornReads,
  'a full ring refuses the next push': checkFullBuffer,
  'tickets keep working across the 32-bit wrap': checkTicketWraparound,
  'head and tail are 64 bytes apart; capacity is a power of two': checkLayout,
};

for (const [name, check] of Object.entries(checks)) {
  test(`reference: ${name}`, () => check(reference));
}

test('reference: 4,096 records cross to a worker thread in order', async () => {
  const capacity = 64;
  const count = 4096;
  const ring = reference.createRing(capacity);
  const modulePath = new URL('../src/reference/rung-03-spsc-ring.mjs', import.meta.url).href;
  const workerUrl = new URL('../src/reference/rung-03-consumer-worker.mjs', import.meta.url);
  const worker = new Worker(workerUrl, { workerData: { modulePath, capacity, buffer: ring.buffer, count } });
  const done = new Promise((resolve, reject) => {
    worker.once('message', resolve);
    worker.once('error', reject);
  });
  let sent = 0;
  const deadline = Date.now() + 10000;
  while (sent < count && Date.now() < deadline) {
    if (ring.tryPush(order(sent))) sent += 1;
  }
  assert.equal(sent, count, 'producer timed out');
  const result = await done;
  await worker.terminate();
  assert.deepEqual(result, { received: count, bad: null });
});

test('trap: publishing the index before the payload is caught', () => {
  assert.throws(() => checkNoTornReads(trap), assert.AssertionError);
});

test('trap: the full-buffer off-by-one is caught', () => {
  assert.throws(() => checkFullBuffer(trap), assert.AssertionError);
});
