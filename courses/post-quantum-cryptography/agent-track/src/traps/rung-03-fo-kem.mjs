// Rung 3 TRAP (planted bug, same API as the reference): explicit rejection and an early-exit compare.
// Original header: an IND-CCA2 KEM from the rung 1 CPA scheme by the Fujisaki-Okamoto
// transform with implicit rejection. Toy parameters. Not production crypto.
import { createHash } from 'node:crypto';
import * as pke from '../reference/rung-01-lwe.mjs';

const CT_BYTES = (pke.N + pke.L) * 2;

export function H(...parts) {
  const h = createHash('sha256');
  for (const p of parts) h.update(p);
  return h.digest();
}

function packInts(arrays) {
  const total = arrays.reduce((n, a) => n + a.length, 0);
  const out = Buffer.alloc(total * 2);
  let at = 0;
  for (const a of arrays) {
    for (const x of a) at = out.writeUInt16LE(x, at);
  }
  return out;
}

function unpackInts(buf, offset, count) {
  const out = new Int32Array(count);
  for (let i = 0; i < count; i++) out[i] = buf.readUInt16LE(offset + 2 * i);
  return out;
}

export function serializeCt(ct) {
  return packInts([ct.u, ct.v]);
}

export function parseCt(bytes) {
  if (bytes.length !== CT_BYTES) throw new Error(`ciphertext must be ${CT_BYTES} bytes, got ${bytes.length}`);
  return { u: unpackInts(bytes, 0, pke.N), v: unpackInts(bytes, 2 * pke.N, pke.L) };
}

export function serializePk(pk) {
  return Buffer.concat([pk.seedA, packInts([pk.B])]);
}

export function parsePk(bytes) {
  return { seedA: bytes.subarray(0, 32), B: unpackInts(bytes, 32, pke.N * pke.L) };
}

function messageBits(m) {
  const bits = new Uint8Array(pke.L);
  for (let j = 0; j < pke.L; j++) bits[j] = (m[j >> 3] >> (j & 7)) & 1;
  return bits;
}

function bitsToMessage(bits) {
  const m = Buffer.alloc(pke.L / 8);
  for (let j = 0; j < pke.L; j++) m[j >> 3] |= bits[j] << (j & 7);
  return m;
}

function encryptDeterministic(pkBytes, h, m) {
  const coins = H(m, h); // coins depend only on the message and the public key
  return serializeCt(pke.encrypt(parsePk(pkBytes), messageBits(m), coins));
}

export function keygen(seed) {
  const { pk, sk } = pke.keygen(H(Buffer.from('pke'), seed));
  const pkBytes = serializePk(pk);
  return { pk: pkBytes, sk: { pkeSk: sk, pk: pkBytes, h: H(pkBytes), z: H(Buffer.from('z'), seed) } };
}

/** m is 32 bytes of fresh randomness. Returns the ciphertext and the 32-byte shared key. */
export function encaps(pkBytes, m) {
  if (m.length !== 32) throw new Error('encaps: m must be 32 bytes');
  const ct = encryptDeterministic(pkBytes, H(pkBytes), m);
  return { ct, key: H(m, ct) };
}

/** Compares every byte, with no early exit. Returns 1 if equal, else 0. Lengths are public. */
export function ctEqual(a, b) {
  if (a.length !== b.length) return 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return 0; // TRAP: stops at the first differing byte, so timing reveals where
  }
  return 1;
}

/** Returns a copy of a when flag is 1, else b, using a byte mask instead of a branch. */
export function ctSelect(flag, a, b) {
  const mask = -flag & 0xff;
  const out = Buffer.alloc(a.length);
  for (let i = 0; i < a.length; i++) out[i] = (a[i] & mask) | (b[i] & ~mask & 0xff);
  return out;
}

/** Always returns 32 bytes: the real key, or H(z || ct) when the re-encryption check fails. */
export function decaps(sk, ct) {
  const mPrime = bitsToMessage(pke.decrypt(sk.pkeSk, parseCt(ct)));
  const ctPrime = encryptDeterministic(sk.pk, sk.h, mPrime);
  if (!ctEqual(ct, ctPrime)) return null; // TRAP: "invalid ciphertext" is a signal an attacker can see
  return H(mPrime, ct);
}
