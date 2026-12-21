// Each check calls the named export with the arguments in order.
export const cases = [
  { title: "[INV-1] M5. Identical recordings have no first mismatch", checks: [
    { fn: "firstDifference", args: [{start: 12, before: [4, 5], after: [4, 5]}], expected: null },
    { fn: "missed", args: [{gaps: [12, 13, 18, 15], budget: 16}], expected: 1 }
  ] },
  { title: "[INV-2] M5. A same-state restore keeps the checkpoint and consumes no input", checks: [
    { fn: "replayInputs", args: [{start: 8, target: 8}], expected: [] },
    { fn: "rebuild", args: [{start: 3, target: 3, x: 19, steps: [7, 1, 2]}], expected: [19] },
    { fn: "replayInputs", args: [{start: 9, target: 9}], expected: [] }
  ] },
  { title: "[INV-3] M5. The last input leaves the state just before the target", checks: [
    {
      fn: "replayInputs",
      args: [{start: 12, target: 30}],
      expected: [12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29]
    },
    { fn: "replayInputs", args: [{start: 0, target: 1}], expected: [0] },
    { fn: "replayInputs", args: [{start: 5, target: 8}], expected: [5, 6, 7] },
    { fn: "replayInputs", args: [{start: 15, target: 18}], expected: [15, 16, 17] },
    { fn: "replayInputs", args: [{start: 0, target: 2}], expected: [0, 1] }
  ] },
  { title: "[INV-4] M5. A checkpoint uses absolute input numbers and includes the target", checks: [
    { fn: "rebuild", args: [{start: 2, target: 5, x: 10, steps: [40, 40, -3, 1, 0.5, 12]}], expected: [10, 7, 8, 8.5] },
    { fn: "rebuild", args: [{start: 0, target: 2, x: 2, steps: [1, -1]}], expected: [2, 3, 2] }
  ] },
  { title: "[INV-5] M5. A skipped push at input 17 first changes state 18", checks: [
    {
      fn: "rebuild",
      args: [{start: 12, target: 30, x: 647.921875, steps: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.140625, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]}],
      expected: [647.921875, 647.921875, 647.921875, 647.921875, 647.921875, 647.921875, 648.0625, 648.0625, 648.0625, 648.0625, 648.0625, 648.0625, 648.0625, 648.0625, 648.0625, 648.0625, 648.0625, 648.0625, 648.0625]
    },
    {
      fn: "firstDifference",
      args: [{start: 12, before: [647.921875, 647.921875, 647.921875, 647.921875, 647.921875, 647.921875, 648.0625, 648.0625, 648.0625, 648.0625, 648.0625, 648.0625, 648.0625, 648.0625, 648.0625, 648.0625, 648.0625, 648.0625, 648.0625], after: [647.921875, 647.921875, 647.921875, 647.921875, 647.921875, 647.921875, 647.921875, 647.921875, 647.921875, 647.921875, 647.921875, 647.921875, 647.921875, 647.921875, 647.921875, 647.921875, 647.921875, 647.921875, 647.921875]}],
      expected: 18
    }
  ] },
  { title: "[INV-6] M5. A bad checkpoint can disagree from the first state", checks: [
    { fn: "firstDifference", args: [{start: 9, before: [8, 9, 10], after: [9, 9, 10]}], expected: 9 },
    { fn: "firstDifference", args: [{start: 22, before: [3, 5, 6], after: [3, 5, 8]}], expected: 24 }
  ] },
  { title: "[INV-7] M4. Only frame gaps strictly beyond the budget are late", checks: [
    { fn: "missed", args: [{gaps: [15, 16, 16, 17, 33], budget: 16}], expected: 2 },
    { fn: "missed", args: [{gaps: [10, 10, 10], budget: 10}], expected: 0 },
    { fn: "missed", args: [{gaps: [], budget: 17}], expected: 0 },
    { fn: "missed", args: [{gaps: [17, 20, 20, 31], budget: 20}], expected: 1 },
    { fn: "missed", args: [{gaps: [21, 24, 18], budget: 20}], expected: 2 },
    { fn: "missed", args: [{gaps: [34, 33, 33.5], budget: 33.333333333333336}], expected: 2 },
    { fn: "missed", args: [{gaps: [], budget: 16}], expected: 0 }
  ] }
];

import test from "node:test";
import assert from "node:assert/strict";
import * as exercise from "./solution.mjs";

// Node and the browser use the same examples and a 1e-8 absolute tolerance.
function compare(actual, expected, message) {
  if (typeof expected === "number") {
    assert.ok(Number.isFinite(actual) && Math.abs(actual - expected) <= 1e-8,
      message + " expected " + expected + ", received " + String(actual));
    return;
  }
  if (expected === null || typeof expected !== "object") {
    assert.deepEqual(actual, expected, message);
    return;
  }
  assert.ok(actual && typeof actual === "object", message + " expected a result object or array");
  assert.equal(Array.isArray(actual), Array.isArray(expected), message + " check the result type");
  if (Array.isArray(expected)) {
    // If an item is missing or extra, show the actual values on each side.
    if (actual.length !== expected.length || Object.keys(actual).length !== expected.length ||
        expected.some((_, index) => !Object.hasOwn(actual, index))) {
      assert.deepEqual(actual, expected, message + " compare the two lists");
    }
  } else {
    assert.deepEqual(Object.keys(actual).sort(), Object.keys(expected).sort(), message + " check result fields");
  }
  for (const key of Object.keys(expected)) compare(actual[key], expected[key], message + "." + key);
}

for (const { title, checks } of cases) {
  test(title, () => {
    for (const { fn, args, expected } of checks) {
      const input = structuredClone(args);
      const request = fn + "(" + JSON.stringify(args).slice(1, -1) + ")";
      assert.equal(typeof exercise[fn], "function", "Keep the export " + fn);
      compare(exercise[fn](...input), expected, request);
      assert.deepEqual(input, args, request + " changed its inputs");
    }
  });
}
