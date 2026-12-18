import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const merge = runInNewContext(
  readFileSync(new URL("rule.js", import.meta.url), "utf8") + "\nmergeSetting",
);
assert.equal(merge(false, true, false), true);
assert.equal(merge(true, false, true), false);
assert.equal(merge(7, 7, 9), 9);
assert.equal(merge(7, 8, 9), null);
assert.equal(merge(7, 8, 8), 8);
assert.equal(merge(7, 7, 7), 7);
assert.equal(merge(7, 0, 7), 0);
assert.equal(merge("blue", "grey", "blue"), "grey");
for (const base of [7, 8, 9])
  for (const a of [7, 8, 9])
    for (const b of [7, 8, 9]) {
      const uniqueEdits = new Set([a, b].filter((v) => v !== base));
      const expected =
        uniqueEdits.size === 2 ? null : ([...uniqueEdits][0] ?? base);
      assert.equal(merge(base, a, b), expected);
    }
console.log(
  "Checked independent edits, equal edits, conflicts and both orders.",
);
