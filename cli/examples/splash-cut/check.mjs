import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const source = readFileSync(new URL('rule.js', import.meta.url), 'utf8')
const scrub = runInNewContext(source + '\nscrub')
assert.deepEqual({ ...scrub(120, 1, false) }, { frame: 132, step: 12, atLimit: false })
assert.deepEqual({ ...scrub(120, 1, true) }, { frame: 121, step: 1, atLimit: false })
assert.equal(scrub(120, 5, true).frame, 125)
assert.equal(scrub(120, 5, false).frame, 180)
assert.equal(scrub(132, -7, true).frame, 125)
assert.equal(scrub(132, -7, false).frame, 48)
assert.equal(scrub(0, -1, true).frame, 0)
assert.equal(scrub(0, -1, true).atLimit, true)
assert.equal(scrub(228, 1, false).atLimit, false)
assert.equal(scrub(240, 1, false).frame, 240)
assert.equal(scrub(240, 1, false).atLimit, true)
const accessible = new Set()
for (let coarse = 0; coarse <= 240; coarse += 12) {
  for (let tick = -8; tick <= 8; tick++) {
    accessible.add(scrub(coarse, tick, true).frame)
    assert.notEqual(scrub(coarse, tick, false).frame, 125)
  }
}
assert.equal(accessible.size, 241)
console.log('One tick from 120 reaches 132 or 121. All 241 frames reachable in fine mode. Bounds passed.')
