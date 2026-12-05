// TRAP MODULE for rung 5. Same exports as the reference, one plausible bug: the scoreboard checks only the destination register, not the sources.
// Used by test/rung-05.test.mjs to prove the suite catches it. See prompts/rung-05.md.
// Rung 5 reference: several warps, a scoreboard, and a scheduler that hides memory latency.
//
// Each warp runs its own instruction list in order. The core issues at most ONE instruction per
// cycle, from whichever warp the policy picks. An instruction issued at cycle t with latency L
// writes its result at the start of cycle t + L. Operands are read at issue.
//
// Scoreboard: one pending bit per register per warp, set at issue and cleared when the write lands.
// Invariants this module keeps:
// 1. RAW: an instruction may not issue while any of its SOURCE registers has a pending write.
// 2. WAW: it may not issue while its DESTINATION has a pending write (an older, slower write would
//    otherwise land last and overwrite the newer value).
// 3. WAR needs no check: issue is in order and operands are read at issue.
// 4. So the final registers always equal running each warp's list one instruction at a time.
//
// Policies:
//   'rr'  loose round robin: start looking at the warp after the one that issued last.
//   'gto' greedy then oldest: keep issuing from the last warp while it can; when it stalls, pick
//         the oldest ready warp (lowest warp index, which is launch order).
//
// Instructions: { op: 'MOVI', dst, imm } | { op: 'ADD'|'MUL', dst, a, b } | { op: 'LD', dst, addr }
// LD reads memory[addr], a read-only Int32Array shared by all warps.

export const LATENCY = Object.freeze({ MOVI: 1, ADD: 2, MUL: 4, LD: 20 });
export const POLICIES = Object.freeze(['rr', 'gto']);

export function sourcesOf(instr) {
  if (instr.op === 'ADD' || instr.op === 'MUL') return [instr.a, instr.b];
  return [];
}

export function simulate(programs, options = {}) {
  const { numRegs = 8, memory = new Int32Array(0), policy = 'gto', latency = LATENCY } = options;
  const maxCycles = options.maxCycles ?? 1_000_000;
  if (!POLICIES.includes(policy)) throw new RangeError(`unknown policy ${JSON.stringify(policy)}`);
  const warps = makeWarps(programs, numRegs, memory);
  const inflight = [];
  const trace = [];
  let cycle = 0;
  let last = -1;
  let idleCycles = 0;
  for (;;) {
    retire(warps, inflight, cycle);
    if (finished(warps, inflight)) break;
    if (cycle >= maxCycles) throw new Error(`no finish within ${maxCycles} cycles`);
    const warp = pick(warps, policy, last);
    if (warp) {
      issue(warp, cycle, { inflight, trace, latency, memory });
      last = warp.id;
    } else {
      idleCycles += 1;
    }
    cycle += 1;
  }
  return { cycles: cycle, idleCycles, trace, regs: warps.map((w) => w.regs) };
}

export function canIssue(warp) {
  const instr = warp.program[warp.pc];
  if (!instr) return false;
  return !warp.pending[instr.dst];
}

function pick(warps, policy, last) {
  if (policy === 'gto' && last >= 0 && canIssue(warps[last])) return warps[last];
  const start = policy === 'rr' ? last + 1 : 0;
  for (let k = 0; k < warps.length; k++) {
    const warp = warps[(start + k) % warps.length];
    if (canIssue(warp)) return warp;
  }
  return null;
}

function issue(warp, cycle, { inflight, trace, latency, memory }) {
  const instr = warp.program[warp.pc];
  const value = evaluate(warp, instr, memory);
  const wait = latency[instr.op];
  if (!Number.isInteger(wait) || wait < 1) throw new RangeError(`latency for ${instr.op} must be >= 1`);
  warp.pending[instr.dst] = 1;
  inflight.push({ warp, dst: instr.dst, value, readyAt: cycle + wait });
  trace.push({ cycle, warp: warp.id, pc: warp.pc, op: instr.op });
  warp.pc += 1;
}

function evaluate(warp, instr, memory) {
  const r = warp.regs;
  if (instr.op === 'MOVI') return instr.imm | 0;
  if (instr.op === 'ADD') return (r[instr.a] + r[instr.b]) | 0;
  if (instr.op === 'MUL') return Math.imul(r[instr.a], r[instr.b]);
  return memory[instr.addr];
}

// Land every write whose time has come, then clear its scoreboard bit.
function retire(warps, inflight, cycle) {
  for (let i = inflight.length - 1; i >= 0; i--) {
    const write = inflight[i];
    if (write.readyAt > cycle) continue;
    write.warp.regs[write.dst] = write.value;
    write.warp.pending[write.dst] = 0;
    inflight.splice(i, 1);
  }
}

function finished(warps, inflight) {
  return inflight.length === 0 && warps.every((w) => w.pc >= w.program.length);
}

function makeWarps(programs, numRegs, memory) {
  if (!Array.isArray(programs) || programs.length === 0) {
    throw new TypeError('programs must be a non-empty array, one instruction list per warp');
  }
  if (!Number.isInteger(numRegs) || numRegs < 1) throw new RangeError('numRegs must be >= 1');
  return programs.map((program, id) => {
    if (!Array.isArray(program)) throw new TypeError(`warp ${id} program must be an array`);
    program.forEach((instr, pc) => checkInstr(instr, numRegs, memory, `warp ${id} pc ${pc}`));
    return { id, program, pc: 0, regs: new Int32Array(numRegs), pending: new Uint8Array(numRegs) };
  });
}

function checkInstr(instr, numRegs, memory, where) {
  const reg = (r) => Number.isInteger(r) && r >= 0 && r < numRegs;
  if (!(instr?.op in LATENCY)) throw new SyntaxError(`${where}: unknown op ${JSON.stringify(instr?.op)}`);
  if (!reg(instr.dst)) throw new RangeError(`${where}: bad dst ${instr.dst}`);
  if (!sourcesOf(instr).every(reg)) throw new RangeError(`${where}: bad source register`);
  if (instr.op === 'MOVI' && !Number.isInteger(instr.imm)) throw new TypeError(`${where}: bad imm`);
  const badAddr = !Number.isInteger(instr.addr) || instr.addr < 0 || instr.addr >= memory.length;
  if (instr.op === 'LD' && badAddr) throw new RangeError(`${where}: address ${instr.addr} outside memory`);
}
