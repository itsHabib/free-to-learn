// Rung 5 · Seal each shard with a CRC-32 recorded at write time. On read, a shard
// whose bytes no longer match its checksum is treated as missing, so bit rot
// becomes an ordinary erasure instead of poisoning the rebuild.
import { encode } from './rung-03.mjs'
import { decode } from './rung-04.mjs'

const TABLE = new Uint32Array(256)
for (let n = 0; n < 256; n += 1) {
  let c = n
  for (let bit = 0; bit < 8; bit += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  TABLE[n] = c >>> 0
}

export function crc32(bytes) {
  let c = 0xffffffff
  for (const byte of bytes) c = TABLE[(c ^ byte) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

export function seal(data, m) {
  return encode(data, m).map(bytes => ({ bytes, crc: crc32(bytes) }))
}

export function scrub(stored) {
  return stored.flatMap((shard, index) => (shard && crc32(shard.bytes) !== shard.crc ? [index] : []))
}

export function readStripe(stored, k, m) {
  const corrupt = scrub(stored)
  const usable = stored.map((shard, index) => (shard && !corrupt.includes(index) ? shard.bytes : null))
  const lost = usable.filter(shard => !shard).length
  if (lost > m) throw new Error(`${lost} shards are missing or corrupt; only ${m} can be rebuilt`)
  return { data: decode(usable, k, m), corrupt }
}
