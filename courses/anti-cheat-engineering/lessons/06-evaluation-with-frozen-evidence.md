# Evaluate frozen evidence

You will build a detector report whose settings and source stay fixed while it scores unseen cases.

Two server refusals happen at ticks `1` and `11`. A **tick** is one server update. You might expect both to fit a ten-tick window. `classify`, the course function that marks a case for review, returns `false`. Tick `1` lies on the excluded left edge. Predict before running it:

```sh
node courses/anti-cheat-engineering/lessons/practice.mjs 06
```

## Count what the server observed

A **signal** is one denied action rebuilt from server state. Each signal has a tick, a reason, and a squared distance. Squared distance avoids a square-root step.

Only a `range` denial beyond the chosen distance can count. A `cooldown` denial means the actor tried again too soon. It does not become a range event because its distance is large.

| Input signal | Counts? | Reason |
| --- | --- | --- |
| `range`, `500²` | no | the distance rule is strict |
| `range`, `501²` | yes | it is beyond 500 mm |
| `cooldown`, `900²` | no | the reason is wrong |

{{figure:06-evaluation}}

## Keep the window edges exact

A **window** is an interval of ticks. This policy uses an open left edge and a closed right edge: `(latest - windowTicks, latest]`.

With `windowTicks = 10` and latest tick `11`, the window is `(1, 11]`. Tick `1` is out. Tick `2` is in. The classifier returns true when any window reaches the required count.

Predict both rows before reading the result.

| Eligible ticks | Required count | Result |
| --- | ---: | --- |
| `1, 11` | 2 | false |
| `2, 11` | 2 | true |

## Score whole cases

A **case** is one scripted run. It gets one Boolean decision even when it contains many signals. A **label** is the author's expected class for that run. Labels score decisions after classification. They never enter `classify`.

The **confusion counts** place each case in one cell:

| Decision | Positive label | Negative label |
| --- | --- | --- |
| flagged | `tp` | `fp` |
| not flagged | `fn` | `tn` |

Ten signals inside one case still produce one cell. This keeps a noisy run from voting ten times.

## Use each rate's own group

| Rate | Formula | Group in the denominator |
| --- | --- | --- |
| precision | `tp / (tp + fp)` | flagged cases |
| recall | `tp / (tp + fn)` | positive cases |
| false-positive rate | `fp / (fp + tn)` | negative cases |

Return `null` when a denominator is zero. A missing group provides no rate.

Question: `tp=2`, `fp=1`, `tn=3`, and `fn=2`. What are the three rates? Name each denominator before dividing.

## Freeze before the unseen split

The course stores the settings, policy source, and case set with content hashes. A **content hash** is a fixed-length value derived from exact bytes. A later byte change gives a different value.

Use the exploration cases to choose settings. Save those settings and source. Then score the evaluation cases without another edit. This order blocks tuning against the answers you report.

The report is evidence about fourteen scripted cases. It does not estimate results for players outside that set. A flag requests review. It is not proof that a player cheated.

Transfer: change the opening ticks to `3` and `13`. Predict the result for a ten-tick window, then name the smallest tick change that flips it.
