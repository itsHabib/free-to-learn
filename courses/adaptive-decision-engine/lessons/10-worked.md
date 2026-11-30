# 10 · Worked notebook

Test final-round target choices before claiming your capstone policy handles the **pulse** contract.

At round `11` with `charge = 12` already met and `health = 8`, a fixed health rule picks the same card for every target. Under `[0.10, 0.20]`, `rest` gives worst-case distance `0.00` while `scout` gives `0.30`; under `[0.40, 0.65]`, `scout` and `brute` win (`0.02` vs `0.23` for `rest`).

![Announced target flips final-round choice](figures/worked-terminal.svg)

```json
{
  "lowTarget": { "target": [0.1, 0.2], "scores": { "rest": 0, "scout": 0.3, "swarm": 0.1833333333333333, "brute": 0.3 }, "allowed": ["rest"] },
  "highTarget": { "target": [0.4, 0.65], "scores": { "rest": 0.23333333333333336, "scout": 0.01666666666666672, "swarm": 0.13333333333333336, "brute": 0.01666666666666672 }, "allowed": ["scout", "brute"] }
}
```

This output came from the author demonstration and is not your submission.

## Complete and change

Create `project.mjs` yourself by reusing `observe`, `allowedActions`, and `chooseRules` while following `targetSchedule`, `observationMissing`, and `requestLimit`. Then add two distinct scenario contracts, your `sourceHash` **fingerprint**, adoption **rationale**, and limits to `project-plan.json`, and write real evidence in `REPORT.md`.
