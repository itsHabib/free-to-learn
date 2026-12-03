# Post-Quantum Cryptography: Lattices, ML-KEM & Hybrid TLS Lab

Ten interactive lessons and a zero-dependency Node/browser hybrid cryptography project.

Run the local lab in a browser:

```sh
node serve.mjs 8772
```

Run the full unit-test suite (zero dependencies, Node 22+):

```sh
node --test tests/pqc.test.mjs
```

Run the end-to-end hybrid handshake demo:

```sh
node demo.mjs
```

Files:
- `pqc-engine.js`: SHA-256, HMAC-SHA256, HKDF-SHA256, RFC 7748 X25519, Shor cycle/DFT, mod-17 LWE solver, 2D lattice Babai rounding, `q=3329` negacyclic ring & NTT, Baby-ML-KEM with Fujisaki-Okamoto transform, ML-DSA rejection-sampled signatures, SLH-DSA WOTS+ & Merkle trees, TLS wire byte budget, and Hybrid Authenticated Channel.
- `course.js`, `lessons.js`, `index.html`, `style.css`: Interactive 10-lesson browser lab under strict `script-src 'self'; style-src 'self'` CSP.
- `tests/pqc.test.mjs`: 65 deterministic unit and invariant tests.

Model limits: Baby-ML-KEM uses `n = 8, k = 2, q = 3329` (real ML-KEM-768 uses `n = 256, k = 3, q = 3329`) and toy ML-DSA uses `n = 8, q = 3329` so every matrix and polynomial fits cleanly in interactive browser labs; never deploy toy parameters in production.
