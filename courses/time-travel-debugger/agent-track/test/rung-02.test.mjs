import assert from 'node:assert/strict';
import { checkRung } from './contract.mjs';

const invariant = 'replay consumes answers in call order';
await checkRung('02', invariant, ({ Timeline }) => {
  const calls = [];
  const program = [['nop'], ['sys', 0, 'input'], ['sys', 1, 'clock'], ['nop'], ['sys', 2, 'rng'], ['add', 0, 2]];
  const run = new Timeline(program, { every: 3, world(name, ordinal) {
    calls.push([name, ordinal]);
    return [12, 99, 4][ordinal];
  } });
  for (const _ of program) run.step();
  const end = run.inspect();
  assert.deepEqual(calls, [['input', 0], ['clock', 1], ['rng', 2]]);
  run.seekToStep(3);
  assert.equal(run.inspect().cursor, 2);
  assert.doesNotThrow(() => { run.step(); run.step(); }, invariant);
  run.step();
  assert.deepEqual(run.inspect(), end);
  run.seekToStep(0);
  for (const _ of program) run.step();
  assert.deepEqual(run.inspect(), end);
  assert.equal(calls.length, 3);
  assert.deepEqual(Array.from(end.regs), [16, 99, 4, 0]);
  const bad = new Timeline([['sys', 0, 'clock']], { world: () => 256 });
  assert.throws(() => bad.step(), /byte/);
  assert.equal(bad.inspect().step, 0);
  assert.equal(bad.inspect().cursor, 0);
});
