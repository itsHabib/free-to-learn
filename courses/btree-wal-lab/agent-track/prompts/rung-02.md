# Rung 2: B+Tree splits that copy at the leaves and push above them

## Goal

Build `rung-02-bplus-tree.mjs`: an in-memory B+Tree with inserts, lookups and a range scan.

A B+Tree keeps every key and value in its bottom *leaves*, which are linked left to right. The *internal* nodes above hold only signpost keys, called *separators*: child `i` holds keys at or above separator `i - 1` and below separator `i`. When a node gets too full it *splits* into two and hands one key up to its parent.

The two kinds of split hand up a key differently:

- A **leaf** split *copies* the first key of the new right leaf up. The key must stay in the leaf, because the leaf is where its value lives.
- An **internal** split *pushes* its middle key up. The key moves to the parent and stays in neither half, because a signpost is needed only once.

Exports: `createTree(maxKeys = 4) -> { maxKeys, root }`, `insert(tree, key, value)`, `search(tree, key) -> value | undefined`, `scan(tree) -> keys in leaf order`, `splitNode(node) -> { separator, right }`, `childIndex(node, key)`. Leaf nodes are `{ leaf: true, keys, values, next }`; internal nodes are `{ leaf: false, keys, children }`.

## Invariants to state to the agent before any code

1. Every internal node has exactly one more child than keys.
2. Every key in child `i` lies in `[keys[i-1], keys[i])` of its parent, all the way down.
3. Every node is reachable from exactly one parent, and every leaf sits at the same depth.
4. A separator in an internal node never appears again in an internal node beneath it.
5. Every inserted key is found by `search`, and `scan` lists all keys in order.

## Architect prompt

> Work in plain Node.js 22 ESM with no dependencies. Create `work/rung-02-bplus-tree.mjs`, an in-memory B+Tree.
>
> Before writing code, answer: when a full internal node with keys [10, 20, 30, 40, 50] splits, which key goes to the parent, and which keys and how many children does each half keep? Then answer the same for a full leaf. Then state invariants (1) to (5) back to me.
>
> Write two split functions, `splitLeaf` and `splitInternal`, and a `splitNode` that picks one by node type. Do not share one routine for both. Export the functions listed in the goal. Keep functions small with early returns.
>
> Then run `IMPL=work node --test test/rung-02.test.mjs` and show me the output.

## Trap

An unguided agent often writes one split routine for both node types, copied from the leaf case: the right half keeps `keys.slice(mid)` and `right.keys[0]` goes up. For an internal node that duplicates the separator in the right child, and the child just left of it ends up shared by both halves. Every lookup still succeeds, because searches never wander into the stale pointer. The planted version is `src/traps/rung-02-bplus-tree.mjs`.

## Review gate

- `rung 2 trap is caught` first shows the trap *passing* the lookup and leaf-split tests. That is why lookup tests alone are not enough.
- `internal split pushes the middle key up` fails with `separator ... was pushed up but is still in an internal child`.
- The structure walk checks bounds, child counts, single parents and duplicated separators over three seeded insert orders of 300 keys.
- Read your `splitInternal`. How many children does the right half receive, and does that equal its key count plus one?

## Done when

`IMPL=work node --test test/rung-02.test.mjs` passes every `rung 2 properties` test, and you can say why a leaf split copies while an internal split pushes.
