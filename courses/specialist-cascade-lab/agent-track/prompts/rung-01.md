# Record both possible dispatches

A shift supervisor gives you a completed manifest. It contains the parcel label, the queues at arrival, and the finish times for both possible lanes. You need to train a sorter that sees a parcel as it arrives. Predict whether “finish time of the winning lane” belongs on its input card. Save your reason.

## Architect prompt

> Design a logger for the parcel desk in `agent-track/src/desk.mjs`. Before writing code, draw one input card and one outcome card for an eastbound parcel on a detour. Name when each field becomes available. Explain how you will keep every decision from a shift together if someone shuffles the log. Wait for me to audit the cards.

Replace the re-export in `agent-track/src/work/rung-01.mjs`. Export these functions.

- `logEpisodes(episodes)` returns one row per parcel. Each row holds `episodeId`, zero-based `step`, `input`, `outcomes` and `label`. Use the desk's `observe` to snapshot both queues after pickup. Use `candidates` to measure both alternatives from that same state. Each outcome holds a lane, its legality and its finish in work units. Advance the shift using only the planner's choice. It returns `null` when both lanes are unavailable.
- `splitEpisodes(rows)` returns three objects keyed by `train`, `calibration` and `test`. Each holds its `name` and `rows`. Sorted, zero-padded shift IDs give chronological order. Use the earliest 60% for training and the next shifts up to 80% for calibration, rounding both cut points down. Preserve at least one shift in each fold. Reject fewer than three shifts.

## Audit the patch

```sh
CASCADE_IMPL=learner node --test agent-track/test/rung-01.test.mjs
```

A **counterfactual** outcome answers what would have happened had you chosen the other lane. Show both outcomes for the first parcel. Point to the one state the next parcel actually inherited. Have your agent add a pretend billing field to the manifest and show which side of your input boundary sees it.

**Transfer.** A returns desk gives each customer visit several scan IDs. Which identifier should you group by if the evaluation is meant to predict a new visit? Explain what a scan-level split could give away.

A shift split asks how the sorter handles a later shift. To test whether it handles previously unseen parcels, group repeat scans by parcel as well. A parcel seen in practice cannot supply evidence about a first encounter.
