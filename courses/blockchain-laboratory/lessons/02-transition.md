# 02 · Apply it once

Accept one approved transfer and reject its second copy.

Account `a` holds `10` counters at **nonce** `3` (its next sending number). An approved message sends `8` counters from `a` to `a` with nonce `3`, then the exact same message arrives again. Intuition predicts both succeed because `a`'s balance stays `10`. Course code updates `a` to `(10, 4)` first, then rejects the **replay** (repeated old message) with `NONCE`.

Run `node lab.mjs practice 02b` in Node.js (`lab.mjs` displays question `02b`):

```sh
node lab.mjs practice 02b
```

![The first send keeps ten counters and advances the sending number; the repeated send fails.](figures/02-atomic-transition.svg)

## Authorization meets current state

A **state** stores every account's current balance and nonce. `applyTx` first checks the signed envelope from Lesson 01, then compares that message with the current state.

For a normal transfer, start with `a=(20,2)` and `b=(4,0)`. The message sends 5 from `a` to `b` with nonce 2.

| Step | `a` | `b` |
| --- | --- | --- |
| Before | `(20,2)` | `(4,0)` |
| Move 5 | `(15,2)` | `(9,0)` |
| Consume sender nonce | `(15,3)` | `(9,0)` |

The total remains 24. Copy the input first, so another possible history can start from the unchanged original. Only `a` sent a message, so only `a` advances its nonce.

Replay the same signed message against the new state. Its **signature** still proves approval of the original bytes. However, message nonce 2 no longer matches `a`'s expected nonce 3. A future nonce 4 also fails now. Lesson 04 will decide when to reconsider future messages.

```sh
node lab.mjs practice 02a
node lab.mjs practice 02a OPTION_NUMBER
```

{{practice:02a}}

## Reject with no partial effect

An **atomic transition** either returns one complete new state or returns a failure with no state change. If `a` has 3 and sends 5, check funds before changing the copy. A rejected message must not leave `a` at -2.

Self-transfer tests assignment order. Debit and credit target the same record. Starting from `a=(20,2)`, a self-transfer of 5 must finish at `(20,3)`, not balance 15 or 25. It still needs enough funds.

JavaScript cannot represent every integer above `Number.MAX_SAFE_INTEGER`. Check both possible growth points:

| Growth | Reject when |
| --- | --- |
| sender nonce | adding 1 becomes unsafe |
| different recipient balance | adding the amount becomes unsafe |

The envelope already checks the input numbers. These guards check the numbers created by the transition.

{{practice:02b}}

## Implement and test

Write `applyTx` with this order:

1. Validate the envelope.
2. Match the sender nonce.
3. Check funds and safe results.
4. Copy the state.
5. Apply debit, credit, and one sender nonce increment.

```sh
node lab.mjs check 02
```

Keep failure-state and success-state mutation checks separate. Every public transition must enforce authentication, even though Lesson 01 already has a direct validator.

## Changed case

Let `a` and `b` each sign a transaction sending their full balance to `c`. Their nonces are independent. Predict whether swapping those messages changes final balances or either sender nonce.

Then compare two messages from `a` with the same nonce. Both signatures can be valid, but only the first applied message matches the resulting state. The same input always produces the same result, so every later history can reuse this function.
