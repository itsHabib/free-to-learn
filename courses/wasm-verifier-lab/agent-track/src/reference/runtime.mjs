// Reference: the run-time half of the sandbox.
// Rung 4: linear memory with an overflow-safe bounds check and a page cap on grow.
// Rung 5: call_indirect through a table, with a structural signature check.

export const PAGE_BYTES = 65536; // one Wasm page is 64 KiB
export const MAX_PAGES_32 = 65536; // a 32-bit address can name at most 4 GiB
const MAX_U32 = 0xffffffff;

// A Wasm trap: the engine stops the program with an error instead of continuing.
export class Trap extends Error {}

function u32(value, what) {
  if (!Number.isInteger(value) || value < -0x80000000 || value > MAX_U32) {
    throw new TypeError(`${what} must be a 32-bit integer`);
  }
  return value >>> 0; // an i32 operand is a bit pattern; addresses read it unsigned
}

export class Memory {
  constructor({ pages = 1, maxPages = MAX_PAGES_32 } = {}) {
    if (!Number.isInteger(maxPages) || maxPages < 0 || maxPages > MAX_PAGES_32) throw new TypeError('maxPages must be 0..65536');
    if (!Number.isInteger(pages) || pages < 0 || pages > maxPages) throw new TypeError('pages must be 0..maxPages');
    this.maxPages = maxPages;
    this.bytes = new Uint8Array(pages * PAGE_BYTES);
  }

  get pages() {
    return this.bytes.length / PAGE_BYTES;
  }

  // Every access checks the whole span [start, start + width) against the wall.
  // addr < 2^32 and offset < 2^32, so the sum stays below 2^34: exact in a JS number.
  effectiveAddress(addr, offset, width) {
    const start = u32(addr, 'address') + u32(offset, 'offset');
    if (start + width > this.bytes.length) {
      throw new Trap(`out of bounds memory access: bytes ${start}..${start + width - 1} past a ${this.bytes.length}-byte memory`);
    }
    return start;
  }

  load(addr, offset, width) {
    const start = this.effectiveAddress(addr, offset, width);
    return [...this.bytes.subarray(start, start + width)];
  }

  store(addr, offset, values) {
    const start = this.effectiveAddress(addr, offset, values.length);
    this.bytes.set(values, start);
  }

  // memory.grow: returns the old page count, or -1 (and changes nothing) if the cap would be passed.
  grow(delta) {
    const extra = u32(delta, 'delta');
    const old = this.pages;
    if (old + extra > this.maxPages) return -1;
    const bigger = new Uint8Array((old + extra) * PAGE_BYTES);
    bigger.set(this.bytes);
    this.bytes = bigger;
    return old;
  }
}

export function sameSignature(a, b) {
  const same = (x, y) => x.length === y.length && x.every((t, i) => t === y[i]);
  return same(a.params, b.params) && same(a.results, b.results);
}

// types: [{ params, results }]   functions: [{ typeIdx, code }]   table: [funcIdx | null]
export class Instance {
  constructor({ types = [], functions = [], table = [] } = {}) {
    this.types = types;
    this.functions = functions;
    this.table = table;
  }

  // Two type entries with the same params and results are the same signature,
  // even if a module lists them twice under different numbers.
  signatureMatches(func, expectedTypeIdx) {
    return sameSignature(this.types[func.typeIdx], this.types[expectedTypeIdx]);
  }

  callIndirect(expectedTypeIdx, slot, args = []) {
    if (!this.types[expectedTypeIdx]) throw new TypeError(`type ${expectedTypeIdx} does not exist (the verifier rejects this)`);
    const index = u32(slot, 'table slot');
    if (index >= this.table.length) throw new Trap(`undefined element: slot ${index} is past a ${this.table.length}-slot table`);
    const funcIdx = this.table[index];
    if (funcIdx === null || funcIdx === undefined) throw new Trap(`uninitialized element: slot ${index} is empty`);
    const func = this.functions[funcIdx];
    if (!this.signatureMatches(func, expectedTypeIdx)) throw new Trap(`indirect call type mismatch at slot ${index}`);
    return func.code(...args);
  }
}
