import test from "node:test";
import assert from "node:assert/strict";
import { runSimt, WARP_SIZE, FULL_MASK } from "./solution.mjs";

const lanes = (fn) => Array.from({ length: WARP_SIZE }, (_, lane) => fn(lane));
const reg = (out, r) => Array.from(out.regs[r]);

// Deterministic PRNG so the property test replays the same programs on every run.
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test("[INV-1] single-level IF/ELSE on a full warp splits lanes by the condition and ENDIF reconverges all 32 lanes", () => {
  const out = runSimt([
    { op: "LANEID", dst: 0 },
    { op: "IF", a: 0, cmp: "LT", imm: 12 },
    { op: "MOV", dst: 1, imm: 111 },
    { op: "ELSE" },
    { op: "MOV", dst: 1, imm: 222 },
    { op: "ENDIF" },
    { op: "ACTIVEMASK", dst: 2 },
  ]);
  assert.deepEqual(reg(out, 1), lanes((lane) => (lane < 12 ? 111 : 222)));
  assert.deepEqual(reg(out, 2), lanes(() => -1), "all 32 lanes must be live again after ENDIF");
  assert.equal(out.mask >>> 0, FULL_MASK);
  assert.equal(out.cycles, 4, "a divergent branch pays for both sides: LANEID + THEN + ELSE + ACTIVEMASK");
});

test("[INV-2] a nested ELSE never writes lanes that were parked by the enclosing branch", () => {
  const out = runSimt([
    { op: "LANEID", dst: 0 },
    { op: "MOV", dst: 1, imm: 7 },
    { op: "IF", a: 0, cmp: "LT", imm: 16 },
    { op: "IF", a: 0, cmp: "LT", imm: 8 },
    { op: "MOV", dst: 1, imm: 100 },
    { op: "ELSE" },
    { op: "MOV", dst: 1, imm: 200 },
    { op: "ACTIVEMASK", dst: 2 },
    { op: "ENDIF" },
    { op: "ENDIF" },
  ]);
  assert.deepEqual(
    reg(out, 1),
    lanes((lane) => (lane < 8 ? 100 : lane < 16 ? 200 : 7)),
    "lanes 16..31 failed the outer condition and must keep the sentinel 7",
  );
  assert.deepEqual(
    reg(out, 2),
    lanes((lane) => (lane >= 8 && lane < 16 ? 0x0000ff00 : 0)),
    "the inner ELSE side must run with exactly lanes 8..15 live",
  );
  assert.equal(out.mask >>> 0, FULL_MASK);
});

test("[INV-3] lanes disabled by initMask stay untouched on both sides of a branch", () => {
  const out = runSimt(
    [
      { op: "LANEID", dst: 0 },
      { op: "IF", a: 0, cmp: "GE", imm: 8 },
      { op: "ADDI", dst: 1, a: 1, imm: 1 },
      { op: "ELSE" },
      { op: "MOV", dst: 1, imm: -5 },
      { op: "ENDIF" },
    ],
    { initMask: 0x0000ffff, init: { 1: lanes((lane) => 1000 + lane) } },
  );
  assert.deepEqual(
    reg(out, 1),
    lanes((lane) => (lane < 8 ? -5 : lane < 16 ? 1001 + lane : 1000 + lane)),
    "lanes 16..31 were never part of this warp launch and must keep their initial values",
  );
  assert.equal(out.mask >>> 0, 0x0000ffff, "ENDIF restores the launch mask, not the full warp");
});

test("[INV-4] ENDIF restores the exact parent mask at every nesting depth and unbalanced control flow is rejected", () => {
  const out = runSimt([
    { op: "LANEID", dst: 0 },
    { op: "IF", a: 0, cmp: "LT", imm: 24 },
    { op: "IF", a: 0, cmp: "GE", imm: 4 },
    { op: "IF", a: 0, cmp: "NE", imm: 10 },
    { op: "ACTIVEMASK", dst: 1 },
    { op: "ENDIF" },
    { op: "ACTIVEMASK", dst: 2 },
    { op: "ENDIF" },
    { op: "ACTIVEMASK", dst: 3 },
    { op: "ENDIF" },
    { op: "ACTIVEMASK", dst: 4 },
  ]);
  const inner = 0x00fffbf0;
  const middle = 0x00fffff0;
  const outer = 0x00ffffff;
  assert.deepEqual(reg(out, 1), lanes((lane) => ((inner >>> lane) & 1 ? inner : 0)));
  assert.deepEqual(reg(out, 2), lanes((lane) => ((middle >>> lane) & 1 ? middle : 0)));
  assert.deepEqual(reg(out, 3), lanes((lane) => ((outer >>> lane) & 1 ? outer : 0)));
  assert.deepEqual(reg(out, 4), lanes(() => -1));
  assert.throws(() => runSimt([{ op: "IF", a: 0, cmp: "EQ", imm: 0 }]), SyntaxError);
  assert.throws(() => runSimt([{ op: "ELSE" }]), SyntaxError);
  assert.throws(() => runSimt([{ op: "ENDIF" }]), SyntaxError);
  assert.throws(
    () => runSimt([{ op: "IF", a: 0, cmp: "EQ", imm: 0 }, { op: "ELSE" }, { op: "ELSE" }, { op: "ENDIF" }]),
    SyntaxError,
  );
});

