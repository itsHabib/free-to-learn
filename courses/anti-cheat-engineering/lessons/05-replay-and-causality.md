# The score matches, the history does not

You will replay a saved group of operations in order and refuse a missing one.

A **window** is a saved starting state plus later operations. One window starts after operation `0` and claims to end after `11`. Its numbered list contains `1,2,3`, then `5` through `11`; operation `4` is missing. A plausible final score suggests the record can pass. The replay rule returns `{ok:false, reason:'sequence'}`, meaning the numbers have a gap. Predict whether the final score can rescue it, then run:

```sh
node courses/anti-cheat-engineering/lessons/practice.mjs 05
```

The gap wins before gameplay runs. Complete numbers and matching final state return `{ok:true}` with the computed state.

{{figure:05-replay}}

## Start from enough state

A **checkpoint** is private game state saved before the window's first event. It includes positions, scores, movement intent, pending interaction, expiry, cooldown, and detector history.

```text
older operations ... 40 | checkpoint | event 41 | event 42 | final
                  startIndex = 40                 endIndex = 42
```

`startIndex` names the last operation already reflected in the checkpoint. `endIndex` names the last retained event. A zero-event window has equal start and end indices.

## Validate the envelope before execution

An **envelope** is the outer record and its named fields. Its `schema` is a format number. `runtimeRelease` names the rule set. `complete` claims there is no gap. `final` is the claimed public game state.

| Failure | Returned reason |
| --- | --- |
| Extra field or wrong schema | `schema` |
| Runtime release mismatch | `incompatible` |
| Missing events or `complete:false` | `incomplete` |
| Gap, repeat, reorder, or wrong end | `sequence` |
| Invalid checkpoint or event | `event` |
| Computed state differs from claim | `final` |

This order makes two damaged copies fail the same way.

## Replay every retained operation

The supplied **replay engine** restores a checkpoint, applies each event, and produces a public state for comparison. Events are joins, inputs, and single ticks.

```text
restore checkpoint
apply event 41
apply event 42
compute state
compare state with final
```

A stale input may leave gameplay unchanged. It still occupies an index in the recorded history. Removing it creates a gap even when the final score matches.

## Keep the computed result

On success, return the state computed by the engine. Copying `record.final` would accept the claim without checking it. If restore or apply throws, return `event` and stop.

Run the source task from the project directory:

```sh
cd courses/anti-cheat-engineering/project
npm run core:prepare -- telemetry
```

After your policy passes, capture and replay a real local session:

```sh
npm run trace:sample -- artifacts/session-window.json
npm run window:replay -- artifacts/session-window.json
```

Make a copy, remove one event, and predict the failure phase before running replay again.

## Transfer the record rule

A window starts at `70`, holds three events, and is complete. Write the only valid event indices and end index. Then remove the middle event while leaving the final claim unchanged.

Explain why final equality cannot repair the missing operation. A refused replay says the record cannot support this reproduction. It does not identify who caused the bad record.
