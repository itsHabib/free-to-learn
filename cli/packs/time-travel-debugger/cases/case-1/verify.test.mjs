import test from "node:test";
import assert from "node:assert/strict";
import { Timeline } from "./solution.mjs";

// A world that never repeats itself: every request, even a repeated one, gets a new byte.
function freshWorld(log) {
  let asked = 0;
  return (name, ordinal) => {
    log.push([name, ordinal]);
    asked++;
    return (asked * 37 + 11) & 255; // 48, 85, 122, 159, ...
  };
}

function runToEnd(timeline, length) {
  while (timeline.inspect().pc < length) timeline.step();
  return timeline.inspect();
}

// pc 3 is an idle frame between the pickup read and the clock/rng reads.
const SKIPPABLE = [
  ["set", 3, 1], ["sys", 0, "input"], ["nop"], ["nop"], ["sys", 1, "clock"],
  ["sys", 2, "rng"], ["add", 0, 1], ["add", 0, 2], ["store", 5, 0],
];

// pc 2 bumps a counter once before two outside reads.
const REPEATABLE = [
  ["set", 0, 0], ["set", 1, 1], ["add", 0, 1], ["nop"], ["sys", 2, "input"],
  ["add", 0, 2], ["sys", 3, "clock"], ["add", 0, 3], ["store", 2, 0],
];

test("[INV-1] rewinding a recorded run replays the same outside answers without asking the world again", () => {
  const calls = [];
  const program = [["nop"], ["sys", 0, "input"], ["sys", 1, "clock"], ["nop"], ["sys", 2, "rng"], ["add", 0, 2]];
  const run = new Timeline(program, {
    every: 3,
    world(name, ordinal) {
      calls.push([name, ordinal]);
      return [12, 99, 4][ordinal];
    },
  });
  const states = [run.inspect()];
  for (const _ of program) {
    run.step();
    states.push(run.inspect());
  }
  const end = run.inspect();
  assert.deepEqual(calls, [["input", 0], ["clock", 1], ["rng", 2]]);
  assert.deepEqual(end.regs, [16, 99, 4, 0]);

  run.seekToStep(3);
  assert.equal(run.inspect().cursor, 2, "boundary 3 has consumed two answers");
  run.step();
  run.step();
  run.step();
  assert.deepEqual(run.inspect(), end);

  for (let t = program.length; t >= 0; t--) {
    run.seekToStep(t);
    assert.deepEqual(run.inspect(), states[t], `boundary ${t} must match the first visit`);
  }
  run.seekToStep(program.length);
  run.stepBack(2);
  assert.deepEqual(run.inspect(), states[program.length - 2]);
  assert.equal(calls.length, 3, "replay must never consult the live world");
  assert.throws(() => run.seekToStep(program.length + 1), RangeError);
});

test("[INV-2] a branch that skips an idle frame still receives the recorded answers in call order", () => {
  const log = [];
  const parent = new Timeline(SKIPPABLE, { every: 4, world: freshWorld(log) });
  const original = runToEnd(parent, SKIPPABLE.length);
  assert.equal(original.memory[5], (48 + 85 + 122) & 255);
  assert.equal(log.length, 3);

  parent.seekToStep(2);
  const branch = parent.fork({ replaceNext: ["jnz", 3, 4] });
  const patched = runToEnd(branch, SKIPPABLE.length);

  assert.equal(log.length, 3, "holding inputs constant means zero new requests to the live world");
  assert.equal(patched.step, original.step - 1, "the branch is exactly one instruction shorter");
  assert.equal(patched.cursor, 3);
  assert.deepEqual(patched.regs, original.regs, "skipping an idle frame cannot change any register");
  assert.deepEqual(patched.memory, original.memory, "skipping an idle frame cannot change the stored total");
});

test("[INV-3] a branch that runs extra instructions keeps answers aligned and rewinds through its own history", () => {
  const log = [];
  const parent = new Timeline(REPEATABLE, { every: 4, world: freshWorld(log) });
  const original = runToEnd(parent, REPEATABLE.length);
  assert.equal(original.memory[2], 1 + 48 + 85);

  parent.seekToStep(3);
  const branch = parent.fork({ replaceNext: ["jnz", 1, 2] });
  const states = new Map([[branch.stepCount, branch.inspect()]]);
  while (branch.inspect().pc < REPEATABLE.length) {
    branch.step();
    states.set(branch.stepCount, branch.inspect());
  }
  const patched = branch.inspect();

  assert.equal(patched.step, original.step + 2, "the counter bump and the idle row run twice");
  assert.equal(patched.memory[2], 2 + 48 + 85, "only the patched counter bump may change the total");
  assert.deepEqual(patched.regs.slice(2), original.regs.slice(2), "both reads see their original answers");
  assert.equal(log.length, 2, "no new requests to the live world");

  for (const [boundary, expected] of states) {
    branch.seekToStep(boundary);
    assert.deepEqual(branch.inspect(), expected, `branch boundary ${boundary} must replay identically`);
  }
  assert.equal(log.length, 2);
});

test("[INV-4] forking leaves the parent replayable and reads past the recorded tape use the branch's own world", () => {
  const parentLog = [];
  const program = [["sys", 0, "input"], ["nop"], ["sys", 1, "input"], ["add", 0, 1], ["store", 1, 0]];
  const parent = new Timeline(program, { every: 2, world: freshWorld(parentLog) });
  parent.step();
  parent.step();
  const paused = parent.inspect();

  let branchCalls = 0;
  const branch = parent.fork({ world: () => { branchCalls++; return 211; } });
  const branchEnd = runToEnd(branch, program.length);
  assert.equal(branchEnd.memory[1], (48 + 211) & 255);
  assert.equal(branchCalls, 1, "only the read the parent never made reaches the branch world");
  assert.deepEqual(parent.inspect(), paused, "the parent stays paused where it was");
  assert.equal(parentLog.length, 1);

  const parentEnd = runToEnd(parent, program.length);
  assert.equal(parentEnd.memory[1], 48 + 85, "the parent records its own future, not the branch's");
  branch.seekToStep(0);
  assert.deepEqual(runToEnd(branch, program.length), branchEnd);
  parent.seekToStep(0);
  assert.deepEqual(runToEnd(parent, program.length), parentEnd);
  assert.equal(branchCalls, 1);
  assert.equal(parentLog.length, 2);
});

test("[INV-5] a patch that changes which outside source is asked halts as a divergence at an intact boundary", () => {
  const log = [];
  const parent = new Timeline(SKIPPABLE, { every: 4, world: freshWorld(log) });
  runToEnd(parent, SKIPPABLE.length);
  parent.seekToStep(4);
  const branch = parent.fork({ replaceNext: ["sys", 1, "rng"] });
  const before = branch.inspect();
  assert.throws(() => branch.step(), /divergence/);
  assert.deepEqual(branch.inspect(), before, "a refused answer must not advance the machine");
  assert.equal(log.length, 3);

  const bad = new Timeline([["sys", 0, "clock"]], { world: () => 256 });
  assert.throws(() => bad.step(), /byte/);
  assert.equal(bad.inspect().step, 0);
  assert.equal(bad.inspect().cursor, 0);
});
