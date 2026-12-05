// Rung 1: lockstep warp and cross-lane shuffle.
// Module under test: rung-01-warp.mjs. Exports used: createWarp, writeLanes, readLanes, step, run.

import assert from 'node:assert/strict';
import { assertLanes, defineRungSuite, makeRng } from './helpers.mjs';

const FULL = 0xffffffff;
const REGS = 8;
const ACTIVE = (mask, lane) => ((mask >>> lane) & 1) === 1;

function seededWarp(impl, rng) {
  const warp = impl.createWarp(REGS);
  const init = [];
  for (let r = 0; r < REGS; r++) {
    const values = Int32Array.from({ length: 32 }, () => (rng.bool() ? rng.i32() : rng.int(-50, 50)));
    impl.writeLanes(warp, r, values);
    init.push(values);
  }
  return { warp, init };
}

const butterfly = (sum, tmp) =>
  [16, 8, 4, 2, 1].flatMap((k) => [
    { op: 'SHFL_XOR', dst: tmp, src: sum, laneMask: k },
    { op: 'ADD', dst: sum, a: sum, b: tmp },
  ]);

// The test's own scalar model: snapshot every register, then compute each active lane.
function oracleStep(regs, instr, mask) {
  const before = regs.map((r) => Int32Array.from(r));
  const source = (lane, from) => (from < 0 || from > 31 || !ACTIVE(mask, from) ? lane : from);
  const value = {
    MOV: () => instr.imm | 0,
    LANEID: (lane) => lane,
    ADD: (lane) => (before[instr.a][lane] + before[instr.b][lane]) | 0,
    MUL: (lane) => Math.imul(before[instr.a][lane], before[instr.b][lane]),
    SHFL_XOR: (lane) => before[instr.src][source(lane, lane ^ instr.laneMask)],
    SHFL_DOWN: (lane) => before[instr.src][source(lane, lane + instr.delta)],
    SHFL_UP: (lane) => before[instr.src][source(lane, lane - instr.delta)],
  }[instr.op];
  for (let lane = 0; lane < 32; lane++) {
    if (ACTIVE(mask, lane)) regs[instr.dst][lane] = value(lane);
  }
}

function randomInstr(rng) {
  const reg = () => rng.int(0, REGS - 1);
  const op = rng.pick(['MOV', 'LANEID', 'ADD', 'MUL', 'SHFL_XOR', 'SHFL_DOWN', 'SHFL_UP']);
  if (op === 'MOV') return { op, dst: reg(), imm: rng.i32() };
  if (op === 'LANEID') return { op, dst: reg() };
  if (op === 'ADD' || op === 'MUL') return { op, dst: reg(), a: reg(), b: reg() };
  const src = reg();
  const dst = rng.bool(0.4) ? src : reg();
  if (op === 'SHFL_XOR') return { op, dst, src, laneMask: rng.int(0, 31) };
  return { op, dst, src, delta: rng.int(0, 31) };
}

function randomMask(rng) {
  return rng.pick([FULL, FULL, rng.u32(), 0x0000ffff, 0x55555555, 1 << rng.int(0, 31), 0]);
}

function inPlaceShuffle(impl, op, field, expectedSource) {
  const rng = makeRng(101);
  for (let k = 1; k < 32; k++) {
    const { warp, init } = seededWarp(impl, rng);
    impl.step(warp, { op, dst: 2, src: 2, [field]: k }, FULL);
    const expected = init[2].map((_, lane) => init[2][expectedSource(lane, k)]);
    assertLanes(impl.readLanes(warp, 2), expected, `${op} r2, r2, ${k}`);
  }
}

