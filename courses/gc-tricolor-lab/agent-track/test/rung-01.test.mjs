// Rung 1: heap graph and root set, naive reference counting, the cycle leak, and a cycle collector.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { loadImpl, loadTrap, expectCaught } from './helpers.mjs';

const FILE = 'rung-01-refcount.mjs';
const { label, mod: impl } = await loadImpl(FILE);
const trap = await loadTrap(FILE);

/** The true count of an object: one per root hold plus one per field that points at it. */
function trueCount(m, heap, id) {
  let n = heap.roots.get(id) ?? 0;
  for (const o of heap.objects.values()) n += o.fields.filter((f) => f === id).length;
  return n;
}

function checkCounts(m) {
  const h = m.createHeap();
  const a = m.alloc(h);
  const b = m.alloc(h);
  m.addRoot(h, a);
  m.setField(h, a, 0, b);
  m.setField(h, a, 1, b);
  assert.equal(m.refCount(h, a), 1, 'a root holds one count');
  assert.equal(m.refCount(h, b), 2, 'two fields pointing at b give it two counts');
  m.setField(h, a, 1, null);
  assert.equal(m.refCount(h, b), 1, 'overwriting a field gives its count back');
}

function checkAcyclicChainFreed(m) {
  const h = m.createHeap();
  const head = m.alloc(h);
  m.addRoot(h, head);
  let prev = head;
  for (let i = 0; i < 100_000; i++) {
    const next = m.alloc(h);
    m.setField(h, prev, 0, next);
    prev = next;
  }
  m.dropRoot(h, head);
  assert.equal(h.objects.size, 0, 'dropping the only root of a long chain frees every link');
  assert.equal(new Set(h.freedLog).size, h.freedLog.length, 'no object is freed twice');
}

function checkCycleLeaks(m) {
  const h = m.createHeap();
  const a = m.alloc(h);
  const b = m.alloc(h);
  const s = m.alloc(h);
  m.addRoot(h, a);
  m.addRoot(h, s);
  m.setField(h, a, 0, b);
  m.setField(h, b, 0, a);
  m.setField(h, s, 0, s);
  m.dropRoot(h, a);
  m.dropRoot(h, s);
  assert.ok(m.isAlive(h, a) && m.isAlive(h, b) && m.isAlive(h, s), 'reference counting cannot free a cycle');
  assert.equal(m.refCount(h, a), 1, 'each box in the abandoned pair still counts one arrow');
  assert.equal(m.refCount(h, s), 1, 'a box pointing at itself keeps a count of one');
  assert.deepEqual(m.leaked(h), [a, b, s], 'tracing from the roots finds all three leaked boxes');
}

/** Root L; abandoned pair A<->B with A->L; abandoned self-loop S with S->L; live chain R->C. */
function islandHeap(m) {
  const h = m.createHeap();
  const ids = {};
  for (const name of ['L', 'A', 'B', 'S', 'R', 'C']) ids[name] = m.alloc(h);
  const { L, A, B, S, R, C } = ids;
  m.addRoot(h, L);
  m.addRoot(h, R);
  m.setField(h, R, 0, C);
  m.addRoot(h, A);
  m.addRoot(h, S);
  m.setField(h, A, 0, B);
  m.setField(h, B, 0, A);
  m.setField(h, A, 1, L);
  m.setField(h, S, 0, S);
  m.setField(h, S, 1, L);
  m.dropRoot(h, A);
  m.dropRoot(h, S);
  return { h, ids };
}

function checkCollectorKeepsLive(m) {
  const { h, ids } = islandHeap(m);
  const { L, A, B, S, R, C } = ids;
  const freed = m.collectCycles(h);
  for (const [name, id] of Object.entries({ L, R, C })) {
    assert.ok(m.isAlive(h, id), `live object ${name} was freed by the cycle collector`);
  }
  assert.deepEqual([...freed].sort((x, y) => x - y), [A, B, S], 'exactly the leaked islands are freed');
  assert.equal(new Set(h.freedLog).size, h.freedLog.length, 'no object is freed twice');
  assert.equal(m.refCount(h, L), 1, 'L is left with only its root count');
}

function checkCountsTrueAfterCollect(m) {
  const { h } = islandHeap(m);
  m.collectCycles(h);
  for (const id of h.objects.keys()) {
    assert.equal(m.refCount(h, id), trueCount(m, h, id), `object ${id} has a wrong count after collection`);
  }
  assert.deepEqual(m.leaked(h), [], 'nothing unreachable is left');
}

describe(`rung 1 properties (${label})`, () => {
  test('counts follow roots and field writes', () => checkCounts(impl));
  test('dropping the root of a 100 000-link chain frees every link once', () => checkAcyclicChainFreed(impl));
  test('an abandoned pair and a self-loop leak under reference counting', () => checkCycleLeaks(impl));
  test('the cycle collector frees islands once and keeps every live object', () => checkCollectorKeepsLive(impl));
  test('every survivor has its true count after collection', () => checkCountsTrueAfterCollect(impl));
});

describe('rung 1 trap is caught (recursive decrement with no released mark)', () => {
  test('the trap reproduces the leak correctly, so leak tests alone miss it', () => {
    checkCounts(trap);
    checkCycleLeaks(trap);
  });
  test('the trap frees a live object pointed at by an abandoned cycle', () => {
    expectCaught(checkCollectorKeepsLive, trap, /live object L was freed/);
  });
  test('the trap leaves wrong counts behind', () => {
    expectCaught(checkCountsTrueAfterCollect, trap, /wrong count|not allocated|unreachable/);
  });
});
