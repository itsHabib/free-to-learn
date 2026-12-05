import { mul, pow } from '../reference/rung-02.mjs'
import { combine } from '../reference/rung-03.mjs'

// The agent keeps an identity block for the data and then uses the first m rows
// of a plain Vandermonde matrix as the check rows, without making the stacked
// matrix invertible for every choice of k rows.
export function encodingMatrix(k, m) {
  const rows = []
  for (let r = 0; r < k; r += 1) rows.push(Array.from({ length: k }, (_, c) => (r === c ? 1 : 0)))
  for (let i = 0; i < m; i += 1) rows.push(Array.from({ length: k }, (_, j) => pow(i + 1, j)))
  return rows
}

export function encode(data, m) {
  const k = data.length
  const size = data[0]?.length ?? 0
  return encodingMatrix(k, m).map((row, r) => (r < k ? Uint8Array.from(data[r]) : combine(row, data, size)))
}

export { combine, mul }
