// Each check calls the named export with the arguments in order.
export const cases = [
  { title: "[INV-1] M3. A cell as wide as the radius needs one offset each way", checks: [
    { fn: "reach", args: [{radius: 48, cell: 48}], expected: 1 },
    { fn: "reach", args: [{radius: 48, cell: 96}], expected: 1 },
    { fn: "nearby", args: [{points: [{id: 7, x: 12, y: 3}], self: 7, radius: 48, cell: 48}], expected: {ids: [], tested: 0} }
  ] },
  { title: "[INV-2] M3. Round partial reach up to a whole cell", checks: [
    { fn: "reach", args: [{radius: 48, cell: 24}], expected: 2 },
    { fn: "reach", args: [{radius: 50, cell: 24}], expected: 3 },
    { fn: "reach", args: [{radius: 96, cell: 24}], expected: 4 },
    { fn: "reach", args: [{radius: 1, cell: 96}], expected: 1 },
    { fn: "reach", args: [{radius: 49, cell: 24}], expected: 3 },
    { fn: "reach", args: [{radius: 12, cell: 48}], expected: 1 }
  ] },
  { title: "[INV-3] M3. A close fish can be two or three columns away", checks: [
    {
      fn: "nearby",
      args: [{points: [{id: 7, x: 23, y: 23}, {id: 6, x: 48, y: 23}, {id: 5, x: 23, y: 71}, {id: 8, x: 70, y: 70}, {id: 4, x: 72, y: 23}, {id: 1, x: 5, y: 5}, {id: 9, x: 0, y: 120}], self: 7, radius: 48, cell: 24}],
      expected: {ids: [1, 5, 6], tested: 4}
    },
    {
      fn: "nearby",
      args: [{points: [{id: 7, x: 23, y: 23}, {id: 6, x: 48, y: 23}, {id: 5, x: 23, y: 71}, {id: 8, x: 70, y: 70}, {id: 4, x: 72, y: 23}, {id: 1, x: 5, y: 5}, {id: 9, x: 0, y: 120}], self: 7, radius: 50, cell: 24}],
      expected: {ids: [1, 4, 5, 6], tested: 5}
    }
  ] },
  { title: "[INV-4] M3. A corner candidate still needs a circle test", checks: [
    {
      fn: "nearby",
      args: [{points: [{id: 7, x: 23, y: 23}, {id: 6, x: 48, y: 23}, {id: 5, x: 23, y: 71}, {id: 8, x: 70, y: 70}, {id: 4, x: 72, y: 23}, {id: 1, x: 5, y: 5}, {id: 9, x: 0, y: 120}], self: 7, radius: 48, cell: 48}],
      expected: {ids: [1, 5, 6], tested: 5}
    },
    {
      fn: "nearby",
      args: [{points: [{id: 7, x: 23, y: 23}, {id: 6, x: 48, y: 23}, {id: 5, x: 23, y: 71}, {id: 8, x: 70, y: 70}, {id: 4, x: 72, y: 23}, {id: 1, x: 5, y: 5}, {id: 9, x: 0, y: 120}], self: 7, radius: 48, cell: 96}],
      expected: {ids: [1, 5, 6], tested: 6}
    }
  ] },
  { title: "[INV-5] M3. The watcher can sit in a later cell with two neighbours sharing a position", checks: [
    {
      fn: "nearby",
      args: [{points: [{id: 7, x: 80, y: 80}, {id: 11, x: 80, y: 80}, {id: 3, x: 80, y: 80}, {id: 13, x: 32, y: 80}, {id: 8, x: 32, y: 32}, {id: 1, x: 2, y: 2}], self: 7, radius: 48, cell: 24}],
      expected: {ids: [3, 11, 13], tested: 4}
    }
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
