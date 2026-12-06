import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { recordExecution, replayToTick, rewindToLastWrite, branchFromTick } from "./solution.mjs";

const MEM = 6;
const KINDS = ["clock", "rand", "read"];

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

// The test's own interpreter. It always starts at tick 0 and keeps the state at
// every tick plus every store, so it needs no snapshots and shares no code with
// the solution. feed is { queues } for a live run or { tape } for a replayed one;
// fork = { at, patch } overwrites memory when the run stands at tick `at`.
function oracleRun(program, feed, fork) {
  const mem = new Array(MEM).fill(0);
  const regs = [0, 0, 0, 0];
  const used = { clock: 0, rand: 0, read: 0 };
  const states = [];
  const writes = [];
  const tape = [];
  let pc = 0;
  let tick = 0;
  let cursor = 0;
  let diverged = null;
  const view = () => ({ tick, pc, cursor, regs: regs.slice(), mem: mem.slice() });
  for (;;) {
    if (fork && tick === fork.at) for (const [addr, value] of fork.patch) mem[addr] = value % 65536;
    states.push(view());
    if (pc >= program.length) break;
    const [op, x, y] = program[pc];
    let next = pc + 1;
    if (op === "LDI") regs[x] = y % 65536;
    else if (op === "ADD") regs[x] = (regs[x] + regs[y]) % 65536;
    else if (op === "LD") regs[x] = mem[y];
    else if (op === "ST") {
      writes.push({ tick, addr: x, previous: mem[x], value: regs[y] });
      mem[x] = regs[y];
    } else if (op === "ASK") {
      if (feed.tape) {
        const slot = feed.tape[cursor];
        if (!slot || slot.kind !== y) {
          diverged = { tick, cursor, wanted: y, recorded: slot ? slot.kind : null };
          break;
        }
        regs[x] = slot.value;
      } else {
        regs[x] = feed.queues[y][used[y]++] % 65536;
        tape.push({ kind: y, value: regs[x], tick });
      }
      cursor++;
    } else if (op === "JZ") {
      if (regs[x] === 0) next = y;
    } else if (op === "LOOP") {
      regs[x] = (regs[x] + 65535) % 65536;
      if (regs[x] !== 0) next = y;
    } else throw new Error(`oracle does not know ${op}`);
    pc = next;
    tick++;
  }
  return { states, writes, tape, diverged, total: tick, final: view() };
}

// A seeded guest: a short prologue, then a counted loop (r3 is the counter and
// nothing else writes it) whose body mixes host requests, loads, stores, adds and
// a "skip the next request when this byte is zero" block.
function makeProgram(rnd) {
  const pick = (n) => Math.floor(rnd() * n);
  const prog = [["ASK", 0, KINDS[pick(3)]], ["ST", pick(MEM), 0], ["LDI", 1, 1 + pick(9)], ["LDI", 3, 2 + pick(3)]];
  const top = prog.length;
  const bodyItems = 4 + pick(4);
  for (let i = 0; i < bodyItems; i++) {
    const roll = pick(6);
    if (roll === 0) prog.push(["ASK", pick(3), KINDS[pick(3)]]);
    else if (roll === 1 || roll === 5) prog.push(["ST", pick(MEM), pick(3)]);
    else if (roll === 2) prog.push(["LD", pick(3), pick(MEM)]);
    else if (roll === 3) prog.push(["ADD", pick(3), pick(3)]);
    else prog.push(["LD", 2, pick(MEM)], ["JZ", 2, prog.length + 3], ["ASK", pick(2), KINDS[pick(3)]]);
  }
  prog.push(["LOOP", 3, top], ["ST", pick(MEM), 1]);
  return prog;
}

function makeHost(rnd) {
  return {
    clock: Array.from({ length: 48 }, (_, i) => 1000 + i * 7 + Math.floor(rnd() * 5)),
    rand: Array.from({ length: 48 }, () => Math.floor(rnd() * 65536)),
    read: Array.from({ length: 48 }, () => Math.floor(rnd() * 4)),
  };
}

