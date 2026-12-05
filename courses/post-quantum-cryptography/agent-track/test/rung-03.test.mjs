// Rung 3: Fujisaki-Okamoto transform with implicit rejection and constant-time compare/select.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { loadImpl, loadTrap, seedBytes, seededInts, expectCaught } from './helpers.mjs';

const FILE = 'rung-03-fo-kem.mjs';
const { label, mod: impl } = await loadImpl(FILE);
const trap = await loadTrap(FILE);

const sha256 = (...parts) => parts.reduce((h, p) => h.update(p), createHash('sha256')).digest();

function setup(m) {
  const { pk, sk } = m.keygen(seedBytes('kem-key'));
  const { ct, key } = m.encaps(pk, seedBytes('kem-m'));
  return { pk, sk, ct, key };
}

function tampered(ct, index) {
  const copy = Buffer.from(ct);
  copy[index] ^= 0x01;
  return copy;
}

const TAMPER_AT = seededInts('tamper', 20, 640);

/** What an attacker sees from one decapsulation: a 32-byte key, or something else. */
function observe(m, sk, ct) {
  try {
    const out = m.decaps(sk, ct);
    return Buffer.isBuffer(out) && out.length === 32 ? 'key32' : `other:${out === null ? 'null' : typeof out}`;
  } catch (err) {
    return `throw:${err.message}`;
  }
}

function checkHonestAgreement(m) {
  for (let t = 0; t < 8; t++) {
    const { pk, sk } = m.keygen(seedBytes('agree-key', t));
    const { ct, key } = m.encaps(pk, seedBytes('agree-m', t));
    assert.equal(key.length, 32, 'encaps key must be 32 bytes');
    assert.deepEqual(m.decaps(sk, ct), key, `honest decaps disagrees with encaps (seed ${t})`);
  }
}

function checkImplicitRejection(m) {
  const { sk, ct, key } = setup(m);
  for (const index of TAMPER_AT) {
    const bad = tampered(ct, index);
    const out = m.decaps(sk, bad);
    assert.ok(Buffer.isBuffer(out) && out.length === 32, `tampered byte ${index}: decaps returned ${out === null ? 'null' : typeof out}, want 32 bytes`);
    assert.notDeepEqual(out, key, `tampered byte ${index}: got the honest key`);
    assert.deepEqual(out, sha256(sk.z, bad), `tampered byte ${index}: key is not H(z || ct')`);
  }
}

/** A chosen-ciphertext attacker learns nothing if every output has the same shape. */
function checkNoOracleSignal(m) {
  const { sk, ct } = setup(m);
  const seen = new Set([observe(m, sk, ct)]);
  for (const index of TAMPER_AT) seen.add(observe(m, sk, tampered(ct, index)));
  assert.deepEqual([...seen], ['key32'], `decaps output shape leaks validity: saw ${[...seen].join(', ')}`);
}

function countingView(bytes, counter) {
  return new Proxy(Array.from(bytes), {
    get(target, prop) {
      if (typeof prop === 'string' && /^\d+$/.test(prop)) counter.reads += 1;
      return target[prop];
    },
  });
}

function readsFor(m, diffIndex) {
  const a = Buffer.alloc(64, 7);
  const b = Buffer.from(a);
  b[diffIndex] ^= 0xff;
  const counter = { reads: 0 };
  const result = m.ctEqual(countingView(a, counter), countingView(b, counter));
  assert.equal(result, 0, 'ctEqual must report unequal inputs as 0');
  return counter.reads;
}

function checkNoEarlyExit(m) {
  const first = readsFor(m, 0);
  const last = readsFor(m, 63);
  assert.equal(first, last, `ctEqual read ${first} bytes when byte 0 differed but ${last} when byte 63 differed`);
  assert.equal(first, 128, `ctEqual should read all 2 x 64 bytes, read ${first}`);
}

function checkSelect(m) {
  const a = Buffer.alloc(32, 0xaa);
  const b = Buffer.alloc(32, 0x55);
  assert.deepEqual(m.ctSelect(1, a, b), a, 'ctSelect(1, a, b) must be a');
  assert.deepEqual(m.ctSelect(0, a, b), b, 'ctSelect(0, a, b) must be b');
  assert.equal(m.ctEqual(a, Buffer.from(a)), 1, 'ctEqual on equal inputs must be 1');
}

describe(`rung 3 properties: ${label}`, () => {
  test('honest encaps/decaps agree for 8 seeded key pairs', () => checkHonestAgreement(impl));
  test('tampered ciphertexts yield H(z || ct\'), never null, never the honest key', () => checkImplicitRejection(impl));
  test('chosen-ciphertext oracle: every output is a 32-byte key', () => checkNoOracleSignal(impl));
  test('ctEqual reads every byte whether the difference is first or last', () => checkNoEarlyExit(impl));
  test('ctSelect picks by mask, ctEqual returns 1 for equal inputs', () => checkSelect(impl));
});

describe('rung 3 trap is caught (src/traps/rung-03-fo-kem.mjs)', () => {
  test('the trap still agrees on honest ciphertexts (why a demo looks fine)', () => checkHonestAgreement(trap));
  test('implicit-rejection check catches the null return', () => {
    expectCaught(checkImplicitRejection, trap, /decaps returned null, want 32 bytes/);
  });
  test('oracle check sees a distinguishable signal for tampered ciphertexts', () => {
    const { sk, ct } = setup(trap);
    const signals = TAMPER_AT.map((i) => observe(trap, sk, tampered(ct, i)));
    assert.equal(signals.filter((s) => s !== 'key32').length, TAMPER_AT.length, 'every tampered query leaks under the trap');
    expectCaught(checkNoOracleSignal, trap, /leaks validity: saw key32, other:null/);
  });
  test('read-count check catches the early exit', () => {
    assert.equal(readsFor(trap, 0), 2, 'trap stops after the first pair of bytes');
    expectCaught(checkNoEarlyExit, trap, /read 2 bytes when byte 0 differed but 128/);
  });
});
