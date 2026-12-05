export function counts(values) {
  const frequencies = new Map()
  for (const value of values) frequencies.set(value, (frequencies.get(value) ?? 0) + 1)
  return frequencies
}

// Cut sorted ranks into bins. Each holds at most one more observation than another.
// Duplicate boundary values can occur in several bins.
export function histogram(values, bucketCount) {
  if (!Number.isInteger(bucketCount) || bucketCount < 1) throw Error('Use at least one bucket')
  const sorted = [...values].sort((a, b) => a - b)
  const n = Math.min(bucketCount, sorted.length)
  return Array.from({length: n}, (_, index) => {
    const start = Math.floor(index * sorted.length / n)
    const end = Math.floor((index + 1) * sorted.length / n)
    return {low: sorted[start], high: sorted[end - 1], rows: end - start}
  })
}

export function lessThan(stats, limit) {
  let estimated = 0
  for (const [value, rows] of stats.common) if (value < limit) estimated += rows
  for (const bin of stats.bins) {
    if (bin.high < limit) estimated += bin.rows
    else if (bin.low < limit) estimated += bin.rows * (limit - bin.low) / (bin.high - bin.low)
  }
  return estimated
}

export function summarize(values, keep, bucketCount) {
  if (!Number.isInteger(keep) || keep < 0) throw Error('Use a nonnegative common-value count')
  const frequencies = counts(values)
  const ranked = [...frequencies].sort((a, b) => b[1] - a[1] || a[0] - b[0])
  const common = new Map(ranked.slice(0, keep))
  const tail = values.filter(value => !common.has(value))
  return {rows: values.length, common, tailRows: tail.length, tailDistinct: frequencies.size - common.size,
    bins: histogram(tail, bucketCount)}
}

// Estimated rows from joining each incoming key to all matching rows.
export const joinMatches = (stats, incomingKeys, equality) =>
  incomingKeys.reduce((rows, key) => rows + equality(stats, key), 0)