test("[INV-5] a branch side with zero live lanes costs zero cycles, including a nested ELSE nobody takes", () => {
  const uniform = runSimt([
    { op: "LANEID", dst: 0 },
    { op: "IF", a: 0, cmp: "GE", imm: 0 },
    { op: "MOV", dst: 1, imm: 1 },
    { op: "MOV", dst: 2, imm: 2 },
    { op: "ELSE" },
    { op: "MOV", dst: 1, imm: 3 },
    { op: "MOV", dst: 2, imm: 4 },
    { op: "MOV", dst: 3, imm: 5 },
    { op: "ENDIF" },
  ]);
  assert.equal(uniform.cycles, 3, "a uniform branch pays for LANEID plus the two THEN instructions only");

  const nested = runSimt([
    { op: "LANEID", dst: 0 },
    { op: "IF", a: 0, cmp: "LT", imm: 16 },
    { op: "IF", a: 0, cmp: "LT", imm: 16 },
    { op: "MOV", dst: 1, imm: 1 },
    { op: "ELSE" },
    { op: "MOV", dst: 1, imm: 9 },
    { op: "MOV", dst: 2, imm: 9 },
    { op: "ENDIF" },
    { op: "ENDIF" },
  ]);
  assert.equal(nested.cycles, 2, "every lane live at the inner IF took THEN, so the inner ELSE side is skipped for free");
  assert.deepEqual(reg(nested, 2), lanes(() => 0));
});

test("[INV-6] 150 seeded nested programs match a one-lane-at-a-time scalar interpreter in registers, mask and cycles", () => {
  const rand = mulberry32(0x51f7c0de);
  const int = (lo, hi) => lo + Math.floor(rand() * (hi - lo + 1));
  const pick = (list) => list[int(0, list.length - 1)];
  const NUM_REGS = 4;

  function block(depth, out) {
    const statements = int(1, 3);
    for (let s = 0; s < statements; s++) {
      if (depth < 3 && rand() < 0.4) {
        out.push({ op: "IF", a: int(0, NUM_REGS - 1), cmp: pick(["LT", "LE", "EQ", "NE", "GE", "GT"]), imm: int(-4, 20) });
        block(depth + 1, out);
        if (rand() < 0.7) {
          out.push({ op: "ELSE" });
          block(depth + 1, out);
        }
        out.push({ op: "ENDIF" });
        continue;
      }
      const dst = int(0, NUM_REGS - 1);
      const kind = int(0, 4);
      if (kind === 0) out.push({ op: "MOV", dst, imm: int(-9, 30) });
      else if (kind === 1) out.push({ op: "LANEID", dst });
      else if (kind === 2) out.push({ op: "ADD", dst, a: int(0, NUM_REGS - 1), b: int(0, NUM_REGS - 1) });
      else if (kind === 3) out.push({ op: "ADDI", dst, a: int(0, NUM_REGS - 1), imm: int(-6, 6) });
      else out.push({ op: "MUL", dst, a: int(0, NUM_REGS - 1), b: int(0, NUM_REGS - 1) });
    }
    return out;
  }

  const TEST = {
    LT: (a, b) => a < b,
    LE: (a, b) => a <= b,
    EQ: (a, b) => a === b,
    NE: (a, b) => a !== b,
    GE: (a, b) => a >= b,
    GT: (a, b) => a > b,
  };

  // Scalar oracle: run the whole program for one lane with an ordinary "am I live" stack.
  function scalarLane(program, lane, live, regs, ranAt) {
    const stack = [];
    program.forEach((instr, pc) => {
      if (instr.op === "IF") {
        const taken = live && TEST[instr.cmp](regs[instr.a], instr.imm);
        stack.push({ parent: live, taken });
        live = taken;
      } else if (instr.op === "ELSE") {
        const top = stack.at(-1);
        live = top.parent && !top.taken;
      } else if (instr.op === "ENDIF") {
        live = stack.pop().parent;
      } else if (live) {
        ranAt[pc] = true;
        if (instr.op === "MOV") regs[instr.dst] = instr.imm | 0;
        else if (instr.op === "LANEID") regs[instr.dst] = lane;
        else if (instr.op === "ADD") regs[instr.dst] = (regs[instr.a] + regs[instr.b]) | 0;
        else if (instr.op === "ADDI") regs[instr.dst] = (regs[instr.a] + instr.imm) | 0;
        else regs[instr.dst] = Math.imul(regs[instr.a], regs[instr.b]);
      }
    });
    return regs;
  }

  for (let round = 0; round < 150; round++) {
    const program = block(0, []);
    const initMask = round % 3 === 0 ? FULL_MASK : (int(0, 0xffff) * 0x10000 + int(0, 0xffff)) >>> 0;
    const init = Array.from({ length: NUM_REGS }, () => lanes(() => int(-5, 25)));
    const out = runSimt(program, { numRegs: NUM_REGS, initMask, init });

    const ranAt = program.map(() => false);
    const expected = Array.from({ length: NUM_REGS }, () => new Array(WARP_SIZE));
    for (let lane = 0; lane < WARP_SIZE; lane++) {
      const live = ((initMask >>> lane) & 1) === 1;
      const regs = scalarLane(program, lane, live, init.map((r) => r[lane]), ranAt);
      for (let r = 0; r < NUM_REGS; r++) expected[r][lane] = regs[r];
    }
    const context = `round ${round}, initMask 0x${initMask.toString(16)}, program ${JSON.stringify(program)}`;
    for (let r = 0; r < NUM_REGS; r++) assert.deepEqual(reg(out, r), expected[r], `r${r} diverged: ${context}`);
    assert.equal(out.mask >>> 0, initMask, `final mask: ${context}`);
    assert.equal(out.cycles, ranAt.filter(Boolean).length, `cycle count: ${context}`);
  }
});
