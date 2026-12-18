import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const arrange = runInNewContext(readFileSync(new URL("rule.js", import.meta.url), "utf8") + "\narrange");
const forced = arrange(360, 135, 12, 268, false);
assert.equal(forced.required, 415);
assert.equal(forced.missing, 55);
assert.equal(forced.stack, false);
assert.equal(arrange(360, 135, 12, 268, true).stack, true);
assert.equal(arrange(360, 135, 12, 140, true).stack, false);
assert.equal(arrange(360, 135, 12, 213, true).stack, false);
assert.equal(arrange(360, 135, 12, 213.2, true).stack, true);
assert.equal(arrange(360, 162, 12, 210, true).stack, true);
console.log("Checked translated and enlarged labels, the control gap and exact fit.");
