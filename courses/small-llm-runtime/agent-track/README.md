# Small Language-Model Runtime — 5-Rung Agent Track

Build the serving engine of a modern language-model runtime with your coding agent across five rungs: numerically stable causal attention, RoPE-offset KV caching, Grouped-Query Attention + signed INT4 weight unpacking, copy-on-write paged KV blocks, and continuous batching + exact speculative decoding.

Start with [`../AGENT-TRACK.md`](../AGENT-TRACK.md) for the full narrative walkthrough, or [`../README.md`](../README.md) for all three ways into the course.

## Quick start (Node.js 22+, zero dependencies)

```sh
node --test test/*.test.mjs
mkdir -p work
AGENT_TRACK_IMPL=work node --test test/rung-01.test.mjs
```

## Five rungs & planted agent traps

Every rung pairs an architect prompt (`prompts/`) with a subtle bug that unguided coding agents routinely write (`src/traps/`). The test suite (`test/`) runs against the reference solution, proves the planted trap is caught, and grades your own implementation when pointed at your work folder.

| Rung | What you build | Planted trap the test suite catches |
| --- | --- | --- |
| 1 · Causal scaled attention | Max-shifted softmax and `1/sqrt(d_k)` causal masking | Masking future positions with `0` instead of `-Infinity` before `exp`, leaking future probability mass |
| 2 · KV cache & RoPE offset | Incremental single-token decode matching full-prefix logits to `1e-9` | Rotating cached decode query/key at position `0` instead of the cached sequence offset |
| 3 · GQA & INT4 unpacking | Grouped-Query head sharing and two's-complement 4-bit weight dequantization | Skipping sign extension on 4-bit nibbles (`0..15` instead of `-8..7`) or mis-mapping KV head groups |
| 4 · Paged KV copy-on-write | Fixed-slot block table sharing system-prompt pages across forked beams | Mutating a shared reference-counted tail block in place during `append` and corrupting sibling beams |
| 5 · Speculative decoding | Continuous batching scheduler plus lossless draft-and-verify rejection sampling | Sampling directly from `p` instead of normalized `max(0, p - q)` on draft rejection, biasing output |

## Directory layout

| Path | Purpose |
| --- | --- |
| `prompts/rung-01.md … rung-05.md` | Goal, architect prompt, planted trap, and verify command per rung |
| `src/reference/` | Working reference modules (`core.mjs` shared math + rungs 01–05) |
| `src/traps/` | Runnable classic agent bugs (`rung-01-llm-bug.mjs` … `rung-05-llm-bug.mjs`) |
| `test/rung-01.test.mjs … rung-05.test.mjs` | Invariant and distribution tests via test/helpers.mjs |
