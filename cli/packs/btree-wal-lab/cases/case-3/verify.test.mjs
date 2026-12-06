import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import {
  createEngine, putRecord, commitTx, flushDirtyPage, checkpointAndTruncate, crashEngine, recoverDatabase,
} from "./solution.mjs";

// crashEngine() is a photograph of what a power cut would leave behind: disk pages plus the flushed log.
// It does not disturb the running engine, so the tests can cut the power after every single step.

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const lsns = (log) => log.map((r) => r.lsn);
const newestLSN = (log) => log.reduce((m, r) => Math.max(m, r.lsn), 0);

/** Test-owned check of the write-ahead rule on a crash image: no page is ahead of the durable log. */
function assertLogCoversEveryPage(image, where) {
  const durableUpTo = newestLSN(image.log);
  for (const [pageId, page] of image.disk) {
    assert.ok(
      page.pageLSN <= durableUpTo,
      `${where}: page ${pageId} is on disk at pageLSN ${page.pageLSN} but the log is only durable up to ${durableUpTo}`,
    );
  }
}

/**
 * Seeded mix of puts, commits, page flushes and checkpoints on a 2-frame pool over 5 pages.
 * The test keeps its own books: `committed` is exactly what a crash must preserve, `open` holds every
 * transaction that has not committed (first lsn + pending writes), `owner` mirrors the key locks the
 * engine itself has to enforce. Some steps aim a write at a key another open transaction owns and
 * require the engine to refuse it; about one put in eight stores null, which is a value like any other.
 */
function runWorkload(seed, steps, onStep) {
  const rand = mulberry32(seed);
  const pick = (n) => Math.floor(rand() * n);
  const pageCount = 5;
  const engine = createEngine({ poolSize: 2, pageCount });
  const committed = new Map();
  const open = new Map();
  const owner = new Map();
  let nextTx = 1;
  let lastLSN = 0;
  for (let step = 0; step < steps; step++) {
    const roll = rand();
    let checkpoint = null;
    if (roll < 0.55 || open.size === 0) {
      const fresh = open.size === 0 || (open.size < 3 && rand() < 0.4);
      const tx = fresh ? `T${nextTx++}` : [...open.keys()][pick(open.size)];
      const foreign = [...owner].filter(([, holder]) => holder !== tx);
      if (foreign.length > 0 && rand() < 0.3) {
        const [lockedKey, holder] = foreign[pick(foreign.length)];
        const untouched = crashEngine(engine);
        assert.throws(() => putRecord(engine, tx, lockedKey, -1), { code: "KEY_LOCKED" }, `seed=${seed} step ${step}: ${tx} was allowed to write key ${lockedKey}, which open ${holder} owns`);
        assert.deepEqual(crashEngine(engine), untouched, `seed=${seed} step ${step}: a refused write changed the disk or the durable log`);
      }
      let key = pick(20);
      for (let tries = 0; tries < 20 && owner.has(key) && owner.get(key) !== tx; tries++) key = (key + 1) % 20;
      if (!owner.has(key) || owner.get(key) === tx) {
        const value = rand() < 0.125 ? null : (seed % 100000) * 1000 + step + 1;
        const lsn = putRecord(engine, tx, key, value);
        assert.equal(lsn, lastLSN + 1, `seed=${seed} step ${step}: put lsn ${lsn} must follow ${lastLSN} with no gap`);
        lastLSN = lsn;
        if (!open.has(tx)) open.set(tx, { firstLSN: lsn, writes: new Map() });
        open.get(tx).writes.set(key, value);
        owner.set(key, tx);
      }
    } else if (roll < 0.75) {
      const tx = [...open.keys()][pick(open.size)];
      const lsn = commitTx(engine, tx);
      assert.equal(lsn, lastLSN + 1, `seed=${seed} step ${step}: commit lsn ${lsn} must follow ${lastLSN} with no gap`);
      lastLSN = lsn;
      for (const [key, value] of open.get(tx).writes) {
        committed.set(key, value);
        owner.delete(key);
      }
      open.delete(tx);
    } else if (roll < 0.9) {
      const flushed = flushDirtyPage(engine, pick(pageCount));
      if (flushed !== null) assert.ok(flushed.pageLSN >= 1 && flushed.pageLSN <= lastLSN);
    } else {
      checkpoint = checkpointAndTruncate(engine);
      assert.equal(checkpoint.checkpointLSN, lastLSN + 1, `seed=${seed} step ${step}: checkpoint lsn`);
      lastLSN = checkpoint.checkpointLSN;
    }
    onStep({ engine, committed, open, checkpoint, where: `seed=${seed} step ${step}` });
  }
}

