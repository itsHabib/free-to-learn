# Rung 3 · The rollback session

## Goal

Build `rollback.mjs`: a session that runs one frame per tick with a guessed remote input, accepts the real remote inputs late, out of order and several at a time, and repairs every wrong guess. Once every input has arrived, its checksum must equal a run where every input arrived on time.

A **misprediction** is a frame where the guessed remote buttons differ from the real ones. To repair it, the session loads the snapshot taken just before that frame and replays (**resimulates**) every frame from there to the present with the inputs it now knows.

## Architect prompt

```
Write agent-track/mine/rollback.mjs, a plain Node 22 ES module that imports only
./arena.mjs (rung 1) and ./inputs.mjs (rung 2).

Rules the code must keep:
1. Before simulating frame f, save a snapshot of the state under f (the state at the START
   of frame f). Record which remote held bits frame f was simulated with.
2. When remote inputs arrive, confirm all of them first. The rollback target is the EARLIEST
   frame f < present whose confirmed held bits differ from the bits f was simulated with.
   Inputs for frames at or after the present never cause a rollback.
3. Roll back at most once per sync: load the target's snapshot, then simulate every frame from
   the target to the present again, re-recording the remote bits each frame used.
4. A correct guess causes no rollback at all.

API:
  export class RollbackSession({ localPlayer = 0, maxRollback = 12 } = {})
    get frame                      // the next frame to simulate
    receiveRemote(frame, held)     // queues; RangeError if frame < present - maxRollback
    sync()                         // applies queued inputs and rolls back if needed
    advance(localHeld)             // sync(), then simulate one frame; returns the new frame
    checksum()                     // checksum of the present state
    stats = { rollbacks, resimFrames, lastRollbackFrame }
  Inputs to step() are [p0, p1]; the local player is index localPlayer.
  Snapshot ring capacity: maxRollback + 2.

Test contract: FP_IMPL=mine node --test agent-track/test/rung-03.test.mjs must pass.
Before writing code, walk me through this case: the present is frame 12, and inputs for
frames 9, 2, 11 and 5 arrive in that order in one tick; 5, 9 and 11 were guessed wrong.
Which frame do you load, and how many frames do you replay?
```

## The trap

The session rewinds to the latest received frame that was guessed wrong, not the earliest. In the walk-through above it loads frame 11 and replays one frame. Frames 5 to 10 keep the wrong remote input forever. With one input per tick in order, the two choices are the same, which is why the bug survives casual testing. It shows only when several inputs land in one tick, which is normal on a real network after a short stall.

An agent writes this because the natural loop is "for each received input, if it was wrong, set target = its frame". The last assignment wins. Sorting the inputs first makes it look careful while still keeping the latest.

## Review gate

- Find where the target is chosen. It must take the minimum over all wrong guesses in the batch (or scan forward from the earliest received frame). A plain assignment inside the loop fails.
- Check that the snapshot is taken before `step()`, under the frame number about to be simulated.
- Check that replayed frames re-record the remote bits they used, so the next comparison is against the latest replay.
- Tests that catch the trap: `rewinds to the earliest mispredicted frame, not the latest received` and `out-of-order bursts converge to the never-mispredicted run`.

## Done when

```
FP_IMPL=mine node --test agent-track/test/rung-03.test.mjs
```

reports `fail 0`.
