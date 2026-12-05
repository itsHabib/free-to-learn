# Rung 2: the negacyclic ring and the NTT

## Goal

Build `rung-02-ring.mjs`: multiplication of polynomials in `Z_q[X]/(X^n + 1)` with `q = 3329` and `n = 128`. A *polynomial ring* here means lists of 128 numbers mod q, multiplied like polynomials. The rule `X^n + 1 = 0` means `X^n = -1`: a term that would land at degree `n + k` comes back at degree `k` with its sign flipped. This wraparound is called *negacyclic*. ML-KEM and ML-DSA both multiply in rings like this.

The *number theoretic transform* (NTT) is a fast Fourier transform done mod q. It turns a multiplication that costs `n^2` steps into `n log n` steps plus a pointwise product.

Parameter choice: `q - 1 = 3328 = 2^8 · 13`, so a primitive 256th root of unity exists mod q: `psi = 17`, with `psi^128 = -1`. With `n = 128` that allows a complete negacyclic NTT: multiply coefficient `j` by `psi^j` (the *twist*), run an ordinary cyclic NTT with `omega = psi^2`, and undo the twist after the inverse. Real ML-KEM uses `n = 256` with a 7-layer incomplete NTT; this toy keeps the complete form.

Exports: `Q, N, PSI, mod, powMod, add, sub, polyMulSchoolbook(a, b), ntt(a), invNtt(a), pointwise(a, b), polyMulNtt(a, b)`.

## Invariants to state to the agent before any code

1. `X^(n-1) · X = X^n = -1`: the product has `q - 1` at degree 0 and zeros elsewhere.
2. `invNtt(ntt(a)) = a` for every `a`.
3. `polyMulNtt(a, b)` equals the negacyclic schoolbook product for every `a, b`.
4. A self-consistent NTT is not enough: it must agree with negacyclic schoolbook, not with itself.

## Architect prompt

> Plain Node.js 22 ESM, no dependencies. Create `work/rung-02-ring.mjs` for the ring Z_q[X]/(X^n + 1), q = 3329, n = 128, psi = 17 (a primitive 256th root of unity, psi^128 = -1 mod q).
>
> First tell me what `X^127 · X` equals in this ring and why. State the invariants: (1) X^(n-1)·X = -1, coefficient q-1 at degree 0; (2) invNtt(ntt(a)) = a; (3) polyMulNtt equals negacyclic schoolbook for random inputs.
>
> Export `Q, N, PSI, mod, powMod, add, sub, polyMulSchoolbook, ntt, invNtt, pointwise, polyMulNtt`. Schoolbook: a term at degree i + j >= n is subtracted at i + j - n. NTT: twist by psi^j, iterative radix-2 cyclic NTT with omega = psi^2, and in invNtt multiply by n^-1 and psi^-j. At most two levels of nested loops per function.
>
> Run `IMPL=work node --test test/rung-02.test.mjs` and show me the output.

## Trap

Agents often write the wraparound as `out[k - N] += term`, the cyclic ring `X^n = +1`. Then they drop the `psi` twist, because a plain cyclic NTT "matches the schoolbook". It does match: both are wrong in the same way. A test that compares the NTT only with the agent's own schoolbook passes. The planted version is `src/traps/rung-02-ring.mjs`.

## Review gate

- `X^(n-1) * X == -1` fails for the trap with `coefficient 0 is 1, want 3328`.
- The test file keeps its own negacyclic oracle. Both trap multipliers disagree with it.
- The trap section also shows the trap passing its own round trip and self-comparison. That is the lesson: a check must come from outside the code it checks.

## Done when

All `rung 2 properties` tests pass with `IMPL=work`, and you can point to the line where the sign flips.
