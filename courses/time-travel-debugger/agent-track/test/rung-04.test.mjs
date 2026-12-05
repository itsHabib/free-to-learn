import assert from 'node:assert/strict';
import { checkRung } from './contract.mjs';

const invariant = 'the last change in the interval wins';
await checkRung('04', invariant, ({ Timeline }) => {
  const rows = [['sys', 0, 'input'], ['store', 1, 0], ['load', 1, 1], ['set', 2, 5],
    ['add', 1, 2], ['store', 1, 1], ['store', 1, 1], ['nop'], ['store', 80, 1]];
  const run = new Timeline(rows, { every: 8, world: () => 2 });
  for (let i = 0; i < 8; i++) run.step();
  const end = run.inspect();
  assert.throws(() => run.step(), RangeError);
  assert.deepEqual(run.inspect(), end);
  assert.deepEqual(run.reverseWatch(1, 8), { step: 5, addr: 1, before: 2, after: 7 }, invariant);
  assert.equal(run.reverseWatch(1, 5).step, 1);
  assert.equal(run.reverseWatch(1, 1), null);
  assert.equal(run.reverseWatch(2, 8), null);
  assert.throws(() => run.reverseWatch(-1, 8), RangeError);
  assert.deepEqual(run.inspect(), end);

  const value = run.provenance(1, 8);
  assert.equal(value.step, 5);
  assert.equal(value.value, 7);
  const [add] = value.inputs;
  assert.deepEqual(add.inputs.map(node => [node.op, node.value]), [['load', 2], ['set', 5]]);
  const previous = add.inputs[0].inputs[0];
  assert.deepEqual([previous.step, previous.op, previous.value], [1, 'store', 2]);
  const input = previous.inputs[0];
  assert.deepEqual([input.op, input.source, input.ordinal, input.value], ['sys', 'input', 0, 2]);
  assert.deepEqual(run.inspect(), end);

  // Differential oracle: repeated addresses, unchanged values, exact frame edges, and empty intervals.
  const generated = [];
  let seed = 23;
  for (let i = 0; i < 50; i++) {
    seed = (seed * 48271) % 2147483647;
    generated.push(['set', 0, seed % 4], ['store', (seed >>> 4) % 7, 0]);
  }
  const longer = new Timeline(generated, { every: 3 });
  const writes = [];
  for (const _ of generated) {
    const { write } = longer.step();
    if (write) writes.push(write);
  }
  for (let stop = longer.oldest; stop <= longer.end; stop++) {
    for (let addr = 0; addr < 7; addr++) {
      const expected = writes.findLast(w => w.addr === addr && w.step >= longer.oldest && w.step < stop);
      assert.deepEqual(longer.reverseWatch(addr, stop), expected ?? null);
    }
  }
});
