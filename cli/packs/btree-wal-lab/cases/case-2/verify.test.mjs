import test from "node:test";
import assert from "node:assert/strict";
import { createDb, update, commit, flushPage, crash, recover } from "./solution.mjs";

// T2 commits. T1 (4 updates) and T3 (2 updates) are still running when the power fails.
// Page A is stolen to disk mid-flight, so the platter holds uncommitted changes.
function workload() {
  const db = createDb();
  update(db, "T1", "A", 100); // lsn 1
  update(db, "T2", "A", 7); // lsn 2
  update(db, "T1", "B", -40); // lsn 3
  update(db, "T3", "C", 9); // lsn 4
  update(db, "T2", "B", 3); // lsn 5
  commit(db, "T2"); // lsn 6
  update(db, "T1", "C", 25); // lsn 7
  update(db, "T3", "A", -11); // lsn 8
  flushPage(db, "A");
  update(db, "T1", "A", 60); // lsn 9
  return db;
}

const LOSER_UPDATES = 6;
const EXPECTED = { A: 7, B: 3, C: 0 };

function values(disk) {
  const out = {};
  for (const id of ["A", "B", "C"]) out[id] = disk.get(id)?.value ?? 0;
  return out;
}

function cloneDisk(disk) {
  return new Map([...disk].map(([id, p]) => [id, { ...p }]));
}

test("[INV-1] one crash: committed changes are on disk and every running transaction is rolled back", () => {
  const state = crash(workload());
  assert.deepEqual(values(state.disk), { A: 96, B: 0, C: 0 }, "the stolen page should hold uncommitted data before recovery");
  const result = recover(state);
  assert.equal(result.crashed, false);
  assert.equal(result.compensations, LOSER_UPDATES);
  assert.deepEqual(values(state.disk), EXPECTED);
  const ended = state.log.filter((r) => r.type === "end").map((r) => r.txn).sort();
  assert.deepEqual(ended, ["T1", "T3"]);
});

test("[INV-2] recovery that already finished is a no-op: no new log records, no page changes", () => {
  const state = crash(workload());
  recover(state);
  const logLength = state.log.length;
  const disk = cloneDisk(state.disk);
  const again = recover(state);
  assert.equal(again.crashed, false);
  assert.equal(again.compensations, 0);
  assert.equal(state.log.length, logLength);
  assert.deepEqual(state.disk, disk);
});

test("[INV-3] a power cut after k compensation records, for every k, still recovers to the uninterrupted result", () => {
  for (let k = 0; k <= LOSER_UPDATES; k++) {
    const state = crash(workload());
    const first = recover(state, { crashAfter: k });
    assert.equal(first.crashed, k < LOSER_UPDATES, `crashAfter=${k}`);
    const second = recover(state);
    assert.equal(second.crashed, false);
    assert.deepEqual(values(state.disk), EXPECTED, `pages after a cut at k=${k} then a full recovery`);
  }
});

test("[INV-4] a crash loop compensates each loser update exactly once and the log stops growing", () => {
  const state = crash(workload());
  let rounds = 0;
  let result;
  do {
    result = recover(state, { crashAfter: 1 });
    rounds++;
  } while (result.crashed && rounds < 20);
  assert.equal(result.crashed, false, `recovery never finished after ${rounds} restarts`);
  assert.ok(rounds <= LOSER_UPDATES, `took ${rounds} restarts for ${LOSER_UPDATES} loser updates`);
  const clrs = state.log.filter((r) => r.type === "clr");
  assert.equal(clrs.length, LOSER_UPDATES);
  const perTxn = {};
  for (const r of clrs) perTxn[r.txn] = (perTxn[r.txn] ?? 0) + 1;
  assert.deepEqual(perTxn, { T1: 4, T3: 2 });
  assert.deepEqual(values(state.disk), EXPECTED);
});

