// TRAP MODULE for rung 1. Same exports as the reference, one plausible bug: the shuffle reads the source register while it is being written.
// Used by test/rung-01.test.mjs to prove the suite catches it. See prompts/rung-01.md.
// Rung 1 reference: a 32-lane warp that executes one instruction at a time, in lockstep.
//
// Data layout: one Int32Array of 32 lanes per register, so warp.regs[r][lane] is register r of
// that lane. A mask is an unsigned 32-bit number; bit `lane` set means the lane is active.
//
// Invariants this module keeps:
// 1. One instruction is one step for the whole warp. Every active lane reads its operands as they
//    were BEFORE the step, then every active lane writes. Shuffles make this matter, because a lane
//    reads another lane's register.
// 2. Inactive lanes never change. They are not counted, read for results or written.
// 3. Arithmetic wraps to signed 32 bits, like the hardware: ADD uses `| 0`, MUL uses Math.imul.
// 4. A shuffle whose source lane is outside 0..31 or inactive returns the reading lane's own
//    source value. (CUDA leaves the inactive case undefined; this course defines it.)

export const WARP_SIZE = 32;
export const FULL_MASK = 0xffffffff;

export function createWarp(numRegs = 8) {
  if (!Number.isInteger(numRegs) || numRegs < 1 || numRegs > 64) {
    throw new RangeError(`numRegs must be an integer from 1 to 64, got ${numRegs}`);
  }
  const regs = [];
  for (let r = 0; r < numRegs; r++) regs.push(new Int32Array(WARP_SIZE));
  return { numRegs, regs };
}

export function writeLanes(warp, reg, values) {
  const target = register(warp, reg);
  if (!values || values.length !== WARP_SIZE) {
    throw new RangeError(`writeLanes needs ${WARP_SIZE} values`);
  }
  target.set(Int32Array.from(values, (v) => v | 0));
}

export function readLanes(warp, reg) {
  return Int32Array.from(register(warp, reg));
}

export function isActive(mask, lane) {
  return ((mask >>> lane) & 1) === 1;
}

export function step(warp, instr, mask = FULL_MASK) {
  checkMask(mask);
  const execute = EXECUTORS[instr?.op];
  if (!execute) throw new SyntaxError(`unknown op ${JSON.stringify(instr?.op)}`);
  execute(warp, instr, mask >>> 0);
  return warp;
}

export function run(warp, program, mask = FULL_MASK) {
  if (!Array.isArray(program)) throw new TypeError('program must be an array of instructions');
  for (const instr of program) step(warp, instr, mask);
  return warp;
}

const EXECUTORS = {
  MOV: (warp, i, mask) => perLane(warp, i.dst, mask, () => immediate(i.imm)),
  LANEID: (warp, i, mask) => perLane(warp, i.dst, mask, (lane) => lane),
  ADD: (warp, i, mask) => binary(warp, i, mask, (a, b) => (a + b) | 0),
  MUL: (warp, i, mask) => binary(warp, i, mask, (a, b) => Math.imul(a, b)),
  SHFL_XOR: (warp, i, mask) => shuffle(warp, i, mask, (lane) => lane ^ laneOffset(i.laneMask)),
  SHFL_DOWN: (warp, i, mask) => shuffle(warp, i, mask, (lane) => lane + laneOffset(i.delta)),
  SHFL_UP: (warp, i, mask) => shuffle(warp, i, mask, (lane) => lane - laneOffset(i.delta)),
};

// Lane-local ops: lane i's result depends only on lane i, so writing in place is safe.
function perLane(warp, dstReg, mask, valueOf) {
  const dst = register(warp, dstReg);
  for (let lane = 0; lane < WARP_SIZE; lane++) {
    if (!isActive(mask, lane)) continue;
    dst[lane] = valueOf(lane);
  }
}

function binary(warp, instr, mask, combine) {
  const a = register(warp, instr.a);
  const b = register(warp, instr.b);
  perLane(warp, instr.dst, mask, (lane) => combine(a[lane], b[lane]));
}

// Cross-lane op: lane i reads another lane's source register. Snapshot the source first so that
// every lane sees the values from before this step, even when dst and src are the same register.
function shuffle(warp, instr, mask, sourceLaneOf) {
  const src = register(warp, instr.src);
  const dst = register(warp, instr.dst);
  const before = src;
  for (let lane = 0; lane < WARP_SIZE; lane++) {
    if (!isActive(mask, lane)) continue;
    dst[lane] = before[resolveSource(mask, lane, sourceLaneOf(lane))];
  }
}

function resolveSource(mask, lane, sourceLane) {
  if (sourceLane < 0 || sourceLane >= WARP_SIZE) return lane;
  if (!isActive(mask, sourceLane)) return lane;
  return sourceLane;
}

function register(warp, reg) {
  if (!Number.isInteger(reg) || reg < 0 || reg >= warp.numRegs) {
    throw new RangeError(`register ${reg} is outside r0..r${warp.numRegs - 1}`);
  }
  return warp.regs[reg];
}

function immediate(imm) {
  if (!Number.isInteger(imm)) throw new TypeError(`immediate must be an integer, got ${imm}`);
  return imm | 0;
}

function laneOffset(value) {
  if (!Number.isInteger(value) || value < 0 || value >= WARP_SIZE) {
    throw new RangeError(`lane offset must be an integer from 0 to 31, got ${value}`);
  }
  return value;
}

function checkMask(mask) {
  if (!Number.isInteger(mask) || mask < -0x80000000 || mask > 0xffffffff) {
    throw new RangeError(`mask must be a 32-bit integer, got ${mask}`);
  }
}
