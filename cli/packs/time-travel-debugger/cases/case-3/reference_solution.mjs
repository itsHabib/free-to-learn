// Snapshot-indexed reverse debugging for a small register machine.
//
// A tick counts finished instructions, so "the state at tick t" is the machine just
// before instruction number t runs. The guest's only nondeterminism is what it asks
// the host for (clock, rand, read). Recording logs every host answer on a tape in the
// order the guest consumed it and seals a snapshot every `snapshotInterval` ticks.
// Every other moment of the run is rebuilt by re-running instructions from a snapshot.

const HOST_KINDS = ["clock", "rand", "read"];
const WORD = 0xffff;
const REGISTERS = 4;

function blankMachine(memSize) {
  return { tick: 0, pc: 0, cursor: 0, regs: new Array(REGISTERS).fill(0), mem: new Array(memSize).fill(0) };
}

// An immutable copy of everything a later replay needs to resume from this tick.
function sealState(st) {
  return Object.freeze({
    tick: st.tick, pc: st.pc, cursor: st.cursor,
    regs: Object.freeze([...st.regs]), mem: Object.freeze([...st.mem]),
  });
}

// A private working copy of a sealed snapshot. It starts from a blank machine so
// every field has a value, then takes whatever the snapshot recorded.
function thawState(snap, memSize) {
  return { ...blankMachine(memSize), ...snap, regs: [...snap.regs], mem: [...snap.mem] };
}

// Runs exactly one instruction on `st`; `ask(kind)` supplies host answers.
// Returns a description of the store this instruction performed, or null.
function stepOnce(program, st, ask) {
  const [op, a, b] = program[st.pc];
  let nextPc = st.pc + 1;
  let store = null;
  switch (op) {
    case "LDI": st.regs[a] = b & WORD; break;
    case "ADD": st.regs[a] = (st.regs[a] + st.regs[b]) & WORD; break;
    case "LD": st.regs[a] = st.mem[b]; break;
    case "ST":
      store = { tick: st.tick, addr: a, previous: st.mem[a], value: st.regs[b] };
      st.mem[a] = st.regs[b];
      break;
    case "ASK": st.regs[a] = ask(b) & WORD; st.cursor += 1; break;
    case "JZ": if (st.regs[a] === 0) nextPc = b; break;
    case "LOOP":
      st.regs[a] = (st.regs[a] - 1) & WORD;
      if (st.regs[a] !== 0) nextPc = b;
      break;
    default: throw new TypeError(`unknown opcode ${String(op)}`);
  }
  st.pc = nextPc;
  st.tick += 1;
  return store;
}

// Serves a replayed host request from the tape slot the machine's cursor points at.
function tapeAnswer(recording, st, kind) {
  const entry = recording.tape[st.cursor];
  if (!entry || entry.kind !== kind) {
    throw new Error(`replay left the recording at tick ${st.tick}: guest wanted ${kind}`);
  }
  return entry.value;
}

function snapshotAtOrBefore(recording, tick) {
  return recording.snapshots[Math.floor(tick / recording.interval)];
}

function requireTick(recording, tick, label) {
  if (!Number.isSafeInteger(tick) || tick < 0 || tick > recording.totalTicks) {
    throw new RangeError(`${label} ${tick} is outside 0..${recording.totalTicks}`);
  }
}

