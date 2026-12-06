import test from "node:test";
import assert from "node:assert/strict";
import { SpscRing, createRing, ringBytes, HEAD, TAIL, DATA, FIELDS } from "./solution.mjs";

// Deterministic PRNG: the same records on every run.
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Ids repeat on purpose and no field can be computed from another: the same
// id arrives many times with a different side, price and quantity.
const ID_POOL = [7, 42, 1001, 2147483647];
function makeOrders(count, seed) {
  const rand = mulberry32(seed);
  const out = [];
  for (let k = 0; k < count; k++) {
    out.push({
      id: ID_POOL[Math.floor(rand() * ID_POOL.length)],
      side: rand() < 0.5 ? 0 : 1,
      price: 1 + Math.floor(rand() * 2000000),
      qty: 1 + Math.floor(rand() * 50000),
    });
  }
  return out;
}

const FIELD_INDEX = { id: 0, side: 1, price: 2, qty: 3 };
const FIELD_NAMES = Object.keys(FIELD_INDEX).sort();
const asRow = (r) => [r.id, r.side, r.price, r.qty];

// Two views over one SharedArrayBuffer: the producer view calls `probe` after
// every store it makes, and the probe acts as the consumer core at that instant.
function pair(capacity, probe) {
  const buffer = new SharedArrayBuffer(ringBytes(capacity));
  const consumer = new SpscRing(capacity, { buffer });
  const producer = new SpscRing(capacity, { buffer, probe: (label) => probe(label, consumer) });
  return { producer, consumer, raw: new Int32Array(buffer) };
}

test("[INV-1] sequential FIFO: 64 records with repeated ids and unrelated fields cross a capacity-8 ring intact over 8 full laps", () => {
  const orders = makeOrders(64, 0xf1f0);
  const sameId = orders.filter((o) => o.id === orders[0].id);
  assert.ok(sameId.length > 4 && new Set(sameId.map((o) => o.price)).size > 4, "fixture must reuse an id with different payloads");
  const ring = createRing(8);
  let next = 0;
  let expected = 0;
  for (let lap = 0; lap < 8; lap++) {
    for (let k = 0; k < 8; k++) assert.equal(ring.tryPush(orders[next++]), true);
    assert.equal(ring.size(), 8);
    for (let k = 0; k < 8; k++) assert.deepEqual(ring.tryPop(), orders[expected++]);
    assert.equal(ring.tryPop(), null);
    assert.equal(ring.size(), 0);
  }
  const tail = makeOrders(3, 0xd7a1);
  for (const o of tail) ring.tryPush(o);
  const drained = [];
  assert.equal(ring.drain((r) => drained.push(r), 2), 2);
  assert.deepEqual(drained, tail.slice(0, 2));
});

test("[INV-2] at every producer store the shared memory is in a state the consumer can trust: slot contents, head cursor and consumer view are checked store by store", () => {
  const capacity = 4;
  const orders = makeOrders(18, 0x51de);
  let now = null; // what the observer expects during the push in progress
  const { producer, consumer, raw } = pair(capacity, (label, view) => {
    now.labels.push(label);
    const slot = [0, 1, 2, 3].map((f) => raw[now.base + f]);
    const head = Atomics.load(raw, HEAD);
    if (label === "publish") {
      assert.deepEqual(now.labels.slice(0, -1).sort(), FIELD_NAMES, "head was stored before all four field stores had been made");
      assert.deepEqual(slot, now.want, "the slot must hold the whole new record when head moves");
      assert.equal(head, (now.headBefore + 1) | 0, "publish must advance head by exactly one ticket");
      assert.equal(view.size(), now.sizeBefore + 1);
      assert.deepEqual(view.peek(), now.oldest ?? now.record);
      return;
    }
    assert.ok(label in FIELD_INDEX, `unexpected store label "${label}"`);
    assert.equal(head, now.headBefore, `head had already moved at the "${label}" store, before the record was complete`);
    const expected = now.before.slice();
    for (const done of now.labels) expected[FIELD_INDEX[done]] = now.want[FIELD_INDEX[done]];
    assert.deepEqual(slot, expected, `slot contents right after the "${label}" store`);
    assert.equal(view.size(), now.sizeBefore, "an unpublished slot must not count as readable");
    assert.deepEqual(view.peek(), now.oldest, "the consumer must not be offered a record that is still being written");
  });
  const unread = [];
  let stores = 0;
  orders.forEach((record, k) => {
    const headBefore = Atomics.load(raw, HEAD);
    const base = DATA + (headBefore & (capacity - 1)) * FIELDS;
    now = {
      record,
      want: asRow(record),
      headBefore,
      base,
      before: [0, 1, 2, 3].map((f) => raw[base + f]),
      sizeBefore: unread.length,
      oldest: unread.length > 0 ? unread[0] : null,
      labels: [],
    };
    assert.equal(producer.tryPush(record), true);
    assert.deepEqual(now.labels.slice().sort(), [...FIELD_NAMES, "publish"].sort(), "one probe call per store: four fields and one cursor");
    assert.equal(now.labels[now.labels.length - 1], "publish", "the head store must be the last store of a push");
    stores += now.labels.length;
    unread.push(record);
    // Leave a backlog of 0, 1 or 2 unread records so the oldest slot differs from the one being written.
    while (unread.length > k % 3) assert.deepEqual(consumer.tryPop(), unread.shift());
  });
  assert.equal(stores, orders.length * 5);
  assert.ok(orders.length > 3 * capacity, "every slot must be rewritten over stale data from an earlier lap");
});

