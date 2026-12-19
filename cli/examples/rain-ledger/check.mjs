import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const source = readFileSync(new URL('rule.js', import.meta.url), 'utf8')
const rainfall = runInNewContext(source + '\nrainfall')
const week = [6, 2, 0, null, 7, 4, 1]
const filled = rainfall(week, false)
const gaps = rainfall(week, true)
assert.deepEqual([...filled.dry], [2, 3])
assert.equal(filled.segments.length, 1)
assert.deepEqual([...gaps.dry], [2])
assert.deepEqual([...gaps.missing], [3])
assert.equal(gaps.segments.length, 2)
assert.equal(gaps.segments[0].at(-1).day, 2)
assert.equal(gaps.segments[1][0].day, 4)
assert.equal(gaps.segments[1][0].mm, 7)
assert.equal(week[3], null)
const two = rainfall([6, 2, 0, null, null, 4, 1], true)
assert.deepEqual([...two.missing], [3, 4])
assert.equal(two.segments[1][0].day, 5)
const isolated = rainfall([null, 0, null, 4, null], true)
assert.deepEqual([...isolated.dry], [1])
assert.equal(isolated.segments.length, 2)
assert.equal(isolated.segments[1].length, 1)
assert.equal(rainfall([null, null], true).segments.length, 0)
assert.equal(rainfall([], false).dry.length, 0)
assert.equal(rainfall([3, 0, 8], true).segments.length, 1)
console.log('Rainfall passed for gaps, false zeros, adjacent blanks, isolated points and empty records.')
