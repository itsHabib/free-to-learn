import assert from 'node:assert/strict'
import { test } from 'node:test'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

// Each rung runs one contract three ways: the worked module must pass it, the
// deliberate fault must fail it at the named check, and EC_CANDIDATE (your own
// folder) is tested when you set it.
export async function verifyRung(number, reason, contract) {
  const reference = await import(`../src/reference/rung-${number}.mjs`)
  const trap = await import(`../src/traps/rung-${number}.mjs`)
  test(`rung ${number} · reference meets the contract`, () => contract(reference))
  test(`rung ${number} · trap breaks the contract at “${reason}”`, () => {
    assert.throws(() => contract(trap), error => String(error.message).includes(reason))
  })
  if (process.env.EC_CANDIDATE) {
    const file = resolve(process.env.EC_CANDIDATE, `rung-${number}.mjs`)
    test(`rung ${number} · your implementation`, async () => contract(await import(pathToFileURL(file))))
  }
}

export function bytes(seed, length) {
  let state = seed >>> 0 || 1
  return Uint8Array.from({ length }, () => {
    state ^= state << 13
    state ^= state >>> 17
    state ^= state << 5
    return state & 0xff
  })
}

export function* choose(n, k, start = 0, picked = []) {
  if (picked.length === k) {
    yield picked
    return
  }
  for (let i = start; i < n; i += 1) yield* choose(n, k, i + 1, [...picked, i])
}

export function shardsOf(seed, k, size) {
  return Array.from({ length: k }, (_, i) => bytes(seed * 31 + i, size))
}
