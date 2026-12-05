import assert from 'node:assert/strict'
import {database, execute, fields, filter, indexScan, join, scan} from '../src/operators.mjs'
import {exercise, rejectsResult} from './subject.mjs'

const customers = scan('c', ['id'])
const receipts = scan('r', ['buyer', 'paid'])
const query = (op, kind) => join(op, kind, customers, receipts, 'c.id', 'r.buyer')
const unpaid = {column: 'r.paid', op: 'isNull'}
const db = database({c: [{id: 1}, {id: 2}, {id: 3}, {id: null}],
  r: [{buyer: 1, paid: true}, {buyer: 2, paid: null}, {buyer: 2, paid: null}, {buyer: null, paid: null}]},
  [['r', 'buyer']])

function outer({pushdown}) {
  for (const op of ['NestedLoopJoin', 'HashJoin']) {
    const plan = filter(query(op, 'left'), unpaid)
    const result = execute(pushdown(plan), db)
    assert.deepEqual(result.map(row => row['c.id']), [2, 2, 3, null], 'lost unmatched customers')
    assert.deepEqual(result, execute(plan, db))
    assert.deepEqual(fields(pushdown(plan)), fields(plan))
  }
}
function legal({pushdown}) {
  for (const [kind, column, child] of [['inner', 'r.paid', 'right'], ['left', 'c.id', 'left']]) {
    const plan = filter(query('HashJoin', kind), {column, op: 'eq', value: column === 'c.id' ? 2 : true})
    const moved = pushdown(plan)
    assert.equal(moved[child].op, 'Filter', 'legal filter should reach the input')
    assert.deepEqual(execute(moved, db), execute(plan, db))
  }
  const indexed = indexScan('r', ['buyer', 'paid'], 'buyer', 2)
  assert.deepEqual(execute(indexed, db), execute(filter(receipts, {column: 'r.buyer', op: 'eq', value: 2}), db))
}
await exercise('01', [['preserve outer rows and duplicate matches', outer], ['move legal filters and execute index probes', legal]],
  'eager inner conversion loses customers', trap => {
    legal(trap)
    rejectsResult(() => outer(trap), 'lost unmatched customers')
  })
