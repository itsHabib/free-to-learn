// Each check calls the named export with the arguments in order.
export const cases = [
  { title: "[INV-1] M1. A still board keeps its gap", checks: [
    { fn: "changeCm", args: [{before: 4, now: 4}], expected: 0 },
    { fn: "distanceAt", args: [[9, 9], 2], expected: 9 },
    { fn: "distanceAt", args: [[18, 10], 0], expected: 10 }
  ] },
  { title: "[INV-2] M1. A drop has the opposite sign to a rise", checks: [
    { fn: "changeCm", args: [{before: 18, now: 10}], expected: -8 },
    { fn: "changeCm", args: [{before: 2, now: 10}], expected: 8 },
    { fn: "changeCm", args: [{before: 12, now: 3}], expected: -9 }
  ] },
  { title: "[INV-3] M1. One step back recovers the recorded gap", checks: [
    { fn: "distanceAt", args: [[2, 10], -1], expected: 2 },
    { fn: "distanceAt", args: [[18, 10], -1], expected: 18 },
    { fn: "distanceAt", args: [[2.5, 7.25], -1], expected: 2.5 }
  ] },
  { title: "[INV-4] M1. After the freeze the tracks separate", checks: [
    { fn: "distanceAt", args: [[18, 10], 1], expected: 2 },
    { fn: "distanceAt", args: [[2, 10], 1], expected: 18 },
    { fn: "distanceAt", args: [[2, 10], 2], expected: 26 }
  ] },
  { title: "[INV-5] M1. A crossing keeps the depth of the projected miss", checks: [
    { fn: "distanceAt", args: [[18, 10], 2], expected: -6 },
    { fn: "distanceAt", args: [[16, 10], 2], expected: -2 },
    { fn: "distanceAt", args: [[15, 10], 2], expected: 0 },
    { fn: "distanceAt", args: [[12, 10], 2], expected: 6 }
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
