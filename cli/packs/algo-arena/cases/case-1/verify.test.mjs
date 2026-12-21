// Each check calls the named export with the arguments in order.
export const cases = [
  { title: "[INV-1] M1. Ordinary ground and quiet status logs emit zero rewards or alerts", checks: [
    { fn: "scoreEdge", args: [[]], expected: 0 },
    { fn: "scoreEdge", args: [[".", ".", "."]], expected: 0 },
    { fn: "scoreExcursion", args: [[".", "."]], expected: 0 },
    { fn: "deduplicateAlerts", args: [["OK", "OK", "OK"]], expected: [] }
  ] },
  { title: "[INV-2] M1. Stepping onto a single pad or single outage fires once on entry", checks: [
    { fn: "scoreEdge", args: [[".", "A", "."]], expected: 1 },
    { fn: "scoreExcursion", args: [[".", "A", "."]], expected: 1 },
    { fn: "deduplicateAlerts", args: [["OK", "PAPER_OUT", "OK"]], expected: [{ beat: 1, code: "PAPER_OUT" }] }
  ] },
  { title: "[INV-3] M1. Standing still on a glowing pad pays only on the entering beat", checks: [
    { fn: "scoreEdge", args: [["A", "A", "A", "A", "A"]], expected: 1 },
    { fn: "scoreEdge", args: [["A", "B", "B", "A"]], expected: 3 },
    { fn: "scoreExcursion", args: [["A", "A", "A", "A", "A"]], expected: 1 },
    { fn: "deduplicateAlerts", args: [["PAPER_OUT", "PAPER_OUT", "PAPER_OUT"]], expected: [{ beat: 0, code: "PAPER_OUT" }] }
  ] },
  { title: "[INV-4] M2. Returning to ground resets the excursion set for legitimate return trips", checks: [
    { fn: "scoreExcursion", args: [["A", ".", "A"]], expected: 2 },
    { fn: "scoreExcursion", args: [["A", "A", ".", "A", ".", "B"]], expected: 3 },
    { fn: "deduplicateAlerts", args: [["PAPER_OUT", "PAPER_OUT", "OK", "PAPER_OUT"]], expected: [
      { beat: 0, code: "PAPER_OUT" },
      { beat: 3, code: "PAPER_OUT" }
    ] }
  ] },
  { title: "[INV-5] M2. Pacing between adjacent pads without touching ground pays once per pad", checks: [
    { fn: "scoreEdge", args: [["A", "B", "A", "B"]], expected: 4 },
    { fn: "scoreExcursion", args: [["A", "B", "A", "B"]], expected: 2 },
    { fn: "scoreExcursion", args: [["A", "B", "A", ".", "B", "A"]], expected: 4 },
    { fn: "deduplicateAlerts", args: [["PAPER_OUT", "JAM", "PAPER_OUT", "OK", "JAM"]], expected: [
      { beat: 0, code: "PAPER_OUT" },
      { beat: 1, code: "JAM" },
      { beat: 4, code: "JAM" }
    ] }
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