const SEEDS = [11, 2024, 77031];
// One more workload is drawn fresh on every run, so a table of answers for the fixed seeds cannot pass.
// Every failure message carries seed=<n>; rerun with that seed in SEEDS to reproduce it.
const RUNTIME_SEED = crypto.randomInt(1, 0x7fffffff);
const STEPS = 80;

test("[INV-1] Smoke: committed rows survive a crash, and flush and checkpoint report what they did", () => {
  const engine = createEngine({ poolSize: 4, pageCount: 4 });
  assert.deepEqual([putRecord(engine, "T1", 1, 10), putRecord(engine, "T1", 6, 20)], [1, 2]);
  assert.equal(commitTx(engine, "T1"), 3);
  assert.equal(putRecord(engine, "T2", 5, 30), 4);
  assert.equal(commitTx(engine, "T2"), 5);
  assert.deepEqual(flushDirtyPage(engine, 1), { pageId: 1, pageLSN: 4, flushedLSN: 5 });
  const afterFlush = crashEngine(engine);
  assert.deepEqual(afterFlush.disk.get(1), { rows: { 1: 10, 5: 30 }, pageLSN: 4 });
  assert.equal(afterFlush.disk.has(2), false, "page 2 was never flushed");
  assert.equal(flushDirtyPage(engine, 1), null, "a clean page has nothing to write");
  assert.equal(flushDirtyPage(engine, 3), null, "a page that is not cached has nothing to write");
  // No transaction is open and only page 2 is dirty (first dirtied at lsn 2): lsn 1 is no longer needed.
  assert.deepEqual(checkpointAndTruncate(engine), { checkpointLSN: 6, truncatedBefore: 2, dropped: 1 });
  const image = crashEngine(engine);
  assert.deepEqual(lsns(image.log), [2, 3, 4, 5, 6]);
  assert.deepEqual(recoverDatabase(image), { rows: { 1: 10, 5: 30, 6: 20 }, losers: [], redone: 1, undone: 0 });
});

test("[INV-2] Write-ahead rule: a page image never reaches disk ahead of the durable log (pageLSN <= flushedLSN), on explicit flush and on eviction", () => {
  // Explicit flush of a page changed three times by a transaction that has not committed.
  const a = createEngine({ poolSize: 4, pageCount: 4 });
  putRecord(a, "T1", 0, 5);
  putRecord(a, "T1", 4, 6);
  putRecord(a, "T1", 8, 7);
  assert.deepEqual(lsns(crashEngine(a).log), [], "nothing has forced the log yet");
  const flushed = flushDirtyPage(a, 0);
  assert.equal(flushed.pageLSN, 3);
  assert.ok(flushed.flushedLSN >= flushed.pageLSN, `page written at pageLSN 3 with flushedLSN ${flushed.flushedLSN}`);
  const imageA = crashEngine(a);
  assert.deepEqual(imageA.disk.get(0), { rows: { 0: 5, 4: 6, 8: 7 }, pageLSN: 3 });
  assertLogCoversEveryPage(imageA, "explicit flush");
  assert.deepEqual(recoverDatabase(imageA), { rows: {}, losers: ["T1"], redone: 0, undone: 3 });

  // Eviction from a one-frame pool takes the same path.
  const b = createEngine({ poolSize: 1, pageCount: 3 });
  putRecord(b, "T7", 0, 5);
  putRecord(b, "T7", 3, 6);
  putRecord(b, "T7", 1, 7); // page 1 pushes page 0 out of the pool
  const imageB = crashEngine(b);
  assert.deepEqual(imageB.disk.get(0), { rows: { 0: 5, 3: 6 }, pageLSN: 2 });
  assertLogCoversEveryPage(imageB, "eviction");
  assert.deepEqual(recoverDatabase(imageB), { rows: {}, losers: ["T7"], redone: 0, undone: 2 });
});

