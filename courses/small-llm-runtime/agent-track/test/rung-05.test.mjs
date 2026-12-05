// Rung 5: continuous batching + lossless speculative decoding.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mulberry32 } from '../src/reference/core.mjs';
import { expectCaught, implementations, trap } from './helpers.mjs';

const FILE = 'rung-05-serving.mjs';
const impls = await implementations(FILE);
const buggy = await trap('rung-05-llm-bug.mjs');

// A target and a deliberately poor draft over four tokens. The draft over-proposes token 3.
const P = [0.5, 0.3, 0.15, 0.05];
const Q = [0.1, 0.2, 0.3, 0.4];
const fixedTarget = (contexts) => contexts.map(() => P);
const fixedDraft = () => Q;

// Context-dependent (Markov) models: the next-token odds depend on the last token.
const TARGET_ROWS = [[0.6, 0.2, 0.1, 0.1], [0.1, 0.6, 0.2, 0.1], [0.25, 0.25, 0.25, 0.25], [0.05, 0.05, 0.1, 0.8]];
const DRAFT_ROWS = [[0.25, 0.25, 0.25, 0.25], [0.4, 0.1, 0.4, 0.1], [0.1, 0.1, 0.1, 0.7], [0.3, 0.3, 0.3, 0.1]];
const markovTarget = (contexts) => contexts.map((c) => TARGET_ROWS[c[c.length - 1]]);
const markovDraft = (c) => DRAFT_ROWS[c[c.length - 1]];

function totalVariation(counts, expected) {
  const n = counts.reduce((s, c) => s + c, 0);
  return 0.5 * counts.reduce((s, c, i) => s + Math.abs(c / n - expected[i]), 0);
}

// Invariant: the first emitted token follows the target distribution exactly.
function checkLosslessFirstToken(impl) {
  const rng = mulberry32(2024);
  const counts = [0, 0, 0, 0];
  const trials = 40000;
  for (let t = 0; t < trials; t++) {
    const { tokens } = impl.speculativeStep({ target: fixedTarget, draft: fixedDraft, context: [0], k: 4, rng });
    counts[tokens[0]] += 1;
  }
  const tv = totalVariation(counts, P);
  assert.ok(tv < 0.02, `first-token distribution drifted from the target (total variation ${tv.toFixed(4)})`);
}

// Invariant: two-token sequences follow the target chain exactly.
function checkLosslessPairs(impl) {
  const rng = mulberry32(77);
  const counts = new Array(16).fill(0);
  const expected = [];
  for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) expected.push(TARGET_ROWS[0][a] * TARGET_ROWS[a][b]);
  const trials = 30000;
  for (let t = 0; t < trials; t++) {
    const { tokens } = impl.speculativeGenerate({ target: markovTarget, draft: markovDraft, context: [0], k: 3, rng, maxTokens: 2 });
    counts[tokens[0] * 4 + tokens[1]] += 1;
  }
  const tv = totalVariation(counts, expected);
  assert.ok(tv < 0.03, `two-token distribution drifted from the target (total variation ${tv.toFixed(4)})`);
}

function runToCompletion(batcher, arrivals, maxSteps = 500) {
  const steps = [];
  const finishedAt = new Map();
  for (let s = 0; s < maxSteps && (batcher.hasWork() || arrivals.some((a) => a.at >= s)); s++) {
    for (const a of arrivals.filter((x) => x.at === s)) batcher.submit(a.req);
    const result = batcher.step();
    steps.push(result);
    for (const id of result.finished) finishedAt.set(id, s);
  }
  return { steps, finishedAt };
}

