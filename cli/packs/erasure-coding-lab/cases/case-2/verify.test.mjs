import test from "node:test";
import assert from "node:assert/strict";
import { crc32, readStripe, scrub, seal } from "./solution.mjs";

const original = Uint8Array.of(0x12, 0x7d, 0x80, 0x00, 0xfe);

test("[INV-1] Healthy reads and a single offline disk return all five framed bytes", () => {
  const frame = seal(original, 2);
  assert.deepEqual(frame.shards, [
    Uint8Array.of(0x12, 0x7d, 0x80), Uint8Array.of(0x00, 0xfe, 0x00),
    Uint8Array.of(0x12, 0x83, 0x80),
  ]);
  assert.deepEqual(readStripe(frame), original);
  frame.shards[1] = null;
  assert.deepEqual(scrub(frame), { absent: [1], damaged: [] });
  assert.deepEqual(readStripe(frame), original);
});

test("[INV-2] A readable disk with one changed bit yields the same restore as an offline disk", () => {
  for (const [payload, k] of [[original, 2], [Uint8Array.of(91, 0, 173, 240, 6), 3]]) {
    for (let slot = 0; slot < k; slot++) {
      const frame = seal(payload, k);
      frame.shards[slot][0] ^= 1;
      const evidence = structuredClone(frame);
      assert.deepEqual(scrub(frame), { absent: [], damaged: [slot] });
      assert.deepEqual(readStripe(frame), payload);
      assert.deepEqual(frame, evidence, "a read leaves the stored evidence intact");
      frame.shards[slot] = null;
      assert.deepEqual(readStripe(frame), payload);
    }
  }
});

test("[INV-3] A damaged data disk with absent parity exceeds the recovery budget", () => {
  const frame = seal(original, 2);
  frame.shards[0][0] ^= 0x80;
  frame.shards[2] = null;
  assert.deepEqual(scrub(frame), { absent: [2], damaged: [0] });
  assert.throws(() => readStripe(frame), /budget/);
});

test("[INV-4] Damaged or offline parity leaves verified data and a real trailing zero readable", () => {
  const payload = Uint8Array.of(...original, 0);
  const frame = seal(payload, 4);
  frame.shards[4][0] ^= 0xff;
  assert.deepEqual(scrub(frame), { absent: [], damaged: [4] });
  assert.deepEqual(readStripe(frame), payload);
  frame.shards[4] = null;
  assert.deepEqual(scrub(frame), { absent: [4], damaged: [] });
  assert.deepEqual(readStripe(frame), payload);
});

test("[INV-5] CRC-32 matches the stored format's check vector", () => {
  assert.equal(crc32(new TextEncoder().encode("123456789")), 0xcbf43926);
  assert.equal(crc32(new Uint8Array()), 0);
});
