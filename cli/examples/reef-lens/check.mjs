import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const source = readFileSync(new URL('rule.js', import.meta.url), 'utf8')
const { project, zoomAt, compareZoom } = runInNewContext(source + '\n({ project, zoomAt, compareZoom })')
const start = { scale: 1, x: 0, y: 0 }
const centre = { x: 480, y: 300 }
const eye = { x: 640, y: 180 }
const star = { x: 288, y: 444 }
const zoom = (target, scale, hold) => compareZoom(start, centre, target, scale, hold)
const loose = zoom(eye, 1.5, false)
const held = zoom(eye, 1.5, true)
assert.deepEqual({ ...loose.point }, { x: 720, y: 120 })
assert.equal(loose.gap, 100)
assert.equal(held.gap, 0)
assert.deepEqual({ ...held.view }, { scale: 1.5, x: -320, y: -90 })
assert.equal(zoom(eye, 1.75, false).gap, 150)
assert.equal(zoom(star, 2, false).gap, 240)
assert.equal(zoom(centre, 2, false).gap, 0)
assert.equal(zoom(star, 1, false).gap, 0)
for (const point of [eye, star, centre, { x: 0, y: 0 }, { x: 960, y: 600 }]) {
  const first = project(held.view, point)
  const next = zoomAt(held.view, first, 2.3)
  const again = project(next, point)
  assert.ok(Math.hypot(first.x - again.x, first.y - again.y) < 1e-9)
}
assert.throws(() => zoomAt(start, eye, 0), /positive/)
console.log('Eye gap 100 → 0 picture pixels at 1.5×. Star, centre, corners and repeated zoom passed.')
