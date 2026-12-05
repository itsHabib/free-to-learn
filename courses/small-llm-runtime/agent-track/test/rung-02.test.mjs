// Rung 2: incremental KV cache + rotary position offset.
import test from 'node:test';
import assert from 'node:assert/strict';
import { argmax, dot, headSlice, logits, makeModel, mulberry32, randomVector } from '../src/reference/core.mjs';
import { assertClose, expectCaught, implementations, trap } from './helpers.mjs';

const FILE = 'rung-02-kv-cache.mjs';
const impls = await implementations(FILE);
const ref = impls[0][1];
const buggy = await trap('rung-02-llm-bug.mjs');
const model = makeModel({ vocab: 16, dim: 8, nHeads: 2, seed: 23 });
const TOL = 1e-10;

// Invariant A: cached decode equals full recompute at every step.
function checkCacheMatchesRecompute(impl) {
  const prompt = [3, 1, 4, 1, 5];
  const next = [9, 2, 6, 5, 3, 5, 8];
  const cache = impl.createCache(model);
  const rows = impl.prefill(model, cache, prompt);
  const truthPrompt = ref.forwardFull(model, prompt);
  rows.forEach((row, i) => assertClose(row, truthPrompt[i], TOL, `prefill row ${i} drifted from recompute`));
  const seen = [...prompt];
  next.forEach((token, step) => {
    seen.push(token);
    const row = impl.decodeStep(model, cache, token);
    const truth = ref.forwardFull(model, seen).at(-1);
    assertClose(row, truth, TOL, `cached decode drifted at step ${step} (position ${seen.length - 1})`);
  });
  assert.equal(cache.len, prompt.length + next.length, 'cache length must grow by one per token');
}

// Invariant B: a rotated query/key score depends only on the distance between positions.
function checkRelativePosition(impl) {
  const rng = mulberry32(5);
  const q = randomVector(model.dim, rng);
  const k = randomVector(model.dim, rng);
  for (const [m, n, shift] of [[5, 2, 8], [0, 0, 31], [17, 3, 100]]) {
    for (let h = 0; h < model.nHeads; h++) {
      const s1 = dot(headSlice(impl.rope(q, m, model.headDim), h, model.headDim), headSlice(impl.rope(k, n, model.headDim), h, model.headDim));
      const s2 = dot(headSlice(impl.rope(q, m + shift, model.headDim), h, model.headDim), headSlice(impl.rope(k, n + shift, model.headDim), h, model.headDim));
      assert.ok(Math.abs(s1 - s2) < 1e-9, `score changed when both positions shifted by ${shift}: ${s1} vs ${s2}`);
    }
  }
}

for (const [label, impl] of impls) {
  test(`${label}: rope at position 0 is the identity and keeps length`, () => {
    const v = randomVector(model.dim, mulberry32(9));
    assertClose(impl.rope(v, 0, model.headDim), v, 1e-15, 'rope(v, 0) must equal v');
    const r = impl.rope(v, 37, model.headDim);
    assert.ok(Math.abs(dot(r, r) - dot(v, v)) < 1e-12, 'rotation must not change vector length');
  });
  test(`${label}: rotary scores depend only on relative position`, () => checkRelativePosition(impl));
  test(`${label}: cached decode equals full recompute at every step`, () => checkCacheMatchesRecompute(impl));
  test(`${label}: cached generation equals naive greedy generation`, () => {
    const prompt = [2, 7, 1, 8];
    const naive = [];
    const seen = [...prompt];
    for (let s = 0; s < 6; s++) {
      const token = argmax(logits(model, ref.forwardFull(model, seen).at(-1)));
      naive.push(token);
      seen.push(token);
    }
    assert.deepEqual(impl.generate(model, prompt, 6), naive);
  });
  test(`${label}: memory profiler grows linearly with cached tokens`, () => {
    const per = impl.kvCacheBytes(model, 1);
    assert.equal(per, 2 * model.nKvHeads * model.headDim * 8);
    assert.equal(impl.kvCacheBytes(model, 512), 512 * per);
  });
}

test('trap: rotating the decoded token at position 0 is caught', () => {
  const msg = expectCaught(checkCacheMatchesRecompute, buggy, /cached decode drifted at step 0/);
  assert.ok(msg.includes('position 5'));
});

test('trap: why it slips past a quick demo — prefill and rope itself are fine', () => {
  checkRelativePosition(buggy);
  const cache = buggy.createCache(model);
  const rows = buggy.prefill(model, cache, [3, 1, 4]);
  assertClose(rows.at(-1), ref.forwardFull(model, [3, 1, 4]).at(-1), TOL, 'trap prefill');
});
