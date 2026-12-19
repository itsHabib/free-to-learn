import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const { printChart, grayscale } = runInNewContext(
  readFileSync(new URL("rule.js", import.meta.url), "utf8") +
  "\n({ printChart, grayscale })"
);
assert.equal(grayscale([0, 0, 0])[0], 0);
assert.equal(grayscale([255, 255, 255])[0], 255);
const color = printChart(false, false);
assert.equal(color.distinct, 2);
const print = printChart(true, false);
assert.equal(print.distinct, 1);
assert.equal(print.keys[0].color.join(), "105,105,105");
assert.equal(print.keys[1].color.join(), "105,105,105");
assert.equal(print.keys[0].mark, "");
const fixed = printChart(true, true);
assert.equal(fixed.distinct, 2, "The two marks must differ when the gray shades match.");
assert.notEqual(fixed.keys[0].mark, fixed.keys[1].mark);
assert.equal(printChart(false, true).distinct, 2);
assert.equal(color.keys[1].color[0], 235);
console.log("Checked both yarns, grayscale extremes and all four combinations of color and marks.");
