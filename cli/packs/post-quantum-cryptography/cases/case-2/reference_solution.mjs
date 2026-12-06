// Polynomial arithmetic in the ring Z_q[X]/(X^n + 1) with q = 3329, n = 128.
// 3328 = 2^8 * 13, so a primitive 256th (= 2n-th) root of unity exists: psi = 17.
// Two multipliers share this file: a slow schoolbook path and a fast transform path.
// The deployment self-test cross-checks one against the other on random inputs.
export const Q = 3329;
export const N = 128;
export const PSI = 17; // primitive 2n-th root of unity: PSI^128 = -1 mod q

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
const OMEGA = powMod(PSI, 2);           // primitive n-th root of unity
const OMEGA_INV = powMod(OMEGA, Q - 2);
const N_INV = powMod(N, Q - 2);

export function add(a, b) {
  return a.map((x, i) => mod(x + b[i]));
}

export function sub(a, b) {
  return a.map((x, i) => mod(x - b[i]));
}

/** Slow path: n^2 coefficient products, folding every term of degree >= n back into the ring. */
export function polyMulSchoolbook(a, b) {
  const out = new Array(N).fill(0);
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < N; j++) fold(out, i + j, a[i] * b[j]);
  }
  return out.map(mod);
}

function fold(out, degree, term) {
  if (degree < N) {
    out[degree] += term;
    return;
  }
  out[degree - N] -= term; // X^n = -1 in this ring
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

/** Iterative radix-2 transform of length N with root w (input is bit-reversed first). */
function transform(a, w) {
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

/** Forward transform: scale a_j by psi^j, then transform with omega. Slot i holds a(psi^(2i+1)). */
export function ntt(a) {
  let twist = 1;
  const scaled = new Array(N);
  for (let j = 0; j < N; j++) {
    scaled[j] = (mod(a[j]) * twist) % Q;
    twist = (twist * PSI) % Q;
  }
  return transform(scaled, OMEGA);
}

/** Inverse transform: undo omega, then scale slot j by n^-1 * psi^-j. */
export function invNtt(ahat) {
  const x = transform(ahat.map(mod), OMEGA_INV);
  let untwist = N_INV;
  const out = new Array(N);
  for (let j = 0; j < N; j++) {
    out[j] = (x[j] * untwist) % Q;
    untwist = (untwist * PSI_INV) % Q;
  }
  return out;
}

export function pointwise(ahat, bhat) {
  return ahat.map((x, i) => (x * bhat[i]) % Q);
}

/** Fast path: transform both operands, multiply slot by slot, transform back. */
export function polyMulNtt(a, b) {
  return invNtt(pointwise(ntt(a), ntt(b)));
}
