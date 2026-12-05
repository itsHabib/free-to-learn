# 4 · Can the decoder rebuild from every set of survivors?

Two drives in a six-drive stripe go dark. Rebuilding means taking the rows of the encoding matrix for the four survivors and undoing them, step by step, until only the original data is left. This is Gaussian elimination, done with the byte arithmetic from rung 2.

Predict which survivor set is hardest: the four data drives, or data drives 1, 2 and 3 plus the first check drive.

**Ask your agent.** “Undo the matrix for survivors 1, 2, 3 and 4 by hand, one row operation per line. Say what you do when the entry you need to divide by is zero. Then write the code.”

**Build.** Export `invert(matrix)` and `decode(shards, k, m)` from `agent-track/src/mine/rung-04.mjs`. `shards` has `k + m` slots; missing shards are `null`. Return the `k` data shards. Use your rung 3 encoder. `invert` throws an error containing `singular` when no row can supply a nonzero pivot.

**Run.** `node agent-track/lab.mjs 04 agent-track/src/mine`. The contract decodes every survivor set for three stripe shapes.

**Review gate.** Agents often copy textbook elimination that divides by the diagonal without first swapping in a lower row whose entry is nonzero. With the data drives present it works. When drive 0 is missing, the first row starts with zero and the decoder throws on a perfectly recoverable stripe. Eleven of the fifteen survivor sets for four data and two checks fail this way.

**Transfer.** Ask your agent how many survivor sets a stripe with ten data and four check shards has, then run them all.