const CASES = [[11, 3], [29, 5], [47, 4], [83, 7]].map(([seed, interval]) => {
  const rnd = mulberry32(seed);
  const program = makeProgram(rnd);
  const host = makeHost(rnd);
  return { seed, interval, program, host, rnd, truth: oracleRun(program, { queues: host }) };
});
const record = (c) => recordExecution(c.program, c.host, { snapshotInterval: c.interval, memSize: MEM });

// Straight-line guest, one answer of each kind.            tick: effect
const STRAIGHT = [
  ["ASK", 0, "read"], //  0: r0 = 5
  ["ST", 2, 0], //        1: mem[2] = 5
  ["ASK", 1, "clock"], // 2: r1 = 900
  ["ADD", 0, 1], //       3: r0 = 905
  ["ST", 4, 0], //        4: mem[4] = 905
  ["ASK", 2, "rand"], //  5: r2 = 77
  ["ST", 2, 2], //        6: mem[2] = 77
  ["LD", 1, 4], //        7: r1 = mem[4]
];
const STRAIGHT_HOST = { read: [5], clock: [900], rand: [77] };
const recordStraight = () => recordExecution(STRAIGHT, STRAIGHT_HOST, { snapshotInterval: 3, memSize: MEM });

// A zero flag in mem[1] makes the guest skip the clock request at pc 5.
const FLAGGED = [
  ["ASK", 0, "read"], ["ST", 1, 0], ["LDI", 1, 40], ["LD", 2, 1], ["JZ", 2, 6],
  ["ASK", 1, "clock"], ["ASK", 0, "rand"], ["ADD", 0, 1], ["ST", 3, 0], ["ASK", 2, "read"], ["ST", 5, 2],
];

test("[INV-1] Recording runs the guest once and logs every host answer in the order it was consumed", () => {
  const rec = recordStraight();
  assert.equal(rec.totalTicks, 8);
  assert.deepEqual(rec.tape.map((e) => [e.kind, e.value, e.tick]), [["read", 5, 0], ["clock", 900, 2], ["rand", 77, 5]]);
  assert.deepEqual([...rec.final.mem], [0, 0, 77, 0, 905, 0]);
  assert.deepEqual([...rec.final.regs], [905, 905, 77, 0]);
  for (const c of CASES) {
    const hostBefore = JSON.stringify(c.host);
    const r = record(c);
    assert.equal(r.totalTicks, c.truth.total, `seed ${c.seed}: tick count`);
    assert.deepEqual(r.tape.map((e) => ({ kind: e.kind, value: e.value, tick: e.tick })), c.truth.tape, `seed ${c.seed}: tape`);
    assert.deepEqual([...r.final.mem], c.truth.final.mem, `seed ${c.seed}: final memory`);
    assert.deepEqual([...r.final.regs], c.truth.final.regs, `seed ${c.seed}: final registers`);
    assert.equal(r.final.pc, c.truth.final.pc);
    assert.equal(JSON.stringify(c.host), hostBefore, "recording must not edit the host queues");
  }
});

test("[INV-2] One complete snapshot per interval boundary: memory, registers, pc and tape cursor", () => {
  const rec = recordStraight();
  assert.deepEqual(rec.snapshots.map((s) => [s.tick, s.cursor]), [[0, 0], [3, 2], [6, 3]]);
  for (const c of CASES) {
    const r = record(c);
    assert.equal(r.snapshots.length, Math.floor(c.truth.total / c.interval) + 1, `seed ${c.seed}: snapshot count`);
    r.snapshots.forEach((snap, k) => {
      assert.deepEqual(snap, c.truth.states[k * c.interval], `seed ${c.seed}: snapshot ${k} at tick ${k * c.interval}`);
    });
  }
});

test("[INV-3] Replay to any tick rebuilds the exact recorded state from the nearest snapshot and the tape", () => {
  for (const c of CASES) {
    const r = record(c);
    for (let t = c.truth.total; t >= 0; t--) {
      const got = replayToTick(r, t);
      assert.deepEqual(got, c.truth.states[t], `seed ${c.seed}: state at tick ${t}`);
      got.mem.fill(999);
      got.regs.fill(999);
    }
    assert.deepEqual(replayToTick(r, c.truth.total), c.truth.final, `seed ${c.seed}: replay is repeatable`);
    assert.throws(() => replayToTick(r, c.truth.total + 1), RangeError);
    assert.throws(() => replayToTick(r, -1), RangeError);
  }
});

