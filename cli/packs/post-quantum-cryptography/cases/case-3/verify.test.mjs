import test from "node:test";
import assert from "node:assert/strict";
import { createHash, createHmac, randomInt } from "node:crypto";
import {
  GROUP_CLASSIC,
  GROUP_HYBRID,
  buildClientHello,
  respondServerHybrid,
  finalizeClientSession,
  combineSecrets,
  kemDecapsulate,
} from "./solution.mjs";

const BOTH = [GROUP_HYBRID, GROUP_CLASSIC];
const FAILURE = { ok: false, error: "handshake_failed", group: null, sessionKey: null };
const CLIENT_BYTES = 3 + 16 + 1 + 2 + 8 + 80;
const SERVER_FIXED = 28;
const CT_BYTES = 128;
const TAG_BYTES = 32;

const seedOf = (label, n) => createHash("sha256").update(`${label}:${n}`).digest();
const digest = (...parts) => parts.reduce((h, p) => h.update(p), createHash("sha256")).digest();
const hmac = (key, data) => createHmac("sha256", key).update(data).digest();

function handshake(n, offered = BOTH, supported = BOTH) {
  const client = buildClientHello(seedOf("client", n), offered);
  const server = respondServerHybrid(client.wire, seedOf("server", n), supported);
  return { client, server, result: finalizeClientSession(client.state, server.wire) };
}

/** Test-owned framing: 2-byte big-endian length, then the bytes. */
function frame(bytes) {
  const head = Buffer.alloc(2);
  head.writeUInt16BE(bytes.length);
  return Buffer.concat([head, bytes]);
}

/** Test-owned modular exponentiation in the 61-bit Diffie-Hellman field. */
const PRIME = 2n ** 61n - 1n;
function oraclePow(base, exponent) {
  let result = 1n;
  let b = base % PRIME;
  for (let e = exponent; e > 0n; e >>= 1n) {
    if (e & 1n) result = (result * b) % PRIME;
    b = (b * b) % PRIME;
  }
  const out = Buffer.alloc(8);
  out.writeBigUInt64BE(result);
  return out;
}

/** Test-owned lattice decryption: message bit k is the rounded coefficient k of v - s*u in Z_3329[X]/(X^32 + 1). */
function oracleLattice(sk, ct) {
  const coeff = (at) => ct.readUInt16LE(at) % 3329;
  const m = Buffer.alloc(4);
  for (let k = 0; k < 32; k++) {
    let acc = coeff(64 + 2 * k);
    for (let i = 0; i < 32; i++) {
      const j = (k - i + 32) % 32;
      acc -= (i + j === k ? 1 : -1) * sk.s[i] * coeff(2 * j);
    }
    const x = ((acc % 3329) + 3329) % 3329;
    if (4 * x > 3329 && 4 * x < 9987) m[k >> 3] |= 1 << (k & 7);
  }
  return digest("kem-shared", m, ct);
}

/** Test-owned key schedule: full framed transcript keys an HMAC over both framed secrets, classical first. */
function oracleKeys(clientWire, serverWire, classical, lattice) {
  const core = serverWire.subarray(0, serverWire.length - TAG_BYTES);
  const transcript = digest("ftl-hybrid-v1", frame(clientWire), frame(core));
  const master = hmac(transcript, Buffer.concat([frame(classical), frame(lattice)]));
  return { sessionKey: hmac(master, "ftl hybrid session"), confirm: hmac(master, "ftl hybrid confirm") };
}

/** What an on-path editor does: rewrite the offered-group list, leave every key share alone. */
function withGroups(wire, groups) {
  const count = wire[19];
  return Buffer.concat([wire.subarray(0, 19), Buffer.from([groups.length, ...groups]), wire.subarray(20 + count)]);
}

function flipBit(bytes, bitIndex) {
  const out = Buffer.from(bytes);
  out[bitIndex >> 3] ^= 1 << (bitIndex & 7);
  return out;
}

