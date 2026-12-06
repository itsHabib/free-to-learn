import test from "node:test";
import assert from "node:assert/strict";
import { captureBatch, captureFrame } from "./solution.mjs";

function payloadOf(frame) {
  const receipt = captureFrame(frame);
  assert.equal(receipt.reason, "accepted");
  return [...receipt.payload];
}

test("[INV-1] Standalone frames decode in arrival order with exact payload totals", () => {
  const { receipts, totals } = captureBatch([
    { id: "east", frame: Uint8Array.of(2, 0, 41, 42) },
    { id: "west", frame: Uint8Array.of(1, 0, 73) },
  ]);
  assert.deepEqual(receipts.map(r => [r.id, r.reason, [...r.payload]]), [
    ["east", "accepted", [41, 42]], ["west", "accepted", [73]],
  ]);
  assert.deepEqual(totals, { accepted: 2, refused: 0, payloadBytes: 3 });
});

test("[INV-2] Identical published bytes get the same verdict at every slab offset", () => {
  const frame = Uint8Array.of(2, 0, 41, 42);
  for (const size of [128, 4096, 8192, 65536]) {
    const slab = new Uint8Array(size).fill(99);
    for (const offset of [0, 63, Math.floor(size / 2) + 1, size - frame.length]) {
      slab.set(frame, offset);
      assert.deepEqual(payloadOf(slab.subarray(offset, offset + frame.length)), [41, 42],
        `slab size ${size}, offset ${offset}`);
    }
  }
});

test("[INV-3] Receipts keep their payload after the publisher reuses a slot", () => {
  const slot = Uint8Array.of(2, 0, 9, 11);
  const first = captureFrame(slot);
  slot.set([2, 0, 23, 25]);
  const second = captureFrame(slot);
  assert.deepEqual([...first.payload], [9, 11]);
  first.payload.fill(0);
  assert.deepEqual([...second.payload], [23, 25]);
  assert.deepEqual([...slot], [2, 0, 23, 25]);
});

test("[INV-4] Empty and full frames consume exactly the admitted payload bytes", () => {
  const slab = new Uint8Array(96).fill(73);
  const empty = slab.subarray(4, 6);
  empty.set([0, 0]);
  const full = slab.subarray(16, 82);
  full.set([64, 0]);
  const result = captureBatch([{ id: "empty", frame: empty }, { id: "full", frame: full }]);
  assert.deepEqual(result.totals, { accepted: 2, refused: 0, payloadBytes: 64 });
  assert.deepEqual([...result.receipts[0].payload], []);
  assert.deepEqual([...result.receipts[1].payload], Array(64).fill(73));
});

test("[INV-5] Each refusal has a reason and contributes zero bytes to the batch", () => {
  const frames = [null, Uint8Array.of(1), Uint8Array.of(1, 0), Uint8Array.of(0, 0, 3),
    Uint8Array.of(0, 1), new Uint8Array(67), Uint8Array.of(1, 0, 8)];
  const { receipts, totals } = captureBatch(frames.map((frame, id) => ({ id, frame })));
  assert.deepEqual(receipts.map(r => r.reason), [
    "bytes required", "short header", "short payload", "trailing bytes",
    "over capacity", "over capacity", "accepted",
  ]);
  for (const receipt of receipts.slice(0, -1)) assert.equal("payload" in receipt, false);
  assert.deepEqual(totals, { accepted: 1, refused: 6, payloadBytes: 1 });
});
