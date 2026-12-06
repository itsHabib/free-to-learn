// Reverse watchpoint over a checkpointed record-and-replay timeline.
// A boundary is the state BEFORE instruction number stepCount.

const ARITY = { set: 2, add: 2, load: 2, store: 2, sys: 2, jnz: 2, nop: 0 };
const SOURCES = ["input", "clock", "rng"];
const noWorld = (name) => { throw new Error(`missing live answer for ${name}`); };

function checkIndex(value, size, label) {
  if (!Number.isSafeInteger(value) || value < 0 || value >= size) {
    throw new RangeError(`${label} ${value} outside 0..${size - 1}`);
  }
  return value;
}

function instruction(row) {
  if (!Array.isArray(row) || !Object.hasOwn(ARITY, row[0]) || row.length !== ARITY[row[0]] + 1) {
    throw new TypeError("unknown instruction or wrong operand count");
  }
  return Object.freeze([...row]);
}

export class Machine {
  constructor(program, { memorySize = 16 } = {}) {
    this.program = Object.freeze(program.map(instruction));
    this.memory = new Uint8Array(memorySize);
    this.regs = new Uint8Array(4);
    this.pc = 0;
    this.stepCount = 0; // instructions finished so far
    this.cursor = 0; // outside answers consumed so far
  }

  inspect() {
    return {
      step: this.stepCount, pc: this.pc, cursor: this.cursor,
      regs: Array.from(this.regs), memory: Array.from(this.memory),
    };
  }

  capture() {
    return {
      step: this.stepCount, pc: this.pc, cursor: this.cursor,
      regs: this.regs.slice(), memory: this.memory.slice(),
    };
  }

  restore(saved) {
    this.stepCount = saved.step;
    this.pc = saved.pc;
    this.cursor = saved.cursor;
    this.regs = saved.regs.slice();
    this.memory = saved.memory.slice();
  }

  // Storing the value a byte already holds is not a change and reports no write.
  store(addr, after) {
    const before = this.memory[checkIndex(addr, this.memory.length, "address")];
    if (before === after) return null;
    this.memory[addr] = after;
    return { step: this.stepCount, addr, before, after };
  }

  step(answer) {
    const row = this.program[this.pc];
    if (!row) throw new RangeError("end of program");
    const [op, a, b] = row;
    const reg = (r) => checkIndex(r, this.regs.length, "register");
    let nextPC = this.pc + 1;
    let write = null;
    switch (op) {
      case "set": this.regs[reg(a)] = b & 255; break;
      case "add": this.regs[reg(a)] += this.regs[reg(b)]; break;
      case "load": this.regs[reg(a)] = this.memory[checkIndex(b, this.memory.length, "address")]; break;
      case "store": write = this.store(a, this.regs[reg(b)]); break;
      case "sys": {
        const r = reg(a);
        if (!SOURCES.includes(b)) throw new TypeError("unknown outside source");
        this.regs[r] = answer(b, this.cursor, this.stepCount);
        this.cursor++;
        break;
      }
      case "jnz":
        checkIndex(b, this.program.length + 1, "jump target");
        if (this.regs[reg(a)]) nextPC = b;
        break;
      default: break; // nop
    }
    const event = { step: this.stepCount, pc: this.pc, write };
    this.pc = nextPC;
    this.stepCount++;
    return event;
  }
}

export class Timeline {
  constructor(program, { every = 4, world = noWorld, memorySize = 16 } = {}) {
    if (!Number.isSafeInteger(every) || every < 1) throw new RangeError("invalid checkpoint interval");
    this.options = { every, memorySize };
    this.world = world;
    this.machine = new Machine(program, this.options);
    this.end = 0; // furthest boundary this run has reached
    this.frames = [this.openFrame()];
  }

  get stepCount() { return this.machine.stepCount; }
  inspect() { return this.machine.inspect(); }

  checkBoundary(target) {
    if (!Number.isSafeInteger(target) || target < 0 || target > this.end) {
      throw new RangeError(`boundary ${target} outside recorded interval 0..${this.end}`);
    }
  }

  // A frame is a checkpoint plus the outside answers the run was given after it,
  // up to the next checkpoint: { name, value } in the order they arrived.
  openFrame() {
    return { ...this.machine.capture(), answers: [] };
  }

  frameBefore(target) {
    return this.frames.findLast((frame) => frame.step <= target);
  }

  // Re-execute one recorded instruction. A request is served from the frame the
  // machine is inside, so replay never reaches the live world.
  replayOne(machine) {
    const frame = this.frameBefore(machine.stepCount);
    return machine.step((name) => {
      const played = frame.answers[machine.cursor - frame.cursor];
      if (played?.name !== name) throw new Error(`recording mismatch at instruction ${machine.stepCount} (${name})`);
      return played.value;
    });
  }

  step() {
    if (this.stepCount < this.end) return this.replayOne(this.machine);
    const event = this.machine.step((name, ordinal) => {
      const value = this.world(name, ordinal);
      if (!Number.isInteger(value) || value < 0 || value > 255) throw new RangeError("world must return a byte");
      this.frames.at(-1).answers.push(Object.freeze({ name, value }));
      return value;
    });
    this.end = this.stepCount;
    if (this.end % this.options.every === 0) this.frames.push(this.openFrame());
    return event;
  }

  seekToStep(target) {
    this.checkBoundary(target);
    this.machine.restore(this.frameBefore(target));
    while (this.stepCount < target) this.replayOne(this.machine);
    return this.stepCount;
  }

  // Which instruction before boundary fromStep last changed the byte at addr?
  // Walks checkpoint intervals from newest to oldest on a scratch machine, so the
  // paused run is never moved and only one interval is re-executed at a time.
  reverseWatch(addr, fromStep = this.stepCount) {
    checkIndex(addr, this.options.memorySize, "address");
    this.checkBoundary(fromStep);
    const scratch = new Machine(this.machine.program, this.options);
    let stop = fromStep;
    while (stop > 0) {
      const frame = this.frameBefore(stop - 1);
      scratch.restore(frame);
      const found = this.scanWrites(scratch, addr, stop);
      if (found) return found;
      stop = frame.step;
    }
    return null;
  }

  // Replay goes forward but the question points backward: an interval may change the
  // byte several times, so run it to the stop boundary and keep the latest change.
  scanWrites(machine, addr, stop) {
    let latest = null;
    while (machine.stepCount < stop) {
      const { write } = this.replayOne(machine);
      if (write?.addr === addr) latest = write;
    }
    return latest;
  }
}
