// Rung 2: nested divergence with a mask stack, and reconvergence.
// Module under test: rung-02-divergence.mjs. Export used: runSimt(program, { numRegs, initMask, init }).

import assert from 'node:assert/strict';
import { assertLanes, defineRungSuite, makeRng } from './helpers.mjs';

const FULL = 0xffffffff;
const REGS = 8;
const CMPS = ['LT', 'LE', 'EQ', 'NE', 'GE', 'GT'];
const TEST = { LT: (a, b) => a < b, LE: (a, b) => a <= b, EQ: (a, b) => a === b, NE: (a, b) => a !== b, GE: (a, b) => a >= b, GT: (a, b) => a > b };
const laneIds = () => Array.from({ length: 32 }, (_, lane) => lane);

// The test's own model: every lane keeps a private stack of booleans, as if it ran alone.
// No masks are combined, so it shares no arithmetic with a mask-stack implementation.
function oracle(program, initMask, init) {
  const regs = init.map((r) => Int32Array.from(r));
  const lanes = laneIds().map((lane) => ({ on: ((initMask >>> lane) & 1) === 1, stack: [] }));
  let cycles = 0;
  for (const instr of program) {
    if (instr.op === 'IF' || instr.op === 'ELSE' || instr.op === 'ENDIF') {
      lanes.forEach((l, lane) => control(l, instr, regs, lane));
      continue;
    }
    const mask = lanes.reduce((m, l, lane) => (l.on ? m | (1 << lane) : m), 0) >>> 0;
    if (mask === 0) continue;
    cycles += 1;
    const before = regs.map((r) => Int32Array.from(r));
    lanes.forEach((l, lane) => {
      if (l.on) regs[instr.dst][lane] = alu(instr, before, lane, mask);
    });
  }
  return { regs, cycles };
}

function control(l, instr, regs, lane) {
  if (instr.op === 'IF') {
    const pass = TEST[instr.cmp](regs[instr.a][lane], instr.imm);
    l.stack.push({ saved: l.on, pass });
    l.on = l.on && pass;
    return;
  }
  const top = l.stack.at(-1);
  if (instr.op === 'ELSE') l.on = top.saved && !top.pass;
  else l.on = l.stack.pop().saved;
}

function alu(instr, r, lane, mask) {
  if (instr.op === 'MOV') return instr.imm | 0;
  if (instr.op === 'LANEID') return lane;
  if (instr.op === 'ACTIVEMASK') return mask | 0;
  if (instr.op === 'ADD') return (r[instr.a][lane] + r[instr.b][lane]) | 0;
  if (instr.op === 'ADDI') return (r[instr.a][lane] + instr.imm) | 0;
  return Math.imul(r[instr.a][lane], r[instr.b][lane]);
}

function randomAlu(rng) {
  const reg = () => rng.int(0, REGS - 1);
  const op = rng.pick(['MOV', 'LANEID', 'ACTIVEMASK', 'ADD', 'ADDI', 'MUL']);
  if (op === 'MOV') return { op, dst: reg(), imm: rng.int(-20, 40) };
  if (op === 'LANEID' || op === 'ACTIVEMASK') return { op, dst: reg() };
  if (op === 'ADDI') return { op, dst: reg(), a: reg(), imm: rng.int(-10, 10) };
  return { op, dst: reg(), a: reg(), b: reg() };
}

function randomBlock(rng, depth, maxDepth, out) {
  const count = rng.int(1, 4);
  for (let i = 0; i < count; i++) {
    if (depth >= maxDepth || !rng.bool(0.4)) {
      out.push(randomAlu(rng));
      continue;
    }
    out.push({ op: 'IF', a: rng.int(0, 3), cmp: rng.pick(CMPS), imm: rng.int(-5, 35) });
    randomBlock(rng, depth + 1, maxDepth, out);
    if (rng.bool(0.7)) {
      out.push({ op: 'ELSE' });
      randomBlock(rng, depth + 1, maxDepth, out);
    }
    out.push({ op: 'ENDIF' });
  }
  return out;
}

function randomInit(rng) {
  const init = [laneIds()];
  for (let r = 1; r < REGS; r++) init.push(Array.from({ length: 32 }, () => rng.int(-5, 35)));
  return init;
}

function compare(impl, program, initMask, init, label) {
  const got = impl.runSimt(program, { numRegs: REGS, initMask, init });
  const want = oracle(program, initMask, init);
  for (let r = 0; r < REGS; r++) assertLanes(got.regs[r], want.regs[r], `${label} r${r}`);
  assert.equal(got.cycles, want.cycles, `${label} cycles`);
  assert.equal(got.mask >>> 0, initMask >>> 0, `${label} final mask`);
}

const block = (n, dst) => Array.from({ length: n }, (_, i) => ({ op: 'ADDI', dst, a: dst, imm: i + 1 }));

