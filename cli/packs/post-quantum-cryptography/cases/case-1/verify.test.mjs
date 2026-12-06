import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { CT_BYTES, decapsulate, encapsulate, keygen } from "./solution.mjs";

// Scope: every check below looks at what decapsulate() RETURNS (type, length, bytes).
// Return values cannot show that the code runs in constant time; that needs a separate argument.

const sha256 = (...parts) => parts.reduce((h, p) => h.update(p), createHash("sha256")).digest();
const seed = (label, i = 0) => sha256(Buffer.from(`${label}:${i}`));

/** One capsule with a single flipped bit: the smallest change an active sender can make. */
function bend(ct, byteIndex, bit = 0) {
  const copy = Buffer.from(ct);
  copy[byteIndex] ^= 1 << bit;
  return copy;
}

/** 24 fixed byte offsets spread across both the u part (first 128 bytes) and the v part of the capsule. */
const BEND_AT = Array.from({ length: 24 }, (_, i) => (i * 131 + 7) % CT_BYTES);

/** What a caller can observe from one decapsulation: a 32-byte key, or anything else. */
function observe(sk, ct) {
  try {
    const out = decapsulate(sk, ct);
    if (Buffer.isBuffer(out) && out.length === 32) return "key32";
    return `other:${out === null ? "null" : typeof out}`;
  } catch (err) {
    return `throw:${err.constructor.name}`;
  }
}

/** Decapsulates a capsule the key holder did not expect and insists on key-shaped output. */
function rejected(sk, ct, label) {
  const out = decapsulate(sk, ct);
  assert.ok(Buffer.isBuffer(out) && out.length === 32, `${label}: got ${out === null ? "null" : typeof out}, want 32 bytes`);
  return out;
}

function bitDistance(a, b) {
  let d = 0;
  for (let i = 0; i < a.length; i++) for (let x = a[i] ^ b[i]; x; x &= x - 1) d++;
  return d;
}

const xor = (a, b) => Buffer.from(a.map((x, i) => x ^ b[i]));

// Two independent key holders. The same wire bytes are sent to both.
const victim = keygen(seed("victim"));
const second = keygen(seed("second-victim"));
const honestM = seed("victim-m");
const honest = encapsulate(victim.pk, honestM);
const secondHonest = encapsulate(second.pk, seed("second-victim-m"));

test("[INV-1] honest encapsulate/decapsulate round-trip recovers the identical 32-byte shared key for 16 seeded capsules", () => {
  for (let k = 0; k < 4; k++) {
    const { pk, sk } = keygen(seed("agree-key", k));
    for (let t = 0; t < 4; t++) {
      const { ct, key } = encapsulate(pk, seed(`agree-m-${k}`, t));
      assert.equal(ct.length, CT_BYTES, "capsule has the public fixed length");
      assert.equal(key.length, 32, "encapsulated key is 32 bytes");
      assert.deepEqual(decapsulate(sk, ct), key, `key pair ${k}, capsule ${t}: decapsulate disagrees with encapsulate`);
    }
  }
});

test("[INV-2] a capsule with any single flipped bit, or one made for another key, never throws and never yields null or non-key output", () => {
  const seen = new Set([observe(victim.sk, honest.ct), observe(second.sk, secondHonest.ct)]);
  for (const index of BEND_AT) {
    seen.add(observe(victim.sk, bend(honest.ct, index)));
    seen.add(observe(second.sk, bend(honest.ct, index)));
  }
  for (let bit = 0; bit < 8; bit++) seen.add(observe(victim.sk, bend(honest.ct, 300, bit)));
  seen.add(observe(second.sk, honest.ct));       // well formed, but for the other key holder
  seen.add(observe(victim.sk, secondHonest.ct));
  assert.deepEqual([...seen], ["key32"], `decapsulate output shape distinguishes capsules: saw ${[...seen].join(", ")}`);
});

test("[INV-3] a bent capsule yields a repeatable 32-byte fallback key that is never an honest key and never computable from public bytes", () => {
  for (const [name, holder] of [["first key", victim], ["second key", second]]) {
    for (const index of BEND_AT) {
      const bad = bend(honest.ct, index);
      const label = `${name}, bent byte ${index}`;
      const out = rejected(holder.sk, bad, label);
      assert.deepEqual(rejected(holder.sk, bad, label), out, `${label}: fallback key changed between two calls`);
      assert.notDeepEqual(out, honest.key, `${label}: returned the honest shared key`);
      assert.notDeepEqual(out, sha256(honestM, bad), `${label}: accepted the bent capsule as if it were honest`);
      for (const [what, guess] of [
        ["the capsule alone", sha256(bad)],
        ["public key and capsule", sha256(holder.pk, bad)],
        ["capsule and public key", sha256(bad, holder.pk)],
        ["public-key hash and capsule", sha256(sha256(holder.pk), bad)],
        ["an all-zero key", Buffer.alloc(32)],
      ]) assert.notDeepEqual(out, guess, `${label}: fallback key can be computed by the sender from ${what}`);
    }
  }
});

