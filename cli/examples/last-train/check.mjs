import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
const source = readFileSync(new URL('rule.js', import.meta.url), 'utf8')
const { progress, preview } = runInNewContext(source + '\n({ progress, preview })')

for (const rate of [30, 60, 120]) {
  assert.equal(preview(1000, rate, false, false).train, rate / 120)
  assert.equal(preview(1000, rate, false, true).train, 0.5)
  assert.equal(preview(1000, rate, true, true).train, 0.5)
  assert.equal(preview(1000, rate, true, true).frames, 0.7 * rate)
  assert.equal(preview(2000, rate, true, true).train, 1)
  assert.equal(preview(0, rate, true, true).train, 0)
}
assert.equal(preview(1000, 60, true, false).train, 0.35)
assert.equal(preview(600, 60, true, true).frames, 35)
assert.equal(preview(899, 60, true, true).timestamp, 35000 / 60)
assert.equal(preview(900, 60, true, true).timestamp, 900)
assert.equal(preview(900, 60, true, true).train, 0.45)
assert.equal(preview(900, 60, true, true).frames, 36)
assert.equal(progress(170, 1000, false), 1)
assert.equal(progress(0, -20, true), 0)
console.log('Train passed three rates, stall boundaries, resumed motion and endpoint clamps.')
