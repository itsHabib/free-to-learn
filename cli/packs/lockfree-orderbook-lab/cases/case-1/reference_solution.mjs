// Single-producer single-consumer order ring over SharedArrayBuffer.
// One thread only pushes (the gateway), one thread only pops (the matcher),
// so no lock is taken on either side.
//
// Layout (Int32 indexes):
//   [0]       head: tickets published by the producer
//   [16]      tail: tickets released by the consumer (64 bytes after head)
//   [32...]   records, FIELDS Int32 values each (id, side, price, qty)
// Head and tail count forever and wrap at 2^32. Slot = ticket & mask.
//
// Publication rule: the producer writes every payload field, THEN stores
// head. The head store is the hand-off; the consumer trusts any slot in
// [tail, head). The consumer copies the payload out, THEN stores tail.

export const HEAD = 0;
export const TAIL = 16;
export const DATA = 32;
export const FIELDS = 4;
const noop = () => {};

export function ringBytes(capacity) {
  return (DATA + capacity * FIELDS) * Int32Array.BYTES_PER_ELEMENT;
}

function checkCapacity(capacity) {
  if (!Number.isInteger(capacity) || capacity < 2) throw new Error("capacity must be an integer >= 2");
  if ((capacity & (capacity - 1)) !== 0) throw new Error("capacity must be a power of two");
}

export class SpscRing {
  constructor(capacity, { buffer, probe } = {}) {
    checkCapacity(capacity);
    this.capacity = capacity;
    this.mask = capacity - 1;
    this.buffer = buffer ?? new SharedArrayBuffer(ringBytes(capacity));
    if (this.buffer.byteLength < ringBytes(capacity)) throw new Error("buffer too small");
    this.i32 = new Int32Array(this.buffer);
    // probe(step) runs after every producer store. A test passes a probe that
    // acts as the consumer core, so every interleaving point is exercised.
    this.probe = probe ?? noop;
  }

  used(head, tail) {
    return (head - tail) >>> 0;
  }

  isFull(head, tail) {
    return this.used(head, tail) >= this.capacity;
  }

  // Producer side. Returns false (back-pressure) when the ring is full.
  tryPush(record) {
    const head = Atomics.load(this.i32, HEAD);
    const tail = Atomics.load(this.i32, TAIL);
    if (this.isFull(head, tail)) return false;
    this.writePayload(head, record);
    Atomics.store(this.i32, HEAD, (head + 1) | 0);
    this.probe("publish");
    return true;
  }

  writePayload(ticket, record) {
    const base = DATA + (ticket & this.mask) * FIELDS;
    this.i32[base] = record.id;
    this.probe("id");
    this.i32[base + 1] = record.side;
    this.probe("side");
    this.i32[base + 2] = record.price;
    this.probe("price");
    this.i32[base + 3] = record.qty;
    this.probe("qty");
  }

  readPayload(ticket) {
    const base = DATA + (ticket & this.mask) * FIELDS;
    return { id: this.i32[base], side: this.i32[base + 1], price: this.i32[base + 2], qty: this.i32[base + 3] };
  }

  // Consumer side: look at the oldest published record without releasing it.
  peek() {
    const head = Atomics.load(this.i32, HEAD);
    const tail = Atomics.load(this.i32, TAIL);
    if (head === tail) return null;
    return this.readPayload(tail);
  }

  // Consumer side: copy the oldest published record out, then release its slot.
  tryPop() {
    const head = Atomics.load(this.i32, HEAD);
    const tail = Atomics.load(this.i32, TAIL);
    if (head === tail) return null;
    const record = this.readPayload(tail);
    Atomics.store(this.i32, TAIL, (tail + 1) | 0);
    return record;
  }

  // Consumer side: hand up to `limit` records to `handler`, oldest first.
  drain(handler, limit = this.capacity) {
    let taken = 0;
    while (taken < limit) {
      const record = this.tryPop();
      if (record === null) break;
      handler(record);
      taken += 1;
    }
    return taken;
  }

  size() {
    return this.used(Atomics.load(this.i32, HEAD), Atomics.load(this.i32, TAIL));
  }
}

export function createRing(capacity, options) {
  return new SpscRing(capacity, options);
}
