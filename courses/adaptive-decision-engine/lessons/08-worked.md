# 08 · Worked notebook

Construct a **testable** single-cause **intervention** by changing past damage while holding current state fixed.

Changing `health`, `budget`, and `damage` together hides which input caused a bad decision. Below, only `recentDamage` changes while `health` (`8`), `budget` (`6`), and `displayColor` isolate one cause.

![Single-cause intervention vs display negative control](figures/worked-intervention.svg)

```json
{
  "requiredFields": ["id", "hypothesis", "health", "budget", "damageA", "damageB"],
  "identityRule": "unique ID and distinct normalized conditions",
  "control": "display-only changes leave the decision unchanged"
}
```

This output came from the author demonstration and is not your submission.

## Complete and change

Hold `health`, `budget`, and `lastKind` fixed, change only the `3` damage values, and log both `observe` and `chooseRules` outputs. If `pressure` changes while the action stays fixed, the policy ignored the signal; if `pressure` stays equal, `observe` dropped history. Add a second case with a different `health` or `budget` boundary in `scenarios.json`.
