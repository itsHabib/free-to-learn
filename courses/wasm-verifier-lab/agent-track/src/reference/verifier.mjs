// Reference: a one-pass WebAssembly function verifier for a teaching subset.
// Rungs 1-3 (type stack, frame floor, structured control, polymorphic dead code)
// and the static half of rungs 4-5 (memory and call_indirect instructions).
//
// A function is { params, results, locals, body }. The body is a list of
// instructions such as ['i32.const', 7], ['block', { results: ['i32'] }],
// ['br', 0] or ['end']. The function's own closing `end` is implied.

export const VALUE_TYPES = ['i32', 'i64', 'f32', 'f64'];
export const UNKNOWN = 'unknown'; // any type: only appears in dead code
const WIDTH = { i32: 4, i64: 8, f32: 4, f64: 8 };

export class VerifyError extends Error {
  constructor(message, at) {
    super(at === undefined ? message : `instruction ${at}: ${message}`);
    this.at = at;
  }
}

export function sameTypes(a, b) {
  return a.length === b.length && a.every((type, i) => type === b[i]);
}

function typeList(list, what) {
  if (!Array.isArray(list)) throw new VerifyError(`${what} must be a list of value types`);
  for (const type of list) {
    if (!VALUE_TYPES.includes(type)) throw new VerifyError(`${what} has unknown type ${type}`);
  }
  return [...list];
}

function blockType(raw = {}) {
  return { params: typeList(raw.params ?? [], 'block params'), results: typeList(raw.results ?? [], 'block results') };
}

export class Verifier {
  constructor(module = {}) {
    this.module = module;
    this.types = (module.types ?? []).map((t) => ({ params: typeList(t.params ?? [], 'type params'), results: typeList(t.results ?? [], 'type results') }));
  }

  // Returns { ok: true, steps } or { ok: false, at, error }. Never throws for bad code.
  validate(func) {
    this.vals = []; // operand stack: the type of each value, bottom first
    this.ctrls = []; // control frames: one per open function/block/loop/if
    this.at = undefined;
    let steps = 0;
    try {
      this.params = typeList(func.params ?? [], 'function params');
      this.results = typeList(func.results ?? [], 'function results');
      this.locals = [...this.params, ...typeList(func.locals ?? [], 'function locals')];
      this.pushCtrl('function', [], this.results);
      for (const [index, ins] of (func.body ?? []).entries()) {
        this.at = index;
        this.step(ins);
        steps += 1;
      }
      this.at = undefined;
      if (this.ctrls.length !== 1) throw new VerifyError(`${this.ctrls.length - 1} block(s) never closed with end`);
      this.popCtrl();
      return { ok: true, steps };
    } catch (error) {
      if (!(error instanceof VerifyError)) throw error;
      return { ok: false, at: error.at, error: error.message, steps };
    }
  }

  fail(message) {
    throw new VerifyError(message, this.at);
  }

  top() {
    return this.ctrls[this.ctrls.length - 1];
  }

  // ---- operand stack -------------------------------------------------------

  pushVal(type) {
    this.vals.push(type);
  }

  // The frame floor: a frame may only pop values it pushed itself.
  popVal() {
    const frame = this.top();
    if (this.vals.length === frame.height) {
      if (frame.unreachable) return UNKNOWN;
      this.fail(`operand stack underflow: the ${frame.kind} has no value of its own left to pop`);
    }
    return this.vals.pop();
  }

  popExpect(expected) {
    const actual = this.popVal();
    if (actual !== expected && actual !== UNKNOWN && expected !== UNKNOWN) {
      this.fail(`type mismatch: expected ${expected}, found ${actual}`);
    }
    return actual;
  }

  pushVals(types) {
    for (const type of types) this.pushVal(type);
  }

  // Pops in reverse and returns the actual types found, in stack order.
  popVals(types) {
    const found = [];
    for (let i = types.length - 1; i >= 0; i -= 1) found.unshift(this.popExpect(types[i]));
    return found;
  }

  // ---- control frames ------------------------------------------------------

  pushCtrl(kind, params, results) {
    this.ctrls.push({ kind, params, results, height: this.vals.length, unreachable: false });
    this.pushVals(params);
  }

  popCtrl() {
    const frame = this.top();
    this.popVals(frame.results);
    if (this.vals.length !== frame.height) {
      this.fail(`${frame.kind} leaves ${this.vals.length - frame.height} extra value(s) on the stack`);
    }
    this.ctrls.pop();
    return frame;
  }

  // What a branch to this frame must carry: a block (or if) exits at its end,
  // so it carries the results; a loop restarts at its header, so it carries the params.
  labelTypes(frame) {
    return frame.kind === 'loop' ? frame.params : frame.results;
  }