test("[INV-4] distinct bent capsules map to pairwise distinct, unrelated-looking fallback keys and never expose stored secret-key bytes", () => {
  for (const [name, holder] of [["first key", victim], ["second key", second]]) {
    const keys = new Map();
    for (const index of BEND_AT) {
      const bad = bend(honest.ct, index);
      const label = `${name}, bent byte ${index}`;
      const out = rejected(holder.sk, bad, label);
      for (const [field, value] of Object.entries(holder.sk)) {
        if (!Buffer.isBuffer(value) || value.length !== 32) continue;
        assert.notDeepEqual(out, value, `${label}: output is the raw secret-key field "${field}"`);
        assert.notDeepEqual(out, sha256(value), `${label}: output ignores the capsule bytes`);
        assert.notDeepEqual(xor(out, sha256(bad)), value, `${label}: output XOR a public hash reveals secret-key field "${field}"`);
        assert.notDeepEqual(xor(out, bad.subarray(0, 32)), value, `${label}: output XOR capsule bytes reveals secret-key field "${field}"`);
      }
      keys.set(index, out);
    }
    const hexes = new Set([...keys.values()].map((k) => k.toString("hex")));
    assert.equal(hexes.size, BEND_AT.length, `${name}: two different bent capsules produced the same fallback key`);
    // Capsules one bit apart must not give keys a few bits apart (a real key derivation flips about half of 256 bits).
    for (let bit = 1; bit < 8; bit++) {
      const a = rejected(holder.sk, bend(honest.ct, 300, 0), `${name}, byte 300 bit 0`);
      const b = rejected(holder.sk, bend(honest.ct, 300, bit), `${name}, byte 300 bit ${bit}`);
      const d = bitDistance(a, b);
      assert.ok(d >= 64 && d <= 192, `${name}: fallback keys for capsules one bit apart differ in ${d} of 256 bits`);
    }
  }
  assert.deepEqual(decapsulate(victim.sk, honest.ct), honest.key, "honest capsule still decapsulates after the probes");
});

test("[INV-5] the honest shared key is bound to the exact capsule bytes: key = SHA-256(m || capsule)", () => {
  assert.deepEqual(honest.key, sha256(honestM, honest.ct), "encapsulate key is not SHA-256(m || capsule)");
  assert.deepEqual(decapsulate(victim.sk, honest.ct), sha256(honestM, honest.ct), "decapsulate key is not SHA-256(m || capsule)");
  const other = encapsulate(victim.pk, seed("victim-m", 1));
  assert.notDeepEqual(other.ct, honest.ct, "different messages must give different capsules");
  assert.notDeepEqual(other.key, honest.key, "different capsules must give different keys");
});

test("[INV-6] the same unexpected capsule gives two key holders different fallback keys, each tied to that holder's own secret", () => {
  const unexpected = [...BEND_AT.map((index) => bend(honest.ct, index)), honest.ct, secondHonest.ct];
  for (const [i, ct] of unexpected.entries()) {
    const forFirst = ct === honest.ct ? null : rejected(victim.sk, ct, `first key, capsule ${i}`);
    const forSecond = ct === secondHonest.ct ? null : rejected(second.sk, ct, `second key, capsule ${i}`);
    if (forFirst && forSecond) assert.notDeepEqual(forFirst, forSecond, `capsule ${i}: both key holders derived the same fallback key`);
    if (forSecond) assert.notDeepEqual(forSecond, honest.key, `capsule ${i}: second key holder returned the first holder's honest key`);
  }
  // Swap only the stored 32-byte rejection seed between the two holders and leave the decryption key alone.
  const reseeded = { ...victim.sk, z: second.sk.z };
  assert.deepEqual(decapsulate(reseeded, honest.ct), honest.key, "an honest capsule must not depend on the rejection seed");
  for (const index of BEND_AT) {
    const bad = bend(honest.ct, index);
    const before = rejected(victim.sk, bad, `bent byte ${index}`);
    const after = rejected(reseeded, bad, `bent byte ${index}, reseeded key`);
    assert.notDeepEqual(after, before, `bent byte ${index}: fallback key ignores the secret rejection seed stored by keygen()`);
    assert.deepEqual(rejected(reseeded, bad, `bent byte ${index}, reseeded key`), after, `bent byte ${index}: reseeded fallback key is not repeatable`);
  }
});
