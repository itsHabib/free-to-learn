import test from "node:test";
import assert from "node:assert/strict";
import { AttentionCache } from "./solution.mjs";

const pair = [
  { query: [1, 0], key: [1, 0], value: [1, 0] },
  { query: [1, 0], key: [1, 0], value: [0, 1] },
];
const previousShare = 1 / (1 + Math.exp((1 - Math.cos(1)) / Math.SQRT2));

function close(actual, expected) {
  assert.equal(actual.length, expected.length);
  for (let i = 0; i < expected.length; i++) {
    assert.ok(Math.abs(actual[i] - expected[i]) < 1e-10,
      `coordinate ${i}: observed ${actual[i]}, expected ${expected[i]}`);
  }
}

test("[INV-1] A two-token prompt produces the two causal attention rows", () => {
  const cache = new AttentionCache(2);
  const [first, second] = cache.append(pair);
  close(first, [1, 0]);
  close(second, [previousShare, 1 - previousShare]);
  assert.equal(cache.length, 2);
});

test("[INV-2] Resuming after one token preserves the second row's attention shares", () => {
  const cache = new AttentionCache(2);
  cache.append([pair[0]]);
  const [second] = cache.append([pair[1]]);
  close(second, [previousShare, 1 - previousShare]);
  assert.equal(cache.length, 2);
});

test("[INV-3] Unequal chunks preserve both rotary frequencies at every position", () => {
  // The query and every key are [1,0,1,0]. Their rotated dot product
  // depends only on the distance. The known value rows tag keys by position.
  const rows = Array.from({ length: 7 }, (_, i) => ({
    query: [1, 0, 1, 0], key: [1, 0, 1, 0], value: [i, i * i, 2 - i, 1],
  }));
  const cache = new AttentionCache(4);
  const outputs = [
    ...cache.append(rows.slice(0, 2)), ...cache.append([]),
    ...cache.append(rows.slice(2, 6)), ...cache.append(rows.slice(6)),
  ];
  assert.equal(outputs.length, 7);
  outputs.forEach((output, pos) => {
    const prefix = rows.slice(0, pos + 1);
    const weights = prefix.map((_, j) => {
      const distance = pos - j;
      return Math.exp((Math.cos(distance) + Math.cos(distance / 100)) / 2);
    });
    const total = weights.reduce((sum, value) => sum + value, 0);
    const expected = [0, 0, 0, 0];
    prefix.forEach((row, j) => {
      row.value.forEach((value, i) => { expected[i] += weights[j] * value / total; });
    });
    close(output, expected);
  });
  assert.equal(cache.length, rows.length);
});

test("[INV-4] Cache entries survive caller buffer reuse and rejected input chunks", () => {
  const cache = new AttentionCache(2);
  const value = [8, -4];
  cache.append([{ query: [0, 0], key: [0, 0], value }]);
  value.fill(99);
  assert.throws(() => cache.append([pair[0], { ...pair[1], key: [1] }]), RangeError);
  assert.equal(cache.length, 1);
  const [next] = cache.append([{ query: [0, 0], key: [0, 0], value: [2, 6] }]);
  close(next, [5, 1]);
  assert.equal(cache.length, 2);
});

test("[INV-5] Distinct queries and keys retain their own projections across calls", () => {
  const cache = new AttentionCache(2);
  const [first] = cache.append([{ query: [-1, 0], key: [0, 1], value: [3, -2] }]);
  close(first, [3, -2]);
  const [second] = cache.append([{ query: [1, 0], key: [-1, 0], value: [1, 4] }]);
  // At position one the query dots the saved key to sin(1) and its own key to -1.
  const oldShare = 1 / (1 + Math.exp((-1 - Math.sin(1)) / Math.SQRT2));
  close(second, [1 + 2 * oldShare, 4 - 6 * oldShare]);
});
