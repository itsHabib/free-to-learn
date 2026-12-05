import assert from 'node:assert/strict'
import {joinMatches, lessThan} from '../src/statistics.mjs'
import {exercise, rejectsResult} from './subject.mjs'

// A power-law tail with a celebrity customer owning precisely half the orders.
const tail = Array.from({length: 99}, (_, i) => Array(Math.floor(99 / (i + 1))).fill(i + 1)).flat()
const orders = [...Array(tail.length).fill(0), ...tail]
const incoming = [0, 0, 0]
const actual = incoming.reduce((total, key) => total + orders.filter(order => order === key).length, 0)
const estimate = ({analyze, equal}) => joinMatches(analyze(orders, 3, 8), incoming, equal)
function hot(subject) {
  assert.equal(estimate(subject), actual, 'underestimated celebrity join')
}
function bins({analyze, equal}) {
  const stats = analyze(orders, 3, 8)
  const mass = [...stats.common.values()].reduce((a,b) => a + b, 0)
  const sizes = stats.bins.map(b => b.rows)
  assert.equal(mass + sizes.reduce((a,b) => a + b, 0), orders.length)
  assert.ok(Math.max(...sizes) - Math.min(...sizes) <= 1)
  assert.equal(lessThan(stats, 1), tail.length)
  assert.equal(lessThan(stats, Infinity), orders.length)
  assert.equal(equal(analyze([4, 4], 3), 9), 0)
  assert.equal(equal(analyze([], 3), 4), 0)
  const uniform = analyze([1, 2, 3, 4], 0, 1)
  assert.equal(equal(uniform, 3), 1)
  assert.ok(lessThan(uniform, 2.5) > 0 && lessThan(uniform, 2.5) < 4)
}
await exercise('02', [['forecast duplicate hot-key probes', hot], ['conserve mass in equal-depth residual buckets', bins]],
  'uniform estimate misses by fiftyfold', trap => {
    assert.ok(Math.abs(actual / estimate(trap) - 50) < 1e-9)
    rejectsResult(() => hot(trap), 'underestimated celebrity join')
  })