const checks = {
  'butterfly-sum-reaches-every-lane'(impl) {
    for (let seed = 1; seed <= 60; seed++) {
      const rng = makeRng(seed);
      const { warp, init } = seededWarp(impl, rng);
      impl.run(warp, butterfly(0, 1), FULL);
      const total = init[0].reduce((s, v) => (s + v) | 0, 0);
      assertLanes(impl.readLanes(warp, 0), new Int32Array(32).fill(total), `butterfly seed ${seed}`);
    }
  },
  'shfl-xor-dst-equals-src'(impl) {
    inPlaceShuffle(impl, 'SHFL_XOR', 'laneMask', (lane, k) => lane ^ k);
  },
  'shfl-up-dst-equals-src'(impl) {
    inPlaceShuffle(impl, 'SHFL_UP', 'delta', (lane, k) => (lane - k >= 0 ? lane - k : lane));
  },
  'shfl-down-dst-equals-src'(impl) {
    inPlaceShuffle(impl, 'SHFL_DOWN', 'delta', (lane, k) => (lane + k <= 31 ? lane + k : lane));
  },
  'inactive-lanes-keep-their-values'(impl) {
    const rng = makeRng(7);
    for (let i = 0; i < 300; i++) {
      const { warp, init } = seededWarp(impl, rng);
      const instr = randomInstr(rng);
      const mask = randomMask(rng);
      impl.step(warp, instr, mask);
      for (let r = 0; r < REGS; r++) {
        const after = impl.readLanes(warp, r);
        for (let lane = 0; lane < 32; lane++) {
          if (r === instr.dst && ACTIVE(mask, lane)) continue;
          assert.equal(after[lane], init[r][lane], `${instr.op} changed r${r} lane ${lane} (mask ${mask >>> 0})`);
        }
      }
    }
  },
  'inactive-source-returns-own-value'(impl) {
    const rng = makeRng(11);
    const { warp, init } = seededWarp(impl, rng);
    // Even lanes active: every partner (lane ^ 1) is inactive, so each lane keeps its own value.
    impl.step(warp, { op: 'SHFL_XOR', dst: 3, src: 4, laneMask: 1 }, 0x55555555);
    const expected = init[3].map((v, lane) => (lane % 2 === 0 ? init[4][lane] : v));
    assertLanes(impl.readLanes(warp, 3), expected, 'SHFL_XOR from inactive partners');
  },
  'random-programs-match-scalar-model'(impl) {
    for (let seed = 1; seed <= 80; seed++) {
      const rng = makeRng(1000 + seed);
      const { warp, init } = seededWarp(impl, rng);
      const regs = init.map((r) => Int32Array.from(r));
      for (let i = 0; i < 24; i++) {
        const instr = randomInstr(rng);
        const mask = randomMask(rng);
        impl.step(warp, instr, mask);
        oracleStep(regs, instr, mask);
      }
      for (let r = 0; r < REGS; r++) assertLanes(impl.readLanes(warp, r), regs[r], `seed ${seed} r${r}`);
    }
  },
  'arithmetic-wraps-to-int32'(impl) {
    const warp = impl.createWarp(4);
    impl.run(warp, [
      { op: 'MOV', dst: 0, imm: 0x7fffffff },
      { op: 'ADD', dst: 1, a: 0, b: 0 },
      { op: 'MUL', dst: 2, a: 0, b: 0 },
      { op: 'LANEID', dst: 3 },
    ]);
    assert.equal(impl.readLanes(warp, 1)[5], -2);
    assert.equal(impl.readLanes(warp, 2)[5], Math.imul(0x7fffffff, 0x7fffffff));
    assert.equal(impl.readLanes(warp, 3)[17], 17);
  },
  'rejects-malformed-instructions'(impl) {
    const warp = impl.createWarp(4);
    assert.throws(() => impl.step(warp, { op: 'NOPE', dst: 0 }), 'unknown op');
    assert.throws(() => impl.step(warp, { op: 'MOV', dst: 4, imm: 1 }), 'register out of range');
    assert.throws(() => impl.step(warp, { op: 'ADD', dst: 0, a: -1, b: 0 }), 'negative register');
    assert.throws(() => impl.step(warp, { op: 'MOV', dst: 0, imm: 1.5 }), 'fractional immediate');
    assert.throws(() => impl.step(warp, { op: 'SHFL_XOR', dst: 0, src: 1, laneMask: 32 }), 'laneMask 32');
  },
};

defineRungSuite({
  rung: '01',
  moduleFile: 'rung-01-warp.mjs',
  checks,
  trapCaughtBy: 'shfl-xor-dst-equals-src',
});
