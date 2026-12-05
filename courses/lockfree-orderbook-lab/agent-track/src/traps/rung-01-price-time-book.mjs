// Rung 1 TRAP: the bug an unguided coding agent often writes. Do not copy.
// Best price trades first. At one price, the earliest arrival trades first.
// Every trade executes at the resting (maker) order's price.

const TYPES = new Set(['limit', 'market', 'ioc']);
const SIDES = new Set(['buy', 'sell']);

function validate(order) {
  if (!SIDES.has(order.side)) throw new Error(`bad side: ${order.side}`);
  if (!TYPES.has(order.type)) throw new Error(`bad type: ${order.type}`);
  if (!Number.isInteger(order.qty) || order.qty <= 0) throw new Error('qty must be a positive integer');
  if (order.type === 'market') return;
  if (!Number.isInteger(order.price) || order.price <= 0) throw new Error('price must be a positive integer tick');
}

function crosses(order, makerPrice) {
  if (order.type === 'market') return true;
  if (order.side === 'buy') return makerPrice <= order.price;
  return makerPrice >= order.price;
}

// The maker set its price first; the taker accepts it. The taker's limit
// only bounds how far it may reach, so any improvement goes to the taker.
export function tradePrice(order, maker) {
  // BUG: a crossing limit order trades at its own limit, so the taker
  // pays more (or receives less) than the resting maker asked for.
  if (order.type !== 'market') return order.price;
  return maker.price;
}

function better(side, a, b) {
  return side === 'buy' ? a > b : a < b;
}

export class OrderBook {
  constructor() {
    this.bids = [];
    this.asks = [];
    this.arrival = 0;
  }

  static restore(state) {
    const book = new OrderBook();
    book.bids = state.bids.map((o) => ({ ...o }));
    book.asks = state.asks.map((o) => ({ ...o }));
    book.arrival = state.arrival;
    return book;
  }

  snapshot() {
    return {
      bids: this.bids.map((o) => ({ ...o })),
      asks: this.asks.map((o) => ({ ...o })),
      arrival: this.arrival,
    };
  }

  submit(order) {
    validate(order);
    const opposite = order.side === 'buy' ? this.asks : this.bids;
    const fills = [];
    let remaining = order.qty;
    while (remaining > 0 && opposite.length > 0) {
      const maker = opposite[0];
      if (!crosses(order, maker.price)) break;
      const qty = Math.min(remaining, maker.qty);
      fills.push({ taker: order.id, maker: maker.id, price: tradePrice(order, maker), qty });
      maker.qty -= qty;
      remaining -= qty;
      if (maker.qty === 0) opposite.shift();
    }
    if (remaining > 0 && order.type === 'limit') {
      this.rest(order, remaining);
      return { fills, remaining, rested: remaining, expired: 0 };
    }
    return { fills, remaining, rested: 0, expired: remaining };
  }

  rest(order, qty) {
    const queue = order.side === 'buy' ? this.bids : this.asks;
    const entry = { id: order.id, side: order.side, price: order.price, qty, arrival: this.arrival++ };
    let index = queue.findIndex((o) => better(order.side, order.price, o.price));
    if (index === -1) index = queue.length;
    queue.splice(index, 0, entry);
  }

  cancel(id) {
    for (const queue of [this.bids, this.asks]) {
      const index = queue.findIndex((o) => o.id === id);
      if (index === -1) continue;
      queue.splice(index, 1);
      return true;
    }
    return false;
  }

  depth(side) {
    const queue = side === 'buy' ? this.bids : this.asks;
    const levels = [];
    for (const o of queue) {
      const last = levels[levels.length - 1];
      if (last && last.price === o.price) {
        last.qty += o.qty;
        last.ids.push(o.id);
        continue;
      }
      levels.push({ price: o.price, qty: o.qty, ids: [o.id] });
    }
    return levels;
  }
}

export function createBook() {
  return new OrderBook();
}
