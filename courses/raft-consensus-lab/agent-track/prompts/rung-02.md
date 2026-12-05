# Rung 2: Log replication and fast backtracking

**Goal:** the leader's log reaches every follower, even when packets arrive late, twice or out of order.

## Architect prompt

> Extend my `Node` with `propose`, `replicate`, `onAppendEntries` and `onAppendReply`. Each AppendEntries names the slot just before the new entries and that slot's term. Before coding, write down: (1) when a follower must reject, (2) exactly which follower entries may be deleted, and when, (3) what hint the follower returns on rejection so the leader can skip a whole conflicting term in one round trip, (4) what `matchIndex` a success reply may claim. Then implement it and show me a trace for a follower holding six entries from a term no one else kept.

## Contract

- Reject when the follower lacks the predecessor slot or holds a different term there; never patch over a gap.
- Delete follower entries only from the first slot whose term disagrees with an incoming entry.
- A success reply claims only what this packet proved: predecessor plus entries carried.
- A rejection carries the conflicting term and its first slot, so backtracking jumps a term at a time.

## Review gate: the trap

Agents love "truncate everything after the predecessor, then append". A delayed duplicate packet that matches a prefix then deletes newer entries that are already committed. See `src/traps/rung-02-blind-truncate.mjs`.

Ask your agent: *"Packet 2 carried slots 2–3 and commit 3. Packet 1, carrying only slot 2, arrives afterwards. What does the follower's log look like now?"*

## Verify

```sh
RAFT_IMPL=src/mine/raft.mjs node --test test/rung-02.test.mjs
```
