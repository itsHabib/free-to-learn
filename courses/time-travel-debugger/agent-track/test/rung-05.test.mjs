import assert from 'node:assert/strict';
import { checkRung } from './contract.mjs';

const invariant = 'a surviving checkpoint keeps its absolute answer cursor';
await checkRung('05', invariant, ({ Timeline }) => {
  let calls = 0;
  const rows = [['sys', 0, 'input'], ['store', 0, 0], ['set', 1, 1], ['jnz', 1, 0]];
  const run = new Timeline(rows, { every: 3, maxCheckpoints: 3, world: () => ++calls });
  const expected = [run.inspect()];
  for (let i = 0; i < 48; i++) {
    run.step();
    expected.push(run.inspect());
    assert.ok(run.frames.length <= 3);
  }
  assert.ok(run.oldest > 0);
  assert.throws(() => run.seekToStep(run.oldest - 1), RangeError);
  for (let t = run.oldest; t <= run.end; t++) {
    run.seekToStep(t);
    assert.deepEqual(run.inspect(), expected[t], invariant);
  }
  assert.equal(run.baseOrdinal, expected[run.oldest].cursor);
  assert.equal(run.tape.length, calls - run.baseOrdinal);
  assert.equal(calls, 12);

  run.seekToStep(46); // Paused between the checkpoints at 45 and 48.
  const fork = run.fork({ replaceNext: ['store', 2, 0], world: () => 211 });
  for (let i = 0; i < 6; i++) fork.step();
  assert.equal(fork.inspect().memory[2], 12);
  assert.equal(fork.inspect().memory[0], 211);
  assert.equal(run.inspect().memory[2], 0);
  assert.equal(run.inspect().step, 46);
  assert.equal(run.end, 48);
  run.seekToStep(48);
  assert.deepEqual(run.inspect(), expected[48]);
  fork.seekToStep(46);
  assert.deepEqual(fork.inspect(), expected[46]);
  fork.step();
  assert.equal(fork.reverseWatch(2, 47).step, 46);
  assert.equal(run.reverseWatch(2, 48), null);
  assert.equal(calls, 12);

  // Hold future input constant to isolate the patch as the only changed cause.
  const pickup = [['set', 0, 7], ['nop'], ['sys', 1, 'input'], ['add', 0, 1], ['store', 3, 0]];
  const stable = new Timeline(pickup, { world: () => 2 });
  for (const _ of pickup) stable.step();
  stable.seekToStep(1);
  const oldFuture = stable.tape.slice(stable.inspect().cursor - stable.baseOrdinal);
  const sameInput = stable.fork({ replaceNext: ['set', 0, 1], world(name, ordinal) {
    const answer = oldFuture[ordinal - stable.inspect().cursor];
    assert.equal(answer.name, name);
    return answer.value;
  } });
  while (sameInput.stepCount < stable.end) sameInput.step();
  assert.equal(sameInput.inspect().memory[3], 3);
  stable.seekToStep(stable.end);
  assert.equal(stable.inspect().memory[3], 9);
});
