# Decide when aim deserves a review

A skilled player makes one unusually sharp turn and hits. A referee can open a review, close the case or wait for another shot. Predict the cost of making a final ruling on that first turn.

**Ask your agent** to build `src/work/rung-04.mjs`. Export `snap(headings, intervalMs = 20)` and `assess(observations)`. Each shot gives four equally spaced headings in degrees from zero to just below 360. Unwrap each change along the shortest turn. Angular jerk measures change in turning acceleration. Take the absolute third difference of the headings, divide by the cubed interval in seconds, and return a boolean that is true at or above one million degrees per second cubed. Pass one such boolean per shot to `assess`, in match order.

Use a sequential probability ratio test. In this example, independent shots have a marked probability of 0.10 in ordinary play and 0.40 under the alternative. Add the log of the alternative-to-ordinary probability ratio for each observation, including unmarked shots. Open a review at a log ratio of at least `log(10000)`. Close at or below `log(0.10)`. Otherwise wait. Return `{decision, used, logRatio}` with decision `review`, `close`, or `wait`. Stop accumulating at the first boundary.

**Audit the answer.** Under the ordinary model the running likelihood ratio has mean one, even when stopped at a fixed maximum number of shots or an earlier boundary. A review needs a ratio of at least 10,000. Its probability is therefore at most one in 10,000 under that model. Which assumption breaks if adjacent observations share the same four headings? Check [the tests](../test/rung-04.test.mjs) and [the disputed decision](../src/traps/rung-04.md).

**Fresh case.** Two devices record headings of 354, 356, 358, and 8 degrees. One samples every 20 milliseconds, the other every 40. Predict which shot gets marked and check both calls. Explain the difference between a review and a ban.

## Optional study with player recordings

The fourth suite includes a synthetic cohort audit. Once it passes, continue to rung five. The following study requires player recordings. To measure false reviews, freeze the model first. Use independently labelled ordinary professional matches from the population of interest, one match per distinct player, with separate, nonoverlapping shot windows. Keep private recordings local. Put one anonymous object per line in a JSONL file. This example shows the format.

```json
{"player":"sample-a","shots":[{"yaw":[358,359,0,1],"intervalMs":20}]}
```

Run `AGENT_TRACK_SRC=src/work node audit-cohort.mjs /path/to/sessions.jsonl`. Report the player count, reviewed count and one-sided 95% upper bound. With zero reviews, 100 players still allow an upper bound near 3%. The audit requires the bound to reach 0.0001. Record the cohort’s provenance, selection method and device mix separately. The included recordings do not establish that rate in professional play.
