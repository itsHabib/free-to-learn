import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const source = readFileSync(new URL('rule.js', import.meta.url), 'utf8')
const frame = runInNewContext(source + '\nframe')
const lit = state => Array.from(state.chimes, chime => chime.lit)
const times = state => Array.from(state.chimes, chime => chime.at)
assert.deepEqual(lit(frame(2, 1, false, false)), [true, true, true])
assert.deepEqual(lit(frame(2, 1, false, true)), [true, false, false])
assert.deepEqual(lit(frame(2, 1, true, true)), [false, false, true])
assert.deepEqual(lit(frame(2, 1, true, false)), [true, true, true])
assert.deepEqual(times(frame(2, 1, true, true)), [5, 3, 1])
assert.deepEqual(lit(frame(.999, 1, false, true)), [false, false, false])
assert.deepEqual(lit(frame(1, 1, false, true)), [true, false, false])
assert.deepEqual(lit(frame(3, 1, false, true)), [true, true, false])
assert.deepEqual(lit(frame(5, 1, false, true)), [true, true, true])
assert.deepEqual(times(frame(2, .5, false, true)), [.5, 1.5, 2.5])
assert.deepEqual(lit(frame(2, .5, false, true)), [true, true, false])
assert.equal(frame(-1, 1, true, true).position, 6)
assert.equal(frame(10, 1, true, true).position, 0)
for (const fromRight of [false, true]) {
  for (const step of [0, .5, 1, 2, 3, 4, 5, 5.5, 6]) {
    const state = frame(step, 1, fromRight, true)
    assert.equal(state.position, frame(step, 1, fromRight, false).position)
    assert.equal(lit(state).filter(Boolean).length, Math.floor((step + 1) / 2))
  }
}
console.log('Chimes passed for both directions, before and at contact, faster travel and track limits.')
