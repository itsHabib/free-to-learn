import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const source = readFileSync(new URL('./rule.js', import.meta.url), 'utf8')
const { summarize, compare } = runInNewContext(source + '\n({ summarize, compare })')
const counts = [[3, 5, 4, 4], [7, 7, 8, 2], [2, 2, 14, 2], [7, 7, 7, 7], [2, 3, 5, 2]]
const means = compare(counts, false)
const peaks = compare(counts, true)
assert.deepEqual([...means.values], [4, 6, 5, 7, 3])
assert.deepEqual([...peaks.values], [5, 8, 14, 7, 5])
assert.deepEqual([...means.minutes], [4])
assert.deepEqual([...peaks.minutes], [3])
assert.equal(summarize([2, 2, 14, 2], false), 5)
assert.equal(summarize([2, 2, 14, 2], true), 14)
assert.equal(summarize([1, 2], false), 1.5)
assert.equal(summarize([0], true), 0)
assert.deepEqual([...compare([[0], [0]], true).minutes], [1, 2])
counts[2][2] = 6
assert.equal(compare(counts, false).values[2], 3)
assert.deepEqual([...compare(counts, true).minutes], [2])
counts[2][2] = 18
assert.equal(compare(counts, false).highest, 7)
assert.equal(compare(counts, true).highest, 18)
console.log('Firefly counts passed for averages, peaks, changed bursts, ties and zero.')
