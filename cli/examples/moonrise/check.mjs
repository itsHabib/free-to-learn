import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const source = readFileSync(new URL("rule.js", import.meta.url), "utf8");
const order = runInNewContext(source + "\nshotOrder");
for (const [rise, walk, setup, departure] of [
  [1216, 24, 10, 1182],
  [1216, 36, 10, 1170],
  [1195, 24, 10, 1161],
  [1238, 36, 12, 1190],
  [720, 0, 5, 715],
]) {
  const home = order(rise, walk, setup, false);
  const there = order(rise, walk, setup, true);
  assert.equal(home[0].label, "Leave by");
  assert.equal(home[0].time, departure);
  assert.equal(there[0].label, "Set up at");
  assert.equal(there[0].time, rise - setup);
  assert.deepEqual([...there], [home[1], home[2], home[0]]);
  assert.equal(home[2].time, rise);
}
console.log(
  "Checked departures, setup and reading order at home and at the lookout.",
);
