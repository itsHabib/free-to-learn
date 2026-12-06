import test from "node:test";
import assert from "node:assert/strict";
import { NurseryHeap } from "./solution.mjs";

function withOldOwners(count, leaveGaps = false) {
  const heap = new NurseryHeap();
  const owners = [];
  const garbage = [];
  for (let index = 0; index < count; index++) {
    if (leaveGaps && index % 2 === 0) garbage.push(heap.allocate());
    owners.push(heap.allocate());
  }
  const first = heap.minor(owners);
  assert.deepEqual(first.promoted, owners);
  assert.deepEqual(first.freed, garbage);
  return { heap, owners };
}

test("[INV-1] A rooted young chain is promoted and an isolated cycle is freed", () => {
  const heap = new NurseryHeap();
  const [root, child, a, b] = Array.from({ length: 4 }, () => heap.allocate());
  heap.write(root, "child", child);
  heap.write(a, "next", b);
  heap.write(b, "next", a);
  assert.deepEqual(heap.minor([root]), {
    promoted: [root, child], freed: [a, b], scannedOwners: [],
  });
});

test("[INV-2] Independent entries on one card retain both young subgraphs", () => {
  const { heap, owners } = withOldOwners(4);
  const a = heap.allocate();
  const b = heap.allocate();
  const body = heap.allocate();
  heap.write(a, "body", body);
  heap.write(owners[1], "payload", a);
  heap.write(owners[3], "payload", b);
  assert.deepEqual(heap.dirtyCards(), [0]);
  const { promoted, freed } = heap.minor(owners);
  assert.deepEqual(promoted, [a, b, body]);
  assert.deepEqual(freed, []);
});

test("[INV-3] Clearing one entry preserves its neighbor and frees the obsolete target", () => {
  const { heap, owners } = withOldOwners(4);
  const keep = heap.allocate();
  const discard = heap.allocate();
  heap.write(owners[3], "payload", keep);
  heap.write(owners[1], "payload", discard);
  heap.write(owners[1], "payload", null);
  const { freed } = heap.minor(owners);
  assert.deepEqual(freed, [discard]);
  assert.ok(heap.alive(keep));
  assert.deepEqual(heap.dirtyCards(), []);
  assert.deepEqual(heap.minor(owners).scannedOwners, []);
});

test("[INV-4] Scans cover dirty cards including the partial last card and skip clean cards", () => {
  for (const leaveGaps of [false, true]) {
    const { heap, owners } = withOldOwners(11, leaveGaps);
    const shared = heap.allocate();
    heap.write(owners[2], "first", shared);
    heap.write(owners[10], "last", shared);
    assert.deepEqual(heap.dirtyCards(), [0, 2]);
    const { scannedOwners, promoted } = heap.minor(owners);
    const expected = [...owners.slice(0, 4), ...owners.slice(8)];
    assert.deepEqual(scannedOwners.sort((a, b) => a - b), expected);
    assert.deepEqual(promoted, [shared]);
  }
});
