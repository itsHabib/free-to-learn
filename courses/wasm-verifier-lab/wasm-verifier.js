// A teaching subset of decoded Wasm instructions. One function, one memory32
// page, and a closed table of identity imports. All state belongs to one run.
export const PAGE_SIZE = 65536;
const STEP_LIMIT = 512;
const MAX_U32 = 0xffffffff;
const TYPES = ['i32', 'i64', 'f32', 'f64'];
const IMPORT_TYPES = new Map([['echo32', 'i32'], ['echo64', 'i64']]);

function fail(message) {
  throw new Error(message);
}

function typeList(types = []) {
  if (!Array.isArray(types) || !Array.from(types).every(type => TYPES.includes(type))) {
    fail('Expected a list of numeric value types.');
  }
  return types;
}

function sameTypes(left, right) {
  return left.length === right.length && left.every((type, i) => type === right[i]);
}

function frame(kind, pc, height, params, results) {
  return {kind, pc, height, params, results, unreachable: false};
}

function labelTypes(label) {
  return label.kind === 'loop' ? label.params : label.results;
}

function labelsView(labels) {
  return labels.map(({kind, height, unreachable, pc, params, results}) =>
    ({kind, height, unreachable, pc, params: [...params], results: [...results]}));
}

function unsigned(value) {
  return Number.isInteger(value) && value >= 0 && value <= MAX_U32;
}

function constant(type, value) {
  if (type === 'i32') {
    if (!Number.isInteger(value) || value < -2147483648 || value > MAX_U32) {
      fail('i32.const needs a 32-bit integer.');
    }
    return value | 0;
  }
  if (type === 'i64') {
    const exact = typeof value === 'bigint' || Number.isSafeInteger(value) ||
      (typeof value === 'string' && /^-?\d{1,20}$/.test(value));
    if (!exact) fail('i64.const needs an exact integer. Use decimal text for a large value.');
    const integer = BigInt(value);
    if (integer < -(1n << 63n) || integer >= 1n << 64n) fail('i64.const is outside 64 bits.');
    return BigInt.asIntN(64, integer);
  }
  if (typeof value !== 'number') fail(type + '.const needs a number.');
  return type === 'f32' ? Math.fround(value) : value;
}

function memarg(ins) {
  const offset = ins.offset === undefined ? 0 : ins.offset;
  const align = ins.align === undefined ? 4 : ins.align;
  if (!unsigned(offset)) fail('Memory offset must be an unsigned 32-bit integer.');
  if (![1, 2, 4].includes(align)) fail('Alignment for a four-byte access must be 1, 2 or 4 bytes.');
  return offset;
}

// A label records a floor for pops. At that floor unreachable code may supply
// any requested type. A concrete value above it must still match.
function popType(state, expected) {
  const top = state.labels.at(-1);
  if (state.stack.length === top.height) {
    if (top.unreachable) {
      state.missing++;
      return;
    }
    fail('Stack underflow: ' + (expected || 'a value') + ' is missing at height ' + top.height + '.');
  }
  const actual = state.stack.at(-1);
  if (expected && actual !== expected) fail('Type mismatch: expected ' + expected + ', found ' + actual + '.');
  state.stack.pop();
}

function popTypes(state, types) {
  for (let i = types.length - 1; i >= 0; i--) popType(state, types[i]);
}

function checkEnd(state) {
  const label = state.labels.at(-1);
  popTypes(state, label.results);
  if (state.stack.length !== label.height) fail('Extra stack values at the end of ' + label.kind + '.');
  return label;
}

function markUnreachable(state) {
  const label = state.labels.at(-1);
  state.stack.length = label.height;
  label.unreachable = true;
  return 'Reset to entry height ' + label.height + '. This path cannot reach the next instruction.';
}

function targetAt(state, depth) {
  if (!unsigned(depth) || depth >= state.labels.length) fail('Branch depth is outside the control label stack.');
  return state.labels.at(-1 - depth);
}

