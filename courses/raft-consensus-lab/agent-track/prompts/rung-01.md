# Rung 1: A network you control, terms and elections

**Goal:** five servers that elect exactly one leader per term, on a simulated network where you decide which message arrives next.

## Architect prompt (paste to your coding agent)

> Build `src/mine/raft.mjs` exporting a `Node` class, and use the deterministic `Cluster` in `src/reference/cluster.mjs` to drive it. A node never touches the network: it pushes messages onto `this.outbox` and the cluster delivers them in order. Before writing code, list for me: (1) every field that must survive a crash, (2) what a node does when any message carries a higher term, (3) the exact rule for "candidate's log is at least as up to date as mine". Then implement `campaign`, `onRequestVote`, `onVoteReply`, `observeTerm`, `tick` with a randomized election timeout taken from the injected `rng`.

## Contract

- At most one vote per server per term.
- Any message with a higher term makes the receiver a follower in that term, with no vote cast yet.
- Up to date means: the later last-entry term wins; only equal terms fall back to the longer log.
- Identical timeouts must be possible (`jitter: false`) so you can watch a split vote repeat.

## Review gate: the traps

Unguided agents usually write one of these:

1. `observeTerm` updates `currentTerm` but keeps `votedFor`. Every server that once voted stays "taken" forever. See `src/traps/rung-01-sticky-vote.mjs`.
2. "The longer log wins": `lastLogIndex >= mine`. An equal-length log from an older term gets the vote and can erase a committed write. See `src/traps/rung-01-length-first.mjs`.

Ask your agent: *"A voter's log ends in term 3. A candidate's log is the same length and ends in term 2. Should it get the vote? Point to the line that decides."*

## Verify

```sh
RAFT_IMPL=src/mine/raft.mjs node --test test/rung-01.test.mjs
```

The suite also runs both traps and proves each one breaks a scenario the reference survives.
