// Record-and-replay timeline for a tiny byte VM with what-if branches.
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

  step(answer, row = this.program[this.pc]) {
    if (!row) throw new RangeError("end of program");
    const [op, a, b] = row;
    const reg = (r) => checkIndex(r, this.regs.length, "register");
    let nextPC = this.pc + 1;
    switch (op) {
      case "set": this.regs[reg(a)] = b & 255; break;
      case "add": this.regs[reg(a)] += this.regs[reg(b)]; break;
      case "load": this.regs[reg(a)] = this.memory[checkIndex(b, this.memory.length, "address")]; break;
      case "store": this.memory[checkIndex(a, this.memory.length, "address")] = this.regs[reg(b)]; break;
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
    this.pc = nextPC;
    this.stepCount++;
  }
}

export class Timeline {
  constructor(program, { every = 4, world = noWorld, memorySize = 16 } = {}) {
    if (!Number.isSafeInteger(every) || every < 1) throw new RangeError("invalid checkpoint interval");
    this.options = { every, memorySize };
    this.world = world;
    this.machine = new Machine(program, this.options);
    this.end = 0; // furthest boundary this run has reached
    this.tape = []; // outside answers in call order: { name, step, value }
    this.patches = new Map(); // dynamic step -> one-shot replacement instruction
    this.frames = [this.machine.capture()];
  }

  get stepCount() { return this.machine.stepCount; }
  inspect() { return this.machine.inspect(); }

  // Every outside answer is recorded with the instruction that consumed it, so a
  // request is served from the tape entry recorded for the current instruction.
  // Requests with no recorded entry go to the live world and are recorded.
  answer(name, ordinal, step) {
    const item = this.tape.find((entry) => entry.step === step);
    if (item) {
      if (item.name !== name) {
        throw new Error(`tape divergence at answer ${ordinal}: recorded ${item.name}, requested ${name}`);
      }
      return item.value;
    }
    const value = this.world(name, ordinal);
    if (!Number.isInteger(value) || value < 0 || value > 255) throw new RangeError("world must return a byte");
    this.tape.push(Object.freeze({ name, step, value }));
    return value;
  }

  step() {
    const row = this.patches.get(this.stepCount) ?? this.machine.program[this.machine.pc];
    this.machine.step(this.answer.bind(this), row);
    if (this.stepCount > this.end) {
      this.end = this.stepCount;
      if (this.end % this.options.every === 0) this.frames.push(this.machine.capture());
    }
    return this.stepCount;
  }

  seekToStep(target) {
    if (!Number.isSafeInteger(target) || target < 0 || target > this.end) {
      throw new RangeError(`boundary ${target} outside recorded interval 0..${this.end}`);
    }
    this.machine.restore(this.frames.findLast((frame) => frame.step <= target));
    while (this.stepCount < target) this.step();
    return this.stepCount;
  }

  stepBack(count = 1) {
    return this.seekToStep(this.stepCount - count);
  }

  // What-if branch from the paused boundary. The child shares history up to the pause,
  // runs replaceNext once at this dynamic step, and keeps every already-recorded outside
  // answer constant so the patch is the only changed cause. The parent is left untouched.
  fork({ replaceNext, world = this.world } = {}) {
    const child = new Timeline(this.machine.program, { ...this.options, world });
    child.frames = this.frames.filter((frame) => frame.step <= this.stepCount);
    child.tape = this.tape.slice();
    child.patches = new Map([...this.patches].filter(([step]) => step < this.stepCount));
    if (replaceNext) child.patches.set(this.stepCount, instruction(replaceNext));
    child.machine.restore(this.machine.capture());
    child.end = this.stepCount;
    return child;
  }
}
