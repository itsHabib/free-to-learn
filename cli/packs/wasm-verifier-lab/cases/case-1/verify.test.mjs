import test from "node:test";
import assert from "node:assert/strict";
import { validate, ValidationError } from "./solution.mjs";

// Both forms of this decoded report function return a row count. One keeps
// that count on the stack across the block. The other pushes it just after.
function report(keepCount) {
  const count = ["i64.const", 12n];
  const subtotal = [
    ["block", ["i32"]], ["i32.const", 7], ["br", 0], ["i32.add"], ["end"], ["drop"],
  ];
  return keepCount ? [count, ...subtotal] : [...subtotal, count];
}

test("[INV-1] A block at height zero validates a branched subtotal", () => {
  assert.deepEqual(validate(report(false), ["i64"]), ["i64"]);
});

test("[INV-2] Keeping the row count across the same subtotal preserves its type", () => {
  assert.deepEqual(validate(report(true), ["i64"]), ["i64"]);
});

test("[INV-3] A dead inner block closes with its declared results above two live values", () => {
  const body = [
    ["i32.const", 6], ["i64.const", 19n],
    ["block", ["i64", "i32"]], ["unreachable"], ["end"],
    ["drop"], ["i64.add"],
  ];
  assert.deepEqual(validate(body, ["i32", "i64"]), ["i32", "i64"]);
});

test("[INV-4] Explicitly pushed operands in a dead tail still have concrete types", () => {
  const body = [["unreachable"], ["i64.const", 9n], ["i32.add"]];
  assert.throws(() => validate(body, ["i32"]), error =>
    error instanceof ValidationError && error.at === 2 && /expected i32, found i64/.test(error.message));
});

test("[INV-5] An unreachable path relaxes operand requirements only in its own frame", () => {
  const invalid = [
    { body: [["block"], ["br", 0], ["end"], ["drop"]], at: 3 },
    { body: [["unreachable"], ["block"], ["drop"], ["end"]], at: 2 },
    { body: [["block"], ["drop"], ["end"]], at: 1 },
  ];
  for (const { body, at } of invalid) {
    assert.throws(() => validate(body), error =>
      error instanceof ValidationError && error.at === at && /underflow/.test(error.message));
  }
  assert.deepEqual(validate([["block"], ["unreachable"], ["drop"], ["end"]]), []);
});
