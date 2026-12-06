// Hybrid key exchange: a classical Diffie-Hellman share and a toy lattice KEM run side by side,
// and one key schedule turns both secrets plus the handshake transcript into a session key.
// Teaching parameters only (61-bit DH prime, 32-coefficient ring mod 3329). Not production crypto.
//
// Scope: the confirm tag shows that the server holds both shared secrets for this exact transcript
// (possession confirmation). Nothing here proves who the server is; a real protocol adds a
// certificate and a signature over the transcript for that. This toy combiner writes the classical
// secret first; the X25519MLKEM768 group puts the lattice (ML-KEM) part first instead.
//
// Wire layout (lengths in bytes):
//   client hello: "CH1" | nonce 16 | group count 1 | group ids, 1 each | DH share 8 | KEM public key 80
//   server hello: "SH1" | nonce 16 | chosen group 1 | DH share 8 | KEM ciphertext 128 (hybrid only) | confirm tag 32
import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const GROUP_CLASSIC = 0x01; // Diffie-Hellman only
export const GROUP_HYBRID = 0x11;  // Diffie-Hellman plus lattice KEM
const Q = 3329;
const DEG = 32;
const HALF_Q = 1665;
const DH_PRIME = (1n << 61n) - 1n;
const DH_BASE = 3n;
const PK_BYTES = 16 + 2 * DEG;
const CT_BYTES = 4 * DEG;
const SERVER_FIXED = 28; // magic 3 + nonce 16 + group 1 + DH share 8

function sha(...parts) {
  const h = createHash("sha256");
  for (const part of parts) h.update(part);
  return h.digest();
}

function mac(key, ...parts) {
  const h = createHmac("sha256", key);
  for (const part of parts) h.update(part);
  return h.digest();
}

/** Deterministic byte stream built out of SHA-256(label/counter/ | seed) blocks. */
function stream(seed, label, length) {
  const blocks = [];
  for (let i = 0; i * 32 < length; i++) blocks.push(sha(`${label}/${i}/`, seed));
  return Buffer.concat(blocks).subarray(0, length);
}

const canon = (x) => ((x % Q) + Q) % Q;

/** 32 coefficients in {-1, 0, 1}. */
function smallPoly(seed, label) {
  return Array.from(stream(seed, label, DEG), (byte) => (byte % 3) - 1);
}

function uniformPoly(seed) {
  const bytes = stream(seed, "uniform", 2 * DEG);
  return Array.from({ length: DEG }, (_, i) => bytes.readUInt16LE(2 * i) % Q);
}

/** Product in Z_q[X]/(X^32 + 1): a term that wraps past degree 31 comes back negated. */
function ringMul(a, b) {
  const out = new Array(DEG).fill(0);
  for (let i = 0; i < DEG; i++) {
    for (let j = 0; j < DEG; j++) {
      const k = i + j;
      if (k < DEG) out[k] += a[i] * b[j];
      else out[k - DEG] -= a[i] * b[j];
    }
  }
  return out.map(canon);
}

function packPoly(poly) {
  const out = Buffer.alloc(2 * DEG);
  poly.forEach((x, i) => out.writeUInt16LE(canon(x), 2 * i));
  return out;
}

function unpackPoly(buf, offset) {
  return Array.from({ length: DEG }, (_, i) => buf.readUInt16LE(offset + 2 * i) % Q);
}

/** Public key = 16-byte seed for a, then b = a*s + e. The holder keeps s and a private 32-byte value z. */
function kemKeygen(seed) {
  const aSeed = stream(seed, "kem-a", 16);
  const s = smallPoly(seed, "kem-s");
  const e = smallPoly(seed, "kem-e");
  const b = ringMul(uniformPoly(aSeed), s).map((x, i) => x + e[i]);
  const pk = Buffer.concat([aSeed, packPoly(b)]);
  return { pk, sk: { s, pk, z: stream(seed, "kem-z", 32) } };
}

