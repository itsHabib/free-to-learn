// Rung 3: after unreachable, br or return the rest of the frame is dead code.
// Its stack is polymorphic (any type may be popped) until the frame's end, and no further.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Verifier } from './subject.mjs';
import { Verifier as NoDeadCode } from '../src/traps/rung-03-no-dead-code.mjs';
import { Verifier as UnknownLeaks } from '../src/traps/rung-03-unknown-leaks.mjs';

const check = (V, func, module) => new V(module).validate(func);

// The brief's example: (block (result i32) (i32.const 7) (br 0) (i32.add))
const deadAddAfterBr = {
  results: ['i32'],
  body: [['block', { results: ['i32'] }], ['i32.const', 7], ['br', 0], ['i32.add'], ['end']],
};
// A dead block claims i32. Outer live code then uses it as i64. Must be rejected.
const leakPastEnd = {
  results: ['i64'],
  body: [['block', { results: ['i32'] }], ['unreachable'], ['end'], ['i64.const', 1], ['i64.add']],
};

test('valid dead code after br, return and unreachable is accepted', () => {
  assert.equal(check(Verifier, deadAddAfterBr).ok, true, check(Verifier, deadAddAfterBr).error);
  assert.equal(check(Verifier, { results: ['i32'], body: [['unreachable'], ['i32.add']] }).ok, true);
  assert.equal(check(Verifier, { results: ['f32'], body: [['f32.const', 1], ['return'], ['drop'], ['drop']] }).ok, true);
});

test('dead code still type-checks the values it pushes itself', () => {
  const result = check(Verifier, { results: ['i32'], body: [['unreachable'], ['i64.const', 1], ['i32.add']] });
  assert.equal(result.ok, false);
  assert.match(result.error, /type mismatch/);
});

test('a jump cuts the stack to the frame floor, not below it', () => {
  // After br 0 inside the block, the parent's i32 is still there for the parent.
  const result = check(Verifier, {
    results: ['i32'],
    body: [['i32.const', 9], ['block', {}], ['br', 0], ['drop'], ['end']],
  });
  assert.equal(result.ok, true, result.error);
});

test('the polymorphic stack ends at the enclosing end', () => {
  const result = check(Verifier, leakPastEnd);
  assert.equal(result.ok, false);
  assert.equal(result.at, 4, 'rejected at the outer i64.add');
  const outerUnderflow = check(Verifier, { results: ['i32'], body: [['block', {}], ['br', 0], ['end'], ['i32.add']] });
  assert.equal(outerUnderflow.ok, false, 'the outer frame is live, so its empty stack underflows');
});

test('TRAP rung-03-no-dead-code rejects valid dead code after br 0', () => {
  assert.equal(check(NoDeadCode, deadAddAfterBr).ok, false);
});

test('TRAP rung-03-unknown-leaks lets unknown escape past end into live code', () => {
  assert.equal(check(UnknownLeaks, leakPastEnd).ok, true, 'the trap should wrongly accept i32 used as i64');
});
