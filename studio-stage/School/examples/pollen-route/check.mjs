import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const source = readFileSync(new URL('rule.js', import.meta.url), 'utf8')
const patches = runInNewContext(source + '\npatches')
const a = { x: 160, y: 200 }
const b = { x: 420, y: 110 }
const pixels = boxes => boxes.reduce((sum, box) => sum + box.width * box.height, 0)

const missed = patches(a, b, false)
assert.equal(missed.length, 1)
assert.deepEqual({ ...missed[0] }, { x: 320, y: 30, width: 200, height: 160 })
const fixed = patches(a, b, true)
assert.deepEqual({ ...fixed[0] }, { x: 60, y: 120, width: 200, height: 160 })
assert.deepEqual({ ...fixed[1] }, { ...missed[0] })
assert.equal(pixels(fixed), 64000)
assert.equal(pixels(patches(b, a, true, 20)), 79200)
assert.equal(patches(a, { ...a }, true).length, 0)
assert.equal(patches(a, { x: a.x, y: a.y + 1 }, true).length, 2)
assert.equal(patches({ x: 100, y: 80 }, a, true)[0].x, 0)
console.log('Pollen passed the missing patch, both ends, larger padding, reverse move and still frame.')
