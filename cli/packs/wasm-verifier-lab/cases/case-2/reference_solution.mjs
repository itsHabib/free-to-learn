// A dispatch table for a linked module with plain numeric function types.
// The caller's operand types and the callbacks' bodies were checked earlier.
// Each table entry is a function index, or null for an empty slot.
const numericTypes = new Set(["i32", "i64", "f32", "f64"]);

function copyTypes(sequence) {
  if (!Array.isArray(sequence) || !sequence.every(type => numericTypes.has(type))) {
    throw new TypeError("expected a sequence of numeric value types");
  }
  return sequence.slice();
}

function hasIndex(items, index) {
  return Number.isInteger(index) && index >= 0 && index < items.length;
}

function sameSequence(left, right) {
  return left.length === right.length && left.every((type, i) => type === right[i]);
}

export class DispatchTrap extends Error {}

export class CallTable {
  #types;
  #functions;
  #slots;

  constructor({ types, functions, slots }) {
    this.#types = types.map(({ params, results }) => ({
      params: copyTypes(params),
      results: copyTypes(results),
    }));
    this.#functions = functions.map(({ typeIndex, invoke }) => {
      if (!hasIndex(this.#types, typeIndex) || typeof invoke !== "function") {
        throw new TypeError("invalid function declaration");
      }
      return { signature: this.#types[typeIndex], invoke };
    });
    this.#slots = slots.map(index => {
      if (index !== null && !hasIndex(this.#functions, index)) {
        throw new TypeError("unknown function in table initializer");
      }
      return index;
    });
  }

  call(expectedIndex, slot, ...args) {
    if (!hasIndex(this.#types, expectedIndex)) throw new TypeError("unknown call type");
    if (!hasIndex(this.#slots, slot)) throw new DispatchTrap("slot out of range");
    const index = this.#slots[slot];
    if (index === null) throw new DispatchTrap("empty slot");

    const target = this.#functions[index];
    const expected = this.#types[expectedIndex];
    const actual = target.signature;
    if (!sameSequence(actual.params, expected.params) || !sameSequence(actual.results, expected.results)) {
      throw new DispatchTrap("signature mismatch");
    }
    if (args.length !== expected.params.length) throw new TypeError("argument count mismatch");
    return target.invoke(...args);
  }
}
