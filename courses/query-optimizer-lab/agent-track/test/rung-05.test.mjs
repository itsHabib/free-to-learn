import assert from 'node:assert/strict'
import {searchSpace} from '../src/search.mjs'
import {exercise, rejectsResult} from './subject.mjs'

const table = name => ({name, rows: 100, seqCost: 10, indexes: {account: 12}})
const edge = (left, right) => ({left, right, key: 'account', distinct: 100})
const report = {tables: ['orders', 'customers', 'returns'].map(table),
  edges: [edge('orders', 'customers'), edge('customers', 'returns')], orderBy:'account'}

// Small-query oracle. Enumerate all connected left-deep extensions and every physical candidate.
// It shares only the declared scan/join prices, never the planner's pruning or subset winners.
function exhaustive(query) {
  const space = searchSpace(query)
  function visit(plan) {
    if (plan.mask === space.full) return space.finish(plan).cost
    let best = Infinity
    for (const options of space.base) {
      if (options[0].mask & plan.mask) continue
      for (const right of options) {
        for (const next of space.extend(plan, right)) best = Math.min(best, visit(next))
      }
    }
    return best
  }
  return Math.min(...space.base.flat().map(visit))
}

function ordered({optimize}) {
  const {best} = optimize(report)
  assert.equal(best.cost, exhaustive(report), 'pruned useful order before pricing the final sort')
  assert.equal(best.op, 'MergeJoin')
  assert.equal(best.order, 'account')
  assert.equal(best.cost, 436)
}
function compare({optimize}) {
  const five = {...report, tables: ['a','b','c','d','e'].map(table),
    edges: [edge('a','b'),edge('b','c'),edge('c','d'),edge('d','e')]}
  for (const query of [five, {...report, orderBy: null}, {...report, orderBy: 'receipt'},
    {...report, tables: report.tables.map((t,i) => ({...t, rows:i === 1 ? 120 : 75, indexes:i ? {} : t.indexes}))}]) {
    assert.equal(optimize(query).best.cost, exhaustive(query))
  }
  const permuted = {...five, tables: [...five.tables].reverse()}
  assert.equal(optimize(permuted).best.cost, optimize(five).best.cost)
  assert.throws(() => optimize({...report, edges: []}), /disconnected/)
}
await exercise('05', [['retain useful order all the way to the report', ordered], ['match exhaustive search through five tables', compare]],
  'one winner per subset pays for the final sort', trap => {
    const plan = trap.optimize(report).best
    assert.equal(plan.op, 'Sort')
    assert.ok(plan.cost > 1000)
    rejectsResult(() => ordered(trap), 'pruned useful order before pricing the final sort')
  })
