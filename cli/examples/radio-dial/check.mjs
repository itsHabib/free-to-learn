import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
const source = readFileSync(new URL('rule.js', import.meta.url), 'utf8')
const { position, redirect } = runInNewContext(source + '\n({ position, redirect })')

const seek = { from: 90, to: 106, start: 0, duration: 800 }
assert.equal(position(seek, -10), 90)
assert.equal(position(seek, 400), 98)
assert.equal(position(seek, 1500), 106)
assert.equal(redirect(seek, 400, 92, false).from, 106)
const turn = redirect(seek, 400, 92, true)
assert.equal(position(turn, 400), 98)
assert.equal(position(turn, 800), 95)
assert.equal(position(turn, 1200), 92)
assert.equal(redirect(turn, 800, 100, true).from, 95)
for (const at of [0, 110, 200, 710, 800, 840]) {
  assert.equal(redirect(seek, at, 92, true).from, position(seek, at))
}
assert.equal(redirect(seek, 200, 92, false).from - position(seek, 200), 12)
console.log('Dial passed early, late and repeated redirects, both endpoints and the 8 MHz jump.')
