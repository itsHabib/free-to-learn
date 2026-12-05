// Rung 1: a one-pass type stack for i32/i64/f32/f64, and the frame floor.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Verifier } from './subject.mjs';
import { Verifier as FloorLeak } from '../src/traps/rung-01-frame-floor-leak.mjs';

const check = (V, func, module) => new V(module).validate(func);

test('well-typed arithmetic passes for all four value types', () => {
  for (const t of ['i32', 'i64', 'f32', 'f64']) {
    const result = check(Verifier, { results: [t], body: [[`${t}.const`, 1], [`${t}.const`, 2], [`${t}.add`]] });
    assert.equal(result.ok, true, `${t}: ${result.error}`);
  }
});

test('mixing types is rejected at the instruction that mixes them', () => {
  const result = check(Verifier, { results: ['i32'], body: [['i32.const', 1], ['i64.const', 2], ['i32.add']] });
  assert.equal(result.ok, false);
  assert.equal(result.at, 2);
  assert.match(result.error, /type mismatch/);
});

test('the function must leave exactly its result types', () => {
  assert.equal(check(Verifier, { results: ['i32'], body: [] }).ok, false, 'too few');
  assert.equal(check(Verifier, { results: [], body: [['i32.const', 1]] }).ok, false, 'too many');
  assert.equal(check(Verifier, { results: ['f64'], body: [['f32.const', 1]] }).ok, false, 'wrong type');
  assert.equal(check(Verifier, { params: ['i64'], results: ['i64'], body: [['local.get', 0]] }).ok, true, 'param read');
});

test('one pass: each instruction is visited once, so 200 000 instructions verify quickly', () => {
  const body = [['i32.const', 0]];
  for (let i = 0; i < 100_000; i += 1) body.push(['i32.const', i], ['i32.add']);
  const started = performance.now();
  const result = check(Verifier, { results: ['i32'], body });
  assert.equal(result.ok, true, result.error);
  if (result.steps !== undefined) assert.equal(result.steps, body.length);
  assert.ok(performance.now() - started < 2000, 'verification should be linear, not quadratic');
});

// The parent pushes 1. Inside the block, drop would eat the parent's 1.
const eatsParent = {
  results: ['i32'],
  body: [['i32.const', 1], ['block', {}], ['drop'], ['i32.const', 2], ['end'], ['i32.const', 3], ['i32.add']],
};
const eatsParentInIf = {
  results: ['i32'],
  body: [['i32.const', 5], ['i32.const', 1], ['if', {}], ['drop'], ['i32.const', 6], ['end']],
};

test('frame floor: a block may not pop a value its parent pushed', () => {
  const block = check(Verifier, eatsParent);
  assert.equal(block.ok, false);
  assert.equal(block.at, 2, 'rejected at the drop inside the block');
  assert.match(block.error, /underflow/);
  const branch = check(Verifier, eatsParentInIf);
  assert.equal(branch.ok, false);
  assert.equal(branch.at, 3, 'rejected at the drop inside the if');
});

test('frame floor: a block may use values passed in as its params', () => {
  const result = check(Verifier, {
    results: ['i32'],
    body: [['i32.const', 1], ['block', { params: ['i32'], results: ['i32'] }], ['i32.const', 2], ['i32.add'], ['end']],
  });
  assert.equal(result.ok, true, result.error);
});

test('TRAP rung-01-frame-floor-leak accepts code that eats the parent frame', () => {
  assert.equal(check(FloorLeak, eatsParent).ok, true, 'the trap should wrongly accept the block case');
  assert.equal(check(FloorLeak, eatsParentInIf).ok, true, 'the trap should wrongly accept the if case');
});
