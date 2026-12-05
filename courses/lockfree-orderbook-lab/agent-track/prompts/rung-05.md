# Rung 5: A tape you can replay

When a matching engine crashes, the exchange must rebuild the exact book and prove every fill was fair. The engine writes every incoming message to a numbered journal before it acts. Because matching depends only on that ordered input, replaying the journal rebuilds the same book. Replay from the start gets slow, so the engine also saves snapshots and replays only the tail after the latest one.

## Architect prompt

> Build one ES module on top of your rung 1 book. Export `createEngine()`, `replayFromZero(journal)` and `recover(snapshot, journal)`. The engine has `submit(command)`, `apply(event)`, `snapshot()`, `digest()`, `journal` and `fills`.
>
> A command is `{ op: 'submit', order }` or `{ op: 'cancel', id }`. `submit` stamps the next sequence number, appends a frozen event to the journal, then applies it.
>
> Invariants:
> 1. `apply` accepts only `lastSeq + 1`. It throws on a gap or a repeat.
> 2. Matching uses no clock, randomness or map iteration order, so replay from zero equals the live engine.
> 3. `snapshot()` returns an independent copy of the book plus the last sequence number it includes.
> 4. `recover` restores the snapshot and applies only events with a sequence number greater than the snapshot's.
> 5. The recovered digest equals the live digest, and recovery re-creates only the tail's fills.
>
> Tests first: replay from zero, gap and repeat rejection, snapshot plus tail recovery after a snapshot taken right after a fill, and snapshot isolation.

## Review gate: the trap

Agents often write `seq >= snapshot.seq` "to be safe", or call the low-level executor directly and skip the sequence check. Recovery then re-applies the event the snapshot already holds. If that event was a fill, the order fills twice, and the rebuilt book no longer matches the one that crashed.

Ask your agent: "The snapshot says it includes event 4. Which events does recovery apply?" The answer must start at 5.

## Verify

```sh
node --test agent-track/test/rung-05.test.mjs
```

The suite confirms that `agent-track/src/traps/rung-05-journal-replay.mjs` double-matches and fails.
