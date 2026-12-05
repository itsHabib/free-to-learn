# Raft Consensus & Fault-Tolerant State Machine — 5-Rung Agent Track

Build a single-node Raft consensus state machine tested inside a deterministic packet fault-injector with your coding agent across five rungs: split-vote elections & log freshness, conflict-safe AppendEntries backtracking, the Figure 8 current-term commit rule, read-index quorum leases, and crash-safe persistence + log compaction.

Start with [`../AGENT-TRACK.md`](../AGENT-TRACK.md) for the full narrative walkthrough, or [`../README.md`](../README.md) for all three ways into the course.

## Quick start (Node.js 22+, zero dependencies)

```sh
node --test test/*.test.mjs
mkdir -p src/mine
RAFT_IMPL=src/mine/raft.mjs node --test test/rung-01.test.mjs
```

## Five rungs & planted agent traps

Every rung pairs an architect prompt (`prompts/`) with a subtle bug that unguided coding agents routinely write (`src/traps/`). The test suite (`test/`) runs against the reference solution, proves the planted trap is caught, and grades your own implementation when pointed at your work folder.

| Rung | What you build | Planted trap the test suite catches |
| --- | --- | --- |
| 1 · Terms & elections | Term step-down, single vote per term, and `(lastLogTerm, lastLogIndex)` freshness check | Comparing log length before last log term, or forgetting to clear `votedFor` on a higher term |
| 2 · Log replication | Idempotent `AppendEntries` matching and fast conflict backtracking | Blindly truncating the suffix on a delayed duplicate `AppendEntries` and deleting newer entries |
| 3 · Figure 8 commit rule | Advancing `commitIndex` only via entries from the leader's current term | Committing an old-term entry as soon as it sits on a majority, allowing a later leader to overwrite it |
| 4 · Linearizable reads | Heartbeat quorum round (`ReadIndex`) before serving leader reads | Serving reads locally whenever `role === 'leader'`, returning stale data during a network partition |
| 5 · Crash-safe state & snapshots | Synchronous persistence before outbound messages plus `InstallSnapshot` compaction | Sending `RequestVote` or `AppendEntries` replies before flushing `(currentTerm, votedFor, log)` |

## Directory layout

| Path | Purpose |
| --- | --- |
| `prompts/rung-01.md … rung-05.md` | Protocol rules, architect prompt, and planted agent trap per rung |
| `src/reference/` | Reference `raft.mjs` node and deterministic `cluster.mjs` network harness |
| `src/traps/` | Six runnable Raft bugs (sticky vote, length-before-term election check, blind log truncation, old-term majority commit, stale leader-local read, lazy disk flush) |
| `test/rung-01.test.mjs … rung-05.test.mjs` | Partition, reorder, duplicate, and crash-recovery suites via test/subject.mjs |
