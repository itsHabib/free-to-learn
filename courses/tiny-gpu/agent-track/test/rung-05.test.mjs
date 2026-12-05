// Rung 5: multi-warp scoreboard and latency-hiding scheduler.
// Module under test: rung-05-scheduler.mjs. Exports used: LATENCY, simulate(programs, options).
// simulate returns { cycles, idleCycles, trace: [{ cycle, warp, pc, op }], regs: Int32Array[] }.

import assert from 'node:assert/strict';
import { assertLanes, defineRungSuite, makeRng } from './helpers.mjs';

const REGS = 6;
const LAT = { MOVI: 1, ADD: 2, MUL: 4, LD: 20 };
const sources = (i) => (i.op === 'ADD' || i.op === 'MUL' ? [i.a, i.b] : []);

function memoryOf(rng, words = 64) {
  return Int32Array.from({ length: words }, () => rng.i32());
}

// The test's model of the meaning: run each warp alone, one instruction at a time.
function sequential(programs, memory) {
  return programs.map((program) => {
    const r = new Int32Array(REGS);
    for (const i of program) {
      if (i.op === 'MOVI') r[i.dst] = i.imm;
      else if (i.op === 'ADD') r[i.dst] = (r[i.a] + r[i.b]) | 0;
      else if (i.op === 'MUL') r[i.dst] = Math.imul(r[i.a], r[i.b]);
      else r[i.dst] = memory[i.addr];
    }
    return r;
  });
}

function randomProgram(rng, length, memWords) {
  const reg = () => rng.int(0, REGS - 1);
  return Array.from({ length }, () => {
    const roll = rng.next();
    if (roll < 0.3) return { op: 'LD', dst: reg(), addr: rng.int(0, memWords - 1) };
    if (roll < 0.5) return { op: 'MOVI', dst: reg(), imm: rng.int(-9, 9) };
    return { op: rng.pick(['ADD', 'MUL']), dst: reg(), a: reg(), b: reg() };
  });
}

function randomCase(seed) {
  const rng = makeRng(seed);
  const memory = memoryOf(rng);
  const programs = Array.from({ length: rng.int(1, 6) }, () => randomProgram(rng, rng.int(4, 30), memory.length));
  return { programs, memory };
}

const run = (impl, programs, memory, policy) => impl.simulate(programs, { numRegs: REGS, memory, policy, latency: LAT });

// Replays the trace: each register becomes readable `latency` cycles after its producer issued.
function hazardViolation(programs, trace, checkDst) {
  const readyAt = programs.map(() => new Array(REGS).fill(0));
  for (const t of trace) {
    const i = programs[t.warp][t.pc];
    const ready = readyAt[t.warp];
    const bad = sources(i).find((r) => t.cycle < ready[r]);
    if (bad !== undefined) return `warp ${t.warp} pc ${t.pc} ${i.op} read r${bad} at ${t.cycle}, ready at ${ready[bad]}`;
    if (checkDst && t.cycle < ready[i.dst]) return `warp ${t.warp} pc ${t.pc} overwrote pending r${i.dst}`;
    ready[i.dst] = t.cycle + LAT[i.op];
  }
  return null;
}

function memoryHeavy(warps) {
  return Array.from({ length: warps }, (_, w) =>
    Array.from({ length: 8 }, (_, k) => [
      { op: 'LD', dst: 1, addr: w * 8 + k },
      { op: 'ADD', dst: 2, a: 2, b: 1 },
    ]).flat(),
  );
}

