import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const source = readFileSync(new URL('rule.js', import.meta.url), 'utf8')
const restore = runInNewContext(source + '\nrestore')
const base = Object.freeze({ star: 'amber', letters: 'pink', arrow: 'blue' })
const edits = [
  { id: 'a', light: 'star', colour: 'pink' },
  { id: 'b', light: 'letters', colour: 'mint' },
  { id: 'c', light: 'arrow', colour: 'amber' }
]
const sign = (id, single) => ({ ...restore(base, edits, id, single) })
const after = { star: 'pink', letters: 'mint', arrow: 'amber' }
assert.deepEqual(sign(null, false), after)
assert.deepEqual(sign('a', false), base)
assert.deepEqual(sign('a', true), { ...after, star: 'amber' })
assert.deepEqual(sign('b', false), { ...base, star: 'pink' })
assert.deepEqual(sign('b', true), { ...after, letters: 'pink' })
assert.deepEqual(sign('c', true), sign('c', false))
assert.deepEqual(sign('unknown', true), after)
assert.deepEqual({ ...restore(base, [], null, false) }, base)
edits.push({ id: 'd', light: 'star', colour: 'blue' })
assert.equal(sign('a', true).star, 'blue')
assert.equal(sign('d', true).star, 'pink')
assert.deepEqual(sign('a', false), base)
console.log('Undo first, middle and last edits, empty history and two edits on one light passed.')
