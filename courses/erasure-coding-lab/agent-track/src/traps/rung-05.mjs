import { decode } from '../reference/rung-04.mjs'
import { crc32, seal, scrub } from '../reference/rung-05.mjs'

// The agent stores checksums but reads the first k shards that are present and
// rebuilds from them directly. A bit-rotted survivor flows into the output.
export function readStripe(stored, k, m) {
  const usable = stored.map(shard => (shard ? shard.bytes : null))
  return { data: decode(usable, k, m), corrupt: [] }
}

export { crc32, seal, scrub }
