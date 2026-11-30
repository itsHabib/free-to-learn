# Timing module integration

Learner preparation copies `template.mjs` to `timing/policy.mjs`. It also copies `prompt.json`, `LEARNER.md`, and `response-template.md`. Keep `policy.mjs`, fixtures, and controls outside the learner workspace.

## Runtime API

| Export | Contract |
| --- | --- |
| `validateInvestigation(record)` | validate `{schema:1,startMs,actions}` |
| `runInvestigation(record)` | return actual checkpoints from the existing clock and engine |
| `investigations()` | return finite labelled action scripts |

Actions are `join`, `input`, `sample`, `disconnect`, and `resume`. An **actor** is one player. Exported records contain connection labels and actor IDs, never **bearer tokens**, the secrets that enter a session.

The learner API is `predictTiming(record) -> {ok:true,checkpoints}`. Fixture failures preserve the first differing checkpoint and its guide link.

Validate from the project directory:

```sh
node --test tests/timing.test.mjs
```
