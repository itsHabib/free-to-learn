// Rung 5: generational nursery, promotion, and the card table for old -> young arrows.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { loadImpl, loadTrap, seededRandom, expectCaught } from './helpers.mjs';

const FILE = 'rung-05-generational.mjs';
const { label, mod: impl } = await loadImpl(FILE);
const trap = await loadTrap(FILE);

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

/** No live object may point at a freed one, and nothing reachable from a root may be freed. */
function assertHeapSound(heap, where) {
  for (const o of heap.objects.values()) {
    for (const child of o.fields) {
      if (child === null) continue;
      assert.ok(heap.objects.has(child), `${where}: object ${o.id} (${o.gen}) points at freed object ${child}`);
    }
  }
}

function oldObject(m, h) {
  const id = m.alloc(h);
  m.addRoot(h, id);
  m.minorGC(h);
  assert.equal(m.generationOf(h, id), m.OLD, 'a rooted survivor of a minor collection is promoted');
  return id;
}

function checkNurseryBasics(m) {
  const h = m.createHeap();
  const [r, kid, junk] = [m.alloc(h), m.alloc(h), m.alloc(h)];
  m.addRoot(h, r);
  m.writeField(h, r, 0, kid);
  const { freed } = m.minorGC(h);
  assert.deepEqual(freed, [junk], 'the unreachable newborn is freed');
  assert.equal(m.generationOf(h, kid), m.OLD, 'a young object reachable from a young root is promoted with it');
}

function checkCardMarking(m) {
  const h = m.createHeap();
  const old = oldObject(m, h);
  const old2 = oldObject(m, h);
  m.writeField(h, old, 0, old2);
  assert.deepEqual(m.dirtyCards(h), [], 'an old -> old store dirties no card');
  const young = m.alloc(h);
  const young2 = m.alloc(h);
  m.writeField(h, young, 0, young2);
  assert.deepEqual(m.dirtyCards(h), [], 'a young -> young store dirties no card');
  m.writeField(h, old, 1, young);
  assert.deepEqual(m.dirtyCards(h), [m.cardOf(h, old)], 'an old -> young store dirties exactly its card');
}

function checkOldToYoungSurvives(m) {
  const h = m.createHeap();
  const old = oldObject(m, h);
  const young = m.alloc(h);
  m.writeField(h, old, 0, young);
  m.minorGC(h);
  assert.ok(m.isAlive(h, young), "minor GC freed the old object's young child");
  assert.equal(m.getField(h, old, 0), young, 'the old object still points at its child');
  assertHeapSound(h, 'after one minor GC');
}

function checkCardsCleaned(m) {
  const h = m.createHeap();
  const old = oldObject(m, h);
  m.writeField(h, old, 0, m.alloc(h));
  m.minorGC(h);
  assert.deepEqual(m.dirtyCards(h), [], 'after promotion no old -> young arrow remains, so every card is clean');
}

function checkMajorFreesOldCycles(m) {
  const h = m.createHeap();
  const [a, b] = [oldObject(m, h), oldObject(m, h)];
  m.writeField(h, a, 0, b);
  m.writeField(h, b, 0, a);
  m.removeRoot(h, a);
  m.removeRoot(h, b);
  m.minorGC(h);
  assert.ok(m.isAlive(h, a), 'a minor collection never frees old objects');
  m.majorGC(h);
  assert.ok(!m.isAlive(h, a) && !m.isAlive(h, b), 'a major collection frees an abandoned old cycle');
}

function checkSeededWorkloads(m) {
  for (let seed = 1; seed <= 30; seed++) {
    const rand = seededRandom(seed);
    const h = m.createHeap();
    const live = () => [...reachableIds(h)];
    const pick = () => { const l = live(); return l[Math.floor(rand() * l.length)]; };
    for (let i = 0; i < 4; i++) m.addRoot(h, m.alloc(h));
    for (let op = 1; op <= 300; op++) {
      const r = rand();
      if (r < 0.35) m.writeField(h, pick(), Math.floor(rand() * 2), m.alloc(h));
      else if (r < 0.7) m.writeField(h, pick(), Math.floor(rand() * 2), rand() < 0.2 ? null : pick());
      else if (r < 0.75) m.addRoot(h, m.alloc(h));
      if (op % 7 === 0) m.minorGC(h);
      if (op % 61 === 0) m.majorGC(h);
      if (op % 7 !== 0 && op % 61 !== 0) continue;
      assertHeapSound(h, `seed ${seed} op ${op}`);
    }
  }
}

describe(`rung 5 properties (${label})`, () => {
  test('minor GC frees unreachable newborns and promotes survivors', () => checkNurseryBasics(impl));
  test('only an old -> young store dirties a card', () => checkCardMarking(impl));
  test("an old object's young child survives a minor GC", () => checkOldToYoungSurvives(impl));
  test('cards are clean after a minor GC', () => checkCardsCleaned(impl));
  test('major GC frees abandoned old cycles that minor GC must keep', () => checkMajorFreesOldCycles(impl));
  test('30 seeded workloads never leave a pointer to a freed object', () => checkSeededWorkloads(impl));
});

describe('rung 5 trap is caught (minor GC ignores the card table)', () => {
  test('the trap passes nursery, card-marking and major tests, so they alone miss it', () => {
    checkNurseryBasics(trap);
    checkCardMarking(trap);
    checkMajorFreesOldCycles(trap);
  });
  test("the trap frees an old object's young child", () => {
    expectCaught(checkOldToYoungSurvives, trap, /freed the old object's young child/);
  });
  test('the trap leaves old objects pointing at freed boxes in seeded workloads', () => {
    expectCaught(checkSeededWorkloads, trap, /points at freed object|not allocated/);
  });
});
