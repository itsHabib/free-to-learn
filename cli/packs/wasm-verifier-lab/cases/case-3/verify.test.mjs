import test from "node:test";
import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import { randomInt } from "node:crypto";
import { validateFunctionBody, instantiateModule, invokeExport } from "./solution.mjs";

const local = index => ({ op: "local.get", index });
const integer = value => ({ op: "i32.const", value });
const sig = (params, results) => ({ params, results });
const readWord = offset => ({ op: "i32.load", offset });
const dispatch = type => ({ op: "call_indirect", type });

// A plug-in writes one packed pixel, then calls a table-selected brightness
// reader. Each instance keeps its own bytes between exported calls.
function editor(pages = 1, offset = 0) {
  const readType = sig(["i32"], ["i32"]);
  return {
    pages,
    types: [readType, sig(["i32", "i32", "i32"], ["i32"]), structuredClone(readType), sig(["i32"], ["f32"])],
    funcs: [
      { type: 0, body: [local(0), readWord(offset)] },
      { type: 1, body: [local(0), local(1), { op: "i32.store", offset }, local(0), local(2), dispatch(0)] },
      { type: 2, body: [local(0), { op: "i32.load8_u", offset }] },
      { type: 3, body: [{ op: "f32.const", value: 0.5 }] }
    ],
    table: [0, 2, null, 3],
    exports: { paint: 1, pixel: 0, channel: 2 }
  };
}

test("[INV-1] A checked brush writes and reads each packed pixel", () => {
  for (const pages of [1, 2]) {
    const module = editor(pages);
    assert.deepEqual(validateFunctionBody(module, 0), { results: ["i32"], instructions: 2 });
    assert.deepEqual(validateFunctionBody(module, 1), { results: ["i32"], instructions: 6 });
    const state = instantiateModule(module);
    assert.equal(state.byteLength, pages * 65536);
    assert.deepEqual(state.names, ["paint", "pixel", "channel"]);
    for (const [base, word] of [[7, 0x34567821], [23, -250], [9, 0x11335577]]) {
      assert.deepEqual(invokeExport(state, "paint", [base, word, 0]), [word]);
      assert.deepEqual(invokeExport(state, "channel", [base]), [word & 255]);
    }
  }
});

test("[INV-2] A skipped tail supplies only missing operands in its own block", () => {
  for (const value of [11, 93, 144]) {
    const module = editor();
    const tail = [integer(value), { op: "br" }, { op: "i32.add" }];
    module.funcs[0].body = [integer(3), { op: "block", results: ["i32"], body: tail }, { op: "i32.add" }];
    assert.deepEqual(validateFunctionBody(module, 0), { results: ["i32"], instructions: 6 });
    assert.deepEqual(invokeExport(instantiateModule(module), "pixel", [0]), [value + 3]);
    tail.splice(2, 0, { op: "f32.const", value: 1.5 });
    assert.throws(() => validateFunctionBody(module, 0), /operand type/);
    module.funcs[0].body = [integer(value), { op: "block", results: [], body: [{ op: "drop" }] }];
    assert.throws(() => instantiateModule(module), /missing operand/);
  }
});

test("[INV-3] A table target with the same numeric contract can read a channel", () => {
  for (const offset of [0, 3, 7]) {
    const module = editor(1, offset);
    const state = instantiateModule(module);
    for (const word of [0x77443322, -32657]) {
      assert.deepEqual(invokeExport(state, "paint", [13, word, 1]), [word & 255]);
      assert.deepEqual(invokeExport(state, "pixel", [13]), [word]);
    }
  }
});

test("[INV-4] A complete little-endian pixel may end at the memory boundary", () => {
  for (const [pages, offset, word] of [[1, 2, 0x34231201], [2, 5, -131844], [3, 0, 0x76543210]]) {
    const state = instantiateModule(editor(pages, offset));
    const base = pages * 65536 - 4 - offset;
    assert.deepEqual(invokeExport(state, "paint", [base, word, 0]), [word]);
    for (let n = 0; n < 4; n++) {
      assert.deepEqual(invokeExport(state, "channel", [base + n]), [(word >>> (8 * n)) & 255]);
    }
    assert.throws(() => invokeExport(state, "paint", [base + 1, 19, 0]), /memory bounds/);
    assert.deepEqual(invokeExport(state, "pixel", [base]), [word]);
  }
});

