# 05 · A block is a claim

Check one proposed transfer batch before it extends accepted history.

An accepted **parent** **block** (a checked batch of transfers) sits at **height** `4` (four steps past the starting state at height `0`), and a new child pointing to it claims height `1,000`. Bigger-number intuition predicts a win. Course code returns `HEIGHT`, its wrong-next-height error, because only height `5` can extend `4`.

Run `practice 05a 1` with `node` (`Node.js` running `lab.mjs`) to submit option 1 for question `05a`:

```sh
node lab.mjs practice 05a 1
```

The result marks option 1 wrong. The only valid child height is 5.

Accepted **history** is ordered checked blocks from that starting state at height 0. A **state root** is a short value that changes with the account state. Your `validateBlock` function checks the parent, height, transactions, and recomputed root before returning a checked record.

![A proposed child becomes a checked record only after its parent, height, transactions, and state root pass.](figures/05-block-validation.svg)

A **validated record** pairs that block with the account state computed from it. Only validated records may reach **selection** (picking one history to follow).

## Recompute instead of believing

A block supplies four claims:

| Field | Required check |
| --- | --- |
| `parent` | equals the accepted parent ID |
| `height` | equals parent height plus one |
| `transactions` | all run in their listed order |
| `stateRoot` | equals the root recomputed from the result |

A **state root** is a short value that changes when the committed account state changes. Begin with the accepted parent's full state. Run each transaction through `applyTx`. Then compute the root from the resulting state.

Consider parent P at height 2:

| Account | Balance | Nonce |
| --- | ---: | ---: |
| `a` | 12 | 1 |
| `b` | 3 | 0 |

The child contains `a` to `b`, amount 4, nonce 1. Execution produces:

| Account | Balance | Nonce |
| --- | ---: | ---: |
| `a` | 8 | 2 |
| `b` | 7 | 0 |

A matching root binds that result to this parent and transaction order. The transaction can have valid authorship while the block repeats the parent's old root. Return `ROOT` for that false claim. Do not add the block to accepted history.

{{practice:05a}}

## Missing evidence differs from invalid evidence

A child can arrive before its parent because messages were reordered. The node cannot rebuild the child's result yet. The supplied runtime buffers it outside selection and retries after a valid parent arrives.

| Situation | Status |
| --- | --- |
| parent missing | unvalidated and buffered |
| parent rejected | child cannot become a validated descendant |
| parent accepted, child checks pass | validated record |

A block may contain a transaction that your local mempool did not prefer. Check it against the shared parent state. Local arrival order is not a block rule.

Two same-sender requests with the same nonce cannot both run in one block. After the first succeeds, the second is stale. Reject the whole block and keep the parent unchanged.

Reject malformed block shapes and more than 16 transactions before execution. This classroom bound limits work. The model has no proof of work, proposer identity, or reward. Any fixture participant can propose a block, which limits what later selection can promise.

{{practice:05b}}

## Checkpoint and changed case

Implement the checks, then run:

```sh
LAB_ASSISTANCE="AI help with implementation; my own review" node lab.mjs check 05
```

Keep error categories distinct. A false height and a false state root break different rules.

Now compare two arrivals:

| Proposal | Claim | Validation result |
| --- | --- | --- |
| A | high height, false parent or root | rejected |
| B | shorter height, all checks pass | eligible for selection |

Only B can enter **fork choice**, the rule that selects one head from validated histories. A child of A cannot borrow B's state because their heights match. Parent identity names one exact transition history, not a height bucket.
