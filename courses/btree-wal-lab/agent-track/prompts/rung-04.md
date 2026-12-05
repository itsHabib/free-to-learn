# Rung 4: recovery that survives a crash during recovery

## Goal

Build `rung-04-recovery.mjs`: crash recovery in three passes over a durable log, in the style of ARIES, the algorithm most databases follow.

1. **Analysis** reads the log and finds every transaction that never committed, with its last log record.
2. **Redo** *repeats history*: it replays every logged change the disk is missing, so the pages look exactly as they did at the crash, including unfinished work.
3. **Undo** walks the unfinished transactions backward, newest record first, and reverts each change.

Undo can itself be cut short by another power failure. So each undo step first logs a *compensation log record* (CLR) describing the revert, with an `undoNextLSN` naming the next record still to undo. The next recovery redoes the CLRs like any change and resumes from `undoNextLSN`. Nothing is reverted twice.

Pages are counters: `disk` is a `Map` of `pageId -> { value, pageLSN }`, and updates add a `delta`. Log records: `update { txn, pageId, delta, prevLSN }`, `commit`, `clr { txn, pageId, delta, prevLSN, undoNextLSN }`, `end`. A record's LSN is its position in the log, starting at 1.

Exports: `appendRecord(log, record)`, `analyze(log) -> Map txn -> { lastLSN, status }`, `redo(disk, log)`, `undo(disk, log, txns, { crashAfter })`, `recover({ disk, log }, { crashAfter }) -> { crashed }`. `crashAfter` stops undo after that many steps, leaving the disk and log as they are, to simulate a second crash.

## Invariants to state to the agent before any code

1. Recovery is idempotent: crash after any number of undo steps, recover again, and the pages are the same as after one clean recovery.
2. Each undone update gets exactly one CLR, however many crashes interrupt undo.
3. A CLR's `undoNextLSN` is an earlier record of the same transaction, or null.
4. Redo applies a record only when the page's LSN is older than the record.

## Architect prompt

> Work in plain Node.js 22 ESM with no dependencies. Create `work/rung-04-recovery.mjs`: analysis, redo and undo over the log format in the goal.
>
> Before writing code, answer: undo has reverted T2's change to page B, and the power fails before it reverts T2's change to page A. What does the log need to contain so the next recovery reverts A but leaves B alone? Then state invariants (1) to (4) back to me.
>
> Undo picks the highest pending LSN across all losing transactions each step. For an update it appends a CLR with `delta = -update.delta` and `undoNextLSN = update.prevLSN`, applies it and stamps the page with the CLR's LSN. For a CLR it jumps to `undoNextLSN`. When a transaction has nothing left, append `end`. Export the functions listed in the goal.
>
> Then run `IMPL=work node --test test/rung-04.test.mjs` and show me the output.

## Trap

The planted version in `src/traps/rung-04-recovery.mjs` reverts each change in place and writes no CLR. One crash recovers perfectly, so a one-crash test passes. Cut the power after two undo steps and recover again: the log still lists T2's change to B as pending, so the trap reverts it a second time. It also stamped B with the LSN of the change it reverted, which is older than T3's change, so redo replays T3's change as well. B ends at 6 instead of 0.

## Review gate

- The trap passes analysis and the single-crash test. A single crash is not enough evidence.
- `a power cut after any undo step` sweeps every crash point. The trap fails with `power cut after 2 undo steps, then recovery: wrong pages`.
- The log-shape check counts CLRs and follows every `undoNextLSN`.
- Read your undo step. Is the CLR in the log before the page changes?

## Done when

`IMPL=work node --test test/rung-04.test.mjs` passes every `rung 4 properties` test, and you can explain why redo replays unfinished work that undo will remove a moment later.
