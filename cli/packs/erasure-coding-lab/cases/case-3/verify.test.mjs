import test from "node:test";
import assert from "node:assert/strict";
import { createHash, randomInt } from "node:crypto";
import { encodeStripe, verifyAndFilterShards, reconstructAndScrubStripe } from "./solution.mjs";

const hash = bytes => createHash("sha256").update(bytes).digest("hex");

// Form the full carry-free product, then reduce the high bits by polynomial
// long division. Each column below samples one known cubic at six labels.
function fieldProduct(a, b) {
  let bits = 0;
  for (let bit = 0; bit < 8; bit++) {
    if ((b >> bit) & 1) bits ^= a << bit;
  }
  for (let bit = 14; bit >= 8; bit--) {
    if ((bits >> bit) & 1) bits ^= 0x11d << (bit - 8);
  }
  return bits;
}

function wordStream(seed) {
  let state = seed;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state;
  };
}

function fixture(seed, width) {
  const nextWord = wordStream(seed);
  const columns = Array.from({ length: width }, () =>
    Array.from({ length: 4 }, () => nextWord() >>> 24));
  const shards = Array.from({ length: 6 }, (_, label) => Buffer.from(columns.map(coeffs =>
    coeffs.reduce((value, coefficient) => fieldProduct(value, label) ^ coefficient, 0))));
  const file = Buffer.concat(shards.slice(0, 4));
  return { file, shards, manifest: { length: file.length, digests: shards.map(hash) } };
}

test("[INV-1] Encoding matches samples of known polynomials on all six disks", () => {
  for (const [seed, width] of [[0, 0], [701, 1], [85, 5], [1043, 19]]) {
    const { file, shards, manifest } = fixture(seed, width);
    const stored = encodeStripe(file);
    assert.deepEqual(stored.shards, shards);
    assert.deepEqual(stored.manifest, manifest);
    assert.deepEqual(verifyAndFilterShards(manifest, shards),
      { goodSlots: [0, 1, 2, 3, 4, 5], erasures: [] });
    assert.deepEqual(reconstructAndScrubStripe(manifest, shards), { file, shards, repaired: [] });
  }
});

test("[INV-2] One changed bit is an erasure even when its read succeeds", () => {
  for (let bad = 0; bad < 6; bad++) {
    const { shards, manifest } = fixture(bad + 31, 8);
    const absent = (bad + 1) % 6;
    const reads = shards.map(bytes => Buffer.from(bytes));
    reads[absent] = null;
    reads[bad][bad] ^= 1 << bad;
    const erased = [bad, absent].sort((a, b) => a - b);
    const good = [0, 1, 2, 3, 4, 5].filter(slot => !erased.includes(slot));
    assert.deepEqual(verifyAndFilterShards(manifest, reads), { goodSlots: good, erasures: erased });
  }
});

test("[INV-3] Every four surviving labels reconstruct the same original stripe", t => {
  const seed = randomInt(2 ** 32);
  const nextWord = wordStream(seed);
  const choose = limit => Math.floor(nextWord() / 2 ** 32 * limit);
  t.diagnostic(`Stripe and damage seed: ${seed}`);
  for (let first = 0; first < 6; first++) {
    for (let second = first + 1; second < 6; second++) {
      const width = 1 + choose(24);
      const { file, shards, manifest } = fixture(nextWord(), width);
      const stored = encodeStripe(Buffer.from(file));
      assert.deepEqual(stored.manifest, manifest);
      assert.deepEqual(stored.shards, shards);

      const [offline, damaged] = choose(2) ? [first, second] : [second, first];
      const offset = choose(width);
      const mask = 1 << choose(8);
      const reads = stored.shards.map(bytes => Buffer.from(bytes));
      reads[offline] = null;
      reads[damaged][offset] ^= mask;
      const { goodSlots, erasures } = verifyAndFilterShards(stored.manifest, reads);
      assert.deepEqual(goodSlots, [0, 1, 2, 3, 4, 5].filter(slot => slot !== first && slot !== second));
      assert.deepEqual(erasures, [first, second]);
      const repair = reconstructAndScrubStripe(stored.manifest, reads);
      assert.deepEqual(repair, { file, shards, repaired: [first, second] });
      assert.deepEqual(repair.shards.map(hash), manifest.digests);
      assert.equal(reads[damaged][offset], shards[damaged][offset] ^ mask);
      assert.equal(reads[offline], null);
    }
  }
});

test("[INV-4] Restoring a short file renews both parity disks and keeps a real trailing zero", () => {
  for (const file of [Buffer.from([12, 240, 6, 3, 0]), Buffer.from([9, 0, 0])]) {
    const stored = encodeStripe(file);
    const width = Math.ceil(file.length / 4);
    assert.equal(stored.manifest.length, file.length);
    assert.deepEqual(Buffer.concat(stored.shards.slice(0, 4)),
      Buffer.concat([file, Buffer.alloc(4 * width - file.length)]));
    const repair = reconstructAndScrubStripe(stored.manifest, stored.shards.slice(0, 4));
    assert.deepEqual(repair.file, file);
    assert.deepEqual(repair.repaired, [4, 5]);
    assert.deepEqual(repair.shards.map(hash), stored.manifest.digests);
  }
});

test("[INV-5] Three verified positions cannot authorize a whole-file repair", () => {
  const { shards, manifest } = fixture(52, 17);
  const reads = [...shards];
  reads[0] = null;
  reads[1] = reads[1].subarray(0, 16);
  reads[2] = Buffer.from(reads[2]);
  reads[2][5] ^= 2;
  assert.throws(() => reconstructAndScrubStripe(manifest, reads), /insufficient verified shards/);
});

test("[INV-6] A rebuilt row must match the saved commitment before publication", () => {
  const { shards, manifest } = fixture(66, 7);
  const unrelated = fixture(79, 7);
  const mixedManifest = { ...manifest, digests: [...manifest.digests] };
  mixedManifest.digests[5] = unrelated.manifest.digests[5];
  const reads = [...shards.slice(0, 5), null];
  assert.throws(() => reconstructAndScrubStripe(mixedManifest, reads), /failed final scrub/);
});
