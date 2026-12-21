// Each check calls the named export with the arguments in order.
export const cases = [
  { title: "[INV-1] M3. Equal crossing ticks produce a tie", checks: [
    { fn: "winner", args: [13, 13], expected: "tie" },
    { fn: "winner", args: [241, 241], expected: "tie" }
  ] },
  { title: "[INV-2] M3. The earlier recorded crossing wins in either lane", checks: [
    { fn: "winner", args: [241, 238], expected: "B" },
    { fn: "winner", args: [109, 108], expected: "B" },
    { fn: "winner", args: [17, 18], expected: "A" }
  ] },
  { title: "[INV-3] M4. A prediction uses no bell", checks: [
    { fn: "bells", args: [[{id: "finish:1", confirmed: false}]], expected: [] },
    { fn: "bells", args: [[{id: "finish:1", confirmed: false}, {id: "finish:1", confirmed: true}]], expected: ["finish:1"] },
    { fn: "bells", args: [[]], expected: [] }
  ] },
  { title: "[INV-4] M4. Repeated confirmations of one event ring only once", checks: [
    {
      fn: "bells",
      args: [[{id: "finish:1", confirmed: false}, {id: "finish:1", confirmed: true}, {id: "finish:1", confirmed: true}]],
      expected: ["finish:1"]
    },
    { fn: "bells", args: [[{id: "bell:7", confirmed: true}, {id: "bell:7", confirmed: true}]], expected: ["bell:7"] }
  ] },
  { title: "[INV-5] M4. Separate events keep the order of first confirmation", checks: [
    {
      fn: "bells",
      args: [[{id: "A", confirmed: false}, {id: "B", confirmed: true}, {id: "A", confirmed: true}, {id: "B", confirmed: true}]],
      expected: ["B", "A"]
    },
    { fn: "bells", args: [[{id: "2", confirmed: true}, {id: "11", confirmed: true}, {id: "2", confirmed: true}]], expected: ["2", "11"] }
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
