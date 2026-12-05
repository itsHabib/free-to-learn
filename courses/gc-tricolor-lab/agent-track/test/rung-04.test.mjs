// Rung 4: Dijkstra insertion barrier and Yuasa snapshot-at-the-beginning deletion barrier.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { loadImpl, loadTrap, seededRandom, expectCaught } from './helpers.mjs';

const FILE = 'rung-04-barriers.mjs';
const { label, mod: impl } = await loadImpl(FILE);
const trap = await loadTrap(FILE);

function reachableIds(m, heap) {
  const seen = new Set(heap.roots);
  const queue = [...seen];
  while (queue.length > 0) {
    for (const child of m.edgesOf(heap, queue.shift())) {
      if (seen.has(child)) continue;
      seen.add(child);
      queue.push(child);
    }
  }
  return seen;
}

/**
 * The lost-object setup: roots B and G, G points at W. One slice scans B (black), leaving G grey
 * and W white. Then the program runs `B.slot = G.slot; G.slot = null` and the cycle finishes.
 */
function pointerSwap(m, barrier, kind) {
  const h = m.createHeap({ barrier });
  const [b, g, w] = [m.alloc(h, { elements: 1 }), m.alloc(h, { elements: 1 }), m.alloc(h, { elements: 1 })];
  const write = kind === 'field' ? (x, v) => m.writeField(h, x, 'f', v) : (x, v) => m.writeElement(h, x, 0, v);
  const read = kind === 'field' ? (x) => m.readField(h, x, 'f') : (x) => m.readElement(h, x, 0);
  write(g, w);
  m.addRoot(h, g);
  m.addRoot(h, b);
  m.step(h, 1);
  assert.deepEqual([m.colorOf(h, b), m.colorOf(h, g), m.colorOf(h, w)], [m.BLACK, m.GREY, m.WHITE], 'setup: B black, G grey, W white');
  write(b, read(g));
  write(g, null);
  m.runToIdle(h, 2);
  return { h, w, b, read };
}

function checkSwap(m, barrier, kind) {
  const { h, w, b, read } = pointerSwap(m, barrier, kind);
  assert.ok(m.isAlive(h, w), `${barrier} ${kind}: live object W was freed after the pointer swap`);
  assert.equal(read(b), w, 'B still points at W');
}

function checkStrongInvariant(m) {
  const rand = seededRandom(7);
  const h = m.createHeap({ barrier: 'dijkstra' });
  const ids = Array.from({ length: 30 }, () => m.alloc(h, { elements: 2 }));
  ids.slice(0, 4).forEach((id) => m.addRoot(h, id));
  for (let i = 0; i < 60; i++) m.writeField(h, ids[i % 30], 'f', ids[Math.floor(rand() * 30)]);
  m.startCycle(h);
  while (m.phaseOf(h) === m.MARK) {
    const live = [...reachableIds(m, h)];
    m.writeField(h, live[Math.floor(rand() * live.length)], 'f', live[Math.floor(rand() * live.length)]);
    m.step(h, 1);
    if (m.phaseOf(h) !== m.MARK) break;
    for (const id of h.objects.keys()) {
      if (m.colorOf(h, id) !== m.BLACK) continue;
      for (const child of m.edgesOf(h, id)) assert.notEqual(m.colorOf(h, child), m.WHITE, `black ${id} points at white ${child}`);
    }
  }
}

/** A hostile program: random stores of live pointers, including the swap, between one-unit slices. */
function checkHostileMutator(m, barrier) {
  for (let seed = 1; seed <= 30; seed++) {
    const rand = seededRandom(seed);
    const h = m.createHeap({ barrier });
    const ids = Array.from({ length: 24 }, () => m.alloc(h, { elements: 2 }));
    ids.slice(0, 3).forEach((id) => m.addRoot(h, id));
    for (let i = 0; i < 40; i++) m.writeField(h, ids[Math.floor(rand() * 24)], rand() < 0.5 ? 'f' : 'g', ids[Math.floor(rand() * 24)]);
    for (let i = 0; i < 20; i++) m.writeElement(h, ids[Math.floor(rand() * 24)], Math.floor(rand() * 2), ids[Math.floor(rand() * 24)]);
    for (let op = 0; op < 400; op++) {
      mutate(m, h, rand);
      m.step(h, 1);
      for (const id of reachableIds(m, h)) assert.ok(m.isAlive(h, id), `${barrier} seed ${seed} op ${op}: live object ${id} was freed`);
    }
  }
}

function mutate(m, h, rand) {
  const live = [...reachableIds(m, h)];
  const any = () => live[Math.floor(rand() * live.length)];
  const r = rand();
  if (r < 0.15) return m.writeField(h, any(), 'f', m.alloc(h, { elements: 2 }));
  const [x, y] = [any(), any()];
  if (r < 0.55) {
    m.writeField(h, x, 'f', m.readField(h, y, 'f'));
    return m.writeField(h, y, 'f', null);
  }
  m.writeElement(h, x, 0, m.readElement(h, y, 1));
  m.writeElement(h, y, 1, null);
}

describe(`rung 4 properties (${label})`, () => {
  test('without a barrier the pointer swap really loses W (the problem is real)', () => {
    const { h, w } = pointerSwap(impl, 'none', 'field');
    assert.ok(!impl.isAlive(h, w), 'with no barrier W should be freed; if not, the setup is wrong');
  });
  for (const barrier of ['dijkstra', 'yuasa']) {
    test(`${barrier}: the field swap keeps W alive`, () => checkSwap(impl, barrier, 'field'));
    test(`${barrier}: the array-slot swap keeps W alive`, () => checkSwap(impl, barrier, 'element'));
    test(`${barrier}: 30 hostile seeded programs never free a live object`, () => checkHostileMutator(impl, barrier));
  }
  test('dijkstra keeps the strong invariant: no black object points at a white one', () => checkStrongInvariant(impl));
});

describe('rung 4 trap is caught (grey without queueing, array stores unbarriered)', () => {
  test('the trap passes stores made while idle', () => {
    const h = trap.createHeap({ barrier: 'dijkstra' });
    const [a, b] = [trap.alloc(h), trap.alloc(h)];
    trap.addRoot(h, a);
    trap.writeField(h, a, 'f', b);
    trap.runToIdle(h, 3);
    assert.ok(trap.isAlive(h, b));
  });
  for (const barrier of ['dijkstra', 'yuasa']) {
    test(`${barrier} trap frees W on the field swap`, () => {
      expectCaught((m) => checkSwap(m, barrier, 'field'), trap, /live object W was freed/);
    });
    test(`${barrier} trap frees W on the array-slot swap`, () => {
      expectCaught((m) => checkSwap(m, barrier, 'element'), trap, /live object W was freed/);
    });
    test(`${barrier} trap fails the hostile programs`, () => {
      expectCaught((m) => checkHostileMutator(m, barrier), trap, /was freed|not allocated/);
    });
  }
});
