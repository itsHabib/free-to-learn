# 09 · Worked notebook

Save policy memory, spent budget, and any already-selected encounter so resuming a **checkpoint** never re-evaluates the current round.

If `resume` calls the policy a second time instead of restoring the saved choice, a stateful call counter jumps from `1` to `2` before the player even acts.

![Resume preserves saved selection without extra policy call](figures/worked-checkpoint.svg)

```json
{
  "before": { "round": 3, "memory": { "recovering": true }, "used": 3, "pending": true, "armed": true },
  "restored": { "round": 3, "memory": { "recovering": true }, "used": 3, "pending": null, "armed": false },
  "nextDecisionEqual": true
}
```

This output came from the author demonstration and is not your submission.

## Complete and change

Verify that **restore** keeps `used = 3` and `recovering: true` while forcing `pending: null` and **disarm**ing transport (`armed: false`). Then test a saved selection across `2` consecutive resumes before the player acts:

```json
{
  "before": { "round": 0, "encounter": "scout", "memory": { "recovering": false, "calls": 1 } },
  "afterResume": { "round": 0, "encounter": "scout", "memory": { "recovering": false, "calls": 1 } },
  "afterResolve": { "round": 1, "encounter": "rest", "memory": { "recovering": false, "calls": 2 } }
}
```

Older **legacy** checkpoints lacking a saved encounter restore state and memory only, and ask the player to pick a fresh encounter.
