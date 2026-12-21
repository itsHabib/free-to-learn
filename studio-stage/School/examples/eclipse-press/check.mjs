import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const source = readFileSync(new URL('rule.js', import.meta.url), 'utf8')
const bitmap = runInNewContext(source + '\nbitmap')
const size = (...args) => Object.values(bitmap(...args))

assert.deepEqual(size(640, 400, 3, false), [1920, 1200])
assert.deepEqual(size(640, 400, 3, true), [960, 600])
assert.deepEqual(size(640, 400, 1, true), [640, 400])
assert.deepEqual(size(640, 400, 1.5, true), [960, 600])
assert.deepEqual(size(640, 400, 3, true, 1024000), [1280, 800])
assert.deepEqual(size(400, 640, 2, true), [600, 960])
assert.deepEqual(size(301, 170, 2, true, 50100), [297, 168])
assert.deepEqual(size(1000, 1, 1, true, 10), [10, 1])
for (const density of [1, 1.25, 2, 3, 4]) {
  const { width, height } = bitmap(815, 490, density, true)
  assert.ok(width * height <= 576000)
}
console.log('Eclipse passed the 3× request, exact cap, lower density, portrait and fractional sizes.')