test("[INV-3] No-force and steal: commit writes no data page, a stolen uncommitted row is rolled back, and recovering one crash image twice gives one answer", () => {
  const engine = createEngine({ poolSize: 2, pageCount: 4 });
  putRecord(engine, "T1", 0, 1);
  putRecord(engine, "T1", 1, 2);
  commitTx(engine, "T1");
  const committedOnly = crashEngine(engine);
  assert.equal(committedOnly.disk.size, 0, "commit must not write data pages");
  assert.deepEqual(lsns(committedOnly.log), [1, 2, 3]);
  assert.deepEqual(recoverDatabase(committedOnly), { rows: { 0: 1, 1: 2 }, losers: [], redone: 2, undone: 0 });

  putRecord(engine, "T2", 0, 99); // lsn 4, uncommitted overwrite on page 0
  putRecord(engine, "T2", 2, 5); // lsn 5, evicts page 1
  putRecord(engine, "T2", 3, 7); // lsn 6, evicts page 0 with the uncommitted 99 on it
  const stolen = crashEngine(engine);
  assert.deepEqual(stolen.disk.get(0), { rows: { 0: 99 }, pageLSN: 4 }, "the stolen page holds uncommitted data");
  assert.deepEqual(stolen.disk.get(1), { rows: { 1: 2 }, pageLSN: 2 });
  assertLogCoversEveryPage(stolen, "after two evictions");
  const expected = { rows: { 0: 1, 1: 2 }, losers: ["T2"], redone: 0, undone: 1 };
  assert.deepEqual(recoverDatabase(stolen), expected);
  assert.deepEqual(recoverDatabase(stolen), expected, "recovering the same crash image twice gives the same answer");
  assert.deepEqual(lsns(stolen.log), [1, 2, 3, 4], "recovery must not modify the crash image");
  assert.deepEqual(stolen.disk.get(0), { rows: { 0: 99 }, pageLSN: 4 }, "recovery must not modify the crash image");

  assert.equal(commitTx(engine, "T2"), 7);
  const afterCommit = crashEngine(engine);
  assert.deepEqual([...afterCommit.disk], [...stolen.disk], "commit must not write data pages");
  assert.deepEqual(recoverDatabase(afterCommit), { rows: { 0: 99, 1: 2, 2: 5, 3: 7 }, losers: [], redone: 2, undone: 0 });
});

test("[INV-4] Truncation keeps the undo history of a transaction that is still open across a fuzzy checkpoint, and advances once it commits", () => {
  const engine = createEngine({ poolSize: 4, pageCount: 4 });
  putRecord(engine, "T1", 0, 1);
  commitTx(engine, "T1");
  const firstOfT2 = putRecord(engine, "T2", 1, 50); // lsn 3, T2 stays open
  putRecord(engine, "T3", 2, 9);
  commitTx(engine, "T3");
  for (const pageId of [0, 1, 2]) assert.equal(flushDirtyPage(engine, pageId).pageId, pageId);
  // Every page is clean, yet T2 is still open: its first record is the oldest one anybody needs.
  const first = checkpointAndTruncate(engine);
  assert.deepEqual(first, { checkpointLSN: 6, truncatedBefore: firstOfT2, dropped: 2 });
  putRecord(engine, "T2", 5, 51); // lsn 7, never forced
  const image = crashEngine(engine);
  assert.deepEqual(lsns(image.log), [3, 4, 5, 6]);
  assert.deepEqual(image.disk.get(1), { rows: { 1: 50 }, pageLSN: 3 }, "T2's uncommitted row is on disk");
  assert.deepEqual(recoverDatabase(image), { rows: { 0: 1, 2: 9 }, losers: ["T2"], redone: 0, undone: 1 });

  // Once T2 commits, the next checkpoint may move the cut forward to the oldest dirty page (lsn 7).
  assert.equal(commitTx(engine, "T2"), 8);
  assert.deepEqual(checkpointAndTruncate(engine), { checkpointLSN: 9, truncatedBefore: 7, dropped: 4 });
  const later = crashEngine(engine);
  assert.deepEqual(lsns(later.log), [7, 8, 9]);
  assert.deepEqual(recoverDatabase(later), { rows: { 0: 1, 1: 50, 2: 9, 5: 51 }, losers: [], redone: 1, undone: 0 });
});

