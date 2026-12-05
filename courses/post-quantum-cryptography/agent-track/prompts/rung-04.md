# Rung 4: a lattice signature that must throw away most of its tries

## Goal

Build `rung-04-signature.mjs`: a toy signature in the style of ML-DSA, the new post-quantum signature standard. The method is *Fiat-Shamir with aborts*:

1. Pick a random masking polynomial `y` with coefficients in `[-(gamma1 - 1), gamma1 - 1]`.
2. Commit to `w = a·y` and hash its high bits with the message to get a *challenge* `c`: a sparse polynomial with exactly `tau` coefficients equal to +1 or -1.
3. Answer `z = y + c·s1`, where `s1` is the short secret.
4. **Abort** and start again if `||z||inf >= gamma1 - beta`, where `||z||inf` is the largest absolute coefficient and `beta = tau · eta` bounds `c·s1`. Also abort if the low bits of `w - c·s2` are too close to a rounding edge.

Step 4 is what keeps `s1` secret. Without it, `z` is `y` shifted by `c·s1`, and the shift shows at the edges of the range.

Toy parameters: ring `Z_q[X]/(X^8 + 1)`, `q = 3329`, `eta = 1`, `tau = 4`, `beta = 4`, `gamma1 = 12`, `gamma2 = 128`. Public key `(a, t = a·s1 + s2)`. The verifier checks the norm bound and recomputes `c` from `HighBits(a·z - c·t)` and the message. Simplifications, stated honestly: a single polynomial instead of matrices, no `t0/t1` split and no hints (the whole `t` is public), and sizes so small that lattice reduction breaks the key at once. The teaching target is the rejection leak, not security.

Exports: `Q, N, ETA, TAU, BETA, GAMMA1, GAMMA2, mod, ringMul, sampleInBall, decompose, infNorm, keygen(seed), sign(sk, msg, rnd), verify(pk, msg, sig)`. A signature is `{ z, c }`.

## Invariants to state to the agent before any code

1. Every signature `sign` returns has `||z||inf < gamma1 - beta`.
2. `verify` rejects any `z` at or above that bound, and any changed message or challenge.
3. The distribution of `z` must not depend on `s1`. That is the reason for invariant 1.
4. 400 signatures must not let anyone recover `s1`.

## Architect prompt

> Plain Node.js 22 ESM, no dependencies. Create `work/rung-04-signature.mjs`: a toy Fiat-Shamir-with-aborts signature over Z_q[X]/(X^8 + 1), q = 3329, eta = 1, tau = 4, beta = tau·eta = 4, gamma1 = 12, gamma2 = 128. Use SHAKE256 for all sampling.
>
> First explain in three sentences why z = y + c·s1 leaks s1 if we never reject. State the invariants: (1) every returned signature has ||z||inf < gamma1 - beta; (2) verify enforces that bound and recomputes c from HighBits(a·z - c·t) and the message; (3) the second rejection check keeps ||LowBits(w - c·s2)||inf < gamma2 - beta.
>
> keygen: a uniform, s1 and s2 uniform in [-1, 1], t = a·s1 + s2. sign: loop kappa = 0, 1, ...; y in [-(gamma1-1), gamma1-1] from SHAKE256(rnd || msg || kappa); w = a·y; c = SampleInBall(SHA-256(HighBits(w) || msg)); z = y + c·s1; reject on either check. Use the ML-DSA Decompose with 2·gamma2 = 256. Export `Q, N, ETA, TAU, BETA, GAMMA1, GAMMA2, mod, ringMul, sampleInBall, decompose, infNorm, keygen, sign, verify`.
>
> Run `IMPL=work node --test test/rung-04.test.mjs` and show me the output.

## Trap

Signing with rejection takes about 40 tries here, so an agent asked to "make signing faster" deletes the `||z||inf` check, and deletes it from `verify` too when its own signatures start failing. Sign and verify still agree. Every signature now leaks. The planted version is `src/traps/rung-04-signature.mjs`.

## Review gate

- `every z satisfies ||z||inf < gamma1 - beta` fails for the trap.
- The test file contains a real attacker. It sees only the public key, the messages and the signatures `(z, c)`. It writes `z = y + C·s1`, where `C` is the matrix of multiplication by `c`, and solves the least-squares equations over 400 signatures. Against the trap it recovers `s1` exactly, on six different keys. Against the reference, where `z` no longer depends on `s1`, its estimate is noise around zero: the test requires it to miss the exact key and to recover fewer than 60% of the nonzero coefficients (random guessing gets about a third). Read `recoverS1` in `test/rung-04.test.mjs` to see that it never touches the secret.

## Done when

All `rung 4 properties` tests pass with `IMPL=work`, including the attack staying near chance, and you can explain why throwing away most tries is the price of a safe `z`.
