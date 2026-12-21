import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const { signShade, minimum, contrastWithWhite } = runInNewContext(
  readFileSync(new URL("rule.js", import.meta.url), "utf8") +
  "\n({ signShade, minimum, contrastWithWhite })"
);
const night = [0, 0, 0, 255];
const cloud = [255, 255, 255, 255];
const patch = [...night, ...cloud, ...night];
assert.equal(signShade(night, true).percent, 0);
assert.equal(signShade(night, true).ratio, 21);
assert.equal(signShade(patch, false).ratio, 1);
assert.equal(signShade(patch, false).percent, 0);
const result = signShade(patch, true);
assert.ok(contrastWithWhite(cloud, 50) < 4.5);
assert.ok(contrastWithWhite(cloud, 55) >= 4.5);
assert.ok(contrastWithWhite(cloud, 60) < 7);
assert.ok(contrastWithWhite(cloud, 65) >= 7);
assert.ok(result.ratio >= minimum);
assert.ok(contrastWithWhite(patch, result.percent - 5) < minimum);
assert.ok(contrastWithWhite([255, 0, 0, 255], 0) < 4);
assert.ok(contrastWithWhite([0, 0, 255, 255], 0) > 8);
console.log("Measured white on black, a bright patch, red and blue, and the first sufficient step.");
