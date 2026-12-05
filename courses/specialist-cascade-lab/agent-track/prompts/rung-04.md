# Give the small model two cheap rivals

Most parcels go to the lane printed on their label. A learned sorter beats a coin flip. The dispatcher wants to know whether a table on the wall would do just as well. Predict one group of parcels where the table could lose.

## Architect prompt

> Design two policies that can be fitted once from earlier shifts and run on a new parcel. Give the table one key and the tree exactly one question. Explain how to choose each answer using training labels. Specify the denominator for the comparison before writing either policy.

Implement `fitBaselines(train)` and `compare(fold, policies)` in `agent-track/src/work/rung-04.mjs`.

| Policy | Contract |
| --- | --- |
| `lookup(input)` | Group dispatches by printed zone. Choose the majority lane in each group. Use the overall majority for a new zone. |
| `stump(input)` | A decision stump asks one yes/no question. Try each observed split on zone, detour, and the two queue lengths. Fit each branch's majority lane. Select the question with fewest training mistakes. Start with the overall majority in case no split helps. |
| `specialist(input)` | The runner supplies a small classifier fitted on the same shifts. The combined input (the printed zone multiplied by the detour flag) let it learn how a detour changes each destination. |

Return `{ lookup, stump }` from fitting. Break ties between lanes in favor of east. Fit only on training rows with a dispatch label. Comparison requires all three policies. For each, report `{ hits, total }` over the same parcels. Count a handoff as a miss against a recorded dispatch. Use calibration rows for this comparison and preserve the final shifts for replay.

## Audit the patch

```sh
CASCADE_IMPL=learner node --test agent-track/test/rung-04.test.mjs
```

The test also supplies a manifest where queue length alone determines the choice. Ask the agent to name the question its fitted stump asks on that manifest. A rule hard-coded to the zone will fail this check.

**Transfer.** A delivery team proposes a new route predictor. Past customers nearly always choose their previous drop-off point. Specify a cheap trained baseline and a fair set of trips to compare before funding the predictor.