test("[INV-1] honest hybrid and classical-only handshakes confirm and both ends hold the same 32-byte session key", () => {
  const seen = new Set();
  for (let n = 0; n < 6; n++) {
    const { client, server, result } = handshake(n);
    assert.equal(client.wire.length, CLIENT_BYTES, "client hello length");
    assert.equal(server.wire.length, SERVER_FIXED + CT_BYTES + TAG_BYTES, "hybrid server hello length");
    assert.equal(server.group, GROUP_HYBRID, "server prefers the hybrid group when the client offers it");
    assert.equal(result.ok, true, `honest hybrid handshake ${n} must confirm`);
    assert.equal(result.error, null);
    assert.equal(result.group, GROUP_HYBRID);
    assert.equal(result.sessionKey.length, 32);
    assert.deepEqual(result.sessionKey, server.sessionKey, "client and server keys differ");
    seen.add(result.sessionKey.toString("hex"));
  }
  assert.equal(seen.size, 6, "different seeds must give different session keys");
  for (const [n, offered, supported] of [[20, BOTH, [GROUP_CLASSIC]], [21, [GROUP_CLASSIC], BOTH], [22, [GROUP_CLASSIC, GROUP_HYBRID], [GROUP_CLASSIC]]]) {
    const { server, result } = handshake(n, offered, supported);
    assert.equal(server.wire.length, SERVER_FIXED + TAG_BYTES, "classical-only server hello carries no ciphertext");
    assert.equal(result.ok, true, "an honest classical-only peer must still be able to connect");
    assert.equal(result.group, GROUP_CLASSIC);
    assert.deepEqual(result.sessionKey, server.sessionKey);
  }
});

// Real handshakes always pass 8 classical bytes and 0 or 32 lattice bytes, and plain concatenation
// cannot collide across those. This test checks the helper's variable-length framing: with inputs of
// any length, the 2-byte prefixes are what keep two different splits of one byte stream apart.
test("[INV-2] combineSecrets frames the classical then the lattice secret behind 2-byte lengths, so variable-length inputs cannot collide", () => {
  for (let t = 0; t < 14; t++) {
    const classical = seedOf("classical", t).subarray(0, 1 + ((t * 5) % 11));
    const lattice = seedOf("lattice", t).subarray(0, (t * 7) % 33);
    assert.deepEqual(combineSecrets(classical, lattice), Buffer.concat([frame(classical), frame(lattice)]), `layout for pair ${t}`);
  }
  const a = seedOf("pair", 1).subarray(0, 8);
  const b = seedOf("pair", 2);
  const joined = Buffer.concat([a, b]);
  assert.notDeepEqual(combineSecrets(joined.subarray(0, 9), joined.subarray(9)), combineSecrets(a, b), "moving the boundary by one byte must change the output");
  assert.notDeepEqual(combineSecrets(joined, Buffer.alloc(0)), combineSecrets(a, b), "an absent lattice secret must not look like a longer classical one");
  assert.notDeepEqual(combineSecrets(b, b.subarray(0, 8)), combineSecrets(b.subarray(0, 8), b), "order of the two secrets is fixed");
});

test("[INV-3] a client hello edited in transit never ends in a confirmed session, above all when the hybrid group is stripped", () => {
  for (let n = 0; n < 5; n++) {
    const client = buildClientHello(seedOf("client", 100 + n), BOTH);
    const stripped = withGroups(client.wire, [GROUP_CLASSIC]);
    const server = respondServerHybrid(stripped, seedOf("server", 100 + n), BOTH);
    assert.equal(server.group, GROUP_CLASSIC, "the server only ever saw the classical group");
    const result = finalizeClientSession(client.state, server.wire);
    assert.deepEqual(result, FAILURE, `stripped offer ${n}: client must not accept a session it did not negotiate`);
  }
  const client = buildClientHello(seedOf("client", 150), BOTH);
  const reordered = respondServerHybrid(withGroups(client.wire, [GROUP_CLASSIC, GROUP_HYBRID]), seedOf("server", 150), BOTH);
  assert.equal(finalizeClientSession(client.state, reordered.wire).ok, false, "reordered offer list must not confirm");
  const padded = respondServerHybrid(withGroups(client.wire, [GROUP_HYBRID, GROUP_CLASSIC, 0x7f]), seedOf("server", 150), BOTH);
  assert.equal(finalizeClientSession(client.state, padded.wire).ok, false, "an added group id must not confirm");
  for (const at of [0, 3, 11, 18, 19, 20, 21, 22, 27, 29, 30, 47, 76, 109]) {
    const bent = Buffer.from(client.wire);
    bent[at] ^= 0x04;
    let server;
    try {
      server = respondServerHybrid(bent, seedOf("server", 151), BOTH);
    } catch (err) {
      assert.ok(err instanceof RangeError, `byte ${at}: a hello the server cannot answer is a RangeError`);
      continue;
    }
    const result = finalizeClientSession(client.state, server.wire);
    assert.equal(result.ok, false, `byte ${at} of the hello was changed in transit but the session confirmed`);
    assert.equal(result.sessionKey, null, `byte ${at}: a refused session must not carry a key`);
  }
  const control = respondServerHybrid(client.wire, seedOf("server", 151), BOTH);
  assert.equal(finalizeClientSession(client.state, control.wire).ok, true, "the untouched hello must still confirm");
});

