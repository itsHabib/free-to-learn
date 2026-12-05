// A boundary is the state BEFORE instruction number stepCount.
export function index(value, size, label) {
  if (!Number.isSafeInteger(value) || value < 0 || value >= size) {
    throw new RangeError(`${label} ${value} outside 0..${size - 1}`);
  }
  return value;
}

function byte(value) {
  if (!Number.isSafeInteger(value)) throw new TypeError('expected an integer byte operand');
  return value & 255;
}

const arities = { set: 2, add: 2, load: 2, store: 2, sys: 2, jnz: 2, nop: 0 };

export function instruction(row) {
  if (!Array.isArray(row) || !Object.hasOwn(arities, row[0]) || row.length !== arities[row[0]] + 1) {
    throw new TypeError('unknown instruction or wrong operand count');
  }
  return Object.freeze([...row]);
}

export class Machine {
  constructor(program, { memorySize = 64, pageSize = 8 } = {}) {
    for (const size of [memorySize, pageSize]) {
      if (!Number.isSafeInteger(size) || size < 1) throw new RangeError('sizes must be positive integers');
    }
    this.program = Object.freeze(program.map(instruction));
    this.pageSize = pageSize;
    this.memorySize = memorySize;
    this.pages = Array.from({ length: Math.ceil(memorySize / pageSize) }, (_, i) =>
      new Uint8Array(Math.min(pageSize, memorySize - i * pageSize)));
    this.owned = new Set(this.pages.keys());
    this.pageCopies = 0;
    this.regs = new Uint8Array(4);
    this.pc = 0;
    this.stepCount = 0;
    this.cursor = 0;
  }

  inspect() {
    const memory = new Uint8Array(this.memorySize);
    this.pages.forEach((page, i) => memory.set(page, i * this.pageSize));
    return { step: this.stepCount, pc: this.pc, cursor: this.cursor, regs: this.regs.slice(), memory };
  }

  // Captures are opaque. The table may share pages until their first change.
  capture() {
    this.owned.clear();
    return { step: this.stepCount, pc: this.pc, cursor: this.cursor, regs: this.regs.slice(), pages: this.pages.slice() };
  }

  restore(saved) {
    this.stepCount = saved.step;
    this.pc = saved.pc;
    this.cursor = saved.cursor;
    this.regs = saved.regs.slice();
    this.pages = saved.pages.slice();
    this.owned.clear();
  }

  read(addr) {
    index(addr, this.memorySize, 'address');
    return this.pages[Math.floor(addr / this.pageSize)][addr % this.pageSize];
  }

  store(addr, after) {
    const before = this.read(addr);
    if (before === after) return null;
    const number = Math.floor(addr / this.pageSize);
    if (!this.owned.has(number)) {
      this.pages[number] = this.pages[number].slice();
      this.owned.add(number);
      this.pageCopies++;
    }
    this.pages[number][addr % this.pageSize] = after;
    return { step: this.stepCount, addr, before, after };
  }

  step(answer, row = this.program[this.pc]) {
    if (!row) throw new RangeError('end of program');
    const [op, a, b] = row;
    const register = r => index(r, this.regs.length, 'register');
    let nextPC = this.pc + 1;
    let write = null;
    switch (op) {
      case 'set': this.regs[register(a)] = byte(b); break;
      case 'add': this.regs[register(a)] += this.regs[register(b)]; break;
      case 'load': this.regs[register(a)] = this.read(b); break;
      case 'store': write = this.store(a, this.regs[register(b)]); break;
      case 'sys': {
        const r = register(a);
        if (!['input', 'clock', 'rng'].includes(b)) throw new TypeError('unknown outside source');
        this.regs[r] = byte(answer(b, this.cursor, this.stepCount));
        this.cursor++;
        break;
      }
      case 'jnz':
        index(b, this.program.length + 1, 'jump target');
        if (this.regs[register(a)]) nextPC = b;
        break;
      case 'nop': break;
      default: throw new TypeError('unknown instruction');
    }
    const event = { step: this.stepCount, pc: this.pc, row, write };
    this.pc = nextPC;
    this.stepCount++;
    return event;
  }
}
