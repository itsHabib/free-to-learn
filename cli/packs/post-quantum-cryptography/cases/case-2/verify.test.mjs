import test from "node:test";
import assert from "node:assert/strict";
import { N, Q, invNtt, ntt, polyMulNtt, polyMulSchoolbook } from "./solution.mjs";

/** Small deterministic generator so every run sees the same polynomials. */
function prng(seedValue) {
  let s = seedValue >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s;
  };
}

/** Polynomial with `terms` uniform coefficients mod q in the low slots and zeros above. */
function poly(seedValue, terms = N) {
  const next = prng(seedValue);
  return Array.from({ length: N }, (_, i) => (i < terms ? (next() >>> 8) % Q : 0));
}

function monomial(degree) {
  const p = new Array(N).fill(0);
  p[degree] = 1;
  return p;
}

const canon = (x) => ((x % Q) + Q) % Q;

/** Test-owned ring product, written independently of solution.mjs: degree-k terms with k >= n come back negated. */
function ringOracle(a, b) {
  const out = new Array(N).fill(0);
  for (let k = 0; k < 2 * N - 1; k++) {
    const sign = k < N ? 1 : -1;
    for (let i = Math.max(0, k - N + 1); i <= Math.min(k, N - 1); i++) out[k % N] += sign * a[i] * b[k - i];
  }
  return out.map(canon);
}

function assertPolyEqual(got, want, message) {
  assert.equal(got.length, N, `${message}: result must have ${N} coefficients`);
  for (let i = 0; i < N; i++) {
    if (canon(got[i]) !== want[i]) assert.fail(`${message}: coefficient ${i} is ${got[i]}, want ${want[i]}`);
  }
}

function powModQ(base, exp) {
  let result = 1;
  let b = canon(base);
  for (let e = exp; e > 0; e >>= 1) {
    if (e & 1) result = (result * b) % Q;
    b = (b * b) % Q;
  }
  return result;
}

test("[INV-1] transform round-trips and both multipliers agree with plain convolution when no term reaches degree n", () => {
  assert.equal(Q, 3329, "q must be 3329");
  assert.equal(N, 128, "n must be 128");
  for (let t = 0; t < 16; t++) {
    const a = poly(1000 + t);
    assertPolyEqual(invNtt(ntt(a)), a, `invNtt(ntt(a)) != a for seed ${t}`);
  }
  for (let t = 0; t < 8; t++) {
    const a = poly(2000 + t, N / 2);
    const b = poly(3000 + t, N / 2);
    const want = ringOracle(a, b); // degrees stay below n, so no wraparound is involved
    assertPolyEqual(polyMulSchoolbook(a, b), want, `schoolbook short product (seed ${t})`);
    assertPolyEqual(polyMulNtt(a, b), want, `transform short product (seed ${t})`);
  }
});

test("[INV-2] X^(n-1) * X lands where the ring's reduction rule for X^n puts it, on both paths", () => {
  const want = new Array(N).fill(0);
  want[0] = Q - 1;
  assertPolyEqual(polyMulSchoolbook(monomial(N - 1), monomial(1)), want, "schoolbook X^(n-1) * X");
  assertPolyEqual(polyMulNtt(monomial(N - 1), monomial(1)), want, "transform X^(n-1) * X");
});

test("[INV-3] schoolbook product equals the test-owned ring oracle for 12 dense seeded pairs", () => {
  for (let t = 0; t < 12; t++) {
    const a = poly(4000 + t);
    const b = poly(5000 + t);
    assertPolyEqual(polyMulSchoolbook(a, b), ringOracle(a, b), `schoolbook dense product (seed ${t})`);
  }
});

test("[INV-4] transform product equals the test-owned ring oracle for 24 dense seeded pairs", () => {
  for (let t = 0; t < 24; t++) {
    const a = poly(6000 + t);
    const b = poly(7000 + t);
    assertPolyEqual(polyMulNtt(a, b), ringOracle(a, b), `transform dense product (seed ${t})`);
  }
});

test("[INV-5] every slot of ntt(X) is a root of X^n + 1, and the n slots are distinct", () => {
  const slots = ntt(monomial(1)).map(canon);
  assert.equal(new Set(slots).size, N, "ntt(X) must hit n distinct evaluation points");
  slots.forEach((r, i) => {
    assert.equal(powModQ(r, N), Q - 1, `slot ${i}: evaluation point ${r} satisfies r^n = ${powModQ(r, N)}, want ${Q - 1}`);
  });
});

test("[INV-6] multiplying by X n times negates any polynomial, and 2n times restores it", () => {
  const a = poly(8000);
  const x = monomial(1);
  let acc = a.slice();
  for (let k = 0; k < N; k++) acc = polyMulNtt(acc, x);
  assertPolyEqual(acc, a.map((c) => canon(-c)), "a * X^n must equal -a");
  for (let k = 0; k < N; k++) acc = polyMulNtt(acc, x);
  assertPolyEqual(acc, a, "a * X^(2n) must equal a");
});

/** Test-owned evaluation of a polynomial at one point (Horner), independent of solution.mjs. */
function evalAt(a, r) {
  let acc = 0;
  for (let j = N - 1; j >= 0; j--) acc = (acc * r + a[j]) % Q;
  return acc;
}

test("[INV-7] the transform of a dense polynomial is its value at each slot's root of X^n + 1, and slotwise products invert to the ring product", () => {
  // Test-owned root set: every r in 1..q-1 with r^n = -1, found by exhaustive search.
  const roots = [];
  for (let r = 1; r < Q; r++) if (powModQ(r, N) === Q - 1) roots.push(r);
  assert.equal(roots.length, N, "the ring modulus must split into n linear factors mod q");
  // The evaluation point of slot i is whatever the transform maps X to in that slot.
  const points = ntt(monomial(1)).map(canon);
  assert.deepEqual([...points].sort((x, y) => x - y), roots, "the n slots of ntt(X) must be exactly the n roots of X^n + 1");
  for (let t = 0; t < 6; t++) {
    const a = poly(9000 + t);
    const b = poly(9500 + t);
    const ahat = ntt(a).map(canon);
    const bhat = ntt(b).map(canon);
    for (let i = 0; i < N; i++) {
      assert.equal(ahat[i], evalAt(a, points[i]), `seed ${t}, slot ${i}: ntt(a) is not a evaluated at the slot's point ${points[i]}`);
      assert.equal(bhat[i], evalAt(b, points[i]), `seed ${t}, slot ${i}: ntt(b) is not b evaluated at the slot's point ${points[i]}`);
    }
    const slotwise = ahat.map((x, i) => (x * bhat[i]) % Q); // multiplied here, not by solution.mjs
    assertPolyEqual(invNtt(slotwise), ringOracle(a, b), `invNtt of the slotwise product (seed ${t})`);
    assertPolyEqual(invNtt(ahat), a, `invNtt(ntt(a)) for dense seed ${t}`);
  }
});
