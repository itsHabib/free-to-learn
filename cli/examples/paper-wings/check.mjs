import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const fit = runInNewContext(readFileSync(new URL("rule.js", import.meta.url), "utf8") + "\nfitType");
// A measured phrase is five times as wide as the type is tall.
const before = fit(800, 316, 5, 10, false);
assert.equal(before.size, 94);
assert.ok(before.size * 5 > 316);
assert.equal(before.measure, 800);
const after = fit(800, 316, 5, 10, true);
assert.equal(after.size, 63);
assert.equal(after.measure, 480);
assert.equal(fit(800, 560, 5, 10, true).size, 94);
assert.equal(fit(800, 316, 6, 10, true).size, 52);
assert.equal(fit(280, 140, 5, 8, true).measure, 280);
assert.equal(fit(280, 100, 5, 8, true).size, 22);
console.log("Checked type limits, narrow columns and a wider phrase.");
