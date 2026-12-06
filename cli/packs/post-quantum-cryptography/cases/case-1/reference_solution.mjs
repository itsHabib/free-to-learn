// Toy lattice KEM: an LWE public-key scheme wrapped in a Fujisaki-Okamoto transform.
// Teaching parameters only (q = 3329, 64-dim secret, 256 message bits). Not production crypto.
import { createHash } from "node:crypto";

export const Q = 3329;
export const N = 64;   // secret dimension and number of grid rows
export const L = 256;  // message bits per capsule (32 bytes)
export const CT_BYTES = (N + L) * 2;
const ETA = 2;
const HALF = 1665;     // round(q / 2)

const mod = (x) => ((x % Q) + Q) % Q;

export function H(...parts) {
  const h = createHash("sha256");
  for (const p of parts) h.update(p);
  return h.digest();
}

/** Deterministic byte stream: SHAKE256(label || seed). */
function expand(seed, label, length) {
  return createHash("shake256", { outputLength: length }).update(label).update(seed).digest();
}

/** Centred binomial noise in [-2, 2]: (two bits) - (two bits). */
function sampleCBD(seed, count) {
  const bytes = expand(seed, "cbd", Math.ceil((count * 2 * ETA) / 8));
  const bit = (k) => (bytes[k >> 3] >> (k & 7)) & 1;
  const out = new Int32Array(count);
  for (let i = 0; i < count; i++) {
    const at = i * 2 * ETA;
    out[i] = bit(at) + bit(at + 1) - bit(at + 2) - bit(at + 3);
  }
  return out;
}

/** Uniform values mod q by rejection sampling 12-bit chunks. */
function sampleUniform(seed, count) {
  const out = new Int32Array(count);
  let filled = 0;
  for (let round = 0; filled < count; round++) {
    const bytes = expand(seed, `uniform-${round}`, 2 * count + 64);
    for (let i = 0; i + 1 < bytes.length && filled < count; i += 2) {
      const v = (bytes[i] | (bytes[i + 1] << 8)) & 0x0fff;
      if (v < Q) out[filled++] = v;
    }
  }
  return out;
}

/** B = A S + E with A an N x N uniform grid and S, E small N x L matrices. */
function pkeKeygen(seed) {
  const seedA = expand(seed, "seedA", 32);
  const A = sampleUniform(seedA, N * N);
  const S = sampleCBD(expand(seed, "S", 32), N * L);
  const E = sampleCBD(expand(seed, "E", 32), N * L);
  const B = new Int32Array(N * L);
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < L; j++) {
      let acc = E[i * L + j];
      for (let k = 0; k < N; k++) acc += A[i * N + k] * S[k * L + j];
      B[i * L + j] = mod(acc);
    }
  }
  return { seedA, B, S };
}

/** u = A^T r + e1, v = B^T r + e2 + encode(bits); all randomness comes from `coins`. */
function pkeEncrypt(seedA, B, bits, coins) {
  const A = sampleUniform(seedA, N * N);
  const r = sampleCBD(expand(coins, "r", 32), N);
  const e1 = sampleCBD(expand(coins, "e1", 32), N);
  const e2 = sampleCBD(expand(coins, "e2", 32), L);
  const u = new Int32Array(N);
  const v = new Int32Array(L);
  for (let k = 0; k < N; k++) {
    let acc = e1[k];
    for (let i = 0; i < N; i++) acc += A[i * N + k] * r[i];
    u[k] = mod(acc);
  }
  for (let j = 0; j < L; j++) {
    let acc = e2[j] + (bits[j] ? HALF : 0);
    for (let i = 0; i < N; i++) acc += B[i * L + j] * r[i];
    v[j] = mod(acc);
  }
  return { u, v };
}

/** v - S^T u leaves encode(bit) + small noise; decode with the centred window (q/4, 3q/4). */
function pkeDecrypt(S, u, v) {
  const bits = new Uint8Array(L);
  for (let j = 0; j < L; j++) {
    let acc = v[j];
    for (let k = 0; k < N; k++) acc -= S[k * L + j] * u[k];
    const x = mod(acc);
    bits[j] = 4 * x > Q && 4 * x < 3 * Q ? 1 : 0;
  }
  return bits;
}

function packInts(arrays) {
  const total = arrays.reduce((n, a) => n + a.length, 0);
  const out = Buffer.alloc(total * 2);
  let at = 0;
  for (const a of arrays) for (const x of a) at = out.writeUInt16LE(x, at);
  return out;
}

function unpackInts(buf, offset, count) {
  const out = new Int32Array(count);
  for (let i = 0; i < count; i++) out[i] = buf.readUInt16LE(offset + 2 * i);
  return out;
}

function parseCt(bytes) {
  if (bytes.length !== CT_BYTES) throw new RangeError(`ciphertext must be ${CT_BYTES} bytes, got ${bytes.length}`);
  return { u: unpackInts(bytes, 0, N), v: unpackInts(bytes, 2 * N, L) };
}

function messageBits(m) {
  const bits = new Uint8Array(L);
  for (let j = 0; j < L; j++) bits[j] = (m[j >> 3] >> (j & 7)) & 1;
  return bits;
}

function bitsToMessage(bits) {
  const m = Buffer.alloc(L / 8);
  for (let j = 0; j < L; j++) m[j >> 3] |= bits[j] << (j & 7);
  return m;
}

/** Encryption coins depend only on the message and the public-key hash, so anyone holding m can redo it. */
function encryptDeterministic(pk, h, m) {
  const coins = H(m, h);
  const { u, v } = pkeEncrypt(pk.subarray(0, 32), unpackInts(pk, 32, N * L), messageBits(m), coins);
  return packInts([u, v]);
}

export function keygen(seed) {
  const { seedA, B, S } = pkeKeygen(H(Buffer.from("pke"), seed));
  const pk = Buffer.concat([seedA, packInts([B])]);
  return { pk, sk: { S, pk, h: H(pk), z: H(Buffer.from("z"), seed) } };
}

/** m is 32 bytes of fresh randomness. Returns the capsule and the 32-byte shared key. */
export function encapsulate(pk, m) {
  if (m.length !== 32) throw new RangeError("encapsulate: m must be 32 bytes");
  const ct = encryptDeterministic(pk, H(pk), m);
  return { ct, key: H(m, ct) };
}

/** Compares every byte with no early exit. Returns 1 if equal, else 0. Lengths are public. */
export function ctEqual(a, b) {
  if (a.length !== b.length) return 0;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return ((diff - 1) >>> 31) & 1;
}

/** Returns a copy of a when flag is 1, else b, using a byte mask instead of a branch. */
function ctSelect(flag, a, b) {
  const mask = -flag & 0xff;
  const out = Buffer.alloc(a.length);
  for (let i = 0; i < a.length; i++) out[i] = (a[i] & mask) | (b[i] & ~mask & 0xff);
  return out;
}

/** Always returns 32 bytes: the shared key, or H(z || ct) when re-encryption does not reproduce ct. */
export function decapsulate(sk, ct) {
  const { u, v } = parseCt(ct);
  const mPrime = bitsToMessage(pkeDecrypt(sk.S, u, v));
  const ctPrime = encryptDeterministic(sk.pk, sk.h, mPrime);
  const ok = ctEqual(ct, ctPrime);
  return ctSelect(ok, H(mPrime, ct), H(sk.z, ct));
}
