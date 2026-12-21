import test from "node:test";
import assert from "node:assert/strict";
import { dedupeTelemetryRings, shortestLatencyBurst } from "./solution.mjs";

test("[INV-1] Forward-rotated rings collapse into one canonical bucket without false positives", () => {
  const res = dedupeTelemetryRings([
    [3, 5, 8, 1],
    [1, 8, 3, 5],
    [8, 1, 3, 5],
  ]);
  assert.deepEqual(res, {
    duplicatePair: [0, 2],
    distinctBuckets: 2,
    bucketSizes: [2, 1],
  });
});

test("[INV-2] Mirrored reflection rings normalize to the same canonical key and report earliest duplicate pair", () => {
  const res = dedupeTelemetryRings([
    [2, 5, 1, 4],
    [1, 5, 2, 3],
    [4, 1, 5, 2],
    [2, 4, 5, 1],
  ]);
  assert.deepEqual(res, {
    duplicatePair: [0, 2],
    distinctBuckets: 3,
    bucketSizes: [2, 1, 1],
  });
});

test("[INV-3] Inclusive threshold sum >= target captures exact-boundary 2-packet bursts", () => {
  const res = shortestLatencyBurst([3, 4, 5, 2, 7, 5], 12);
  assert.deepEqual(res, {
    minLen: 2,
    range: [4, 5],
  });
});

test("[INV-4] Tied shortest burst lengths preserve the earliest start index deterministically", () => {
  const res = shortestLatencyBurst([6, 6, 1, 4, 8, 3, 9], 12);
  assert.deepEqual(res, {
    minLen: 2,
    range: [0, 1],
  });
});

test("[INV-5] Unreachable burst threshold returns null range without false window matches", () => {
  assert.deepEqual(shortestLatencyBurst([2, 3, 4, 1], 25), {
    minLen: null,
    range: null,
  });
  assert.deepEqual(shortestLatencyBurst([], 5), {
    minLen: null,
    range: null,
  });
});

test("[INV-6] Non-positive latencies and malformed ring inputs throw RangeError", () => {
  assert.throws(() => shortestLatencyBurst([4, 0, 8], 10), RangeError);
  assert.throws(() => shortestLatencyBurst([4, -2, 8], 10), RangeError);
  assert.throws(() => shortestLatencyBurst([4, 5], 0), RangeError);
  assert.throws(() => dedupeTelemetryRings([]), RangeError);
  assert.throws(() => dedupeTelemetryRings([[1, 2], [1, 2, 3]]), RangeError);
});
