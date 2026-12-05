# Agent track: build a toy post-quantum key exchange with your coding agent

Someone can record your encrypted traffic today and store it. When a large enough quantum computer exists, they can break the key exchange and read it. Post-quantum cryptography replaces that key exchange with one a quantum computer is not known to break.

This track is for someone who steers a coding agent, such as Claude Code, Codex or Cursor. You will build, with your agent, a small version of what is being deployed now:

- a post-quantum key exchange (a *KEM*, key encapsulation mechanism, in the style of ML-KEM);
- a post-quantum signature in the style of ML-DSA;
- a *hybrid* key schedule that combines X25519 with that KEM, the way TLS 1.3 now does.

**This is toy cryptography.** The parameters are small, some machinery is left out, and every piece is breakable. It teaches how the parts fit and where they go wrong. Never use it to protect anything.

## How the track works

The project is a ladder of five **rungs**, each one step deeper. Each rung has three parts:

- an **architect prompt** in `agent-track/prompts/`: the invariants to state *before* your agent writes code, then the prompt to paste;
- a **trap**: the subtle bug an unguided agent tends to write on that rung, kept as real code in `agent-track/src/traps/`;
- a **property suite** in `agent-track/test/` that must pass for correct code *and* must catch the trap.

An *invariant* is a statement that must hold for every input, such as "decapsulation always returns 32 bytes". Stating it first gives you and your agent the same target, and gives the tests something exact to check.

Everything is plain Node.js 22 or newer with `node:crypto`. There is nothing to install. Every random choice comes from a fixed seed, so every run gives the same numbers.

## The ladder

| Rung | You build | Trap the tests catch | How the tests catch it |
| --- | --- | --- | --- |
| 1 | A noisy grid (LWE) with centred binomial noise, and 1-bit encode/decode | Decoder reads "past q/4" as 1, so a 0 with small negative noise flips | A sweep of every in-tolerance noise value; an honest round trip flips about a quarter of all bits |
| 2 | The ring Z_q[X]/(X^128 + 1), q = 3329, with schoolbook and NTT multiply | Wraparound as X^n = +1 instead of -1, with an NTT that matches the same mistake | X^127 · X must equal -1; both multipliers are compared with a test-owned negacyclic oracle |
| 3 | A Fujisaki-Okamoto KEM with implicit rejection | `decaps` returns `null` on a bad ciphertext, and the compare exits early | Tampered ciphertexts must yield `H(z ‖ ct')`; output shapes must not leak; a counting proxy checks every byte is read |
| 4 | A Fiat-Shamir-with-aborts signature | The `‖z‖∞` rejection check is removed to make signing faster | A norm-bound check, and a real least-squares attacker that recovers the secret from 400 trap signatures but not from the reference |
| 5 | A hybrid X25519 + KEM key schedule with HKDF | Secrets combined by XOR, with no public values bound | Every public value must change the key; a swapped KEM key and ciphertext must change it; equal secrets must not cancel to zeros |

Each prompt defines its terms where they first matter. Rung 3 builds on your rung 1 file, and rung 5 on your rung 3 file.

## Run the reference suite

```sh
cd courses/post-quantum-cryptography/agent-track
node --test test/*.test.mjs
```

Every test passes, including the ones that prove each trap is caught. The whole suite takes about a second. One rung at a time:

```sh
node --test test/rung-01.test.mjs
```

Each test file has two groups. `rung N properties` runs the property suite against the module under test. `rung N trap is caught` always loads the planted trap and checks that the properties fail for it, so you know the tests have teeth.

## Point the tests at a different implementation

The `IMPL` variable chooses the module under test. It can name one file or a folder holding files with the reference names. Without it, the reference is tested.

```sh
# Your own code, in a folder named work/
IMPL=work node --test test/rung-01.test.mjs

# One file
IMPL=work/rung-01-lwe.mjs node --test test/rung-01.test.mjs

# The planted trap, to watch the property suite fail
IMPL=src/traps/rung-01-lwe.mjs node --test test/rung-01.test.mjs
```

Your files use the reference names: `rung-01-lwe.mjs`, `rung-02-ring.mjs`, `rung-03-fo-kem.mjs`, `rung-04-signature.mjs` and `rung-05-hybrid.mjs`.

## Build your own with an agent

1. Make a folder for your code inside `agent-track`, for example `work/`.
2. Open `prompts/rung-01.md`. Read the goal, the invariants and the trap yourself first.
3. Paste the architect prompt into your agent. Before you accept any code, make the agent answer the prompt's opening question in plain words. A vague answer predicts vague code.
4. Run `IMPL=work node --test test/rung-01.test.mjs`. The rung is done when every `rung 1 properties` test passes.
5. Do the review gate in the prompt yourself: read the line the trap would change and say why yours is right. Then move up a rung.

Do not open `src/reference/` until your rung passes; it is the answer key. The traps in `src/traps/` are fair to read at any time. Seeing the wrong version is part of the lesson.

## What the toy leaves out

- Rung 1 uses a plain LWE grid instead of Module-LWE's polynomial structure, and skips ciphertext compression.
- Rung 2 uses n = 128 with a complete NTT. ML-KEM uses n = 256 with a 7-layer incomplete NTT and pairwise base multiplication.
- Rung 4 uses one polynomial of degree 8 instead of matrices of degree-256 polynomials. It keeps both rejection checks and the verifier's recomputation of the challenge from `HighBits(a·z - c·t)`. It drops the `t0/t1` split and hints, so the whole `t` is public.
- Rung 5 passes the public values to HKDF as one SHA-256 digest, because Node limits HKDF `info` to 1024 bytes.
