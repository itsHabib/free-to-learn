import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const source = readFileSync(new URL('rule.js', import.meta.url), 'utf8')
const { begin, move, decide } = runInNewContext(source + '\n({ begin, move, decide })')
const start = begin({ x: 25, y: 30 })
const sample = (dx, dy) => move(start, { x: 25 + dx, y: 30 + dy })
const wobble = sample(3, 4)
assert.equal(wobble.farthest, 5)
assert.equal(decide(wobble, false), 'drag')
assert.equal(decide(wobble, true), 'tap')
assert.equal(decide(sample(0, -7.99), true), 'tap')
assert.equal(decide(sample(-8, 0), true), 'drag')
assert.equal(decide(sample(7, 6), true), 'drag')
assert.equal(decide(move(sample(-32, 6), start.start), true), 'drag')
for (const guard of [true, false]) {
  assert.equal(decide(start, guard), 'tap')
  assert.equal(decide(sample(24, 0), guard), 'drag')
  assert.equal(decide(sample(24, 0), guard, true), 'cancel')
  assert.equal(decide(wobble, guard, true), 'cancel')
}
assert.equal(start.farthest, 0)
console.log('5 px wobble changes from drag to tap. Boundary, diagonal, return and cancellation passed.')
