import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { runInNewContext } from "node:vm"

const source = readFileSync(new URL("rule.js", import.meta.url), "utf8")
const { shift, layers } = runInNewContext(source + "\n;Parallax")

const flat = layers(2, false)
const depth = layers(2, true)
assert.equal(flat.trees, -160)
assert.equal(flat.peak, flat.trees)
assert.equal(depth.trees, -160)
assert.equal(depth.peak, 120)
assert.equal(depth.ridge, 80)
assert.equal(depth.tram, 0)
assert.equal(shift(-2, 12), 0)
assert.equal(layers(-2, true).peak, -120)
assert.equal(layers(-2, false).peak, 160)
for (const repair of [true, false]) {
  for (const offset of Object.values(layers(0, repair))) assert.equal(offset, 0)
}
for (let i = -20; i <= 20; i++) {
  const step = i / 10
  const offsets = layers(step, true)
  assert.equal(offsets.tram, 0)
  assert.ok(Math.abs(offsets.trees + 80 * step) < 1e-9)
  assert.ok(Math.abs(offsets.peak - 60 * step) < 1e-9)
}
console.log("Tram stays centred at all 41 steps. Pines and peak reverse across centre.")
