// Each check calls the named export with the arguments in order.
export const cases = [
  { title: "[INV-1] M2. A calm patch and an unscaled drawing keep their readings", checks: [
    { fn: "period", args: [{spacing: 3, speed: 1}], expected: 3 },
    { fn: "height", args: [{swell: 10, ripple: 0}], expected: 10 },
    { fn: "slope", args: [{left: 0, right: 0, apart: 1}], expected: 0 },
    { fn: "pixels", args: [{width: 800, height: 600, scale: 1}], expected: 480000 }
  ] },
  { title: "[INV-2] M2. A faster train of crests shortens the wait", checks: [
    { fn: "period", args: [{spacing: 4, speed: 2}], expected: 2 },
    { fn: "period", args: [{spacing: 6, speed: 3}], expected: 2 },
    { fn: "period", args: [{spacing: 8, speed: 2}], expected: 4 },
    { fn: "period", args: [{spacing: 3, speed: 6}], expected: 0.5 }
  ] },
  { title: "[INV-3] M2. A dip and a crest can cancel", checks: [
    { fn: "height", args: [{swell: 16, ripple: -16}], expected: 0 },
    { fn: "height", args: [{swell: 16, ripple: 16}], expected: 32 },
    { fn: "height", args: [{swell: -8, ripple: 4}], expected: -4 },
    { fn: "height", args: [{swell: -4, ripple: -6}], expected: -10 }
  ] },
  { title: "[INV-4] M3. A line rising to the right has positive slope", checks: [
    { fn: "slope", args: [{left: 0, right: 0.2, apart: 2}], expected: 0.1 },
    { fn: "slope", args: [{left: 0.3, right: 0.1, apart: 0.5}], expected: -0.4 },
    { fn: "slope", args: [{left: -0.1, right: 0.1, apart: 1}], expected: 0.2 },
    { fn: "slope", args: [{left: 0.1, right: 0.1, apart: 0.1}], expected: 0 }
  ] },
  { title: "[INV-5] M3. Both supports contribute to the board’s rise", checks: [
    { fn: "riseMetres", args: [{nose: 16, tail: -16}], expected: 0.32 },
    { fn: "riseMetres", args: [{nose: 4, tail: 4}], expected: 0 },
    { fn: "riseMetres", args: [{nose: -8, tail: 12}], expected: -0.2 },
    { fn: "riseMetres", args: [{nose: 30, tail: 4}], expected: 0.26 }
  ] },
  { title: "[INV-6] M5. Drawing scale changes both dimensions", checks: [
    { fn: "pixels", args: [{width: 1200, height: 800, scale: 0.5}], expected: 240000 },
    { fn: "pixels", args: [{width: 800, height: 400, scale: 0.75}], expected: 180000 },
    { fn: "pixels", args: [{width: 400, height: 400, scale: 0.5}], expected: 40000 }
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
