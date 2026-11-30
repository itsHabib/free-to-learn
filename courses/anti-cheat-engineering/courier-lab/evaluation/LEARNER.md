# Evaluate a bounded server signal

You will build a case-level report for repeated distant interaction denials.

Signals arrive at ticks `1` and `11`; the window is 10 ticks and the threshold is 2. A **denial** is one server-recorded refusal, and a signal records it. You may expect both ticks to count. The real classifier outputs `false` because the left window edge is excluded. Run `npm run core:prepare -- evaluation`, enter the workspace, and save the boundary prediction before editing.

## The contract

Export `classify(signals, settings)` and `evaluate(cases, settings)` from `evaluation/policy.mjs`.

Each signal is `{tick,reason,distanceSquared}`. Settings are `{threshold,windowTicks,minDistanceMm}`. A case is one scripted actor run: `{id,label,signals}`.

`classify` returns a Boolean. `evaluate` returns exactly `{decisions,metrics}` without mutating inputs.

## Eligible observations

A signal counts when both rules hold:

```text
reason === 'range'
distanceSquared > minDistanceMm^2
```

The distance comparison is strict. At a 500 mm minimum, `250000` does not count. `562500` does count. A cooldown refusal never counts for this policy.

| Signal | Eligible at 500 mm? |
| --- | --- |
| range, `250000` | no |
| range, `562500` | yes |
| cooldown, `1000000` | no |

## Window boundaries

For each possible latest tick, use `(latest - windowTicks, latest]`. Ask whether any window reaches the threshold.

| Ticks | Window | Threshold | Flag? |
| --- | ---: | ---: | --- |
| `1, 11` | 10 | 2 | no |
| `1, 10` | 10 | 2 | yes |

An earlier qualifying burst remains a flag after later quiet data. Equal-tick eligible signals count separately because the input contract permits them.

## Labels are not features

A **label** is the author's expected class for a synthetic case. Generate flags from signals and settings first. Compare flags with labels afterward.

The **corpus** is the saved set of test cases. It includes two legal runs with identical signals but different author notes about automation. This policy must give them the same decision. It cannot identify client software from identical server observations.

## One case one vote

| | Positive label | Negative label |
| --- | ---: | ---: |
| Flagged | `tp` | `fp` |
| Not flagged | `fn` | `tn` |

A case with ten denials still contributes one vote. `total = tp + fp + tn + fn`.

## Counts and rates

Return these rates:

| Rate | Formula |
| --- | --- |
| precision | `tp / (tp + fp)` |
| recall | `tp / (tp + fn)` |
| false-positive rate | `fp / (fp + tn)` |

Return `null` when a denominator is zero. Keep raw counts beside rates.

## Build and check

Record the edge case and one zero-denominator case in `predictions.json`. Put reasons in `response.md`.

Run:

```sh
npm run core:check -- --assistance "none"
```

Repair the first mismatch. Keep the original answer and append the changed rule.

## Freeze an evaluation

Use exploration to compare settings. Commit one plan before exposing its evaluation split:

```sh
npm run evaluation:explore -- /absolute/evaluation-workspace 3 8 500
npm run evaluation:explore -- /absolute/evaluation-workspace 3 20 500
npm run evaluation:plan -- /absolute/evaluation-workspace 3 20 500
npm run evaluation:run -- /absolute/evaluation-workspace <printed-plan-id>
```

The plan pins source, settings, and corpus fingerprints. If evaluation changes your settings, preserve that report and call the next run a revision.

These authored cases do not estimate population rates. A changed precision value can follow from a changed mix of labels.

## Transfer and fresh practice

Name one extra observation that might distinguish intent. State what uncertainty it introduces.

Complete `fresh-practice.json` and run `npm run core:practice -- --assistance "none"` after feedback. Record help used.
