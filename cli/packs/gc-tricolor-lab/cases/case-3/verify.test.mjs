import test from "node:test";
import assert from "node:assert/strict";
import { randomInt } from "node:crypto";
import {
  createHeap, allocateObject, setStackSlot, mutateField, startCycle,
  stepIncrementalMark, finishCycleAndSweep
} from "./solution.mjs";

function makePicker(seed) {
  let state = seed;
  return function pick(limit) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return (state >>> 9) % limit;
  };
}

function reachable(roots, edges) {
  const seen = new Set(roots);
  for (const owner of seen) {
    for (const child of edges[owner]) {
      if (child !== null) seen.add(child);
    }
  }
  return seen;
}

test("[INV-1] A drawing and its shared picture survive a quiet cycle", () => {
  const heap = createHeap([0, 2]);
  const drawing = allocateObject(heap, "drawing", 2);
  const tree = allocateObject(heap, "tree", 0);
  const closed = allocateObject(heap, "closed", 0);
  setStackSlot(heap, 1, 0, drawing);
  mutateField(heap, drawing, 0, tree);
  mutateField(heap, drawing, 1, tree);
  startCycle(heap);
  assert.deepEqual(stepIncrementalMark(heap, 0), { used: 0, done: false });
  assert.deepEqual(stepIncrementalMark(heap, 8), { used: 5, done: true });
  assert.deepEqual(finishCycleAndSweep(heap), {
    rows: [
      { handle: drawing, label: "drawing", slot: 0, fields: [tree, tree] },
      { handle: tree, label: "tree", slot: 1, fields: [] }
    ], freed: [closed]
  });
});

test("[INV-2] SATB retains the tree of an unread root through the current sweep", () => {
  for (const padding of [0, 2, 5]) {
    const heap = createHeap([padding, 1]);
    const layer = allocateObject(heap, "layer", 1);
    const bitmap = allocateObject(heap, "bitmap", 0);
    mutateField(heap, layer, 0, bitmap);
    setStackSlot(heap, 1, 0, layer);
    startCycle(heap);
    assert.deepEqual(stepIncrementalMark(heap, padding), { used: padding, done: false });
    setStackSlot(heap, 1, 0, null);
    const first = finishCycleAndSweep(heap);
    assert.deepEqual(first.rows.map(row => row.handle), [layer, bitmap]);
    startCycle(heap);
    assert.deepEqual(finishCycleAndSweep(heap).freed, [layer, bitmap]);
  }
});

test("[INV-3] Publication behind a scan cursor protects an entire picture", () => {
  for (const width of [2, 4, 9]) {
    const heap = createHeap([1]);
    const panel = allocateObject(heap, "panel", width);
    const asset = allocateObject(heap, "asset", 1);
    const tile = allocateObject(heap, "tile", 0);
    mutateField(heap, asset, 0, tile);
    setStackSlot(heap, 0, 0, panel);
    startCycle(heap);
    stepIncrementalMark(heap, 2);
    // A cache lends a weak handle while the row still exists.
    mutateField(heap, panel, 0, asset);
    assert.deepEqual(stepIncrementalMark(heap, width - 1), { used: width - 1, done: false });
    assert.deepEqual(stepIncrementalMark(heap, 2), { used: 2, done: true });
    const { rows } = finishCycleAndSweep(heap);
    assert.deepEqual(rows.map(row => row.handle), [panel, asset, tile]);
    assert.equal(rows[0].fields[0], asset);
  }
});

