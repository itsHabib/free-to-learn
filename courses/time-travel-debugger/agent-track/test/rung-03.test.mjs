import assert from 'node:assert/strict';
import { checkRung } from './contract.mjs';

const invariant = 'seek stops before the target instruction';
await checkRung('03', invariant, ({ Machine, Timeline }) => {
  const rows = [['set', 0, 1], ['store', 0, 0], ['store', 1, 0], ['store', 7, 0],
    ['store', 8, 0], ['set', 0, 0], ['store', 6, 0], ['nop']];
  const run = new Timeline(rows, { every: 4, pageSize: 4, memorySize: 9 });
  const states = [run.inspect()];
  for (const _ of rows) { run.step(); states.push(run.inspect()); }
  assert.equal(run.stepBack(1), 7, invariant);
  assert.deepEqual(run.inspect(), states[7]);
  assert.equal(run.stepBack(0), 7);
  for (const target of [1, 8, 0, 4, 3, 2, 5, 6]) {
    assert.equal(run.seekToStep(target), target);
    assert.deepEqual(run.inspect(), states[target]);
  }
  assert.throws(() => run.seekToStep(9), RangeError);
  assert.deepEqual(run.inspect(), states[6]);

  const vm = new Machine(rows, { pageSize: 4, memorySize: 9 });
  vm.capture();
  for (let i = 0; i < 4; i++) vm.step();
  assert.equal(vm.pageCopies, 2, 'two different pages changed; the second write on one page shares its private copy');
  vm.capture();
  for (let i = 4; i < 8; i++) vm.step();
  assert.equal(vm.pageCopies, 3, 'only the last, partial page changed');
});
