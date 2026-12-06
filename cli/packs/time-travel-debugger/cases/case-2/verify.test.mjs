import test from "node:test";
import assert from "node:assert/strict";
import { Machine, Timeline } from "./solution.mjs";

// Byte 1 is changed at instruction 1 (0 -> 2) and again at instruction 5 (2 -> 7).
// Instruction 6 stores 7 over 7, which changes nothing.
const LEDGER = [
  ["sys", 0, "input"], ["store", 1, 0], ["load", 1, 1], ["set", 2, 5],
  ["add", 1, 2], ["store", 1, 1], ["store", 1, 1], ["nop"],
];

function recordLedger(every) {
  const calls = [];
  const run = new Timeline(LEDGER, { every, world: (name, ordinal) => { calls.push([name, ordinal]); return 2; } });
  const states = [run.inspect()];
  for (const _ of LEDGER) {
    run.step();
    states.push(run.inspect());
  }
  return { run, calls, states };
}

// A counted loop. r3 holds 255 (minus one in a byte), r0 counts passes down to zero.
// Every pass reads one outside byte and stores it at byte 2, then stores the counter
// at byte 3. The store at program counter 3 therefore runs once per pass, at dynamic
// instructions 3, 8, 13, ... and the store at program counter 5 at 5, 10, 15, ...
function loopProgram(passes) {
  return [
    ["set", 3, 255], ["set", 0, passes],
    ["sys", 1, "input"], ["store", 2, 1], ["add", 0, 3], ["store", 3, 0], ["jnz", 0, 2],
    ["nop"],
  ];
}

// The test's own interpreter. It shares no code with the solution and never looks at
// the write events the solution reports: a change is a byte that differs between the
// memory before and after one dynamic instruction.
function interpret(program, answers = [], memorySize = 16) {
  const memory = new Uint8Array(memorySize);
  const regs = new Uint8Array(4);
  const changes = [];
  let pc = 0;
  let step = 0;
  let cursor = 0;
  while (pc < program.length) {
    if (step > 100000) throw new Error("oracle program does not halt");
    const [op, a, b] = program[pc];
    const before = memory.slice();
    let next = pc + 1;
    if (op === "set") regs[a] = b;
    else if (op === "add") regs[a] += regs[b];
    else if (op === "load") regs[a] = memory[b];
    else if (op === "store") memory[a] = regs[b];
    else if (op === "sys") regs[a] = answers[cursor++];
    else if (op === "jnz" && regs[a] !== 0) next = b;
    for (let addr = 0; addr < memorySize; addr++) {
      if (before[addr] !== memory[addr]) changes.push({ step, addr, before: before[addr], after: memory[addr] });
    }
    pc = next;
    step++;
  }
  const lastChange = (addr, stop) => changes.findLast((c) => c.addr === addr && c.step < stop) ?? null;
  return { steps: step, memory: Array.from(memory), lastChange };
}

function record(program, answers, every, steps) {
  const run = new Timeline(program, { every, world: (_name, ordinal) => answers[ordinal] });
  for (let i = 0; i < steps; i++) run.step();
  return run;
}

// Counts every instruction the solution executes, live or replayed, by wrapping the
// exported Machine.prototype.step while fn runs. The count is taken by the test.
function countExecuted(fn) {
  const original = Machine.prototype.step;
  let executed = 0;
  Machine.prototype.step = function countedStep(...args) {
    executed++;
    return original.apply(this, args);
  };
  try {
    return { result: fn(), executed };
  } finally {
    Machine.prototype.step = original;
  }
}

test("[INV-1] recorded run rewinds exactly and a byte changed once in the window reports that instruction", () => {
  const { run, calls, states } = recordLedger(8);
  assert.equal(states[8].memory[1], 7);
  for (let t = 8; t >= 0; t--) {
    run.seekToStep(t);
    assert.deepEqual(run.inspect(), states[t], `boundary ${t} must match the first visit`);
  }
  run.seekToStep(8);
  assert.deepEqual(run.reverseWatch(1, 5), { step: 1, addr: 1, before: 0, after: 2 });
  assert.equal(run.reverseWatch(1, 1), null, "nothing changed byte 1 before instruction 1 ran");
  assert.equal(run.reverseWatch(2, 8), null, "byte 2 is never written");
  assert.equal(calls.length, 1);
});

test("[INV-2] when a byte changes twice inside one checkpoint interval the latest change before the stop wins", () => {
  const { run } = recordLedger(8);
  assert.deepEqual(
    run.reverseWatch(1, 8),
    { step: 5, addr: 1, before: 2, after: 7 },
    "the value seen at boundary 8 was produced by instruction 5",
  );
  assert.deepEqual(run.reverseWatch(1, 6), { step: 5, addr: 1, before: 2, after: 7 });
  assert.equal(run.reverseWatch(1).step, 5, "the default stop is the current boundary");
  assert.equal(run.reverseWatch(1).after, run.inspect().memory[1], "the reported write explains the byte now in memory");
});