test("[INV-5] redo repeats history: compensation records are replayed onto page images that missed them", () => {
  const state = crash(workload());
  const beforeRecovery = cloneDisk(state.disk);
  recover(state);
  // The log (compensations and end records included) is durable, but every page write
  // made during that recovery is lost with the cache.
  state.disk = cloneDisk(beforeRecovery);
  const logLength = state.log.length;
  const result = recover(state);
  assert.equal(result.crashed, false);
  assert.equal(result.compensations, 0, "finished transactions must not be undone again");
  assert.equal(state.log.length, logLength);
  assert.deepEqual(values(state.disk), EXPECTED);
  for (const id of ["A", "B", "C"]) {
    const last = state.log.filter((r) => r.pageId === id).at(-1).lsn;
    assert.equal(state.disk.get(id).pageLSN, last, `pageLSN of ${id}`);
  }
});

// ---- Generated ledgers -------------------------------------------------------------------
// Each seed interleaves a different number of transactions over a different set of pages,
// commits some of them, steals pages to disk at random points, and leaves the rest running.
// The generator keeps its own books: expected balances count committed deltas only, and the
// LSN of every update is the generator's own count of records appended so far.

function prng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function generateLedger(seed) {
  const rand = prng(seed);
  const pick = (n) => Math.floor(rand() * n);
  const pages = Array.from({ length: 3 + pick(4) }, (_, i) => `P${i}`);
  const txns = Array.from({ length: 3 + pick(5) }, (_, i) => `X${i + 1}`);
  const db = createDb();
  const updates = new Map(txns.map((t) => [t, []])); // txn -> [{ lsn, pageId, delta }]
  const committed = new Set();
  let lsn = 0;
  const steps = 14 + pick(26);
  for (let step = 0; step < steps; step++) {
    const open = txns.filter((t) => !committed.has(t));
    const roll = rand();
    if (roll < 0.12 && open.length > 2) {
      const t = open[pick(open.length)];
      if (updates.get(t).length === 0) continue;
      commit(db, t);
      lsn++;
      committed.add(t);
    } else if (roll < 0.27) {
      flushPage(db, pages[pick(pages.length)]);
    } else {
      const t = open[pick(open.length)];
      const pageId = pages[pick(pages.length)];
      const delta = (1 + pick(90)) * (rand() < 0.5 ? -1 : 1);
      update(db, t, pageId, delta);
      lsn++;
      updates.get(t).push({ lsn, pageId, delta });
    }
  }
  const expected = Object.fromEntries(pages.map((id) => [id, 0]));
  const losers = new Map();
  for (const [t, list] of updates) {
    if (committed.has(t)) for (const u of list) expected[u.pageId] += u.delta;
    else if (list.length > 0) losers.set(t, list);
  }
  const loserUpdates = [...losers.values()].reduce((n, list) => n + list.length, 0);
  return { seed, db, pages, expected, losers, loserUpdates, committed: committed.size, records: lsn };
}

const LEDGERS = Array.from({ length: 48 }, (_, i) => 101 + i * 13);

function balances(disk, pages) {
  return Object.fromEntries(pages.map((id) => [id, disk.get(id)?.value ?? 0]));
}

// Every loser update is reversed by exactly one compensation record: same page, opposite
// delta, newest update first, and undoNextLSN names the loser's update before the reversed one.
function assertCompensatedOnce(ledger, log, note) {
  const clrs = log.filter((r) => r.type === "clr");
  assert.equal(clrs.length, ledger.loserUpdates, `${note}: compensation records in the log`);
  for (const [txn, list] of ledger.losers) {
    const mine = clrs.filter((r) => r.txn === txn);
    assert.equal(mine.length, list.length, `${note}: compensation records for ${txn}`);
    mine.forEach((clr, i) => {
      const reversed = list[list.length - 1 - i];
      const before = list[list.length - 2 - i];
      assert.equal(clr.pageId, reversed.pageId, `${note}: ${txn} compensation ${i} page`);
      assert.equal(clr.delta, -reversed.delta, `${note}: ${txn} compensation ${i} delta`);
      assert.equal(clr.undoNextLSN, before ? before.lsn : 0, `${note}: ${txn} compensation ${i} undoNextLSN`);
    });
    assert.equal(log.filter((r) => r.type === "end" && r.txn === txn).length, 1, `${note}: end records for ${txn}`);
  }
  const touched = new Set(log.filter((r) => r.type === "clr" || r.type === "end").map((r) => r.txn));
  assert.deepEqual([...touched].sort(), [...ledger.losers.keys()].sort(), `${note}: only losers are undone`);
}

