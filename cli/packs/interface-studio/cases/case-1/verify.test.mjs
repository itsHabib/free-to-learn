// Each check calls the named export with the arguments in order.
export const cases = [
  { title: "[INV-1] M1. Centre the shoulder while both edges fit", checks: [
    { fn: "frameStart", args: [500, 400, 1000], expected: 300 },
    { fn: "frameStart", args: [375, 250, 1000], expected: 250 },
    { fn: "frameStart", args: [960, 480, 1200], expected: 720 }
  ] },
  { title: "[INV-2] M1. Stop at the right edge of each picture", checks: [
    { fn: "frameStart", args: [880, 400, 1000], expected: 600 },
    { fn: "frameStart", args: [1050, 480, 1200], expected: 720 },
    { fn: "frameStart", args: [710, 200, 720], expected: 520 }
  ] },
  { title: "[INV-3] M1. A rewind cannot open a gap on the left", checks: [
    { fn: "frameStart", args: [150, 480, 1200], expected: 0 },
    { fn: "frameStart", args: [0, 150, 220], expected: 0 },
    { fn: "frameStart", args: [75, 150, 220], expected: 0 }
  ] },
  { title: "[INV-4] M1. Keep half units in an odd width", checks: [
    { fn: "frameStart", args: [252, 301, 640], expected: 101.5 },
    { fn: "frameStart", args: [525.75, 127, 650], expected: 462.25 }
  ] },
  { title: "[INV-5] M1. A view of the whole picture stays still", checks: [
    { fn: "frameStart", args: [35, 500, 500], expected: 0 },
    { fn: "frameStart", args: [495, 500, 500], expected: 0 }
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