test("[INV-4] Reverse watchpoint returns the last store strictly before the pause, in any interval", () => {
  const rec = recordStraight();
  const brief = (hit) => hit && [hit.tick, hit.value, hit.previous];
  assert.deepEqual(brief(rewindToLastWrite(rec, 2, 8)), [6, 77, 5]);
  assert.deepEqual(brief(rewindToLastWrite(rec, 2, 6)), [1, 5, 0]);
  assert.equal(rewindToLastWrite(rec, 2, 1), null);
  assert.deepEqual(brief(rewindToLastWrite(rec, 4, 8)), [4, 905, 0]);
  assert.equal(rewindToLastWrite(rec, 5, 8), null);
  // A store event counts even when it writes the value the byte already holds.
  const twice = recordExecution([["LDI", 0, 7], ["ST", 2, 0], ["ST", 2, 0], ["LD", 1, 2]], {}, { snapshotInterval: 2, memSize: MEM });
  assert.deepEqual(brief(rewindToLastWrite(twice, 2, 4)), [2, 7, 7]);
  assert.deepEqual(brief(rewindToLastWrite(twice, 2, 2)), [1, 7, 0]);
  for (const c of CASES) {
    const r = record(c);
    for (let addr = 0; addr < MEM; addr++) {
      for (let before = 0; before <= c.truth.total; before++) {
        const w = c.truth.writes.findLast((x) => x.addr === addr && x.tick < before);
        const want = w ? { tick: w.tick, value: w.value, previous: w.previous, state: c.truth.states[w.tick + 1] } : null;
        assert.deepEqual(rewindToLastWrite(r, addr, before), want, `seed ${c.seed}: addr ${addr} before tick ${before}`);
      }
    }
    assert.throws(() => rewindToLastWrite(r, MEM, 1), RangeError);
  }
});

test("[INV-5] A what-if branch patches memory at exactly the fork tick and then follows the recorded tape", () => {
  const rec = recordStraight();
  const overwritten = branchFromTick(rec, 4, [[4, 1]]);
  assert.deepEqual([overwritten.final.mem[4], overwritten.final.regs[1]], [905, 905]);
  const kept = branchFromTick(rec, 5, [[4, 1]]);
  assert.deepEqual([kept.final.mem[4], kept.final.regs[1], kept.endTick, kept.diverged], [1, 1, 8, null]);
  for (const c of CASES) {
    const r = record(c);
    const same = branchFromTick(r, 0, []);
    assert.deepEqual(same, { forkTick: 0, endTick: c.truth.total, final: c.truth.final, diverged: null });
    const rnd = mulberry32(c.seed * 977 + 5);
    for (let t = 0; t <= c.truth.total; t++) {
      const patch = [[Math.floor(rnd() * MEM), rnd() < 0.4 ? 0 : 1 + Math.floor(rnd() * 500)]];
      const want = oracleRun(c.program, { tape: c.truth.tape }, { at: t, patch });
      assert.deepEqual(
        branchFromTick(r, t, patch),
        { forkTick: t, endTick: want.final.tick, final: want.final, diverged: want.diverged },
        `seed ${c.seed}: fork at tick ${t} with patch ${JSON.stringify(patch)}`,
      );
    }
  }
});

