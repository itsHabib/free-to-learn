// Rung 2 TRAP: the bug an unguided coding agent often writes. Do not copy.
// A fixed arena of order slots linked into per-price queues.
// Each slot stores its neighbours' slot numbers, so cancel unlinks in one step.
// Priority rule: a size reduction keeps the order's place in line.
// A size increase or a price change sends the order to the back of its level.

const NONE = -1;
const SIDE_CODE = { buy: 0, sell: 1 };

export class ArenaBook {
  constructor(capacity) {
    if (!Number.isInteger(capacity) || capacity <= 0) throw new Error('capacity must be a positive integer');
    this.capacity = capacity;
    this.ids = new Array(capacity).fill(null);
    this.side = new Int8Array(capacity);
    this.price = new Int32Array(capacity);
    this.qty = new Int32Array(capacity);
    this.prev = new Int32Array(capacity).fill(NONE);
    this.next = new Int32Array(capacity).fill(NONE);
    this.freeList = new Int32Array(capacity);
    for (let i = 0; i < capacity; i++) this.freeList[i] = capacity - 1 - i;
    this.freeTop = capacity;
    this.slotOf = new Map();
    this.levels = new Map();
  }

  get freeCount() {
    return this.freeTop;
  }

  levelKey(slot) {
    return `${this.side[slot]}:${this.price[slot]}`;
  }

  level(slot) {
    const key = this.levelKey(slot);
    let level = this.levels.get(key);
    if (!level) {
      level = { head: NONE, tail: NONE };
      this.levels.set(key, level);
    }
    return level;
  }

  linkTail(slot) {
    const level = this.level(slot);
    this.prev[slot] = level.tail;
    this.next[slot] = NONE;
    if (level.tail === NONE) level.head = slot;
    else this.next[level.tail] = slot;
    level.tail = slot;
  }

  unlink(slot) {
    const level = this.level(slot);
    const before = this.prev[slot];
    const after = this.next[slot];
    if (before === NONE) level.head = after;
    else this.next[before] = after;
    if (after === NONE) level.tail = before;
    else this.prev[after] = before;
    this.prev[slot] = NONE;
    this.next[slot] = NONE;
  }

  add({ id, side, price, qty }) {
    if (this.slotOf.has(id)) throw new Error(`duplicate id ${id}`);
    if (this.freeTop === 0) throw new Error('arena full');
    if (!(side in SIDE_CODE)) throw new Error(`bad side ${side}`);
    const slot = this.freeList[--this.freeTop];
    this.ids[slot] = id;
    this.side[slot] = SIDE_CODE[side];
    this.price[slot] = price;
    this.qty[slot] = qty;
    this.slotOf.set(id, slot);
    this.linkTail(slot);
    return slot;
  }

  cancel(id) {
    const slot = this.slotOf.get(id);
    if (slot === undefined) return false;
    this.unlink(slot);
    this.slotOf.delete(id);
    this.ids[slot] = null;
    this.freeList[this.freeTop++] = slot;
    return true;
  }

  modify(id, change) {
    const slot = this.slotOf.get(id);
    if (slot === undefined) return false;
    const newPrice = change.price ?? this.price[slot];
    const newQty = change.qty ?? this.qty[slot];
    if (newQty <= 0) return this.cancel(id);
    if (newPrice === this.price[slot] && newQty <= this.qty[slot]) {
      this.qty[slot] = newQty;
      return true;
    }
    return this.requeue(slot, newPrice, newQty);
  }

  // Larger size or a new price: the order loses its place and joins the back.
  requeue(slot, newPrice, newQty) {
    // BUG: "preserve the customer's priority". A size increase stays in place,
    // and a price change jumps to the FRONT of the new level.
    if (newPrice === this.price[slot]) {
      this.qty[slot] = newQty;
      return true;
    }
    this.unlink(slot);
    this.price[slot] = newPrice;
    this.qty[slot] = newQty;
    this.linkHead(slot);
    return true;
  }

  linkHead(slot) {
    const level = this.level(slot);
    this.next[slot] = level.head;
    this.prev[slot] = -1;
    if (level.head === -1) level.tail = slot;
    else this.prev[level.head] = slot;
    level.head = slot;
  }

  queue(side, price) {
    const level = this.levels.get(`${SIDE_CODE[side]}:${price}`);
    const out = [];
    if (!level) return out;
    for (let slot = level.head; slot !== NONE; slot = this.next[slot]) out.push(this.ids[slot]);
    return out;
  }

  quantity(id) {
    const slot = this.slotOf.get(id);
    return slot === undefined ? 0 : this.qty[slot];
  }
}

export function createArenaBook(capacity) {
  return new ArenaBook(capacity);
}
