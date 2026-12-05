// Rung 3 · A systematic (k, m) encoder. The top k rows copy the data. The m check
// rows come from a Cauchy matrix, so every k x k choice of rows is invertible.
import { add, inv, mul } from './rung-02.mjs'

export function encodingMatrix(k, m) {
  if (!Number.isInteger(k) || !Number.isInteger(m) || k < 1 || m < 0) throw new RangeError('k and m must be whole numbers')
  if (k + m > 256) throw new RangeError('GF(2^8) offers at most 256 distinct points')
  const rows = []
  for (let r = 0; r < k; r += 1) rows.push(Array.from({ length: k }, (_, c) => (r === c ? 1 : 0)))
  // Check row i uses x = k + i and column j uses y = j. The sets never overlap,
  // so x + y (XOR) is never zero.
  for (let i = 0; i < m; i += 1) rows.push(Array.from({ length: k }, (_, j) => inv(add(k + i, j))))
  return rows
}

export function encode(data, m) {
  const k = data.length
  const size = data[0]?.length ?? 0
  if (data.some(shard => shard.length !== size)) throw new RangeError('data shards must share one size')
  const matrix = encodingMatrix(k, m)
  return matrix.map((row, r) => (r < k ? Uint8Array.from(data[r]) : combine(row, data, size)))
}

export function combine(row, shards, size) {
  const out = new Uint8Array(size)
  row.forEach((coefficient, j) => {
    if (coefficient === 0) return
    for (let b = 0; b < size; b += 1) out[b] ^= mul(coefficient, shards[j][b])
  })
  return out
}
