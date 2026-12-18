import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { runInNewContext } from "node:vm"

const source = readFileSync(new URL("rule.js", import.meta.url), "utf8")
const { heading, shortTurn, aim, left, right, speed } = runInNewContext(
  source + "\n;({ heading, shortTurn, aim, left, right, speed })"
)
assert.equal(left, 330)
assert.ok([30, 60].includes(right), "Use 30 or 60 for the test in README.md.")
assert.equal(speed, 120)
const long = aim(left, right, 0.5, false)
assert.equal(long.angle, 270)
assert.equal(long.lit, false)
const short = aim(left, right, 0.5, true)
assert.equal(short.angle, 30)
assert.equal(short.lit, right === 30)
assert.equal(short.leftToGo, right - 30)
for (const [from, to] of [[left, right], [right, left]]) {
  for (const useShortTurn of [true, false]) {
    const arc = useShortTurn ? 30 + right : left - right
    const stop = arc / speed
    assert.equal(aim(from, to, stop - 0.01, useShortTurn).lit, false)
    for (const time of [stop, stop + 1]) {
      const end = aim(from, to, time, useShortTurn)
      assert.equal(end.lit, true)
      assert.equal(end.angle, to)
    }
  }
}

// A dial turns back across zero. The exact half turn goes clockwise.
assert.equal(shortTurn(8, 352), -16)
assert.equal(shortTurn(8, -728), -16)
assert.equal(shortTurn(10, 190), 180)
assert.equal(shortTurn(190, 10), 180)
assert.equal(aim(42, 42, 0, true).lit, true)
for (let turn = -1080; turn <= 1080; turn++) {
  const best = shortTurn(23, 23 + turn)
  assert.ok(best > -180 && best <= 180, "Long arc at " + turn + " degrees")
  assert.equal(heading(23 + best), heading(23 + turn))
}
console.log("Relay reached in " + (30 + right) / speed + " s. Reverse turns, the half turn and 2,161 angle differences passed.")
