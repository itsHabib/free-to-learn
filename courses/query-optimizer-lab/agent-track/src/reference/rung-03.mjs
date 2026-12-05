export function samplePairs(rows, first, second) {
  const pairs = new Map()
  for (const row of rows) {
    const a = row[first], b = row[second]
    if (!pairs.has(a)) pairs.set(a, new Map())
    const partners = pairs.get(a)
    partners.set(b, (partners.get(b) ?? 0) + 1)
  }
  return {size: rows.length, pairs}
}

export function estimatePair(stats, a, b, population = stats.size) {
  const count = stats.pairs.get(a)?.get(b) ?? 0
  return stats.size ? population * count / stats.size : 0
}
