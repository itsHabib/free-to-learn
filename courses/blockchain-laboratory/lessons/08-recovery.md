# 08 · Recover after histories conflict

Rebuild balances from the winning history and recheck every leftover transfer.

Your current **branch** (one valid history of linked blocks) holds a transfer sending `20` from `a` to `b` at nonce `0`. A taller valid branch arrives sending `30` from `a` to `c` at nonce `0`. Intuition expects switching to return the old `a`-to-`b` transfer to the waiting list so it still runs. Course code switches to the taller branch and drops that old transfer because nonce `0` is already spent.

Run `node lab.mjs check 08` in Node.js (`lab.mjs` runs this module's tests):

```sh
node lab.mjs check 08
```

![The course code picks the valid history with greater height, drops the conflicting old transfer, and rechecks leftovers.](figures/08-reorganization.svg)

## Recheck from the selected state

A **reorganization** is a switch from one selected branch to another. A transaction left behind by that switch is an **orphan transaction**. Being valid in the old state does not make it valid in the new one. **Pending** transfers are waiting, unrecorded inputs held outside any block.

| Step | State used | Action |
| --- | --- | --- |
| 1 | End of the winning branch | Copy its balances and nonces. |
| 2 | Old branch plus pending input | Gather transaction candidates. |
| 3 | Winning branch | Remove transactions already included there. |
| 4 | Winning state | Recheck candidates in bounded order. |

Your `reconcile` function performs those steps. Do not reverse old balance changes against the current state. The supplied path records already hold each validated branch result.

A **mempool** is the node's list of valid transactions waiting for a block. The rebuilt mempool can include a useful dependency. An orphan transfer from `b` to `c` may fund a waiting transfer from `c` to `d`. Repeated selection must discover both even when the `c` transfer appears first.

{{practice:08a}}

## Storage policy changes the result

This lab's **ready-only pool** keeps valid waiting transactions and drops the rest. Each waiting transaction is a **candidate** until the node checks it. During several selected-history changes, a candidate can become temporarily invalid and be forgotten. A later state cannot recover bytes that the node no longer stores.

| Available record | What recovery can do |
| --- | --- |
| Current ready pool only | Recheck transactions still present. |
| Retained original candidates | Reconsider a transaction that became valid later. |
| No saved copy | Cannot invent the missing transaction. |

A retained queue, a **journal** of saved inputs, or peer retransmission could improve this progress property. The runtime implements none of them.

The simulator reports two results: the live ready pool after every intermediate update, and a recovery from an explicitly retained candidate set. Differences expose the storage policy. New in-memory keys can change ties between equal-height blocks. The longer final branch and retained-candidate result stay stable.

{{practice:08b}}

## Predict the transfer incident

First pass module 08. Then create `work/incident.md` from the report template before running the schedule. Do not open instructor material. The schedule combines mechanisms you already built.

**Genesis** is the starting state:

| Account | Balance | Nonce |
| --- | ---: | ---: |
| `a` | 100 | 0 |
| `b` | 40 | 0 |
| `c` | 0 | 0 |
| `d` | 0 | 0 |

The split network creates two branches:

| Block | Transactions |
| --- | --- |
| L1 | `a` to `b`, amount 30, nonce 0 |
| L2 | `b` to `c`, amount 8, nonce 0; then `c` to `d`, amount 5, nonce 0 |
| R1 | `a` to `c`, amount 50, nonce 0 |
| R2 | `c` to `a`, amount 12, nonce 0 |
| R3 | `a` to `d`, amount 2, nonce 1 |

Left also holds pending `b` to `a`, amount 4, nonce 1, and `c` to `d`, amount 6, nonce 1.

When the **partition**, or network split, heals, left receives these inputs:

| Input | Detail |
| --- | --- |
| False blocks | One fake high height and one false state root |
| Right branch | R3, R2, R1 in reverse parent order |
| Duplicate | A second copy of R1 |
| Vote evidence | One copied packet tries to turn two voters into three |
| Account proof | A genuine proof for `c` in the old L2 state |

Right receives L2 before L1. A **state root** is a short value that commits to every account in one state. The old L2 proof can be genuine yet fail to describe the newly selected state.

Before running, predict:

1. the selected final branch;
2. every committed balance and nonce;
3. each retained orphan and pending transaction's fate;
4. both false-block errors;
5. the copied-vote decision; and
6. the stale-proof decision.

State one extra condition needed for general progress. Explain why this lab does not supply it.

```sh
node lab.mjs simulate transfer
```

A **receipt** is the saved JSON record of one run. Compare it with your prediction. Keep every mismatch. Repair code when a mismatch reveals an implementation error.

For identical saved inputs, replay the result:

```sh
node lab.mjs replay work/attempts/YOUR-SIMULATION-ID/result.json
```

The receipt stores public keys, signed messages, and delivery order. It never stores private keys. Your report also needs a counterexample outside one stated assumption. Use the rubric in `COURSE.md`; a successful exit cannot score the written reasoning.

## Deliver your laboratory

Run all checks and save the resulting **source hash**, a short fingerprint of the code bytes. Submit your protocol file, incident report, and receipts. Together they support review of this finite model. They do not establish production security, arbitrary network behavior, or learner mastery.
