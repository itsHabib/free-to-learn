// Rung 2: iterative tri-color mark-sweep with an explicit worklist, correct across many cycles.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { loadImpl, loadTrap, seededRandom, expectCaught } from './helpers.mjs';

const FILE = 'rung-02-mark-sweep.mjs';
const { label, mod: impl } = await loadImpl(FILE);
const trap = await loadTrap(FILE);

/** Oracle: everything reachable from a root, by plain breadth-first search over fields. */
function reachableIds(heap) {
  const seen = new Set(heap.roots);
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

function checkFreesCycleKeepsLive(m) {
  const h = m.createHeap();
  const [r, a, b, x, y] = [m.alloc(h), m.alloc(h), m.alloc(h), m.alloc(h), m.alloc(h)];
  m.addRoot(h, r);
  m.setField(h, r, 0, a);
  m.setField(h, a, 0, b);
  m.setField(h, b, 0, a);
  m.setField(h, x, 0, y);
  m.setField(h, y, 0, x);
  const { freed } = m.collect(h);
  assert.deepEqual([...freed].sort((p, q) => p - q), [x, y], 'the abandoned pair is freed');
  assert.ok(m.isAlive(h, a) && m.isAlive(h, b), 'a live cycle survives');
}

function checkDeepList(m) {
  const h = m.createHeap();
  const head = m.alloc(h, 1);
  m.addRoot(h, head);
  let prev = head;
  for (let i = 0; i < 300_000; i++) {
    const next = m.alloc(h, 1);
    m.setField(h, prev, 0, next);
    prev = next;
  }
  try {
    m.collect(h);
  } catch (err) {
    throw new Error(`marking a 300 000-box list crashed: ${err.message}`);
  }
  assert.equal(h.objects.size, 300_001, 'every box in the list survives');
}

function checkSurvivorsReset(m) {
  const h = m.createHeap();
  const [r, a] = [m.alloc(h), m.alloc(h)];
  m.addRoot(h, r);
  m.setField(h, r, 0, a);
  m.collect(h);
  for (const id of h.objects.keys()) {
    assert.equal(m.colorOf(h, id), m.WHITE, `survivor ${id} was left ${m.colorOf(h, id)} after sweep`);
  }
}

function checkSecondCycleFreesOldSurvivor(m) {
  const h = m.createHeap();
  const [r, a] = [m.alloc(h), m.alloc(h)];
  m.addRoot(h, r);
  m.setField(h, r, 0, a);
  m.collect(h);
  m.setField(h, r, 0, null);
  m.collect(h);
  assert.ok(!m.isAlive(h, a), 'object made unreachable after cycle 1 is immortal');
}

function checkSecondCycleKeepsNewChild(m) {
  const h = m.createHeap();
  const r = m.alloc(h);
  m.addRoot(h, r);
  m.collect(h);
  const fresh = m.alloc(h);
  m.setField(h, r, 0, fresh);
  m.collect(h);
  assert.ok(m.isAlive(h, fresh), 'a new object reachable from an old survivor was freed');
}

function checkSeededAgainstOracle(m) {
  for (let seed = 1; seed <= 20; seed++) {
    const rand = seededRandom(seed);
    const h = m.createHeap();
    const pick = () => [...h.objects.keys()][Math.floor(rand() * h.objects.size)];
    for (let i = 0; i < 6; i++) m.addRoot(h, m.alloc(h));
    for (let round = 0; round < 12; round++) {
      for (let i = 0; i < 8; i++) m.alloc(h);
      for (let i = 0; i < 25; i++) m.setField(h, pick(), Math.floor(rand() * 2), rand() < 0.2 ? null : pick());
      const expected = reachableIds(h);
      m.collect(h);
      const alive = new Set(h.objects.keys());
      for (const id of expected) assert.ok(alive.has(id), `seed ${seed} round ${round}: reachable object ${id} was freed`);
      assert.equal(alive.size, expected.size, `seed ${seed} round ${round}: unreachable objects survived`);
    }
  }
}

describe(`rung 2 properties (${label})`, () => {
  test('frees an abandoned cycle and keeps a live one', () => checkFreesCycleKeepsLive(impl));
  test('marks a 300 000-box linked list without overflowing the stack', () => checkDeepList(impl));
  test('sweep turns every survivor back to white', () => checkSurvivorsReset(impl));
  test('cycle 2 frees an object that survived cycle 1 and then lost its arrow', () => checkSecondCycleFreesOldSurvivor(impl));
  test('cycle 2 keeps a new object reachable through an old survivor', () => checkSecondCycleKeepsNewChild(impl));
  test('20 seeded workloads of 12 cycles match a reachability oracle', () => checkSeededAgainstOracle(impl));
});

describe('rung 2 trap is caught (recursive mark, survivors never reset)', () => {
  test('the trap passes a single small collection, so one-cycle tests miss it', () => {
    checkFreesCycleKeepsLive(trap);
  });
  test('the trap overflows the stack on a deep list', () => {
    expectCaught(checkDeepList, trap, /crashed: Maximum call stack size exceeded/);
  });
  test('the trap leaves survivors black', () => {
    expectCaught(checkSurvivorsReset, trap, /left black after sweep/);
  });
  test('the trap makes old survivors immortal', () => {
    expectCaught(checkSecondCycleFreesOldSurvivor, trap, /immortal/);
  });
  test('the trap frees a live new object in cycle 2', () => {
    expectCaught(checkSecondCycleKeepsNewChild, trap, /was freed/);
  });
  test('the trap disagrees with the oracle', () => {
    expectCaught(checkSeededAgainstOracle, trap, /was freed|survived/);
  });
});
