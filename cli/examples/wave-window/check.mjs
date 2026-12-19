import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const source = readFileSync(new URL('rule.js', import.meta.url), 'utf8')
const { fractionAt, timeAt, markers } = runInNewContext(source + '\n({ fractionAt, timeAt, markers })')
const full = [0, 8]
const zoom = [1, 3]
assert.deepEqual({ ...markers(2, full, zoom, false) }, { fullX: .25, zoomX: .25, zoomTime: 1.5 })
assert.deepEqual({ ...markers(2, full, zoom, true) }, { fullX: .25, zoomX: .5, zoomTime: 2 })
assert.equal(markers(2.5, full, zoom, false).zoomTime, 1.625)
assert.equal(markers(2.5, full, zoom, true).zoomX, .75)
assert.equal(markers(1, full, zoom, true).zoomX, 0)
assert.equal(markers(3, full, zoom, true).zoomX, 1)
assert.equal(markers(2, [0, 16], zoom, false).zoomTime, 1.25)
assert.equal(markers(2, [0, 16], zoom, true).zoomTime, 2)
assert.equal(markers(13, [10, 18], [12, 14], true).zoomX, .5)
for (const time of [1, 1.5, 2, 2.5, 3]) {
  assert.equal(timeAt(fractionAt(time, full), full), time)
  assert.equal(markers(time, full, zoom, true).zoomTime, time)
}
// A time outside this zoom stays outside. A caller can move the window.
assert.equal(fractionAt(0, zoom), -.5)
console.log('Waveform passed for copied positions, shared times, both edges and a longer take.')
