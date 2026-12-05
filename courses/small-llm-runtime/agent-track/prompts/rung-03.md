# Rung 3 — Smaller notes: shared heads and 4-bit packing

**Matches:** Short part 3 (*four-bit packing*) and Watch & Poke rung 3 (*4-Bit Packing*). Short part 2 shows why the cache's size matters.

## Goal and stakes

The cache from rung 2 stores 8-byte numbers for every head of every token. Two production tricks shrink it.

*Grouped-query attention (GQA)*: several query heads share one key/value head. With 4 query heads and 2 key/value heads, the cache stores half as much.

*Signed 4-bit (INT4) quantization*: split values into groups. Each group keeps one shared *scale*, the size of one step (largest magnitude ÷ 7). Each value becomes a whole number from −8 to 7, and two of those fit in one byte. A 4-bit pattern from 8 to 15 means −8 to −1 (*two's complement*).

You will build `rung-03-gqa-int4.mjs`: `kvHeadFor`, `attendGqa`, `kvCacheBytes`, `quantizeGroup`, `dequantizeGroup`, `packNibbles`, `unpackNibbles`, `quantizeInt4`, `dequantizeInt4`, `int4Bytes`.

## Architect prompt

> Build rung 3 in `work/rung-03-gqa-int4.mjs`, importing `attend` from `./core.mjs` (it takes an optional `kvHeadFor` argument).
> - `kvHeadFor(h, nHeads, nKvHeads)` = `floor(h / (nHeads / nKvHeads))`.
> - `attendGqa(model, q, keys, values)` = `attend` with that mapping.
> - `quantizeGroup(values)` → `{ codes, scale }`. `scale = maxAbs / 7`; codes are rounded and clamped to −8..7. An all-zero group returns zero codes and scale 0.
> - `dequantizeGroup(codes, scale)`; `packNibbles(codes)`: even index in the low 4 bits, odd index in the high 4 bits; `unpackNibbles(bytes, length)` must sign-extend.
> - `quantizeInt4(values, groupSize)` → `{ packed, scales, length, groupSize }` and `dequantizeInt4(qt)`.
> - `int4Bytes(n, groupSize, bytesPerScale = 2)`.
>
> Invariants before code:
> 1. GQA output equals ordinary attention over KV heads duplicated to match the query heads.
> 2. Round trip error per value is at most half its group's step.
> 3. −1 comes back near −1. Pack then unpack returns every code from −8 to 7 unchanged.
> 4. An all-zero group never produces NaN anywhere.
>
> Before coding, write out the 4-bit pattern for −7 and what an unsigned reader would think it is. Then code and run the rung-03 tests with `AGENT_TRACK_IMPL=work`.

## Subtle trap / review gate

Two bugs travel together. First, `unpackNibbles` returns 0..15 and skips the sign step, so −7 (pattern 1001) comes back as +9. The loudest negative weights become the loudest positive ones. Second, `quantizeGroup` divides by a zero scale on an all-zero group and makes NaN codes. Bitwise packing turns NaN into 0 by accident, which hides it in the packed path. Any float path sees it.

Tests catch both: the round trip and negative-sign checks fail with "sign lost", and the zero-group check fails with "divided by a zero scale". Code: `src/traps/rung-03-llm-bug.mjs`.

**Review question:** why can a padding block or a freshly zeroed cache slot be all zeros in real serving?

## Verify

```sh
AGENT_TRACK_IMPL=work node --test test/rung-03.test.mjs
```