/** Encrypt the 4-byte message m under pk. Every random choice is derived out of (m, pk), so it can be redone. */
function kemEncrypt(pk, m) {
  const coins = sha("kem-coins", m, pk);
  const r = smallPoly(coins, "r");
  const e1 = smallPoly(coins, "e1");
  const e2 = smallPoly(coins, "e2");
  const bit = (i) => (m[i >> 3] >> (i & 7)) & 1;
  const u = ringMul(uniformPoly(pk.subarray(0, 16)), r).map((x, i) => x + e1[i]);
  const v = ringMul(unpackPoly(pk, 16), r).map((x, i) => x + e2[i] + bit(i) * HALF_Q);
  return Buffer.concat([packPoly(u), packPoly(v)]);
}

function kemEncapsulate(pk, m) {
  const ct = kemEncrypt(pk, m);
  return { ct, secret: sha("kem-shared", m, ct) };
}

/**
 * 1 when the two byte strings are identical, 0 otherwise. Every byte is read and folded into one
 * accumulator, so the loop never stops at the first difference. (JavaScript gives no hard timing
 * guarantee; this shows the shape a constant-time comparison must have.)
 */
function ctEqual(redone, received) {
  let folded = redone.length ^ received.length;
  for (let at = 0; at < redone.length; at++) folded |= redone[at] ^ received[at];
  return (folded - 1) >>> 31;
}

/** Keeps `onMatch` when flag is 1 and `onMismatch` when flag is 0 by masking bytes, with no branch on the flag. */
function ctSelect(flag, onMatch, onMismatch) {
  const keep = -flag & 0xff;
  const drop = keep ^ 0xff;
  return Buffer.from(onMatch.map((byte, at) => (byte & keep) | (onMismatch[at] & drop)));
}

/** Recover the message, redo the encryption, and compare it with the bytes that arrived. */
export function kemDecapsulate(sk, ct) {
  const su = ringMul(sk.s, unpackPoly(ct, 0));
  const v = unpackPoly(ct, 2 * DEG);
  const m = Buffer.alloc(DEG / 8);
  for (let i = 0; i < DEG; i++) {
    const x = canon(v[i] - su[i]);
    if (4 * x > Q && 4 * x < 3 * Q) m[i >> 3] |= 1 << (i & 7);
  }
  const redone = kemEncrypt(sk.pk, m);
  const accepted = sha("kem-shared", m, ct);
  const fallback = sha("kem-reject", sk.z, ct);
  // The match flag is secret. Both keys are always computed and the flag only ever feeds a byte mask.
  return ctSelect(ctEqual(redone, ct), accepted, fallback);
}

function modPow(base, exponent) {
  let result = 1n;
  let b = base % DH_PRIME;
  for (let e = exponent; e > 0n; e >>= 1n) {
    if (e & 1n) result = (result * b) % DH_PRIME;
    b = (b * b) % DH_PRIME;
  }
  return result;
}

function u64(value) {
  const out = Buffer.alloc(8);
  out.writeBigUInt64BE(value);
  return out;
}

const scalarOf = (seed) => BigInt("0x" + stream(seed, "dh-scalar", 7).toString("hex")) + 2n;

/** A peer share must be a real group element: 0, 1 and p - 1 would force a predictable secret. */
function readShare(bytes) {
  const share = bytes.readBigUInt64BE(0);
  return share >= 2n && share < DH_PRIME - 1n ? share : null;
}

function framed(bytes) {
  const head = Buffer.alloc(2);
  head.writeUInt16BE(bytes.length);
  return Buffer.concat([head, bytes]);
}

function parseClientHello(wire) {
  if (wire.length < 20 || wire.subarray(0, 3).toString() !== "CH1") throw new RangeError("malformed client hello");
  const keysAt = 20 + wire[19];
  if (wire.length !== keysAt + 8 + PK_BYTES) throw new RangeError("malformed client hello");
  return {
    nonce: wire.subarray(3, 19),
    groups: [...wire.subarray(20, keysAt)],
    dhShare: wire.subarray(keysAt, keysAt + 8),
    kemPk: wire.subarray(keysAt + 8),
  };
}