test("[INV-3] reverse watch agrees with an independently interpreted memory history for every address, stop boundary and checkpoint spacing", () => {
  const generated = [];
  let seed = 23;
  for (let i = 0; i < 50; i++) {
    seed = (seed * 48271) % 2147483647;
    generated.push(["set", 0, seed % 4], ["store", (seed >>> 4) % 7, 0]);
  }
  const fixtures = [
    ["straight-line", generated, []],
    ["loop", loopProgram(9), [9, 9, 4, 0, 0, 7, 7, 200, 3]],
  ];
  for (const [label, program, answers] of fixtures) {
    const oracle = interpret(program, answers);
    for (const every of [1, 3, 7, 16]) {
      const run = record(program, answers, every, oracle.steps);
      assert.equal(run.end, oracle.steps, `${label}: every instruction was recorded`);
      assert.deepEqual(run.inspect().memory, oracle.memory, `${label}: final memory matches the oracle`);
      for (let stop = 0; stop <= run.end; stop++) {
        for (let addr = 0; addr < 7; addr++) {
          assert.deepEqual(
            run.reverseWatch(addr, stop),
            oracle.lastChange(addr, stop),
            `${label} every=${every} addr=${addr} stop=${stop}`,
          );
        }
      }
    }
  }
});

test("[INV-4] asking the question never moves the paused run, never calls the world and rejects bad ranges", () => {
  const { run, calls, states } = recordLedger(2);
  run.seekToStep(3);
  const paused = run.inspect();
  assert.deepEqual(paused, states[3]);

  const answer = run.reverseWatch(1, 5);
  assert.equal(answer.step, 1, "the stop boundary is exclusive: instruction 5 has not run at boundary 5");
  assert.equal(run.reverseWatch(1, 7).step, 5, "a store of an unchanged value is not a change");
  assert.equal(run.reverseWatch(1).step, 1, "the default stop is the paused boundary");
  assert.deepEqual(run.inspect(), paused, "the paused machine must not move");
  assert.equal(calls.length, 1, "queries replay from the recording");

  assert.throws(() => run.reverseWatch(-1, 8), RangeError);
  assert.throws(() => run.reverseWatch(16, 8), RangeError);
  assert.throws(() => run.reverseWatch(1, 9), RangeError);
  run.step();
  assert.deepEqual(run.inspect(), states[4], "stepping after a query continues the same history");
});

test("[INV-5] the search walks back across checkpoint intervals that never touched the byte", () => {
  const program = [["set", 0, 9], ["store", 4, 0]];
  for (let i = 0; i < 20; i++) program.push(["set", 1, i + 1], ["store", 6, 1]);
  const run = new Timeline(program, { every: 2 });
  for (const _ of program) run.step();
  assert.deepEqual(run.reverseWatch(4, run.end), { step: 1, addr: 4, before: 0, after: 9 });
  assert.deepEqual(run.reverseWatch(6, run.end), { step: 41, addr: 6, before: 19, after: 20 });
  assert.equal(run.reverseWatch(5, run.end), null);
});

test("[INV-6] inside a loop the answer is the dynamic instruction number, not the program counter of the store", () => {
  // Six passes. Byte 2 receives 9, 9, 4, 0, 0, 7 from the store at program counter 3,
  // which runs at dynamic instructions 3, 8, 13, 18, 23 and 28. Passes 2 and 5 store
  // the value already there, so only 3, 13, 18 and 28 change the byte.
  const program = loopProgram(6);
  const run = record(program, [9, 9, 4, 0, 0, 7], 5, 33);
  assert.equal(run.end, 33);
  assert.deepEqual(run.reverseWatch(2, 33), { step: 28, addr: 2, before: 0, after: 7 });
  assert.deepEqual(run.reverseWatch(2, 28), { step: 18, addr: 2, before: 4, after: 0 }, "pass 5 stored 0 over 0");
  assert.deepEqual(run.reverseWatch(2, 13), { step: 3, addr: 2, before: 0, after: 9 }, "pass 2 stored 9 over 9");
  assert.deepEqual(run.reverseWatch(3, 33), { step: 30, addr: 3, before: 1, after: 0 });
  assert.deepEqual(run.reverseWatch(3, 30), { step: 25, addr: 3, before: 2, after: 1 });

  const named = new Set();
  for (let stop = 0; stop <= run.end; stop++) {
    const hit = run.reverseWatch(2, stop);
    if (hit) named.add(hit.step);
  }
  assert.deepEqual([...named].sort((x, y) => x - y), [3, 13, 18, 28], "one store instruction, four different answers");
  assert.ok(run.reverseWatch(2, 33).step >= program.length, "a dynamic instruction number can exceed every program counter");
});

test("[INV-7] a query for a recent change re-executes only the intervals back to that change, never the whole recording", () => {
  // 200 passes of the loop: 1,003 dynamic instructions. Bytes 2 and 3 change in every pass.
  const program = loopProgram(200);
  const answers = Array.from({ length: 200 }, (_, k) => (k * 7 + 3) % 251);
  const oracle = interpret(program, answers);
  assert.equal(oracle.steps, 1003);

  for (const every of [5, 16]) {
    const run = new Timeline(program, { every, world: (_name, ordinal) => answers[ordinal] });
    const live = countExecuted(() => { for (let i = 0; i < oracle.steps; i++) run.step(); });
    assert.equal(live.executed, oracle.steps, "instructions must execute through Machine.step so replay work can be counted");

    for (const stop of [run.end, run.end - 1, 900, 617, 333, 128]) {
      for (const addr of [2, 3]) {
        const change = oracle.lastChange(addr, stop);
        const distance = stop - change.step;
        assert.ok(distance <= 5, "fixture: the change sits within one loop pass of the stop");
        const { executed } = countExecuted(() => run.reverseWatch(addr, stop));
        assert.ok(
          executed <= distance + 2 * every,
          `every=${every} addr=${addr} stop=${stop}: re-executed ${executed} instructions for a change ${distance} back; ` +
            `the budget is the distance plus two checkpoint intervals (${distance + 2 * every})`,
        );
      }
    }
    assert.deepEqual(run.inspect().memory, oracle.memory, "counting queries leaves the paused run alone");
  }
});
