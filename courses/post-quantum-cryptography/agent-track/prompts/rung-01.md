# Rung 1: a noisy grid, small noise and one bit per number

## Goal

Build `rung-01-lwe.mjs`: a toy public-key encryption scheme whose security rests on *learning with errors* (LWE). LWE means: given a public grid of numbers `A` and `B = A·S + E`, where `S` is a secret and `E` is small random noise, finding `S` is hard. ML-KEM, the new post-quantum key exchange standard, uses the structured form, Module-LWE; this rung uses the plain grid so every step is visible.

All arithmetic is modulo `q = 3329`. Noise comes from the *centred binomial distribution* (CBD) with `eta = 2`: add two random bits, subtract two more. The result is in `[-2, 2]`, has mean 0 and variance `eta / 2 = 1`.

To send a bit `b`, add `b · round(q/2) = b · 1665` to a noisy number. To read it back, ask which value it sits closer to: `0` (which is also `q`) or `q/2`.

Exports: `Q, ETA, N = 64, L = 256, mod, expand, sampleCBD(seed, count, eta), sampleUniform, encodeBit(b), decodeBit(v), keygen(seed), encrypt(pk, bits, coins), decrypt(sk, ct)`. All randomness comes from 32-byte seeds expanded with SHAKE256, so runs repeat exactly.

## Invariants to state to the agent before any code

1. Every CBD sample lies in `[-eta, eta]`; over many samples the mean is near 0 and the variance near `eta / 2`.
2. Decryption subtracts `S·u` from `v`, leaving `encodeBit(b) + small noise`.
3. `decodeBit(v)` returns 1 exactly when `v mod q` is closer to `q/2` than to `0` or `q`: the open window `q/4 < v < 3q/4`. The window is symmetric. Noise of `-5` on a 0 gives `q - 5`, which must decode as 0.
4. Any noise with `|e| <= 831` decodes correctly for both bits.

## Architect prompt

> Work in plain Node.js 22 ESM with no dependencies. Create `work/rung-01-lwe.mjs`. Use `node:crypto` SHAKE256 to expand 32-byte seeds into all randomness. Parameters: `q = 3329`, `eta = 2`, `N = 64` grid rows and secret length, `L = 256` message bits.
>
> Before writing code, tell me in two sentences where the value `q - 5` should decode and why. Then state these invariants back to me: (1) CBD samples are in [-eta, eta] with mean ~0 and variance ~eta/2; (2) `decodeBit` returns 1 exactly when `v mod q` is closer to q/2 than to 0 or q, a symmetric window q/4 < v < 3q/4; (3) any noise |e| <= 831 decodes correctly for both bits.
>
> Export `Q, ETA, N, L, mod, expand, sampleCBD(seed, count, eta), sampleUniform(seed, count), encodeBit, decodeBit, keygen(seed) -> { pk: { seedA, B }, sk: { S } }, encrypt(pk, bits, coins) -> { u, v }, decrypt(sk, ct) -> Uint8Array of bits`. B = A·S + E with A expanded from seedA by rejection sampling 12-bit values below q. Keep functions small with early returns.
>
> Then run `IMPL=work node --test test/rung-01.test.mjs` and show me the output.

## Trap

An unguided agent often writes the decoder as "1 when the value is past q/4": `return 4 * x > Q ? 1 : 0`. It forgets that `q` is the same as `0`, so a 0 with noise `-5` arrives as `3324` and decodes as 1. The window is one-sided. The planted version is `src/traps/rung-01-lwe.mjs`.

## Review gate

- `noise sweep` walks every noise value from -831 to 831 for both bits. The trap fails at once: `bit 0 with in-tolerance noise -831 decoded as 1`.
- The honest round trip flips about a quarter of all bits under the trap.
- `noise beyond q/4 flips the bit` stops the opposite mistake, a window so wide it accepts everything.
- Read `decodeBit` yourself. Where does it handle values just below `q`?

## Done when

`IMPL=work node --test test/rung-01.test.mjs` passes every `rung 1 properties` test, and you can explain why the decode window has two edges, not one.
