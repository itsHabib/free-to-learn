# 03 · Prove a state claim

Check whether one account record belongs to one chosen state summary without downloading every account.

Yesterday, account `c` was `(balance 8, nonce 0)`; a **nonce** is its next sending number. The node program checked that history and supplied its **state root**, one short value derived from every account. Its **membership proof** lists nearby summary values that rebuild that root from `c`'s record. Predict that this proof still confirms `c` today. After a **transaction**, an action changing counters and nonce, makes `c=(3,1)`, the supplied course code returns `false` against today's root. The proof describes yesterday.

Node.js runs the supplied `lab.mjs` course program. Practice ID `03a` opens this prediction check.

```sh
node lab.mjs practice 03a
```

![Nearby summary values rebuild yesterday's chosen state summary from account c's record.](figures/03-merkle-proof.svg)

## Build one state summary

A **hash** turns input bytes into a fixed-size value. Changing the input should change that value. A **Merkle tree** repeatedly hashes pairs until one top value remains.

The lab builds its tree in this order:

1. Sort account names.
2. Encode each account as `[name,balance,nonce]`.
3. Hash each record with `leafHash`.
4. Hash pairs with `branchHash`.
5. Duplicate the final value at any odd-width level.
6. Bind the leaf count with `rootHash(count, top)`.

A **leaf** is one account's first hash. Different starting labels keep leaf hashes distinct from pair hashes. For an empty state, the top is SHA-256 of empty bytes. SHA-256 is the supplied fixed-size hash function.

For four leaves `A B C D`, first form `AB=branchHash(A,B)` and `CD=branchHash(C,D)`. Then form `top=branchHash(AB,CD)` and bind count 4.

| Proving `C` | Value supplied | Side |
| --- | --- | --- |
| First level | `D` | right of `C` |
| Second level | `AB` | left of `CD` |

The direction comes from `C`'s index 2, not message arrival order.

{{practice:03a}}

## Check a proof exactly

`verifyProof` receives a claimed root, account name, account record, and proof. The proof contains `{index,count,siblings}`. **Siblings** are the neighbor hashes used at each tree level.

Check these facts before comparing the rebuilt root:

| Field | Required check |
| --- | --- |
| `root` and each sibling | 64 lowercase base-16 characters, using `0-9` and `a-f` |
| `index` and `count` | safe integers with `0 <= index < count` |
| `siblings` | exact length for the path |
| odd final position | supplied sibling equals the duplicated current hash |

Reject missing or extra siblings. At each level, use whether the index is even or odd to choose left and right. Then replace the index with `floor(index/2)`. Finally bind the count and compare the result with the trusted root.

The verifier proves membership at one position. It cannot prove that every unseen leaf was sorted. The state builder and block validator establish that wider context.

```sh
node lab.mjs practice 03b
node lab.mjs practice 03b OPTION_NUMBER
```

{{practice:03b}}

## Know what the root does not prove

A valid old proof can be stale. The path says that one record belonged to one committed state. It does not say that the root is current or approved by the network.

Binding the count also matters. With three leaves, the last leaf is paired with itself. Without the outer count, that shape could be confused with a four-leaf tree whose final leaf was duplicated.

This odd-leaf rule is specific to the lab. RFC 9162 uses another tree construction, so do not claim that both use the same data format.

## Implement and change one field

Implement `stateRoot`, then `verifyProof`.

```sh
node lab.mjs check 03
```

The checks cover four, three, one, and zero leaves. They also change positions, values, path lengths, counts, property order, and trusted roots.

For a changed case, let `c` send to itself. Its balance stays fixed, but its nonce advances. Predict whether the old full-record proof verifies under the new root. Explain why a tree that commits only balances would hide a replay-relevant state change.
