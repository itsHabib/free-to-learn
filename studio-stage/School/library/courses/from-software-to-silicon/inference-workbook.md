# Advanced foundation workbook: modules 15 to 16

These are conceptual tasks for a programmer learning hardware design. Start with the transfer task if the earlier practice is already comfortable. Use the guided and debug tasks for a specific gap. Keep first answers and assistance separate. No task requires a tool installation or board.

```text
x:       [-3, 2, 1, -2]
weights: [[1, 2, -1, 1], [-1, 1, 2, 0]]
```

## a15-numeric: Keep products, widths and real values consistent

Module m15; objective FSC-44; practice; version 1.

List each row’s four products, integer score and selected index. Ties select index 0. Inputs and weights may each use the entire signed four-bit range `-8..7`; there is no bias. Derive the possible range of a four-product sum and the minimum signed accumulator width. With input scale `0.25` and weight scale `0.5`, both with zero offsets, give the real scores. In a separate case, raw output scores are `[12, 8]` with respective positive scales `[0.0625, 0.125]`. Does the larger raw integer identify the larger real score?

Your first answer:

Revision and help used:

## a15-transfer: Choose a score schedule at the complete request boundary

Module m15; objective FSC-45; transfer; version 1.

| Design | Compute cycles/vector | Cycle duration (ns) |
| --- | --- | --- |
| 1-MAC | `8` | `10` |
| 2-MAC | `4` | `12` |
| 8-multiplier tree | `3` | `20` |
| Host baseline | `80 ns/vector` total | `-` |

A batch contains 16 four-element vectors and two weight rows. Load eight padded weight words once for the batch; each vector then loads four words and returns two score words. All word transfers take `2 ns` each. These are stipulated hypothetical durations, with enough operand service for each listed schedule. No transfers, vectors or compute stages overlap. Count numeric payload only; tag, selected-index and framing costs are stipulated zero in this toy budget and need separate measurement in an implementation. Calculate each complete batch cost and average per vector, choose the fastest complete path, and explain why lane count alone does not choose it. State what changes if only one fresh operand pair can be supplied per compute cycle with no reuse. Specify model-version/tag handling and two correctness tests, including a tie, before accepting a faster implementation.

Your first answer:

Revision and help used:

## a16-cache: Budget KV heads, batch and precision separately

Module m16; objective FSC-47; practice; version 1.

```text
layers: 4, tokens: 128, KV heads: 2 (8 query heads), head_dim: 16, batch: 3
element: 2 bytes | raw weights: 262,144 at 4 bits | activations: 32 KiB | budget: 320 KiB
```

Calculate cache payload bytes and KiB, using `1 KiB = 1,024 bytes`. Does the combined payload of KV cache, weights and activations fit the `320 KiB` budget? Then recompute the combined total for a proposed one-byte cache format with all other dimensions unchanged. State what these capacity calculations cannot establish about that precision change.

Your first answer:

Revision and help used:

## a16-transfer: Separate a bandwidth ceiling from a feasible decoder path

Module m16; objective FSC-48; transfer; version 1.

| Component | Budget / Assumption |
| --- | --- |
| Weights | `6,000,000` four-bit weights (cross `150,000,000 B/s` link per token) |
| Device SRAM | `2,000,000` bytes (`128 KiB` reserved for cache/activations) |
| Compute + cache/ctrl | `4 ms` compute + `3 ms` cache/ctrl per token (no overlap) |
| Target vs host | Target `>= 40 tokens/s`; host baseline `24 ms/token` |

Propose a weight-tiling plan that fits available payload storage. Assume exactly the full raw weight payload crosses the sustained link for every token, with no reuse or compression. Calculate raw weight bytes, the weight-traffic-only token-rate ceiling, and the complete stated per-token latency/rate. Does it meet the target of at least 40 tokens/s or beat the host baseline of 24 ms/token? Explain what a faster isolated projection experiment would and would not establish about this complete design.

Your first answer:

Revision and help used:
