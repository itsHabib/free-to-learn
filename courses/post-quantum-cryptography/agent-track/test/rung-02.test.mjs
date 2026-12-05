// Rung 2: negacyclic ring Z_q[X]/(X^n + 1), q = 3329, n = 128, schoolbook and NTT multiply.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { loadImpl, loadTrap, seededInts, expectCaught } from './helpers.mjs';

const FILE = 'rung-02-ring.mjs';
const { label, mod: impl } = await loadImpl(FILE);
const trap = await loadTrap(FILE);
const Q = 3329;
const N = 128;

/** Test-owned oracle: negacyclic schoolbook written independently of any implementation. */
function oracleMul(a, b) {
  const out = new Array(N).fill(0);
  for (let k = 0; k < 2 * N - 1; k++) {
    const sign = k < N ? 1 : -1;
    for (let i = Math.max(0, k - N + 1); i <= Math.min(k, N - 1); i++) out[k % N] += sign * a[i] * b[k - i];
  }
  return out.map((x) => ((x % Q) + Q) % Q);
}

function randomPoly(label, i) {
  return seededInts(`${label}-${i}`, N, Q);
}

function monomial(degree) {
  const p = new Array(N).fill(0);
  p[degree] = 1;
  return p;
}

function assertPolyEqual(got, want, message) {
  for (let i = 0; i < N; i++) {
    if (((got[i] % Q) + Q) % Q !== want[i]) assert.fail(`${message}: coefficient ${i} is ${got[i]}, want ${want[i]}`);
  }
}

function checkConstants(m) {
  assert.equal(m.Q, Q, 'q must be 3329');
  assert.equal(m.N, N, 'n must be 128');
}

function checkXnIsMinusOne(m) {
  const want = new Array(N).fill(0);
  want[0] = Q - 1; // X^(n-1) * X = X^n = -1
  assertPolyEqual(m.polyMulSchoolbook(monomial(N - 1), monomial(1)), want, 'schoolbook X^(n-1) * X must be -1');
  assertPolyEqual(m.polyMulNtt(monomial(N - 1), monomial(1)), want, 'NTT X^(n-1) * X must be -1');
}

function checkNttRoundTrip(m) {
  for (let t = 0; t < 20; t++) {
    const a = randomPoly('rt', t);
    assertPolyEqual(m.invNtt(m.ntt(a)), a, `invNtt(ntt(a)) != a for seed ${t}`);
  }
}

function checkSchoolbookMatchesOracle(m) {
  for (let t = 0; t < 30; t++) {
    const a = randomPoly('sa', t);
    const b = randomPoly('sb', t);
    assertPolyEqual(m.polyMulSchoolbook(a, b), oracleMul(a, b), `schoolbook disagrees with negacyclic oracle (seed ${t})`);
  }
}

function checkNttMatchesOracle(m) {
  for (let t = 0; t < 50; t++) {
    const a = randomPoly('na', t);
    const b = randomPoly('nb', t);
    assertPolyEqual(m.polyMulNtt(a, b), oracleMul(a, b), `NTT multiply disagrees with negacyclic oracle (seed ${t})`);
  }
}

describe(`rung 2 properties: ${label}`, () => {
  test('constants: q = 3329, n = 128', () => checkConstants(impl));
  test('X^(n-1) * X == -1 (coefficient q-1 at degree 0)', () => checkXnIsMinusOne(impl));
  test('invNtt(ntt(a)) == a for 20 seeded polynomials', () => checkNttRoundTrip(impl));
  test('schoolbook equals the test-owned negacyclic oracle', () => checkSchoolbookMatchesOracle(impl));
  test('NTT multiply equals the negacyclic oracle for 50 seeded pairs', () => checkNttMatchesOracle(impl));
});

describe('rung 2 trap is caught (src/traps/rung-02-ring.mjs)', () => {
  test('the trap is self-consistent: its NTT round trips and matches its own schoolbook', () => {
    checkNttRoundTrip(trap);
    const a = randomPoly('self-a', 0);
    const b = randomPoly('self-b', 0);
    assert.deepEqual(trap.polyMulNtt(a, b), trap.polyMulSchoolbook(a, b), 'cyclic NTT agrees with cyclic schoolbook');
  });
  test('X^n == -1 check catches the cyclic wraparound', () => {
    expectCaught(checkXnIsMinusOne, trap, /X\^\(n-1\) \* X must be -1: coefficient 0 is 1, want 3328/);
  });
  test('oracle equivalence catches both trap multipliers', () => {
    expectCaught(checkSchoolbookMatchesOracle, trap, /schoolbook disagrees with negacyclic oracle/);
    expectCaught(checkNttMatchesOracle, trap, /NTT multiply disagrees with negacyclic oracle/);
  });
});