const checks = {
  'final-registers-match-sequential'(impl) {
    for (let seed = 1; seed <= 150; seed++) {
      const { programs, memory } = randomCase(seed);
      const want = sequential(programs, memory);
      for (const policy of ['gto', 'rr']) {
        const got = run(impl, programs, memory, policy);
        want.forEach((regs, w) => assertLanes(got.regs[w], regs, `seed ${seed} ${policy} warp ${w}`));
      }
    }
  },
  'raw-waits-for-producer'(impl) {
    for (let seed = 1; seed <= 150; seed++) {
      const { programs, memory } = randomCase(seed);
      for (const policy of ['gto', 'rr']) {
        const problem = hazardViolation(programs, run(impl, programs, memory, policy).trace, false);
        assert.equal(problem, null, `seed ${seed} ${policy}`);
      }
    }
  },
  'waw-waits-for-producer'(impl) {
    const memory = Int32Array.of(111);
    const programs = [[{ op: 'LD', dst: 1, addr: 0 }, { op: 'MOVI', dst: 1, imm: 5 }]];
    const got = run(impl, programs, memory, 'gto');
    assert.equal(got.regs[0][1], 5, 'the newer MOVI must land last');
    assert.equal(got.trace[1].cycle, 20, 'MOVI waits for the load to land');
    for (let seed = 1; seed <= 100; seed++) {
      const c = randomCase(seed);
      assert.equal(hazardViolation(c.programs, run(impl, c.programs, c.memory, 'gto').trace, true), null, `seed ${seed}`);
    }
  },
  'one-issue-per-cycle-in-program-order'(impl) {
    for (let seed = 1; seed <= 60; seed++) {
      const { programs, memory } = randomCase(seed);
      const { trace } = run(impl, programs, memory, seed % 2 ? 'gto' : 'rr');
      const total = programs.reduce((s, p) => s + p.length, 0);
      assert.equal(trace.length, total, 'every instruction issues once');
      trace.forEach((t, k) => k > 0 && assert.ok(t.cycle > trace[k - 1].cycle, 'one issue per cycle'));
      const next = programs.map(() => 0);
      for (const t of trace) assert.equal(t.pc, next[t.warp]++, `warp ${t.warp} issues in order`);
    }
  },
  'cycles-and-idle-accounting'(impl) {
    for (let seed = 1; seed <= 60; seed++) {
      const { programs, memory } = randomCase(seed);
      const got = run(impl, programs, memory, 'gto');
      const end = Math.max(...got.trace.map((t) => t.cycle + LAT[programs[t.warp][t.pc].op]));
      assert.equal(got.cycles, end, `seed ${seed}: cycles end when the last write lands`);
      assert.equal(got.idleCycles, got.cycles - got.trace.length, `seed ${seed}: idle = cycles - issues`);
    }
  },
  'more-warps-hide-latency'(impl) {
    const memory = Int32Array.from({ length: 64 }, (_, i) => i * 3 + 1);
    for (const policy of ['gto', 'rr']) {
      const one = run(impl, memoryHeavy(1), memory, policy);
      const four = run(impl, memoryHeavy(4), memory, policy);
      assert.ok(four.cycles < 2 * one.cycles, `${policy}: 4 warps took ${four.cycles}, 1 warp took ${one.cycles}`);
      assert.ok(four.idleCycles / four.cycles < one.idleCycles / one.cycles, `${policy}: idle share must shrink`);
    }
  },
  'policy-issue-order'(impl) {
    const programs = [0, 1].map(() => [1, 2, 3].map((imm) => ({ op: 'MOVI', dst: imm, imm })));
    const order = (policy) => run(impl, programs, new Int32Array(1), policy).trace.map((t) => t.warp);
    assert.deepEqual(order('gto'), [0, 0, 0, 1, 1, 1], 'greedy stays on warp 0');
    assert.deepEqual(order('rr'), [0, 1, 0, 1, 0, 1], 'round robin alternates');
  },
  'deterministic'(impl) {
    const { programs, memory } = randomCase(999);
    assert.deepEqual(run(impl, programs, memory, 'gto'), run(impl, programs, memory, 'gto'));
  },
  'rejects-malformed-input'(impl) {
    const memory = new Int32Array(4);
    assert.throws(() => run(impl, [[{ op: 'DIV', dst: 0, a: 1, b: 2 }]], memory, 'gto'), 'unknown op');
    assert.throws(() => run(impl, [[{ op: 'ADD', dst: 0, a: 9, b: 2 }]], memory, 'gto'), 'bad register');
    assert.throws(() => run(impl, [[{ op: 'LD', dst: 0, addr: 4 }]], memory, 'gto'), 'address outside memory');
    assert.throws(() => run(impl, [[{ op: 'MOVI', dst: 0, imm: 1 }]], memory, 'lottery'), 'unknown policy');
  },
};

defineRungSuite({
  rung: '05',
  moduleFile: 'rung-05-scheduler.mjs',
  checks,
  trapCaughtBy: 'raw-waits-for-producer',
});
