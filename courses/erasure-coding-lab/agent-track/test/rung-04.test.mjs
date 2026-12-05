import assert from 'node:assert/strict'
import { encode } from '../src/reference/rung-03.mjs'
import { choose, shardsOf, verifyRung } from './contracts.mjs'

await verifyRung('04', 'every survivor set decodes', ({ invert, decode }) => {
  let swap
  try {
    swap = invert([[0, 1], [1, 0]])
  } catch (error) {
    assert.fail(`every survivor set decodes only if a zero pivot triggers a row swap (${error.message})`)
  }
  assert.deepEqual(swap, [[0, 1], [1, 0]], 'a zero on the diagonal needs a row swap')
  assert.throws(() => invert([[1, 2], [1, 2]]), /singular/, 'a singular matrix is reported, not divided by zero')
  for (const [k, m] of [[4, 2], [6, 3], [8, 4]]) {
    const data = shardsOf(k + m, k, 24)
    const stored = encode(data, m)
    for (const keep of choose(k + m, k)) {
      const shards = stored.map((shard, i) => (keep.includes(i) ? shard : null))
      let rebuilt
      try {
        rebuilt = decode(shards, k, m)
      } catch (error) {
        assert.fail(`every survivor set decodes: (k=${k}, m=${m}) survivors ${keep.join(',')} threw ${error.message}`)
      }
      assert.deepEqual(rebuilt, data, `every survivor set decodes: survivors ${keep.join(',')}`)
    }
  }
  const tooFew = encode(shardsOf(1, 4, 8), 2).map((s, i) => (i < 3 ? s : null))
  assert.throws(() => decode(tooFew, 4, 2), /survivors/)
})
