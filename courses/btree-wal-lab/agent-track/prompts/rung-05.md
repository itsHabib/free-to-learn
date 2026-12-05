# Rung 5: fuzzy checkpoints and where redo starts

## Goal

Build `rung-05-checkpoint.mjs`: checkpoints that let recovery start near the end of the log instead of at the beginning.

Stopping all writes to flush every page would stall a busy database. A *fuzzy checkpoint* flushes nothing. It logs two snapshots and moves on:

- the **dirty page table**: each page changed in memory but not yet on disk, with its `recLSN`, the first log record that dirtied it since it was last flushed;
- the **active transaction table**: each running transaction and its last log record.

A *master record* remembers where the latest checkpoint began. Recovery reads the snapshots from there. Redo must start at the **oldest recLSN** in the dirty page table, which can be well before the checkpoint: a page dirtied earlier and never flushed still needs those old records replayed.

Exports: `createDb(pages)`, `update(db, txn, pageId, after)`, `commit(db, txn)`, `flushPage(db, pageId)`, `checkpoint(db)`, `crash(db) -> { disk, log, master }`, `analyze(log, master) -> { dirtyPages, activeTxns }`, `redoStart(dirtyPages, master)`, `recover(state) -> { disk, redoFrom }`.

## Invariants to state to the agent before any code

1. A checkpoint writes no page.
2. `redoStart` is at or before every recLSN in the dirty page table.
3. After any crash, every committed change is on disk and every change by a transaction active at the crash is gone.

## Architect prompt

> Work in plain Node.js 22 ESM with no dependencies. Create `work/rung-05-checkpoint.mjs`: a log, an in-memory page cache, a dirty page table and an active transaction table, with fuzzy checkpoints.
>
> Before writing code, answer: T1 changes page A and commits, A stays in memory, a checkpoint runs, then the power fails. Which log record must redo read first, and why is the checkpoint the wrong answer? Then state invariants (1) to (3) back to me.
>
> The checkpoint logs `begin-checkpoint`, then `end-checkpoint { dirtyPages, activeTxns }`, then sets `db.master` to the begin record's LSN. Analysis starts at the master record, merges the snapshots and adds pages and transactions seen after it. Redo applies an update only if the page's LSN is older. Undo uses `before` images for transactions still active. Export the functions listed in the goal.
>
> Then run `IMPL=work node --test test/rung-05.test.mjs` and show me the output.

## Trap

The planted version in `src/traps/rung-05-checkpoint.mjs` starts redo at the checkpoint record. It reads the dirty page table and then ignores it. Whenever every older page happened to be flushed, it works. When a committed change to page A was still only in memory at the checkpoint, redo skips it and the change is gone.

## Review gate

- The trap passes the snapshot, flushed-page and loser tests. Only a page dirtied before the checkpoint exposes it.
- `redo starts at the oldest recLSN` fails with `redo started at LSN 3, after the oldest dirty page's first change at LSN 1`.
- 40 seeded workloads with random flushes and checkpoints compare every recovered page with the committed truth.
- Read your `redoStart`. Which table does it read?

## Done when

`IMPL=work node --test test/rung-05.test.mjs` passes every `rung 5 properties` test, and you can explain why a checkpoint saves recovery time without flushing anything.
