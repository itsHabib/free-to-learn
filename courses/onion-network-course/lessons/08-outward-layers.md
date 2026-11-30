# 8. Bind Context and Nonces Outward

You will implement `wrapRequest` in `observatory/learner/solution.mjs` to bind each layer to its circuit, relay, direction, and sequence.

## Why changing associated data cannot reuse a nonce

Suppose a sender runs `seal` at `seq = 0` under key `K` for circuit `red`, then resets `seq = 0` under the same key `K` for circuit `blue`.

```js
const redCtx = context('red', 'cedar', 'forward', 0);
const blueCtx = context('blue', 'cedar', 'forward', 0);
seal(key, redCtx, msg1);
seal(key, blueCtx, msg2); // throws NONCE_REUSE!
```

Predict whether `open(key, blueCtx, redPacket)` accepts `redPacket` and whether `seal(key, blueCtx, msg2)` is safe.

:::reveal Check after your attempt
Both fail. **Associated** **data** (metadata that is checked but not hidden, built by `context(...)`) binds the 16-byte AEAD tag to `red`, so `open` with `blue` throws `AUTH_FAILED`. Next, changing associated data never changes the 12-byte GCM nonce derived from `seq = 0`, so `seal` throws `NONCE_REUSE`.
:::

![AEAD tag binds circuit ID and blocks nonce reuse](figures/08-outward-layers.svg)

**Commit practice `q2`:** A packet checked for circuit `red` is offered under circuit `blue` with the same key and sequence. Can `open` accept it under the changed context? Run `node tools/practice.mjs q2`.

## Seal from exit to entry across any hop count

For `client -> oak -> yew -> archive`, seal `yew` first with `{ next: 'archive', body: request }`, then place that packet inside `oak` with `{ next: 'yew', body: yewPacket }`. The exit layer is wrapped first so the entry relay can open the outermost layer first.

**Commit practice `q3`:** For `client -> A -> B -> C -> D -> archive`, list relay IDs in the order the client must seal layers. Run `node tools/practice.mjs q3`.

## Build wrapRequest and check context binding

Implement `wrapRequest(hops, request, seq)` in `observatory/learner/solution.mjs`. Loop from `hops.length - 1` down to `0` so 2-hop and 3-hop paths both work. Read `examples/sibling.mjs` for a one-layer API example.

From `observatory/`, run:

```sh
node tools/lab.mjs check 2
```

**Commit application `t2`:** An author resets sequence to zero while keeping the same encryption key, and changes the circuit ID in associated data. Is the key/nonce pair fresh? Run `node tools/practice.mjs t2`, then continue to [9. Peel Forward, Wrap Return, Bind Request](09-forward-and-return.md).
