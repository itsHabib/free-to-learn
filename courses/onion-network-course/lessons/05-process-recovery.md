# 5. Kill a Process and Choose Recovery

You will implement `recoveryPlan` in `onion-process-lab/learner/protocol.mjs` and test real child-process stops and reply loss.

## Why a missing reply hides what happened at the exit

Suppose circuit `alpha` sends `luna`, `r3` delivers it to `archive`, and `lose-reply` drops the response on the way back. The client receives `DELIVERY_FAILED`.

```text
open beta
lose-reply beta
send beta luna    # client sees DELIVERY_FAILED; what did archive see?
```

Predict whether the client can tell from `DELIVERY_FAILED` alone if `r2` crashed before delivery or `r3` dropped the reply after `archive` ran.

:::reveal Check after your attempt
No. Both failures produce `DELIVERY_FAILED` at the client. The `operator` log shows an `archive` event only when the exit processed the lookup. Repeating a read-only lookup on a fresh circuit is safe here, whereas repeating a state-changing request (like a payment) would risk double execution.
:::

## Rebuild equal length or stop explicitly

When a relay process dies (`stop r2`), its memory and circuit map are lost. Reusing the old circuit ID or cutting the path from 3 hops to 2 hops breaks the path contract.

![Rebuild three hops or stop with NO_PATH](figures/05-process-recovery.svg)

Implement `recoveryPlan(directory, failedIds, oldPath)`. Select `oldPath.length` distinct online IDs excluding `failedIds`. Return `{ action: 'rebuild', path }` if enough exist, or `{ action: 'stop', reason: 'NO_PATH' }` if fewer remain. The supplied `lab.recover` closes the old circuit, clears keys, and starts the new circuit at `seq = 0`.

## Run live process-crash experiments

From `onion-process-lab/`, run:

```sh
node tools/check.mjs all
node tools/lab.mjs interactive
```

Run three tests inside the interactive shell, recording a prediction before each:
- Stop middle hop: `open alpha`, `send alpha luna`, `stop r2` (use your path's middle ID), `send alpha tide`, `recover alpha r2`, `send alpha tide`, `start r2`, `directory`.
- Drop reply: `open beta`, `lose-reply beta`, `send beta luna`, `recover beta`, `send beta luna`.
- Capacity shortage: stop two of the four relays and call `recover` excluding both, then finish with `quit`.

## Explain before moving on

Why is restarting at `seq = 0` safe on the replacement circuit even if it includes healthy relays from the old circuit? Continue to [6. Framing Bounds and Operator Limits](06-boundaries-and-wire.md).
