# 2. Install a Circuit Without Leaking the Route

You will implement `createCircuit` and `installCircuit` in `onion-process-lab/learner/protocol.mjs` so each relay holds only its own keys and **neighbors** (immediately adjacent hops).

## Why failed setup leaves stray keys

A fresh relay process starts with an empty circuit map. Suppose `createCircuit(['r1', 'r2', 'r3'], control)` installs `r1` and then `r2` throws `SETUP_FAULT` after writing its key state.

```js
// r1 installed -> r2 fails (or ack drops after r2 writes!)
await control.install('r1', cfg1); // holds 64-hex keys
await control.install('r2', cfg2); // throws SETUP_FAULT
```

Predict whether `r1` still holds valid circuit keys in memory if `createCircuit` returns or throws without cleanup.

:::reveal Check after your attempt
Yes. `r1` already ran `installCircuit` and stored its keys. Worse, `r2` might have written its state right before its ack failed. Your **rollback** (cleanup after partial setup) must call `control.close(id, circuitId)` for every attempted relay, clear client key handles with `destroyKey`, and throw the original error again.
:::

## Send neighbors only, never the full route

Each hop needs a fresh `randomUUID()` circuit ID and two independent 32-byte **secrets** (random 64-hex keys) from `freshSecret()`: `forwardSecret` and `backwardSecret`. Separate keys keep forward and return **context** (circuit, relay, direction, and sequence) streams distinct under every **nonce** (number used once with a key) and **AEAD** **tag** (**authentication** tag checking **ciphertext** and context).

![Per-hop setup gives neighbors and keys only](figures/02-circuit-install.svg)

In path order, `r1` receives `{ previous: 'client', next: 'r2', ... }`, `r2` receives `{ previous: 'r1', next: 'r3', ... }`, and `r3` receives `{ previous: 'r2', next: 'archive', ... }`. No relay sees the full path or another relay's keys.

## Build createCircuit and installCircuit

In `installCircuit(config, states)`, reject an existing `circuitId` with `CIRCUIT_EXISTS` before mutating `states`. Import both hex keys with `importSecret` and store only key handles plus `seenForward: new Set()`, never raw hex strings. Check the exact shapes in [PROTOCOL.md](../onion-process-lab/PROTOCOL.md).

From `onion-process-lab/`, run:

```sh
node tools/check.mjs 2
node tools/lab.mjs interactive
```

Inside the interactive lab, run `open alpha`, `view r1`, `view r2`, `view r3`, then `close alpha` and `view r1` again.

## Explain before moving on

Why would storing `{ path: ['r1', 'r2', 'r3'] }` inside every relay's `installCircuit` state break the local-observer model even if `wrapRequest` still uses three **encryption** layers? Continue to [3. Wrap the Onion From Exit to Entry](03-wrap-onion.md).
