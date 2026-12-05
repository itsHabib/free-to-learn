// Rung 5 TRAP: the bug an unguided coding agent often writes. Do not copy.
// Live journaling, replay from zero and snapshots match the reference.
// Only crash recovery differs.

import { OrderBook } from '../reference/rung-01-price-time-book.mjs';
import { Engine } from '../reference/rung-05-journal-replay.mjs';

export { Engine, createEngine, replayFromZero } from '../reference/rung-05-journal-replay.mjs';

export function recover(snapshot, journal) {
  const engine = new Engine(OrderBook.restore(snapshot.book), snapshot.seq);
  for (const event of journal) {
    // BUG: ">=" "to be safe" re-applies the event the snapshot already holds,
    // and calling execute() skips the sequence check that would have caught it.
    if (event.seq < snapshot.seq) continue;
    engine.execute(event);
    engine.lastSeq = event.seq;
  }
  return engine;
}
