# 01 · One message, one meaning

Keep one signature valid across reordered JSON fields.

Two JSON text objects `{"a":1,"b":2}` and `{"b":2,"a":1}` hold the same meaning with reversed field order. Intuition predicts one approval fits both. Converting each text string to **UTF-8 bytes** (the numbered byte sequence for text characters) gives `[123,34,97,...]` vs `[123,34,98,...]`. A **digital signature** (proof over exact bytes with a sender's private secret key) for the first fails on the second. Our protocol builds **canonical bytes** (one fixed field order agreed in advance) before signing or checking.

`Node.js` runs `lab.mjs`; `practice 01b` shows question `01b`:

```sh
node lab.mjs practice 01b
```

![Two text records use different raw bytes; the course orders their fields before checking approval.](figures/01-canonical-bytes.svg)

## Sign the defined bytes

Here a **transaction** (also called an **envelope**) moves valueless whole-number units called **counters**. Each message holds three routing fields: `network` (classroom network name, such as `"classroom-v1"`), `from` (sender account name), and `to` (recipient account name). Three more fields carry the payload and proof: `amount` (counters moved), `nonce` (sender's next unused sequence number starting at `0`), and `signature` (a 128-character lowercase base-16 hex string holding an **Ed25519** signature, a standard signature format verified with a public value called a **public key**).

The supplied function `txBytes(tx)` builds canonical bytes from the incoming message object `tx` by encoding this fixed array as UTF-8 JSON:

```js
["LAB:TX:1", network, from, to, amount, nonce]
```

`"LAB:TX:1"` marks these bytes as a transaction rather than a vote. The `network` name stops approval in one classroom network from working in another. Amount and nonce must be integers, meaning number-like strings fail. This fixed array is the lab's **canonical form** (its one allowed byte order), without claiming that arbitrary JSON has one universal order.

| Change | Rebuilt signed bytes | Result |
| --- | --- | --- |
| Object properties reorder | unchanged | signature passes |
| Amount changes from 6 to 7 | changed | signature fails |
| Network changes | changed and wrong network | message fails |

`validateEnvelope(tx, ctx)` checks the incoming envelope. Here `ctx` is `{network, publicKeys}`, holding the expected network name and a map from the four fixed account names (`a`, `b`, `c`, `d`) to each account's public key (which checks a signature without revealing the secret key). For `a` sending `6` counters to `b` at nonce `0`, `validateEnvelope` runs **shape checks** (verifying field names and value types) before rebuilding `txBytes(tx)` and checking the signature against `a`'s public key.

Run `node lab.mjs practice 01a` to print question `01a`, then run `node lab.mjs practice 01a 1` (replacing `OPTION_NUMBER` with `1`, `2`, or `3`) to check your chosen option:

```sh
node lab.mjs practice 01a
node lab.mjs practice 01a OPTION_NUMBER
```

{{practice:01a}}

## Reject unclear messages first

A valid signature never repairs malformed fields. One **node** (an independent program checking messages) might convert `"6"` to `6` while another rejects it, so their recorded account balances (**state**) would disagree. An extra `memo` field creates the same ambiguity because this protocol defines no meaning for it.

Run `node lab.mjs start` first to create `work/protocol.mjs` from `starter/protocol.mjs`, then edit `validateEnvelope(tx, ctx)` to check fields early in this order:

1. Require an object with exactly the six envelope fields (`"SHAPE"`).
2. Require the expected `network` (`"NETWORK"`) and known `from` and `to` accounts (`"ACCOUNT"`).
3. Require a positive safe-integer `amount` (`"AMOUNT"`).
4. Require a nonnegative safe-integer `nonce` (`"NONCE"`).
5. Require a 128-character lowercase hex `signature`, then verify it (`"SIGNATURE"`).

A **safe integer** is a JavaScript integer represented without rounding. Test nonce `0` explicitly (`Number.isSafeInteger`), because JavaScript treats `0` as false. Never parse, round, or convert values into something the sender never approved. Use `verifyTx(tx, ctx)` from `lib/support.mjs` (it rebuilds `txBytes(tx)` and returns `true` when `tx.signature` matches `from`'s public key in `ctx`, or `false` otherwise). Return `{ok: true}` when all checks and `verifyTx(tx, ctx)` pass, or `{ok: false, code: ...}` (such as `{ok: false, code: "SIGNATURE"}`) on the first failing rule.

```sh
node lab.mjs check 01
```

{{practice:01b}}

## Checkpoint and changed case

Explain why a correctly signed amount `500` can pass this layer yet fail later. **Authentication** asks whether this key approved these bytes. It does not ask whether the current balance can afford them.

Now sign a transaction whose destination is unknown. The lab has four fixed accounts, so do not create a fifth account. Predict the error, adapt a supplied test input, and keep your original prediction. Lesson 02 will apply accepted envelopes to state.
