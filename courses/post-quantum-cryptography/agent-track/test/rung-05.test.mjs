// Rung 5: hybrid X25519 + toy ML-KEM key schedule with HKDF. Both secrets in, every public value bound.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { loadImpl, loadTrap, seedBytes, expectCaught } from './helpers.mjs';

const FILE = 'rung-05-hybrid.mjs';
const { label, mod: impl } = await loadImpl(FILE);
const trap = await loadTrap(FILE);
const TRANSCRIPT = Buffer.from('ClientHello: x25519+toy-mlkem | ServerHello: x25519+toy-mlkem');

function handshake(m, i = 0) {
  const { state, hello } = m.clientStart(seedBytes('client', i), TRANSCRIPT);
  const { reply, key: serverKey } = m.serverRespond(hello, seedBytes('server', i), TRANSCRIPT);
  return { clientKey: m.clientFinish(state, reply), serverKey, hello, reply };
}

/** Synthetic combiner inputs with the right lengths, all from seeds. */
function baseInputs() {
  return {
    ssX: seedBytes('ssX'),
    ssKem: seedBytes('ssKem'),
    pkXClient: seedBytes('pkXc'),
    pkXServer: seedBytes('pkXs'),
    pkKem: seedBytes('pkKem', 0, 1200),
    ctKem: seedBytes('ctKem', 0, 640),
    transcript: TRANSCRIPT,
  };
}

function flipped(buf) {
  const copy = Buffer.from(buf);
  copy[copy.length - 1] ^= 0x01;
  return copy;
}

function checkAgreement(m) {
  for (let i = 0; i < 3; i++) {
    const { clientKey, serverKey } = handshake(m, i);
    assert.equal(clientKey.length, 32, 'derived key must be 32 bytes');
    assert.deepEqual(clientKey, serverKey, `client and server keys differ (handshake ${i})`);
  }
  assert.notDeepEqual(handshake(m, 0).clientKey, handshake(m, 1).clientKey, 'two handshakes gave the same key');
}

function checkBothSecretsUsed(m) {
  const base = baseInputs();
  const key = m.combine(base);
  assert.notDeepEqual(m.combine({ ...base, ssX: flipped(base.ssX) }), key, 'key ignores the X25519 secret');
  assert.notDeepEqual(m.combine({ ...base, ssKem: flipped(base.ssKem) }), key, 'key ignores the KEM secret');
}

function checkBinding(m) {
  const base = baseInputs();
  const key = m.combine(base);
  for (const field of ['pkXClient', 'pkXServer', 'pkKem', 'ctKem', 'transcript']) {
    assert.notDeepEqual(m.combine({ ...base, [field]: flipped(base[field]) }), key, `changing ${field} did not change the key`);
  }
}

/**
 * KEM substitution: on the wire the attacker swaps the client's KEM public key and the ciphertext for
 * a pair of its own that decapsulates to the same secret the other side holds. The parties now
 * disagree about what was sent. A bound key schedule must notice, so the keys must differ.
 */
function checkSubstitution(m) {
  const honest = handshake(m, 7);
  const base = { ...baseInputs(), pkKem: honest.hello.pkKem, ctKem: honest.reply.ctKem };
  const swapped = { ...base, pkKem: seedBytes('attacker-pkKem', 0, honest.hello.pkKem.length), ctKem: seedBytes('attacker-ct', 0, 640) };
  assert.notDeepEqual(m.combine(swapped), m.combine(base), 'swapped KEM key and ciphertext left the derived key unchanged');
}

/** If ss_kem can be made equal to ss_x25519, an XOR combiner feeds HKDF all zeros: one key for everyone. */
function checkNoCollapse(m) {
  const a = seedBytes('collapse-a');
  const b = seedBytes('collapse-b');
  const k1 = m.combine({ ...baseInputs(), ssX: a, ssKem: a });
  const k2 = m.combine({ ...baseInputs(), ssX: b, ssKem: b, pkXClient: seedBytes('other-pkXc') });
  assert.notDeepEqual(k1, k2, 'two different sessions with ss_kem = ss_x25519 derived the same key');
}

describe(`rung 5 properties: ${label}`, () => {
  test('client and server derive the same 32-byte key', () => checkAgreement(impl));
  test('changing either shared secret changes the key', () => checkBothSecretsUsed(impl));
  test('changing pk_x (client or server), pk_kem, ct_kem or the transcript changes the key', () => checkBinding(impl));
  test('KEM substitution on the wire changes the key', () => checkSubstitution(impl));
  test('equal secrets do not collapse to one shared key', () => checkNoCollapse(impl));
});

describe('rung 5 trap is caught (src/traps/rung-05-hybrid.mjs)', () => {
  test('the trap completes honest handshakes and uses both secrets (why a demo looks fine)', () => {
    checkAgreement(trap);
    checkBothSecretsUsed(trap);
  });
  test('binding check catches the missing public values', () => {
    expectCaught(checkBinding, trap, /changing pkXClient did not change the key/);
  });
  test('substitution check: the trap accepts a swapped KEM key and ciphertext', () => {
    expectCaught(checkSubstitution, trap, /swapped KEM key and ciphertext left the derived key unchanged/);
  });
  test('collapse check: the trap gives two sessions one key, equal to a public constant', () => {
    expectCaught(checkNoCollapse, trap, /derived the same key/);
    const zeros = Buffer.alloc(32);
    const publicConstant = trap.combine({ ...baseInputs(), ssX: zeros, ssKem: zeros });
    const a = seedBytes('collapse-a');
    assert.deepEqual(trap.combine({ ...baseInputs(), ssX: a, ssKem: a }), publicConstant, 'anyone can compute the collapsed trap key');
    assert.notDeepEqual(impl.combine({ ...baseInputs(), ssX: a, ssKem: a }), publicConstant, `${label} key must not equal the zero-input key`);
  });
});
