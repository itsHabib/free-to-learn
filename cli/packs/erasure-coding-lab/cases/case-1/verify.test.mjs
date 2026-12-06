import test from "node:test";
import assert from "node:assert/strict";
import { rebuild } from "./solution.mjs";

// Saved 4+2 archive stripes. The last two rows of each are parity.
const wire = [
  [0, 255, 1, 2], [128, 7, 19, 0], [33, 96, 96, 240], [85, 8, 200, 0],
  [94, 13, 70, 166], [211, 115, 194, 28],
];
const secondWire = [
  [158, 4, 0, 161], [3, 211, 152, 166], [237, 99, 56, 77], [2, 1, 0, 255],
  [151, 184, 117, 222], [179, 141, 46, 244],
];
const data = wire.slice(0, 4).map(row => Uint8Array.from(row));

function load(missing, stripe = wire) {
  return stripe.map((row, i) => missing.includes(i) ? null : Uint8Array.from(row));
}

test("[INV-1] Reading all data or rebuilding data slot 3 with one parity shard returns the saved bytes", () => {
  assert.deepEqual(rebuild(load([]), 4), data);
  assert.deepEqual(rebuild(load([3, 5]), 4), data);
});

test("[INV-2] Losing slots 0 and 5 preserves all four data shards in their original order", () => {
  const survivors = load([0, 5]);
  const before = structuredClone(survivors);
  assert.deepEqual(rebuild(survivors, 4), data);
  assert.deepEqual(survivors, before);
});

test("[INV-3] All fifteen four-survivor sets recover the bytes of each archive stripe", () => {
  for (const stripe of [wire, secondWire]) {
    const expected = stripe.slice(0, 4).map(row => Uint8Array.from(row));
    for (let first = 0; first < stripe.length; first++) {
      for (let second = first + 1; second < stripe.length; second++) {
        const slots = load([first, second], stripe);
        assert.deepEqual(rebuild(slots, 4), expected, `lost slots ${first},${second}`);
      }
    }
  }
});

test("[INV-4] Fewer than four survivors cannot yield a four-shard restore", () => {
  assert.throws(() => rebuild(load([0, 1, 3]), 4), /insufficient survivors/);
});

test("[INV-5] A two-data stripe can be restored from its two parity shards alone", () => {
  const parity = [[139, 7, 116, 1], [64, 216, 115, 245]];
  const slots = [null, null, ...parity.map(row => Uint8Array.from(row))];
  assert.deepEqual(rebuild(slots, 2), data.slice(0, 2));
});
