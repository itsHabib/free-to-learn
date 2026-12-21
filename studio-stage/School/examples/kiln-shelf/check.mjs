import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const source = readFileSync(new URL('rule.js', import.meta.url), 'utf8')
const shelves = runInNewContext(source + '\nshelves')
const view = (top, ...args) => ({ ...shelves(top, 432, 144, 240, ...args) })
const middle = 119 * 144
assert.deepEqual(view(middle, false), { first: 119, end: 122, startAt: 0, stopAt: 240 })
assert.deepEqual(view(middle, true), { first: 119, end: 122, startAt: 118, stopAt: 123 })
assert.deepEqual(view(middle + 72, true), { first: 119, end: 123, startAt: 118, stopAt: 124 })
assert.equal(view(middle, true, 2).startAt, 117)
assert.equal(view(middle, true, 2).stopAt, 124)
assert.equal(view(0, true).startAt, 0)
assert.equal(view(237 * 144, true).stopAt, 240)
assert.equal(shelves(0, 300, 100, 2, true).stopAt, 2)
assert.equal(shelves(0, 300, 100, 0, true).stopAt, 0)
for (let y = 0; y <= 237 * 144; y += 13) {
  const { first, end, startAt, stopAt } = view(y, true)
  assert.ok(startAt <= first && first * 144 <= y)
  assert.ok(stopAt >= end && end * 144 >= y + 432)
  assert.ok(stopAt - startAt <= 6)
}
console.log('Kiln passed both modes, partial scrolls, boundary clamps, short lists and extra neighbors.')
