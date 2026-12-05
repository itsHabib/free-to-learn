// Rung 4: Fiat-Shamir with aborts. The rejection check on ||z||inf is what keeps s1 secret.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { loadImpl, loadTrap, seedBytes, expectCaught } from './helpers.mjs';

const FILE = 'rung-04-signature.mjs';
const { label, mod: impl } = await loadImpl(FILE);
const trap = await loadTrap(FILE);
const SIGNATURES = 400;

function collect(m, keyLabel) {
  const { pk, sk } = m.keygen(seedBytes(keyLabel));
  const sigs = [];
  for (let i = 0; i < SIGNATURES; i++) {
    const msg = Buffer.from(`message ${i}`);
    sigs.push({ msg, sig: m.sign(sk, msg, seedBytes(`${keyLabel}-rnd`, i)) });
  }
  return { pk, sk, sigs };
}

// ---- The attacker. It sees only public values: pk, messages and signatures (z, c). ----

/** Row i of the negacyclic matrix of c: (c*s)_i = sum_j C[i][j] * s[j]. */
function challengeMatrix(c, n) {
  const C = [];
  for (let i = 0; i < n; i++) {
    C.push(Array.from({ length: n }, (_, j) => (i >= j ? c[i - j] : -c[i - j + n])));
  }
  return C;
}

/** Least squares on z = y + C*s1: accumulate C^T C and C^T z over all signatures. */
function normalEquations(sigs, n) {
  const M = Array.from({ length: n }, () => new Array(n).fill(0));
  const v = new Array(n).fill(0);
  for (const { sig } of sigs) {
    const C = challengeMatrix(sig.c, n);
    for (let i = 0; i < n; i++) addRow(M, v, C[i], sig.z[i]);
  }
  return { M, v };
}

function addRow(M, v, row, zi) {
  for (let j = 0; j < row.length; j++) {
    v[j] += row[j] * zi;
    for (let k = 0; k < row.length; k++) M[j][k] += row[j] * row[k];
  }
}

/** Gaussian elimination with partial pivoting. */
function solve(M, v) {
  const n = v.length;
  const A = M.map((row, i) => [...row, v[i]]);
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let r = col + 1; r < n; r++) if (Math.abs(A[r][col]) > Math.abs(A[pivot][col])) pivot = r;
    [A[col], A[pivot]] = [A[pivot], A[col]];
    for (let r = 0; r < n; r++) eliminate(A, r, col);
  }
  return A.map((row, i) => row[n] / row[i]);
}

function eliminate(A, r, col) {
  if (r === col) return;
  const f = A[r][col] / A[col][col];
  for (let k = col; k < A[r].length; k++) A[r][k] -= f * A[col][k];
}

function recoverS1(publicKey, sigs, eta) {
  const n = sigs[0].sig.z.length;
  const { M, v } = normalEquations(sigs, n);
  return solve(M, v).map((x) => Math.max(-eta, Math.min(eta, Math.round(x))));
}

// ---- Scoring (the test, not the attacker, compares against the secret). ----

function matchRate(guess, s1) {
  return guess.filter((x, i) => x === s1[i]).length / s1.length;
}

/** Share of the nonzero secret coefficients recovered. Guessing all zeros scores 0 here; random guessing ~1/3. */
function nonzeroRate(guess, s1) {
  const idx = s1.map((x, i) => (x === 0 ? -1 : i)).filter((i) => i >= 0);
  if (idx.length === 0) return 0;
  return idx.filter((i) => guess[i] === s1[i]).length / idx.length;
}

function attack(m, keyLabel) {
  const { pk, sk, sigs } = collect(m, keyLabel);
  const guess = recoverS1(pk, sigs, m.ETA);
  const rate = matchRate(guess, sk.s1);
  return { rate, exact: rate === 1, nonzero: nonzeroRate(guess, sk.s1), guess, s1: sk.s1 };
}

const REF = collect(impl, 'sig-key');

function checkVerifies(m, data) {
  for (const { msg, sig } of data.sigs.slice(0, 100)) assert.ok(m.verify(data.pk, msg, sig), 'honest signature failed to verify');
  const { msg, sig } = data.sigs[0];
  assert.equal(m.verify(data.pk, Buffer.from('other message'), sig), false, 'signature verified for a different message');
  assert.equal(m.verify(data.pk, msg, { z: sig.z, c: sig.c.map((x) => -x) }), false, 'signature verified with a negated challenge');
}

function checkNormBound(m, data) {
  const bound = m.GAMMA1 - m.BETA;
  for (const { sig } of data.sigs) {
    const norm = Math.max(...sig.z.map(Math.abs));
    assert.ok(norm < bound, `signature z has infinity norm ${norm}, must be below gamma1 - beta = ${bound}`);
  }
  const loud = { z: data.sigs[0].sig.z.map(() => bound), c: data.sigs[0].sig.c };
  assert.equal(m.verify(data.pk, data.sigs[0].msg, loud), false, 'verify accepted z at the norm bound');
}

function checkNoKeyRecovery(m, keyLabel) {
  const { rate, exact, nonzero, guess, s1 } = attack(m, keyLabel);
  const leaked = exact || rate >= 0.6 || nonzero >= 0.6;
  assert.ok(!leaked, `400 signatures leaked s1: attack matched ${Math.round(rate * 100)}% (nonzero ${Math.round(nonzero * 100)}%; guess ${guess}, s1 ${s1})`);
}

describe(`rung 4 properties: ${label}`, () => {
  test('honest signatures verify; wrong message or challenge fails', () => checkVerifies(impl, REF));
  test('every z satisfies ||z||inf < gamma1 - beta, and verify enforces it', () => checkNormBound(impl, REF));
  test('least-squares attack on 400 signatures stays near chance', () => checkNoKeyRecovery(impl, 'sig-key'));
});

describe('rung 4 trap is caught (src/traps/rung-04-signature.mjs)', () => {
  const TRAP = collect(trap, 'sig-key');
  test('the trap signs and verifies its own signatures (why a demo looks fine)', () => checkVerifies(trap, TRAP));
  test('norm-bound check catches the missing rejection', () => {
    expectCaught((m) => checkNormBound(m, TRAP), trap, /infinity norm \d+, must be below gamma1 - beta = 8/);
  });
  test('the same attack recovers s1 exactly from 400 trap signatures', () => {
    const res = attack(trap, 'sig-key');
    assert.ok(res.exact, `attack on the trap matched only ${res.rate}`);
    expectCaught((m) => checkNoKeyRecovery(m, 'sig-key'), trap, /leaked s1: attack matched 100%/);
  });
  test('the attack holds across five more trap keys and fails on the same keys without the trap', () => {
    for (let k = 0; k < 5; k++) {
      assert.ok(attack(trap, `extra-key-${k}`).rate >= 0.95, `trap key ${k}: attack below 95%`);
      const ref = attack(impl, `extra-key-${k}`);
      assert.ok(!ref.exact && ref.nonzero < 0.6, `${label} key ${k}: attack recovered ${ref.nonzero} of nonzero coefficients`);
    }
  });
});