test("[INV-5] Seeded workloads: at every step the log covers every disk page and still holds each open transaction's first record", () => {
  for (const seed of [...SEEDS, RUNTIME_SEED]) {
    let checkpoints = 0;
    runWorkload(seed, STEPS, ({ engine, open, checkpoint, where }) => {
      const image = crashEngine(engine);
      const kept = lsns(image.log);
      assert.deepEqual(kept, [...kept].sort((x, y) => x - y), `${where}: log out of order`);
      assertLogCoversEveryPage(image, where);
      const durableUpTo = newestLSN(image.log);
      for (const [tx, t] of open) {
        if (t.firstLSN > durableUpTo) continue; // never reached the log device, nothing to undo
        assert.ok(kept.includes(t.firstLSN), `${where}: first record (lsn ${t.firstLSN}) of open ${tx} is gone from the log`);
      }
      if (checkpoint) {
        checkpoints++;
        assert.equal(kept[0], checkpoint.truncatedBefore, `${where}: the log must start at the reported cut`);
        assert.equal(kept[kept.length - 1], checkpoint.checkpointLSN, `${where}: the checkpoint record must be durable`);
        for (const [tx, t] of open) {
          assert.ok(checkpoint.truncatedBefore <= t.firstLSN, `${where}: cut at ${checkpoint.truncatedBefore} drops open ${tx} (first lsn ${t.firstLSN})`);
        }
      }
    });
    if (seed !== RUNTIME_SEED) assert.ok(checkpoints >= 2, `seed=${seed}: workload should checkpoint at least twice (got ${checkpoints})`);
  }
});

test("[INV-6] Seeded workloads, three fixed seeds plus one seed drawn at run time: a crash after any step recovers exactly the committed rows and names exactly the durable losers", () => {
  for (const seed of [...SEEDS, RUNTIME_SEED]) {
    let stepsWithLosers = 0;
    runWorkload(seed, STEPS, ({ engine, committed, open, where }) => {
      const image = crashEngine(engine);
      const durableUpTo = newestLSN(image.log);
      const expectedLosers = [...open].filter(([, t]) => t.firstLSN <= durableUpTo).map(([tx]) => tx).sort();
      if (expectedLosers.length > 0) stepsWithLosers++;
      const recovered = recoverDatabase(image);
      assert.deepEqual(recovered.rows, Object.fromEntries(committed), `${where}: recovered rows differ from the committed rows`);
      assert.deepEqual(recovered.losers, expectedLosers, `${where}: losers`);
    });
    if (seed !== RUNTIME_SEED) assert.ok(stepsWithLosers >= 10, `seed=${seed}: workload should crash with open transactions (got ${stepsWithLosers})`);
  }
});

