# Rung 4 — On-demand pages: paged blocks and copy-on-write

**Matches:** Short part 2 (*empty shelves*), Short part 4 (*paged memory*) and Watch & Poke rungs 2 and 4 (*Wasted Shelf Space*, *On-Demand Pages*).

## Goal and stakes

Reserving one long strip of cache per chat, sized for the longest possible reply, wastes most of the memory before anyone types. *Paged* caching borrows small fixed-size *blocks* only as a reply grows. Each chat keeps a *block table*: its 1st, 2nd, 3rd block → which physical block holds it.

Fifty users who share one system prompt should share one copy of it. Each block keeps a *reference count*: how many chats point at it. A shared block that is only partly full must be copied before one chat writes into it (*copy-on-write*). Full blocks of a finished chat stay cached so the next identical prompt can reuse them, until memory runs short and the least recently used (*LRU*) unreferenced block is evicted.

You will build `rung-04-paged-blocks.mjs` exporting `BlockManager` and `OutOfBlocksError`.

## Architect prompt

> Build `work/rung-04-paged-blocks.mjs`. No model math; token ids stand in for each slot's key/value vectors.
> `new BlockManager({ numBlocks, blockSize })` with methods `createSequence(id, prompt)`, `fork(parentId, childId)`, `append(id, token)`, `read(id)`, `freeSequence(id)`, `physicalBlocks(id)`, `stats()` → `{ free, evictable, used, refSum, tableRefs }`, and fields `numBlocks`, `blocks[i].refCount`.
>
> Memory layout: a free list; per-block `{ tokens, refCount, hash }`; a map from prefix hash to full block; an evictable set with last-use ticks; per-sequence `{ blocks, length }`.
>
> Invariants before code:
> 1. Every block is exactly one of free, evictable (count 0 but cached) or used. `refSum === tableRefs` always.
> 2. After fork and different appends, each sequence reads exactly its own tokens and the parent is unchanged.
> 3. Never write into a block whose count is above 1: copy it first, then drop one reference to the original.
> 4. Eviction picks the least recently released evictable block and never a referenced one; with nothing evictable, throw `OutOfBlocksError`.
> 5. A new sequence whose prompt matches cached full blocks reuses them.
>
> Before coding, draw the block tables for a 6-token system prompt, block size 4, forked to two users who each append one token. Then code and run the rung-04 tests with `AGENT_TRACK_IMPL=work`.

## Subtle trap / review gate

After a fork, the system prompt's last block holds 2 of 4 slots. An unguided `append` writes slot 3 in place. Every user writes the same slot, so each user reads whoever wrote last. One sequence alone never shows it.

The fifty-user test fails with "shared block written in place". Code: `src/traps/rung-04-llm-bug.mjs`.

**Review question:** why is a *full* shared block safe to keep sharing without a copy?

## Verify

```sh
AGENT_TRACK_IMPL=work node --test test/rung-04.test.mjs
```
