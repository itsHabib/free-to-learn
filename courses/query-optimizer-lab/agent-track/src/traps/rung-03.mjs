import {counts} from '../statistics.mjs'

export function samplePairs(rows, first, second) {
  return {size: rows.length, a: counts(rows.map(row => row[first])), b: counts(rows.map(row => row[second]))}
}

export function estimatePair(stats, a, b, population = stats.size) {
  if (!stats.size) return 0
  return population * ((stats.a.get(a) ?? 0) / stats.size) * ((stats.b.get(b) ?? 0) / stats.size)
}
