import test from "node:test";
import assert from "node:assert/strict";
import { book } from "./solution.mjs";

function checkCount(left, expected) {
  const actual = book(left);
  assert.equal(actual, expected,
    `book(${left}) gave ${JSON.stringify(actual)}. Need the number ${expected}. See module 1.`);
}

test("[INV-1] Booking the last seat leaves zero", () => {
  checkCount(1, 0);
});

test("[INV-2] One guest takes one of two seats", () => {
  checkCount(2, 1);
});

test("[INV-3] An extra request at zero keeps the count at zero", () => {
  checkCount(0, 0);
  checkCount(book(0), 0);
});

test("[INV-4] A larger show also loses one seat per request until full", () => {
  for (const [left, expected] of [[7, 6], [3, 2], [11, 10], [50, 49]]) {
    checkCount(left, expected);
  }
});
