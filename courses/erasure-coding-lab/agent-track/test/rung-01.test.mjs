import assert from 'node:assert/strict'
import { bytes, verifyRung } from './contracts.mjs'

await verifyRung('01', 'trailing zeros are data', ({ encodeStripe, decodeStripe }) => {
  const plain = Uint8Array.from([72, 101, 108, 108, 111])
  const stripe = encodeStripe(plain, 2)
  assert.equal(stripe.shards.length, 3, 'two data shards plus one check shard')
  for (let lost = 0; lost < 3; lost += 1) {
    const damaged = { ...stripe, shards: stripe.shards.map((s, i) => (i === lost ? null : s)) }
    assert.deepEqual(decodeStripe(damaged), plain, `rebuilds after losing shard ${lost}`)
  }
  // A sensor log and an image both end in zero bytes on unaligned lengths.
  for (const payload of [Uint8Array.from([9, 8, 7, 0, 0]), Uint8Array.from([0, 0, 0]), bytes(7, 1001).fill(0, 990)]) {
    const stripe = encodeStripe(payload, 4)
    const damaged = { ...stripe, shards: stripe.shards.map((s, i) => (i === 1 ? null : s)) }
    assert.deepEqual(decodeStripe(damaged), payload, 'trailing zeros are data: decode must return the framed length')
  }
  const two = { ...stripe, shards: [null, null, stripe.shards[2]] }
  assert.throws(() => decodeStripe(two), /lost/, 'one check shard cannot cover two losses')
})
