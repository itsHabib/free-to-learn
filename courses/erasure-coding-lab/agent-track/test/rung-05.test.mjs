import assert from 'node:assert/strict'
import { choose, shardsOf, verifyRung } from './contracts.mjs'

await verifyRung('05', 'a bit-rotted shard must be treated as missing', ({ crc32, seal, scrub, readStripe }) => {
  assert.equal(crc32(new TextEncoder().encode('123456789')), 0xcbf43926, 'standard CRC-32 check value')
  const [k, m] = [4, 2]
  const data = shardsOf(55, k, 64)
  const clean = seal(data, m)
  assert.deepEqual(readStripe(clean, k, m).data, data, 'a clean stripe reads back unchanged')
  for (let victim = 0; victim < k + m; victim += 1) {
    for (const bit of [0, 7, 300]) {
      const stored = clean.map(s => ({ bytes: Uint8Array.from(s.bytes), crc: s.crc }))
      stored[victim].bytes[bit >> 3] ^= 1 << (bit & 7)
      const { data: rebuilt, corrupt } = readStripe(stored, k, m)
      assert.deepEqual(rebuilt, data, `a bit-rotted shard must be treated as missing: shard ${victim}, bit ${bit}`)
      assert.deepEqual(corrupt, [victim], 'the corrupt shard is named')
      assert.deepEqual(scrub(stored), [victim], 'a scrub finds it before any reader does')
    }
  }
  for (const [a, b] of choose(k + m, 2)) {
    const stored = clean.map((s, i) => (i === a ? null : { bytes: Uint8Array.from(s.bytes), crc: s.crc }))
    stored[b].bytes[0] ^= 0x40
    assert.deepEqual(readStripe(stored, k, m).data, data, 'one lost drive plus one rotted shard still fits in two checks')
  }
  const tooMany = clean.map((s, i) => ({ bytes: Uint8Array.from(s.bytes), crc: s.crc }))
  for (const i of [0, 1, 2]) tooMany[i].bytes[1] ^= 1
  assert.throws(() => readStripe(tooMany, k, m), /corrupt/, 'more damage than checks is refused, never guessed')
})
