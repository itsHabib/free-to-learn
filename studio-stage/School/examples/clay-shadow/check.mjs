import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { runInNewContext } from "node:vm"

const source = readFileSync(new URL("rule.js", import.meta.url), "utf8")
const { pose } = runInNewContext(source + "\n;Court")
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, a + " should equal " + b)

for (const sun of [45, 60, 90]) {
  assert.deepEqual(pose(0, sun, false), pose(0, sun, true))
}
const low = pose(2, 45, false)
const high = pose(4, 45, false)
close(high.shadowX, 3.3)
close(low.ballY - low.shadowY, high.ballY - high.shadowY)

const cast = pose(4, 45, true)
close(cast.shadowX, 7.3)
close(cast.shadowY, 0)
close(cast.ballY, high.ballY)
close(cast.halfWidth, 3.3 * Math.SQRT2)
close(cast.softness, .43)
close(pose(4, 60, true).shadowX, 7.3 / Math.sqrt(3))

const overhead = pose(4, 90, true)
close(overhead.shadowX, 0)
close(overhead.halfWidth, 3.3)
assert.ok(overhead.halfDepth < overhead.halfWidth)
for (let elevation = 45; elevation <= 90; elevation++) {
  const view = pose(4, elevation, true)
  const contact = pose(0, elevation, true)
  close(Math.hypot(view.sun.x, view.sun.y, view.sun.z), 1)
  assert.ok(view.shadowX >= contact.shadowX)
  assert.ok(view.softness > contact.softness)
  close(view.shadowY, 0)
}
console.log("The shadow stays on the painted line at all 46 sun angles. Both methods agree at contact.")
