# 3 · Which check rows let any k survivors rebuild the data?

You now store `k` data shards and `m` check shards. The data shards are stored unchanged, which keeps normal reads fast. Each check shard is a weighted mix of all the data shards. The weights form the **encoding matrix**: one row per stored shard. The top `k` rows are the identity, so they just copy the data.

Any `k` survivors can rebuild the file only if the `k` matching rows can be undone, that is, if the square matrix they form is invertible. Predict whether simple rows of powers, `1, x, x², x³…`, are safe for four data shards and three check shards.

**Ask your agent.** “List every way to keep four of seven shards. For each, say how you would prove the four rows can be undone. Propose check rows that guarantee it for every choice, and explain why before writing code.”

**Build.** Export `encodingMatrix(k, m)` and `encode(data, m)` from `agent-track/src/mine/rung-03.mjs`. The matrix is an array of `k + m` rows of `k` bytes. `encode` takes `k` equal-length `Uint8Array` shards and returns all `k + m` stored shards, data first.

**Run.** `node agent-track/lab.mjs 03 agent-track/src/mine`. The contract tries every survivor set for six shapes up to ten data shards and four checks.

**Review gate.** Agents often stack the identity on top of the first rows of a power table. With two checks it happens to work. With three or more, some survivor sets cannot be undone. A **Cauchy matrix**, whose entries are `1 / (x + y)` for two sets of distinct bytes, avoids that for every choice. The worked module uses one.

**Transfer.** Ask your agent for the largest `k + m` a byte-sized field allows and why.
