# 07 · When do three votes count?

Make copied approvals fail while three people can approve one block.

Four **voters** (`a`, `b`, `c`, and `d`) can sign votes for a block. Three signed vote packets `[a, a, b]` arrive for block `X` at height `2`. Packet-count intuition predicts approval because three packets arrived. Course code returns `false` because a **quorum** requires three distinct voters, and `[a, a, b]` holds only two people.

Run `node lab.mjs check 07` in Node.js (the supplied `lab.mjs` program tests this module):

```sh
node lab.mjs check 07
```

![Three copied packets collapse to two voter IDs, while three distinct IDs pass.](figures/07-quorum-overlap.svg)

## Count people, not packets

A **certificate** is a saved set of enough valid, matching votes. Your `verifyCertificate` function checks votes for one target. A target contains a height and a block ID. The height is the block's position. The block ID is its 64-character lowercase hexadecimal name.

| Vote input | Counts for block X at height 2? | Why |
| --- | --- | --- |
| `a`, `b`, `c` for X at 2 | yes | Three different voters match. |
| `a`, `a`, `b` for X at 2 | no | Copies from `a` count once. |
| `c` for X at 3 | no | The height differs. |
| `c` for Y at 2 | no | The block ID differs. |

Each vote carries a **digital signature**, proof that the named voter approved its exact bytes. Check the vote's fields, voter membership, target, and signature before adding its voter name to a `Set`, a collection that keeps each name once. Return `true` only when the set holds at least three names.

Order matters. A forged packet may name `a` before genuine votes from `a`, `b`, and `c`. If the forged packet reserves `a` first, the genuine vote from `a` gets hidden. Check validity before removing copies. Forged-first and forged-last input must both find the same valid voters.

{{practice:07a}}

## Why the overlap matters

To **equivocate** means to approve two competing blocks at the same height. Two groups of three chosen from four voters overlap by at least two people:

| Calculation | Result |
| --- | --- |
| First group size | 3 |
| Second group size | 3 |
| Total voters | 4 |
| Smallest overlap, `3 + 3 - 4` | 2 |

Assume at most one voter equivocates. At least one person in that overlap remains honest. If honest voters never approve competing blocks at one height, two conflicting certificates cannot both form.

**Safety** means a forbidden result never occurs under stated assumptions. This result protects fixed-height uniqueness. Every assumption above is part of the claim.

## Waiting has a cost

A **partition** is a network split that prevents two groups from exchanging messages. In a 2+2 partition, neither side has three voter identities. Copying packets cannot help. Lowering the threshold would change the overlap result.

**Liveness** means a required result eventually occurs. Waiting preserves the stated safety rule but blocks local progress. Reconnecting the network alone is not a liveness proof. Honest voters may have already approved incompatible blocks and lack a safe rule for changing votes.

| This checker establishes | It does not establish |
| --- | --- |
| Three different valid matching votes | Leader selection |
| Fixed-height uniqueness under the fault bound | Safe vote changes between rounds |
| Duplicate and forged packets do not count | Eventual certificate formation |

A certificate also does not prove block validity. Three keys can approve a false state claim. Your node still validates the block. A valid selected branch may also lack a certificate.

{{practice:07b}}

## Checkpoint and changed case

Run `node lab.mjs check 07`. Write one fixed-height safety argument and one 2+2 liveness counterexample. Name voters and sets instead of saying that a majority is secure.

Now allow two equivocating voters. Build two groups of three that overlap only in those two. Each remaining honest voter can approve one block, yet both certificates can form. This case exceeds the original fault bound. A correct signature proves who signed; it cannot stop an authorized signer from approving incompatible messages.
