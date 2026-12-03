// Classic script for a downloaded course. The same classes work in Node.
(function (root) {
  'use strict';
  const END = -1;
  const positiveInt = value => Number.isInteger(value) && value > 0 && value <= 0x7fffffff;

  function precedes(side, left, right) {
    return side === 'buy' ? left > right : left < right;
  }

  // A single incoming order can trade with each resting slot at most once.
  // Reserve the largest possible fill report once, then reset its count.
  class FillBuffer {
    constructor(capacity) {
      this.records = Array.from({ length: capacity }, () =>
        ({ makerId: 0, takerId: 0, price: 0, qty: 0 }));
      this.count = 0;
    }

    append(makerId, takerId, price, qty) {
      const fill = this.records[this.count++];
      fill.makerId = makerId;
      fill.takerId = takerId;
      fill.price = price;
      fill.qty = qty;
    }

    copyFrom(other) {
      this.count = 0;
      for (let i = 0; i < other.count; i++) {
        const f = other.records[i];
        this.append(f.makerId, f.takerId, f.price, f.qty);
      }
    }

    snapshot() {
      return Array.from({ length: this.count }, (_, i) => ({ ...this.records[i] }));
    }
  }

  // One writer owns both sorted chains. Each slot contains its own links.
  // Equal prices stay in arrival order. Seeking a price or ID is O(pool size).
  class OrderBook {
    constructor(capacity = 8) {
      if (!positiveInt(capacity)) throw new RangeError('Capacity must be a positive 32-bit integer');
      this.capacity = capacity;
      this.freeCount = capacity;
      this.freeHead = 0;
      this.first = { buy: END, sell: END };
      this.pool = Array.from({ length: capacity }, (_, slot) => ({
        slot, active: false, generation: 0, id: 0, price: 0, qty: 0,
        side: null, prev: END, next: slot + 1 === capacity ? END : slot + 1
      }));
      this.lastFills = new FillBuffer(capacity);
    }

    find(id) {
      for (let i = 0; i < this.capacity; i++) {
        if (this.pool[i].active && this.pool[i].id === id) return i;
      }
      return END;
    }

    release(slot) {
      const node = this.pool[slot];
      if (node.prev === END) this.first[node.side] = node.next;
      else this.pool[node.prev].next = node.next;
      if (node.next !== END) this.pool[node.next].prev = node.prev;
      node.active = false;
      node.id = node.qty = node.price = 0;
      node.side = null;
      node.prev = END;
      node.next = this.freeHead;
      this.freeHead = slot;
      this.freeCount++;
    }

    rest(side, id, price, qty) {
      let next = this.first[side];
      let prev = END;
      while (next !== END && !precedes(side, price, this.pool[next].price)) {
        prev = next;
        next = this.pool[next].next;
      }
      const slot = this.freeHead;
      const node = this.pool[slot];
      this.freeHead = node.next;
      this.freeCount--;
      node.active = true;
      node.generation++;
      node.id = id;
      node.side = side;
      node.price = price;
      node.qty = qty;
      node.prev = prev;
      node.next = next;
      if (prev === END) this.first[side] = slot;
      else this.pool[prev].next = slot;
      if (next !== END) this.pool[next].prev = slot;
    }

    match(kind, side, id, price, qty) {
      const opposite = side === 'buy' ? 'sell' : 'buy';
      while (qty > 0 && this.first[opposite] !== END) {
        const node = this.pool[this.first[opposite]];
        if (kind === 'limit' && precedes(side, node.price, price)) break;
        const traded = Math.min(qty, node.qty);
        this.lastFills.append(node.id, id, node.price, traded);
        qty -= traded;
        node.qty -= traded;
        if (node.qty === 0) this.release(node.slot);
      }
      return qty;
    }

    // Prices are integer ticks; quantities are whole units. Market ignores price.
    // Cancel uses only the ID. A limit remainder rests. A market remainder expires.
    submit(kind, side, id, price, qty) {
      this.lastFills.count = 0;
      if (!positiveInt(id)) return 'invalid';
      const existing = this.find(id);
      if (kind === 'cancel') {
        if (existing === END) return 'unknown';
        this.release(existing);
        return 'canceled';
      }
      if (kind !== 'limit' && kind !== 'market') return 'invalid';
      if (side !== 'buy' && side !== 'sell') return 'invalid';
      if (!positiveInt(qty) || (kind === 'limit' && !positiveInt(price))) return 'invalid';
      if (existing !== END) return 'duplicate';

      const remaining = this.match(kind, side, id, price, qty);
      if (remaining === 0) return 'filled';
      if (kind === 'market') return remaining === qty ? 'expired' : 'partial';
      // If a limit traded and has any remainder, it completely consumed at
      // least one maker, so there is necessarily a slot for that remainder.
      if (this.freeHead === END) return 'full';
      this.rest(side, id, price, remaining);
      return remaining === qty ? 'rested' : 'partial';
    }

    // Inspection methods create detached snapshots for the UI.
    fills() { return this.lastFills.snapshot(); }

    slots() { return this.pool.map(node => ({ ...node })); }

    levels(side) {
      const levels = [];
      for (let i = this.first[side]; i !== END; i = this.pool[i].next) {
        const node = this.pool[i];
        const last = levels[levels.length - 1];
        if (last && last.price === node.price) last.qty += node.qty;
        else levels.push({ price: node.price, qty: node.qty });
      }
      return levels;
    }

    depth() { return { bids: this.levels('buy'), asks: this.levels('sell') }; }
  }

  // A deterministic stepper with one owner per stage. The rings transport
  // indices into reusable records. A reply reserves space for every possible
  // fill of one command, so backpressure can stop the step before book mutation.
  class MatchingPipeline {
    constructor(book, ingressCapacity = 4, outboundCapacity = 4) {
      const SpscRing = root.LockfreeLab?.SpscRing ??
        (typeof require === 'function' ? require('./ring-buffer.js').SpscRing : null);
      if (!SpscRing) throw new Error('Load ring-buffer.js before creating a pipeline');
      this.book = book;
      this.ingress = new SpscRing(ingressCapacity);
      this.outbound = new SpscRing(outboundCapacity);
      this.commands = Array.from({ length: ingressCapacity }, () =>
        ({ kind: null, side: null, id: 0, price: 0, qty: 0 }));
      this.replies = Array.from({ length: outboundCapacity }, () =>
        ({ id: 0, status: null, fills: new FillBuffer(book.capacity) }));
    }

    get ingressSize() { return this.ingress.size; }

    get outboundSize() { return this.outbound.size; }

    enqueue(kind, side, id, price, qty) {
      if (this.ingress.size === this.ingress.capacity) return false;
      const slot = this.ingress.head & this.ingress.mask;
      const command = this.commands[slot];
      command.kind = kind;
      command.side = side;
      command.id = id;
      command.price = price;
      command.qty = qty;
      return this.ingress.push(slot);
    }

    step() {
      const input = this.ingress.peek();
      if (input === null) return 'idle';
      if (this.outbound.size === this.outbound.capacity) return 'blocked';
      const cmd = this.commands[input];
      const slot = this.outbound.head & this.outbound.mask;
      const reply = this.replies[slot];
      reply.id = cmd.id;
      reply.status = this.book.submit(cmd.kind, cmd.side, cmd.id, cmd.price, cmd.qty);
      reply.fills.copyFrom(this.book.lastFills);
      this.outbound.push(slot);
      this.ingress.pop();
      return 'matched';
    }

    receive() {
      const slot = this.outbound.peek();
      if (slot === null) return null;
      const reply = this.replies[slot];
      const event = { id: reply.id, status: reply.status, fills: reply.fills.snapshot() };
      this.outbound.pop();
      return event;
    }
  }

  const api = { OrderBook, MatchingPipeline };
  Object.assign(root.LockfreeLab || (root.LockfreeLab = {}), api);
  if (typeof module === 'object' && module.exports) module.exports = api;
})(globalThis);
