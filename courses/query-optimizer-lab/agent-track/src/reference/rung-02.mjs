import {summarize} from '../statistics.mjs'

export const analyze = (values, keep = 5, bins = 8) => summarize(values, keep, bins)
export function equal(stats, key) {
  if (stats.common.has(key)) return stats.common.get(key)
  if (!stats.bins.some(bin => bin.low <= key && key <= bin.high)) return 0
  return stats.tailRows / stats.tailDistinct
}