test("[INV-3] an eager consumer popping at every interleaving point receives each record exactly once, in order, with every field intact", () => {
  const received = [];
  const labels = [];
  const { producer, consumer } = pair(4, (label, view) => {
    labels.push(label);
    for (let r = view.tryPop(); r !== null; r = view.tryPop()) received.push(r);
  });
  const sent = makeOrders(40, 0xea9e2);
  for (const o of sent) assert.equal(producer.tryPush(o), true);
  for (let r = consumer.tryPop(); r !== null; r = consumer.tryPop()) received.push(r);
  assert.equal(received.length, sent.length, "no ghost or missing records");
  assert.deepEqual(received, sent, "no all-zero record, no record from the previous lap, no field carried over from another order");
  assert.equal(labels.length, sent.length * 5, "the probe must fire after each of the 5 stores in a push");
  assert.equal(labels.filter((l) => l === "publish").length, sent.length);
});

test("[INV-4] a ring holding capacity unread records refuses the next push and overwrites nothing", () => {
  const orders = makeOrders(7, 0xf011);
  const ring = createRing(4);
  for (let n = 0; n < 4; n++) assert.equal(ring.tryPush(orders[n]), true);
  assert.equal(ring.tryPush(orders[5]), false);
  assert.equal(ring.size(), 4);
  assert.deepEqual(ring.tryPop(), orders[0]);
  assert.equal(ring.tryPush(orders[4]), true);
  assert.equal(ring.tryPush(orders[6]), false);
  for (let n = 1; n <= 4; n++) assert.deepEqual(ring.tryPop(), orders[n]);
  assert.equal(ring.tryPop(), null);
});

test("[INV-5] tickets keep FIFO order and full/empty detection across the 32-bit cursor wrap", () => {
  const capacity = 4;
  const orders = makeOrders(5, 0x3a9);
  const buffer = new SharedArrayBuffer(ringBytes(capacity));
  const i32 = new Int32Array(buffer);
  Atomics.store(i32, HEAD, -2);
  Atomics.store(i32, TAIL, -2);
  const ring = new SpscRing(capacity, { buffer });
  for (let n = 0; n < 4; n++) assert.equal(ring.tryPush(orders[n]), true);
  assert.equal(ring.tryPush(orders[4]), false);
  assert.equal(ring.size(), 4);
  for (let n = 0; n < 4; n++) assert.deepEqual(ring.tryPop(), orders[n]);
  assert.equal(ring.size(), 0);
  assert.equal(Atomics.load(i32, HEAD), 2);
});

test("[INV-6] head and tail cursors sit 64 bytes apart and capacity must be a power of two", () => {
  assert.equal((TAIL - HEAD) * Int32Array.BYTES_PER_ELEMENT, 64);
  assert.throws(() => createRing(6), /power of two/);
  assert.throws(() => createRing(1), /capacity/);
  assert.throws(() => new SpscRing(8, { buffer: new SharedArrayBuffer(16) }), /too small/);
});
