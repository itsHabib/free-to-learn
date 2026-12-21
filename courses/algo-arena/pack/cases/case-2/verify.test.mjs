// Each check calls the named export with the arguments in order.
export const cases = [
  { title: "[INV-1] M3. Orders within available stock and an empty line serve immediately", checks: [
    { fn: "canServeNow", args: [4, 0, 2], expected: true },
    { fn: "canServeNow", args: [2, 0, 2], expected: true },
    { fn: "runPizzaCounter", args: [5, [
      { type: "ORDER", guest: "Mia", slices: 3 },
      { type: "ORDER", guest: "Leo", slices: 2 }
    ]], expected: { stock: 0, served: ["Mia", "Leo"], waiting: [] } }
  ] },
  { title: "[INV-2] M3. A single waiting order stays queued until baking covers its slices", checks: [
    { fn: "runPizzaCounter", args: [1, [
      { type: "ORDER", guest: "Mia", slices: 3 }
    ]], expected: { stock: 1, served: [], waiting: ["Mia"] } },
    { fn: "runPizzaCounter", args: [1, [
      { type: "ORDER", guest: "Mia", slices: 3 },
      { type: "BAKE", slices: 2 }
    ]], expected: { stock: 0, served: ["Mia"], waiting: [] } }
  ] },
  { title: "[INV-3] M3. Stock guard rejects every request that would drop slices below zero", checks: [
    { fn: "canServeNow", args: [2, 0, 3], expected: false },
    { fn: "canServeNow", args: [0, 0, 1], expected: false },
    { fn: "canServeNow", args: [3, 1, 1], expected: false }
  ] },
  { title: "[INV-4] M3. New small orders never jump ahead of a waiting guest in the FIFO line", checks: [
    { fn: "runPizzaCounter", args: [2, [
      { type: "ORDER", guest: "Mia", slices: 3 },
      { type: "ORDER", guest: "Leo", slices: 1 }
    ]], expected: { stock: 2, served: [], waiting: ["Mia", "Leo"] } },
    { fn: "runPizzaCounter", args: [2, [
      { type: "ORDER", guest: "Mia", slices: 3 },
      { type: "ORDER", guest: "Leo", slices: 1 },
      { type: "BAKE", slices: 1 }
    ]], expected: { stock: 0, served: ["Mia"], waiting: ["Leo"] } }
  ] },
  { title: "[INV-5] M3. A fresh oven tray drains every consecutive head-of-line order it can cover", checks: [
    { fn: "runPizzaCounter", args: [2, [
      { type: "ORDER", guest: "Mia", slices: 3 },
      { type: "ORDER", guest: "Leo", slices: 1 },
      { type: "BAKE", slices: 2 }
    ]], expected: { stock: 0, served: ["Mia", "Leo"], waiting: [] } },
    { fn: "runPizzaCounter", args: [0, [
      { type: "ORDER", guest: "Mia", slices: 2 },
      { type: "ORDER", guest: "Zoe", slices: 2 },
      { type: "ORDER", guest: "Sam", slices: 4 },
      { type: "BAKE", slices: 5 }
    ]], expected: { stock: 1, served: ["Mia", "Zoe"], waiting: ["Sam"] } }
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
