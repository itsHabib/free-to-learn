# 5 · What if a drive returns wrong bytes without reporting an error?

Your decoder rebuilds shards it knows are missing. A worn drive can flip one bit and still answer the read. The decoder treats those bytes as good and mixes the error into every rebuilt byte.

When each shard is written, store a **CRC-32** checksum: a 32-bit fingerprint that changes when any bit changes. On every read, recompute it. A mismatch turns a silent fault into a known missing shard. A background **scrub** reads every shard on a schedule so rot is found before a customer needs the file.

Predict what a reader returns if data shard 0 has one flipped bit and both check shards are healthy.

**Ask your agent.** “Describe the read path from stored shards and saved checksums to returned data. Say when a shard counts as missing, and what happens when more shards are bad than there are checks. Then write code.”

**Build.** Export `crc32(bytes)`, `seal(data, m)`, `scrub(stored)` and `readStripe(stored, k, m)` from `agent-track/src/mine/rung-05.mjs`. `seal` returns `{ bytes, crc }` for each stored shard. `scrub` lists the indexes whose checksum fails. `readStripe` returns `{ data, corrupt }` and throws an error containing `corrupt` when the damage exceeds `m`.

**Run.** `node agent-track/lab.mjs 05 agent-track/src/mine`. The contract flips bits in every shard, mixes a lost drive with a rotted shard, and checks the standard CRC-32 value for `123456789`.

**Review gate.** Agents often save checksums but rebuild from the first `k` shards without checking them. The returned file is wrong even though a healthy check shard was sitting unused. Ask your agent to show the read path with one flipped bit before you accept it.

**Transfer.** A checksum itself can rot. Ask your agent how a reader should treat a shard whose checksum is unreadable, and add the case.
