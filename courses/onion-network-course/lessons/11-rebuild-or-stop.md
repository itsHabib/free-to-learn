# 11. Rebuild Fresh Circuits or Stop

You will implement `recoveryPlan` in `observatory/learner/solution.mjs` to replace broken circuits with fresh keys or stop explicitly.

## Why retrying old packets or cutting hops fails

Suppose `birch` goes down after `cedar` already processed `seq = 0`, or suppose `dropReply: true` drops the reply after `archive` served `luna`.

```js
// Fault: dropReply after archive receipt
exchange(impl, circuit, sampleRequest(), { dropReply: true }); // throws REPLY_LOST
```

![Lost reply vs archive receipt trace](figures/11-rebuild-or-stop.svg)

Predict whether `REPLY_LOST` proves `archive` never received the request, and whether rebuilding a 3-hop circuit with only 2 online relays should cut the path length.

:::reveal Check after your attempt
Neither holds. `archive` already logged `1` lookup before the reply was lost, so `REPLY_LOST` only proves the client saw no response. Cutting from 3 hops to 2 silently breaks observer separation, so `recoveryPlan` must return `{ action: 'stop', reason: 'NO_PATH' }`.
:::

**Commit practice `q7`:** A 3-hop circuit fails. The directory has `A`, `B`, `C`, `D` online; `B` and `D` are failed. Enter the recovery action as a JSON string. Run `node tools/practice.mjs q7`.

## Choose equal-length replacement with fresh keys

Implement `recoveryPlan(relays, failedIds, oldPath)` in `observatory/learner/solution.mjs`. Try `selectPath(relays, failedIds, oldPath.length)`. If it succeeds, return `{ action: 'rebuild', path }`. Catch only `NO_PATH` and return `{ action: 'stop', reason: 'NO_PATH' }`.

**Commit practice `q8`:** The client receives no reply. Its only evidence is the missing reply. Can it assume that the archive never received the request? Run `node tools/practice.mjs q8`.

## Run failover and the multi-circuit workshop

From `observatory/`, run:

```sh
node tools/lab.mjs check 5
node tools/lab.mjs failover
node tools/browser-lab.mjs workshop scenarios/recovery.json learner/browser-solution.js
```

Rebuilding creates a new circuit ID, new key handles, and empty `seenForward` sets so `seq = 0` is fresh again even if a healthy relay is reused.

**Commit application `t5`:** A rebuilt circuit includes the same healthy entry relay but has a new circuit ID, new keys, and empty replay sets. Its first valid sequence is `0`. Should it be accepted? Run `node tools/practice.mjs t5`, then continue to [12. Correlate Gaps and Expose Privacy Limits](12-timing-and-limits.md).
