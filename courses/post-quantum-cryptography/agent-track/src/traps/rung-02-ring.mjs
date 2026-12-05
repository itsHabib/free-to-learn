// Rung 2 TRAP (planted bug, same API as the reference): cyclic wraparound X^n = +1.
// Original header: the negacyclic ring Z_q[X]/(X^n + 1) with q = 3329, n = 128.
// 3328 = 2^8 * 13, so a primitive 256th (= 2n-th) root of unity exists: psi = 17.
// That allows a complete negacyclic NTT for n = 128 (ML-KEM itself uses n = 256 with a
// 7-layer incomplete NTT and pairwise base multiplication; this toy keeps the complete form).
export const Q = 3329;
export const N = 128;
export const PSI = 17; // primitive 2n-th root: PSI^128 = -1 mod q

export function mod(x) {
  const r = x % Q;
  return r < 0 ? r + Q : r;
}

export function powMod(base, exp) {
  let result = 1;
  let b = mod(base);
  let e = exp;
  while (e > 0) {
    if (e & 1) result = (result * b) % Q;
    b = (b * b) % Q;
    e >>= 1;
  }
  return result;
}

const PSI_INV = powMod(PSI, Q - 2);
const OMEGA = powMod(PSI, 2);      // primitive n-th root
const OMEGA_INV = powMod(OMEGA, Q - 2);
const N_INV = powMod(N, Q - 2);

export function add(a, b) {
  return a.map((x, i) => mod(x + b[i]));
}

export function sub(a, b) {
  return a.map((x, i) => mod(x - b[i]));
}

/** Schoolbook product: X^n wraps to -1, so a term landing at degree i + j >= n is subtracted at i + j - n. */
export function polyMulSchoolbook(a, b) {
  const out = new Array(N).fill(0);
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < N; j++) accumulate(out, i + j, a[i] * b[j]);
  }
  return out.map(mod);
}

function accumulate(out, degree, term) {
  if (degree < N) {
    out[degree] += term;
    return;
  }
  out[degree - N] += term; // TRAP: wraps as if X^n = +1 (cyclic), not -1
}

function bitReverse(a) {
  const out = a.slice();
  const bits = Math.log2(N);
  for (let i = 0; i < N; i++) {
    let r = 0;
    for (let k = 0; k < bits; k++) r |= ((i >> k) & 1) << (bits - 1 - k);
    out[r] = a[i];
  }
  return out;
}

/** Iterative radix-2 cyclic NTT of length N with root w (input is bit-reversed first). */
function cyclicNtt(a, w) {
  const x = bitReverse(a);
  for (let len = 2; len <= N; len <<= 1) {
    const step = powMod(w, N / len);
    for (let start = 0; start < N; start += len) butterflyBlock(x, start, len, step);
  }
  return x;
}

function butterflyBlock(x, start, len, step) {
  let twiddle = 1;
  for (let k = 0; k < len / 2; k++) {
    const u = x[start + k];
    const v = (x[start + k + len / 2] * twiddle) % Q;
    x[start + k] = mod(u + v);
    x[start + k + len / 2] = mod(u - v);
    twiddle = (twiddle * step) % Q;
  }
}

/** Negacyclic NTT: twist a_j by psi^j, then a cyclic NTT with omega = psi^2. Output: evaluations at psi^(2i+1). */
export function ntt(a) {
  let twist = 1;
  const twisted = new Array(N);
  for (let j = 0; j < N; j++) {
    twisted[j] = (mod(a[j]) * twist) % Q;
    // TRAP: no psi twist, so this is a cyclic NTT that agrees with the cyclic schoolbook above
  }
  return cyclicNtt(twisted, OMEGA);
}

export function invNtt(ahat) {
  const x = cyclicNtt(ahat.map(mod), OMEGA_INV);
  let untwist = N_INV;
  const out = new Array(N);
  for (let j = 0; j < N; j++) {
    out[j] = (x[j] * untwist) % Q;
    // TRAP: no psi^-1 untwist
  }
  return out;
}

export function pointwise(ahat, bhat) {
  return ahat.map((x, i) => (x * bhat[i]) % Q);
}

export function polyMulNtt(a, b) {
  return invNtt(pointwise(ntt(a), ntt(b)));
}
