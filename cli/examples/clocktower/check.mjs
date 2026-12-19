import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const source = readFileSync(new URL('rule.js', import.meta.url), 'utf8')
const { detailAt, walk } = runInNewContext(source + '\n({ detailAt, walk })')
const route = [44, 49, 51, 49, 51, 52, 56, 51, 49, 45, 44]
assert.equal(walk(route, false)[4].switches, 3)
assert.equal(walk(route, true)[4].switches, 0)
assert.equal(walk(route, true, 1)[4].switches, 3)
assert.equal(walk(route, true).at(-1).switches, 2)
assert.equal(walk(route, false).at(-1).switches, 4)
assert.equal(detailAt(46, false, true), true)
assert.equal(detailAt(54, true, true), false)
for (const prior of [true, false]) {
  assert.equal(detailAt(50, prior, true), prior)
  assert.equal(detailAt(50, prior, false), true)
}
assert.equal(walk([45, 55, 49], true).at(-1).detail, false)
assert.equal(walk([45, 49], true).at(-1).detail, true)
console.log('Clocktower passed jitter, both boundaries, repeated distances and a narrower margin.')
