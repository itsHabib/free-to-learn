import { div, mul } from '../reference/rung-02.mjs'
import { combine, encodingMatrix } from '../reference/rung-03.mjs'

// The agent writes Gauss-Jordan elimination straight from the textbook and
// divides by the diagonal entry without looking for a nonzero pivot below it.
export function invert(matrix) {
  const n = matrix.length
  const work = matrix.map((row, r) => [...row, ...Array.from({ length: n }, (_, c) => (r === c ? 1 : 0))])
  for (let col = 0; col < n; col += 1) {
    const scale = work[col][col]
    work[col] = work[col].map(value => div(value, scale))
    for (let r = 0; r < n; r += 1) {
      if (r === col) continue
      const factor = work[r][col]
      work[r] = work[r].map((value, c) => value ^ mul(factor, work[col][c]))
    }
  }
  return work.map(row => row.slice(n))
}

export function decode(shards, k, m) {
  const survivors = shards.flatMap((shard, index) => (shard ? [index] : [])).slice(0, k)
  if (survivors.length < k) throw new Error(`need ${k} survivors, found ${survivors.length}`)
  const matrix = encodingMatrix(k, m)
  const decoder = invert(survivors.map(index => matrix[index]))
  const size = shards[survivors[0]].length
  return decoder.map(row => combine(row, survivors.map(index => shards[index]), size))
}