  label(depth) {
    if (!Number.isInteger(depth) || depth < 0 || depth >= this.ctrls.length) {
      this.fail(`branch depth ${depth} does not name an open block`);
    }
    return this.ctrls[this.ctrls.length - 1 - depth];
  }

  // After an unconditional jump the rest of this frame never runs. Its stack
  // becomes polymorphic: empty down to the floor, and any pop there is UNKNOWN.
  markUnreachable() {
    const frame = this.top();
    this.vals.length = frame.height;
    frame.unreachable = true;
  }

  closeBlock() {
    const frame = this.popCtrl();
    if (frame.kind === 'if' && !sameTypes(frame.params, frame.results)) {
      this.fail('an if without else must leave the same types it takes');
    }
    this.pushVals(frame.results);
  }

  // ---- instructions --------------------------------------------------------

  step(ins) {
    if (!Array.isArray(ins) || typeof ins[0] !== 'string') this.fail('an instruction is [name, ...args]');
    const [op, arg] = ins;
    const [prefix, name] = op.includes('.') ? op.split('.') : [null, op];
    if (VALUE_TYPES.includes(prefix)) return this.numeric(prefix, name, op, arg);
    switch (op) {
      case 'drop': return void this.popVal();
      case 'local.get': return this.pushVal(this.local(arg));
      case 'local.set': return void this.popExpect(this.local(arg));
      case 'local.tee': this.popExpect(this.local(arg)); return this.pushVal(this.local(arg));
      case 'block':
      case 'loop': return this.enter(op, blockType(arg));
      case 'if': this.popExpect('i32'); return this.enter('if', blockType(arg));
      case 'else': return this.elseBranch();
      case 'end':
        if (this.ctrls.length === 1) this.fail('end with no open block');
        return this.closeBlock();
      case 'br': this.popVals(this.labelTypes(this.label(arg))); return this.markUnreachable();
      case 'br_if': return this.branchIf(arg);
      case 'return': this.popVals(this.results); return this.markUnreachable();
      case 'unreachable': return this.markUnreachable();
      case 'memory.size': this.needMemory(op); return this.pushVal('i32');
      case 'memory.grow': this.needMemory(op); this.popExpect('i32'); return this.pushVal('i32');
      case 'call_indirect': return this.callIndirect(arg);
      default: return this.fail(`unknown instruction ${op}`);
    }
  }

  numeric(type, name, op, arg) {
    if (name === 'const') return this.pushVal(type);
    if (['add', 'sub', 'mul'].includes(name)) { this.popExpect(type); this.popExpect(type); return this.pushVal(type); }
    if (name === 'eq') { this.popExpect(type); this.popExpect(type); return this.pushVal('i32'); }
    if (name === 'eqz' && type.startsWith('i')) { this.popExpect(type); return this.pushVal('i32'); }
    if (name === 'load') { this.memarg(op, type, arg); this.popExpect('i32'); return this.pushVal(type); }
    if (name === 'store') { this.memarg(op, type, arg); this.popExpect(type); return void this.popExpect('i32'); }
    return this.fail(`unknown instruction ${op}`);
  }

  local(index) {
    if (!Number.isInteger(index) || index < 0 || index >= this.locals.length) this.fail(`no local ${index}`);
    return this.locals[index];
  }

  enter(kind, type) {
    this.popVals(type.params);
    this.pushCtrl(kind, type.params, type.results);
  }

  elseBranch() {
    if (this.top().kind !== 'if') this.fail('else without a matching if');
    const frame = this.popCtrl();
    this.pushCtrl('else', frame.params, frame.results);
  }

  branchIf(depth) {
    this.popExpect('i32');
    const types = this.labelTypes(this.label(depth));
    this.popVals(types);
    this.pushVals(types);
  }

  needMemory(op) {
    if (!this.module.memory) this.fail(`${op} needs a memory, and this module has none`);
  }

  memarg(op, type, arg = {}) {
    this.needMemory(op);
    const offset = arg.offset ?? 0;
    if (!Number.isInteger(offset) || offset < 0 || offset > 0xffffffff) this.fail(`${op} offset must be an unsigned 32-bit integer`);
    const align = arg.align ?? Math.log2(WIDTH[type]);
    if (!Number.isInteger(align) || 2 ** align > WIDTH[type]) this.fail(`${op} alignment is wider than the value`);
  }

  callIndirect(typeIdx) {
    if (!this.module.table) this.fail('call_indirect needs a table, and this module has none');
    const type = this.types[typeIdx];
    if (!type) this.fail(`call_indirect names type ${typeIdx}, which does not exist`);
    this.popExpect('i32'); // the table slot number
    this.popVals(type.params);
    this.pushVals(type.results);
  }
}

export function validateFunction(func, module = {}) {
  return new Verifier(module).validate(func);
}
