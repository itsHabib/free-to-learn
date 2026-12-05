# Reed-Solomon Erasure-Coding Store — 5-Rung Agent Track

Build a fault-tolerant erasure-coded block store with your coding agent across five rungs: framed XOR stripes, GF(256) byte arithmetic, Cauchy/Vandermonde parity matrices, matrix-inversion shard reconstruction, and CRC-verified bit-rot scrubbing.

Start with [`../AGENT-TRACK.md`](../AGENT-TRACK.md) for the full narrative walkthrough, or [`../README.md`](../README.md) for all three ways into the course.

## Quick start (Node.js 22+, zero dependencies)

```sh
node --test test/*.test.mjs
mkdir -p src/mine
EC_CANDIDATE=src/mine node --test test/rung-01.test.mjs
```

## Five rungs & planted agent traps

Every rung pairs an architect prompt (`prompts/`) with a subtle bug that unguided coding agents routinely write (`src/traps/`). The test suite (`test/`) runs against the reference solution, proves the planted trap is caught, and grades your own implementation when pointed at your work folder.

| Rung | What you build | Planted trap the test suite catches |
| --- | --- | --- |
| 1 · Framed XOR stripe | Fixed-size data shards + single parity shard preserving exact file byte length | Trimming trailing zero bytes on decode instead of framing original byte length |
| 2 · GF(256) byte math | Carry-free Galois Field addition, log/exp multiplication, and inverses | Wrapping log exponents mod 256 instead of mod 255, corrupting products that cross 255 |
| 3 · Cauchy parity rows | Encoding matrix where every k-row subset is invertible | Building parity rows that become linearly dependent for specific two-drive losses |
| 4 · Any-k reconstruction | Gauss-Jordan inversion rebuilding missing data from any k surviving shards | Skipping row pivot swaps when a diagonal entry hits zero during elimination |
| 5 · Silent bit-rot scrub | Per-shard CRC32 sealing and corrupt-shard quarantine before decode | Decoding from the first k shards without verifying checksums, folding silent corruption into output |

## Directory layout

| Path | Purpose |
| --- | --- |
| `prompts/rung-01.md … rung-05.md` | Prediction prompt, architect specification, and review gate per rung |
| `src/reference/rung-01.mjs … rung-05.mjs` | Working reference encoder, field math, matrix, decoder, and scrubber |
| `src/traps/rung-01.mjs … rung-05.mjs` | Planted agent bugs (trimmed trailing zeros, mod-256 exponent wrap, singular parity row, missing pivot swap, unverified survivor shard) |
| `test/rung-01.test.mjs … rung-05.test.mjs` | Contract suites run via test/contracts.mjs |
| `lab.mjs` | CLI runner for inspecting individual rungs (`node lab.mjs 01`) |
