# Rung 3: the write-ahead log rule in a buffer pool that steals

## Goal

Build `rung-03-buffer-pool.mjs`: a tiny buffer pool and log for pages of a database.

A *buffer pool* keeps recently used pages in memory *frames*. Two policies make it fast:

- **Steal:** when the pool is full, a page changed by an unfinished transaction may be written to disk to free its frame.
- **No-force:** commit makes the *log* durable, not the pages. Pages reach disk later.

Steal means the disk can hold changes that may later need undoing, so their log records must already be durable. That is the **write-ahead log (WAL) rule**: before a page goes to disk, flush the log at least up to that page's page LSN.

Exports: `createDb({ capacity, pages })`, `fetch(db, pageId)`, `pin(db, pageId)`, `unpin(db, pageId)`, `update(db, txn, pageId, after) -> lsn`, `commit(db, txn)`, `flushLog(db, lsn)`, `evict(db, pageId)`, `crash(db) -> { disk, log }`, `recover({ disk, log }) -> disk`. Keep `db.flushedLSN` and record each disk write in `db.diskWrites` as `{ pageId, pageLSN, flushedLSN }` so the tests can audit the rule.

## Invariants to state to the agent before any code

1. Every disk write has `pageLSN <= flushedLSN` at the moment it happens.
2. Commit flushes the log through its commit record and writes no page.
3. A pinned frame is never evicted; a fetch into a pool of pinned frames throws.
4. After any crash, recovery leaves exactly the committed changes on disk.

## Architect prompt

> Work in plain Node.js 22 ESM with no dependencies. Create `work/rung-03-buffer-pool.mjs`: a buffer pool with steal and no-force, and an in-memory log where only records with `lsn <= flushedLSN` survive `crash`.
>
> Before writing code, answer: the pool holds one frame, transaction T1 changes page A and has not committed, and T2 now needs page B. List, in order, everything that must happen before B's frame is ready, and say what goes wrong if the power fails between two of those steps in the wrong order. Then state invariants (1) to (4) back to me.
>
> Log records are `{ lsn, type: 'update', txn, pageId, before, after }` and `{ lsn, type: 'commit', txn }`. Recovery repeats every logged update the disk lacks, then undoes the updates of transactions with no commit record, newest first, using `before`. Export the functions listed in the goal.
>
> Then run `IMPL=work node --test test/rung-03.test.mjs` and show me the output.

## Trap

The planted version in `src/traps/rung-03-buffer-pool.mjs` evicts a dirty frame by writing it straight to disk. It never flushes the log first. If T1's change reaches disk and the power fails before any commit flushes the log, the crash erases T1's log record. Recovery has no before-image, so the aborted change stays on disk for good.

## Review gate

- The trap passes the no-force and pinning tests. The bug lives only in eviction.
- `a stolen uncommitted page is undone` fails with `page A reached disk with pageLSN 1 while the log was durable only to 0`.
- A separate test drops the audit and shows the visible damage: the crashed log is empty, and recovery leaves `T1-A` on disk.
- The seeded workload runs 25 crashes over a two-frame pool and checks every disk write and every recovered page.
- Read your `evict`. Point to the line that runs before the page bytes leave memory.

## Done when

`IMPL=work node --test test/rung-03.test.mjs` passes every `rung 3 properties` test, and you can explain why steal needs the WAL rule while no-force needs commit to flush the log.
