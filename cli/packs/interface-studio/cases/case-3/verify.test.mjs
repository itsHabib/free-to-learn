// Each check calls the named export with the arguments in order.
export const cases = [
  { title: "[INV-1] M4. A wide screen can draw the opening and the clearing", checks: [
    { fn: "screen", args: [{ seconds: 0, paused: false }, 600, false],
      expected: { shoulder: 150, handle: 0, cue: "Snap", pulse: true } },
    { fn: "screen", args: [{ seconds: 6.5, paused: false }, 600, false],
      expected: { shoulder: 735, handle: 390, cue: "Snap", pulse: true } }
  ] },
  { title: "[INV-2] M4. Read the elapsed time even if a drawing was skipped", checks: [
    { fn: "advance", args: [{ seconds: 6, lastMs: 2000, paused: false }, 2500, false],
      expected: { seconds: 6.5, lastMs: 2500, paused: false } },
    { fn: "advance", args: [{ seconds: 0, lastMs: 300, paused: false }, 333, false],
      expected: { seconds: 0.033, lastMs: 333, paused: false } },
    { fn: "advance", args: [{ seconds: 3, lastMs: 500, paused: false }, 500, false],
      expected: { seconds: 3, lastMs: 500, paused: false } }
  ] },
  { title: "[INV-3] M4. Count up to the pause and skip the whole wait", checks: [
    { fn: "advance", args: [{ seconds: 6, lastMs: 2000, paused: false }, 2500, true],
      expected: { seconds: 6.5, lastMs: 2500, paused: true } },
    { fn: "advance", args: [{ seconds: 6.5, lastMs: 2500, paused: true }, 3500, true],
      expected: { seconds: 6.5, lastMs: 3500, paused: true } },
    { fn: "advance", args: [{ seconds: 6.5, lastMs: 3500, paused: true }, 6500, false],
      expected: { seconds: 6.5, lastMs: 6500, paused: false } },
    { fn: "advance", args: [{ seconds: 6.5, lastMs: 6500, paused: false }, 7000, false],
      expected: { seconds: 7, lastMs: 7000, paused: false } }
  ] },
  { title: "[INV-4] M4. Stop at the last picture even after a long gap", checks: [
    { fn: "advance", args: [{ seconds: 9.8, lastMs: 750, paused: false }, 1500, false],
      expected: { seconds: 10, lastMs: 1500, paused: true } },
    { fn: "advance", args: [{ seconds: 9, lastMs: 220, paused: false }, 1220, false],
      expected: { seconds: 10, lastMs: 1220, paused: true } },
    { fn: "advance", args: [{ seconds: 10, lastMs: 2000, paused: true }, 3000, false],
      expected: { seconds: 10, lastMs: 3000, paused: true } }
  ] },
  { title: "[INV-5] M5. A narrower time bar keeps the same shoulder", checks: [
    { fn: "screen", args: [{ seconds: 6.5, paused: false }, 300, false],
      expected: { shoulder: 735, handle: 195, cue: "Snap", pulse: true } },
    { fn: "screen", args: [{ seconds: 2.5, paused: false }, 225, false],
      expected: { shoulder: 375, handle: 56.25, cue: "Snap", pulse: true } },
    { fn: "screen", args: [{ seconds: 10, paused: true }, 225, false],
      expected: { shoulder: 1050, handle: 225, cue: "Snap", pulse: false } }
  ] },
  { title: "[INV-6] M3. While the tree hides the shoulder, show Wait without a pulse", checks: [
    { fn: "screen", args: [{ seconds: 7, paused: false }, 600, false],
      expected: { shoulder: 780, handle: 420, cue: "Wait", pulse: false } },
    { fn: "screen", args: [{ seconds: 7.4, paused: false }, 250, true],
      expected: { shoulder: 816, handle: 185, cue: "Wait", pulse: false } },
    { fn: "screen", args: [{ seconds: 7.5, paused: false }, 300, false],
      expected: { shoulder: 825, handle: 225, cue: "Snap", pulse: true } }
  ] },
  { title: "[INV-7] M5. A pause or reduced motion keeps the cue still and readable", checks: [
    { fn: "screen", args: [{ seconds: 6.5, paused: false }, 600, true],
      expected: { shoulder: 735, handle: 390, cue: "Snap", pulse: false } },
    { fn: "screen", args: [{ seconds: 6.5, paused: true }, 600, false],
      expected: { shoulder: 735, handle: 390, cue: "Snap", pulse: false } },
    { fn: "screen", args: [{ seconds: 7, paused: true }, 300, true],
      expected: { shoulder: 780, handle: 210, cue: "Wait", pulse: false } },
    { fn: "screen", args: [{ seconds: 7.5, paused: true }, 320, true],
      expected: { shoulder: 825, handle: 240, cue: "Snap", pulse: false } }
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