function checkInstruction(state, ins, pc) {
  const {op} = ins;
  const numeric = /^(i32|i64|f32|f64)\.(const|add)$/.exec(op);
  if (numeric) {
    const [, type, action] = numeric;
    if (action === 'const') {
      constant(type, ins.value);
      state.stack.push(type);
      return 'Push the type ' + type + '.';
    }
    popTypes(state, [type, type]);
    state.stack.push(type);
    return 'Check two ' + type + ' inputs. Push one ' + type + ' result.';
  }

  switch (op) {
    case 'nop': return 'Keep the stack as it is.';
    case 'drop':
      popType(state);
      return 'Remove one value of any type.';
    case 'block':
    case 'loop':
    case 'if': {
      const params = typeList(ins.params);
      const results = typeList(ins.results);
      if (op === 'if') popType(state, 'i32');
      popTypes(state, params);
      state.labels.push(frame(op, pc, state.stack.length, params, results));
      state.stack.push(...params);
      state.links.set(pc, {});
      return 'Open ' + op + ' at stack height ' + state.labels.at(-1).height + '.';
    }
    case 'else': {
      const label = state.labels.at(-1);
      if (label.kind !== 'if') fail('else needs an open if with no previous else.');
      checkEnd(state);
      state.links.get(label.pc).alternate = pc;
      label.kind = 'else';
      label.unreachable = false;
      state.stack.push(...label.params);
      return 'Check the first arm. Start the other arm with the same input types.';
    }
    case 'end': {
      const label = state.labels.at(-1);
      if (label.kind === 'function') fail('Unexpected end: the function end is implicit in this lab.');
      checkEnd(state);
      if (label.kind === 'if' && !sameTypes(label.params, label.results)) {
        fail('An if without else must return its input types on the skipped arm.');
      }
      state.links.get(label.pc).end = pc;
      state.labels.pop();
      state.stack.push(...label.results);
      return 'Close this label. Restore its declared result types.';
    }
    case 'br':
    case 'br_if': {
      const target = targetAt(state, ins.depth);
      if (op === 'br_if') popType(state, 'i32');
      const types = labelTypes(target);
      popTypes(state, types);
      if (op === 'br') return 'Check the ' + target.kind + ' target. ' + markUnreachable(state);
      state.stack.push(...types);
      return 'Check the branch target. Keep its inputs for the path that continues.';
    }
    case 'unreachable': return markUnreachable(state);
    case 'return':
      popTypes(state, state.labels[0].results);
      return 'Check the function results. ' + markUnreachable(state);
    case 'i32.load':
    case 'i32.store':
      memarg(ins);
      if (op === 'i32.store') popType(state, 'i32');
      popType(state, 'i32');
      if (op === 'i32.load') state.stack.push('i32');
      return 'Check the address and value types. The actual address is checked during execution.';
    case 'call_indirect': {
      const params = typeList(ins.params);
      const results = typeList(ins.results);
      popType(state, 'i32');
      popTypes(state, params);
      state.stack.push(...results);
      return 'Check the table index and argument types. The selected slot is checked during execution.';
    }
    default: fail('Unsupported instruction in this lab: ' + op + '.');
  }
}

