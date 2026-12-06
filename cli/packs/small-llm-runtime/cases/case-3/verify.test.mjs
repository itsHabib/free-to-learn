import { test } from "node:test";
import assert from "node:assert/strict";
import { randomInt } from "node:crypto";
import { createCache, allocatePrefillBlocks, appendDecodeToken, releaseSequence } from "./solution.mjs";

// A flat replay evaluates the one-head model from the caller's own token list.
// It never reads a physical page or invokes the implementation's score function.
function freshScores(tokens) {
  const query = tokens.at(-1) % 3 - 1;
  const weights = tokens.map((token, i) => Math.exp(query * ((token % 4) / 4 - 0.375 + i / 64)));
  const sum = weights.reduce((a, b) => a + b);
  const context = tokens.reduce((s, t, i) => s + weights[i] / sum * (t / 8 - 0.875), 0);
  return [-context, context];
}

function checkScores(actual, history) {
  assert.equal(actual.length, 2);
  freshScores(history).forEach((v, i) => assert.ok(Math.abs(v - actual[i]) < 1e-11));
}

function inspect(cache, expectations) {
  assert.equal(cache.sequences.size, expectations.size);
  const owners = Array(cache.slots.length).fill(0);
  for (const [id, tokens] of expectations) {
    const { pages, length } = cache.sequences.get(id);
    assert.equal(length, tokens.length);
    assert.equal(pages.length, Math.ceil(length / cache.blockSize));
    const rows = pages.flatMap((address, i) => {
      owners[address]++;
      const rows = cache.slots[address].rows;
      assert.equal(rows.length, Math.min(cache.blockSize, length - i * cache.blockSize));
      return rows;
    });
    assert.deepEqual(rows.map(r => r.token), tokens);
    rows.forEach((r, i) => {
      assert.equal(r.position, i);
      assert.equal(r.key, (tokens[i] % 4) / 4 - 0.375 + i / 64);
      assert.equal(r.value, tokens[i] / 8 - 0.875);
    });
  }
  cache.slots.forEach((block, address) => {
    if (!owners[address]) assert.equal(block, null);
    else assert.equal(block.refs, owners[address]);
  });
}

test("[INV-1] One request spans pages and yields fresh replay scores", () => {
  for (const size of [1, 2, 3, 5]) {
    const pool = createCache(size, 8);
    const prompt = [7, 19, 3, 32, 9, 5];
    checkScores(allocatePrefillBlocks(pool, "a", prompt), prompt);
    checkScores(appendDecodeToken(pool, "a", 11), [...prompt, 11]);
    inspect(pool, new Map([["a", [...prompt, 11]]]));
    assert.equal(releaseSequence(pool, "a"), true);
    inspect(pool, new Map());
    assert.equal(releaseSequence(pool, "a"), false);
  }
});

test("[INV-2] A shared partial page detaches before either reply changes", () => {
  const prompt = [4, 19, 1, 7, 20];
  // Probe the original prefix while one writer still holds it, and after both have moved on.
  for (const admitReaderAfter of ["a", "b"]) {
    const pool = createCache(3, 4);
    const expected = new Map([["a", prompt], ["b", prompt]]);
    for (const id of expected.keys()) checkScores(allocatePrefillBlocks(pool, id, prompt), prompt);
    assert.deepEqual(pool.sequences.get("a").pages, pool.sequences.get("b").pages);
    for (const [id, token] of [["a", 30], ["b", 66]]) {
      expected.set(id, [...prompt, token]);
      checkScores(appendDecodeToken(pool, id, token), expected.get(id));
      if (id === admitReaderAfter) {
        expected.set("reader", prompt);
        checkScores(allocatePrefillBlocks(pool, "reader", prompt), prompt);
      }
      inspect(pool, expected);
    }
    assert.equal(pool.sequences.get("a").pages[0], pool.sequences.get("b").pages[0]);
    assert.notEqual(pool.sequences.get("a").pages[1], pool.sequences.get("b").pages[1]);
  }
});

test("[INV-3] A released page cannot answer under its former prefix", () => {
  const pool = createCache(2, 2);
  const first = [0, 14];
  const second = [27, 4];
  checkScores(allocatePrefillBlocks(pool, "old", first), first);
  assert.equal(releaseSequence(pool, "old"), true);
  checkScores(allocatePrefillBlocks(pool, "new", second), second);
  checkScores(allocatePrefillBlocks(pool, "return", first), first);
  inspect(pool, new Map([["new", second], ["return", first]]));
  assert.equal(releaseSequence(pool, "new"), true);
  assert.equal(releaseSequence(pool, "return"), true);
  assert.equal(pool.prefixIndex.size, 0);
});