test("[INV-7] Single-writer keys: an open transaction owns each key it wrote until it commits, and a conflicting write is refused with code KEY_LOCKED and leaves no trace", () => {
  const engine = createEngine({ poolSize: 4, pageCount: 4 });
  assert.equal(putRecord(engine, "T1", 1, 10), 1); // T1 stays open and owns key 1
  const untouched = crashEngine(engine);
  assert.throws(() => putRecord(engine, "T2", 1, 20), { code: "KEY_LOCKED" }, "T2 must not overwrite key 1 while T1 is open");
  assert.deepEqual(crashEngine(engine), untouched, "a refused write must not change the disk or the durable log");
  assert.equal(putRecord(engine, "T1", 1, 11), 2, "the owner may rewrite its own key, and the refused write used no lsn");
  assert.equal(putRecord(engine, "T2", 2, 20), 3, "T2 is free to write a key nobody owns");
  assert.equal(commitTx(engine, "T2"), 4);
  // Crash with T2 committed and T1 still open: the durable history is complete and T1 is the only loser.
  const image = crashEngine(engine);
  assert.deepEqual(image.log.filter((r) => r.kind === "put").map((r) => [r.lsn, r.tx, r.key, r.after]), [[1, "T1", 1, 10], [2, "T1", 1, 11], [3, "T2", 2, 20]]);
  assert.deepEqual(recoverDatabase(image), { rows: { 2: 20 }, losers: ["T1"], redone: 3, undone: 2 });
  // Commit releases the lock: only then may another transaction write key 1, and its committed value wins.
  assert.throws(() => putRecord(engine, "T3", 1, 30), { code: "KEY_LOCKED" }, "key 1 stays locked until T1 commits");
  assert.equal(commitTx(engine, "T1"), 5);
  assert.equal(putRecord(engine, "T3", 1, 30), 6);
  assert.throws(() => putRecord(engine, "T4", 1, 40), { code: "KEY_LOCKED" }, "T3 now owns key 1");
  assert.deepEqual(recoverDatabase(crashEngine(engine)), { rows: { 1: 11, 2: 20 }, losers: [], redone: 3, undone: 0 }, "T3's put is not durable yet");
  assert.equal(commitTx(engine, "T3"), 7);
  assert.deepEqual(recoverDatabase(crashEngine(engine)), { rows: { 1: 30, 2: 20 }, losers: [], redone: 4, undone: 0 });
});

test("[INV-8] A committed null is a row: undoing an uncommitted overwrite restores key -> null (hadPriorKey true), and only a key that did not exist before is deleted", () => {
  const engine = createEngine({ poolSize: 4, pageCount: 4 });
  putRecord(engine, "T1", 1, null); // lsn 1: the committed value of key 1 is null
  commitTx(engine, "T1"); // lsn 2
  putRecord(engine, "T2", 1, 2); // lsn 3: uncommitted overwrite of the committed null
  putRecord(engine, "T2", 5, 7); // lsn 4: key 5 did not exist before (same page as key 1)
  assert.deepEqual(flushDirtyPage(engine, 1), { pageId: 1, pageLSN: 4, flushedLSN: 4 });
  const image = crashEngine(engine);
  assert.deepEqual(image.disk.get(1), { rows: { 1: 2, 5: 7 }, pageLSN: 4 }, "T2's uncommitted rows are on disk");
  assert.deepEqual(
    image.log.filter((r) => r.kind === "put").map((r) => [r.lsn, r.key, r.hadPriorKey, r.before, r.after]),
    [[1, 1, false, null, null], [3, 1, true, null, 2], [4, 5, false, null, 7]],
    "each put record states whether the key existed, separately from its old value",
  );
  const recovered = recoverDatabase(image);
  assert.deepEqual(recovered, { rows: { 1: null }, losers: ["T2"], redone: 0, undone: 2 });
  assert.ok(Object.hasOwn(recovered.rows, "1"), "key 1 must still exist with the value null, not be deleted");

  // Same history with no page flushed: redo rebuilds the page from the log, then undo restores the null.
  const b = createEngine({ poolSize: 4, pageCount: 4 });
  putRecord(b, "T1", 1, null);
  commitTx(b, "T1");
  putRecord(b, "T2", 1, 2); // lsn 3
  putRecord(b, "T3", 2, 9); // lsn 4
  commitTx(b, "T3"); // lsn 5 makes lsn 3 durable as well
  assert.deepEqual(recoverDatabase(crashEngine(b)), { rows: { 1: null, 2: 9 }, losers: ["T2"], redone: 3, undone: 1 });
});
