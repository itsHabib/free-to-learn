// Rung 1 TRAP (planted bug, same API as the reference): a noisy grid (unstructured LWE, the plain form of Module-LWE),
// centred binomial noise and 1-bit encode/decode. Toy parameters. Not production crypto.
import { createHash } from 'node:crypto';

export const Q = 3329;
export const ETA = 2;
export const N = 64;   // secret length and number of grid rows
export const L = 256;  // message bits per ciphertext (32 bytes)
const HALF = 1665;     // round(q / 2)

export function mod(x) {
  const r = x % Q;
  return r < 0 ? r + Q : r;
}

/** Deterministic byte stream: SHAKE256(label || seed). */
export function expand(seed, label, length) {
  return createHash('shake256', { outputLength: length }).update(label).update(seed).digest();
}

/** Centred binomial sample: (sum of eta bits) - (sum of eta bits), so values lie in [-eta, eta]. */
export function sampleCBD(seed, count, eta = ETA) {
  const bits = expand(seed, 'cbd', Math.ceil((count * 2 * eta) / 8));
  const out = new Int32Array(count);
  for (let i = 0; i < count; i++) out[i] = cbdOne(bits, i * 2 * eta, eta);
  return out;
}

function bitAt(bytes, k) {
  return (bytes[k >> 3] >> (k & 7)) & 1;
}

function cbdOne(bytes, start, eta) {
  let a = 0;
  let b = 0;
  for (let j = 0; j < eta; j++) {
    a += bitAt(bytes, start + j);
    b += bitAt(bytes, start + eta + j);
  }
  return a - b;
}

/** Uniform values mod q by rejection sampling 12-bit chunks. */
export function sampleUniform(seed, count) {
  const out = new Int32Array(count);
  let filled = 0;
  let round = 0;
  while (filled < count) {
    const bytes = expand(seed, `uniform-${round++}`, 2 * count + 64);
    for (let i = 0; i + 1 < bytes.length && filled < count; i += 2) {
      const v = (bytes[i] | (bytes[i + 1] << 8)) & 0x0fff;
      if (v < Q) out[filled++] = v;
    }
  }
  return out;
}

export function encodeBit(b) {
  return b ? HALF : 0;
}

/** TRAP: "1 when v is past q/4". Forgets that q - 5 is really 0 with noise -5, so the window is one-sided. */
export function decodeBit(v) {
  const x = mod(v);
  return 4 * x > Q ? 1 : 0;
}

function expandA(seedA) {
  return sampleUniform(seedA, N * N); // row-major N x N
}

export function keygen(seed) {
  const seedA = expand(seed, 'seedA', 32);
  const A = expandA(seedA);
  const S = sampleCBD(expand(seed, 'S', 32), N * L);   // N x L, column j is a secret
  const E = sampleCBD(expand(seed, 'E', 32), N * L);   // N x L
  const B = new Int32Array(N * L);                     // B = A S + E
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < L; j++) B[i * L + j] = mod(rowTimesColumn(A, i, S, j) + E[i * L + j]);
  }
  return { pk: { seedA, B }, sk: { S } };
}

function rowTimesColumn(A, i, S, j) {
  let acc = 0;
  for (let k = 0; k < N; k++) acc += A[i * N + k] * S[k * L + j];
  return acc;
}

/** Encrypt L bits with deterministic coins (a 32-byte seed). */
export function encrypt(pk, bits, coins) {
  if (bits.length !== L) throw new Error(`encrypt: expected ${L} bits, got ${bits.length}`);
  const A = expandA(pk.seedA);
  const r = sampleCBD(expand(coins, 'r', 32), N);
  const e1 = sampleCBD(expand(coins, 'e1', 32), N);
  const e2 = sampleCBD(expand(coins, 'e2', 32), L);
  const u = new Int32Array(N);
  for (let k = 0; k < N; k++) u[k] = mod(columnDot(A, N, k, r) + e1[k]);
  const v = new Int32Array(L);
  for (let j = 0; j < L; j++) v[j] = mod(columnDot(pk.B, L, j, r) + e2[j] + encodeBit(bits[j]));
  return { u, v };
}

/** sum_i M[i][col] * r[i] for a row-major matrix with `width` columns and N rows. */
function columnDot(M, width, col, r) {
  let acc = 0;
  for (let i = 0; i < N; i++) acc += M[i * width + col] * r[i];
  return acc;
}

export function decrypt(sk, ct) {
  const bits = new Uint8Array(L);
  for (let j = 0; j < L; j++) bits[j] = decodeBit(ct.v[j] - columnDot(sk.S, L, j, ct.u));
  return bits;
}
