import test from "node:test";
import assert from "node:assert/strict";
import { CallTable, DispatchTrap } from "./solution.mjs";

function link(functionTypes = [0, 1]) {
  const pair = { params: ["i32", "i64"], results: ["i64", "i32"] };
  const types = [
    pair,
    { params: ["i32", "i64"], results: ["i64", "i32"] },
    { params: ["i64", "i32"], results: ["i64", "i32"] },
    { params: ["i32", "i64"], results: ["i32", "i64"] },
    { params: ["i32"], results: ["i64", "i32"] },
    { params: ["i32", "i64"], results: ["i64"] },
    { params: ["i32", "i64", "i32"], results: ["i64", "i32"] },
    { params: ["i32", "i64"], results: ["i64", "i32", "i64"] },
    { params: ["i32"], results: ["i64", "i64", "i32"] },
  ];
  const calls = [];
  const functions = functionTypes.map(typeIndex => ({
    typeIndex,
    invoke(count, weight) {
      calls.push(typeIndex);
      return [weight + BigInt(count), count];
    },
  }));
  const table = new CallTable({ types, functions, slots: [1, 0, null] });
  return { table, calls };
}

test("[INV-1] A same-entry call invokes exactly the function in the selected slot", () => {
  const { table, calls } = link();
  assert.deepEqual(table.call(1, 0, 6, 9n), [15n, 6]);
  assert.deepEqual(table.call(0, 1, 2, 7n), [9n, 2]);
  assert.deepEqual(calls, [1, 0]);
});

test("[INV-2] Equivalent parameter and result lists work across entries in both directions", () => {
  const { table, calls } = link();
  assert.deepEqual(table.call(0, 0, 6, 9n), [15n, 6]);
  assert.deepEqual(table.call(1, 1, 2, 7n), [9n, 2]);
  assert.deepEqual(calls, [1, 0]);
});

test("[INV-3] Changing the order or length of either list traps before invocation", () => {
  const { table, calls } = link();
  const mismatches = [
    [2, [9n, 6]], [3, [6, 9n]], [4, [6]], [5, [6, 9n]], [6, [6, 9n, 2]], [7, [6, 9n]], [8, [6]],
  ];
  for (const [index, args] of mismatches) {
    assert.throws(() => table.call(index, 0, ...args),
      error => error instanceof DispatchTrap && error.message === "signature mismatch");
  }
  assert.deepEqual(calls, []);
  const reordered = link([0, 3]);
  assert.throws(() => reordered.table.call(0, 0, 6, 9n),
    error => error instanceof DispatchTrap && error.message === "signature mismatch");
  assert.deepEqual(reordered.calls, []);
});

test("[INV-4] Empty and out-of-range slots keep their distinct lookup errors", () => {
  const { table, calls } = link();
  for (const [slot, message] of [[2, "empty slot"], [3, "slot out of range"]]) {
    assert.throws(() => table.call(0, slot, 6, 9n),
      error => error instanceof DispatchTrap && error.message === message);
  }
  assert.deepEqual(calls, []);
});
