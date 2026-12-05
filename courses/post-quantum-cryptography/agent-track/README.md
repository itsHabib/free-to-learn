# Post-Quantum Cryptography (ML-KEM, ML-DSA & Hybrid TLS) — 5-Rung Agent Track

Build a toy post-quantum cryptography stack with your coding agent across five rungs: noisy LWE reconciliation, negacyclic NTT polynomial rings, Fujisaki-Okamoto CCA-secure KEM, rejection-sampled lattice signatures, and transcript-bound X25519 + ML-KEM hybrid key schedules.

Start with [`../AGENT-TRACK.md`](../AGENT-TRACK.md) for the full narrative walkthrough, or [`../README.md`](../README.md) for all three ways into the course.

## Quick start (Node.js 22+, zero dependencies)

```sh
node --test test/*.test.mjs
mkdir -p my-work
IMPL=my-work node --test test/rung-01.test.mjs
```

## Five rungs & planted agent traps

Every rung pairs an architect prompt (`prompts/`) with a subtle bug that unguided coding agents routinely write (`src/traps/`). The test suite (`test/`) runs against the reference solution, proves the planted trap is caught, and grades your own implementation when pointed at your work folder.

| Rung | What you build | Planted trap the test suite catches |
| --- | --- | --- |
| 1 · LWE & reconciliation | Mod-q noisy grid rounding and 1-bit reconciliation hints | Decoding bits with a naive `x > q/4` threshold instead of the centered `[q/4, 3q/4)` interval |
| 2 · Negacyclic ring & NTT | Polynomial multiplication modulo `X^n + 1` and `q = 3329` via Number Theoretic Transform | Wrapping `X^n` with `+1` (cyclic) instead of `-1` (negacyclic) and dropping twist factors |
| 3 · CCA-secure FO-KEM | Re-encryption check and implicit PRF rejection against bent-capsule probes | Returning `null` or throwing on ciphertext mismatch, handing attackers a secret-leaking error oracle |
| 4 · Rejection-sampled signatures | ML-DSA-style signing throwing back masked vectors near the infinity-norm edge | Skipping the `||z||_inf >= gamma1 - beta` rejection check so averaged signatures leak the secret key |
| 5 · Hybrid X25519 + ML-KEM | HKDF key schedule binding both shared secrets and the full handshake transcript | XORing the two secrets without binding public keys/ciphertexts, enabling downgrade or key-swap attacks |

## Directory layout

| Path | Purpose |
| --- | --- |
| `prompts/rung-01.md … rung-05.md` | Invariants, architect prompt, and review gate per rung |
| `src/reference/` | Reference LWE, negacyclic NTT ring, FO-KEM, lattice signature, and hybrid TLS schedule |
| `src/traps/` | Runnable planted bugs (quarter-clock rounding leak, cyclic +1 wraparound, explicit null error oracle, skipped norm rejection, unbound XOR combiner) |
| `test/rung-01.test.mjs … rung-05.test.mjs` | Deterministic property and attack-simulation suites via test/helpers.mjs |
