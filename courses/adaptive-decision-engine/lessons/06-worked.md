# 06 · Worked notebook

Audit episode **completeness** before scoring so an early **defeat** or **authority-bypass** fault cannot look clean.

A `3`-round healthy prefix has `0` violations and low target distance. Returning metrics for it hides the missing `9` rounds, so `auditEpisode` rejects any nonterminal trace immediately.

![Audit counts violations and rejects prefixes](figures/worked-audit.svg)

```json
{
  "counted": {
    "survival": 1, "completion": 1, "distance": 0.10833333333333339, "playedDistance": 0.10833333333333334,
    "challenge": 0.5, "proposalViolations": 6, "executedViolations": 0, "fallbacks": 12,
    "calls": 12, "latencyMs": 69, "duplicateEffects": 0, "staleEffects": 0
  },
  "defeat": {
    "survival": 0, "completion": 0, "distance": 0.7541666666666668, "playedDistance": 0.26249999999999996,
    "challenge": 0.3333333333333333, "proposalViolations": 3, "executedViolations": 3,
    "fallbacks": 0, "calls": 4, "latencyMs": 8, "duplicateEffects": 0, "staleEffects": 0
  },
  "healthyPrefixRejected": "invalid episode: nonterminal prefix is not a complete episode"
}
```

This output came from the author demonstration and is not your submission.

## Complete and change

Sum two decision records with `calls: [2, 1]`, `latencyMs: [8, 5]`, and one violation in the second record. Next, trim the last `2` rounds from a complete episode without updating `final` (must fail), then update `final` to match the `10`-round prefix while keeping `terminal: false` (must still fail).
