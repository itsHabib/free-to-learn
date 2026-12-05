// Rung 3 TRAP: the bugs an unguided coding agent often writes. Do not copy.
// A single-producer single-consumer ring over SharedArrayBuffer.
// One thread only pushes, one thread only pops, so no lock is needed.
//
// Layout (Int32 indexes):
//   [0]       head: tickets published by the producer
//   [16]      tail: tickets released by the consumer (64 bytes after head)
//   [32...]   records, FIELDS Int32 values each
// Head and tail count forever and wrap at 2^32. Slot = ticket & mask.
//
// Publication rule: the producer writes every payload field, THEN stores head.
// The consumer loads head, THEN reads the payload, THEN stores tail.

export const HEAD = 0;
export const TAIL = 16;
export const DATA = 32;
export const FIELDS = 4;
const noop = () => {};

export function ringBytes(capacity) {
  return (DATA + capacity * FIELDS) * Int32Array.BYTES_PER_ELEMENT;
}

function checkCapacity(capacity) {
  if (!Number.isInteger(capacity) || capacity < 2) throw new Error('capacity must be an integer >= 2');
  if ((capacity & (capacity - 1)) !== 0) throw new Error('capacity must be a power of two');
}

export class SpscRing {
  constructor(capacity, { buffer, probe } = {}) {
    checkCapacity(capacity);
    this.capacity = capacity;
    this.mask = capacity - 1;
    this.buffer = buffer ?? new SharedArrayBuffer(ringBytes(capacity));
    if (this.buffer.byteLength < ringBytes(capacity)) throw new Error('buffer too small');
    this.i32 = new Int32Array(this.buffer);
    // probe(step) runs after every store so a test can look from the consumer side.
    this.probe = probe ?? noop;
  }

  used(head, tail) {
    return (head - tail) >>> 0;
  }

  isFull(head, tail) {
    // BUG: off by one. With capacity unread records this still says "room",
    // so the next push overwrites the oldest unread slot.
    return this.used(head, tail) > this.capacity;
  }

  tryPush(record) {
    const head = Atomics.load(this.i32, HEAD);
    const tail = Atomics.load(this.i32, TAIL);
    if (this.isFull(head, tail)) return false;
    // BUG: publish first "so the consumer can start sooner". Until the
    // payload stores land, the consumer can read stale or half-written fields.
    Atomics.store(this.i32, HEAD, (head + 1) | 0);
    this.probe('publish');
    this.writePayload(head, record);
    return true;
  }

  writePayload(head, record) {
    const base = DATA + (head & this.mask) * FIELDS;
    this.i32[base] = record.id;
    this.probe('id');
    this.i32[base + 1] = record.side;
    this.probe('side');
    this.i32[base + 2] = record.price;
    this.probe('price');
    this.i32[base + 3] = record.qty;
    this.probe('qty');
  }

  readPayload(tail) {
    const base = DATA + (tail & this.mask) * FIELDS;
    return { id: this.i32[base], side: this.i32[base + 1], price: this.i32[base + 2], qty: this.i32[base + 3] };
  }

  peek() {
    const head = Atomics.load(this.i32, HEAD);
    const tail = Atomics.load(this.i32, TAIL);
    if (head === tail) return null;
    return this.readPayload(tail);
  }

  tryPop() {
    const head = Atomics.load(this.i32, HEAD);
    const tail = Atomics.load(this.i32, TAIL);
    if (head === tail) return null;
    const record = this.readPayload(tail);
    Atomics.store(this.i32, TAIL, (tail + 1) | 0);
    return record;
  }

  size() {
    return this.used(Atomics.load(this.i32, HEAD), Atomics.load(this.i32, TAIL));
  }
}

export function createRing(capacity, options) {
  return new SpscRing(capacity, options);
}
