import test from "node:test";
import assert from "node:assert/strict";
import { cheapestFiberRoute, shortestVaultEscape } from "./solution.mjs";

test("[INV-1] Open vault without locked doors reaches goal in shortest hop count", () => {
  const res = shortestVaultEscape({
    rooms: 4,
    roomKeys: [0, 0, 0, 0],
    edges: [
      [0, 1, 0],
      [1, 2, 0],
      [0, 2, 0],
      [2, 3, 0],
    ],
    goal: 3,
  });
  assert.deepEqual(res, {
    minSteps: 2,
    statePath: ["0:0", "2:0", "3:0"],
  });
});

test("[INV-2] Key pickup in Room 1 allows backtracking through Room 0 via lifted (room, keysMask) state", () => {
  const res = shortestVaultEscape({
    rooms: 4,
    roomKeys: [0, 1, 0, 0],
    edges: [
      [0, 1, 0],
      [1, 0, 0],
      [0, 2, 1],
      [2, 3, 0],
    ],
    goal: 3,
  });
  assert.deepEqual(res, {
    minSteps: 4,
    statePath: ["0:0", "1:1", "0:1", "2:1", "3:1"],
  });
});

test("[INV-3] Multi-key bitmask requirement (mask 3) merges key collection into product states", () => {
  const res = shortestVaultEscape({
    rooms: 5,
    roomKeys: [0, 1, 2, 0, 0],
    edges: [
      [0, 1, 0],
      [1, 0, 0],
      [0, 2, 1],
      [2, 0, 0],
      [0, 4, 3],
    ],
    goal: 4,
  });
  assert.equal(res.minSteps, 5);
  assert.deepEqual(res.statePath, ["0:0", "1:1", "0:1", "2:3", "0:3", "4:3"]);
});

test("[INV-4] Weighted min-heap Dijkstra beats 1-hop congested link and skips stale heap entries", () => {
  const res = cheapestFiberRoute({
    nodes: 5,
    edges: [
      [0, 4, 18],
      [0, 1, 2],
      [0, 2, 6],
      [1, 2, 2],
      [2, 3, 1],
      [3, 4, 1],
      [1, 4, 9],
    ],
    goal: 4,
  });
  assert.equal(res.minCost, 6);
  assert.deepEqual(res.path, [0, 1, 2, 3, 4]);
  assert.ok(res.staleSkips >= 2, `expected stale heap skips >= 2, got ${res.staleSkips}`);
});

test("[INV-5] Equal-cost weighted paths break ties by lexicographically smallest node sequence", () => {
  const res = cheapestFiberRoute({
    nodes: 5,
    edges: [
      [0, 2, 3],
      [2, 4, 3],
      [0, 1, 4],
      [1, 4, 2],
    ],
    goal: 4,
  });
  assert.equal(res.minCost, 6);
  assert.deepEqual(res.path, [0, 1, 4]);
});

test("[INV-6] Negative edge weights throw RangeError because popped finality requires w >= 0", () => {
  assert.throws(
    () =>
      cheapestFiberRoute({
        nodes: 3,
        edges: [
          [0, 1, 5],
          [0, 2, 2],
          [1, 2, -10],
        ],
        goal: 2,
      }),
    RangeError
  );
  assert.equal(
    cheapestFiberRoute({
      nodes: 3,
      edges: [[0, 1, 4]],
      goal: 2,
    }).minCost,
    null
  );
});
