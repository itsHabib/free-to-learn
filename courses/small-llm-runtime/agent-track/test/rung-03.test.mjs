// Rung 3: grouped-query attention + signed INT4 KV quantization.
import test from 'node:test';
import assert from 'node:assert/strict';
import { attend, makeModel, maxAbsDiff, mulberry32, randomVector } from '../src/reference/core.mjs';
import { assertClose, expectCaught, implementations, trap } from './helpers.mjs';

const FILE = 'rung-03-gqa-int4.mjs';
const impls = await implementations(FILE);
const buggy = await trap('rung-03-llm-bug.mjs');
const gqa = makeModel({ dim: 8, nHeads: 4, nKvHeads: 2, seed: 31 });
const mha = makeModel({ dim: 8, nHeads: 4, nKvHeads: 4, seed: 31 });

// Duplicate each KV head so a 4-head attention reads exactly what GQA shares.
function duplicateHeads(vec, nKvHeads, nHeads, headDim) {
  const group = nHeads / nKvHeads;
  const out = new Float64Array(nHeads * headDim);
  for (let h = 0; h < nHeads; h++) {
    const kv = Math.floor(h / group);
    out.set(vec.subarray(kv * headDim, (kv + 1) * headDim), h * headDim);
  }
  return out;
}

function checkGqaMatchesDuplicatedMha(impl) {
  const rng = mulberry32(3);
  const q = randomVector(gqa.dim, rng);
  const keys = Array.from({ length: 6 }, () => randomVector(gqa.nKvHeads * gqa.headDim, rng));
  const values = Array.from({ length: 6 }, () => randomVector(gqa.nKvHeads * gqa.headDim, rng));
  const got = impl.attendGqa(gqa, q, keys, values).out;
  const dup = (v) => duplicateHeads(v, gqa.nKvHeads, gqa.nHeads, gqa.headDim);
  const want = attend(mha, q, keys.map(dup), values.map(dup)).out;
  assertClose(got, want, 1e-12, 'GQA output differs from attention over duplicated KV heads');
}

// Every value comes back within half a step of its group's yardstick.
function checkRoundTrip(impl) {
  const rng = mulberry32(17);
  const values = Array.from({ length: 64 }, () => (rng() * 2 - 1) * 3);
  values[5] = -2.9; // a loud negative value
  const qt = impl.quantizeInt4(values, 8);
  const back = impl.dequantizeInt4(qt);
  values.forEach((v, i) => {
    const scale = qt.scales[Math.floor(i / 8)];
    const err = Math.abs(back[i] - v);
    assert.ok(err <= scale / 2 + 1e-12, `value ${i}: ${v} came back as ${back[i]} (error ${err} > half step ${scale / 2}); sign lost?`);
  });
}

function checkNegativesSurvive(impl) {
  const qt = impl.quantizeInt4([-1, -0.5, 0.25, 1, -0.75, 0, 0.5, -0.125], 8);
  const back = impl.dequantizeInt4(qt);
  assert.ok(back[0] < -0.9, `loudest negative -1 came back as ${back[0]}: sign lost`);
  assert.ok(back[4] < -0.6, `-0.75 came back as ${back[4]}: sign lost`);
}

function checkZeroGroup(impl) {
  const group = impl.quantizeGroup(new Float64Array(8));
  group.codes.forEach((c, i) => assert.ok(Number.isFinite(c), `all-zero group produced code ${c} at ${i}: divided by a zero scale`));
  const back = impl.dequantizeGroup(group.codes, group.scale);
  back.forEach((v) => assert.ok(v === 0, `all-zero group came back as ${v}: divided by a zero scale`));
  const mixed = impl.dequantizeInt4(impl.quantizeInt4([...new Array(8).fill(0), 1, -1, 0.5, -0.5, 0, 0, 0, 0], 8));
  mixed.forEach((v, i) => assert.ok(Number.isFinite(v), `value ${i} is ${v} after a zero group`));
}

for (const [label, impl] of impls) {
  test(`${label}: query heads map to shared KV heads`, () => {
    assert.deepEqual([0, 1, 2, 3].map((h) => impl.kvHeadFor(h, 4, 2)), [0, 0, 1, 1]);
    assert.deepEqual([0, 1, 2, 3].map((h) => impl.kvHeadFor(h, 4, 1)), [0, 0, 0, 0]);
    assert.deepEqual([0, 1, 2, 3].map((h) => impl.kvHeadFor(h, 4, 4)), [0, 1, 2, 3]);
  });
  test(`${label}: GQA equals full attention with duplicated KV heads`, () => checkGqaMatchesDuplicatedMha(impl));
  test(`${label}: GQA halves cache bytes; INT4 is over 10x smaller than float64`, () => {
    assert.equal(impl.kvCacheBytes(gqa, 100) * 2, impl.kvCacheBytes(mha, 100));
    const n = 1000;
    assert.equal(impl.int4Bytes(n, 8), 500 + 125 * 2, 'half a byte per value plus one 2-byte scale per group of 8');
    assert.ok(impl.int4Bytes(n, 8) * 10 < n * 8, 'INT4 storage should be over 10x smaller than float64');
  });
  test(`${label}: INT4 round trip stays within half a step`, () => checkRoundTrip(impl));
  test(`${label}: negative values keep their sign`, () => checkNegativesSurvive(impl));
  test(`${label}: an all-zero group is zeros, never NaN`, () => checkZeroGroup(impl));
  test(`${label}: pack/unpack covers every code -8..7`, () => {
    const codes = [-8, -7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7];
    assert.deepEqual(impl.unpackNibbles(impl.packNibbles(codes), codes.length), codes);
    assert.equal(impl.packNibbles(codes).length, 8);
  });
  test(`${label}: attention over an INT4 cache stays close to float attention`, () => {
    const rng = mulberry32(41);
    const q = randomVector(gqa.dim, rng);
    const kvLen = gqa.nKvHeads * gqa.headDim;
    const keys = Array.from({ length: 8 }, () => randomVector(kvLen, rng));
    const values = Array.from({ length: 8 }, () => randomVector(kvLen, rng));
    const rt = (v) => impl.dequantizeInt4(impl.quantizeInt4(v, 4));
    const exact = impl.attendGqa(gqa, q, keys, values).out;
    const approx = impl.attendGqa(gqa, q, keys.map(rt), values.map(rt)).out;
    assert.ok(maxAbsDiff(exact, approx) < 0.1, `INT4 cache moved attention by ${maxAbsDiff(exact, approx)}`);
  });
}

test('trap: unsigned nibble unpack is caught flipping negatives', () => {
  expectCaught(checkNegativesSurvive, buggy, /sign lost/);
  expectCaught(checkRoundTrip, buggy, /sign lost/);
  const codes = buggy.unpackNibbles(buggy.packNibbles([-7]), 1);
  assert.equal(codes[0], 9, 'the trap reads -7 back as +9');
});

test('trap: all-zero group divide-by-zero is caught as NaN', () => {
  expectCaught(checkZeroGroup, buggy, /divided by a zero scale/);
});

test('trap: GQA mapping itself is fine — the bug hides in storage', () => {
  checkGqaMatchesDuplicatedMha(buggy);
});
