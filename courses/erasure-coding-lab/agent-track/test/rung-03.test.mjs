import assert from 'node:assert/strict'
import { invert } from '../src/reference/rung-04.mjs'
import { choose, shardsOf, verifyRung } from './contracts.mjs'

await verifyRung('03', 'every k rows must be invertible', ({ encodingMatrix, encode }) => {
  for (const [k, m] of [[4, 2], [4, 3], [5, 3], [6, 3], [8, 4], [10, 4]]) {
    const matrix = encodingMatrix(k, m)
    assert.equal(matrix.length, k + m)
    matrix.slice(0, k).forEach((row, r) => assert.deepEqual(row, row.map((_, c) => (r === c ? 1 : 0)), 'systematic: data rows copy the data'))
    for (const rows of choose(k + m, k)) {
      try {
        invert(rows.map(index => matrix[index]))
      } catch {
        assert.fail(`every k rows must be invertible: (k=${k}, m=${m}) survivors ${rows.join(',')} are singular`)
      }
    }
    const data = shardsOf(k * 10 + m, k, 16)
    const shards = encode(data, m)
    assert.equal(shards.length, k + m)
    data.forEach((shard, i) => assert.deepEqual(shards[i], shard, 'data shards are stored unchanged'))
  }
})
