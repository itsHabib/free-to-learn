// Rung 1: autoregressive loop + causal mask.
import test from 'node:test';
import assert from 'node:assert/strict';
import { argmax, logits, makeModel } from '../src/reference/core.mjs';
import { assertClose, expectCaught, implementations, trap } from './helpers.mjs';

const FILE = 'rung-01-attention.mjs';
const impls = await implementations(FILE);
const buggy = await trap('rung-01-llm-bug.mjs');
const model = makeModel({ vocab: 16, dim: 8, nHeads: 2, seed: 11 });
const TOL = 1e-12;

// Invariant A: changing a later token must not change any earlier row.
function checkFutureBlind(impl) {
  const a = [1, 2, 3, 4, 5, 6, 7];
  for (let cut = 1; cut < a.length; cut++) {
    const b = a.map((t, i) => (i >= cut ? (t + 5) % model.vocab : t));
    const ha = impl.prefill(model, a).hidden;
    const hb = impl.prefill(model, b).hidden;
    for (let i = 0; i < cut; i++) {
      assertClose(ha[i], hb[i], TOL, `future token at ${cut} changed row ${i}`);
    }
  }
}

// Invariant B: prefill row i equals computing position i alone from its prefix.
function checkPrefillMatchesStep(impl) {
  const tokens = [9, 0, 3, 3, 12, 5];
  const { hidden } = impl.prefill(model, tokens);
  for (let i = 0; i < tokens.length; i++) {
    const single = impl.forwardLast(model, tokens.slice(0, i + 1));
    assertClose(hidden[i], single, TOL, `prefill row ${i} disagrees with its single step: future leaked`);
  }
}

// Invariant C: row i spreads weight over exactly i + 1 keys, and the weights sum to one.
function checkWeights(impl) {
  const { weights } = impl.prefill(model, [4, 8, 15, 1, 6]);
  weights.forEach((heads, pos) => {
    for (const row of heads) {
      assert.equal(row.length, pos + 1, `row ${pos} sees ${row.length} keys; a causal row sees ${pos + 1}: future visible`);
      const sum = row.reduce((s, w) => s + w, 0);
      assert.ok(Math.abs(sum - 1) < 1e-12, `row ${pos} weights sum to ${sum}`);
    }
  });
}

for (const [label, impl] of impls) {
  test(`${label}: mask hides the future`, () => {
    assert.equal(impl.isVisible(2, 2, 5), true);
    assert.equal(impl.isVisible(3, 2, 5), false);
    assert.equal(impl.isVisible(0, 4, 5), true);
  });
  test(`${label}: later tokens never change earlier rows`, () => checkFutureBlind(impl));
  test(`${label}: prefill rows equal single steps`, () => checkPrefillMatchesStep(impl));
  test(`${label}: attention rows are causal and normalised`, () => checkWeights(impl));
  test(`${label}: greedy generation is deterministic and uses the last row`, () => {
    const prompt = [1, 2, 3];
    const out = impl.generate(model, prompt, 5);
    assert.equal(out.length, 5);
    assert.deepEqual(impl.generate(model, prompt, 5), out);
    const first = argmax(logits(model, impl.forwardLast(model, prompt)));
    assert.equal(out[0], first);
  });
}

test('trap: the j < seqLen mask is caught leaking the future', () => {
  expectCaught(checkFutureBlind, buggy, /future token at \d+ changed row/);
  expectCaught(checkPrefillMatchesStep, buggy, /future leaked/);
  expectCaught(checkWeights, buggy, /future visible/);
});

test('trap: why it slips past a quick demo — greedy output is unchanged', () => {
  const [, ref] = impls[0];
  assert.deepEqual(buggy.generate(model, [1, 2, 3], 5), ref.generate(model, [1, 2, 3], 5));
});
