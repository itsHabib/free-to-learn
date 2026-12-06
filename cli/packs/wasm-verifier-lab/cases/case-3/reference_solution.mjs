// A decoded numeric subset. Blocks have no parameters. A br exits the nearest
// block (or function). Calls use a closed table; each instance owns its memory.
const states = new WeakMap();
const types = new Set(["i32", "f32"]);

function requireThat(condition, reason) {
  if (!condition) throw new Error(reason);
}

function entry(list, index, reason) {
  requireThat(Number.isInteger(index) && index >= 0 && index < list.length, reason);
  return list[index];
}

function typeList(list) {
  requireThat(Array.isArray(list) && Array.from(list).every(t => types.has(t)), "value type");
}

function signature(module, index) {
  const sig = entry(module.types, index, "type index");
  typeList(sig.params);
  typeList(sig.results);
  return sig;
}

function equalList(a, b) {
  return a.length === b.length && a.every((value, i) => value === b[i]);
}

function i32(value) {
  return Number.isInteger(value) && value >= -2147483648 && value <= 2147483647;
}

function memoryOp(op) {
  if (op === "i32.load8_u") return 1;
  if (op === "i32.load" || op === "i32.store") return 4;
  return 0;
}

export function validateFunctionBody(module, index) {
  const fn = entry(module.funcs, index, "function index");
  const contract = signature(module, fn.type);
  let instructions = 0;

  function check(body, results, depth) {
    requireThat(Array.isArray(body) && depth <= 32, "block nesting");
    const stack = [];
    let dead = false;
    function consume(wanted) {
      if (dead && stack.length === 0) return;
      requireThat(stack.length > 0, "missing operand");
      const found = stack.pop();
      requireThat(wanted === undefined || found === wanted, "operand type");
    }
    function consumeList(list) {
      for (let n = list.length - 1; n >= 0; n--) consume(list[n]);
    }

    for (const ins of body) {
      requireThat(++instructions <= 4096, "instruction limit");
      switch (ins.op) {
        case "i32.const":
          requireThat(i32(ins.value), "integer literal");
          stack.push("i32");
          break;
        case "f32.const":
          requireThat(typeof ins.value === "number", "float literal");
          stack.push("f32");
          break;
        case "local.get":
          stack.push(entry(contract.params, ins.index, "local index"));
          break;
        case "i32.add":
          consume("i32");
          consume("i32");
          stack.push("i32");
          break;
        case "drop":
          consume();
          break;
        case "br":
        case "unreachable":
          if (ins.op === "br") consumeList(results);
          stack.length = 0;
          dead = true;
          break;
        case "block":
          typeList(ins.results);
          check(ins.body, ins.results, depth + 1);
          stack.push(...ins.results);
          break;
        case "call_indirect": {
          const target = signature(module, ins.type);
          consume("i32");
          consumeList(target.params);
          stack.push(...target.results);
          break;
        }
        default: {
          requireThat(memoryOp(ins.op) > 0, "opcode");
          const offset = ins.offset === undefined ? 0 : ins.offset;
          requireThat(Number.isInteger(offset) && offset >= 0 && offset <= 0xffffffff, "offset");
          if (ins.op === "i32.store") consume("i32");
          consume("i32");
          if (ins.op !== "i32.store") stack.push("i32");
        }
      }
    }
    consumeList(results);
    requireThat(stack.length === 0, "surplus operand");
  }

  check(fn.body, contract.results, 0);
  return { results: [...contract.results], instructions };
}

export function instantiateModule(source) {
  const module = structuredClone(source);
  requireThat(Number.isInteger(module.pages) && module.pages >= 0 && module.pages <= 4, "page count");
  requireThat(Array.isArray(module.types) && Array.isArray(module.funcs) && Array.isArray(module.table), "module shape");
  requireThat(module.exports && typeof module.exports === "object" && !Array.isArray(module.exports), "exports");
  module.types.forEach((_, i) => signature(module, i));
  for (let i = 0; i < module.funcs.length; i++) validateFunctionBody(module, i);
  for (const target of module.table) {
    if (target !== null) entry(module.funcs, target, "table initializer");
  }
  const exports = new Map(Object.entries(module.exports));
  for (const index of exports.values()) entry(module.funcs, index, "export index");
  const memory = new DataView(new ArrayBuffer(module.pages * 65536));
  const instance = Object.freeze({ byteLength: memory.byteLength, names: Object.freeze([...exports.keys()]) });
  states.set(instance, { module, memory, exports });
  return instance;
}

export function invokeExport(instance, name, args = []) {
  const state = states.get(instance);
  requireThat(state && state.exports.has(name), "unknown export");
  const { module, memory } = state;
  const index = state.exports.get(name);
  const contract = signature(module, module.funcs[index].type);
  requireThat(Array.isArray(args) && args.length === contract.params.length, "argument count");
  const values = contract.params.map((type, i) => {
    const arg = args[i];
    requireThat(type === "i32" ? i32(arg) : typeof arg === "number", "argument type");
    return type === "f32" ? Math.fround(arg) : arg;
  });

  let remaining = 20000;
  function call(index, inputs, depth) {
    requireThat(depth <= 32, "call depth");
    const fn = module.funcs[index];
    function run(body, results) {
      const stack = [];
      for (const ins of body) {
        requireThat(remaining-- > 0, "execution budget");
        switch (ins.op) {
          case "i32.const": stack.push(ins.value); break;
          case "f32.const": stack.push(Math.fround(ins.value)); break;
          case "local.get": stack.push(inputs[ins.index]); break;
          case "i32.add": stack.push((stack.pop() + stack.pop()) | 0); break;
          case "drop": stack.pop(); break;
          case "unreachable": throw new Error("unreachable executed");
          case "br": return stack.splice(stack.length - results.length);
          case "block": stack.push(...run(ins.body, ins.results)); break;
          case "call_indirect": {
            const slot = stack.pop() >>> 0;
            const target = entry(module.table, slot, "table bounds");
            requireThat(target !== null, "empty slot");
            const wanted = signature(module, ins.type);
            const actual = signature(module, module.funcs[target].type);
            requireThat(equalList(wanted.params, actual.params) &&
              equalList(wanted.results, actual.results), "call signature");
            const argumentsForTarget = stack.splice(stack.length - wanted.params.length);
            stack.push(...call(target, argumentsForTarget, depth + 1));
            break;
          }
          default: {
            const width = memoryOp(ins.op);
            const value = ins.op === "i32.store" ? stack.pop() : undefined;
            const base = stack.pop() >>> 0;
            const start = base + (ins.offset ?? 0);
            requireThat(start + width <= memory.byteLength, "memory bounds");
            if (ins.op === "i32.store") memory.setInt32(start, value, true);
            else if (width === 1) stack.push(memory.getUint8(start));
            else stack.push(memory.getInt32(start, true));
          }
        }
      }
      return stack;
    }
    return run(fn.body, signature(module, fn.type).results);
  }
  return call(index, values, 0);
}
