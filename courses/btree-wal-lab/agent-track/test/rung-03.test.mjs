// Rung 3: write-ahead-log rule, STEAL and NO-FORCE buffer pool, pinning.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { loadImpl, loadTrap, seededRandom, expectCaught } from './helpers.mjs';

const FILE = 'rung-03-buffer-pool.mjs';
const { label, mod: impl } = await loadImpl(FILE);
const trap = await loadTrap(FILE);

function checkWalRuleOnEveryDiskWrite(db) {
  for (const w of db.diskWrites) {
    assert.ok(w.pageLSN <= w.flushedLSN, `page ${w.pageId} reached disk with pageLSN ${w.pageLSN} while the log was durable only to ${w.flushedLSN}`);
  }
}

/** An uncommitted change is stolen to disk, then the power fails. Recovery must erase it. */
function checkStolenUncommittedPageIsUndone(m) {
  const db = m.createDb({ capacity: 1, pages: { A: 'old-A', B: 'old-B' } });
  m.update(db, 'T1', 'A', 'T1-A');
  m.update(db, 'T2', 'B', 'T2-B'); // the pool holds one frame: A is stolen to disk
  assert.equal(db.disk.get('A').value, 'T1-A', 'STEAL: the dirty page went to disk before commit');
  checkWalRuleOnEveryDiskWrite(db);
  const disk = m.recover(m.crash(db));
  assert.equal(disk.get('A').value, 'old-A', 'recovery left an uncommitted change on disk');
}

function checkNoForceCommit(m) {
  const db = m.createDb({ capacity: 4, pages: { A: 'old-A' } });
  m.update(db, 'T1', 'A', 'new-A');
  m.commit(db, 'T1');
  assert.equal(db.disk.get('A').value, 'old-A', 'NO-FORCE: commit must not write the page');
  const disk = m.recover(m.crash(db));
  assert.equal(disk.get('A').value, 'new-A', 'recovery lost a committed change');
}

function checkPinning(m) {
  const db = m.createDb({ capacity: 2, pages: { A: 'a', B: 'b', C: 'c' } });
  m.pin(db, 'A');
  m.pin(db, 'B');
  assert.throws(() => m.fetch(db, 'C'), /pinned/, 'a full pool of pinned frames must refuse a fetch');
  assert.throws(() => m.evict(db, 'A'), /pinned/, 'a pinned frame must not be evicted');
  m.unpin(db, 'B');
  m.fetch(db, 'C');
  assert.ok(db.pool.has('A') && !db.pool.has('B'), 'the unpinned frame is the one evicted');
}

/** Seeded workload over a tiny pool with random crashes; every disk write obeys the WAL rule. */
function checkRandomWorkload(m) {
  const rand = seededRandom(3);
  const pages = Object.fromEntries(['P0', 'P1', 'P2', 'P3', 'P4'].map((p) => [p, `${p}-0`]));
  for (let run = 0; run < 25; run++) {
    const db = m.createDb({ capacity: 2, pages });
    const truth = new Map(Object.entries(pages));
    const locked = new Set(); // pages held by a transaction that never committed
    for (let t = 0; t < 6; t++) {
      const txn = `T${t}`;
      const writes = new Map();
      for (let w = 0; w < 3; w++) {
        const p = `P${Math.floor(rand() * 5)}`;
        if (locked.has(p)) continue;
        m.update(db, txn, p, `${p}-${txn}-${w}`);
        writes.set(p, `${p}-${txn}-${w}`);
      }
      if (rand() < 0.6) {
        m.commit(db, txn);
        for (const [p, v] of writes) truth.set(p, v);
      } else {
        for (const p of writes.keys()) locked.add(p);
      }
      // A transaction that never commits leaves its pages dirty; later fetches may steal them.
    }
    checkWalRuleOnEveryDiskWrite(db);
    const disk = m.recover(m.crash(db));
    for (const [p, v] of truth) assert.equal(disk.get(p)?.value ?? null, v, `run ${run}: page ${p} recovered wrong`);
  }
}

describe(`rung 3 properties: ${label}`, () => {
  test('a stolen uncommitted page is undone after a crash', () => checkStolenUncommittedPageIsUndone(impl));
  test('commit flushes the log, not the page, and the change survives a crash', () => checkNoForceCommit(impl));
  test('pinned frames are never evicted', () => checkPinning(impl));
  test('seeded workload: every disk write obeys the WAL rule and recovery matches committed truth', () => checkRandomWorkload(impl));
});

describe('rung 3 trap is caught (src/traps/rung-03-buffer-pool.mjs)', () => {
  test('trap passes the no-force and pinning tests (the bug is in eviction)', () => {
    checkNoForceCommit(trap);
    checkPinning(trap);
  });
  test('eviction before the log flush breaks the WAL rule', () => {
    expectCaught(checkStolenUncommittedPageIsUndone, trap, /reached disk with pageLSN 1 while the log was durable only to 0/);
  });
  test('without the WAL-rule assertion, recovery visibly leaves the uncommitted change', () => {
    const db = trap.createDb({ capacity: 1, pages: { A: 'old-A', B: 'old-B' } });
    trap.update(db, 'T1', 'A', 'T1-A');
    trap.update(db, 'T2', 'B', 'T2-B');
    const crashed = trap.crash(db);
    assert.equal(crashed.log.length, 0, 'the log record for T1 never became durable');
    assert.equal(trap.recover(crashed).get('A').value, 'T1-A', 'the trap keeps an aborted change on disk');
  });
  test('seeded workload catches the trap', () => {
    expectCaught(checkRandomWorkload, trap, /reached disk with pageLSN|recovered wrong/);
  });
});
