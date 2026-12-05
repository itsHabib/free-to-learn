// Rung 5: fuzzy checkpoints. Redo starts at the oldest recLSN in the dirty page table.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { loadImpl, loadTrap, seededRandom, expectCaught } from './helpers.mjs';

const FILE = 'rung-05-checkpoint.mjs';
const { label, mod: impl } = await loadImpl(FILE);
const trap = await loadTrap(FILE);

/** T1 changes A and commits; A stays dirty in memory. A checkpoint runs. T2 changes B and commits. Crash. */
function pageDirtiedBeforeCheckpoint(m) {
  const db = m.createDb({ A: 'A0', B: 'B0' });
  m.update(db, 'T1', 'A', 'A1');
  m.commit(db, 'T1');
  m.checkpoint(db);
  m.update(db, 'T2', 'B', 'B1');
  m.commit(db, 'T2');
  return db;
}

function checkCheckpointSnapshot(m) {
  const db = pageDirtiedBeforeCheckpoint(m);
  const end = db.log.find((r) => r.type === 'end-checkpoint');
  assert.deepEqual(end.dirtyPages, { A: 1 }, 'the checkpoint records A as dirty since LSN 1');
  assert.equal(db.disk.get('A').value, 'A0', 'a fuzzy checkpoint flushes no pages');
  assert.equal(db.master, 3, 'the master record points at the begin-checkpoint record');
}

function checkRedoFromOldestRecLSN(m) {
  const { disk, redoFrom } = m.recover(m.crash(pageDirtiedBeforeCheckpoint(m)));
  assert.equal(redoFrom, 1, `redo started at LSN ${redoFrom}, after the oldest dirty page's first change at LSN 1`);
  assert.equal(disk.get('A').value, 'A1', 'recovery lost a committed change made before the checkpoint');
  assert.equal(disk.get('B').value, 'B1');
}

function checkFlushedPagesAreSkipped(m) {
  const db = m.createDb({ A: 'A0', B: 'B0' });
  m.update(db, 'T1', 'A', 'A1');
  m.commit(db, 'T1');
  m.flushPage(db, 'A');
  m.checkpoint(db);
  m.update(db, 'T2', 'B', 'B1');
  m.commit(db, 'T2');
  const { disk, redoFrom } = m.recover(m.crash(db));
  assert.ok(redoFrom >= 3, 'with every older page flushed, redo may start at the checkpoint');
  assert.deepEqual([disk.get('A').value, disk.get('B').value], ['A1', 'B1']);
}

function checkLoserAcrossCheckpointIsUndone(m) {
  const db = m.createDb({ A: 'A0', B: 'B0' });
  m.update(db, 'T1', 'A', 'A-T1');
  m.flushPage(db, 'A'); // STEAL: the uncommitted change is on disk
  m.checkpoint(db);
  m.update(db, 'T2', 'B', 'B1');
  m.commit(db, 'T2');
  const { disk } = m.recover(m.crash(db));
  assert.equal(disk.get('A').value, 'A0', 'a transaction active at the checkpoint must be undone');
  assert.equal(disk.get('B').value, 'B1');
}

/** Seeded workloads with random flushes and checkpoints; recovery equals the committed truth. */
function checkRandomWorkloads(m) {
  const rand = seededRandom(5);
  const ids = ['P0', 'P1', 'P2', 'P3'];
  for (let run = 0; run < 40; run++) {
    const db = m.createDb(Object.fromEntries(ids.map((p) => [p, `${p}-0`])));
    const truth = new Map(ids.map((p) => [p, `${p}-0`]));
    for (let t = 0; t < 8; t++) {
      const p = ids[Math.floor(rand() * ids.length)];
      m.update(db, `T${run}-${t}`, p, `${p}-${t}`);
      m.commit(db, `T${run}-${t}`);
      truth.set(p, `${p}-${t}`);
      if (rand() < 0.3) m.flushPage(db, ids[Math.floor(rand() * ids.length)]);
      if (rand() < 0.3) m.checkpoint(db);
    }
    const { disk } = m.recover(m.crash(db));
    for (const [p, v] of truth) assert.equal(disk.get(p).value, v, `run ${run}: page ${p} lost a committed change`);
  }
}

describe(`rung 5 properties: ${label}`, () => {
  test('a fuzzy checkpoint snapshots the dirty page table and flushes nothing', () => checkCheckpointSnapshot(impl));
  test('redo starts at the oldest recLSN and restores a pre-checkpoint change', () => checkRedoFromOldestRecLSN(impl));
  test('pages flushed before the checkpoint need no early redo', () => checkFlushedPagesAreSkipped(impl));
  test('a transaction active at the checkpoint is undone', () => checkLoserAcrossCheckpointIsUndone(impl));
  test('40 seeded workloads with random flushes and checkpoints recover every committed change', () => checkRandomWorkloads(impl));
});

describe('rung 5 trap is caught (src/traps/rung-05-checkpoint.mjs)', () => {
  test('trap passes when every older page was flushed (why the easy test misses it)', () => {
    checkCheckpointSnapshot(trap);
    checkFlushedPagesAreSkipped(trap);
    checkLoserAcrossCheckpointIsUndone(trap);
  });
  test('redo from the checkpoint skips the change to page A', () => {
    expectCaught(checkRedoFromOldestRecLSN, trap, /redo started at LSN 3/);
    const { disk } = trap.recover(trap.crash(pageDirtiedBeforeCheckpoint(trap)));
    assert.equal(disk.get('A').value, 'A0', "the trap loses T1's committed change");
  });
  test('seeded workloads catch the trap', () => {
    expectCaught(checkRandomWorkloads, trap, /lost a committed change/);
  });
});
