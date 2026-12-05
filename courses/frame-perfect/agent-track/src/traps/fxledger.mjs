// Rung 5: a rollback-safe ledger for sounds and effects.
// The simulation calls record(frame, events) every time it simulates a
// frame, including every resimulation. Each event is keyed by
// (frame, event id). A speculative event plays once; if a later pass of
// the same frame no longer has it, it is cancelled. Critical events (a KO)
// wait until confirm() says the frame can no longer change.

const keyOf = (frame, id) => `${frame}:${id}`;

export class FxLedger {
  constructor(sink) {
    this.sink = sink;
    this.active = new Map();
    this.critical = new Map();
    this.byFrame = new Map();
    this.confirmedFrame = -1;
  }

  record(frame, events) {
    if (frame <= this.confirmedFrame) throw new RangeError(`frame ${frame} is already confirmed`);
    const seen = new Set();
    for (const e of events) {
      const key = keyOf(frame, e.id);
      seen.add(key);
      if (e.critical) this.critical.set(key, { frame, id: e.id, kind: e.kind, critical: true });
      else this.playOnce(key, { frame, id: e.id, kind: e.kind, critical: false });
    }
    this.dropVanished(frame, seen);
    this.byFrame.set(frame, seen);
  }

  playOnce(key, fx) {
    // TRAP: no (frame, id) check, so every resimulation pass plays the sound again.
    this.active.set(key, fx);
    this.sink.play(fx);
  }

  dropVanished(frame, seen) {
    for (const key of this.byFrame.get(frame) ?? []) {
      if (seen.has(key)) continue;
      this.critical.delete(key);
      const fx = this.active.get(key);
      if (!fx) continue;
      this.active.delete(key);
      this.sink.cancel(fx);
    }
  }

  confirm(frame) {
    for (let f = this.confirmedFrame + 1; f <= frame; f++) {
      this.confirmedFrame = f;
      this.finalize(f);
    }
  }

  finalize(frame) {
    for (const key of this.byFrame.get(frame) ?? []) {
      const fx = this.critical.get(key);
      if (fx) this.sink.play(fx);
      this.critical.delete(key);
      this.active.delete(key);
    }
    this.byFrame.delete(frame);
  }
}
