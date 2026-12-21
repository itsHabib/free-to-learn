// Use four 15-second counts per minute. The caller supplies nonempty groups.
function summarize(counts, peak) {
  if (peak) return Math.max(...counts)
  return counts.reduce((sum, count) => sum + count, 0) / counts.length
}

function compare(groups, peak) {
  const values = groups.map(counts => summarize(counts, peak))
  const highest = Math.max(...values)
  // Equal scores deserve equal emphasis, even when all the counts are zero.
  const minutes = values.flatMap((value, index) => value === highest ? [index + 1] : [])
  return { values, highest, minutes }
}
