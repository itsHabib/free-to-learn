// Each check calls the named export with the arguments in order.
export const cases = [
  { title: "[INV-1] M1. A short diagonal lies inside the circle", checks: [
    { fn: "isNeighbour", args: [{self: 17, id: 6, dx: 3, dy: -4, radius: 10}], expected: true },
    { fn: "isNeighbour", args: [{self: 17, id: 9, dx: 9, dy: 9, radius: 10}], expected: false },
    { fn: "isNeighbour", args: [{self: 17, id: 23, dx: 40, dy: 40, radius: 48}], expected: false }
  ] },
  { title: "[INV-2] M1. The boundary counts in either direction", checks: [
    { fn: "isNeighbour", args: [{self: 2, id: 8, dx: 30, dy: 40, radius: 50}], expected: true },
    { fn: "isNeighbour", args: [{self: 8, id: 2, dx: -30, dy: -40, radius: 50}], expected: true },
    { fn: "isNeighbour", args: [{self: 2, id: 8, dx: 30, dy: 41, radius: 50}], expected: false },
    { fn: "isNeighbour", args: [{self: 6, id: 1, dx: -30, dy: 40, radius: 50}], expected: true }
  ] },
  { title: "[INV-3] M1. Identity separates a second fish at the same spot from self", checks: [
    { fn: "isNeighbour", args: [{self: 8, id: 8, dx: 0, dy: 0, radius: 50}], expected: false },
    { fn: "isNeighbour", args: [{self: 8, id: 9, dx: 0, dy: 0, radius: 50}], expected: true },
    { fn: "isNeighbour", args: [{self: 3, id: 3, dx: 0, dy: 0, radius: 9}], expected: false },
    { fn: "isNeighbour", args: [{self: 3, id: 4, dx: 0, dy: 0, radius: 9}], expected: true }
  ] },
  { title: "[INV-4] M4. Both directions count and self checks disappear", checks: [
    { fn: "pairTests", args: [{count: 1}], expected: 0 },
    { fn: "pairTests", args: [{count: 2}], expected: 2 },
    { fn: "pairTests", args: [{count: 168}], expected: 28056 },
    { fn: "pairTests", args: [{count: 2048}], expected: 4192256 },
    { fn: "pairTests", args: [{count: 17}], expected: 272 }
  ] },
  { title: "[INV-5] M2. The rider contributions reverse the vertical speed of fish 17", checks: [
    { fn: "nextSpeed", args: [{speed: 0.3125, changes: [-0.046875, 0, -0.203125, -0.1875, 0, 0]}], expected: -0.125 },
    { fn: "nextSpeed", args: [{speed: 0.3125, changes: [-0.046875, 0, -0.203125, 0]}], expected: 0.0625 },
    { fn: "nextSpeed", args: [{speed: -1.5, changes: []}], expected: -1.5 }
  ] },
  { title: "[INV-6] M2. Limit once after summing all pushes", checks: [
    { fn: "nextSpeed", args: [{speed: 2.875, changes: [0.5]}], expected: 3 },
    { fn: "nextSpeed", args: [{speed: -2.75, changes: [-0.75]}], expected: -3 },
    { fn: "nextSpeed", args: [{speed: 2.875, changes: [0.5, -0.5]}], expected: 2.875 },
    { fn: "nextSpeed", args: [{speed: -2.875, changes: [-0.5, 0.5]}], expected: -2.875 },
    { fn: "nextSpeed", args: [{speed: 2.5, changes: [1, 1, -0.75]}], expected: 3 },
    { fn: "nextSpeed", args: [{speed: -2.75, changes: [-0.625]}], expected: -3 },
    { fn: "nextSpeed", args: [{speed: 2, changes: [2, -2]}], expected: 2 },
    { fn: "nextSpeed", args: [{speed: -1.25, changes: []}], expected: -1.25 }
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
