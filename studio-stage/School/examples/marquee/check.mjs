import assert from "node:assert/strict";
import "./cue.js";

const { shows, summarize, run } = globalThis.Marquee;

for (const [index, [a, b]] of shows.entries()) {
  for (const keep of ["totals", "first"]) {
    const key = summarize(a, keep);
    assert.equal(key, summarize(b, keep));
    for (const actor of ["Fox", "Owl"]) {
      const trial = run([a, b], keep, new Map([[key, actor]]));
      assert.equal(trial.hits, 1);
      assert.equal(trial.tickets, keep === "totals" ? 2 : 1);
    }
  }
  const calls = new Map([
    [summarize(a, "last"), index === 0 ? "Owl" : "Fox"],
    [summarize(b, "last"), index === 0 ? "Fox" : "Owl"],
  ]);
  assert.equal(calls.size, 2);
  assert.equal(run([a, b], "last", calls).tickets, 3);
}

console.log("Both pairs passed. Totals and first flashes tie. Last flashes separate the calls.");