// The validator discovers branch destinations as delimiters arrive. It walks
// each instruction once; the runtime consumes the recorded destinations.
function validate(program) {
  const trace = [];
  const state = {stack: [], labels: [], links: new Map(), missing: 0};
  let pc = -1;
  let op = 'module';
  let before = [];
  const snapshot = (note, stack = state.stack) =>
    ({pc, op, stack: stack.map(type => ({type})), labels: labelsView(state.labels), note});
  try {
    if (!program || !Array.isArray(program.code)) fail('Supply a program with a code array.');
    if (program.code.length > 1024) fail('The teaching trace supports up to 1024 instructions.');
    const table = program.table === undefined ? [] : program.table;
    if (!Array.isArray(table) || !Array.from(table).every(name => name === null || IMPORT_TYPES.has(name))) {
      fail('The import table accepts only echo32, echo64 and empty slots (null).');
    }
    state.labels.push(frame('function', -1, 0, [], typeList(program.results)));
    for (pc = 0; pc < program.code.length; pc++) {
      const ins = program.code[pc];
      op = typeof ins?.op === 'string' ? ins.op : '(missing instruction)';
      before = [...state.stack];
      if (typeof ins?.op !== 'string') fail('Each instruction needs an op name.');
      state.missing = 0;
      let note = checkInstruction(state, ins, pc);
      if (state.missing) note += ' At the unreachable floor, ' + state.missing + ' missing input(s) may have the requested type.';
      trace.push(snapshot(note));
    }
    op = 'finish';
    before = [...state.stack];
    if (state.labels.length !== 1) fail('Missing end for ' + state.labels.at(-1).kind + '.');
    checkEnd(state);
    return {validation: {ok: true, trace}, links: state.links};
  } catch (error) {
    const rejected = snapshot(error.message, before);
    rejected.beforeRejection = true;
    trace.push(rejected);
    return {validation: {ok: false, error: error.message, trace}};
  }
}

function runtimeStack(stack) {
  return stack.map(({type, value}) => ({type, value: typeof value === 'bigint' ? value.toString() : value}));
}

function add(type, a, b) {
  const sum = a + b;
  if (type === 'i32') return sum | 0;
  if (type === 'i64') return BigInt.asIntN(64, sum);
  if (type === 'f32') return Math.fround(sum);
  return sum;
}

function takeTop(stack, count) {
  return stack.splice(stack.length - count, count);
}

function transfer(state, label, types) {
  const values = takeTop(state.stack, types.length);
  state.stack.length = label.height;
  state.stack.push(...values);
}

function jump(state, target) {
  transfer(state, target, labelTypes(target));
  const index = state.labels.indexOf(target);
  if (target.kind === 'loop') {
    state.labels.length = index + 1;
    state.next = target.pc + 1;
    return 'Carry the loop inputs back to its first instruction.';
  }
  state.labels.length = index;
  state.next = target.kind === 'function' ? state.code.length : state.links.get(target.pc).end + 1;
  return 'Carry the result values to the exit of this ' + target.kind + '.';
}

// Wasm reads an i32 address as unsigned. Widen BEFORE adding the offset and
// width; JS numbers represent the complete sum of two u32s and 4 exactly.
function memoryInstruction(state, ins) {
  const store = ins.op === 'i32.store';
  const address = state.stack.at(store ? -2 : -1).value >>> 0;
  const offset = memarg(ins);
  const start = address + offset;
  const end = start + 4;
  const byteLength = state.memory.byteLength;
  const ok = end <= byteLength;
  state.access = {address, offset, start, end, width: 4, byteLength, ok};
  if (!ok) fail('Memory access out of bounds: [' + start + ', ' + end + ') exceeds ' + byteLength + ' bytes.');
  if (store) {
    const value = state.stack.pop().value;
    state.stack.pop();
    state.memory.setInt32(start, value, true);
    state.writes++;
    return 'The entire range fits. Store four bytes, least significant byte first.';
  }
  state.stack.pop();
  state.stack.push({type: 'i32', value: state.memory.getInt32(start, true)});
  return 'The entire range fits. Read four bytes as an i32.';
}

function callIndirect(state, ins) {
  const slot = state.stack.at(-1).value >>> 0;
  if (slot >= state.table.length) fail('Indirect call table index out of bounds: ' + slot + '.');
  const name = state.table[slot];
  if (name === null) fail('Indirect call reached an empty (null) table slot.');
  const type = IMPORT_TYPES.get(name);
  if (!sameTypes(ins.params ?? [], [type]) || !sameTypes(ins.results ?? [], [type])) {
    fail('Indirect call signature mismatch at slot ' + slot + ' (' + name + ').');
  }
  state.stack.pop();
  // Both permitted imports are identities. Their single argument is already
  // at the top of the stack and is also the return value.
  state.calls++;
  return 'Slot ' + slot + ' matches. ' + name + ' returns its argument.';
}

