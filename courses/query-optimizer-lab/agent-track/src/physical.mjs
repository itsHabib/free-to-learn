// One page is the unit of transfer. Leaf entries point to heap (data) pages.
export function scanCosts({rows, rowBytes}, matches, {pageBytes = 4096, randomCost = 4, clustered = false} = {}) {
  const pages = Math.ceil(rows * rowBytes / pageBytes)
  const hits = Math.min(rows, Math.max(0, matches))
  const sequential = pages
  const leaf = Math.ceil(hits / 200)
  const fetch = clustered ? Math.ceil(hits * rowBytes / pageBytes) : hits * randomCost
  const index = 3 * randomCost + leaf + fetch
  return {sequential, index, method: index < sequential ? 'IndexScan' : 'SeqScan'}
}

export const footprint = relation => relation.rows * (relation.rowBytes + 16)

export function hashCost(build, probe, budget) {
  if (!(budget > 0)) throw Error('Memory budget must be positive')
  const buildBytes = footprint(build)
  const pages = Math.ceil(build.rows * build.rowBytes / 4096) + Math.ceil(probe.rows * probe.rowBytes / 4096)
  // Charge one write and one reread of both inputs for each modeled spill pass.
  const passes = Math.max(0, Math.ceil(Math.log2(Math.max(1, buildBytes / budget))))
  return {build: build.name, buildBytes, budget, passes, pageIO: pages * (1 + 2 * passes)}
}
