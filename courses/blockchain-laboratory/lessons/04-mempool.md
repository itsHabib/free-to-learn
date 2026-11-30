# 04 · Pending is not accepted

You will select affordable counter transfers until no more can run or two have run.

A **transaction** requests moving whole-number counters between named accounts. Account `a` has 20 counters and **nonce** 0, its next unused sequence number. T1 sends 4 from `a` to `c` with nonce 1. T0 sends 5 from `a` to `b` with nonce 0. Both are affordable. Input `[T1,T0]` suggests T1 runs first. The course code selects and executes `[T0,T1]`.

`node` is the installed Node.js runner. Supplied `lab.mjs` is the course program. `practice 04a 2` submits option 2 to question 04a.

```sh
node lab.mjs practice 04a 2
```

Option 2 predicts T1 then T0. The result marks it wrong and names T0 then T1.

![T1 waits while T0 uses nonce 0; T1 runs after the account advances to nonce 1.](figures/04-mempool-dependency.svg)

A **work limit** is the maximum selected count. Reaching two stops this search. A **mempool** stores local transactions not yet accepted into history. Your `selectMempool` function chooses which can run now. It does not keep every rejected or waiting request.

## Eligibility changes during selection

Start with `a` at balance 20 and nonce 0. The pool contains these requests:

| Arrival | Request | First pass | Later state |
| --- | --- | --- | --- |
| T1 | `a` to `c`, amount 4, nonce 1 | wait | runs after T0 |
| T0 | `a` to `b`, amount 5, nonce 0 | runs | leaves balance 15, nonce 1 |

T0 changes the private working copy of state. A second pass can now run T1. The final balance is 11 and the nonce is 2.

This is not a sort by nonce. Each sender has an independent sequence. One transaction can also fund another sender.

| Before | First accepted request | Newly eligible request |
| --- | --- | --- |
| `c` has balance 0 | `a` sends 9 to `c` | `c` sends 6 to `d` |

Repeated passes handle both cases through `applyTx`, the state-change function from lesson 02. Do not create another set of balance or nonce rules.

Complete the loop with two stops:

1. Stop when the selected count reaches `limit`.
2. Stop after a full pass makes no progress.

If a pass changes nothing, another identical pass sees the same state and inputs. Retrying forever would make the program itself stop making progress.

{{practice:04a}}

## Local policy is not shared validity

Two valid transactions can spend the same nonce. Under this course contract, the first eligible arrival wins. Another node may receive the reverse order and prefer the other transaction.

That difference is allowed while requests are pending. A valid block later chooses one transaction in a stated order. Every node checks that block against its accepted parent state, not against its local arrival order.

Use `txId`, the supplied transaction identifier, to prevent duplicate selection. Check the limit during a pass. Do not mutate the caller's state or input list.

Validate an **envelope**, the fixed outer object carrying transaction fields and proof of authorship, before computing its ID. Bad network input should fail as data rather than crash the whole selection pass.

This pool returns only requests that can run. A production system might retain future requests, cap work per account, rank fees, or resist floods. Those are separate policies. Lesson 08 exposes what happens when no retained copy exists.

{{practice:04b}}

## Checkpoint and changed case

Implement repeated passes, then run:

```sh
LAB_ASSISTANCE="AI help with implementation; my own review" node lab.mjs check 04
```

Record the selected transaction IDs. A dependency chain of length two differs from two requests that conflict over one nonce.

Now try this pool, where all three requests use nonce 0:

| Arrival | Request | Starting condition |
| --- | --- | --- |
| 1 | `c` sends 6 to `d` | `c` has 0 |
| 2 | `a` sends 3 to `c` | `a` can pay |
| 3 | `b` sends 4 to `c` | `b` can pay |

Predict when `c` can pay 6. Then set `limit` to 2. The returned list may omit `c`'s request even after enough incoming value exists. The work limit can stop selection before every later opportunity is used.
