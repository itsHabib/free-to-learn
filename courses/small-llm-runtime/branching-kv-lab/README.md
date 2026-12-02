# Two replies share one saved prefix

Two replies start from the same three numbered text pieces, or **token IDs**: `[2,4,1]`. The decoder saves two number lists for each earlier token. A key list measures a match; a value list carries information forward. Together they determine what the current token reads. The saved table of rows is the **key/value (KV) cache**. After reply A fills and overwrites its four cells, should reply B's raw next-token scores, or **logits**, still match a fresh rebuild from `[2,4,1,6]`?

Goal: find the first mismatched score, explain which saved row became visible at the wrong token position, and repair the code so one reply cannot change the other reply's saved rows.

## Commit a prediction, then run

Choose `identical` if both methods should agree, or `different` if they should not. Replace `YOUR_CHOICE` below with one of those words. The command refuses to reveal the trace until you commit one choice.

```sh
node run.mjs --prediction YOUR_CHOICE
```

The trace compares three logits and their chosen token at every branch step. Fresh recomputation rebuilds the visible rows from the branch's complete token list. Cached decoding instead reuses the saved rows.

## Read the first mismatch

This is the Branching KV-Cache Divergence Lab: trace the first place where reuse and a fresh rebuild stop agreeing.

The report should point to branch B, step 0. `position` is the token's absolute place in its branch. `slot` is the array cell that stores its row. `visiblePositions` is the **attention mask**: the absolute positions that the current token may read.

The fresh step is position `3`, writes slot `3`, and reads `[0,1,2,3]`. The broken step is position `4`, writes slot `0`, and reads `[1,2,3,4]`. That one-place **position offset** evicts position `0` and admits a row from reply A. Inspect both score lists in `expected-numbers.json`; their largest absolute difference is `0.142715490685`. The scores first differ at step 0, then the chosen token differs at step 1: fresh chooses `0`, while the broken cache chooses `1`.

Reply A first writes slot `3`, then wraps to slot `0`. `starter.mjs` points both branches at the same slot array, so those writes also change the saved prefix. It then counts filled cells to choose the next position. A full ring stays at four filled cells, even though absolute positions keep increasing.

## Repair the branch

Edit only `decodeBranch` in `starter.mjs`. Use this hint ladder one step at a time:

1. Compare the saved prefix before and after reply A. Which object changed?
2. At reply B's first token, which stored number still says `3` while the filled-cell count says `4`?
3. Write each row's absolute position beside its physical slot. Which number describes what the current token may read?

Run the same prediction command again. A repaired candidate reports `prefixMutated: false`, `firstDivergence: null`, and `firstTokenDivergence: null`.

## Test the repair

```sh
node selftest.mjs ./starter.mjs
node check-numbers.mjs
```

The self-test compares both branches with fresh recomputation, checks the returned cache and verifies that the shared prefix is never written. Source-only author controls verify that the same test rejects shared writes, a restored write, aliased output rows, a restarted position and a slot-based mask.

`check-numbers.mjs` rebuilds every token, position, mask, logit, and chosen token stored in `expected-numbers.json`. A pass establishes agreement for this pinned scenario and the planted faults; it does not establish correctness for every rule that retains or evicts rows.