test("[INV-4] A handoff into a black panel survives detaching the old frame", () => {
  const heap = createHeap([1, 1]);
  const panel = allocateObject(heap, "panel", 1);
  const layer = allocateObject(heap, "layer", 1);
  const image = allocateObject(heap, "image", 1);
  const tile = allocateObject(heap, "tile", 0);
  mutateField(heap, layer, 0, image);
  mutateField(heap, image, 0, tile);
  setStackSlot(heap, 0, 0, panel);
  setStackSlot(heap, 1, 0, layer);
  startCycle(heap);
  stepIncrementalMark(heap, 3); // Panel black, layer grey, image white.
  mutateField(heap, panel, 0, image);
  setStackSlot(heap, 1, 0, null);
  mutateField(heap, layer, 0, null);
  assert.deepEqual(finishCycleAndSweep(heap).rows.map(row => row.handle),
                   [panel, layer, image, tile]);
  startCycle(heap);
  const next = finishCycleAndSweep(heap);
  assert.deepEqual(next.freed, [layer]);
  assert.deepEqual(next.rows.map(row => row.fields), [[image], [tile], []]);
});

test("[INV-5] Stable handles still resolve after two holes close", () => {
  const heap = createHeap([1]);
  const blank = allocateObject(heap, "closed tab", 0);
  const leaf = allocateObject(heap, "tree", 0);
  const discarded = allocateObject(heap, "old ink", 0);
  const book = allocateObject(heap, "book", 2);
  setStackSlot(heap, 0, 0, book);
  mutateField(heap, book, 1, leaf);
  startCycle(heap);
  const once = finishCycleAndSweep(heap);
  assert.deepEqual(once.freed, [blank, discarded]);
  assert.deepEqual(once.rows.map(row => [row.handle, row.slot]), [[leaf, 0], [book, 1]]);
  const owl = allocateObject(heap, "owl", 0);
  mutateField(heap, book, 1, owl);
  startCycle(heap);
  const twice = finishCycleAndSweep(heap);
  assert.deepEqual(twice.freed, [leaf]);
  assert.deepEqual(twice.rows.map(row => [row.label, row.fields]), [["book", [null, owl]], ["owl", []]]);
});

test("[INV-6] A write after a quiet slice can reopen marking", () => {
  const heap = createHeap([1]);
  const image = allocateObject(heap, "image", 1);
  const tile = allocateObject(heap, "tile", 0);
  mutateField(heap, image, 0, tile);
  startCycle(heap);
  assert.deepEqual(stepIncrementalMark(heap, 1), { used: 1, done: true });
  const stamp = allocateObject(heap, "stamp", 1);
  mutateField(heap, stamp, 0, image);
  setStackSlot(heap, 0, 0, stamp);
  assert.deepEqual(stepIncrementalMark(heap, 0), { used: 0, done: false });
  const kept = finishCycleAndSweep(heap).rows;
  assert.deepEqual(kept.map(row => [row.handle, row.fields]), [[image, [tile]], [tile, []], [stamp, [image]]]);
});

test("[INV-7] Seeded drawings match a walk over independent link lists", () => {
  for (let seed = 1; seed <= 25; seed++) {
    const pick = makePicker(seed);
    const heap = createHeap([2, 0, 1]);
    const sizes = Array.from({ length: 8 + pick(9) }, () => pick(4));
    const ids = sizes.map((n, i) => allocateObject(heap, "piece-" + i, n));
    assert.equal(new Set(ids).size, sizes.length);
    const edges = sizes.map(n => Array.from({ length: n }, () => pick(sizes.length)));
    edges.forEach((links, i) => links.forEach((to, slot) => mutateField(heap, ids[i], slot, ids[to])));
    const roots = [pick(ids.length), pick(ids.length), pick(ids.length)];
    setStackSlot(heap, 0, 0, ids[roots[0]]);
    setStackSlot(heap, 0, 1, ids[roots[1]]);
    setStackSlot(heap, 2, 0, ids[roots[2]]);
    const live = reachable(roots, edges);
    startCycle(heap);
    let spent = 0;
    let result;
    do {
      result = stepIncrementalMark(heap, 1 + pick(6));
      assert.ok(result.used > 0);
      spent += result.used;
      assert.ok(spent <= 3 + sizes.length * 3);
    } while (!result.done);
    assert.equal(spent, 3 + [...live].reduce((sum, i) => sum + Math.max(1, sizes[i]), 0));
    const expected = ids.flatMap((handle, i) => live.has(i)
      ? [{ handle, label: "piece-" + i, fields: edges[i].map(to => ids[to]) }] : []);
    const { rows, freed } = finishCycleAndSweep(heap);
    assert.deepEqual(rows, expected.map((row, slot) => ({ ...row, slot })));
    assert.deepEqual(freed, ids.filter((_, i) => !live.has(i)));
  }
});