test("[INV-4] session key and confirm tag equal a test-owned key schedule over the full framed transcript and both secrets", () => {
  for (let n = 0; n < 6; n++) {
    const hybrid = n % 3 !== 2;
    const { client, server, result } = handshake(200 + n, BOTH, hybrid ? BOTH : [GROUP_CLASSIC]);
    assert.deepEqual(client.wire.subarray(22, 30), oraclePow(3n, client.state.dhScalar), "client DH share must be 3^x mod p");
    const serverShare = BigInt("0x" + server.wire.subarray(20, SERVER_FIXED).toString("hex"));
    const classical = oraclePow(serverShare, client.state.dhScalar);
    const ct = server.wire.subarray(SERVER_FIXED, server.wire.length - TAG_BYTES);
    const lattice = hybrid ? oracleLattice(client.state.kemSk, ct) : Buffer.alloc(0);
    const want = oracleKeys(client.wire, server.wire, classical, lattice);
    assert.deepEqual(server.wire.subarray(server.wire.length - TAG_BYTES), want.confirm, `confirm tag ${n}`);
    assert.deepEqual(server.sessionKey, want.sessionKey, `server session key ${n}`);
    assert.equal(result.ok, true);
    assert.deepEqual(result.sessionKey, want.sessionKey, `client session key ${n}`);
  }
});

test("[INV-5] a bent KEM ciphertext yields a repeatable pseudo-random key and the same refusal as a bent confirm tag", () => {
  for (let n = 0; n < 4; n++) {
    const { client, server } = handshake(300 + n);
    const sk = client.state.kemSk;
    const honestCt = server.wire.subarray(SERVER_FIXED, SERVER_FIXED + CT_BYTES);
    const honestKey = kemDecapsulate(sk, honestCt);
    assert.deepEqual(honestKey, oracleLattice(sk, honestCt), "honest ciphertext must decapsulate to the shared secret");
    const tagBent = flipBit(server.wire, 8 * (server.wire.length - 1 - n));
    assert.deepEqual(finalizeClientSession(client.state, tagBent), FAILURE, "bent confirm tag");
    for (const bit of [n, 37 + 101 * n, 511 + n, 1000 + 5 * n]) {
      const bentWire = flipBit(server.wire, 8 * SERVER_FIXED + bit);
      const bentCt = bentWire.subarray(SERVER_FIXED, SERVER_FIXED + CT_BYTES);
      let key;
      assert.doesNotThrow(() => { key = kemDecapsulate(sk, bentCt); }, `ciphertext bit ${bit}: decapsulation must not throw`);
      assert.ok(Buffer.isBuffer(key) && key.length === 32, `ciphertext bit ${bit}: decapsulation must always hand back 32 bytes`);
      assert.deepEqual(key, digest("kem-reject", sk.z, bentCt), `ciphertext bit ${bit}: fallback key must be SHA-256("kem-reject" | z | ct)`);
      assert.notDeepEqual(key, honestKey, "fallback key must differ from the honest secret");
      assert.deepEqual(kemDecapsulate(sk, bentCt), key, "the same bent ciphertext must give the same key twice");
      assert.deepEqual(finalizeClientSession(client.state, bentWire), FAILURE, `ciphertext bit ${bit}: the caller must see the ordinary refusal`);
    }
  }
});

