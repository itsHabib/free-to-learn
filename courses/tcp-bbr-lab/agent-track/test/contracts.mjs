import assert from 'node:assert/strict'
import { test } from 'node:test'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

export async function verifyRung(number, reason, contract) {
  const reference = await import(`../src/reference/rung-${number}.mjs`)
  const trap = await import(`../src/traps/rung-${number}.mjs`)
  test(`rung ${number} · reference meets the contract`, () => contract(reference))
  test(`rung ${number} · trap breaks the contract at “${reason}”`, () => {
    assert.throws(() => contract(trap), error =>
      error.code === 'ERR_ASSERTION' && error.message.includes(reason))
  })
  if (process.env.BBR_CANDIDATE) {
    const file = resolve(process.env.BBR_CANDIDATE, `rung-${number}.mjs`)
    test(`rung ${number} · your implementation`, async () => contract(await import(pathToFileURL(file))))
  }
}
