import assert from 'node:assert/strict'
import { verifyRung } from './contracts.mjs'

// Carry-less multiply, reduced by x^8 + x^4 + x^3 + x^2 + 1, one bit at a time.
function slowMul(a, b) {
  let product = 0
  for (; b > 0; b >>= 1) {
    if (b & 1) product ^= a
    a <<= 1
    if (a & 0x100) a ^= 0x11d
  }
  return product
}

await verifyRung('02', 'multiplicative group has 255 elements', ({ add, mul, div, inv }) => {
  for (let a = 1; a < 256; a += 1) {
    for (let b = 1; b < 256; b += 1) {
      if (mul(a, b) !== slowMul(a, b)) {
        assert.fail(`multiplicative group has 255 elements: mul(${a}, ${b}) should be ${slowMul(a, b)}, got ${mul(a, b)}`)
      }
    }
  }
  for (let a = 0; a < 256; a += 1) {
    for (let b = 1; b < 256; b += 1) assert.equal(mul(div(a, b), b), a, `division undoes multiplication: ${a} / ${b}`)
  }
  for (let a = 0; a < 256; a += 1) {
    assert.equal(mul(a, 0), 0, 'zero has no logarithm: guard it before the table lookup')
    assert.equal(mul(0, a), 0, 'zero has no logarithm: guard it before the table lookup')
  }
  assert.equal(add(0x53, 0xca), 0x99, 'addition is XOR')
  for (let a = 1; a < 256; a += 1) assert.equal(mul(a, inv(a)), 1, `inverse of ${a}`)
  assert.throws(() => div(5, 0), RangeError, 'division by zero is refused')
  assert.throws(() => inv(0), RangeError, 'zero has no inverse')
})
