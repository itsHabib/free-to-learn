import { encodeStripe as encodeFramed, decodeStripe as decodeFramed } from '../reference/rung-01.mjs'

// The agent "simplifies" the stripe: it drops the stored length and trims the
// padding by stripping zero bytes from the end of the decoded output.
export function encodeStripe(payload, k) {
  const { shardSize, shards } = encodeFramed(payload, k)
  return { shardSize, shards }
}

export function decodeStripe(stripe) {
  const padded = decodeFramed({ ...stripe, length: stripe.shards.length * stripe.shardSize })
  let end = padded.length
  while (end > 0 && padded[end - 1] === 0) end -= 1
  return padded.slice(0, end)
}
