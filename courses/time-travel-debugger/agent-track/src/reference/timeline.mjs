import { Machine, index, instruction } from './machine.mjs';

const noWorld = name => { throw new Error(`missing live answer for ${name}`); };

export class Timeline {
  static Machine = Machine;

  constructor(program, { every = 4, maxCheckpoints = 12, world = noWorld, ...sizes } = {}) {
    if (!Number.isSafeInteger(every) || every < 1) throw new RangeError('invalid checkpoint interval');
    index(maxCheckpoints - 1, 31, 'checkpoint budget minus one');
    this.options = { every, maxCheckpoints, ...sizes };
    this.world = world;
    this.machine = this.newMachine(program);
    this.end = 0;
    this.patches = new Map();
    this.tape = [];
    this.baseOrdinal = 0;
    this.frames = [this.machine.capture()];
  }

  newMachine(program = this.machine.program) {
    return new this.constructor.Machine(program, this.options);
  }

  get stepCount() { return this.machine.stepCount; }
  get oldest() { return this.frames[0].step; }
  inspect() { return this.machine.inspect(); }

  checkBoundary(target) {
    if (!Number.isSafeInteger(target) || target < this.oldest || target > this.end) {
      throw new RangeError(`boundary ${target} outside retained interval ${this.oldest}..${this.end}`);
    }
  }

  frameBefore(target) {
    return this.frames.findLast(frame => frame.step <= target);
  }

  // One slot per power of two. Cap the top tier so even its oldest entry rolls out.
  level(step) {
    let n = step / this.options.every;
    let level = 0;
    while (level < this.options.maxCheckpoints - 1 && n % 2 === 0) {
      level++;
      n /= 2;
    }
    return level;
  }

  checkpoint() {
    const next = this.machine.capture();
    const level = this.level(next.step);
    this.frames = this.frames.filter(frame => this.level(frame.step) !== level);
    this.frames.push(next);
    this.trimTape(this.frames[0].cursor);
    for (const step of this.patches.keys()) {
      if (step < this.oldest) this.patches.delete(step);
    }
  }

  trimTape(ordinal) {
    if (ordinal === this.baseOrdinal) return;
    this.tape = this.tape.slice(ordinal - this.baseOrdinal);
    this.baseOrdinal = ordinal;
  }

  replayAnswer(name, ordinal, step) {
    const item = this.tape[ordinal - this.baseOrdinal];
    if (!item || item.name !== name || item.step !== step) {
      throw new Error(`tape mismatch at step ${step}, answer ${ordinal} (${name})`);
    }
    return item.value;
  }

  runInstruction(machine, answer) {
    return machine.step(answer, this.patches.get(machine.stepCount) ?? machine.program[machine.pc]);
  }

  replayOne(machine) {
    return this.runInstruction(machine, this.replayAnswer.bind(this));
  }

  step() {
    if (this.stepCount < this.end) return this.replayOne(this.machine);
    const event = this.runInstruction(this.machine, (name, ordinal, step) => {
      const value = this.world(name, ordinal);
      if (!Number.isInteger(value) || value < 0 || value > 255) throw new RangeError('world must return a byte');
      this.tape.push(Object.freeze({ name, step, value }));
      return value;
    });
    this.end = this.stepCount;
    if (this.end % this.options.every === 0) this.checkpoint();
    return event;
  }

  replayUntil(machine, target) {
    while (machine.stepCount < target) this.replayOne(machine);
  }

  seekToStep(target) {
    this.checkBoundary(target);
    this.machine.restore(this.frameBefore(target));
    this.replayUntil(this.machine, target);
    return this.stepCount;
  }

  stepBack(count = 1) {
    if (!Number.isSafeInteger(count) || count < 0) throw new RangeError('invalid step count');
    return this.seekToStep(this.stepCount - count);
  }

  // Only restore a separate working machine; asking a question preserves the paused run.
  reverseWatch(addr, fromStep = this.stepCount) {
    index(addr, this.machine.memorySize, 'address');
    this.checkBoundary(fromStep);
    const scratch = this.newMachine();
    let stop = fromStep;
    while (stop > this.oldest) {
      const frame = this.frameBefore(stop - 1);
      scratch.restore(frame);
      const latest = this.scanWrites(scratch, addr, stop);
      if (latest) return latest;
      stop = frame.step;
    }
    return null;
  }

  scanWrites(machine, addr, stop) {
    let latest = null;
    while (machine.stepCount < stop) {
      const { write } = this.replayOne(machine);
      if (write?.addr === addr) latest = write;
    }
    return latest;
  }

  // Reconstruct only DATA dependencies. Roots before the horizon are boundary values.
  provenance(addr, fromStep = this.stepCount) {
    index(addr, this.machine.memorySize, 'address');
    this.checkBoundary(fromStep);
    const scratch = this.newMachine();
    scratch.restore(this.frames[0]);
    const root = (location, value) => ({ op: 'boundary', step: this.oldest, location, value, inputs: [] });
    const regs = Array.from(scratch.regs, (v, r) => root(`r${r}`, v));
    const memory = new Map();
    const origin = address => memory.get(address) ?? root(`byte ${address}`, scratch.read(address));
    while (scratch.stepCount < fromStep) {
      const { step, row, write } = this.replayOne(scratch);
      const [op, a, b] = row;
      const value = scratch.regs[a];
      const producer = (v, inputs) => ({ step, op, value: v, inputs });
      switch (op) {
        case 'set': regs[a] = producer(value, []); break;
        case 'sys': regs[a] = { ...producer(value, []), source: b, ordinal: scratch.cursor - 1 }; break;
        case 'add': regs[a] = producer(value, [regs[a], regs[b]]); break;
        case 'load': regs[a] = producer(value, [origin(b)]); break;
        case 'store':
          if (write) memory.set(a, producer(write.after, [regs[b]]));
          break;
      }
    }
    return origin(addr);
  }

  fork({ replaceNext, world = this.world } = {}) {
    if (replaceNext && this.machine.pc >= this.machine.program.length) throw new RangeError('cannot patch past end');
    const child = new this.constructor(this.machine.program, { ...this.options, world });
    child.frames = this.frames.filter(frame => frame.step <= this.stepCount);
    child.baseOrdinal = this.baseOrdinal;
    child.tape = this.tape.slice(0, this.machine.cursor - this.baseOrdinal);
    child.patches = new Map([...this.patches].filter(([step]) => step < this.stepCount));
    if (replaceNext) child.patches.set(this.stepCount, instruction(replaceNext));
    child.machine.restore(this.machine.capture());
    child.end = this.stepCount;
    return child;
  }
}
