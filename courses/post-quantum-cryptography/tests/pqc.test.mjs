// node --test tests/pqc.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as PQC from '../pqc-engine.js';
import { lessons } from '../lessons.js';

const here = new URL('../', import.meta.url);
const read = (f) => readFileSync(new URL(f, here), 'utf8');

// --- 1..8: Cryptographic Hash, HMAC, HKDF & X25519 Primitives ---
test('01. SHA-256 matches NIST FIPS 180-4 empty string vector', () => {
  assert.equal(PQC.toHex(PQC.sha256('')), 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
});

test('02. SHA-256 matches NIST FIPS 180-4 "abc" vector', () => {
  assert.equal(PQC.toHex(PQC.sha256('abc')), 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
});

test('03. SHA-256 matches 56-byte multi-block vector', () => {
  const msg = 'abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq';
  assert.equal(PQC.toHex(PQC.sha256(msg)), '248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1');
});

test('04. HMAC-SHA256 matches RFC 4231 test vector 2 ("Jefe")', () => {
  const mac = PQC.hmacSha256('Jefe', 'what do ya want for nothing?');
  assert.equal(PQC.toHex(mac), '5bdcc146bf60754e6a042426089575c75a003f089d2739839dec58b964ec3843');
});

test('05. HKDF-SHA256 matches RFC 5869 test case 1', () => {
  const ikm = PQC.fromHex('0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b');
  const salt = PQC.fromHex('000102030405060708090a0b0c');
  const info = PQC.fromHex('f0f1f2f3f4f5f6f7f8f9');
  const okm = PQC.hkdfSha256(salt, ikm, info, 42);
  assert.equal(PQC.toHex(okm), '3cb25f25faacd57a90434f64d0362f2a2d2d0a90cf1a5a4c5db02d56ecc4c5bf34007208d5b887185865');
});

test('06. X25519 matches RFC 7748 Section 6.1 Alice/Bob public keys and shared secret', () => {
  const aSk = PQC.fromHex('77076d0a7318a57d3c16c17251b26645df4c2f87ebc0992ab177fba51db92c2a');
  const bSk = PQC.fromHex('5dab087e624a8a4b79e17f8b83800ee66f3bb1292618b6fd1c2f8b27ff88e0eb');
  assert.equal(PQC.toHex(PQC.x25519(aSk, PQC.X25519_BASEPOINT)), '8520f0098930a754748b7ddcb43ef75a0dbf3a0d26381af4eba4a98eaa9b4e6a');
  assert.equal(PQC.toHex(PQC.x25519(bSk, PQC.X25519_BASEPOINT)), 'de9edb7d7b7dc1b4d35b61c2ece435373f8343c85b78674dadfc7e146f882b4f');
  const ss1 = PQC.x25519(aSk, PQC.x25519(bSk, PQC.X25519_BASEPOINT));
  const ss2 = PQC.x25519(bSk, PQC.x25519(aSk, PQC.X25519_BASEPOINT));
  assert.equal(PQC.toHex(ss1), '4a5d9d5ba4ce2de1728e3bf480350f25e07e21c947d19e3376f09b3c1e161742');
  assert.ok(PQC.ctEqual(ss1, ss2));
});

test('07. x25519Keypair produces distinct keys for distinct seeds', () => {
  const a = PQC.x25519Keypair('seed-a');
  const b = PQC.x25519Keypair('seed-b');
  assert.equal(a.pk.length, 32);
  assert.ok(!PQC.ctEqual(a.pk, b.pk));
});

test('08. ctEqual rejects length mismatches and single-bit flips', () => {
  const a = new Uint8Array([1, 2, 3, 4]);
  const b = new Uint8Array([1, 2, 3, 5]);
  assert.equal(PQC.ctEqual(a, b), false);
  assert.equal(PQC.ctEqual(a, new Uint8Array([1, 2, 3])), false);
  assert.equal(PQC.ctEqual(a, new Uint8Array([1, 2, 3, 4])), true);
});

// --- 9..14: Lesson 1 — Quantum Cycles & Shor QFT vs AES ---
test('09. 2^x mod 15 has exact period r = 4', () => {
  const res = PQC.analyzeCycleVsAes({ a: 2, N: 15, length: 32, mode: 'rsa' });
  assert.equal(res.period, 4);
  assert.equal(res.isCoprime, true);
  assert.deepEqual(res.seq.slice(0, 8), [1, 2, 4, 8, 1, 2, 4, 8]);
});

test('10. Transfer: 2^x mod 21 has exact period r = 6', () => {
  const res = PQC.analyzeCycleVsAes({ a: 2, N: 21, length: 32, mode: 'rsa' });
  assert.equal(res.period, 6);
  assert.deepEqual(res.seq.slice(0, 7), [1, 2, 4, 8, 16, 11, 1]);
});

test('11. 3^x mod 35 has exact period r = 12', () => {
  const res = PQC.analyzeCycleVsAes({ a: 3, N: 35, length: 32, mode: 'rsa' });
  assert.equal(res.period, 12);
});

test('12. Non-coprime base a=3, N=15 has no unit period', () => {
  const res = PQC.analyzeCycleVsAes({ a: 3, N: 15, length: 16, mode: 'rsa' });
  assert.equal(res.isCoprime, false);
  assert.equal(res.period, null);
});

test('13. AES-256 output mode has no period and flat QFT spectrum', () => {
  const rsa = PQC.analyzeCycleVsAes({ a: 2, N: 15, length: 32, mode: 'rsa' });
  const aes = PQC.analyzeCycleVsAes({ a: 2, N: 15, length: 32, mode: 'aes' });
  assert.equal(aes.period, null);
  assert.ok(rsa.peakRatio > aes.peakRatio * 2);
});

test('14. modPow handles zero exponent and large powers accurately', () => {
  assert.equal(PQC.modPow(7, 0, 15), 1);
  assert.equal(PQC.modPow(17, 128, 3329), 3328);
});

// --- 15..20: Lesson 2 — Mod-17 LWE & Gaussian Elimination Trap ---
test('15. Zero-noise LWE recovers secret s = [4, 7, 2, 11] exactly', () => {
  const res = PQC.solveLwe({ e: [0, 0, 0, 0] });
  assert.equal(res.exact, true);
  assert.equal(res.maxErr, 0);
  assert.deepEqual(res.recovered, [4, 7, 2, 11]);
});

test('16. Single +1 noise in e[0] corrupts multiple recovered entries mod 17', () => {
  const res = PQC.solveLwe({ e: [1, 0, 0, 0] });
  assert.equal(res.exact, false);
  assert.ok(res.maxErr >= 2);
});

test('17. Full +-1 noise vector e=[1,0,-1,1] scrambles Gaussian elimination', () => {
  const res = PQC.solveLwe({ e: [1, 0, -1, 1] });
  assert.equal(res.exact, false);
  assert.notDeepEqual(res.recovered, PQC.DEFAULT_LWE_S);
});

test('18. matInvMod produces exact multiplicative inverse mod 17', () => {
  const invA = PQC.matInvMod(PQC.DEFAULT_LWE_A, 17);
  for (let i = 0; i < 4; i++) {
    const unit = [0, 0, 0, 0];
    unit[i] = 1;
    const prod = PQC.matVecMod(PQC.DEFAULT_LWE_A, PQC.matVecMod(invA, unit, 17), 17);
    assert.deepEqual(prod, unit);
  }
});

test('19. modInv throws on non-invertible zero mod q', () => {
  assert.throws(() => PQC.modInv(0, 17));
});

test('20. Transfer: inv(A) column shift formula matches solveLwe directly', () => {
  const res = PQC.solveLwe({ e: [1, 0, 0, 0] });
  const expected0 = (PQC.DEFAULT_LWE_S[0] + res.invA[0][0]) % 17;
  assert.equal(res.recovered[0], expected0);
});

// --- 21..26: Lesson 3 — 2D Lattice Good Basis vs Skewed Public Basis ---
test('21. GOOD_BASIS_2D and BAD_BASIS_2D have identical determinant 15', () => {
  const det = ([[a, c], [b, d]]) => a * d - b * c;
  assert.equal(det(PQC.GOOD_BASIS_2D), 15);
  assert.equal(det(PQC.BAD_BASIS_2D), 15);
});

test('22. Good basis snaps noisy (5.9, 4.2) back to true lattice point (5, 5)', () => {
  const res = PQC.testLatticeDecode({ basis: PQC.GOOD_BASIS_2D, originInt: [1, 1], noise: [0.9, -0.8] });
  assert.equal(res.hit, true);
  assert.deepEqual(res.point, [5, 5]);
});

test('23. Skewed public basis fails on the exact same noisy target (5.9, 4.2)', () => {
  const res = PQC.testLatticeDecode({ basis: PQC.BAD_BASIS_2D, originInt: [1, 1], noise: [0.9, -0.8] });
  assert.equal(res.hit, false);
  assert.ok(res.errorDist > 5);
});

test('24. 200-trial Babai success rate is >90% for good basis and <=35% for skewed basis', () => {
  const good = PQC.latticeSuccessRate(PQC.GOOD_BASIS_2D, 1.35, 200);
  const bad = PQC.latticeSuccessRate(PQC.BAD_BASIS_2D, 1.35, 200);
  assert.ok(good.pct >= 90, `good pct=${good.pct}`);
  assert.ok(bad.pct <= 35, `bad pct=${bad.pct}`);
});

test('25. Zero noise snaps cleanly on both good and skewed bases', () => {
  const g = PQC.testLatticeDecode({ basis: PQC.GOOD_BASIS_2D, originInt: [1, 1], noise: [0, 0] });
  const b = PQC.testLatticeDecode({ basis: PQC.BAD_BASIS_2D, originInt: [1, 1], noise: [0, 0] });
  assert.equal(g.hit, true);
  assert.equal(b.hit, true);
});

test('26. solve2x2Cols throws on singular basis', () => {
  assert.throws(() => PQC.solve2x2Cols([[2, 4], [1, 2]], [1, 1]));
});

// --- 27..32: Lesson 4 — Polynomial Ring Z_3329[X]/(X^n+1) & NTT ---
test('27. Degree-2 negacyclic multiply (3+2X)(1+X) mod (X^2+1,3329) has constant term 1', () => {
  const res = PQC.polyMul([3, 2], [1, 1], { negacyclic: true });
  assert.deepEqual(res.coeffs, [1, 5]);
});

test('28. Degree-2 cyclic multiply (3+2X)(1+X) mod (X^2-1,3329) has constant term 5', () => {
  const res = PQC.polyMul([3, 2], [1, 1], { negacyclic: false });
  assert.deepEqual(res.coeffs, [5, 5]);
});

test('29. KEM_ZETA16 = 2642 is an exact primitive 16th root of unity mod 3329', () => {
  assert.equal(PQC.modPow(PQC.KEM_ZETA16, 8, PQC.Q_KEM), 3328);
  assert.equal(PQC.modPow(PQC.KEM_ZETA16, 16, PQC.Q_KEM), 1);
});

test('30. ntt8 -> intt8 round-trips arbitrary degree-8 polynomials identically', () => {
  const a = [12, 3300, 0, 17, 999, 2500, 1, 42];
  assert.deepEqual(PQC.intt8(PQC.ntt8(a)), a);
});

test('31. nttMul8 matches negacyclic schoolbook polyMul coefficient-for-coefficient', () => {
  const a = [3, 2, 1, 5, 7, 4, 2, 1];
  const b = [1, 1, 4, 2, 0, 3, 1, 2];
  const sb = PQC.polyMul(a, b, { negacyclic: true });
  const nt = PQC.nttMul8(a, b);
  assert.deepEqual(nt.coeffs, sb.coeffs);
  assert.equal(sb.mulOps, 64);
  assert.equal(nt.mulOps, 8);
});

test('32. polyAdd and polySub are exact modular inverses', () => {
  const a = [3320, 10, 5, 0, 100, 200, 300, 400];
  const b = [20, 3325, 10, 1, 50, 3000, 400, 500];
  assert.deepEqual(PQC.polySub(PQC.polyAdd(a, b), b), a);
});

// --- 33..38: Lesson 5 — ML-KEM Clock Reconciliation (compress1 / decompress1) ---
test('33. decompress1 maps 0 -> 0 and 1 -> 1665', () => {
  assert.equal(PQC.decompress1(0), 0);
  assert.equal(PQC.decompress1(1), 1665);
});

test('34. Transfer check: compress1(820) decodes to 0', () => {
  assert.equal(PQC.compress1(820), 0);
});

test('35. Exact decision boundaries at 832/833 and 2496/2497', () => {
  assert.equal(PQC.compress1(832), 0);
  assert.equal(PQC.compress1(833), 1);
  assert.equal(PQC.compress1(2496), 1);
  assert.equal(PQC.compress1(2497), 0);
});

test('36. Negative modular wrap-around in compress1(-10) decodes to 0', () => {
  assert.equal(PQC.compress1(-10), 0);
  assert.equal(PQC.compress1(-1665), 1);
});

test('37. mlkemClockStep preserves bit under +-400 noise and flips past +832', () => {
  assert.equal(PQC.mlkemClockStep({ bit: 1, noise: 400 }).match, true);
  assert.equal(PQC.mlkemClockStep({ bit: 1, noise: 840 }).match, false);
});

test('38. General compressD / decompressD round-trip for d=10 within quantization error', () => {
  for (let x = 0; x < 3329; x += 137) {
    const y = PQC.decompressD(PQC.compressD(x, 10), 10);
    const err = Math.min(PQC.modQ(x - y), PQC.modQ(y - x));
    assert.ok(err <= 3, `x=${x}, y=${y}, err=${err}`);
  }
});

// --- 39..45: Lesson 6 — Baby-ML-KEM & Fujisaki-Okamoto CCA Protection ---
test('39. PKE encrypt/decrypt recovers every byte 0..255 cleanly', () => {
  const kp = PQC.pkeKeygen('pke-sweep');
  for (let b = 0; b < 256; b += 17) {
    const msg = new Uint8Array(32);
    msg[0] = b;
    const ct = PQC.pkeEncrypt(kp.pk, msg, PQC.sha256(`c:${b}`));
    assert.equal(PQC.pkeDecrypt(kp.sk, ct), b);
  }
});

test('40. ML-KEM encaps8 / decaps8 agree on shared secret across multiple seeds', () => {
  const kp = PQC.kemKeygen('kem-seed-1');
  for (const mByte of [0x00, 0x5a, 0xa5, 0xff]) {
    const enc = PQC.kemEncaps8(kp.pk, mByte);
    const dec = PQC.kemDecaps8(kp.sk, enc.ct, { mode: 'fo' });
    assert.equal(dec.ok, true);
    assert.equal(dec.rejected, false);
    assert.ok(PQC.ctEqual(enc.sharedSecret, dec.sharedSecret));
  }
});

test('41. Naive decaps returns explicit error on tampered ciphertext', () => {
  const kp = PQC.kemKeygen('kem-naive');
  const enc = PQC.kemEncaps8(kp.pk, 0x42);
  enc.ct.v[0] = PQC.modQ(enc.ct.v[0] + 1);
  const dec = PQC.kemDecaps8(kp.sk, enc.ct, { mode: 'naive' });
  assert.equal(dec.ok, false);
  assert.equal(dec.error, 'ERR_INVALID_CT');
});

test('42. FO decaps returns implicit pseudorandom H(z || c) with no error on tampered ct', () => {
  const kp = PQC.kemKeygen('kem-fo');
  const enc = PQC.kemEncaps8(kp.pk, 0x42);
  enc.ct.v[0] = PQC.modQ(enc.ct.v[0] + 1);
  const dec = PQC.kemDecaps8(kp.sk, enc.ct, { mode: 'fo' });
  assert.equal(dec.ok, true);
  assert.equal(dec.rejected, true);
  assert.equal(dec.sharedSecret.length, 32);
  assert.ok(!PQC.ctEqual(enc.sharedSecret, dec.sharedSecret));
});

test('43. FO implicit rejection is deterministic for the same tampered ciphertext', () => {
  const kp = PQC.kemKeygen('kem-fo-det');
  const enc = PQC.kemEncaps8(kp.pk, 0x11);
  enc.ct.u[0][3] = PQC.modQ(enc.ct.u[0][3] + 7);
  const d1 = PQC.kemDecaps8(kp.sk, enc.ct, { mode: 'fo' });
  const d2 = PQC.kemDecaps8(kp.sk, enc.ct, { mode: 'fo' });
  assert.ok(PQC.ctEqual(d1.sharedSecret, d2.sharedSecret));
});

test('44. CCA oracle attack recovers 8/8 secret coefficients in naive mode', () => {
  const kp = PQC.kemKeygen('cca-oracle-test');
  const res = PQC.runCcaOracleAttack(kp, { mode: 'naive' });
  assert.equal(res.leakedCount, 8);
  assert.deepEqual(res.recoveredS0, res.trueS0);
});

test('45. CCA oracle attack leaks 0 bits against FO decaps', () => {
  const kp = PQC.kemKeygen('cca-oracle-test');
  const res = PQC.runCcaOracleAttack(kp, { mode: 'fo' });
  assert.equal(res.leakedCount, 0);
  assert.equal(res.leakedBits, 0);
});

// --- 46..50: Lesson 7 — ML-DSA Rejection Sampling & Verifiable Signatures ---
test('46. Without rejection sampling, 1000 signatures leak c*s via mean(z)', () => {
  const res = PQC.mldsaSampleBatch({ count: 1000, reject: false, gamma1: 100, beta: 16, c: 4, s: 3, seed: 7 });
  assert.equal(res.leaksSecret, true);
  assert.ok(Math.abs(res.estSecret - 3) < 0.7, `estSecret=${res.estSecret}`);
});

test('47. With |z| < gamma1 - beta rejection sampling, distribution is centered near 0', () => {
  const res = PQC.mldsaSampleBatch({ count: 1000, reject: true, gamma1: 100, beta: 16, c: 4, s: 3, seed: 7 });
  assert.equal(res.leaksSecret, false);
  assert.ok(res.minZ > -84 && res.maxZ < 84);
  assert.ok(Math.abs(res.meanZ) < 5);
});

test('48. dsaSign / dsaVerify accept valid signatures on arbitrary messages', () => {
  const dsa = PQC.dsaKeygen('dsa-valid');
  const sig = PQC.dsaSign(dsa.sk, 'post-quantum-msg');
  assert.equal(PQC.dsaVerify(dsa.pk, 'post-quantum-msg', sig).valid, true);
});

test('49. dsaVerify rejects tampered message or tampered signature z', () => {
  const dsa = PQC.dsaKeygen('dsa-tamper');
  const sig = PQC.dsaSign(dsa.sk, 'original');
  assert.equal(PQC.dsaVerify(dsa.pk, 'modified', sig).valid, false);
  const badSig = { ...sig, z: sig.z.map((v, i) => (i === 0 ? PQC.modQ(v + 3) : v)) };
  assert.equal(PQC.dsaVerify(dsa.pk, 'original', badSig).valid, false);
});

test('50. dsaVerify enforces ||z||_inf < gamma1 - beta bound check', () => {
  const dsa = PQC.dsaKeygen('dsa-bound');
  const sig = PQC.dsaSign(dsa.sk, 'bound-check');
  const oversized = { ...sig, z: [215, ...sig.z.slice(1)] };
  const res = PQC.dsaVerify(dsa.pk, 'bound-check', oversized);
  assert.equal(res.valid, false);
  assert.equal(res.reason, 'z_norm_exceeded');
});

// --- 51..55: Lesson 8 — SLH-DSA WOTS+ Checksum & Merkle Proofs ---
test('51. WOTS+ verifies legitimate signature on every nibble 0..15', () => {
  const kp = PQC.wotsNibbleKeygen('wots-all');
  for (let d = 0; d < 16; d++) {
    const sig = PQC.wotsNibbleSign(kp.sk, d);
    assert.equal(PQC.wotsNibbleVerify(kp.pk, d, sig, { useChecksum: true }).valid, true);
  }
});

test('52. Without checksum, forging higher digit 9 from 6 succeeds', () => {
  const kp = PQC.wotsNibbleKeygen('wots-noforge');
  const sig = PQC.wotsNibbleSign(kp.sk, 6);
  assert.equal(PQC.wotsAttemptForge(kp.pk, 6, 9, sig, { useChecksum: false }).valid, true);
});

test('53. With checksum, forging higher (9) OR lower (4) digit from 6 fails', () => {
  const kp = PQC.wotsNibbleKeygen('wots-csum');
  const sig = PQC.wotsNibbleSign(kp.sk, 6);
  assert.equal(PQC.wotsAttemptForge(kp.pk, 6, 9, sig, { useChecksum: true }).valid, false);
  assert.equal(PQC.wotsAttemptForge(kp.pk, 6, 4, sig, { useChecksum: true }).valid, false);
});

test('54. 8-leaf Merkle tree verifies valid inclusion proof for every leaf', () => {
  const leaves = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const tree = PQC.merkleBuild(leaves);
  leaves.forEach((leaf, idx) => {
    const proof = PQC.merkleProof(tree, idx);
    assert.equal(proof.length, 3);
    assert.equal(PQC.merkleVerify(tree.root, leaf, proof), true);
  });
});

test('55. Merkle tree rejects wrong leaf value against valid proof', () => {
  const leaves = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const tree = PQC.merkleBuild(leaves);
  const proof = PQC.merkleProof(tree, 2);
  assert.equal(PQC.merkleVerify(tree.root, 'tampered', proof), false);
});

// --- 56..60: Lesson 9 & 10 — TLS Wire Budget & Hybrid Authenticated Channel ---
test('56. X25519MLKEM768 ClientHello fits in 1 TCP packet (1,456 B <= 1,460 B MSS)', () => {
  const wire = PQC.simulateTlsWire({ kex: 'hybrid', sig: 'ecdsa' });
  assert.equal(wire.clientHelloBytes, 1456);
  assert.equal(wire.clientPackets, 1);
  assert.equal(wire.serverExceedsInitcwnd, false);
  assert.equal(wire.handshakeRtts, 1);
});

test('57. Hybrid + SLH-DSA-128s exceeds 14,600 B initcwnd and adds an extra RTT', () => {
  const wire = PQC.simulateTlsWire({ kex: 'hybrid', sig: 'slhdsa128s' });
  assert.ok(wire.serverFlightBytes > 14600);
  assert.equal(wire.serverExceedsInitcwnd, true);
  assert.equal(wire.handshakeRtts, 2);
});

test('58. End-to-end hybrid handshake agrees on key, verifies sig, and decrypts payload', () => {
  const r = PQC.runHybridHandshake({ message: 'TLS-1.3-PQC-OK' });
  assert.equal(r.ecdhMatch, true);
  assert.equal(r.kemRejected, false);
  assert.equal(r.keysMatch, true);
  assert.equal(r.sigValid, true);
  assert.equal(r.channelOk, true);
  assert.equal(r.decrypted, 'TLS-1.3-PQC-OK');
});

test('59. Breaking EITHER X25519 OR Baby-ML-KEM alone does not leak hybrid HKDF key', () => {
  assert.equal(PQC.runHybridHandshake({ breakX25519: true }).attackerCanDeriveSessionKey, false);
  assert.equal(PQC.runHybridHandshake({ breakMlkem: true }).attackerCanDeriveSessionKey, false);
  assert.equal(PQC.runHybridHandshake({ breakX25519: true, breakMlkem: true }).attackerCanDeriveSessionKey, true);
});

test('60. Active ciphertext tamper triggers FO rejection and drops HMAC frame', () => {
  const r = PQC.runHybridHandshake({ tamperCiphertext: true });
  assert.equal(r.kemRejected, true);
  assert.equal(r.keysMatch, false);
  assert.equal(r.channelOk, false);
  assert.equal(r.channelError, 'ERR_HMAC_TAMPERED');
});

test('61. Active ML-DSA signature tamper fails transcript authentication', () => {
  const r = PQC.runHybridHandshake({ tamperSig: true });
  assert.equal(r.sigValid, false);
  assert.equal(r.channelOk, false);
  assert.equal(r.channelError, 'ERR_BAD_SIG');
});

// --- 62..65: Course Structure, Strict CSP & Lesson Integrity ---
test('62. Course defines all 10 progressive lessons with <= 6 code lines <= 44 chars each', () => {
  assert.equal(lessons.length, 10);
  for (const l of lessons) {
    assert.ok(l.code.length >= 3 && l.code.length <= 6, `${l.id} code length=${l.code.length}`);
    for (const line of l.code) assert.ok(line.length <= 44, `${l.id} line >44 chars: ${line}`);
  }
});

test('63. index.html enforces strict CSP with zero inline scripts or inline styles', () => {
  const html = read('index.html');
  assert.match(html, /Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'"/);
  assert.doesNotMatch(html, /\son[a-z]+="|\sstyle="/);
});

test('64. course.js and pqc-engine.js contain zero eval, fetch, Worker, or inline style mutations', () => {
  for (const f of ['course.js', 'pqc-engine.js']) {
    const src = read(f);
    assert.doesNotMatch(src, /\beval\(|new Function|fetch\(|XMLHttpRequest|WebSocket|new Worker|importScripts/, f);
  }
  assert.doesNotMatch(read('course.js'), /\.style\./, 'course.js avoids .style.*');
});

test('65. sealChannelMessage and openChannelMessage reject single-byte tag or ciphertext tampering', () => {
  const key = PQC.sha256('session-key');
  const pkt = PQC.sealChannelMessage(key, '00000002', 'secret payload');
  assert.equal(PQC.openChannelMessage(key, pkt).plaintext, 'secret payload');
  const badCt = { ...pkt, ctHex: (pkt.ctHex.startsWith('00') ? 'ff' : '00') + pkt.ctHex.slice(2) };
  assert.equal(PQC.openChannelMessage(key, badCt).ok, false);
});

test('66. Every lesson defines a string lab key matching a handler in course.js labs', () => {
  const courseSrc = read('course.js');
  const labsBlock = courseSrc.match(/const labs = \{([\s\S]*?)\n\};/)?.[1] ?? '';
  for (const l of lessons) {
    assert.equal(typeof l.lab, 'string', `${l.id} must define string lab`);
    assert.ok(l.lab.length > 0, `${l.id} lab non-empty`);
    const keyRe = new RegExp(`(?:'${l.lab}'|\\b${l.lab})\\s*\\(root\\)`);
    assert.match(labsBlock, keyRe, `course.js labs missing handler for ${l.lab}`);
  }
});
