import assert from 'node:assert/strict'
import {joinWork} from '../src/join-work.mjs'
import {exercise, rejectsResult} from './subject.mjs'

const sales = Array.from({length: 400}, (_, i) => i < 20 ? {country:'DE', currency:'EUR'} : {country:'US', currency:'USD'})
const estimate = ({samplePairs, estimatePair}) => estimatePair(samplePairs(sales, 'country', 'currency'), 'DE', 'EUR')
function linked(subject) {
  const truth = sales.filter(row => row.country === 'DE' && row.currency === 'EUR').length
  assert.equal(estimate(subject), truth, 'missed country/currency dependence')
  assert.equal(joinWork(estimate(subject), 1000).method, 'HashJoin')
}
function partial({samplePairs, estimatePair}) {
  const pairs = [{a:'1', b:'23'}, {a:'12', b:'3'}, {a:'1', b:'3'}, {a:'1', b:'3'}]
  const stats = samplePairs(pairs, 'a', 'b')
  assert.equal(estimatePair(stats, '1', '3', 40), 20)
  assert.equal(estimatePair(stats, '12', '23', 40), 0)
  assert.equal(estimatePair(samplePairs([], 'a', 'b'), '1', '3'), 0)
}
await exercise('03', [['choose a join from observed pairs', linked], ['separate ambiguous keys and partial dependence', partial]],
  'independent marginals pick a quadratic loop', trap => {
    assert.equal(estimate(trap), 1)
    assert.equal(joinWork(estimate(trap), 1000).method, 'NestedLoopJoin')
    assert.equal(joinWork(20, 1000).nested, 20000)
    rejectsResult(() => linked(trap), 'missed country/currency dependence')
  })
