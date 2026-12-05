// Rung 2 · Byte arithmetic in GF(2^8) with the 0x11d polynomial and generator 2.
// Every nonzero byte is a power of 2. Those powers repeat every 255 steps.

const POLY = 0x11d
export const EXP = new Uint8Array(510)
export const LOG = new Int16Array(256).fill(-1)

let value = 1
for (let power = 0; power < 255; power += 1) {
  EXP[power] = value
  LOG[value] = power
  value <<= 1
  if (value & 0x100) value ^= POLY
}
for (let power = 255; power < 510; power += 1) EXP[power] = EXP[power - 255]

export function add(a, b) {
  return a ^ b
}

export function mul(a, b) {
  if (a === 0 || b === 0) return 0
  return EXP[(LOG[a] + LOG[b]) % 255]
}

export function inv(a) {
  if (a === 0) throw new RangeError('zero has no inverse')
  return EXP[(255 - LOG[a]) % 255]
}

export function div(a, b) {
  if (b === 0) throw new RangeError('division by zero')
  return mul(a, inv(b))
}

export function pow(a, n) {
  if (n === 0) return 1
  if (a === 0) return 0
  return EXP[(LOG[a] * n) % 255]
}