for (const [label, impl] of impls) {
  test(`${label}: residual plus acceptance rebuilds the target exactly`, () => {
    const r = impl.residual(P, Q);
    const kept = P.map((p, i) => Math.min(p, Q[i]));
    const rejectMass = 1 - kept.reduce((s, v) => s + v, 0);
    P.forEach((p, i) => assert.ok(Math.abs(kept[i] + rejectMass * r[i] - p) < 1e-12, `token ${i} does not rebuild`));
  });
  test(`${label}: the target scores all drafted tokens in one call`, () => {
    let calls = 0;
    const counting = (contexts) => {
      calls += 1;
      assert.equal(contexts.length, 5, 'one call must cover k + 1 positions');
      return fixedTarget(contexts);
    };
    impl.speculativeStep({ target: counting, draft: fixedDraft, context: [1], k: 4, rng: mulberry32(1) });
    assert.equal(calls, 1);
  });
  test(`${label}: a perfect draft is always accepted, plus a bonus token`, () => {
    const rng = mulberry32(9);
    for (let t = 0; t < 200; t++) {
      const r = impl.speculativeStep({ target: fixedTarget, draft: () => P, context: [0], k: 4, rng });
      assert.equal(r.accepted, 4);
      assert.equal(r.tokens.length, 5);
    }
  });
  test(`${label}: speculative output matches the target distribution (first token)`, () => checkLosslessFirstToken(impl));
  test(`${label}: speculative output matches the target distribution (token pairs)`, () => checkLosslessPairs(impl));

  test(`${label}: batches never exceed the token budget and nobody starves`, () => {
    const rng = mulberry32(5);
    const arrivals = Array.from({ length: 24 }, (_, i) => ({
      at: Math.floor(rng() * 20),
      req: { id: `r${i}`, promptTokens: 1 + Math.floor(rng() * 40), maxNewTokens: 1 + Math.floor(rng() * 12) },
    }));
    const batcher = new impl.ContinuousBatcher({ maxBatchTokens: 32, maxRunning: 6 });
    const { steps, finishedAt } = runToCompletion(batcher, arrivals);
    for (const { batch } of steps) {
      const used = batch.reduce((s, b) => s + b.tokens, 0);
      assert.ok(used <= 32, `step used ${used} tokens, budget is 32`);
      assert.equal(new Set(batch.filter((b) => b.kind === 'decode').map((b) => b.id)).size, batch.filter((b) => b.kind === 'decode').length);
    }
    for (const a of arrivals) assert.ok(finishedAt.has(a.req.id), `${a.req.id} never finished: starved`);
  });
  test(`${label}: finished sequences leave before the next step`, () => {
    const batcher = new impl.ContinuousBatcher({ maxBatchTokens: 16, maxRunning: 4 });
    batcher.submit({ id: 'short', promptTokens: 3, maxNewTokens: 2 });
    batcher.submit({ id: 'long', promptTokens: 3, maxNewTokens: 6 });
    const { steps, finishedAt } = runToCompletion(batcher, []);
    const end = finishedAt.get('short');
    for (const { batch } of steps.slice(end + 1)) assert.ok(!batch.some((b) => b.id === 'short'), 'finished sequence was scheduled again');
    assert.equal(end, 1);
    assert.equal(finishedAt.get('long'), 5);
  });
  test(`${label}: a late short request finishes before an early long one (iteration-level join)`, () => {
    const batcher = new impl.ContinuousBatcher({ maxBatchTokens: 16, maxRunning: 4 });
    const arrivals = [
      { at: 0, req: { id: 'essay', promptTokens: 4, maxNewTokens: 30 } },
      { at: 3, req: { id: 'yes-no', promptTokens: 2, maxNewTokens: 2 } },
    ];
    const { finishedAt } = runToCompletion(batcher, arrivals);
    assert.ok(finishedAt.get('yes-no') < finishedAt.get('essay'));
    assert.equal(finishedAt.get('yes-no'), 4, 'the late request should start the step it arrives');
  });
  test(`${label}: a long prompt is prefilled in chunks inside the budget`, () => {
    const batcher = new impl.ContinuousBatcher({ maxBatchTokens: 8, maxRunning: 2 });
    batcher.submit({ id: 'book', promptTokens: 20, maxNewTokens: 1 });
    const { steps, finishedAt } = runToCompletion(batcher, []);
    assert.deepEqual(steps.map((s) => s.batch.map((b) => b.tokens)), [[8], [8], [4]]);
    assert.equal(finishedAt.get('book'), 2);
  });
}

test('trap: resampling from the target on rejection is caught statistically', () => {
  expectCaught(checkLosslessFirstToken, buggy, /drifted from the target/);
  expectCaught(checkLosslessPairs, buggy, /drifted from the target/);
});

test('trap: why it slips past a quick demo — a perfect draft hides it', () => {
  const r = buggy.speculativeStep({ target: fixedTarget, draft: () => P, context: [0], k: 4, rng: mulberry32(3) });
  assert.equal(r.accepted, 4);
});
