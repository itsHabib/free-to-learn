// Rung 4: linear memory. Every access checks offset + address + width against
// the memory size in exact arithmetic, and memory.grow respects the page cap.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Memory, Verifier } from './subject.mjs';
import { Memory as WrappedBounds } from '../src/traps/rung-04-wrapped-bounds.mjs';

const PAGE = 65536;
const OOB = /out of bounds/;

test('an access that fits exactly at the end is allowed; one byte further traps', () => {
  const memory = new Memory({ pages: 1 });
  memory.store(PAGE - 4, 0, [1, 2, 3, 4]);
  assert.deepEqual(memory.load(PAGE - 8, 4, 4), [1, 2, 3, 4]);
  assert.throws(() => memory.load(PAGE - 3, 0, 4), OOB);
  assert.throws(() => memory.load(PAGE - 4, 1, 4), OOB);
});

test('the static offset counts toward the bound', () => {
  const memory = new Memory({ pages: 1 });
  assert.throws(() => memory.store(0, PAGE, [1]), OOB);
});

test('addr 0xFFFFFFFC + offset 8 traps and leaves memory untouched', () => {
  const memory = new Memory({ pages: 1 });
  assert.throws(() => memory.store(0xfffffffc, 8, [0xde, 0xad, 0xbe, 0xef]), OOB);
  assert.throws(() => memory.store(-4, 8, [0xde, 0xad, 0xbe, 0xef]), OOB, 'the same address as a signed i32');
  assert.deepEqual(memory.load(0, 0, 8), [0, 0, 0, 0, 0, 0, 0, 0]);
});

test('memory.grow returns the old size, and -1 without change past the cap', () => {
  const memory = new Memory({ pages: 1, maxPages: 3 });
  assert.equal(memory.grow(0), 1);
  assert.equal(memory.grow(2), 1);
  assert.equal(memory.pages, 3);
  memory.store(3 * PAGE - 1, 0, [7]);
  assert.equal(memory.grow(1), -1, 'past maxPages');
  assert.equal(memory.grow(-1), -1, '0xFFFFFFFF pages, read unsigned');
  assert.equal(memory.pages, 3);
  assert.deepEqual(memory.load(3 * PAGE - 1, 0, 1), [7], 'growing keeps old bytes');
  assert.throws(() => new Memory({ pages: 1, maxPages: 65537 }), 'a 32-bit memory has at most 65536 pages');
});

test('the verifier rejects memory instructions in a module with no memory', () => {
  const body = [['i32.const', 0], ['i32.load', { offset: 8 }]];
  assert.equal(new Verifier({ memory: { pages: 1 } }).validate({ results: ['i32'], body }).ok, true);
  assert.equal(new Verifier({}).validate({ results: ['i32'], body }).ok, false);
});

test('TRAP rung-04-wrapped-bounds lets addr 0xFFFFFFFC + offset 8 write onto byte 4', () => {
  const memory = new WrappedBounds({ pages: 1 });
  assert.doesNotThrow(() => memory.store(0xfffffffc, 8, [0xde, 0xad, 0xbe, 0xef]));
  assert.deepEqual(memory.load(4, 0, 4), [0xde, 0xad, 0xbe, 0xef], 'the escape wrapped around into the sandbox');
});