/**
 * One byte string holding both shared secrets, fed to the key schedule. A real handshake always passes
 * 8 classical bytes and 0 or 32 lattice bytes, so plain concatenation would not collide there; the
 * 2-byte lengths keep this helper unambiguous for inputs of any length and match the published layout.
 */
export function combineSecrets(classical, lattice) {
  return Buffer.concat([framed(classical), framed(lattice)]);
}

/** Digest of what each side saw during the handshake, up to but not including the confirm tag. */
function transcriptHash(clientWire, serverCore) {
  return sha("ftl-hybrid-v1", framed(clientWire), framed(serverCore));
}

function scheduleKeys(clientWire, serverCore, classical, lattice) {
  const master = mac(transcriptHash(clientWire, serverCore), combineSecrets(classical, lattice));
  return { sessionKey: mac(master, "ftl hybrid session"), confirm: mac(master, "ftl hybrid confirm") };
}

/** Client step 1: offer groups in preference order plus one DH share and one KEM public key. */
export function buildClientHello(seed, offeredGroups) {
  const dhScalar = scalarOf(seed);
  const kem = kemKeygen(seed);
  const wire = Buffer.concat([
    Buffer.from("CH1"),
    stream(seed, "client-nonce", 16),
    Buffer.from([offeredGroups.length, ...offeredGroups]),
    u64(modPow(DH_BASE, dhScalar)),
    kem.pk,
  ]);
  return { wire, state: { helloWire: wire, offered: [...offeredGroups], dhScalar, kemSk: kem.sk } };
}

/** Server step: pick the first supported group the client offered, answer with shares and a confirm tag. */
export function respondServerHybrid(clientWire, serverSeed, supportedGroups) {
  const hello = parseClientHello(clientWire);
  const group = supportedGroups.find((g) => hello.groups.includes(g));
  const peer = readShare(hello.dhShare);
  if (group === undefined || peer === null) throw new RangeError("client hello cannot be answered");
  const dhScalar = scalarOf(serverSeed);
  let kemCt = Buffer.alloc(0);
  let lattice = Buffer.alloc(0);
  if (group === GROUP_HYBRID) {
    const capsule = kemEncapsulate(hello.kemPk, stream(serverSeed, "kem-message", DEG / 8));
    kemCt = capsule.ct;
    lattice = capsule.secret;
  }
  const core = Buffer.concat([
    Buffer.from("SH1"),
    stream(serverSeed, "server-nonce", 16),
    Buffer.from([group]),
    u64(modPow(DH_BASE, dhScalar)),
    kemCt,
  ]);
  const keys = scheduleKeys(clientWire, core, u64(modPow(peer, dhScalar)), lattice);
  return { wire: Buffer.concat([core, keys.confirm]), group, sessionKey: keys.sessionKey };
}

function refuse(error) {
  return { ok: false, error, group: null, sessionKey: null };
}

/** Client step 2: rebuild both secrets, rerun the key schedule, and accept only if the confirm tag matches. */
export function finalizeClientSession(state, serverWire) {
  const coreLength = serverWire.length - 32;
  if (coreLength < SERVER_FIXED || serverWire.subarray(0, 3).toString() !== "SH1") return refuse("handshake_failed");
  const core = serverWire.subarray(0, coreLength);
  const group = core[19];
  const peer = readShare(core.subarray(20, SERVER_FIXED));
  const wantLength = SERVER_FIXED + (group === GROUP_HYBRID ? CT_BYTES : 0);
  if (!state.offered.includes(group) || peer === null || coreLength !== wantLength) return refuse("handshake_failed");
  const classical = u64(modPow(peer, state.dhScalar));
  const lattice = group === GROUP_HYBRID ? kemDecapsulate(state.kemSk, core.subarray(SERVER_FIXED)) : Buffer.alloc(0);
  const keys = scheduleKeys(state.helloWire, core, classical, lattice);
  if (!timingSafeEqual(keys.confirm, serverWire.subarray(coreLength))) return refuse("handshake_failed");
  return { ok: true, error: null, group, sessionKey: keys.sessionKey };
}
