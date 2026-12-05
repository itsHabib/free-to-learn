// Each key names a join-key equivalence class, e.g. "account", shared across tables.
export function searchSpace({tables, edges, orderBy = null}) {
  if (!tables.length || tables.length > 12) throw Error('Use 1 to 12 tables')
  const bit = new Map(tables.map((table, i) => [table.name, 1 << i]))
  if (bit.size !== tables.length) throw Error('Table names must be unique')
  const links = edges.map(edge => {
    if (!bit.has(edge.left) || !bit.has(edge.right) || edge.left === edge.right || !(edge.distinct >= 1)) {
      throw Error('Invalid join edge')
    }
    return {...edge, leftBit: bit.get(edge.left), rightBit: bit.get(edge.right)}
  })
  const full = (1 << tables.length) - 1
  const base = tables.map(({name, rows, seqCost, indexes = {}}, index) => {
    const scan = {op: 'SeqScan', table: name, mask: 1 << index, rows, order: null, cost: seqCost}
    return [scan, ...Object.entries(indexes).map(([order, cost]) => ({...scan, op: 'IndexScan', order, cost}))]
  })
  // Estimate one cardinality per logical subset regardless of its physical plan.
  const cardinality = Array.from({length: full + 1}, (_, mask) => {
    let rows = 1
    for (const [i, table] of tables.entries()) if (mask & (1 << i)) rows *= table.rows
    for (const edge of links) if ((mask & edge.leftBit) && (mask & edge.rightBit)) rows /= edge.distinct
    return Math.round(rows)
  })
  function extend(left, right) {
    const joins = links.filter(edge =>
      ((edge.leftBit & left.mask) && (edge.rightBit & right.mask)) ||
      ((edge.rightBit & left.mask) && (edge.leftBit & right.mask)))
    if (!joins.length) return []
    const mask = left.mask | right.mask
    const touch = left.rows + right.rows
    const common = {mask, rows: cardinality[mask], left, right}
    const hash = {...common, op: 'HashJoin', order: null, cost: left.cost + right.cost + touch}
    const merges = joins.map(({key}) => {
      const l = ordered(left, key), r = ordered(right, key)
      return {...common, op: 'MergeJoin', left: l, right: r, order: key, cost: l.cost + r.cost + touch}
    })
    return [hash, ...merges]
  }
  return {full, base, extend, finish: plan => orderBy ? ordered(plan, orderBy) : plan}
}

function ordered(plan, key) {
  if (plan.order === key) return plan
  const cost = plan.cost + plan.rows * Math.log2(Math.max(1, plan.rows))
  return {op: 'Sort', mask: plan.mask, rows: plan.rows, order: key, input: plan, cost}
}

// A subset can only depend on smaller masks. Store the winners before extending them.
export function search(query, property) {
  const {full, base, extend, finish} = searchSpace(query)
  const frontier = Array.from({length: full + 1}, () => new Map())
  let considered = 0
  function offer(plan) {
    considered++
    const plans = frontier[plan.mask], key = property(plan)
    if (!plans.has(key) || plans.get(key).cost > plan.cost) plans.set(key, plan)
  }
  base.flat().forEach(offer)
  for (let mask = 1; mask < full; mask++) {
    for (const [i] of base.entries()) {
      if (mask & (1 << i)) continue
      for (const left of frontier[mask].values()) {
        for (const right of frontier[1 << i].values()) extend(left, right).forEach(offer)
      }
    }
  }
  const finals = [...frontier[full].values()].map(finish)
  if (!finals.length) throw Error('Join graph is disconnected')
  const best = finals.reduce((a, b) => a.cost <= b.cost ? a : b)
  return {best, frontier, considered}
}
