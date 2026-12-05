# Rung 4: Linearizable reads and leadership transfer

**Goal:** a read never returns a value older than a write that finished before the read began.

## Architect prompt

> Add `read(key)` with ReadIndex semantics and `transferLeadership(target)`. Before coding, explain: (1) why "I am the leader" is not proof that my copy is current, (2) what the leader must confirm after the read arrives and before it answers, (3) why a brand-new leader must commit an entry from its own term before serving reads, (4) how a leader hands over to a chosen follower without losing writes. Then show the message trace for a read on a leader that a partition has cut off.

## Contract

- Record the commit point when the read arrives, send a heartbeat round tagged with the read, and answer only after a majority replies in the same term and the state machine has applied that point.
- A leader with no committed entry from its own term answers `retry`.
- A leader that discovers a higher term fails its pending reads.
- Transfer: stop accepting writes, bring the target fully up to date, then tell it to start an election now.

## Review gate: the trap

`if (role === 'leader') return state[key]`. During a symmetric or one-way partition the old leader still thinks it leads and answers x=1 after the new leader committed x=2. See `src/traps/rung-04-leader-local-read.mjs`.

Ask your agent: *"S1 can send but cannot hear. A new leader committed x=2. A client asks S1 for x. Which message would have to arrive for S1 to answer, and can it?"*

## Verify

```sh
RAFT_IMPL=src/mine/raft.mjs node --test test/rung-04.test.mjs
```
