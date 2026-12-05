// Work units model repeated comparisons versus building and probing a lookup table.
export function joinWork(outerRows, innerRows) {
  const nested = outerRows * innerRows
  const hash = 2 * (outerRows + innerRows)
  return {nested, hash, method: nested <= hash ? 'NestedLoopJoin' : 'HashJoin'}
}
