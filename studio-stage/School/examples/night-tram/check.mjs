import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { runInNewContext } from "node:vm"

const source = readFileSync(new URL("rule.js", import.meta.url), "utf8")
const { approach, gapAt, halfSeconds } = runInNewContext(
  source + "\n;({ approach, gapAt, halfSeconds })"
)
function close(actual, expected, where) {
  assert.ok(Math.abs(actual - expected) < 1e-8,
    where + " gave " + actual + ", expected " + expected + ". See README.md, One frame.")
}

// One second on both screens, before and after the guided edit.
assert.ok([0.5, 1].includes(halfSeconds), "Use 0.5 or 1 for the comparison in README.md.")
const expected = halfSeconds === 0.5 ? 4 : 8
close(gapAt(30, 30, false), Math.sqrt(16 * expected), "30 fps, per frame, 1 s")
close(gapAt(30, 60, false), expected, "60 fps, per frame, 1 s")
for (let tick = 0; tick <= 60; tick++) {
  const gap = 16 / 2 ** (tick / 30 / halfSeconds)
  for (const fps of [30, 60, 90, 120]) {
    close(gapAt(tick, fps, true), gap, fps + " fps, by time, tick " + tick)
  }
}

// An indicator starts at x = 100 px. The target moves between samples.
close(approach(100, 20, 0, 0.5), 100, "No elapsed time")
const first = approach(100, 20, 0.5, 0.5)
close(first, 60, "First target")
const middle = approach(first, 140, 0.25, 0.5)
close(approach(middle, 140, 0.75, 0.5), 120, "New target, uneven frames")
close(approach(first, 140, 1, 0.5), 120, "New target, one long frame")
close(approach(140, 140, 10, 0.5), 140, "Already at target")
console.log("Trams agree at all 61 times. At one second each has " + expected + " m left. The indicator ends at 120 px.")