const checks = {
  'random-nested-programs-match-per-lane-model'(impl) {
    for (let seed = 1; seed <= 200; seed++) {
      const rng = makeRng(seed);
      const program = randomBlock(rng, 0, rng.int(1, 4), []);
      const initMask = rng.bool(0.5) ? FULL : rng.u32();
      compare(impl, program, initMask, randomInit(rng), `seed ${seed}`);
    }
  },
  'nested-else-respects-parent-mask'(impl) {
    const program = [
      { op: 'IF', a: 0, cmp: 'LT', imm: 16 },
      { op: 'IF', a: 0, cmp: 'LT', imm: 8 },
      { op: 'MOV', dst: 1, imm: 1 },
      { op: 'ELSE' },
      { op: 'ACTIVEMASK', dst: 2 },
      { op: 'ENDIF' },
      { op: 'ENDIF' },
    ];
    const got = impl.runSimt(program, { numRegs: 4, init: [laneIds()] });
    const expected = laneIds().map((lane) => (lane >= 8 && lane < 16 ? 0x0000ff00 : 0));
    assertLanes(got.regs[2], expected, 'inner ELSE must run lanes 8..15 only');
  },
  'reconvergence-restores-exact-parent-mask'(impl) {
    const rng = makeRng(77);
    for (let i = 0; i < 100; i++) {
      const initMask = rng.u32() | 1;
      const program = [
        { op: 'IF', a: 0, cmp: rng.pick(CMPS), imm: rng.int(0, 31) },
        { op: 'IF', a: 0, cmp: rng.pick(CMPS), imm: rng.int(0, 31) },
        { op: 'ELSE' },
        { op: 'ENDIF' },
        { op: 'ACTIVEMASK', dst: 1 },
        { op: 'ELSE' },
        { op: 'ENDIF' },
        { op: 'ACTIVEMASK', dst: 2 },
      ];
      const got = impl.runSimt(program, { numRegs: 4, initMask, init: [laneIds()] });
      for (let lane = 0; lane < 32; lane++) {
        if (((initMask >>> lane) & 1) === 0) continue;
        assert.equal(got.regs[2][lane] >>> 0, initMask >>> 0, `mask after outer ENDIF, lane ${lane}`);
      }
      assert.equal(got.mask >>> 0, initMask >>> 0, 'final mask');
    }
  },
  'lanes-outside-init-mask-untouched'(impl) {
    for (let seed = 300; seed < 400; seed++) {
      const rng = makeRng(seed);
      const initMask = rng.u32() & 0x0fffffff;
      const init = randomInit(rng);
      const got = impl.runSimt(randomBlock(rng, 0, 3, []), { numRegs: REGS, initMask, init });
      for (let lane = 0; lane < 32; lane++) {
        if (((initMask >>> lane) & 1) === 1) continue;
        for (let r = 0; r < REGS; r++) assert.equal(got.regs[r][lane], init[r][lane], `seed ${seed} r${r} lane ${lane}`);
      }
    }
  },
  'divergent-branch-pays-both-sides'(impl) {
    const program = [{ op: 'IF', a: 0, cmp: 'LT', imm: 16 }, ...block(3, 1), { op: 'ELSE' }, ...block(5, 2), { op: 'ENDIF' }];
    assert.equal(impl.runSimt(program, { numRegs: 4, init: [laneIds()] }).cycles, 8);
  },
  'uniform-branch-pays-one-side'(impl) {
    const then = (imm) => [{ op: 'IF', a: 0, cmp: 'LT', imm }, ...block(3, 1), { op: 'ELSE' }, ...block(5, 2), { op: 'ENDIF' }];
    assert.equal(impl.runSimt(then(32), { numRegs: 4, init: [laneIds()] }).cycles, 3, 'all lanes take THEN');
    assert.equal(impl.runSimt(then(0), { numRegs: 4, init: [laneIds()] }).cycles, 5, 'all lanes take ELSE');
    const nested = [{ op: 'IF', a: 0, cmp: 'LT', imm: 0 }, ...then(16), { op: 'ENDIF' }, ...block(2, 3)];
    assert.equal(impl.runSimt(nested, { numRegs: 4, init: [laneIds()] }).cycles, 2, 'skipped nest costs nothing');
  },
  'rejects-malformed-programs'(impl) {
    const run = (program) => impl.runSimt(program, { numRegs: 4 });
    assert.throws(() => run([{ op: 'ELSE' }]), 'ELSE without IF');
    assert.throws(() => run([{ op: 'ENDIF' }]), 'ENDIF without IF');
    assert.throws(() => run([{ op: 'IF', a: 0, cmp: 'LT', imm: 1 }]), 'IF never closed');
    const twoElse = [{ op: 'IF', a: 0, cmp: 'LT', imm: 1 }, { op: 'ELSE' }, { op: 'ELSE' }, { op: 'ENDIF' }];
    assert.throws(() => run(twoElse), 'two ELSE');
    assert.throws(() => run([{ op: 'IF', a: 0, cmp: 'ABOUT', imm: 1 }, { op: 'ENDIF' }]), 'unknown cmp');
    assert.throws(() => run([{ op: 'JUMP', dst: 0 }]), 'unknown op');
    assert.throws(() => run([{ op: 'MOV', dst: 9, imm: 1 }]), 'register out of range');
  },
};

defineRungSuite({
  rung: '02',
  moduleFile: 'rung-02-divergence.mjs',
  checks,
  trapCaughtBy: 'nested-else-respects-parent-mask',
});
