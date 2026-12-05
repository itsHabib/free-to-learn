# Decide when the model should hand a parcel back

A small sorter assigns a signed score, called a logit, to each parcel. Positive favors west, zero or negative favors east. Its biggest scores can still be wrong. Predict what happens to the apparent error rate if you keep changing the handoff cutoff after looking at the final test shifts.

## Architect prompt

> Design an experiment with separate data for training the sorter, adjusting confidence and judging the frozen sorter. Draw a boundary around the data the fitting functions can read. Explain how you count a handoff and how you report the error rate when every parcel goes to the planner.

Implement three exports in `agent-track/src/work/rung-03.mjs`.

- `calibrate(fold, score, maxRisk = 0.05)` accepts a nonempty calibration fold of labeled dispatches. Choose temperature from `[0.25, 0.5, 1, 2, 4, 8]` by lowest binary log loss, choosing the first scale on a tie. For a score of 2 and temperature of 2, the scaled score is 1. The probability of west is `1 / (1 + Math.exp(-1))`, about 0.731. Replace 1 in the exponent with your scaled score and keep the minus sign. Log loss is the negative log of the probability assigned to the correct lane. For a scaled score of 1000 on an eastbound parcel, the loss should be about 1000. Computing the west probability and subtracting it from one rounds the east probability to zero. Let `z` be the scaled score for a true east label, or its negative for west. The loss is `Math.max(z, 0) + Math.log1p(Math.exp(-Math.abs(z)))`. The exponent is always zero or negative.
- Keep the largest set of confident dispatches whose observed error fraction stays within `maxRisk`. Use the fitted probability of the predicted lane as confidence. Keep ties together. Return frozen `{ temperature, threshold }`. An infinite threshold hands every parcel back.
- `decide(logit, settings)` returns the favored lane when confidence reaches the threshold and `null` below it or for a nonfinite score. `measureRisk(rows, choose)` returns `{ total, accepted, wrong, coverage, risk }`. Coverage is the fraction accepted. Risk is the fraction wrong among those accepted. An empty accepted set has unknown risk (`null`).

## Audit the patch

```sh
CASCADE_IMPL=learner node --test agent-track/test/rung-03.test.mjs
```

Ask the agent to pass the test fold directly into calibration. Show where fitting stops. The error limit describes the calibration sample. Changing the mix of parcels can change the error rate on later shifts.

**Transfer.** Two parcels tie exactly at the cutoff, and one was misrouted. A teammate proposes accepting only the correct one to hit the target. What fact would they need before dispatch to make that choice?
