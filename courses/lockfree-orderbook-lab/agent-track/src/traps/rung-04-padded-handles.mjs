// Rung 4 TRAP: the bug an unguided coding agent often writes. Do not copy.
// Cache-line padding and generation-tagged slot handles.
//
// Padding: counters written by different cores each get their own 64-byte
// line, so one core's write never steals the line the other core is using.
//
// Handles: a handle names a slot AND the generation of that slot. Freeing a
// slot bumps its generation, so an old handle can never reach the order that
// later reuses the slot (the ABA problem).

export const CACHE_LINE = 64;
export const COUNTER_BYTES = 8;
const SLOT_BITS = 65536;

export function packedOffsets(names) {
  return Object.fromEntries(names.map((name, i) => [name, i * COUNTER_BYTES]));
}

export function paddedOffsets(names, line = CACHE_LINE) {
  return Object.fromEntries(names.map((name, i) => [name, i * line]));
}

export function lineOf(offset, line = CACHE_LINE) {
  return Math.floor(offset / line);
}

export function sharesLine(offsets, line = CACHE_LINE) {
  const seen = new Set();
  for (const offset of Object.values(offsets)) {
    const id = lineOf(offset, line);
    if (seen.has(id)) return true;
    seen.add(id);
  }
  return false;
}

// Shared counters laid out with the given offsets. BigInt64 lanes need
// 8-byte alignment, which both layouts satisfy.
export function createCounters(offsets) {
  const bytes = Math.max(...Object.values(offsets)) + CACHE_LINE;
  const view = new BigInt64Array(new SharedArrayBuffer(bytes));
  const lane = (name) => offsets[name] / COUNTER_BYTES;
  return {
    view,
    add: (name, amount = 1n) => Atomics.add(view, lane(name), amount),
    get: (name) => Atomics.load(view, lane(name)),
  };
}

export function handleSlot(handle) {
  return handle % SLOT_BITS;
}

export function handleGeneration(handle) {
  return Math.floor(handle / SLOT_BITS);
}

export class SlotPool {
  constructor(capacity) {
    if (!Number.isInteger(capacity) || capacity <= 0 || capacity > SLOT_BITS) throw new Error('bad capacity');
    this.capacity = capacity;
    this.generation = new Uint32Array(capacity);
    this.live = new Uint8Array(capacity);
    this.orders = new Array(capacity).fill(null);
    this.freeList = [];
    for (let i = capacity - 1; i >= 0; i--) this.freeList.push(i);
  }

  place(order) {
    if (this.freeList.length === 0) throw new Error('pool full');
    const slot = this.freeList.pop();
    this.live[slot] = 1;
    this.orders[slot] = { ...order };
    return this.generation[slot] * SLOT_BITS + slot;
  }

  resolve(handle) {
    const slot = handleSlot(handle);
    if (slot >= this.capacity || !this.live[slot]) return -1;
    if (this.generation[slot] !== handleGeneration(handle)) return -1;
    return slot;
  }

  get(handle) {
    const slot = this.resolve(handle);
    return slot === -1 ? null : this.orders[slot];
  }

  cancel(handle) {
    const slot = this.resolve(handle);
    if (slot === -1) return false;
    this.release(slot);
    return true;
  }

  release(slot) {
    this.live[slot] = 0;
    this.orders[slot] = null;
    // BUG: the slot is recycled under the same generation. A late duplicate
    // cancel(oldHandle) now matches whichever new order reuses this slot.
    this.freeList.push(slot);
  }
}

export function createSlotPool(capacity) {
  return new SlotPool(capacity);
}
