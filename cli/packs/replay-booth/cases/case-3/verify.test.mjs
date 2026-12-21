// Each check calls the named export with the arguments in order.
export const cases = [
  { title: "[INV-1] M1. A replay with no requested repairs keeps both delays", checks: [
    {
      fn: "repairRows",
      args: [[{tick: 40, received: 44, drawn: 44}, {tick: 41, received: 41, drawn: 44}], {}],
      expected: [{tick: 40, received: 44, drawn: 44}, {tick: 41, received: 41, drawn: 44}]
    },
    {
      fn: "repairRows",
      args: [[{tick: 5, received: 8, drawn: 10}], {frame: true, update: true}],
      expected: [{tick: 5, received: 5, drawn: 5}]
    }
  ] },
  { title: "[INV-2] M1. Fixing delivery preserves time spent waiting to draw", checks: [
    {
      fn: "repairRows",
      args: [[{tick: 5, received: 8, drawn: 10}, {tick: 10, received: 10, drawn: 14}], {update: true}],
      expected: [{tick: 5, received: 5, drawn: 7}, {tick: 10, received: 10, drawn: 14}]
    }
  ] },
  { title: "[INV-3] M1. Fixing drawing cannot display a row before receipt", checks: [
    {
      fn: "repairRows",
      args: [[{tick: 5, received: 8, drawn: 10}, {tick: 40, received: 44, drawn: 44}], {frame: true}],
      expected: [{tick: 5, received: 8, drawn: 8}, {tick: 40, received: 44, drawn: 44}]
    }
  ] },
  { title: "[INV-4] M5. The saved tick is never charged twice", checks: [
    {
      fn: "recover",
      args: [{checkpoint: {tick: 30, A: 4, B: 5}, limit: 10, moves: [{tick: 30, A: 4, B: 5}, {tick: 31, A: 3, B: 1}, {tick: 32, A: 2, B: 4}, {tick: 33, A: 3, B: 2}], views: {A: [{tick: 31, received: 31, drawn: 31}, {tick: 32, received: 34, drawn: 34}, {tick: 33, received: 34, drawn: 34}], B: [{tick: 31, received: 31, drawn: 31}, {tick: 32, received: 32, drawn: 32}, {tick: 33, received: 33, drawn: 35}]}, target: 30}],
      expected: {A: 4, B: 5, rank: null, shown: {A: 30, B: 30}}
    },
    {
      fn: "recover",
      args: [{checkpoint: {tick: 30, A: 4, B: 5}, limit: 10, moves: [{tick: 30, A: 4, B: 5}, {tick: 31, A: 3, B: 1}, {tick: 32, A: 2, B: 4}, {tick: 33, A: 3, B: 2}], views: {A: [{tick: 31, received: 31, drawn: 31}, {tick: 32, received: 34, drawn: 34}, {tick: 33, received: 34, drawn: 34}], B: [{tick: 31, received: 31, drawn: 31}, {tick: 32, received: 32, drawn: 32}, {tick: 33, received: 33, drawn: 35}]}, target: 31}],
      expected: {A: 7, B: 6, rank: null, shown: {A: 31, B: 31}}
    }
  ] },
  { title: "[INV-5] M5. Two screens can show different ticks for the same confirmed finish", checks: [
    {
      fn: "recover",
      args: [{checkpoint: {tick: 30, A: 4, B: 5}, limit: 10, moves: [{tick: 30, A: 4, B: 5}, {tick: 31, A: 3, B: 1}, {tick: 32, A: 2, B: 4}, {tick: 33, A: 3, B: 2}], views: {A: [{tick: 31, received: 31, drawn: 31}, {tick: 32, received: 34, drawn: 34}, {tick: 33, received: 34, drawn: 34}], B: [{tick: 31, received: 31, drawn: 31}, {tick: 32, received: 32, drawn: 32}, {tick: 33, received: 33, drawn: 35}]}, target: 32}],
      expected: {A: 9, B: 10, rank: "B", shown: {A: 31, B: 32}}
    },
    {
      fn: "recover",
      args: [{checkpoint: {tick: 30, A: 4, B: 5}, limit: 10, moves: [{tick: 30, A: 4, B: 5}, {tick: 31, A: 3, B: 1}, {tick: 32, A: 2, B: 4}, {tick: 33, A: 3, B: 2}], views: {A: [{tick: 31, received: 31, drawn: 31}, {tick: 32, received: 34, drawn: 34}, {tick: 33, received: 34, drawn: 34}], B: [{tick: 31, received: 31, drawn: 31}, {tick: 32, received: 32, drawn: 32}, {tick: 33, received: 33, drawn: 35}]}, target: 33}],
      expected: {A: 10, B: 10, rank: "B", shown: {A: 31, B: 32}}
    }
  ] },
  { title: "[INV-6] M5. Removing both screen delays leaves the winner unchanged", checks: [
    {
      fn: "recover",
      args: [{checkpoint: {tick: 30, A: 4, B: 5}, limit: 10, moves: [{tick: 30, A: 4, B: 5}, {tick: 31, A: 3, B: 1}, {tick: 32, A: 2, B: 4}, {tick: 33, A: 3, B: 2}], views: {A: [{tick: 31, received: 31, drawn: 31}, {tick: 32, received: 32, drawn: 32}, {tick: 33, received: 33, drawn: 33}], B: [{tick: 31, received: 31, drawn: 31}, {tick: 32, received: 32, drawn: 32}, {tick: 33, received: 33, drawn: 33}]}, target: 33}],
      expected: {A: 10, B: 10, rank: "B", shown: {A: 33, B: 33}}
    }
  ] },
  { title: "[INV-7] M5. A simultaneous crossing differs from a later catch-up", checks: [
    {
      fn: "recover",
      args: [{checkpoint: {tick: 30, A: 4, B: 5}, limit: 10, moves: [{tick: 31, A: 7, B: 6}], views: {A: [{tick: 31, received: 31, drawn: 31}, {tick: 32, received: 34, drawn: 34}, {tick: 33, received: 34, drawn: 34}], B: [{tick: 31, received: 31, drawn: 31}, {tick: 32, received: 32, drawn: 32}, {tick: 33, received: 33, drawn: 35}]}, target: 31}],
      expected: {A: 10, B: 10, rank: "tie", shown: {A: 31, B: 31}}
    },
    {
      fn: "recover",
      args: [{checkpoint: {tick: 30, A: 4, B: 5}, limit: 10, moves: [{tick: 31, A: 7, B: 3}, {tick: 32, A: 0, B: 2}], views: {A: [{tick: 31, received: 31, drawn: 31}, {tick: 32, received: 34, drawn: 34}, {tick: 33, received: 34, drawn: 34}], B: [{tick: 31, received: 31, drawn: 31}, {tick: 32, received: 32, drawn: 32}, {tick: 33, received: 33, drawn: 35}]}, target: 32}],
      expected: {A: 10, B: 10, rank: "A", shown: {A: 31, B: 32}}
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
