import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { runInNewContext } from "node:vm"

const source = readFileSync(new URL("rule.js", import.meta.url), "utf8")
const { unit, facing, lamps, direct } = runInNewContext(source + "\n;Studio")
const right = unit(1, 0, 0)
const left = unit(-1, 0, 0)
assert.equal(facing(right, right), 1)
assert.equal(facing(right, left), 0)
assert.equal(facing(right, unit(0, 1, 0)), 0)
assert.equal(facing(right, unit(3, 0, 4)), .6)

const one = lamps(-55, false)
const both = lamps(-55, true)
assert.equal(direct(right, one).main, 0)
assert.equal(direct(right, one).edge, 0)
assert.ok(direct(right, both).edge > .6)
assert.equal(direct(left, both).edge, 0)
assert.equal(direct(left, one).main, direct(left, both).main)
assert.equal(direct(right, both).edge, direct(left, lamps(55, true)).edge)
const lowPower = { ...both, rimPower: .4 }
assert.equal(direct(right, lowPower).edge, direct(right, both).edge / 2)
assert.equal(direct(unit(0, 0, 1), lamps(0, true)).edge, 0)

for (let angle = -85; angle <= 85; angle += 5) {
  const { key, rim } = lamps(angle, true)
  for (const light of [key, rim]) {
    assert.ok(Math.abs(Math.hypot(light.x, light.y, light.z) - 1) < 1e-12)
  }
}
console.log("Main and rim are directional at all 35 positions. The rear lamp lifts only facing surfaces.")
