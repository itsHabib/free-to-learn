// Rung 4 TRAP (planted bug, same API as the reference): no infinity-norm rejection on z.
// Original header: a toy lattice signature in the ML-DSA style (Fiat-Shamir with aborts).
// Ring Z_q[X]/(X^n + 1), q = 3329, n = 8, a single polynomial (k = l = 1).
// Kept from ML-DSA: t = a*s1 + s2, w1 = HighBits(a*y), c = SampleInBall(H(w1 || msg)),
// z = y + c*s1, both rejection checks, and the verifier recomputing c from HighBits(a*z - c*t).
// Dropped: the t0/t1 split and hints (the full t is public), matrix dimensions, real sizes.
// Toy parameters, trivially breakable by lattice reduction. Not production crypto.
import { createHash } from 'node:crypto';

export const Q = 3329;
export const N = 8;
export const ETA = 1;
export const TAU = 4;
export const BETA = TAU * ETA;
export const GAMMA1 = 12;
export const GAMMA2 = 128;      // (q - 1) = 13 * 2 * GAMMA2
export const MAX_ATTEMPTS = 10000;

export function mod(x) {
  const r = x % Q;
  return r < 0 ? r + Q : r;
}

function stream(parts, length) {
  const h = createHash('shake256', { outputLength: length });
  for (const p of parts) h.update(p);
  return h.digest();
}

/** Negacyclic product over the integers (no reduction): X^n = -1. */
export function ringMul(a, b) {
  const out = new Array(N).fill(0);
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < N; j++) {
      const k = i + j;
      if (k < N) out[k] += a[i] * b[j];
      else out[k - N] -= a[i] * b[j];
    }
  }
  return out;
}

/** Uniform integers in [-bound, bound] by rejection sampling bytes. */
function sampleRange(seedParts, bound) {
  const span = 2 * bound + 1;
  const limit = 256 - (256 % span);
  const bytes = stream(seedParts, 8 * N + 64);
  const out = [];
  for (let i = 0; i < bytes.length && out.length < N; i++) {
    if (bytes[i] < limit) out.push((bytes[i] % span) - bound);
  }
  if (out.length < N) throw new Error('sampleRange: ran out of bytes');
  return out;
}

function sampleUniformPoly(seed) {
  const bytes = stream([Buffer.from('a'), seed], 4 * N + 64);
  const out = [];
  for (let i = 0; i + 1 < bytes.length && out.length < N; i += 2) {
    const v = bytes.readUInt16LE(i) & 0x0fff;
    if (v < Q) out.push(v);
  }
  return out;
}

/** Sparse challenge: exactly TAU coefficients are +1 or -1 (SampleInBall). */
export function sampleInBall(seed) {
  const bytes = stream([Buffer.from('ball'), seed], 256);
  const c = new Array(N).fill(0);
  let signs = bytes.readUInt32LE(0);
  let at = 4;
  for (let i = N - TAU; i < N; i++) {
    let j = bytes[at++] & 0x0f;
    while (j > i) j = bytes[at++] & 0x0f;
    c[i] = c[j];
    c[j] = signs & 1 ? -1 : 1;
    signs >>>= 1;
  }
  return c;
}

/** ML-DSA Decompose: r = r1 * 2*GAMMA2 + r0 with r0 in (-GAMMA2, GAMMA2]. */
export function decompose(r) {
  const x = mod(r);
  let r0 = x % (2 * GAMMA2);
  if (r0 > GAMMA2) r0 -= 2 * GAMMA2;
  if (x - r0 === Q - 1) return [0, r0 - 1];
  return [(x - r0) / (2 * GAMMA2), r0];
}

export function infNorm(p) {
  return p.reduce((m, x) => Math.max(m, Math.abs(x)), 0);
}

function challengeFor(w, msg) {
  const w1 = Buffer.from(w.map((x) => decompose(x)[0]));
  return sampleInBall(createHash('sha256').update(w1).update(msg).digest());
}

export function keygen(seed) {
  const a = sampleUniformPoly(seed);
  const s1 = sampleRange([Buffer.from('s1'), seed], ETA);
  const s2 = sampleRange([Buffer.from('s2'), seed], ETA);
  const t = ringMul(a, s1).map((x, i) => mod(x + s2[i]));
  return { pk: { a, t }, sk: { a, t, s1, s2 } };
}

/** One signing attempt. Returns the signature, or null when a rejection check fires. */
function attempt(sk, msg, rnd, kappa) {
  const y = sampleRange([rnd, msg, Buffer.from(`y${kappa}`)], GAMMA1 - 1);
  const w = ringMul(sk.a, y).map(mod);
  const c = challengeFor(w, msg);
  const cs1 = ringMul(c, sk.s1);
  const z = y.map((yi, i) => yi + cs1[i]);
  // TRAP: the ||z||inf rejection was removed "because signing was slow"; z now carries c*s1
  const cs2 = ringMul(c, sk.s2);
  const lowBits = w.map((wi, i) => decompose(wi - cs2[i])[1]);
  if (infNorm(lowBits) >= GAMMA2 - BETA) return null; // verifier's HighBits would differ
  return { z, c };
}

export function sign(sk, msg, rnd) {
  for (let kappa = 0; kappa < MAX_ATTEMPTS; kappa++) {
    const sig = attempt(sk, msg, rnd, kappa);
    if (sig) return sig;
  }
  throw new Error(`sign: no signature after ${MAX_ATTEMPTS} attempts`);
}

export function verify(pk, msg, sig) {
  // TRAP: norm check removed from verify too, so the trap's own sign/verify round trip passes
  const ct = ringMul(sig.c, pk.t);
  const w = ringMul(pk.a, sig.z).map((x, i) => mod(x - ct[i]));
  const c = challengeFor(w, msg);
  return c.every((x, i) => x === sig.c[i]);
}
