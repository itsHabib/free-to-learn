# Rung 5: a hybrid key schedule that binds what was sent

## Goal

Build `rung-05-hybrid.mjs`: a *hybrid* key exchange shaped like the one TLS 1.3 now uses. It runs a classical exchange (X25519, an elliptic-curve Diffie-Hellman) and a post-quantum KEM (your rung 3 KEM) side by side. The session key stays safe if either one holds. X25519 still protects you if the new KEM turns out to be flawed; the KEM protects you against a future quantum computer.

The two secrets are combined with *HKDF*, a key derivation function: `HKDF(salt, ikm, info)` mixes the input key material `ikm` and binds the context `info` into the output.

- `ikm = ss_x25519 || ss_kem`: both secrets, concatenated.
- `info = label || SHA-256(pk_x_client, pk_x_server, pk_kem, ct_kem, transcript)` with each part length-prefixed. Node limits HKDF `info` to 1024 bytes and the KEM public key is far larger, so the public values enter as one digest.

Exports: `LABEL, x25519FromSeed(seed), x25519Shared(privateKey, peerPublicRaw), combine({ ssX, ssKem, pkXClient, pkXServer, pkKem, ctKem, transcript }), clientStart(seed, transcript), serverRespond(hello, seed, transcript), clientFinish(state, reply)`. Use `node:crypto` (`createPrivateKey`, `diffieHellman`, `hkdfSync`). Your file imports your rung 3 file as `./rung-03-fo-kem.mjs`.

## Invariants to state to the agent before any code

1. Client and server derive the same 32-byte key.
2. Changing either shared secret changes the key.
3. Changing any public value (either X25519 public key, the KEM public key, the KEM ciphertext or the transcript) changes the key.
4. No pair of inputs collapses to a value an outsider can compute. In particular, `ss_kem = ss_x25519` must not cancel out.

## Architect prompt

> Plain Node.js 22 ESM, no dependencies. Create `work/rung-05-hybrid.mjs`: a hybrid X25519 + toy ML-KEM key schedule. Import the KEM from `./rung-03-fo-kem.mjs`. Build deterministic X25519 keys from a 32-byte seed with the PKCS#8 DER prefix `302e020100300506032b656e04220420`.
>
> First tell me what goes wrong if the combiner is `ss_x25519 XOR ss_kem` and an attacker can make the two equal. State the invariants: (1) both sides derive the same 32-byte key; (2) both secrets affect the key; (3) every public value (pk_x client and server, pk_kem, ct_kem, transcript) affects the key; (4) equal secrets do not cancel.
>
> combine: ikm = ssX || ssKem; info = LABEL || SHA-256 over the length-prefixed public values; key = hkdfSync('sha256', ikm, salt, info, 32). Export `LABEL, x25519FromSeed, x25519Shared, combine, clientStart, serverRespond, clientFinish`.
>
> Run `IMPL=work node --test test/rung-05.test.mjs` and show me the output.

## Trap

Agents "mix" the two secrets with XOR and pass only a label as `info`. Honest handshakes agree and both secrets matter, so a demo passes. But nothing ties the key to what was on the wire. An attacker can swap the KEM public key and ciphertext and the key does not change. And if the attacker can make `ss_kem` equal `ss_x25519`, XOR gives all zeros: every such session gets the same key, which anyone can compute. The planted version is `src/traps/rung-05-hybrid.mjs`.

## Review gate

- `binding` changes each public value in turn; the trap fails at once with `changing pkXClient did not change the key`.
- `KEM substitution` swaps the KEM public key and ciphertext; the trap's key is unchanged.
- `collapse` gives two different sessions equal secrets; the trap gives both the same key, equal to the HKDF of 32 zero bytes.
- Read `combine` yourself: can you list every value that reached HKDF?

## Done when

All `rung 5 properties` tests pass with `IMPL=work`, and you can explain why concatenation plus binding is the safe default.
