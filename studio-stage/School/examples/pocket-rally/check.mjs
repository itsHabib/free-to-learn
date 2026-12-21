import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const source = readFileSync(new URL('rule.js', import.meta.url), 'utf8')
const { buttonSize, inside, steer } = runInNewContext(source + '\n({ buttonSize, inside, steer })')
const gate = { from: 1, to: 2 }
const tap = { x: 21, y: 0, direction: 1 }
for (const width of [260, 300, 320, 480]) {
  assert.equal(steer(gate, tap, buttonSize(width, false)).hit, false)
  assert.equal(steer(gate, tap, buttonSize(width, true)).through, true)
}
assert.equal(buttonSize(480, false), 38)
assert.equal(buttonSize(320, false), 26)
assert.equal(buttonSize(700, false), 56)
assert.equal(buttonSize(700, true), 56)
assert.equal(steer(gate, tap, 56).through, true)
assert.equal(steer(gate, null, 48).lane, 1)
assert.equal(steer(gate, { ...tap, direction: -1 }, 48).through, false)
assert.equal(steer({ from: 2, to: 1 }, tap, 48).lane, 2)
assert.equal(inside({ x: -24, y: -24 }, 48), true)
assert.equal(inside({ x: 24, y: 0 }, 48), false)
assert.equal(inside({ x: 0, y: -24.1 }, 48), false)
assert.equal(inside(tap, buttonSize(320, true, 40)), false)
assert.equal(inside({ ...tap, x: 19 }, buttonSize(320, true, 40)), true)
console.log(
  'Pocket rally passed narrow and wide tracks, real square edges, wrong direction and a smaller minimum.',
)
