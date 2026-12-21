// Each check calls the named export with the arguments in order.
export const cases = [
  { title: "[INV-1] M4. The midpoint of a straight edge lies halfway up", checks: [
    { fn: "edgeCm", args: [{left: 32, right: 68, lane: 0.5}], expected: 50 },
    { fn: "edgeCm", args: [{left: 45, right: 45, lane: 0.25}], expected: 45 }
  ] },
  { title: "[INV-2] M4. The lane selects the correct edge in either direction", checks: [
    { fn: "edgeCm", args: [{left: 32, right: 68, lane: 1}], expected: 68 },
    { fn: "edgeCm", args: [{left: 32, right: 68, lane: 0}], expected: 32 },
    { fn: "edgeCm", args: [{left: 40, right: 80, lane: 0.25}], expected: 50 },
    { fn: "edgeCm", args: [{left: 80, right: 20, lane: 0.75}], expected: 35 }
  ] },
  { title: "[INV-3] M4. Moving the camera leaves the measured clearance alone", checks: [
    { fn: "clearance", args: [{board: 0.296, eyes: 1.646, lip: 0.32}], expected: -2.4 },
    { fn: "clearance", args: [{board: 0.596, eyes: 1.946, lip: 0.32}], expected: 27.6 },
    { fn: "clearance", args: [{board: 0.62, eyes: 1.97, lip: 0.68}], expected: -6 },
    { fn: "clearance", args: [{board: 0.28, eyes: 1.63, lip: 0.28}], expected: 0 }
  ] },
  { title: "[INV-4] M4. A clip counts even with a short return and a high camera", checks: [
    {
      fn: "crossing",
      args: [{launch: 2.45, lane: 0, point: "eye"}],
      expected: {lip: 0.32, atLine: 0.296, gap: -0.024, readout: 1.326, landing: 2, status: "clip", lineTime: 0.4, speed: 4}
    },
    {
      fn: "crossing",
      args: [{launch: 2.45, lane: 0, point: "base"}],
      expected: {lip: 0.32, atLine: 0.296, gap: -0.024, readout: -0.024, landing: 2, status: "clip", lineTime: 0.4, speed: 4}
    }
  ] },
  { title: "[INV-5] M4. One launch clears the left and clips on the right", checks: [
    {
      fn: "crossing",
      args: [{launch: 3.2, lane: 0, point: "base"}],
      expected: {lip: 0.32, atLine: 0.596, gap: 0.276, readout: 0.276, landing: 2.6122448979591835, status: "land", lineTime: 0.4, speed: 4}
    },
    {
      fn: "crossing",
      args: [{launch: 3.2, lane: 1, point: "base"}],
      expected: {lip: 0.68, atLine: 0.596, gap: -0.084, readout: -0.084, landing: 2.6122448979591835, status: "clip", lineTime: 0.4, speed: 4}
    },
    {
      fn: "crossing",
      args: [{launch: 3.2, lane: 1, point: "eye"}],
      expected: {lip: 0.68, atLine: 0.596, gap: -0.084, readout: 1.266, landing: 2.6122448979591835, status: "clip", lineTime: 0.4, speed: 4}
    }
  ] },
  { title: "[INV-6] M4. Clearance alone does not settle the landing", checks: [
    {
      fn: "crossing",
      args: [{launch: 2.8, lane: 0, point: "base"}],
      expected: {lip: 0.32, atLine: 0.436, gap: 0.116, readout: 0.116, landing: 2.2857142857142856, status: "short", lineTime: 0.4, speed: 4}
    },
    {
      fn: "crossing",
      args: [{launch: 3.8, lane: 0, point: "base"}],
      expected: {lip: 0.32, atLine: 0.836, gap: 0.516, readout: 0.516, landing: 3.1020408163265305, status: "long", lineTime: 0.4, speed: 4}
    }
  ] },
  { title: "[INV-7] M4. Touching an endpoint is allowed", checks: [
    {
      fn: "crossing",
      args: [{launch: 3.41, lane: 1, point: "base"}],
      expected: {lip: 0.68, atLine: 0.68, gap: 0, readout: 0, landing: 2.783673469387755, status: "land", lineTime: 0.4, speed: 4}
    },
    {
      fn: "crossing",
      args: [{launch: 3.038, lane: 0, point: "base"}],
      expected: {lip: 0.32, atLine: 0.5312, gap: 0.2112, readout: 0.2112, landing: 2.48, status: "land", lineTime: 0.4, speed: 4}
    },
    {
      fn: "crossing",
      args: [{launch: 3.479, lane: 1, point: "base"}],
      expected: {lip: 0.68, atLine: 0.7076, gap: 0.0276, readout: 0.0276, landing: 2.84, status: "land", lineTime: 0.4, speed: 4}
    }
  ] },
  { title: "[INV-8] M4. One small lift changes the far crossing", checks: [
    {
      fn: "crossing",
      args: [{launch: 3.4, lane: 1, point: "base"}],
      expected: {lip: 0.68, atLine: 0.676, gap: -0.004, readout: -0.004, landing: 2.7755102040816326, status: "clip", lineTime: 0.4, speed: 4}
    },
    {
      fn: "crossing",
      args: [{launch: 3.45, lane: 1, point: "base"}],
      expected: {lip: 0.68, atLine: 0.696, gap: 0.016, readout: 0.016, landing: 2.816326530612245, status: "land", lineTime: 0.4, speed: 4}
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
