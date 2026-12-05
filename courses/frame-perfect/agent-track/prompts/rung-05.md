# Rung 5 · Sounds that survive rollback

## Goal

Build `fxledger.mjs`: a record of which sounds and effects have played. The simulation may run the same frame many times: once with a guess, then again in each rollback. Each sound must still play once. A sound whose cause disappeared in a replay must stop. A knockout (KO) sound must wait until its frame can no longer change.

A **speculative** event comes from a frame that still uses a guessed input. A **confirmed** frame is one whose inputs have all arrived, so no rollback can change it. A **critical** event, such as a KO, is one the player must never hear by mistake.

## Architect prompt

```
Write agent-track/mine/fxledger.mjs, a plain Node 22 ES module with no dependencies.

Rules the code must keep:
1. Each event is identified by the key (frame, event id). The same id on another frame is
   another event.
2. The simulation calls record(frame, events) every time it simulates that frame, including
   every replay. events = [{ id, kind, critical? }].
3. A non-critical event plays the first time its key is seen and never again while the key
   stays in the ledger.
4. If a later record() of the same frame no longer contains a key, the event's cause vanished:
   cancel it once (if it had played) and forget it. If it comes back later, it plays again.
5. A critical event never plays speculatively. confirm(frame) marks every frame up to and
   including `frame` as confirmed, plays the critical events still recorded for those frames
   (once each) and drops those frames from memory.
6. record() on a confirmed frame throws RangeError.

API:
  export class FxLedger(sink)          // sink = { play(fx), cancel(fx) }
    record(frame, events)
    confirm(frame)
    confirmedFrame                     // -1 until the first confirm
  fx passed to the sink = { frame, id, kind, critical }

Test contract: FP_IMPL=mine node --test agent-track/test/rung-05.test.mjs must pass.
Before writing code, list what the sink receives for: record(10,[hit]) five times, then
record(10,[]), then record(10,[hit]).
```

## The trap

The ledger plays every event it is handed, every pass. One punch that is replayed in four rollbacks plays five stacked hit sounds. A related form never cancels: a hit that was only guessed keeps sounding after the replay shows it missed. Both come from treating sound as fire-and-forget, the way a single-player game does.

An agent writes this because in most game code "an event happened, play its sound" is correct. Nothing in a short task description says the same frame will run many times.

## Review gate

- Find the play call. It must be guarded by a lookup on the (frame, id) key.
- Find where a frame's earlier keys are compared with the keys of this pass; missing keys must be cancelled.
- Check that critical events reach the sink only from `confirm`.
- Tests that catch the trap: `a speculative sound plays once across five resimulations` and `six hundred frames of rollbacks leave exactly the true sounds`.

## Done when

```
FP_IMPL=mine node --test agent-track/test/rung-05.test.mjs
```

reports `fail 0`.