// Runs the guest against the live host. hostInputs holds one queue per request kind,
// e.g. { clock: [900, 907], rand: [77], read: [5] }; each request takes the next
// unused answer of its kind and logs it on the tape.
export function recordExecution(program, hostInputs, opts = {}) {
  const { snapshotInterval: interval = 8, memSize = 8, maxTicks = 4096 } = opts;
  if (!Number.isSafeInteger(interval) || interval < 1) throw new RangeError("snapshotInterval must be >= 1");
  const code = Object.freeze(program.map((row) => Object.freeze([...row])));
  const served = { clock: 0, rand: 0, read: 0 };
  const tape = [];
  const snapshots = [];
  const st = blankMachine(memSize);
  const live = (kind) => {
    if (!HOST_KINDS.includes(kind)) throw new TypeError(`unknown host request ${kind}`);
    const queue = hostInputs[kind] ?? [];
    if (served[kind] >= queue.length) throw new RangeError(`host ran out of ${kind} answers`);
    const value = queue[served[kind]++] & WORD;
    tape.push(Object.freeze({ kind, value, tick: st.tick }));
    return value;
  };
  for (;;) {
    if (st.tick % interval === 0) snapshots.push(sealState(st));
    if (st.pc >= code.length) break;
    if (st.tick >= maxTicks) throw new RangeError("tick budget exhausted while recording");
    stepOnce(code, st, live);
  }
  return Object.freeze({
    program: code, memSize, interval, maxTicks,
    tape: Object.freeze(tape), snapshots: Object.freeze(snapshots),
    totalTicks: st.tick, final: sealState(st),
  });
}

// Rebuilds the machine exactly as it stood at `tick` without touching the host.
export function replayToTick(recording, tick) {
  requireTick(recording, tick, "tick");
  const st = thawState(snapshotAtOrBefore(recording, tick), recording.memSize);
  while (st.tick < tick) stepOnce(recording.program, st, (kind) => tapeAnswer(recording, st, kind));
  return st;
}

// Reverse watchpoint: which instruction, among those finished before `beforeTick`,
// stored to `addr` last? Searches one snapshot interval at a time, newest first, so
// the cost is bounded by the distance back to the write. Returns
// { tick, value, previous, state } with the state just after that store, or null.
export function rewindToLastWrite(recording, addr, beforeTick) {
  requireTick(recording, beforeTick, "beforeTick");
  if (!Number.isSafeInteger(addr) || addr < 0 || addr >= recording.memSize) {
    throw new RangeError(`address ${addr} is outside guest memory`);
  }
  let stop = beforeTick;
  const newest = Math.floor(Math.max(beforeTick - 1, 0) / recording.interval);
  for (let k = newest; k >= 0; k--) {
    const st = thawState(recording.snapshots[k], recording.memSize);
    let hit = null;
    while (st.tick < stop) {
      const store = stepOnce(recording.program, st, (kind) => tapeAnswer(recording, st, kind));
      if (store && store.addr === addr) {
        hit = { tick: store.tick, value: store.value, previous: store.previous, state: sealState(st) };
      }
    }
    if (hit) return hit;
    stop = recording.snapshots[k].tick;
  }
  return null;
}

// What-if run: stand at `tick`, overwrite memory with `patch` (a list of
// [addr, value] pairs) and let the guest run on. Host requests are served from the
// recorded tape by cursor. If the patched guest asks for a kind the tape does not
// hold at its cursor, the branch has left recorded history: it stops there and
// reports the divergence instead of inventing an answer.
export function branchFromTick(recording, tick, patch = []) {
  requireTick(recording, tick, "tick");
  const { program, tape, memSize, maxTicks } = recording;
  const st = thawState(snapshotAtOrBefore(recording, tick), memSize);
  while (st.tick < tick) stepOnce(program, st, (kind) => tapeAnswer(recording, st, kind));
  for (const [addr, value] of patch) {
    if (!Number.isSafeInteger(addr) || addr < 0 || addr >= memSize) throw new RangeError("patch outside guest memory");
    st.mem[addr] = value & WORD;
  }
  let diverged = null;
  while (st.pc < program.length && diverged === null) {
    if (st.tick >= maxTicks) throw new RangeError("tick budget exhausted in branch");
    const [op, , kind] = program[st.pc];
    const entry = tape[st.cursor];
    if (op === "ASK" && (!entry || entry.kind !== kind)) {
      diverged = { tick: st.tick, cursor: st.cursor, wanted: kind, recorded: entry ? entry.kind : null };
    } else {
      stepOnce(program, st, () => entry.value);
    }
  }
  return { forkTick: tick, endTick: st.tick, final: sealState(st), diverged };
}
