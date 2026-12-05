// Rung 4 · Rebuild the data from any k surviving shards by inverting the k rows
// of the encoding matrix that those survivors came from.
import { div, mul } from './rung-02.mjs'
import { combine, encodingMatrix } from './rung-03.mjs'

export function invert(matrix) {
  const n = matrix.length
  const work = matrix.map((row, r) => [...row, ...Array.from({ length: n }, (_, c) => (r === c ? 1 : 0))])
  for (let col = 0; col < n; col += 1) {
    const pivot = work.findIndex((row, r) => r >= col && row[col] !== 0)
    if (pivot === -1) throw new Error('matrix is singular')
    ;[work[col], work[pivot]] = [work[pivot], work[col]]
    const scale = work[col][col]
    work[col] = work[col].map(value => div(value, scale))
    for (let r = 0; r < n; r += 1) {
      if (r === col || work[r][col] === 0) continue
      const factor = work[r][col]
      work[r] = work[r].map((value, c) => value ^ mul(factor, work[col][c]))
    }
  }
  return work.map(row => row.slice(n))
}

export function decode(shards, k, m) {
  if (shards.length !== k + m) throw new RangeError(`expected ${k + m} shard slots`)
  const survivors = shards.flatMap((shard, index) => (shard ? [index] : [])).slice(0, k)
  if (survivors.length < k) throw new Error(`need ${k} survivors, found ${survivors.length}`)
  const matrix = encodingMatrix(k, m)
  const decoder = invert(survivors.map(index => matrix[index]))
  const size = shards[survivors[0]].length
  const picked = survivors.map(index => shards[index])
  return decoder.map(row => combine(row, picked, size))
}
