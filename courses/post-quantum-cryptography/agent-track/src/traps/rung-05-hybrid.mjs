// Rung 5 TRAP (planted bug, same API as the reference): XOR combiner, nothing public bound.
// Original header: a hybrid X25519 + toy ML-KEM key schedule with HKDF-SHA256,
// shaped like a TLS 1.3 hybrid key share. Toy KEM from rung 3. Not production crypto.
import { createHash, createPrivateKey, createPublicKey, diffieHellman, hkdfSync } from 'node:crypto';
import * as kem from '../reference/rung-03-fo-kem.mjs';

export const LABEL = Buffer.from('pqc-agent-track hybrid v1');
const SALT = Buffer.from('pqc-agent-track salt');
const PKCS8_X25519 = Buffer.from('302e020100300506032b656e04220420', 'hex');

/** Deterministic X25519 key pair from a 32-byte seed (tests need reproducible keys). */
export function x25519FromSeed(seed) {
  if (seed.length !== 32) throw new Error('x25519FromSeed: seed must be 32 bytes');
  const privateKey = createPrivateKey({ key: Buffer.concat([PKCS8_X25519, seed]), format: 'der', type: 'pkcs8' });
  const spki = createPublicKey(privateKey).export({ format: 'der', type: 'spki' });
  return { privateKey, publicKey: spki.subarray(spki.length - 32) };
}

export function x25519Shared(privateKey, peerPublicRaw) {
  const spkiPrefix = Buffer.from('302a300506032b656e032100', 'hex');
  const publicKey = createPublicKey({ key: Buffer.concat([spkiPrefix, peerPublicRaw]), format: 'der', type: 'spki' });
  return diffieHellman({ privateKey, publicKey });
}

/** Hash of length-prefixed parts, so (ab, c) and (a, bc) can never collide. */
function bindingHash(parts) {
  const h = createHash('sha256');
  for (const p of parts) {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(p.length);
    h.update(len).update(p);
  }
  return h.digest();
}

/**
 * ikm = ss_x25519 || ss_kem, and info binds every public value of the handshake.
 * Node limits HKDF info to 1024 bytes, so the public values enter as one SHA-256 digest.
 */
export function combine({ ssX, ssKem }) {
  // TRAP: "mix the two secrets" by XOR, and leave the keys and ciphertext out of HKDF info.
  const ikm = Buffer.alloc(32);
  for (let i = 0; i < 32; i++) ikm[i] = ssX[i] ^ ssKem[i];
  return Buffer.from(hkdfSync('sha256', ikm, SALT, LABEL, 32));
}

export function clientStart(seed, transcript) {
  const x = x25519FromSeed(createHash('sha256').update('client-x').update(seed).digest());
  const k = kem.keygen(createHash('sha256').update('client-kem').update(seed).digest());
  return { state: { x, k, transcript }, hello: { pkX: x.publicKey, pkKem: k.pk } };
}

export function serverRespond(hello, seed, transcript) {
  const x = x25519FromSeed(createHash('sha256').update('server-x').update(seed).digest());
  const { ct, key: ssKem } = kem.encaps(hello.pkKem, createHash('sha256').update('server-m').update(seed).digest());
  const ssX = x25519Shared(x.privateKey, hello.pkX);
  const key = combine({ ssX, ssKem, pkXClient: hello.pkX, pkXServer: x.publicKey, pkKem: hello.pkKem, ctKem: ct, transcript });
  return { reply: { pkX: x.publicKey, ctKem: ct }, key };
}

export function clientFinish(state, reply) {
  const ssX = x25519Shared(state.x.privateKey, reply.pkX);
  const ssKem = kem.decaps(state.k.sk, reply.ctKem);
  return combine({
    ssX, ssKem, pkXClient: state.x.publicKey, pkXServer: reply.pkX, pkKem: state.k.pk, ctKem: reply.ctKem, transcript: state.transcript,
  });
}
