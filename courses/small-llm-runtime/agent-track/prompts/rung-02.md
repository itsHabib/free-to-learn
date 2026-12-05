# Rung 2 — Saved bookmarks: the KV cache and rotary positions

**Matches:** Short part 1 (*saving a bookmark note for each finished word*) and Watch & Poke rung 1 (*Saved Bookmarks*). Short part 2 shows what this cache costs in memory.

## Goal and stakes

Rung 1 re-reads the whole chat for every new token. On a long chat, that work grows with every token. The fix is to save each finished token's *key* and *value* (the two vectors attention reads) once, in a *KV cache*. A new token then computes only its own query, key and value and reads the saved rest.

Positions come from *rotary position embedding (RoPE)*: each pair of numbers in a head is rotated by an angle that grows with the token's position. The score between two tokens then depends only on how far apart they are. The saved keys are stored already rotated.

You will build `rung-02-kv-cache.mjs`: `rope`, `forwardFull`, `createCache`, `prefill`, `decodeStep`, `kvCacheBytes` and `generate`.

## Architect prompt

> Build rung 2 in `work/rung-02-kv-cache.mjs`. Plain Node.js, import helpers from `./core.mjs` (copy of the given core). Exports:
> - `rope(vec, pos, headDim)`: inside each head, rotate pairs (2i, 2i+1) by angle `pos * 10000^(-i/headDim)` for even i. Return a new array.
> - `forwardFull(model, tokens)`: recompute every row, rotating each query and key at its absolute position. This is ground truth.
> - `createCache()` → `{ len, keys, values }`.
> - `prefill(model, cache, tokens)`: token i sits at position `cache.len + i`. Save rotated keys and raw values. Return hidden rows.
> - `decodeStep(model, cache, token)`: one new token at position `cache.len`. Rotate its query and key, append, attend over the whole cache, return its hidden row.
> - `kvCacheBytes(model, len, bytesPerNumber = 8)` and greedy `generate(model, prompt, steps)` using the cache.
>
> Invariants before code:
> 1. After prefill, each `decodeStep` row equals the last row of `forwardFull` on all tokens so far, within 1e-10.
> 2. `rope(v, 0)` is `v`; rotation keeps vector length; a query–key score is unchanged when both positions shift by the same amount.
> 3. `cache.len` grows by exactly one per decoded token.
>
> Tell me, for the 6th token of a chat (index 5), which position number its query and key are rotated by. Then code, then run the rung-02 tests with `AGENT_TRACK_IMPL=work`.

## Subtle trap / review gate

A single decode step holds one token, so it *looks* like the start of a sequence. Agents often write `rope(q, 0)` and `rope(k, 0)` there. Prefill is still right, and the rope function itself still passes its own tests. The first decoded token after the prompt then has no idea where it is.

The test compares every cached step with full recompute and reports the first step that drifts, with its position. The trap fails at step 0, position 5. Code: `src/traps/rung-02-llm-bug.mjs`.

**Review question:** why does the trap's prefill still match recompute while its first decode step does not?

## Verify

```sh
AGENT_TRACK_IMPL=work node --test test/rung-02.test.mjs
```
