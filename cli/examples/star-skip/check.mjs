import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const source = readFileSync(new URL('rule.js', import.meta.url), 'utf8')
const { closest, routes, flight } = runInNewContext(source + '\n({ closest, routes, flight })')
const [first, second, third] = routes
const along = 80 * 160 + (-30) * (-60)
const length2 = 160 * 160 + (-60) * (-60)
const fraction = along / length2
assert.equal(fraction, 0.5)
const [launch, firstStop] = flight(first, 4, 240, true, 1).dots
const midway = closest(launch, firstStop, first[0], true)
assert.equal(midway.x, 160)
assert.equal(midway.y, 322)
assert.equal(closest(launch, firstStop, first[1], true).x, firstStop.x)
assert.equal(flight(first, 4, 240, true, 1).catches[1], -1)
assert.deepEqual([...flight(first, 4, 240, false).catches], [-1, 2, -1])
assert.deepEqual([...flight(first, 4, 240, true).catches], [1, 2, 4])
assert.equal(flight(first, 4, 240, true, 0).count, 0)
assert.equal(flight(first, 4, 240, true, 3).count, 2)
assert.equal(flight(first, 8, 240, false).count, 3)
assert.equal(flight(first, 5, 240, false).count, 0)
assert.equal(flight(first, 4, 0, true).count, 1)
assert.equal(flight(second, 4, 80, true).count, 3)
assert.equal(flight(third, 4, 160, true).count, 3)
const start = { x: 4, y: 0 }
const end = { x: 8, y: 0 }
assert.equal(closest(start, end, { x: 0, y: 1 }, true).x, 4)
assert.equal(closest(start, end, { x: 7, y: 3 }, true).x, 7)
assert.equal(closest(start, end, { x: 12, y: 2 }, true).x, 8)
assert.equal(closest(start, start, end, true).x, 4)
assert.equal(flight([{ x: 125, y: 322 }], 4, 0, true).count, 1)
assert.equal(flight([{ x: 125, y: 321 }], 4, 0, true).count, 0)
const revised = [first[0], first[1], { x: 640, y: 190 }]
assert.equal(flight(revised, 4, 240, true).count, 2)
assert.equal(flight(revised, 4, 200, true).count, 3)
console.log(
  'Star skip passed sampled and swept hits, endpoints, all routes, exact radius and a moved star.',
)
