// Rung 4: analysis, redo, undo with compensation records; a second crash during undo.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { loadImpl, loadTrap, expectCaught } from './helpers.mjs';

const FILE = 'rung-04-recovery.mjs';
const { label, mod: impl } = await loadImpl(FILE);
const trap = await loadTrap(FILE);

/**
 * T1 adds 5 to A and commits. T2 adds 3 to A and 4 to B. T3 adds 10 to B. Then the power fails.
 * STEAL put every change on disk except T3's. Correct result: A = 5, B = 0.
 */
function scenario() {
  const log = [
    { lsn: 1, type: 'update', txn: 'T1', pageId: 'A', delta: 5, prevLSN: null },
    { lsn: 2, type: 'update', txn: 'T2', pageId: 'A', delta: 3, prevLSN: null },
    { lsn: 3, type: 'commit', txn: 'T1', prevLSN: 1 },
    { lsn: 4, type: 'update', txn: 'T2', pageId: 'B', delta: 4, prevLSN: 2 },
    { lsn: 5, type: 'update', txn: 'T3', pageId: 'B', delta: 10, prevLSN: null },
  ];
  const disk = new Map([['A', { value: 8, pageLSN: 2 }], ['B', { value: 4, pageLSN: 4 }]]);
  return { disk, log };
}
const UNDO_STEPS = 3;

function values(disk) {
  return { A: disk.get('A').value, B: disk.get('B').value };
}

function checkSingleCrash(m) {
  const state = scenario();
  assert.equal(m.recover(state).crashed, false);
  assert.deepEqual(values(state.disk), { A: 5, B: 0 }, 'one recovery must keep T1 and erase T2 and T3');
}

function checkAnalysis(m) {
  const txns = m.analyze(scenario().log);
  assert.equal(txns.get('T1').status, 'committed');
  assert.deepEqual(txns.get('T2'), { lastLSN: 4, status: 'running' });
  assert.deepEqual(txns.get('T3'), { lastLSN: 5, status: 'running' });
}

/** Crash after every possible number of undo steps, then recover again. The result must not change. */
function checkCrashDuringUndo(m) {
  for (let k = 0; k <= UNDO_STEPS; k++) {
    const state = scenario();
    m.recover(state, { crashAfter: k });
    m.recover(state);
    assert.deepEqual(values(state.disk), { A: 5, B: 0 }, `power cut after ${k} undo steps, then recovery: wrong pages`);
  }
}

function checkRepeatedCrashes(m) {
  const state = scenario();
  for (let i = 0; i < 4; i++) m.recover(state, { crashAfter: 1 });
  m.recover(state);
  assert.deepEqual(values(state.disk), { A: 5, B: 0 }, 'four power cuts during undo, then recovery: wrong pages');
}

function checkLogShape(m) {
  const state = scenario();
  m.recover(state, { crashAfter: 2 });
  m.recover(state);
  const clrs = state.log.filter((r) => r.type === 'clr');
  assert.equal(clrs.length, UNDO_STEPS, 'each undone update gets exactly one CLR, even across a crash');
  for (const c of clrs) {
    const target = c.undoNextLSN === null ? null : state.log[c.undoNextLSN - 1];
    assert.ok(target === null || (target.txn === c.txn && target.lsn < c.lsn), `CLR ${c.lsn} points at a bad undoNextLSN`);
  }
  const ended = state.log.filter((r) => r.type === 'end').map((r) => r.txn).sort();
  assert.deepEqual(ended, ['T2', 'T3'], 'every undone transaction ends with an end record');
}

describe(`rung 4 properties: ${label}`, () => {
  test('analysis finds the committed and the running transactions', () => checkAnalysis(impl));
  test('one crash: redo then undo leaves A = 5, B = 0', () => checkSingleCrash(impl));
  test('a power cut after any undo step, then recovery, gives the same pages', () => checkCrashDuringUndo(impl));
  test('repeated power cuts during undo never undo a change twice', () => checkRepeatedCrashes(impl));
  test('one CLR per undone update, each pointing back along its transaction', () => checkLogShape(impl));
});

describe('rung 4 trap is caught (src/traps/rung-04-recovery.mjs)', () => {
  test('trap passes analysis and the single-crash test (why one crash is not enough)', () => {
    checkAnalysis(trap);
    checkSingleCrash(trap);
  });
  test('a second crash during undo makes the trap undo a change twice', () => {
    // Step 1 undoes T3 (its only change), step 2 undoes T2's change to B; T2's change to A is still pending.
    expectCaught(checkCrashDuringUndo, trap, /power cut after 2 undo steps, then recovery: wrong pages/);
    const state = scenario();
    trap.recover(state, { crashAfter: 2 });
    assert.deepEqual(values(state.disk), { A: 8, B: 0 }, 'before the second crash the trap pages look right');
    trap.recover(state);
    assert.deepEqual(values(state.disk), { A: 5, B: 6 }, 'the trap replays T3 and reverts T2 on B a second time');
  });
  test('the log shape check sees no CLRs under the trap', () => {
    expectCaught(checkLogShape, trap, /exactly one CLR/);
  });
});