test("[INV-4] Admission and decode can retry after capacity refusals", () => {
  const pool = createCache(2, 3);
  allocatePrefillBlocks(pool, "a", [1, 2, 3]);
  allocatePrefillBlocks(pool, "b", [1, 2, 3]);
  allocatePrefillBlocks(pool, "c", [8]);
  const before = structuredClone(pool);
  assert.throws(() => allocatePrefillBlocks(pool, "d", [1, 2, 4, 6]), /full/);
  assert.deepEqual(pool, before);
  assert.throws(() => appendDecodeToken(pool, "b", 19), /full/);
  assert.deepEqual(pool, before);
  assert.equal(releaseSequence(pool, "c"), true);
  checkScores(appendDecodeToken(pool, "b", 19), [1, 2, 3, 19]);
  assert.equal(releaseSequence(pool, "a"), true);
  checkScores(allocatePrefillBlocks(pool, "d", [1, 2, 4, 6]), [1, 2, 4, 6]);
  inspect(pool, new Map([["b", [1, 2, 3, 19]], ["d", [1, 2, 4, 6]]]));

  const beforeFullTailAppend = structuredClone(pool);
  assert.throws(() => appendDecodeToken(pool, "b", 20), /full/);
  assert.deepEqual(pool, beforeFullTailAppend);
  assert.equal(releaseSequence(pool, "d"), true);
  checkScores(appendDecodeToken(pool, "b", 20), [1, 2, 3, 19, 20]);
  inspect(pool, new Map([["b", [1, 2, 3, 19, 20]]]));
});

test("[INV-5] Prefix hits respect earlier pages and a sole writer's changed tail", () => {
  const pool = createCache(2, 6);
  const history = new Map();
  for (const [id, prompt] of [["a", [1, 2, 3]], ["b", [1, 2, 8]], ["c", [9, 2, 3]]]) {
    history.set(id, prompt.slice());
    checkScores(allocatePrefillBlocks(pool, id, prompt), prompt);
    prompt.fill(99);
  }
  const [a, b, c] = ["a", "b", "c"].map(id => pool.sequences.get(id).pages);
  assert.equal(a[0], b[0]);
  assert.notEqual(a[1], c[1]);
  checkScores(appendDecodeToken(pool, "a", 29), [1, 2, 3, 29]);
  history.set("a", [1, 2, 3, 29]);
  history.set("d", [1, 2, 3]);
  checkScores(allocatePrefillBlocks(pool, "d", [1, 2, 3]), [1, 2, 3]);
  inspect(pool, history);
});

function checkInterleaving(seed) {
  let state = seed;
  const next = n => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return (state >>> 8) % n;
  };
  for (const size of [2, 3, 4]) {
    const pool = createCache(size, 28);
    const history = new Map();
    for (let round = 0; round < 4; round++) {
      const p = Array.from({ length: 2 * size - 1 }, () => next(32));
      for (const id of ["a", "b", "c", "d"]) {
        history.set(id, p.slice());
        checkScores(allocatePrefillBlocks(pool, id, p), p);
      }
      for (let step = 0; step < 16; step++) {
        const id = ["a", "b", "c", "d"][next(4)];
        const token = next(256);
        history.get(id).push(token);
        checkScores(appendDecodeToken(pool, id, token), history.get(id));
        inspect(pool, history);
      }
      for (const id of ["b", "d", "a", "c"]) {
        assert.equal(releaseSequence(pool, id), true);
        history.delete(id);
        inspect(pool, history);
      }
      assert.equal(pool.prefixIndex.size, 0);
    }
  }
}

test("[INV-6] Interleaved requests retain private histories through pool reuse", t => {
  for (const seed of [2143, randomInt(2 ** 32)]) {
    t.diagnostic(`Interleaving seed ${seed}`);
    checkInterleaving(seed);
  }
});

test("[INV-7] Invalid input leaves every live request readable", () => {
  const pool = createCache(3, 4);
  allocatePrefillBlocks(pool, "a", [0, 2]);
  const before = structuredClone(pool);
  assert.throws(() => createCache(-1, 3));
  assert.throws(() => createCache(3, 0), RangeError);
  assert.throws(() => allocatePrefillBlocks(pool, "b", []), RangeError);
  assert.throws(() => allocatePrefillBlocks(pool, "a", [13]));
  assert.throws(() => allocatePrefillBlocks(pool, "b", [2, 5, 300]));
  assert.throws(() => appendDecodeToken(pool, "absent", 42));
  assert.throws(() => appendDecodeToken(pool, "a", 4.5));
  assert.deepEqual(before, pool);
});