test("[INV-5] The checked module and memory belong to one instance", () => {
  for (const pages of [0, 1, 3]) {
    const module = editor(pages);
    const first = instantiateModule(module);
    const second = instantiateModule(module);
    module.table[0] = null;
    module.funcs[0].body = [integer(99)];
    if (pages === 0) {
      assert.throws(() => invokeExport(first, "pixel", [0]), /memory bounds/);
    } else {
      assert.deepEqual(invokeExport(first, "paint", [2, pages * 21, 0]), [pages * 21]);
      assert.deepEqual(invokeExport(second, "pixel", [2]), [0]);
    }
    module.funcs.push({ type: 0, body: [local(4)] });
    assert.throws(() => instantiateModule(module), /local index/);
  }
});

test("[INV-6] Lookup and signature failures trap before a selected function runs", () => {
  const module = editor();
  module.funcs[3].body.unshift(integer(100), integer(77), { op: "i32.store" });
  // This reader returns the expected i32 but declares three inputs instead of one.
  module.funcs.push({ type: 1, body: [integer(100), integer(88), { op: "i32.store" }, integer(42)] });
  module.table.push(4);
  // This one has the right arity and result, but needs an f32 at the i32 position.
  module.types.push(sig(["f32"], ["i32"]));
  module.funcs.push({ type: 4, body: [integer(100), integer(99), { op: "i32.store" }, integer(42)] });
  module.table.push(5);
  const state = instantiateModule(module);
  for (const [slot, reason] of [
    [2, /empty slot/], [3, /call signature/], [4, /call signature/],
    [5, /call signature/], [6, /table bounds/], [-1, /table bounds/]
  ]) {
    assert.throws(() => invokeExport(state, "paint", [7, slot, slot]), reason);
    assert.deepEqual(invokeExport(state, "pixel", [100]), [0]);
    // The caller's earlier store is visible even when dispatch later traps.
    assert.deepEqual(invokeExport(state, "pixel", [7]), [slot]);
  }
});

test("[INV-7] Range arithmetic preserves every bit of the unsigned base and offset", () => {
  for (const [base, offset] of [[-1, 1], [17, 0xffffffff], [-2147483648, 0x80000000]]) {
    const state = instantiateModule(editor(1, offset));
    assert.throws(() => invokeExport(state, "channel", [base]), /memory bounds/);
    assert.throws(() => invokeExport(state, "paint", [base, 21, 0]), /memory bounds/);
  }
});

test("[INV-8] Overlapping brush strokes leave the expected bytes between calls", t => {
  const seed = randomInt(1, 0x7fffffff);
  let bits = seed;
  function next() {
    bits ^= bits << 13;
    bits ^= bits >>> 17;
    bits ^= bits << 5;
    return bits >>> 0;
  }

  try {
    for (let brush = 0; brush < 4; brush++) {
      const strokes = Array.from({ length: 5 + next() % 4 }, () => ({
        offset: next() % 8,
        tint: next() | 0
      }));
      const readOffset = next() % 8;
      const body = [];
      for (const { offset, tint } of strokes) {
        body.push(local(0), local(1), integer(tint), { op: "i32.add" }, { op: "i32.store", offset });
      }
      body.push(local(0), readWord(readOffset));
      const state = instantiateModule({
        pages: 1,
        types: [sig(["i32", "i32"], ["i32"]), sig(["i32"], ["i32"])],
        funcs: [{ type: 0, body }, { type: 1, body: [local(0), { op: "i32.load8_u" }] }],
        table: [],
        exports: { paint: 0, channel: 1 }
      });

      const expected = Buffer.alloc(32);
      for (let call = 0; call < 3; call++) {
        const base = next() % 16;
        const color = next() | 0;
        for (const { offset, tint } of strokes) {
          expected.writeInt32LE((color + tint) | 0, base + offset);
        }
        assert.deepEqual(invokeExport(state, "paint", [base, color]), [expected.readInt32LE(base + readOffset)]);
        for (let address = 0; address < expected.length; address++) {
          assert.deepEqual(invokeExport(state, "channel", [address]), [expected[address]]);
        }
      }
    }
  } catch (error) {
    t.diagnostic(`seed=${seed}`);
    throw error;
  }
});
