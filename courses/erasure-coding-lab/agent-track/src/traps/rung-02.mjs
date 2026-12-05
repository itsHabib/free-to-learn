// The agent builds a 256-entry power table and wraps exponents with % 256.
// Nonzero bytes repeat every 255 powers, so products whose logs add past 255 land
// one step too low, and log(0) is never guarded.
const POLY = 0x11d
const EXP = new Uint8Array(256)
const LOG = new Int16Array(256)
let value = 1
for (let power = 0; power < 256; power += 1) {
  EXP[power] = value
  if (power < 255) LOG[value] = power
  value <<= 1
  if (value & 0x100) value ^= POLY
}

export const add = (a, b) => a ^ b
export const mul = (a, b) => EXP[(LOG[a] + LOG[b]) % 256]
export const inv = a => EXP[(255 - LOG[a]) % 256]
export const div = (a, b) => mul(a, inv(b))
export const pow = (a, n) => EXP[(LOG[a] * n) % 256]
