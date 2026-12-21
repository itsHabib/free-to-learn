// Each check calls the named export with the arguments in order.
export const cases = [
  { title: "[INV-1] M1. A future update is early and a drawn update is shown", checks: [
    { fn: "waiting", args: [{tick: 40, received: 44, drawn: 44}, 39], expected: "early" },
    { fn: "waiting", args: [{tick: 40, received: 44, drawn: 44}, 44], expected: "shown" },
    { fn: "waiting", args: [{tick: 40, received: 40, drawn: 44}, 45], expected: "shown" }
  ] },
  { title: "[INV-2] M1. The same frozen picture can have a different cause on each screen", checks: [
    { fn: "waiting", args: [{tick: 40, received: 44, drawn: 44}, 42], expected: "update" },
    { fn: "waiting", args: [{tick: 40, received: 40, drawn: 44}, 42], expected: "frame" }
  ] },
  { title: "[INV-3] M1. A wait switches exactly at the receipt and drawing times", checks: [
    { fn: "waiting", args: [{tick: 4, received: 7, drawn: 9}, 4], expected: "update" },
    { fn: "waiting", args: [{tick: 4, received: 7, drawn: 9}, 7], expected: "frame" },
    { fn: "waiting", args: [{tick: 4, received: 7, drawn: 9}, 9], expected: "shown" },
    { fn: "waiting", args: [{tick: 5, received: 5, drawn: 5}, 5], expected: "shown" }
  ] },
  { title: "[INV-4] M2. Receipt cannot move the displayed clock by itself", checks: [
    { fn: "shownAt", args: [[{tick: 39, received: 39, drawn: 39}, {tick: 40, received: 44, drawn: 44}], 42], expected: 39 },
    { fn: "shownAt", args: [[{tick: 39, received: 39, drawn: 39}, {tick: 40, received: 40, drawn: 44}], 42], expected: 39 },
    { fn: "shownAt", args: [[{tick: 1, received: 1, drawn: 3}], 2], expected: 0 },
    { fn: "shownAt", args: [[], 42], expected: 0 }
  ] },
  { title: "[INV-5] M2. A late old picture cannot undo a newer visible state", checks: [
    {
      fn: "shownAt",
      args: [[{tick: 44, received: 44, drawn: 44}, {tick: 43, received: 43, drawn: 44}, {tick: 40, received: 44, drawn: 44}], 44],
      expected: 44
    },
    {
      fn: "shownAt",
      args: [[{tick: 7, received: 8, drawn: 9}, {tick: 5, received: 7, drawn: 10}, {tick: 10, received: 11, drawn: 12}], 10],
      expected: 7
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
