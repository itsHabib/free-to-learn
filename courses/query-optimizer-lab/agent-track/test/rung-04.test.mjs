import assert from 'node:assert/strict'
import {exercise, rejectsResult} from './subject.mjs'

const orders = {name: 'orders', rows: 10000, rowBytes: 84}
const shops = {name: 'shops', rows: 500, rowBytes: 84}
const budget = 100000
function fit({planHash}) {
  for (const [outer, inner] of [[orders, shops], [shops, orders]]) {
    const plan = planHash(outer, inner, budget)
    assert.equal(plan.build, 'shops', 'larger hash build spilled')
    assert.equal(plan.buildBytes, 50000)
    assert.equal(plan.passes, 0)
  }
  const wide = {name: 'wide', rows: 100, rowBytes: 4096}
  assert.equal(planHash(wide, shops, budget).build, 'shops')
  assert.ok(planHash(wide, orders, 1024).passes > 0)
}
function crossover({scanCosts}) {
  assert.equal(scanCosts(orders, 1).method, 'IndexScan')
  assert.equal(scanCosts(orders, 5000).method, 'SeqScan')
  assert.equal(scanCosts(orders, 5000, {clustered:true}).method, 'IndexScan')
  assert.ok(scanCosts(orders, 5000).index > scanCosts(orders, 5000, {clustered:true}).index)
}
await exercise('04', [['fit the smaller byte footprint', fit], ['cross from seeks to sequential reads', crossover]],
  'outer-first build requires ten budgets', trap => {
    crossover(trap)
    const bad = trap.planHash(orders, shops, budget)
    assert.equal(bad.buildBytes / budget, 10)
    assert.ok(bad.passes >= 1)
    rejectsResult(() => fit(trap), 'larger hash build spilled')
  })
