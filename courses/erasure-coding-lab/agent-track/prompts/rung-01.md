# 1 · Can one extra shard rebuild a lost drive without changing the file?

A camera uploads a five-byte GPS record. The last two bytes are zero. Your store splits it across four drives and keeps one extra **check shard**: each of its bytes is the XOR of the bytes at the same position on the data drives. Drive 2 fails. Predict how many bytes the customer gets back.

**Ask your agent.** “Draw the stripe for a five-byte record split across four shards. Show which bytes are padding and where the store records how long the record really was. Explain how a reader tells padding from a real zero before writing code.”

**Build.** Export `encodeStripe(payload, k)` and `decodeStripe(stripe)` from `agent-track/src/mine/rung-01.mjs`. `payload` is a `Uint8Array`. `encodeStripe` returns `{ length, shardSize, shards }` with `k` data shards and one XOR shard, all `shardSize` bytes long. `decodeStripe` accepts the same object with at most one shard replaced by `null` and returns exactly the stored bytes. Refuse two missing shards with an error that says so.

**Run.** `node agent-track/lab.mjs 01 agent-track/src/mine`, then the rung 01 contract. Compare your output with the deliberate fault: `node agent-track/lab.mjs 01 agent-track/src/traps`.

**Review gate.** Agents often skip the length and trim zero bytes off the end after decoding. Every text file test passes. A record that ends in zero does not. Ask your agent which input would expose that before you accept its design.

**Transfer.** A customer stores a file of exactly zero bytes. Write down what your stripe stores, then add the case to your notes.