test("[INV-6] A branch that asks for a different kind of input stops and reports it; history stays intact", () => {
  const opts = { snapshotInterval: 2, memSize: MEM };
  const host = { read: [1, 9], clock: [600], rand: [13] };
  const rec = recordExecution(FLAGGED, host, opts);
  const frozen = JSON.stringify(rec);
  const truth = oracleRun(FLAGGED, { queues: host });
  assert.deepEqual(truth.tape.map((e) => e.kind), ["read", "clock", "rand", "read"]);

  const skipped = branchFromTick(rec, 2, [[1, 0]]);
  assert.deepEqual(skipped.diverged, { tick: 5, cursor: 1, wanted: "rand", recorded: "clock" });
  assert.deepEqual(skipped.final, oracleRun(FLAGGED, { tape: truth.tape }, { at: 2, patch: [[1, 0]] }).final);
  assert.equal(skipped.endTick, 5);

  const sameShape = branchFromTick(rec, 3, [[1, 7]]);
  assert.equal(sameShape.diverged, null);
  assert.deepEqual([sameShape.endTick, sameShape.final.mem[1], sameShape.final.mem[3], sameShape.final.mem[5]], [11, 7, 613, 9]);

  const quiet = recordExecution(FLAGGED, { read: [0, 9], clock: [600], rand: [13] }, opts);
  assert.deepEqual(branchFromTick(quiet, 2, [[1, 3]]).diverged, { tick: 5, cursor: 1, wanted: "clock", recorded: "rand" });
  const shortGuest = [["ASK", 0, "read"], ["ST", 1, 0], ["LD", 2, 1], ["JZ", 2, 5], ["ASK", 1, "read"], ["ST", 3, 1]];
  const short = recordExecution(shortGuest, { read: [0] }, opts);
  assert.deepEqual(branchFromTick(short, 2, [[1, 4]]).diverged, { tick: 4, cursor: 1, wanted: "read", recorded: null });

  assert.equal(JSON.stringify(rec), frozen, "branches must not edit the recording");
  assert.deepEqual(replayToTick(rec, truth.total), truth.final);
  assert.deepEqual(rewindToLastWrite(rec, 1, truth.total).value, 1);
});

// One guest, host and snapshot interval drawn from `seed`, checked end to end
// against the test's own interpreter. Every failure message carries the seed.
function checkSeededGuest(seed) {
  const tag = `seed=${seed}`;
  const rnd = mulberry32(seed);
  const program = makeProgram(rnd);
  const host = makeHost(rnd);
  const interval = 2 + Math.floor(rnd() * 6);
  const truth = oracleRun(program, { queues: host });
  const r = recordExecution(program, host, { snapshotInterval: interval, memSize: MEM });
  assert.equal(r.totalTicks, truth.total, `${tag}: tick count`);
  assert.deepEqual(r.tape.map((e) => ({ kind: e.kind, value: e.value, tick: e.tick })), truth.tape, `${tag}: tape`);
  assert.equal(r.snapshots.length, Math.floor(truth.total / interval) + 1, `${tag}: snapshot count at interval ${interval}`);
  r.snapshots.forEach((snap, k) => assert.deepEqual(snap, truth.states[k * interval], `${tag}: snapshot ${k}`));
  for (let t = truth.total; t >= 0; t--) {
    assert.deepEqual(replayToTick(r, t), truth.states[t], `${tag}: state at tick ${t}`);
  }
  for (let addr = 0; addr < MEM; addr++) {
    for (let before = 0; before <= truth.total; before++) {
      const w = truth.writes.findLast((x) => x.addr === addr && x.tick < before);
      const want = w ? { tick: w.tick, value: w.value, previous: w.previous, state: truth.states[w.tick + 1] } : null;
      assert.deepEqual(rewindToLastWrite(r, addr, before), want, `${tag}: addr ${addr} before tick ${before}`);
    }
  }
  for (let t = 0; t <= truth.total; t++) {
    const patch = [[Math.floor(rnd() * MEM), rnd() < 0.4 ? 0 : 1 + Math.floor(rnd() * 500)]];
    const want = oracleRun(program, { tape: truth.tape }, { at: t, patch });
    assert.deepEqual(
      branchFromTick(r, t, patch),
      { forkTick: t, endTick: want.final.tick, final: want.final, diverged: want.diverged },
      `${tag}: fork at tick ${t} with patch ${JSON.stringify(patch)}`,
    );
  }
}

test("[INV-7] A guest and host drawn from a fresh runtime seed record, replay, rewind and branch like the independent interpreter", () => {
  const seed = crypto.randomInt(1, 0x7fffffff);
  try {
    checkSeededGuest(seed);
  } catch (err) {
    if (err && typeof err.message === "string" && !err.message.includes(`seed=${seed}`)) {
      throw new Error(`seed=${seed}: ${err.message}`, { cause: err });
    }
    throw err;
  }
});
