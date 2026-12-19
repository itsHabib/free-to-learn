import test from "node:test";
import assert from "node:assert/strict";
import { isDeepStrictEqual } from "node:util";
import { request, rehearse } from "./solution.mjs";

// Sample handoffs. Supply the tools so this case can run on its own.
const counts = [0, 0, 1, 2, 3, 4];
const signs = ["Sold out", "1 seat left", "2 seats left", "3 seats left", "4 seats left", "5 seats left"];
const book = left => counts[left];
const label = left => signs[left];

function check(actual, expected, step) {
  if (isDeepStrictEqual(actual, expected)) return;
  assert.fail(`${step} gave ${JSON.stringify(actual)}. Need ${JSON.stringify(expected)}. See module 4.`);
}

test("[INV-1] The first request from two leaves one seat", () => {
  check(request(2, book, label)?.left, 1, "Count after request(2)");
});

test("[INV-2] The sign shows the count after each request", () => {
  check(request(2, book, label), { left: 1, sign: "1 seat left" }, "request(2)");
  check(request(1, book, label), { left: 0, sign: "Sold out" }, "request(1)");
  check(request(0, book, label), { left: 0, sign: "Sold out" }, "request(0)");
});

test("[INV-3] Each request starts with the count from the last one", () => {
  const records = rehearse(2, book, label);
  check(records?.map(row => row?.left), [1, 0, 0], "Counts after three requests from 2");
});

test("[INV-4] The third guest still sees Sold out", () => {
  const records = rehearse(2, book, label);
  check(records?.map(row => row?.sign), ["1 seat left", "Sold out", "Sold out"],
    "Signs after three requests from 2");
});

test("[INV-5] A new rehearsal uses its own starting count", () => {
  for (const start of [5, 1, 0, 4, 2]) {
    const records = rehearse(start, book, label);
    check(records?.length, 3, `Number of records from ${start}`);
    let left = start;
    for (const [step, record] of records.entries()) {
      left = counts[left];
      check(record, { left, sign: signs[left] }, `From ${start}, request ${step + 1}`);
    }
  }
});

test("[INV-6] Use the supplied book and label once per request, in that order", () => {
  const calls = [];
  function countSeats(left) {
    calls.push(`book(${left})`);
    return book(left);
  }
  function makeSign(left) {
    calls.push(`label(${left})`);
    return `Free seats = ${left}`;
  }
  const records = rehearse(3, countSeats, makeSign);
  check(calls, ["book(3)", "label(2)", "book(2)", "label(1)", "book(1)", "label(0)"],
    "Calls for three requests from 3");
  check(records?.map(row => row?.sign), ["Free seats = 2", "Free seats = 1", "Free seats = 0"],
    "Signs with different wording");
});