function executeInstruction(state, ins, pc) {
  const {op} = ins;
  const numeric = /^(i32|i64|f32|f64)\.(const|add)$/.exec(op);
  if (numeric) {
    const [, type, action] = numeric;
    if (action === 'const') {
      state.stack.push({type, value: constant(type, ins.value)});
      return 'Push the value ' + ins.value + '.';
    }
    const b = state.stack.pop().value;
    const a = state.stack.pop().value;
    state.stack.push({type, value: add(type, a, b)});
    return 'Add ' + a + ' and ' + b + '.';
  }
  switch (op) {
    case 'nop': return 'Continue to the next instruction.';
    case 'drop':
      state.stack.pop();
      return 'Discard the top value.';
    case 'if':
    case 'block':
    case 'loop': {
      const condition = op === 'if' ? state.stack.pop().value : 1;
      const params = ins.params ?? [];
      const label = frame(op, pc, state.stack.length - params.length, params, ins.results ?? []);
      state.labels.push(label);
      if (condition !== 0) return 'Enter the ' + op + ' body.';
      const {alternate, end} = state.links.get(pc);
      state.next = alternate === undefined ? end : alternate + 1;
      if (alternate !== undefined) label.kind = 'else';
      return 'The condition is zero. Skip the first arm.';
    }
    case 'else':
      state.next = state.links.get(state.labels.at(-1).pc).end;
      return 'The first arm finished. Skip the other arm.';
    case 'end': {
      const target = state.labels.pop();
      transfer(state, target, target.results);
      return 'Leave the ' + target.kind + ' with its result values.';
    }
    case 'br': return jump(state, targetAt(state, ins.depth));
    case 'br_if':
      return state.stack.pop().value === 0 ? 'The condition is zero. Continue here.' : jump(state, targetAt(state, ins.depth));
    case 'return': return jump(state, state.labels[0]);
    case 'unreachable': fail('Reached unreachable. This instruction always traps.');
    case 'i32.load':
    case 'i32.store': return memoryInstruction(state, ins);
    case 'call_indirect': return callIndirect(state, ins);
    default: fail('Unsupported instruction in this lab: ' + op + '.');
  }
}

function execute(program, links) {
  const trace = [];
  const memory = new DataView(new ArrayBuffer(PAGE_SIZE));
  const tail = new Uint8Array(memory.buffer, PAGE_SIZE - 8);
  const state = {code: program.code, table: program.table ?? [], stack: [], labels: [
    frame('function', -1, 0, [], program.results ?? [])
  ], links, memory, writes: 0, calls: 0};
  const result = (status, error) => ({status, trace, writes: state.writes, calls: state.calls, ...(error && {error})});
  let pc = 0;
  while (pc < program.code.length) {
    const ins = program.code[pc];
    if (trace.length >= STEP_LIMIT) return result('limit', 'Paused at the lab limit of ' + STEP_LIMIT + ' executed instructions.');
    state.next = pc + 1;
    state.access = null;
    let note, trapped = false;
    try {
      note = executeInstruction(state, ins, pc);
    } catch (error) {
      trapped = true;
      note = error.message;
    }
    trace.push({pc, op: ins.op, stack: runtimeStack(state.stack), labels: labelsView(state.labels),
      note, bytes: Array.from(tail), ...(state.access && {access: state.access})});
    if (trapped) return result('trap', note);
    pc = state.next;
  }
  return result('done');
}

export function analyze(program) {
  const {validation, links} = validate(program);
  const runtime = validation.ok ? execute(program, links) :
    {status: 'invalid', trace: [], writes: 0, calls: 0, error: validation.error};
  return {validation, runtime};
}
