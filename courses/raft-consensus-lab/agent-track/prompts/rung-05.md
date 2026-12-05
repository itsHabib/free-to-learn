# Rung 5: Snapshots and crash-safe state

**Goal:** a server that crashes at any instant comes back without breaking a promise it made, and logs stay bounded.

## Architect prompt

> Add `persist`, `compact`, `onInstallSnapshot` and `onSnapshotReply`. Before coding, list every point where my node sends a reply that depends on term, vote or log, and prove each one is preceded by a durable write. Then describe what a follower keeps when a snapshot arrives that overlaps its log, and how a restarted node rebuilds its state from snapshot plus log suffix. The storage object's `save()` is the durability boundary: treat it as fsync.

## Contract

- `currentTerm`, `votedFor` and the log are saved **before** any reply that depends on them leaves the node.
- Compaction folds applied entries into `{ lastIndex, lastTerm, state }` and drops them from the log.
- A follower behind the leader's snapshot receives InstallSnapshot, keeps any matching suffix, and resumes normal replication.
- Restart = new node object built from storage only; the cluster ledger flags two leaders in one term.

## Review gate: the trap

"Batch the writes on the next tick for throughput." The node replies "yes, you have my vote", crashes before the tick, restarts with no vote recorded, and votes again in the same term: two leaders. See `src/traps/rung-05-lazy-persist.mjs`.

Ask your agent: *"Kill the process right after this reply is queued. On restart, what does this server believe about term 1?"*

## Verify

```sh
RAFT_IMPL=src/mine/raft.mjs node --test test/rung-05.test.mjs
```

Stretch: swap `MemoryStorage` for an append-only file with `fsyncSync`, and replay it on start.
