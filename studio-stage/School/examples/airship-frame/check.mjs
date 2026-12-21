import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { runInNewContext } from "node:vm"

const read = name => readFileSync(new URL(name, import.meta.url), "utf8")
const { Framing, Airship } = runInNewContext(
  read("rule.js") + "\n" + read("paint.js") + "\n;({ Framing, Airship })"
)
const { frame, project, fitDistance } = Framing
const { points } = Airship.build()

// Independent cases. At 32 m of depth each metre spans 640 / 32 = 20 px.
const near = { x: 9, y: 2, z: 3 }
assert.equal(project(near, 35).x, 180)
assert.equal(fitDistance(near, 400, 600), 35)
assert.equal(fitDistance({ x: 0, y: -9, z: -3 }, 600, 400), 29)

const portrait = frame(points, 504, 672, false)
assert.ok(portrait.margin < 0 && portrait.tailClipped)
assert.equal(frame(points, 840, 672, false).tailClipped, false)
assert.ok(frame(points, 1075.2, 672, false).margin > 0)
assert.ok(frame(points, 1075.2, 672, true).distance > 52)
assert.equal(frame(points, 1108.8, 672, true).distance, 52)
const fitted = frame(points, 504, 672, true)
assert.equal(fitted.distance.toFixed(1), "102.6")

for (let percent = 70; percent <= 165; percent++) {
  const width = 672 * percent / 100
  const result = frame(points, width, 672, true)
  assert.ok(result.margin >= .05 - 1e-10)
  assert.ok(!result.tailClipped)
  if (result.distance > 52) assert.ok(Math.abs(result.margin - .05) < 1e-10)
}
console.log("Airship fits at all 96 widths. Portrait at 52 m clips both ends.")
