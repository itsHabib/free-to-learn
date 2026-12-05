// Rung 1 · One XOR check shard over k data shards, with the payload length framed.
// Shards are padded to equal size, so the stored length is the only way to tell
// a real trailing zero from padding.

export function encodeStripe(payload, k) {
  if (!(payload instanceof Uint8Array)) throw new TypeError('payload must be a Uint8Array')
  if (!Number.isInteger(k) || k < 1) throw new RangeError('k must be a positive integer')
  const shardSize = Math.max(1, Math.ceil(payload.length / k))
  const shards = []
  for (let i = 0; i < k; i += 1) {
    const shard = new Uint8Array(shardSize)
    shard.set(payload.subarray(i * shardSize, (i + 1) * shardSize))
    shards.push(shard)
  }
  shards.push(xorAll(shards, shardSize))
  return { length: payload.length, shardSize, shards }
}

export function decodeStripe(stripe) {
  const { length, shardSize, shards } = stripe
  if (!Number.isInteger(length) || length < 0) throw new RangeError('stripe has no framed length')
  const missing = shards.flatMap((shard, index) => (shard ? [] : [index]))
  if (missing.length > 1) throw new Error(`one check shard cannot rebuild ${missing.length} lost shards`)
  const whole = shards.slice()
  if (missing.length === 1) whole[missing[0]] = xorAll(shards.filter(Boolean), shardSize)
  const data = whole.slice(0, -1)
  const out = new Uint8Array(data.length * shardSize)
  data.forEach((shard, i) => out.set(shard, i * shardSize))
  return out.slice(0, length)
}

function xorAll(shards, size) {
  const out = new Uint8Array(size)
  for (const shard of shards) {
    for (let i = 0; i < size; i += 1) out[i] ^= shard[i]
  }
  return out
}
