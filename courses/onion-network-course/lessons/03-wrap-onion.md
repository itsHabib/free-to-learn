# 3. Wrap the Onion From Exit to Entry

You will implement `wrapRequest` in `onion-process-lab/learner/protocol.mjs` using AES-256-GCM **sealing** (wrapping a **packet** with encryption and an AEAD tag) from exit to entry.

## Why entry-first wrapping traps the relay

Suppose you `seal` layer `r1` first with `{ next: 'r2', body: req }`, then `seal` `r2` around `r1`'s packet, and send the result to `r1`.

```js
// Wrong order: r1 is inside r3!
const p1 = seal(k1, ctx1, { next: 'r2', body: req });
const p3 = seal(k3, ctx3, { next: 'archive', body: p1 });
```

Predict what happens when `r1` calls `open(k1, ctx1, p3)` on arrival.

:::reveal Check after your attempt
`r1` fails with `AUTH_FAILED`. The **outermost** layer was sealed with `k3` for `r3`, so `r1` cannot open it. The client must `seal` the exit (`r3`) layer first (`142` bytes), place that sealed object inside `r2`'s body (`278` bytes), and `seal` `r1` last (`458` bytes).
:::

## Measure real onion layers and nonce bounds

Each forward **plaintext** (raw JSON value before encryption) holds `{ next, body }`. Calling `seal(hop.forwardKey, context(circuitId, relayId, 'forward', seq), value)` produces `{ seq, ciphertext, tag }` where base64 `ciphertext` grows by one wrapper per hop.

![Nested onion layers sealed exit to entry](figures/03-wrap-onion.svg)

The wrapper puts `seq` (`0` to `1023`) inside a 12-byte GCM nonce. Sealing twice with the same key handle and `seq` throws `NONCE_REUSE`, even on a failed send. Loop exit-to-entry across `hops` without hard-coding three relays.

## Build wrapRequest and check layer sizes

Implement `wrapRequest(hops, body, seq)` in `onion-process-lab/learner/protocol.mjs`. Start with `inner = body`, loop from `hops.length - 1` down to `0`, and call `seal` on `{ next: hops[i].next, body: inner }`. Verify that no plain string like `lookup` or `luna` appears in the returned JSON.

From `onion-process-lab/`, run:

```sh
node tools/check.mjs 3
```

The checker opens each layer in entry-to-exit order, checks every `next` field, and confirms that a second `seal` at the same `seq` throws `NONCE_REUSE`.

## Explain before moving on

Suppose a relay modifies the visible `seq` field on an outer packet from `0` to `1` before forwarding it. Why does `open` reject that packet without returning `{ next, body }`? Continue to [4. Handle Async Cells Without Replay Races](04-relay-handler.md).
