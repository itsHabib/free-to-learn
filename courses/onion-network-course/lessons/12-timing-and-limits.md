# 12. Correlate Gaps and Expose Privacy Limits

You will implement `correlate` in `observatory/learner/solution.mjs` and state exact limits on onion routing privacy in [CAPSTONE.md](../observatory/CAPSTONE.md).

## Why encryption cannot hide inter-event timing gaps

Suppose an observer at entry sees encrypted packets at ticks `[0, 4, 13, 18]` while two exit candidates emit at `[50, 54, 63, 68]` and `[100, 104, 114, 121]`. Clock offset hides raw times, so compare **gaps** (differences between adjacent times: `t[i+1] - t[i]`).

```js
// Entry gaps: [4, 9, 5]
// Candidate A [50, 54, 63, 68] -> gaps [4, 9, 5] (matches at tolerance 1)
// Candidate C [100, 104, 114, 121] -> gaps [4, 10, 7] (diff 2 on last gap -> rejected)
```

![Inter-event gap matching across clock offsets](figures/12-timing-and-limits.svg)

**Commit practice `q9`:** Compute the inter-event gaps for times `[2, 7, 15, 18]`. Enter a JSON array. Run `node tools/practice.mjs q9`.

## Retain every compatible candidate without guessing

Implement `correlate(entryTimes, candidates, tolerance)` in `observatory/learner/solution.mjs`. Return `[]` if `entryTimes.length < 2`. Keep every candidate whose `times.length === entryTimes.length` and where every gap difference is at most `tolerance`. Returning all ties keeps uncertainty visible rather than inventing proof.

**Commit practice `q10`:** Entry times are `[0, 3, 10]`. Candidates `A=[20,23,30]`, `B=[50,54,60]`, `C=[90,96,100]`. With tolerance `1`, list every compatible candidate ID in A-Z order. Run `node tools/practice.mjs q10`.

## Run full checks and complete the capstone

From `observatory/`, run:

```sh
node tools/lab.mjs check all
node tools/lab.mjs capstone
```

Remember two real limits: end-to-end **correlation** (linking entry and exit by traffic timing) bypasses encryption alone, and an exit (or endpoint) still reads plain application data unless end-to-end TLS or a **rendezvous** circuit protects it. Complete [CAPSTONE.md](../observatory/CAPSTONE.md) using [REPORT-TEMPLATE.md](../observatory/REPORT-TEMPLATE.md).

**Commit transfer `t6`:** A fixed scheduler emits one packet each tick whether or not it carries a lookup. Entry times are `[0,1,2,3]`. Candidates `P=[20,21,22,23]`, `Q=[60,61,62,63]`, `R=[90,91,92,93]`. What can the implemented matcher retain at tolerance `0`? Run `node tools/practice.mjs t6`.
