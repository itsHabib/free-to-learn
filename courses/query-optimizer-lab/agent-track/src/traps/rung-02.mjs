import {summarize} from '../statistics.mjs'

export const analyze = (values, keep = 5, bins = 8) => summarize(values, 0, bins)
export const equal = stats => stats.rows / Math.max(1, stats.tailDistinct)
