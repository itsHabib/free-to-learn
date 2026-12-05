// Rung 3: an incremental, work-budgeted collector and the colour rule for objects born mid-cycle.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { loadImpl, loadTrap, seededRandom, expectCaught } from './helpers.mjs';

const FILE = 'rung-03-incremental.mjs';
const { label, mod: impl } = await loadImpl(FILE);
const trap = await loadTrap(FILE);

function reachableIds(heap) {
  const seen = new Set([...heap.roots].filter((id) => heap.objects.has(id)));
  const queue = [...seen];
  while (queue.length > 0) {
    for (const child of heap.objects.get(queue.shift()).fields) {
      if (child === null || seen.has(child)) continue;
      seen.add(child);
      queue.push(child);
    }
  }
  return seen;
}

/** 100 objects: a rooted chain of 60 and an abandoned chain of 40. */
function chainHeap(m) {
  const h = m.createHeap();
  const ids = Array.from({ length: 100 }, () => m.alloc(h));
  m.addRoot(h, ids[0]);
  for (let i = 0; i < 59; i++) m.setField(h, ids[i], 0, ids[i + 1]);
  for (let i = 60; i < 99; i++) m.setField(h, ids[i], 0, ids[i + 1]);
  return { h, ids };
}

function checkBudget(m) {
  const { h, ids } = chainHeap(m);
  let slices = 0;
  do {
    const { work } = m.step(h, 3);
    assert.ok(work <= 3, `a slice did ${work} units of work with a budget of 3`);
    slices += 1;
  } while (m.phaseOf(h) !== m.IDLE);
  assert.ok(slices > 30, `the cycle should take many small slices, took ${slices}`);
  assert.equal(h.objects.size, 60, 'the abandoned chain is freed');
  assert.ok(ids.slice(0, 60).every((id) => m.isAlive(h, id)), 'the rooted chain survives');
}

function startAndScanRoots(m) {
  const { h } = chainHeap(m);
  m.step(h, 5);
  assert.equal(m.phaseOf(h), m.MARK, 'the cycle is part way through marking');
  return h;
}

function checkAllocDuringMark(m) {
  const h = startAndScanRoots(m);
  const fresh = m.alloc(h);
  m.addRoot(h, fresh);
  m.runToIdle(h, 4);
  assert.ok(m.isAlive(h, fresh), 'an object allocated and rooted during MARK was swept while live');
}

function checkAllocDuringSweep(m) {
  const { h } = chainHeap(m);
  while (m.phaseOf(h) !== m.SWEEP) m.step(h, 1);
  m.step(h, 10);
  const fresh = m.alloc(h);
  m.addRoot(h, fresh);
  m.runToIdle(h, 4);
  assert.ok(m.isAlive(h, fresh), 'an object allocated and rooted during SWEEP was swept while live');
  assert.equal(m.colorOf(h, fresh), m.WHITE, 'after the cycle a newborn is white like every survivor');
}

function checkFloatingGarbageIsBounded(m) {
  const h = startAndScanRoots(m);
  const temp = m.alloc(h);
  m.runToIdle(h, 4);
  m.runToIdle(h, 4);
  assert.ok(!m.isAlive(h, temp), 'an unrooted newborn must be freed by the next cycle at the latest');
}

/** Random allocation and rooting interleaved with one-unit slices; pointer stores only while idle. */
function checkSeededMutator(m) {
  for (let seed = 1; seed <= 25; seed++) {
    const rand = seededRandom(seed);
    const h = m.createHeap();
    const pick = () => [...h.objects.keys()][Math.floor(rand() * h.objects.size)];
    for (let i = 0; i < 5; i++) m.addRoot(h, m.alloc(h));
    for (let op = 0; op < 600; op++) {
      const r = rand();
      if (r < 0.25) m.alloc(h);
      else if (r < 0.4) m.addRoot(h, m.alloc(h));
      else if (r < 0.48 && h.roots.size > 3) m.removeRoot(h, [...h.roots][0]);
      else if (r < 0.75 && m.phaseOf(h) === m.IDLE) m.setField(h, pick(), Math.floor(rand() * 2), pick());
      else m.step(h, 1 + Math.floor(rand() * 3));
      for (const id of reachableIds(h)) assert.ok(m.isAlive(h, id), `seed ${seed} op ${op}: live object ${id} was freed`);
      for (const id of h.roots) assert.ok(m.isAlive(h, id), `seed ${seed} op ${op}: root ${id} was freed`);
    }
  }
}

describe(`rung 3 properties (${label})`, () => {
  test('no slice does more work than its budget, and the cycle still finishes', () => checkBudget(impl));
  test('an object born and rooted during MARK survives', () => checkAllocDuringMark(impl));
  test('an object born and rooted during SWEEP survives and ends white', () => checkAllocDuringSweep(impl));
  test('an unrooted newborn is freed by the next cycle', () => checkFloatingGarbageIsBounded(impl));
  test('25 seeded mutators never lose a root or a live object', () => checkSeededMutator(impl));
});

describe('rung 3 trap is caught (newborns white, late roots not shaded)', () => {
  test('the trap passes the budget test, so slice tests alone miss it', () => {
    checkBudget(trap);
  });
  test('the trap sweeps an object born during MARK', () => {
    expectCaught(checkAllocDuringMark, trap, /during MARK was swept while live/);
  });
  test('the trap sweeps an object born during SWEEP', () => {
    expectCaught(checkAllocDuringSweep, trap, /during SWEEP was swept while live/);
  });
  test('the trap loses roots under a seeded mutator', () => {
    expectCaught(checkSeededMutator, trap, /was freed/);
  });
});
