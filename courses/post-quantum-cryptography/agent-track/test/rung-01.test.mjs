// Rung 1: noisy grid, centred binomial noise, 1-bit encode/decode.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { loadImpl, loadTrap, seedBytes, expectCaught } from './helpers.mjs';

const FILE = 'rung-01-lwe.mjs';
const { label, mod: impl } = await loadImpl(FILE);
const trap = await loadTrap(FILE);
const Q = 3329;

function bitsFromSeed(seed, L) {
  const bits = new Uint8Array(L);
  for (let j = 0; j < L; j++) bits[j] = (seed[j >> 3] >> (j & 7)) & 1;
  return bits;
}

function checkCBD(m) {
  const samples = m.sampleCBD(seedBytes('cbd'), 20000, 2);
  let sum = 0;
  let sq = 0;
  for (const x of samples) {
    assert.ok(x >= -2 && x <= 2, `CBD sample ${x} outside [-2, 2]`);
    sum += x;
    sq += x * x;
  }
  const mean = sum / samples.length;
  const variance = sq / samples.length - mean * mean;
  assert.ok(Math.abs(mean) < 0.05, `CBD mean ${mean} is not near 0`);
  assert.ok(Math.abs(variance - 1) < 0.08, `CBD variance ${variance} is not near eta/2 = 1`);
}

/** Round trip over many seeded messages; returns the number of flipped bits. */
function countRoundTripFlips(m, messages = 60) {
  const { pk, sk } = m.keygen(seedBytes('rt-key'));
  let flips = 0;
  for (let t = 0; t < messages; t++) {
    const bits = bitsFromSeed(seedBytes('rt-msg', t, 32), 256);
    const out = m.decrypt(sk, m.encrypt(pk, bits, seedBytes('rt-coins', t)));
    for (let j = 0; j < 256; j++) flips += out[j] === bits[j] ? 0 : 1;
  }
  return flips;
}

function checkRoundTrip(m) {
  const flips = countRoundTripFlips(m);
  assert.equal(flips, 0, `round trip flipped ${flips} of ${60 * 256} honest bits`);
}

/** Every noise value with |e| <= 831 (just under q/4) must decode back to the bit. */
function checkNoiseSweep(m) {
  for (const b of [0, 1]) {
    for (let e = -831; e <= 831; e++) {
      const got = m.decodeBit(((m.encodeBit(b) + e) % Q + Q) % Q);
      assert.equal(got, b, `noise sweep: bit ${b} with in-tolerance noise ${e} decoded as ${got}`);
    }
  }
}

function checkFarNoiseFlips(m) {
  // Past q/4 the bit is genuinely ambiguous: a correct decoder must flip, which proves the window is not too wide.
  assert.equal(m.decodeBit(m.encodeBit(0) + 900), 1, 'noise +900 on a 0 should land closer to q/2');
  assert.equal(m.decodeBit(m.encodeBit(1) + 900), 0, 'noise +900 on a 1 should land closer to q');
}

describe(`rung 1 properties: ${label}`, () => {
  test('CBD(eta=2) samples lie in [-2, 2] with mean ~0 and variance ~1', () => checkCBD(impl));
  test('encrypt/decrypt round trip: zero flips over 60 seeded messages', () => checkRoundTrip(impl));
  test('noise sweep: every |e| <= 831 decodes correctly for both bits', () => checkNoiseSweep(impl));
  test('noise beyond q/4 flips the bit (window is not too wide)', () => checkFarNoiseFlips(impl));
});

describe('rung 1 trap is caught (src/traps/rung-01-lwe.mjs)', () => {
  test('trap still samples CBD correctly (the bug is elsewhere)', () => checkCBD(trap));
  test('noise sweep catches the one-sided window', () => {
    const msg = expectCaught(checkNoiseSweep, trap, /bit 0 with in-tolerance noise -\d+ decoded as 1/);
    assert.match(msg, /noise -831 decoded/, 'the trap fails at the first swept negative noise value');
    assert.equal(trap.decodeBit(Q - 1), 1, 'trap reads 0 with noise -1 as a 1');
  });
  test('honest round trip flips a large share of bits under the trap', () => {
    const flips = countRoundTripFlips(trap);
    assert.ok(flips / (60 * 256) > 0.15, `trap flip rate ${flips / (60 * 256)} should be large`);
    expectCaught(checkRoundTrip, trap, /round trip flipped/);
  });
});
