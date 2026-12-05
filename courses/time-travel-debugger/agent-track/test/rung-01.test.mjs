import assert from 'node:assert/strict';
import { checkRung } from './contract.mjs';

const invariant = 'opening the save restores seven tickets';
await checkRung('01', invariant, ({ Machine }) => {
  const program = [['set', 0, 7], ['store', 3, 0], ['set', 0, 2], ['store', 3, 0]];
  const vm = new Machine(program);
  vm.step();
  vm.step();
  const saved = vm.capture();
  vm.step();
  vm.step();
  assert.equal(vm.inspect().memory[3], 2);
  vm.restore(saved);
  assert.equal(vm.inspect().regs[0], 7, invariant);
  assert.equal(vm.inspect().memory[3], 7);
  const view = vm.inspect();
  view.regs.fill(255);
  view.memory.fill(255);
  assert.equal(vm.inspect().memory[3], 7);
  assert.equal(vm.inspect().regs[0], 7);
  vm.step();
  vm.step();
  vm.restore(saved);
  assert.equal(vm.inspect().regs[0], 7);
  assert.equal(vm.inspect().step, 2);
  assert.equal(vm.inspect().pc, 2);

  const loop = new Machine([['set', 0, 2], ['set', 1, -1], ['add', 0, 1], ['jnz', 0, 2], ['nop']]);
  const trace = [];
  for (let i = 0; i < 7; i++) trace.push(loop.step().pc);
  assert.deepEqual(trace, [0, 1, 2, 3, 2, 3, 4]);
  assert.equal(loop.inspect().regs[0], 0);
  assert.throws(() => loop.step(), /end of program/);
});
