// Rung 5: call_indirect. The slot must exist and be filled, and the function's
// signature (params and results) must equal the one the caller asked for.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Instance, Verifier } from './subject.mjs';
import { Instance as NominalIndex } from '../src/traps/rung-05-nominal-type-index.mjs';
import { Instance as SkippedCheck } from '../src/traps/rung-05-skipped-signature.mjs';

// Type 0 and type 1 are both (i32) -> i32: a duplicate entry, common in real modules.
const types = [
  { params: ['i32'], results: ['i32'] },
  { params: ['i32'], results: ['i32'] },
  { params: ['i64', 'i64'], results: ['i64'] },
];
const functions = [
  { typeIdx: 0, code: (x) => x + 1 },
  { typeIdx: 1, code: (x) => x * 2 },
  { typeIdx: 2, code: (a, b) => a + b },
];
const module = () => ({ types, functions, table: [0, 1, 2, null] });

test('a matching call goes through', () => {
  assert.equal(new Instance(module()).callIndirect(0, 0, [41]), 42);
});

test('duplicate identical type entries are the same signature', () => {
  assert.equal(new Instance(module()).callIndirect(0, 1, [21]), 42, 'type 1 called through type 0');
});

test('a different signature traps', () => {
  assert.throws(() => new Instance(module()).callIndirect(0, 2, [1]), /type mismatch/);
});

test('slots past the table, empty slots and negative slots trap', () => {
  const instance = new Instance(module());
  assert.throws(() => instance.callIndirect(0, 4, [1]), /undefined element/);
  assert.throws(() => instance.callIndirect(0, 3, [1]), /uninitialized element/);
  assert.throws(() => instance.callIndirect(0, -1, [1]), /undefined element/, '-1 is slot 0xFFFFFFFF');
});

test('the verifier types call_indirect from the type the caller names', () => {
  const ok = { results: ['i32'], body: [['i32.const', 5], ['i32.const', 0], ['call_indirect', 0]] };
  const badArg = { results: ['i32'], body: [['i64.const', 5], ['i32.const', 0], ['call_indirect', 0]] };
  assert.equal(new Verifier({ types, table: {} }).validate(ok).ok, true);
  assert.equal(new Verifier({ types, table: {} }).validate(badArg).ok, false);
  assert.equal(new Verifier({ types }).validate(ok).ok, false, 'no table');
  assert.equal(new Verifier({ types, table: {} }).validate({ ...ok, body: [...ok.body.slice(0, 2), ['call_indirect', 9]] }).ok, false);
});

test('TRAP rung-05-nominal-type-index rejects a valid call through a duplicate type', () => {
  assert.throws(() => new NominalIndex(module()).callIndirect(0, 1, [21]), /type mismatch/);
});

test('TRAP rung-05-skipped-signature calls an (i64, i64) -> i64 function as (i32) -> i32', () => {
  assert.doesNotThrow(() => new SkippedCheck(module()).callIndirect(0, 2, [1]));
});
