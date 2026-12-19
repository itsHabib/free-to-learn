// Each check calls the named export with the arguments in order.
export const cases = [
  { title: "[INV-1] M2. Use the window ruler for both ends of the line", checks: [
    { fn: "label", args: [770, 600, 400, 160], expected: { dot: 170, middle: 240 } },
    { fn: "label", args: [395.5, 275, 480, 125], expected: { dot: 120.5, middle: 190.5 } }
  ] },
  { title: "[INV-2] M2. A name that shifts left leaves the dot in place", checks: [
    { fn: "label", args: [880, 600, 400, 160], expected: { dot: 280, middle: 300 } },
    { fn: "label", args: [880, 600, 400, 240], expected: { dot: 280, middle: 260 } },
    { fn: "label", args: [1050, 720, 480, 201], expected: { dot: 330, middle: 359.5 } }
  ] },
  { title: "[INV-3] M2. Leave the left gap even when the dot is near zero", checks: [
    { fn: "label", args: [70, 70, 400, 160], expected: { dot: 0, middle: 100 } },
    { fn: "label", args: [120, 105, 450, 220], expected: { dot: 15, middle: 130 } }
  ] },
  { title: "[INV-4] M2. Move only an oversized name below the picture", checks: [
    { fn: "label", args: [790, 600, 400, 361], expected: { dot: 190, middle: null } },
    { fn: "label", args: [790, 600, 400, 360], expected: { dot: 190, middle: 200 } },
    { fn: "label", args: [60, 0, 90, 110], expected: { dot: 60, middle: null } }
  ] },
  { title: "[INV-5] M3. The near trunk begins at its left edge", checks: [
    { fn: "covered", args: [739.5, { left: 740, right: 820, inFront: true }], expected: false },
    { fn: "covered", args: [740, { left: 740, right: 820, inFront: true }], expected: true },
    { fn: "covered", args: [819.9, { left: 740, right: 820, inFront: true }], expected: true }
  ] },
  { title: "[INV-6] M3. The shoulder reappears at the far edge of the trunk", checks: [
    { fn: "covered", args: [820, { left: 740, right: 820, inFront: true }], expected: false },
    { fn: "covered", args: [30, { left: 10, right: 30, inFront: true }], expected: false },
    { fn: "covered", args: [17, { left: 10, right: 30, inFront: true }], expected: true }
  ] },
  { title: "[INV-7] M3. A tree behind the fox cannot hide the dot", checks: [
    { fn: "covered", args: [780, { left: 740, right: 820, inFront: false }], expected: false },
    { fn: "covered", args: [10, { left: 10, right: 30, inFront: false }], expected: false }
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
