// Rung 2: block, loop, if/else, br and br_if. A branch to a block carries the
// block's results to its end; a branch to a loop carries the loop's params to its header.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Verifier } from './subject.mjs';
import { Verifier as LoopResults } from '../src/traps/rung-02-loop-results.mjs';

const check = (V, func, module) => new V(module).validate(func);

test('br to a block must carry the block result', () => {
  const good = { results: ['i32'], body: [['block', { results: ['i32'] }], ['i32.const', 7], ['br', 0], ['end']] };
  const bad = { results: ['i32'], body: [['block', { results: ['i32'] }], ['i64.const', 7], ['br', 0], ['end']] };
  assert.equal(check(Verifier, good).ok, true);
  assert.equal(check(Verifier, bad).ok, false);
});

test('br_if needs an i32 condition and keeps the carried values for the fall-through', () => {
  const good = {
    results: ['i32'],
    body: [['block', { results: ['i32'] }], ['i32.const', 7], ['i32.const', 1], ['br_if', 0], ['end']],
  };
  const f64Condition = {
    results: ['i32'],
    body: [['block', { results: ['i32'] }], ['i32.const', 7], ['f64.const', 1], ['br_if', 0], ['end']],
  };
  assert.equal(check(Verifier, good).ok, true);
  assert.equal(check(Verifier, f64Condition).ok, false);
});

test('a branch depth must name an open block', () => {
  assert.equal(check(Verifier, { body: [['block', {}], ['br', 1], ['end']] }).ok, true, 'depth 1 is the function');
  assert.equal(check(Verifier, { body: [['block', {}], ['br', 2], ['end']] }).ok, false);
});

test('if/else: both arms must leave matching types', () => {
  const matching = {
    results: ['i32'],
    body: [['i32.const', 1], ['if', { results: ['i32'] }], ['i32.const', 1], ['else'], ['i32.const', 2], ['end']],
  };
  const oneVsTwo = {
    results: ['i32'],
    body: [['i32.const', 1], ['if', { results: ['i32'] }], ['i32.const', 1], ['else'], ['i32.const', 1], ['i32.const', 2], ['end']],
  };
  const noElse = { results: ['i32'], body: [['i32.const', 1], ['if', { results: ['i32'] }], ['i32.const', 1], ['end']] };
  assert.equal(check(Verifier, matching).ok, true);
  assert.equal(check(Verifier, oneVsTwo).ok, false, 'one value on the left, two on the right');
  assert.equal(check(Verifier, noElse).ok, false, 'a missing else leaves nothing on that path');
});

test('unbalanced structure is rejected', () => {
  assert.equal(check(Verifier, { body: [['block', {}]] }).ok, false, 'never closed');
  assert.equal(check(Verifier, { body: [['end']] }).ok, false, 'end with nothing open');
  assert.equal(check(Verifier, { body: [['block', {}], ['else'], ['end']] }).ok, false, 'else without if');
});

// A loop that returns i32 when it finishes. br_if 0 jumps back to the header,
// which takes no params, so the branch carries nothing. Valid Wasm.
const loopBackEdge = {
  results: ['i32'],
  body: [['loop', { results: ['i32'] }], ['i32.const', 1], ['br_if', 0], ['i32.const', 7], ['end']],
};
// A loop whose header takes an i64. br 0 must carry an i64; here it carries an i32.
const loopWrongParam = {
  body: [['i64.const', 1], ['loop', { params: ['i64'] }], ['drop'], ['i32.const', 3], ['br', 0], ['end']],
};

test('br to a loop carries the loop params, not its results', () => {
  assert.equal(check(Verifier, loopBackEdge).ok, true, check(Verifier, loopBackEdge).error);
  const wrong = check(Verifier, loopWrongParam);
  assert.equal(wrong.ok, false);
  assert.equal(wrong.at, 4, 'rejected at br 0');
});

test('TRAP rung-02-loop-results checks loop results on br 0 inside a loop', () => {
  assert.equal(check(LoopResults, loopBackEdge).ok, false, 'the trap should wrongly reject a valid back edge');
  assert.equal(check(LoopResults, loopWrongParam).ok, true, 'the trap should wrongly accept the wrong param type');
});
