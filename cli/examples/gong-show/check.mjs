import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const source = readFileSync(new URL('rule.js', import.meta.url), 'utf8')
const { points, offsets, hitPosition } = runInNewContext(
  source + '\n({ points, offsets, hitPosition })',
)
const phone = { left: 124, top: 53, width: 176, height: 176 }
const hit = hitPosition(phone, 234, 157.5)
assert.equal(hit.x, 44)
assert.equal(hit.y, 33)
assert.equal(points(hit.x, hit.y), 75)
assert.equal(offsets(75, 180, false).world, -6)
assert.equal(points(0, 0), 100)
assert.equal(points(-28, 0), 100)
assert.equal(points(0, 29), 75)
assert.equal(points(44, 33), 75)
assert.equal(points(-74, 0), 75)
assert.equal(points(60, 60), 50)
assert.equal(points(128, 0), 50)
assert.equal(points(0, -129), 25)
assert.equal(points(176, 0), 25)
assert.equal(points(150, 150), 0)
for (const score of [0, 25, 50, 75, 100]) {
  for (const instant of [0, 30, 60, 200, 360, 420]) {
    const shaken = offsets(score, instant, false)
    const pinned = offsets(score, instant, true)
    assert.equal(shaken.board, shaken.world)
    assert.equal(pinned.board, 0)
    assert.equal(pinned.world, shaken.world)
  }
}
assert.equal(offsets(75, 0, false).board, 24)
assert.equal(offsets(75, 60, false).world, -17)
assert.equal(offsets(100, 360, false).board, 0)
assert.equal(offsets(100, 400, false).world, 0)
assert.equal(offsets(0, 0, false).world, 0)
assert.equal(offsets(75, 0, false, 40).board, 30)
console.log('Gong show passed all four rings, a miss, a reversal, rest and a stronger kick.')
