// Arena-backed price-time order book with generation-tagged order handles.
//
// Every resting order lives in a preallocated slot. Slots at one price are
// chained into a FIFO queue through prev/next slot numbers, so a cancel
// unlinks in one step and nothing is allocated per order.
//
// A handle packs (generation, slot). It names one tenancy of a slot, not the
// slot itself: whenever a slot is retired, by ANY path, its generation
// advances, so an old handle can never reach the order that reuses the slot.

const NONE = -1;
const SLOT_SPAN = 65536;
// Price and quantity live in signed 32-bit arrays, so this is the largest
// value an order may carry. Anything outside 1..MAX_ORDER_VALUE is refused.
export const MAX_ORDER_VALUE = 2147483647;
// Generations are unsigned 32-bit counters. A slot whose counter reaches the
// limit is parked for good instead of wrapping back to a tag it issued before.
export const GENERATION_LIMIT = 4294967295;
const BUY = 0;
const SELL = 1;
const SIDE_CODE = { buy: BUY, sell: SELL };
const SIDE_NAME = ["buy", "sell"];

export function handleSlot(handle) {
  return handle % SLOT_SPAN;
}

export function handleGeneration(handle) {
  return Math.floor(handle / SLOT_SPAN);
}

// Refuse a value the 32-bit columns cannot hold exactly, before it can trade.
function checkOrderValue(name, value) {
  if (!Number.isInteger(value) || value < 1 || value > MAX_ORDER_VALUE) {
    throw new RangeError(`${name} must be an integer from 1 to ${MAX_ORDER_VALUE}`);
  }
}

export class ArenaBook {
  constructor(capacity, { generationLimit = GENERATION_LIMIT } = {}) {
    if (!Number.isInteger(capacity) || capacity <= 0 || capacity > SLOT_SPAN) throw new Error("bad capacity");
    if (!Number.isInteger(generationLimit) || generationLimit < 1 || generationLimit > GENERATION_LIMIT) {
      throw new RangeError("bad generation limit");
    }
    this.capacity = capacity;
    this.generationLimit = generationLimit;
    this.parked = 0;
    this.ids = new Array(capacity).fill(null);
    this.side = new Int8Array(capacity);
    this.price = new Int32Array(capacity);
    this.qty = new Int32Array(capacity);
    this.prev = new Int32Array(capacity).fill(NONE);
    this.next = new Int32Array(capacity).fill(NONE);
    this.live = new Uint8Array(capacity);
    this.generation = new Uint32Array(capacity);
    this.freeList = new Int32Array(capacity);
    for (let i = 0; i < capacity; i++) this.freeList[i] = capacity - 1 - i;
    this.freeTop = capacity;
    this.levels = [new Map(), new Map()]; // per side: price -> { head, tail }
  }

  get freeCount() {
    return this.freeTop;
  }

  // Slots withdrawn for good because their generation counter is spent.
  get parkedCount() {
    return this.parked;
  }

  bestPrice(side) {
    let best = null;
    for (const price of this.levels[side].keys()) {
      if (best === null || (side === BUY ? price > best : price < best)) best = price;
    }
    return best;
  }

  linkTail(slot) {
    const book = this.levels[this.side[slot]];
    let level = book.get(this.price[slot]);
    if (!level) {
      level = { head: NONE, tail: NONE };
      book.set(this.price[slot], level);
    }
    this.prev[slot] = level.tail;
    this.next[slot] = NONE;
    if (level.tail === NONE) level.head = slot;
    else this.next[level.tail] = slot;
    level.tail = slot;
  }

  unlink(slot) {
    const book = this.levels[this.side[slot]];
    const level = book.get(this.price[slot]);
    const before = this.prev[slot];
    const after = this.next[slot];
    if (before === NONE) level.head = after;
    else this.next[before] = after;
    if (after === NONE) level.tail = before;
    else this.prev[after] = before;
    this.prev[slot] = NONE;
    this.next[slot] = NONE;
    if (level.head === NONE) book.delete(this.price[slot]);
  }

  // The single way a slot leaves the book: end this tenancy, then recycle.
  retire(slot) {
    this.unlink(slot);
    this.live[slot] = 0;
    this.ids[slot] = null;
    this.generation[slot] += 1;
    this.release(slot);
  }

  // Recycle a vacated slot, unless its generation counter is spent: then the
  // slot is parked and the arena simply has one slot fewer from here on.
  release(slot) {
    if (this.generation[slot] >= this.generationLimit) {
      this.parked += 1;
      return;
    }
    this.freeList[this.freeTop++] = slot;
  }

  resolve(handle) {
    if (!Number.isInteger(handle) || handle < 0) return NONE;
    const slot = handleSlot(handle);
    if (slot >= this.capacity || !this.live[slot]) return NONE;
    if (this.generation[slot] !== handleGeneration(handle)) return NONE;
    return slot;
  }

  // Limit order: trade against the opposite side at each maker's price, best
  // price first and oldest first within a price, then rest what is left.
  submit({ id, side, price, qty }) {
    if (!(side in SIDE_CODE)) throw new Error(`bad side ${side}`);
    checkOrderValue("price", price);
    checkOrderValue("qty", qty);
    const own = SIDE_CODE[side];
    const opposite = 1 - own;
    const fills = [];
    let remaining = qty;
    while (remaining > 0) {
      const best = this.bestPrice(opposite);
      if (best === null) break;
      if (own === BUY ? best > price : best < price) break;
      const maker = this.levels[opposite].get(best).head;
      const traded = Math.min(remaining, this.qty[maker]);
      fills.push({ taker: id, maker: this.ids[maker], price: best, qty: traded });
      this.qty[maker] -= traded;
      remaining -= traded;
      if (this.qty[maker] === 0) this.retire(maker);
    }
    if (remaining === 0) return { fills, handle: NONE, rested: 0, expired: 0 };
    if (this.freeTop === 0) return { fills, handle: NONE, rested: 0, expired: remaining };
    const slot = this.freeList[--this.freeTop];
    this.live[slot] = 1;
    this.ids[slot] = id;
    this.side[slot] = own;
    this.price[slot] = price;
    this.qty[slot] = remaining;
    this.linkTail(slot);
    return { fills, handle: this.generation[slot] * SLOT_SPAN + slot, rested: remaining, expired: 0 };
  }

  cancel(handle) {
    const slot = this.resolve(handle);
    if (slot === NONE) return false;
    this.retire(slot);
    return true;
  }

  get(handle) {
    const slot = this.resolve(handle);
    if (slot === NONE) return null;
    return { id: this.ids[slot], side: SIDE_NAME[this.side[slot]], price: this.price[slot], qty: this.qty[slot] };
  }

  // Order ids resting at one price, oldest first.
  queue(side, price) {
    const level = this.levels[SIDE_CODE[side]].get(price);
    const out = [];
    if (!level) return out;
    for (let slot = level.head; slot !== NONE; slot = this.next[slot]) out.push(this.ids[slot]);
    return out;
  }

  // Price levels for one side, best price first.
  depth(side) {
    const code = SIDE_CODE[side];
    const prices = [...this.levels[code].keys()].sort((a, b) => (code === BUY ? b - a : a - b));
    return prices.map((price) => {
      let qty = 0;
      for (let slot = this.levels[code].get(price).head; slot !== NONE; slot = this.next[slot]) qty += this.qty[slot];
      return { price, qty, ids: this.queue(side, price) };
    });
  }
}

export function createArenaBook(capacity, options) {
  return new ArenaBook(capacity, options);
}
