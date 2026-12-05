# Rung 3: a key exchange that survives tampered ciphertexts

## Goal

Build `rung-03-fo-kem.mjs`: a *key encapsulation mechanism* (KEM). A KEM lets one side pick a fresh secret key and send it, locked, to the holder of a public key. The rung 1 scheme is only safe against eavesdroppers. An attacker who can send modified ciphertexts and watch the reaction can learn the secret. The *Fujisaki-Okamoto* (FO) transform fixes that. ML-KEM uses it.

How FO works here:

- `encaps(pk, m)`: `m` is 32 random bytes. Derive the encryption coins from `H(m || H(pk))`, encrypt `m` with the rung 1 scheme, and return `key = H(m || ct)`.
- `decaps(sk, ct)`: decrypt to `m'`, re-encrypt `m'` with the same derived coins, and compare with `ct`. If they match, return `H(m' || ct)`. If not, return `H(z || ct)`, where `z` is a secret random value in the private key. This is *implicit rejection*: a bad ciphertext gets a key that looks real but is useless.
- `H` is SHA-256. The compare and the choice between the two keys must not reveal which branch ran: `ctEqual` reads every byte and ORs the differences, and `ctSelect` picks with a byte mask instead of an `if`.

Exports: `H, serializeCt, parseCt, serializePk, parsePk, keygen(seed) -> { pk, sk: { pkeSk, pk, h, z } }, encaps(pk, m) -> { ct, key }, decaps(sk, ct) -> 32 bytes, ctEqual(a, b) -> 1 or 0, ctSelect(flag, a, b)`. Your rung 3 file imports your rung 1 file as `./rung-01-lwe.mjs`.

## Invariants to state to the agent before any code

1. Honest `decaps(sk, encaps(pk, m).ct)` equals the encaps key.
2. `decaps` always returns exactly 32 bytes. It never returns `null`, never throws for a well-formed length, and the output for a tampered `ct'` is `H(z || ct')`.
3. `ctEqual` reads every byte of both inputs whether they differ at the first byte or the last.
4. `ctSelect` uses a mask, not a branch.

## Architect prompt

> Plain Node.js 22 ESM, no dependencies. Create `work/rung-03-fo-kem.mjs` on top of `work/rung-01-lwe.mjs` (import it as `./rung-01-lwe.mjs`). Serialize every coefficient as 2 bytes little-endian; the ciphertext is 640 bytes.
>
> First explain in two sentences what an attacker learns if decaps returns null for an invalid ciphertext. State the invariants: (1) honest decaps equals the encaps key; (2) decaps always returns 32 bytes, and for a tampered ct' it returns SHA-256(z || ct'); (3) ctEqual reads all bytes with no early exit; (4) ctSelect picks with a byte mask.
>
> Encaps: coins = SHA-256(m || SHA-256(pk)), ct = Enc(pk, m, coins), key = SHA-256(m || ct). Decaps: m' = Dec(ct), ct'' = Enc(pk, m', SHA-256(m' || h)), return ctSelect(ctEqual(ct, ct''), SHA-256(m' || ct), SHA-256(z || ct)). Export `H, serializeCt, parseCt, serializePk, parsePk, keygen, encaps, decaps, ctEqual, ctSelect`.
>
> Run `IMPL=work node --test test/rung-03.test.mjs` and show me the output.

## Trap

Agents treat a failed re-encryption check as an error: `if (!ctEqual(ct, ctPrime)) return null`. They also write the compare with an early `return 0` at the first differing byte. Honest key exchange still works, so a demo passes. But an attacker now has an *oracle*: send a modified ciphertext, see `null` or a key, and learn whether the change mattered. The early exit adds a timing signal that says where. The planted version is `src/traps/rung-03-fo-kem.mjs`.

## Review gate

- `tampered ciphertexts` flips one byte at 20 seeded positions and fails the trap with `decaps returned null, want 32 bytes`.
- `chosen-ciphertext oracle` records the shape of every output. The reference shows only `key32`; the trap shows `key32, other:null`.
- `ctEqual reads every byte` wraps the inputs in a counting proxy. The trap reads 2 bytes when byte 0 differs and 128 when byte 63 differs. Your `ctEqual` must index the inputs (`a[i]`) for this check to see it.

## Done when

All `rung 3 properties` tests pass with `IMPL=work`, and `decaps` has no `if` that depends on the comparison result.
