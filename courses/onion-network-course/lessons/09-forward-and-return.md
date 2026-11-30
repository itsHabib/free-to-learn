# 9. Peel Forward, Wrap Return, Bind Request

You will implement `peelForward`, `addReturnLayer`, and `unwrapReply` in `observatory/learner/solution.mjs` for an offline round trip.

## Why reading packet.seq lets an old reply pass

Suppose the client expects a reply for request `8`, while a mixed reply carries outer layer `cedar` sealed at `seq = 8` and inner layer `birch` sealed at `seq = 7`.

```js
// Buggy unwrap: reads packet.seq instead of caller expectedSeq!
for (const hop of hops) {
  body = open(hop.backwardKey, context(hop.circuitId, hop.relayId, 'backward', body.seq), body);
}
```

![Mixed inner return sequence rejected](figures/09-forward-and-return.svg)

Predict what happens if `unwrapReply(hops, mixedPacket, 8)` uses `body.seq` instead of `expectedSeq` on the inner layer.

:::reveal Check after your attempt
Using `body.seq` accepts the inner layer for request `7` while the caller asked for request `8`. Passing the caller's `expectedSeq` (`8`) to `context(...)` at every hop forces `open` to throw `BAD_PACKET` as soon as `birch`'s inner `seq` (`7`) disagrees.
:::

## Check local route in peelForward before forwarding

In `peelForward(state, packet)`, call `open(state.forwardKey, context(state.circuitId, state.relayId, 'forward', packet.seq), packet)`. Then check `opened && opened.next === state.next && 'body' in opened`, throwing `LabError('BAD_ROUTE')` if false. Valid ciphertext with the wrong `next` must never forward.

**Commit practice `q4`:** A local relay state records `next=Q`. Its packet passes `open` and yields `{next:R, body:...}`. Enter the error code the route check produces. Run `node tools/practice.mjs q4`.

## Add return layers exit-to-entry and unwrap entry-to-exit

On the return path, `maple` (exit) calls `addReturnLayer` first with `backwardKey` and `'backward'` direction. Each earlier hop wraps that ciphertext again, so the client opens layers in path order (`entry` to `exit`). Separate `backwardKey` handles keep forward and return traffic from clashing at `seq = 0`.

**Commit practice `q5`:** For `client -> A -> B -> C -> archive`, list the order the client opens the return layers. Run `node tools/practice.mjs q5`.

**Commit practice `q3binding`:** The caller expects request `18`. The reply outer layer is valid for `18`, while its inner layer is valid for `17`. Enter the error code `unwrapReply` must produce. Run `node tools/practice.mjs q3binding`.

## Run check 3 and inspect the trace demo

From `observatory/`, run:

```sh
node tools/lab.mjs check 3
node tools/lab.mjs demo
```

Inspect `cedar`, `birch`, `maple`, and `archive` in the printed trace. Note that our exit sees the plaintext lookup because this lab has no separate endpoint TLS encryption.

**Commit application `t3`:** On `client -> P -> Q -> archive`, which relay sees the plaintext archive reply in this lab? Run `node tools/practice.mjs t3`, then continue to [10. Authenticate Before Mutating Replay State](10-authenticity-and-freshness.md).
