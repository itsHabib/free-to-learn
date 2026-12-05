// Rung 5 reference: a deterministic sequenced input journal with
// snapshot + tail crash recovery.
//
// Every command gets the next sequence number and is written to the journal
// before the book sees it. The book is a pure function of the ordered input,
// so replaying the same journal from zero rebuilds the same book and fills.
// A snapshot records the book and the last sequence number it includes.
// Recovery restores the snapshot, then applies ONLY events after that number.

import { OrderBook } from './rung-01-price-time-book.mjs';

export class Engine {
  constructor(book = new OrderBook(), lastSeq = 0) {
    this.book = book;
    this.lastSeq = lastSeq;
    this.journal = [];
    this.fills = [];
  }

  // Live path: stamp the command, journal it, then apply it.
  submit(command) {
    const event = Object.freeze({ ...command, seq: this.lastSeq + 1 });
    this.journal.push(event);
    return this.apply(event);
  }

  // Replay path: events must arrive in exact sequence with no gaps or repeats.
  apply(event) {
    if (event.seq !== this.lastSeq + 1) {
      throw new Error(`sequence gap: expected ${this.lastSeq + 1}, got ${event.seq}`);
    }
    const result = this.execute(event);
    this.lastSeq = event.seq;
    return result;
  }

  execute(event) {
    if (event.op === 'cancel') return { cancelled: this.book.cancel(event.id), fills: [] };
    if (event.op !== 'submit') throw new Error(`unknown op ${event.op}`);
    const result = this.book.submit(event.order);
    for (const fill of result.fills) this.fills.push({ seq: event.seq, ...fill });
    return result;
  }

  snapshot() {
    return { seq: this.lastSeq, book: this.book.snapshot() };
  }

  digest() {
    return JSON.stringify({ seq: this.lastSeq, book: this.book.snapshot() });
  }
}

export function createEngine() {
  return new Engine();
}

export function replayFromZero(journal) {
  const engine = new Engine();
  for (const event of journal) engine.apply(event);
  return engine;
}

export function recover(snapshot, journal) {
  const engine = new Engine(OrderBook.restore(snapshot.book), snapshot.seq);
  for (const event of journal) {
    if (event.seq <= snapshot.seq) continue;
    engine.apply(event);
  }
  return engine;
}
