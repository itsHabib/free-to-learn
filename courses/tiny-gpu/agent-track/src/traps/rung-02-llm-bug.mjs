// TRAP MODULE for rung 2. Same exports as the reference, one plausible bug: ELSE uses ~thenMask instead of parent & ~thenMask.
// Used by test/rung-02.test.mjs to prove the suite catches it. See prompts/rung-02.md.
// Rung 2 reference: structured IF / ELSE / ENDIF on a 32-lane warp with a mask stack.
//
// The warp has one program counter. When lanes disagree about a condition, the warp runs the
// THEN side with some lanes switched off, then the ELSE side with the others, then switches the
// original lanes back on at ENDIF (reconvergence).
//
// Invariants this module keeps:
// 1. THEN mask = parent & cond. ELSE mask = parent & ~cond (= parent & ~thenMask). A lane that was
//    off when the IF began stays off on both sides.
// 2. ENDIF restores the exact mask that was active when the matching IF began.
// 3. Lanes outside the active mask are never written.
// 4. Cost model: an ALU instruction costs one cycle when at least one lane is active and zero when
//    none is (the warp jumps over an empty side). Control ops (IF/ELSE/ENDIF) cost nothing.
//    So a divergent branch pays for both sides and a uniform branch pays for one.

export const WARP_SIZE = 32;
export const FULL_MASK = 0xffffffff;

const COMPARE = {
  LT: (a, b) => a < b,
  LE: (a, b) => a <= b,
  EQ: (a, b) => a === b,
  NE: (a, b) => a !== b,
  GE: (a, b) => a >= b,
  GT: (a, b) => a > b,
};

export function runSimt(program, { numRegs = 8, initMask = FULL_MASK, init } = {}) {
  if (!Array.isArray(program)) throw new TypeError('program must be an array of instructions');
  const state = {
    regs: makeRegs(numRegs, init),
    numRegs,
    mask: checkMask(initMask),
    stack: [],
    cycles: 0,
  };
  for (let pc = 0; pc < program.length; pc++) execute(state, program[pc], pc);
  if (state.stack.length > 0) {
    throw new SyntaxError(`IF at pc ${state.stack.at(-1).pc} has no ENDIF`);
  }
  return { regs: state.regs, mask: state.mask, cycles: state.cycles };
}

function execute(state, instr, pc) {
  const op = instr?.op;
  if (op === 'IF') return enterIf(state, instr, pc);
  if (op === 'ELSE') return enterElse(state, pc);
  if (op === 'ENDIF') return leaveIf(state, pc);
  const alu = ALU[op];
  if (!alu) throw new SyntaxError(`unknown op ${JSON.stringify(op)} at pc ${pc}`);
  if (state.mask === 0) return validate(state, instr, alu);
  state.cycles += 1;
  writeActive(state, instr.dst, (lane) => alu(state, instr, lane));
}

function enterIf(state, instr, pc) {
  const test = COMPARE[instr.cmp];
  if (!test) throw new SyntaxError(`IF at pc ${pc} has unknown cmp ${JSON.stringify(instr.cmp)}`);
  const values = register(state, instr.a);
  const imm = immediate(instr.imm);
  const parent = state.mask;
  let cond = 0;
  for (let lane = 0; lane < WARP_SIZE; lane++) {
    if (test(values[lane], imm)) cond |= 1 << lane;
  }
  const thenMask = (parent & cond) >>> 0;
  state.stack.push({ pc, parent, thenMask, inElse: false });
  state.mask = thenMask;
}

function enterElse(state, pc) {
  const top = state.stack.at(-1);
  if (!top) throw new SyntaxError(`ELSE at pc ${pc} has no IF`);
  if (top.inElse) throw new SyntaxError(`second ELSE at pc ${pc} for IF at pc ${top.pc}`);
  top.inElse = true;
  // Only lanes that were active at the IF and failed the condition run the ELSE side.
  state.mask = ~top.thenMask >>> 0;
}

function leaveIf(state, pc) {
  const top = state.stack.pop();
  if (!top) throw new SyntaxError(`ENDIF at pc ${pc} has no IF`);
  state.mask = top.parent;
}

const ALU = {
  MOV: (s, i) => immediate(i.imm),
  LANEID: (s, i, lane) => lane,
  ACTIVEMASK: (s) => s.mask | 0,
  ADD: (s, i, lane) => (register(s, i.a)[lane] + register(s, i.b)[lane]) | 0,
  ADDI: (s, i, lane) => (register(s, i.a)[lane] + immediate(i.imm)) | 0,
  MUL: (s, i, lane) => Math.imul(register(s, i.a)[lane], register(s, i.b)[lane]),
};

// Each ALU result depends only on the same lane, so computing and writing per lane is safe.
function writeActive(state, dstReg, valueOf) {
  const dst = register(state, dstReg);
  for (let lane = 0; lane < WARP_SIZE; lane++) {
    if (((state.mask >>> lane) & 1) === 0) continue;
    dst[lane] = valueOf(lane);
  }
}

// A skipped instruction must still be well formed, so a bad program fails on every path.
function validate(state, instr, alu) {
  register(state, instr.dst);
  if ('a' in instr) register(state, instr.a);
  if ('b' in instr) register(state, instr.b);
  if (alu === ALU.MOV || alu === ALU.ADDI) immediate(instr.imm);
}

function makeRegs(numRegs, init) {
  if (!Number.isInteger(numRegs) || numRegs < 1 || numRegs > 64) {
    throw new RangeError(`numRegs must be an integer from 1 to 64, got ${numRegs}`);
  }
  const regs = [];
  for (let r = 0; r < numRegs; r++) {
    const lanes = new Int32Array(WARP_SIZE);
    if (init?.[r]) lanes.set(Int32Array.from(init[r], (v) => v | 0));
    regs.push(lanes);
  }
  return regs;
}

function register(state, reg) {
  if (!Number.isInteger(reg) || reg < 0 || reg >= state.numRegs) {
    throw new RangeError(`register ${reg} is outside r0..r${state.numRegs - 1}`);
  }
  return state.regs[reg];
}

function immediate(imm) {
  if (!Number.isInteger(imm)) throw new TypeError(`immediate must be an integer, got ${imm}`);
  return imm | 0;
}

function checkMask(mask) {
  if (!Number.isInteger(mask) || mask < -0x80000000 || mask > 0xffffffff) {
    throw new RangeError(`initMask must be a 32-bit integer, got ${mask}`);
  }
  return mask >>> 0;
}
