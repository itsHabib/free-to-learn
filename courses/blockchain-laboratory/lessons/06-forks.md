# 06 · Two honest histories

Make two programs select the same history from the same records.

Two **nodes** (programs tracking account history), X and Y, receive the same two checked blocks at height `3`, with text names `f` and `a`. X sees `f` first; Y sees `a` first. First-arrival intuition predicts X picks `f` and Y picks `a` as their **head** (the tip block of their chosen branch). Course code picks `a` for both.

Run `practice 06a 1` with `node` (`Node.js` running `lab.mjs`) to submit option 1 for question `06a`:

```sh
node lab.mjs practice 06a 1
```

The result marks option 1 wrong. At equal height, `a` sorts before `f`.

![Two arrival orders select record a by greatest height and then dictionary-smaller ID.](figures/06-fork-choice.svg)

**Fork choice** is this head-selection rule. Each **record** pairs a checked block with its balances and a unique **ID** string. `chooseHead` receives checked records only.

## Agreement needs one complete order

Suppose two nodes hold the same records:

| Record | Height | ID |
| --- | ---: | --- |
| F | 2 | `c` |
| G | 3 | `f` |
| A | 3 | `a` |

The rule is greatest height, then smallest ID. Record A wins. Height is compared first. The ID tie rule applies only when heights match.

Complete the comparison without changing the input list:

1. Prefer the record with greater height.
2. If heights match, prefer the smaller ID by explicit string comparison.
3. Return `null` for an empty list.

Do not use wall-clock time or arrival position. Those values differ between nodes and are not part of the shared record.

{{practice:06a}}

## Convergence depends on delivered evidence

If every honest node eventually receives the same finite set, each computes the same maximum. They converge on one head.

That statement has limits:

| Changed condition | Consequence |
| --- | --- |
| some messages never arrive | nodes may compare different sets |
| valid longer branches keep arriving | the maximum can keep changing |
| a later longer branch appears | the selected history can reorganize |

A **reorganization** replaces the selected branch with another branch. This rule permits it. The rule provides no irreversible **finality**, meaning a result that later valid evidence cannot replace.

The phrase "longest chain" carries no extra protection here. The lab has no mining, stake, or cost for producing length. It is not an open-network security design.

**Safety** means a forbidden outcome never occurs under stated assumptions. **Liveness** means a required outcome eventually occurs under stated assumptions. Finite full delivery supports eventual agreement on one tip. Lesson 07 studies a different rule about conflicting certified values at one height.

{{practice:06b}}

## Checkpoint and changed case

Implement the order, then run:

```sh
LAB_ASSISTANCE="AI help with implementation; my own review" node lab.mjs check 06
```

Write a counterexample to "the selected transaction is final." One valid later branch that wins the order is enough.

Now compare two cases:

| Evidence | Expected selection |
| --- | --- |
| same validated records, different local mempools | same head |
| one node lacks a height-4 record | heads may differ |

The first case runs the same calculation on the same input. The second runs it on different input. Temporary disagreement in the second case does not prove the comparison rule is broken.
