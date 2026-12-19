import test from "node:test";
import assert from "node:assert/strict";
import { label } from "./solution.mjs";

function checkSign(left, expected) {
  const actual = label(left);
  assert.equal(actual, expected,
    `label(${left}) gave ${JSON.stringify(actual)}. Need "${expected}". See module 4.`);
}

test("[INV-1] Two open seats read 2 seats left", () => {
  checkSign(2, "2 seats left");
});

test("[INV-2] One open seat reads 1 seat left", () => {
  checkSign(1, "1 seat left");
});

test("[INV-3] Zero open seats read Sold out", () => {
  checkSign(0, "Sold out");
});

test("[INV-4] Larger shows keep the number and the plural", () => {
  checkSign(12, "12 seats left");
  checkSign(3, "3 seats left");
  checkSign(21, "21 seats left");
});

test("[INV-5] The sign follows the supplied count even after a reset", () => {
  checkSign(0, "Sold out");
  checkSign(2, "2 seats left");
  checkSign(1, "1 seat left");
});
