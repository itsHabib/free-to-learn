# Replay a complete bounded history

You will verify a recorded game window by restoring its start and applying every retained operation.

A record claims `startIndex:40`, keeps operations `41` and `43`, and reports the right final score. You may expect the matching score to pass. The real policy outputs `{ok:false,reason:'sequence'}` because operation 42 is missing. Run `npm run core:prepare -- telemetry`, enter the workspace, and save why final state cannot repair a history gap.

## The contract

A **checkpoint** is private server state that can continue execution. A **window** is that checkpoint plus later operations. A public snapshot omits pending actions and detector history.

| Field | Meaning |
| --- | --- |
| `schema` | record format; must be `1` |
| `runtimeRelease` | rules version; must equal `engine.release` |
| `startIndex` | operation before the window |
| `checkpoint` | state after `startIndex` |
| `events` | up to 256 `{index,event}` entries |
| `endIndex` | final retained index |
| `complete` | producer says no gap exists |
| `final` | claimed public result |

Refuse extra envelope fields. The checkpoint contains no bearer token or old event log.

## Complete windows

```text
... operation 40 | checkpoint | operation 41 | operation 42 | final
      startIndex                              endIndex = 42
```

## Absolute order

For `n` retained events, indices must be `startIndex + 1` through `startIndex + n`. `endIndex` must name the last one. An empty window has `endIndex === startIndex`.

Return `incomplete` when `complete` is false, the event list is absent, or it exceeds 256 entries. Return `sequence` for gaps, repeats, reordering, or invalid boundaries. Do not sort, renumber, or drop entries.

Write the expected indices for `startIndex:70` and three events in `predictions.json`.

## Causal state

The supplied engine has five members:

| Member | Use |
| --- | --- |
| `release` | supported rules string |
| `restore(checkpoint)` | make a mutable world |
| `apply(world,event)` | run one operation |
| `canonical(world)` | make public state |
| `equal(a,b)` | compare JSON values |

Events are joins, inputs, and ticks. A stale input may leave public state unchanged while still occupying one history position.

Catch an invalid checkpoint or event and return `event`. Stop there. Continuing would compare a partial replay with a complete claim.

## Compare the computed result

After all events, call `canonical` and compare its result with `record.final`. Return `final` when the claim is missing or differs. On success, return the state you computed.

Check phases in this order:

```text
schema -> release -> completeness -> sequence -> restore/events -> final
```

Edit `telemetry/policy.mjs` and export `replayWindow(record, engine)`. Do not mutate inputs.

## Run the policy check

Run:

```sh
npm run core:check -- --assistance "none"
```

Use the first failed criterion to locate the phase. Keep predictions and append repairs in `response.md`.

## Capture and alter a real window

From the reference project, run:

```sh
npm run trace:sample -- artifacts/session-window.json
npm run window:replay -- artifacts/session-window.json
```

Copy the record. Remove an event, duplicate an index, or change the final score. Predict the refusal before replaying the copy.

This proves internal replay consistency for the supplied record. It does not authenticate its producer or establish network timing.

## Transfer and fresh practice

For a repair-station checkpoint, list the state needed to preserve a pending charge and retry history. Then list claims replay cannot settle.

Complete `fresh-practice.json` and run `npm run core:practice -- --assistance "none"` after feedback. Record help used.