function assertSettled(ledger, state, note) {
  assert.deepEqual(balances(state.disk, ledger.pages), ledger.expected, `${note}: balances`);
  assertCompensatedOnce(ledger, state.log, note);
  const logLength = state.log.length;
  const disk = cloneDisk(state.disk);
  const again = recover(state);
  assert.equal(again.crashed, false, note);
  assert.equal(again.compensations, 0, `${note}: a further recovery compensated again`);
  assert.equal(state.log.length, logLength, `${note}: a further recovery grew the log`);
  assert.deepEqual(state.disk, disk, `${note}: a further recovery changed pages`);
}

test("[INV-6] generated interleavings: one recovery leaves exactly the committed balances, one compensation record per loser update", () => {
  const shapes = new Set();
  let stolen = 0;
  for (const seed of LEDGERS) {
    const ledger = generateLedger(seed);
    assert.ok(ledger.committed >= 0 && ledger.losers.size >= 2, `seed ${seed}: generator must leave at least two losers`);
    shapes.add(`${ledger.committed}/${ledger.losers.size}/${ledger.loserUpdates}`);
    const state = crash(ledger.db);
    assert.equal(state.log.length, ledger.records, `seed ${seed}: one log record per update and commit`);
    for (const list of ledger.losers.values()) {
      for (const u of list) {
        const r = state.log[u.lsn - 1];
        assert.deepEqual([r.type, r.pageId, r.delta], ["update", u.pageId, u.delta], `seed ${seed}: log record ${u.lsn}`);
      }
    }
    if (JSON.stringify(balances(state.disk, ledger.pages)) !== JSON.stringify(ledger.expected)) stolen++;
    const result = recover(state);
    assert.equal(result.crashed, false);
    assert.equal(result.compensations, ledger.loserUpdates, `seed ${seed}: compensations reported`);
    assertSettled(ledger, state, `seed ${seed}`);
  }
  assert.ok(shapes.size >= 12, `generator produced only ${shapes.size} distinct ledger shapes`);
  assert.ok(stolen >= 12, `only ${stolen} ledgers crashed with pages that needed repair`);
});

test("[INV-7] generated interleavings: a power cut after any number of compensation records, then a second cut, ends at the same balances", () => {
  for (const seed of LEDGERS) {
    const total = generateLedger(seed).loserUpdates;
    for (let k = 0; k <= total; k++) {
      const ledger = generateLedger(seed);
      const state = crash(ledger.db);
      const first = recover(state, { crashAfter: k });
      assert.equal(first.crashed, k < total, `seed ${seed}, cut after ${k}`);
      const second = recover(state, { crashAfter: (seed + k) % 3 });
      const third = second.crashed ? recover(state) : second;
      assert.equal(third.crashed, false, `seed ${seed}, cut after ${k}`);
      assert.equal(first.compensations + second.compensations + (second.crashed ? third.compensations : 0), total,
        `seed ${seed}, cut after ${k}: compensations summed over the restarts`);
      assertSettled(ledger, state, `seed ${seed}, cut after ${k}`);
    }
  }
  // Losing every page write made during recovery (the log survives) changes nothing either.
  for (const seed of LEDGERS.slice(0, 12)) {
    const ledger = generateLedger(seed);
    const state = crash(ledger.db);
    const beforeRecovery = cloneDisk(state.disk);
    recover(state, { crashAfter: 1 + (seed % 3) });
    state.disk = cloneDisk(beforeRecovery);
    recover(state);
    state.disk = cloneDisk(beforeRecovery);
    const logLength = state.log.length;
    const replay = recover(state); // redo alone has to rebuild every page from the log
    assert.equal(replay.compensations, 0, `seed ${seed}: finished transactions were undone again`);
    assert.equal(state.log.length, logLength, `seed ${seed}: replay grew the log`);
    assertSettled(ledger, state, `seed ${seed}, page writes lost`);
  }
});