test("[INV-6] a session confirms only when the classical secret and the lattice secret both match the server's", () => {
  for (let n = 0; n < 3; n++) {
    const { client, server, result } = handshake(400 + n);
    const other = buildClientHello(seedOf("client", 450 + n), BOTH);
    assert.equal(result.ok, true);
    const wrongClassical = finalizeClientSession({ ...client.state, dhScalar: other.state.dhScalar }, server.wire);
    assert.equal(wrongClassical.ok, false, "right lattice secret with a wrong classical secret must not confirm");
    assert.equal(wrongClassical.sessionKey, null);
    const wrongLattice = finalizeClientSession({ ...client.state, kemSk: other.state.kemSk }, server.wire);
    assert.equal(wrongLattice.ok, false, "right classical secret with a wrong lattice secret must not confirm");
    assert.equal(wrongLattice.sessionKey, null);
    const replayed = finalizeClientSession(other.state, server.wire);
    assert.equal(replayed.ok, false, "a server hello answered to one client must not confirm for another");
    const classicOnly = finalizeClientSession({ ...client.state, offered: [GROUP_CLASSIC] }, server.wire);
    assert.equal(classicOnly.ok, false, "a group the client never offered must not be accepted");
  }
});

// A fresh seed on every run: answers memorised for the fixed seeds above do not carry over.
// Scope note: a confirmed session shows the server holds both secrets for this transcript; these
// tests say nothing about who the server is, and return values cannot show constant-time behaviour.
test("[INV-7] fresh runtime-seeded handshakes match the test-owned oracle for honest, stripped-offer and bent-ciphertext inputs", () => {
  const seed = randomInt(1, 0x7fffffff);
  try {
    for (let n = 0; n < 6; n++) {
      const pick = seedOf(`runtime-${seed}`, n);
      const hybrid = pick[0] % 3 !== 0;
      const client = buildClientHello(seedOf(`runtime-client-${seed}`, n), BOTH);
      const server = respondServerHybrid(client.wire, seedOf(`runtime-server-${seed}`, n), hybrid ? BOTH : [GROUP_CLASSIC]);
      const result = finalizeClientSession(client.state, server.wire);
      const serverShare = BigInt("0x" + server.wire.subarray(20, SERVER_FIXED).toString("hex"));
      const ct = server.wire.subarray(SERVER_FIXED, server.wire.length - TAG_BYTES);
      const lattice = hybrid ? oracleLattice(client.state.kemSk, ct) : Buffer.alloc(0);
      const want = oracleKeys(client.wire, server.wire, oraclePow(serverShare, client.state.dhScalar), lattice);
      assert.equal(ct.length, hybrid ? CT_BYTES : 0, `handshake ${n}: ciphertext length`);
      assert.deepEqual(server.wire.subarray(server.wire.length - TAG_BYTES), want.confirm, `handshake ${n}: confirm tag`);
      assert.deepEqual(result, { ok: true, error: null, group: hybrid ? GROUP_HYBRID : GROUP_CLASSIC, sessionKey: want.sessionKey }, `handshake ${n}: client result`);
      assert.deepEqual(server.sessionKey, want.sessionKey, `handshake ${n}: server session key`);
      const left = pick.subarray(1, 2 + (pick[1] % 12));
      const right = pick.subarray(14, 14 + (pick[2] % 18));
      assert.deepEqual(combineSecrets(left, right), Buffer.concat([frame(left), frame(right)]), `handshake ${n}: framed layout`);
      if (hybrid) {
        const bentWire = flipBit(server.wire, 8 * SERVER_FIXED + pick.readUInt16BE(3) % (8 * CT_BYTES));
        const bentCt = bentWire.subarray(SERVER_FIXED, SERVER_FIXED + CT_BYTES);
        assert.deepEqual(kemDecapsulate(client.state.kemSk, bentCt), digest("kem-reject", client.state.kemSk.z, bentCt), `handshake ${n}: fallback key`);
        assert.deepEqual(finalizeClientSession(client.state, bentWire), FAILURE, `handshake ${n}: bent ciphertext`);
        const stripped = respondServerHybrid(withGroups(client.wire, [GROUP_CLASSIC]), seedOf(`runtime-server-${seed}`, n), BOTH);
        assert.deepEqual(finalizeClientSession(client.state, stripped.wire), FAILURE, `handshake ${n}: stripped offer`);
      }
    }
  } catch (err) {
    console.log(`seed=${seed}`);
    throw new Error(`seed=${seed}: ${err.message}`, { cause: err });
  }
});
