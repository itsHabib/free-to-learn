# 10. Authenticate Before Mutating Replay State

You will implement `acceptSequence` and update `peelForward` in `observatory/learner/solution.mjs` so tampered packets never poison replay state.

## Why mutating seenForward first locks out real traffic

Authenticated encryption checks that bytes match a key and context, not whether the same valid packet arrived before. Suppose an attacker flips a byte in `packet` at `seq = 7` and sends it before the real packet arrives.

```js
// Buggy order: records 7 before checking the AEAD tag!
acceptSequence(state.seenForward, packet.seq);
const opened = open(state.forwardKey, ctx, packet);
```

![Failed authentication preserves freshness state](figures/10-authenticity-and-freshness.svg)

**Commit prediction `p4`:** A receiver first sees a damaged packet with sequence `7`, then the genuine packet with sequence `7`. Should the genuine packet be accepted under the stated policy? Run `node tools/practice.mjs p4`.

## Validate range, check duplicates, mutate last

In `acceptSequence(seen, seq)`, enforce three rules:
1. `seq` must be a safe integer from `0` through `1023`, else throw `LabError('BAD_SEQUENCE')`.
2. If `seen.has(seq)`, throw `LabError('REPLAY')`.
3. Otherwise call `seen.add(seq)`.

Out-of-order unseen values (such as `2` arriving after `8`) are valid. Inside `peelForward`, call `open(...)` first, validate `next` and `body` (`BAD_ROUTE`) second, and call `acceptSequence(state.seenForward, packet.seq)` third.

**Commit practice `q6`:** A relay has accepted sequences `9` and `3`. A valid sequence `4` arrives. Is it **fresh** (unseen and in range) under this lab's policy? Run `node tools/practice.mjs q6`.

## Run check 4 and verify circuit isolation

From `observatory/`, run:

```sh
node tools/lab.mjs check 4
```

The checker tests bit flips (`AUTH_FAILED`), header `seq` tampering (`AUTH_FAILED`), wrong-route payloads (`BAD_ROUTE`), cross-circuit packets (`AUTH_FAILED`), and duplicate valid packets (`REPLAY`). Only valid, route-checked packets add to `seenForward`.

**Commit application `t4`:** Two fresh circuits have different keys and different `seenForward` sets. Each receives its own valid sequence `0`. How many packets are accepted in total? Run `node tools/practice.mjs t4`, then continue to [11. Rebuild Fresh Circuits or Stop](11-rebuild-or-stop.md).
