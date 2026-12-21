import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const source = readFileSync(new URL('rule.js', import.meta.url), 'utf8')
const { takeoff, attempt, feet } = runInNewContext(source + '\n({ takeoff, attempt, feet })')
assert.equal(takeoff(null, true), null)
assert.equal(attempt(920, false).caught, false)
assert.equal(attempt(920, true).caught, true)
assert.equal(takeoff(880, true), 1000)
assert.equal(takeoff(879, true), null)
assert.equal(takeoff(999, false), null)
assert.equal(takeoff(1000, false), 1000)
assert.equal(takeoff(1050, true), 1050)
assert.ok(Math.abs(attempt(1140, true).head - (96 + 184 * (140 / 300) ** 2)) < 1e-8)
assert.equal(attempt(1130, false).caught, true)
assert.equal(attempt(1140, false).caught, false)
assert.equal(attempt(1300, true).caught, false)
assert.equal(feet(0, null).y, 142)
assert.equal(feet(1000, 1000).y, 362)
assert.equal(feet(1300, 1000).y, 178)
assert.equal(feet(1600, 1000).y, 362)
assert.equal(feet(1900, 1000).y, 362)
assert.equal(attempt(920, true, 60).caught, false)
assert.equal(attempt(940, true, 60).caught, true)
console.log(
  'Lantern hop passed early, exact, late and missing taps, one landing and a shorter buffer.',
)
