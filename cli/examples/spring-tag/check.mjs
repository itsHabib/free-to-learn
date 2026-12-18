import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
const source = readFileSync(new URL('rule.js', import.meta.url), 'utf8')
const { atRest, release } = runInNewContext(source + '\n({ atRest, release })')

assert.equal(atRest(-45, 0, false), true)
assert.equal(atRest(-45, 0, true), false)
assert.equal(atRest(0, -41, true), false)
assert.equal(atRest(-2, 40, true), true)
assert.equal(atRest(2.01, 40, true), false)
const early = release(8, false)
assert.equal(early.length - 1, 30)
assert.equal(early.at(-1).offset.toFixed(1), '44.1')
const repaired = release(8, true)
assert.equal(repaired.length - 1, 108)
assert.equal(repaired[30].offset, early.at(-1).offset)
assert.ok(repaired[31].offset < repaired[30].offset)
assert.equal(release(20, true).length, release(20, false).length)
for (let drag = 5; drag <= 20; drag++) {
  const { offset, velocity } = release(drag, true).at(-1)
  assert.ok(Math.abs(offset) <= 2 && Math.abs(velocity) <= 40)
}
console.log('Spring passed first-turn, threshold, fast crossing and all 16 drag settings.')
