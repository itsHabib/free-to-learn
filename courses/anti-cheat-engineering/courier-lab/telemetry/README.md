# Telemetry author notes

`runtime.mjs` wraps the existing engine and keeps the v1 record/replay API.

## Runtime exports

| Export | Contract |
| --- | --- |
| `RUNTIME_RELEASE` | `courier-runtime-1` |
| `MAX_WINDOW_EVENTS` | `256` |
| `capture` / `restore` | detached causal state with strict validation |
| `createReplayEngine` | frozen restore/apply/canonical facade |
| `createRecordedEngine` | engine wrappers that record complete windows |

`startIndex` names the operation before a window. Entries continue through `endIndex`. A capacity **rollover** happens when the record is full. Capture occurs before the next accepted operation.

Checkpoints preserve **movement intent**, the direction and speed requested by the player. They also preserve pending actions, order, **expiry** time, **cooldown** wait, decisions, and bounded detector state. They exclude **transport credentials**, the secret values used to enter a session. A valid structure does not prove who produced it.

Learner preparation copies `template.mjs`, `prompt.json`, `LEARNER.md`, and `response-template.md`. Keep the reference policy, runtime, fixtures, and controls outside the learner policy slot.

Validate:

```sh
node --test tests/telemetry.test.mjs
```
