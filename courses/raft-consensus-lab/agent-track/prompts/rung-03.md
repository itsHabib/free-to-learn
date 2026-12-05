# Rung 3: The Figure 8 commit rule

**Goal:** a leader declares an entry permanent only when no future leader can overwrite it.

## Architect prompt

> Implement `advanceCommit` and `applyCommitted`. Before coding, walk me through Raft paper Figure 8 with five servers: S1 leads term 2 and copies slot 2 to S2 only; S5 wins term 3 and writes its own slot 2 locally; S1 returns, wins term 4 and copies its term-2 entry to a majority. Can S1 commit slot 2 now? What if S1 crashes next — who can win, and what happens to slot 2? State the rule that prevents the loss, then implement it.

## Contract

- A leader counts copies only for entries from its **current** term.
- Committing a current-term entry commits every earlier slot with it.
- No two servers ever apply different commands at the same slot (the cluster records every apply and flags a mismatch).

## Review gate: the trap

"It's on a majority, so it's committed." Counting copies of an old-term entry looks right and passes every happy-path test. In the exact Figure 8 script, S1 reports x=2 saved, then S5 overwrites slot 2 with x=3. See `src/traps/rung-03-count-copies.mjs`.

Ask your agent: *"Show me the line that stops a term-4 leader from committing a term-2 entry. What would break if it were deleted?"*

## Verify

```sh
RAFT_IMPL=src/mine/raft.mjs node --test test/rung-03.test.mjs
```

`test/rung-03.test.mjs` scripts Figure 8 step by step: partitions, crashes, restarts and elections, with no randomness.