test("[INV-8] Replacement retains the displaced branch and rejected writes leave it intact", () => {
  const heap = createHeap([1]);
  const cover = allocateObject(heap, "cover", 1);
  const sketch = allocateObject(heap, "sketch", 1);
  const line = allocateObject(heap, "line", 0);
  mutateField(heap, sketch, 0, line);
  mutateField(heap, cover, 0, sketch);
  setStackSlot(heap, 0, 0, cover);
  startCycle(heap);
  stepIncrementalMark(heap, 1);
  assert.throws(() => mutateField(heap, cover, 0, 1000), RangeError);
  assert.throws(() => setStackSlot(heap, 0, 1, sketch), RangeError);
  mutateField(heap, cover, 0, null);
  const { rows } = finishCycleAndSweep(heap);
  assert.deepEqual(rows.map(row => [row.label, row.fields]), [["cover", [null]], ["sketch", [line]], ["line", []]]);
  startCycle(heap);
  assert.deepEqual(finishCycleAndSweep(heap).freed, [sketch, line]);
});

test("[INV-9] Two sweeps match a graph walk across edits and a new allocation", t => {
  const seed = randomInt(1, 0x7fffffff);
  t.diagnostic(`seed=${seed}`);
  const pick = makePicker(seed);
  const heap = createHeap([2]);
  const pieceCount = 12 + pick(12);
  const edges = Array.from({ length: pieceCount }, () => [null, null]);
  const ids = edges.map((fields, i) => allocateObject(heap, `piece-${i}`, fields.length));
  function connect(owner, field, target) {
    mutateField(heap, ids[owner], field, ids[target]);
    edges[owner][field] = target;
  }

  // Only the two stack slots can reach the covers. The other pictures can share links or form cycles.
  const open = 0, closing = 1;
  const picture = () => 2 + pick(pieceCount - 2);
  for (let owner = 0; owner < pieceCount; owner++) {
    for (let field = 0; field < 2; field++) {
      if (pick(3) !== 0) connect(owner, field, picture());
    }
  }
  setStackSlot(heap, 0, 0, ids[open]);
  setStackSlot(heap, 0, 1, ids[closing]);
  const snapshot = reachable([open, closing], edges);

  startCycle(heap);
  stepIncrementalMark(heap, pick(5));
  setStackSlot(heap, 0, 1, null);
  const stamp = pieceCount;
  edges.push([null]);
  ids.push(allocateObject(heap, `piece-${stamp}`, 1));
  connect(stamp, 0, picture());
  stepIncrementalMark(heap, 1 + pick(4));
  connect(open, pick(2), picture());
  stepIncrementalMark(heap, 1 + pick(4));

  let allocated = ids.map((_, i) => i);
  function checkSweep(live) {
    const kept = allocated.filter(i => live.has(i));
    const freed = allocated.filter(i => !live.has(i)).map(i => ids[i]);
    const rows = kept.map((i, slot) => ({
      handle: ids[i], label: `piece-${i}`, slot,
      fields: edges[i].map(child => child === null ? null : ids[child])
    }));
    assert.deepEqual(finishCycleAndSweep(heap), { rows, freed });
    allocated = kept;
  }

  // This cycle also retains the new stamp and the target it acquired, even though no root holds it.
  const firstSweep = new Set([...snapshot, ...reachable([open, stamp], edges)]);
  checkSweep(firstSweep);
  startCycle(heap);
  stepIncrementalMark(heap, 1 + pick(5));
  checkSweep(reachable([open], edges));
});
