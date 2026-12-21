(() => {
  // wasm-verifier.js
  var TYPES = ["i32", "i64", "f32", "f64"], IMPORT_TYPES = /* @__PURE__ */ new Map([["echo32", "i32"], ["echo64", "i64"]]);
  function fail(message) {
    throw new Error(message);
  }
  function typeList(types = []) {
    return (!Array.isArray(types) || !Array.from(types).every((type) => TYPES.includes(type))) && fail("Expected a list of numeric value types."), types;
  }
  function sameTypes(left, right) {
    return left.length === right.length && left.every((type, i) => type === right[i]);
  }
  function frame(kind, pc, height, params, results) {
    return { kind, pc, height, params, results, unreachable: !1 };
  }
  function labelTypes(label) {
    return label.kind === "loop" ? label.params : label.results;
  }
  function labelsView(labels) {
    return labels.map(({ kind, height, unreachable, pc, params, results }) => ({ kind, height, unreachable, pc, params: [...params], results: [...results] }));
  }
  function unsigned(value) {
    return Number.isInteger(value) && value >= 0 && value <= 4294967295;
  }
  function constant(type, value) {
    if (type === "i32")
      return (!Number.isInteger(value) || value < -2147483648 || value > 4294967295) && fail("i32.const needs a 32-bit integer."), value | 0;
    if (type === "i64") {
      typeof value == "bigint" || Number.isSafeInteger(value) || typeof value == "string" && /^-?\d{1,20}$/.test(value) || fail("i64.const needs an exact integer. Use decimal text for a large value.");
      let integer = BigInt(value);
      return (integer < -(1n << 63n) || integer >= 1n << 64n) && fail("i64.const is outside 64 bits."), BigInt.asIntN(64, integer);
    }
    return typeof value != "number" && fail(type + ".const needs a number."), type === "f32" ? Math.fround(value) : value;
  }
  function memarg(ins) {
    let offset = ins.offset === void 0 ? 0 : ins.offset, align = ins.align === void 0 ? 4 : ins.align;
    return unsigned(offset) || fail("Memory offset must be an unsigned 32-bit integer."), [1, 2, 4].includes(align) || fail("Alignment for a four-byte access must be 1, 2 or 4 bytes."), offset;
  }
  function popType(state2, expected) {
    let top = state2.labels.at(-1);
    if (state2.stack.length === top.height) {
      if (top.unreachable) {
        state2.missing++;
        return;
      }
      fail("Stack underflow: " + (expected || "a value") + " is missing at height " + top.height + ".");
    }
    let actual = state2.stack.at(-1);
    expected && actual !== expected && fail("Type mismatch: expected " + expected + ", found " + actual + "."), state2.stack.pop();
  }
  function popTypes(state2, types) {
    for (let i = types.length - 1; i >= 0; i--) popType(state2, types[i]);
  }
  function checkEnd(state2) {
    let label = state2.labels.at(-1);
    return popTypes(state2, label.results), state2.stack.length !== label.height && fail("Extra stack values at the end of " + label.kind + "."), label;
  }
  function markUnreachable(state2) {
    let label = state2.labels.at(-1);
    return state2.stack.length = label.height, label.unreachable = !0, "Reset to entry height " + label.height + ". This path cannot reach the next instruction.";
  }
  function targetAt(state2, depth) {
    return (!unsigned(depth) || depth >= state2.labels.length) && fail("Branch depth is outside the control label stack."), state2.labels.at(-1 - depth);
  }
  function checkInstruction(state2, ins, pc) {
    let { op: op2 } = ins, numeric = /^(i32|i64|f32|f64)\.(const|add)$/.exec(op2);
    if (numeric) {
      let [, type, action] = numeric;
      return action === "const" ? (constant(type, ins.value), state2.stack.push(type), "Push the type " + type + ".") : (popTypes(state2, [type, type]), state2.stack.push(type), "Check two " + type + " inputs. Push one " + type + " result.");
    }
    switch (op2) {
      case "nop":
        return "Keep the stack as it is.";
      case "drop":
        return popType(state2), "Remove one value of any type.";
      case "block":
      case "loop":
      case "if": {
        let params = typeList(ins.params), results = typeList(ins.results);
        return op2 === "if" && popType(state2, "i32"), popTypes(state2, params), state2.labels.push(frame(op2, pc, state2.stack.length, params, results)), state2.stack.push(...params), state2.links.set(pc, {}), "Open " + op2 + " at stack height " + state2.labels.at(-1).height + ".";
      }
      case "else": {
        let label = state2.labels.at(-1);
        return label.kind !== "if" && fail("else needs an open if with no previous else."), checkEnd(state2), state2.links.get(label.pc).alternate = pc, label.kind = "else", label.unreachable = !1, state2.stack.push(...label.params), "Check the first arm. Start the other arm with the same input types.";
      }
      case "end": {
        let label = state2.labels.at(-1);
        return label.kind === "function" && fail("Unexpected end: the function end is implicit in this lab."), checkEnd(state2), label.kind === "if" && !sameTypes(label.params, label.results) && fail("An if without else must return its input types on the skipped arm."), state2.links.get(label.pc).end = pc, state2.labels.pop(), state2.stack.push(...label.results), "Close this label. Restore its declared result types.";
      }
      case "br":
      case "br_if": {
        let target = targetAt(state2, ins.depth);
        op2 === "br_if" && popType(state2, "i32");
        let types = labelTypes(target);
        return popTypes(state2, types), op2 === "br" ? "Check the " + target.kind + " target. " + markUnreachable(state2) : (state2.stack.push(...types), "Check the branch target. Keep its inputs for the path that continues.");
      }
      case "unreachable":
        return markUnreachable(state2);
      case "return":
        return popTypes(state2, state2.labels[0].results), "Check the function results. " + markUnreachable(state2);
      case "i32.load":
      case "i32.store":
        return memarg(ins), op2 === "i32.store" && popType(state2, "i32"), popType(state2, "i32"), op2 === "i32.load" && state2.stack.push("i32"), "Check the address and value types. The actual address is checked during execution.";
      case "call_indirect": {
        let params = typeList(ins.params), results = typeList(ins.results);
        return popType(state2, "i32"), popTypes(state2, params), state2.stack.push(...results), "Check the table index and argument types. The selected slot is checked during execution.";
      }
      default:
        fail("Unsupported instruction in this lab: " + op2 + ".");
    }
  }
  function validate(program) {
    let trace = [], state2 = { stack: [], labels: [], links: /* @__PURE__ */ new Map(), missing: 0 }, pc = -1, op2 = "module", before = [], snapshot = (note, stack = state2.stack) => ({ pc, op: op2, stack: stack.map((type) => ({ type })), labels: labelsView(state2.labels), note });
    try {
      (!program || !Array.isArray(program.code)) && fail("Supply a program with a code array."), program.code.length > 1024 && fail("The teaching trace supports up to 1024 instructions.");
      let table = program.table === void 0 ? [] : program.table;
      for ((!Array.isArray(table) || !Array.from(table).every((name) => name === null || IMPORT_TYPES.has(name))) && fail("The import table accepts only echo32, echo64 and empty slots (null)."), state2.labels.push(frame("function", -1, 0, [], typeList(program.results))), pc = 0; pc < program.code.length; pc++) {
        let ins = program.code[pc];
        op2 = typeof ins?.op == "string" ? ins.op : "(missing instruction)", before = [...state2.stack], typeof ins?.op != "string" && fail("Each instruction needs an op name."), state2.missing = 0;
        let note = checkInstruction(state2, ins, pc);
        state2.missing && (note += " At the unreachable floor, " + state2.missing + " missing input(s) may have the requested type."), trace.push(snapshot(note));
      }
      return op2 = "finish", before = [...state2.stack], state2.labels.length !== 1 && fail("Missing end for " + state2.labels.at(-1).kind + "."), checkEnd(state2), { validation: { ok: !0, trace }, links: state2.links };
    } catch (error) {
      let rejected = snapshot(error.message, before);
      return rejected.beforeRejection = !0, trace.push(rejected), { validation: { ok: !1, error: error.message, trace } };
    }
  }
  function runtimeStack(stack) {
    return stack.map(({ type, value }) => ({ type, value: typeof value == "bigint" ? value.toString() : value }));
  }
  function add(type, a, b) {
    let sum2 = a + b;
    return type === "i32" ? sum2 | 0 : type === "i64" ? BigInt.asIntN(64, sum2) : type === "f32" ? Math.fround(sum2) : sum2;
  }
  function takeTop(stack, count) {
    return stack.splice(stack.length - count, count);
  }
  function transfer(state2, label, types) {
    let values = takeTop(state2.stack, types.length);
    state2.stack.length = label.height, state2.stack.push(...values);
  }
  function jump(state2, target) {
    transfer(state2, target, labelTypes(target));
    let index = state2.labels.indexOf(target);
    return target.kind === "loop" ? (state2.labels.length = index + 1, state2.next = target.pc + 1, "Carry the loop inputs back to its first instruction.") : (state2.labels.length = index, state2.next = target.kind === "function" ? state2.code.length : state2.links.get(target.pc).end + 1, "Carry the result values to the exit of this " + target.kind + ".");
  }
  function memoryInstruction(state2, ins) {
    let store = ins.op === "i32.store", address = state2.stack.at(store ? -2 : -1).value >>> 0, offset = memarg(ins), start = address + offset, end2 = start + 4, byteLength = state2.memory.byteLength, ok = end2 <= byteLength;
    if (state2.access = { address, offset, start, end: end2, width: 4, byteLength, ok }, ok || fail("Memory access out of bounds: [" + start + ", " + end2 + ") exceeds " + byteLength + " bytes."), store) {
      let value = state2.stack.pop().value;
      return state2.stack.pop(), state2.memory.setInt32(start, value, !0), state2.writes++, "The entire range fits. Store four bytes, least significant byte first.";
    }
    return state2.stack.pop(), state2.stack.push({ type: "i32", value: state2.memory.getInt32(start, !0) }), "The entire range fits. Read four bytes as an i32.";
  }
  function callIndirect(state2, ins) {
    let slot = state2.stack.at(-1).value >>> 0;
    slot >= state2.table.length && fail("Indirect call table index out of bounds: " + slot + ".");
    let name = state2.table[slot];
    name === null && fail("Indirect call reached an empty (null) table slot.");
    let type = IMPORT_TYPES.get(name);
    return (!sameTypes(ins.params ?? [], [type]) || !sameTypes(ins.results ?? [], [type])) && fail("Indirect call signature mismatch at slot " + slot + " (" + name + ")."), state2.stack.pop(), state2.calls++, "Slot " + slot + " matches. " + name + " returns its argument.";
  }
  function executeInstruction(state2, ins, pc) {
    let { op: op2 } = ins, numeric = /^(i32|i64|f32|f64)\.(const|add)$/.exec(op2);
    if (numeric) {
      let [, type, action] = numeric;
      if (action === "const")
        return state2.stack.push({ type, value: constant(type, ins.value) }), "Push the value " + ins.value + ".";
      let b = state2.stack.pop().value, a = state2.stack.pop().value;
      return state2.stack.push({ type, value: add(type, a, b) }), "Add " + a + " and " + b + ".";
    }
    switch (op2) {
      case "nop":
        return "Continue to the next instruction.";
      case "drop":
        return state2.stack.pop(), "Discard the top value.";
      case "if":
      case "block":
      case "loop": {
        let condition = op2 === "if" ? state2.stack.pop().value : 1, params = ins.params ?? [], label = frame(op2, pc, state2.stack.length - params.length, params, ins.results ?? []);
        if (state2.labels.push(label), condition !== 0) return "Enter the " + op2 + " body.";
        let { alternate, end: end2 } = state2.links.get(pc);
        return state2.next = alternate === void 0 ? end2 : alternate + 1, alternate !== void 0 && (label.kind = "else"), "The condition is zero. Skip the first arm.";
      }
      case "else":
        return state2.next = state2.links.get(state2.labels.at(-1).pc).end, "The first arm finished. Skip the other arm.";
      case "end": {
        let target = state2.labels.pop();
        return transfer(state2, target, target.results), "Leave the " + target.kind + " with its result values.";
      }
      case "br":
        return jump(state2, targetAt(state2, ins.depth));
      case "br_if":
        return state2.stack.pop().value === 0 ? "The condition is zero. Continue here." : jump(state2, targetAt(state2, ins.depth));
      case "return":
        return jump(state2, state2.labels[0]);
      case "unreachable":
        fail("Reached unreachable. This instruction always traps.");
      case "i32.load":
      case "i32.store":
        return memoryInstruction(state2, ins);
      case "call_indirect":
        return callIndirect(state2, ins);
      default:
        fail("Unsupported instruction in this lab: " + op2 + ".");
    }
  }
  function execute(program, links) {
    let trace = [], memory3 = new DataView(new ArrayBuffer(65536)), tail = new Uint8Array(memory3.buffer, 65528), state2 = { code: program.code, table: program.table ?? [], stack: [], labels: [
      frame("function", -1, 0, [], program.results ?? [])
    ], links, memory: memory3, writes: 0, calls: 0 }, result = (status, error) => ({ status, trace, writes: state2.writes, calls: state2.calls, ...error && { error } }), pc = 0;
    for (; pc < program.code.length; ) {
      let ins = program.code[pc];
      if (trace.length >= 512) return result("limit", "Paused at the lab limit of 512 executed instructions.");
      state2.next = pc + 1, state2.access = null;
      let note, trapped = !1;
      try {
        note = executeInstruction(state2, ins, pc);
      } catch (error) {
        trapped = !0, note = error.message;
      }
      if (trace.push({
        pc,
        op: ins.op,
        stack: runtimeStack(state2.stack),
        labels: labelsView(state2.labels),
        note,
        bytes: Array.from(tail),
        ...state2.access && { access: state2.access }
      }), trapped) return result("trap", note);
      pc = state2.next;
    }
    return result("done");
  }
  function analyze(program) {
    let { validation, links } = validate(program), runtime = validation.ok ? execute(program, links) : { status: "invalid", trace: [], writes: 0, calls: 0, error: validation.error };
    return { validation, runtime };
  }

  // 3d-stage.js
  var cases = {
    trap: { title: "Out-of-bounds trap [65534..65538)", start: 65534, type: "i32" },
    safe: { title: "Safe store [65532..65536)", start: 65532, type: "i32" },
    mismatch: { title: "Type mismatch rejected pre-run", start: 65532, type: "f32" }
  };
  function traceFor({ start, type }) {
    let result = analyze({ code: [
      { op: "i32.const", value: 7 },
      { op: "block" },
      { op: "i32.const", value: start },
      { op: type + ".const", value: type === "f32" ? 4.5 : 42 },
      { op: "i32.store" },
      { op: "end" },
      { op: "drop" }
    ] });
    return (result.validation.ok ? result.runtime : result.validation).trace.slice(1, 5);
  }
  var palette = {
    base: [0.76, 0.77, 0.7],
    saved: [0.5, 0.53, 0.51],
    frame: [0.9, 0.7, 0.37],
    stack: [0.31, 0.59, 0.59],
    top: [0.56, 0.78, 0.74],
    cell: [0.76, 0.83, 0.74],
    target: [0.49, 0.75, 0.7],
    written: [0.24, 0.59, 0.51],
    wall: [0.79, 0.35, 0.27],
    outside: [0.9, 0.74, 0.65],
    stripe: [0.99, 0.75, 0.59]
  }, towerX = -2.58, firstX = -0.76, spacing = 0.84, byteX = (address) => firstX + (address - 65532) * spacing, wallX = byteX(65536) - spacing / 2;
  function scene(frame2, example, step) {
    let boxes = [], box = (x, y, z, w, h, d, color) => boxes.push({ x, y, z, w, h, d, color: palette[color] }), floor = frame2.labels.at(-1).height;
    box(towerX, -0.13, 0, 2.05, 0.22, 1.85, "base"), frame2.stack.forEach((item, i) => {
      let color = i < floor ? "saved" : item.type === "f32" ? "wall" : i === floor ? "stack" : "top";
      box(towerX, 0.22 + i * 0.59, 0, 1.64, 0.42, 1.38, color);
    });
    let floorY = floor * 0.59 - 0.07;
    box(towerX, floorY, 0, 1.99, 0.09, 1.72, "frame");
    for (let offset = -4; offset < 2; offset++) {
      let address = 65536 + offset, target = step >= 1 && example.type === "i32" && address >= example.start && address < example.start + 4, color = offset >= 0 ? "outside" : target ? frame2.access?.ok ? "written" : "target" : "cell";
      box(byteX(address), 0.05, 0.22, spacing - 0.035, 0.42, 1.96, color), target && box(byteX(address), 0.28, 0.8, 0.64, 0.045, 0.13, offset >= 0 ? "wall" : "stack");
    }
    box(wallX, 0.78, 0.16, 0.12, 1.87, 2.26, "wall");
    for (let z of [-0.64, -0.16, 0.32, 0.8])
      box(wallX, 1.73, z, 0.14, 0.06, 0.23, "stripe");
    return { boxes, floorY };
  }
  function camera(width, height, yaw, pitch) {
    let scale = Math.min(width / 8.65, height / 4.75), cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    return ([x, y, z]) => {
      let forward = x * sy + z * cy;
      return [
        width * 0.5 + scale * (x * cy - z * sy),
        height * 0.5 - scale * ((y - 0.65) * cp - forward * sp),
        -(forward * cp + (y - 0.65) * sp) / 12
      ];
    };
  }
  var sides = [
    [[0, 1, 3, 2], 0.75],
    [[4, 6, 7, 5], 0.9],
    [[0, 4, 5, 1], 0.67],
    [[2, 3, 7, 6], 1],
    [[0, 2, 6, 4], 0.82],
    [[1, 5, 7, 3], 0.73]
  ];
  function projectBoxes(boxes, project) {
    let faces = [];
    for (let { x, y, z, w, h, d, color } of boxes) {
      let corners = Array.from({ length: 8 }, (_, i) => project([
        x + (i & 1 ? 0.5 : -0.5) * w,
        y + (i & 2 ? 0.5 : -0.5) * h,
        z + (i & 4 ? 0.5 : -0.5) * d
      ]));
      for (let [indices, light] of sides) {
        let points = indices.map((i) => corners[i]), [a, b, c] = points;
        (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) <= 0 || faces.push({ points, color: color.map((v) => v * light), depth: points.reduce((s, p) => s + p[2], 0) / 4 });
      }
    }
    return faces;
  }
  function webglRenderer(gl) {
    let program = gl.createProgram(), shaders = [
      [gl.VERTEX_SHADER, "attribute vec3 pos, tint; varying vec3 color; void main(){color=tint;gl_Position=vec4(pos,1.0);}"],
      [gl.FRAGMENT_SHADER, "precision mediump float; varying vec3 color; void main(){gl_FragColor=vec4(color,1.0);}"]
    ];
    for (let [type, code] of shaders) {
      let shader = gl.createShader(type);
      gl.shaderSource(shader, code), gl.compileShader(shader), gl.attachShader(program, shader), gl.deleteShader(shader);
    }
    if (gl.linkProgram(program), !gl.getProgramParameter(program, gl.LINK_STATUS))
      return gl.deleteProgram(program), null;
    let buffer = gl.createBuffer();
    gl.useProgram(program), gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    for (let [name, offset] of [["pos", 0], ["tint", 12]]) {
      let loc = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(loc), gl.vertexAttribPointer(loc, 3, gl.FLOAT, !1, 24, offset);
    }
    return gl.enable(gl.DEPTH_TEST), gl.clearColor(0, 0, 0, 0), {
      draw(faces, width, height) {
        let vertices = [];
        for (let face of faces)
          for (let i of [0, 1, 2, 0, 2, 3]) {
            let [x, y, z] = face.points[i];
            vertices.push(2 * x / width - 1, 1 - 2 * y / height, z, ...face.color);
          }
        gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight), gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT), gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.DYNAMIC_DRAW), gl.drawArrays(gl.TRIANGLES, 0, vertices.length / 6);
      },
      destroy() {
        gl.deleteBuffer(buffer), gl.deleteProgram(program);
      }
    };
  }
  function drawFallback(ctx, faces) {
    for (let { points, color } of faces.sort((a, b) => b.depth - a.depth))
      ctx.beginPath(), points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)), ctx.closePath(), ctx.fillStyle = "rgb(" + color.map((v) => Math.round(v * 255)).join(",") + ")", ctx.fill();
  }
  function callout(ctx, text, x, y, point, right) {
    ctx.font = "600 12px Menlo, Consolas, monospace";
    let w = ctx.measureText(text).width + 18, left = right ? x - w : x, fromX = Math.min(left + w - 8, Math.max(left + 8, point[0]));
    ctx.beginPath(), ctx.moveTo(fromX, y + 11), ctx.lineTo(point[0], point[1]), ctx.strokeStyle = "#827e6e", ctx.stroke(), ctx.fillStyle = "#5a594e", ctx.beginPath(), ctx.arc(point[0], point[1], 2.4, 0, Math.PI * 2), ctx.fill(), ctx.beginPath(), ctx.roundRect(left, y, w, 23, 11.5), ctx.fillStyle = "#fffcf4", ctx.fill(), ctx.strokeStyle = "#cec8b8", ctx.stroke(), ctx.fillStyle = "#35392f", ctx.textBaseline = "middle", ctx.textAlign = "left", ctx.fillText(text, left + 9, y + 12);
  }
  var stepNames = ["Open the block", "Push the address", "Push the value", "Check the write"];
  function describe(frame2, example, step) {
    let checking = example.type === "f32";
    return step === 0 ? checking ? "Before running anything, the checker records the type of an older value. The gold floor keeps it below this group of instructions." : "The checker accepted the types. The runner opens a group of instructions above an older value, 7. The gold floor marks that boundary." : step === 1 ? checking ? "The checker sees an instruction that supplies a whole-number address. It puts that type on its model of the stack." : "The runner puts " + example.start + " on the stack. The four marks show the byte positions the write would need." : step === 2 ? checking ? "The checker sees an instruction that supplies a decimal number (f32). Can the next instruction use that kind of value?" : "The runner puts 42 above the address. The next instruction needs four bytes. Count from the address to the red wall." : frame2.beforeRejection ? "Rejected before running. The write needs a whole number (i32) on top. The checker found a decimal number (f32). No instruction ran." : frame2.access.ok ? "Stored. Bytes 65532 through 65535 all fit. The runner takes both inputs off the stack and writes four bytes: 42, 0, 0, 0." : "Trapped. Bytes 65534 and 65535 fit, but 65536 and 65537 fall beyond the wall. The runner stops with zero bytes written.";
  }
  function mountWasmVerifier3dStage(container, initialState = {}) {
    let section = document.createElement("section");
    section.className = "wasm-stage", section.setAttribute("aria-label", "Interactive WebAssembly memory boundary"), section.innerHTML = `
    <header><h2>Will all four bytes fit?</h2>
      <p>A plug-in wants to save a number. Step through its write to see what stops it.</p></header>
    <div class="wasm-scene" tabindex="0" role="group" aria-label="3D stack and memory. Drag or use arrow keys to orbit.">
      <canvas class="wasm-geometry" aria-hidden="true"></canvas><canvas class="wasm-labels" aria-hidden="true"></canvas>
    </div>
    <div class="wasm-bytes" role="group" aria-label="Byte addresses and their contents"></div>
    <div class="wasm-readout" aria-live="polite" aria-atomic="true">
      <p><strong class="wasm-step-title"></strong> <span class="wasm-note"></span></p>
      <p class="wasm-stack"></p>
    </div>
    <div class="wasm-stage-controls">
      <label>Write to inspect <select></select></label>
      <div class="wasm-step-controls"><button type="button" data-move="-1">Previous step</button>
      <button type="button" data-move="1">Next step</button></div>
      <button type="button" class="wasm-reset">Reset view</button>
    </div>
    <p class="wasm-legend">The tower holds inputs (the operand stack). The gold shelf marks the stack height when this group began (the control frame’s floor). The grey block beneath the shelf holds 7, a value saved before the block began. Each green tile is one byte. Drag the drawing or use the arrow keys to turn it.</p>`, container.append(section);
    let get = (s) => section.querySelector(s), sceneBox = get(".wasm-scene"), canvas = get(".wasm-geometry"), labels = get(".wasm-labels"), ctx = labels.getContext("2d"), gl = canvas.getContext("webgl", { antialias: !0, alpha: !0 }), renderer = gl && webglRenderer(gl), select = get("select");
    for (let [key, example] of Object.entries(cases)) select.add(new Option(example.title, key));
    let cells = Array.from({ length: 6 }, (_, i) => {
      let address = 65532 + i, cell = document.createElement("span"), label = document.createElement("small"), value = document.createElement("b");
      return label.textContent = address, cell.append(label, value), cell.classList.toggle("wasm-outside", address >= 65536), get(".wasm-bytes").append(cell), value;
    }), mode = Object.hasOwn(cases, initialState.mode) ? initialState.mode : "trap", step = Number.isInteger(initialState.step) ? Math.max(0, Math.min(3, initialState.step)) : 2, trace = traceFor(cases[mode]), yaw = -0.31, pitch = 0.48, pending = 0, drag = null, queueDraw = () => {
      pending || (pending = requestAnimationFrame(draw));
    };
    function draw() {
      pending = 0;
      let width = sceneBox.clientWidth, height = sceneBox.clientHeight;
      if (!width || !height || !ctx) return;
      let dpr = Math.min(window.devicePixelRatio || 1, 2);
      for (let layer of [canvas, labels])
        layer.width !== Math.round(width * dpr) && (layer.width = Math.round(width * dpr)), layer.height !== Math.round(height * dpr) && (layer.height = Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0), ctx.clearRect(0, 0, width, height);
      let frame2 = trace[step], { boxes, floorY } = scene(frame2, cases[mode], step), project = camera(width, height, yaw, pitch), faces = projectBoxes(boxes, project);
      renderer ? renderer.draw(faces, width, height) : drawFallback(ctx, faces), callout(ctx, "Stack tower", 10, 10, project([towerX, frame2.stack.length * 0.59 - 0.15, 0]), !1), callout(ctx, "65536 · wall", width - 10, 10, project([wallX, 1.72, 0]), !0), callout(ctx, "Frame floor", 10, height - 33, project([towerX, floorY, 0.84]), !1), callout(ctx, "65535 · last byte", width - 10, height - 33, project([byteX(65535), 0.26, 0.85]), !0);
    }
    function refresh() {
      let frame2 = trace[step], values = frame2.stack.map((item) => item.value ?? (item.type === "i32" ? "whole number" : "decimal number"));
      cells.forEach((value, i) => {
        let address = 65532 + i;
        value.textContent = i < 4 ? String(frame2.bytes?.[i + 4] ?? 0) : "outside", value.parentElement.classList.toggle(
          "wasm-in-range",
          step >= 1 && mode !== "mismatch" && address >= cases[mode].start && address < cases[mode].start + 4
        );
      }), select.value = mode, get(".wasm-step-title").textContent = step + 1 + "/4 · " + stepNames[step] + ".", get(".wasm-note").textContent = describe(frame2, cases[mode], step), get(".wasm-stack").textContent = (mode === "mismatch" ? "Types, bottom to top" : "Stack, bottom to top") + " · " + values.join(" → "), get('[data-move="-1"]').disabled = step === 0, get('[data-move="1"]').disabled = step === 3, sceneBox.dataset.renderer = renderer ? "webgl" : "canvas2d", queueDraw();
    }
    select.addEventListener("change", () => {
      mode = select.value, trace = traceFor(cases[mode]), step = 2, refresh();
    });
    for (let button of section.querySelectorAll("[data-move]")) button.addEventListener("click", () => {
      step += Number(button.dataset.move), refresh();
    });
    function rotate(x, y) {
      yaw += x, pitch = Math.max(0.16, Math.min(1.08, pitch + y)), queueDraw();
    }
    sceneBox.addEventListener("pointerdown", (event) => {
      event.button !== 0 || !event.isPrimary || (drag = [event.clientX, event.clientY], sceneBox.setPointerCapture(event.pointerId));
    }), sceneBox.addEventListener("pointermove", (event) => {
      !drag || !event.isPrimary || (rotate((event.clientX - drag[0]) * 8e-3, (event.clientY - drag[1]) * 6e-3), drag = [event.clientX, event.clientY]);
    }), sceneBox.addEventListener("lostpointercapture", () => {
      drag = null;
    }), sceneBox.addEventListener("keydown", (event) => {
      let delta = { ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, 0.08], ArrowDown: [0, -0.08] }[event.key];
      delta && (event.preventDefault(), rotate(...delta));
    }), get(".wasm-reset").addEventListener("click", () => {
      yaw = -0.31, pitch = 0.48, queueDraw();
    }), canvas.addEventListener("webglcontextlost", (event) => {
      event.preventDefault(), renderer = null, refresh();
    }), canvas.addEventListener("webglcontextrestored", () => {
      renderer = webglRenderer(gl), refresh();
    });
    let observer = new ResizeObserver(queueDraw);
    return observer.observe(sceneBox), refresh(), { destroy() {
      observer.disconnect(), cancelAnimationFrame(pending), renderer?.destroy(), section.remove();
    } };
  }

  // lessons.js
  var op = (name, fields = {}) => ({ op: name, ...fields }), literal = (type, value) => op(type + ".const", { value }), i32 = (value) => literal("i32", value), drop = () => op("drop"), end = () => op("end"), branch = (depth) => op("br", { depth }), call32 = () => op("call_indirect", { params: ["i32"], results: ["i32"] });
  function opening(offset = 1, align = 4, base = 65532) {
    return { code: [
      op("block"),
      branch(0),
      op("i32.add"),
      drop(),
      end(),
      i32(base),
      i32(42),
      op("i32.store", { offset, align })
    ] };
  }
  function sum(extra = []) {
    return { results: ["i32"], code: [
      literal("f32", 1.5),
      literal("f32", 2.25),
      op("f32.add"),
      drop(),
      i32(7),
      ...extra,
      op("i32.add")
    ] };
  }
  function route(falseArm = [branch(2)]) {
    return { results: ["i32"], code: [
      op("block", { results: ["i32"] }),
      op("loop"),
      i32(0),
      op("if"),
      i32(12),
      branch(2),
      op("else"),
      ...falseArm,
      end(),
      end(),
      i32(99),
      end()
    ] };
  }
  function deadTail(type = "f32", jump2 = "br") {
    return { results: ["i32"], code: [
      i32(11),
      op("block"),
      literal("i64", 9),
      jump2 === "br" ? branch(0) : op(jump2),
      literal(type, 1),
      op("i32.add"),
      drop(),
      end(),
      op("return"),
      op("i32.add"),
      drop()
    ] };
  }
  function memory(base = -1, offset = 1, align = 4) {
    return { code: [i32(base), i32(42), op("i32.store", { offset, align })] };
  }
  function indirect(slot = 0, address = 65532) {
    return { results: ["i32"], table: ["echo64", "echo32"], code: [
      i32(address),
      op("i32.load"),
      i32(slot),
      call32()
    ] };
  }
  function join(falseType = "f64", result = "i32", condition = 1) {
    return { results: ["i32"], code: [
      i32(condition),
      op("if", { results: [result] }),
      i32(7),
      op("else"),
      literal(falseType, 8),
      end(),
      i32(1),
      op("i32.add")
    ] };
  }
  function transfer2(slot = 1, offset = 3) {
    return { table: ["echo32", "echo64"], code: [
      i32(65530),
      i32(42),
      i32(slot),
      call32(),
      op("i32.store", { offset, align: 1 })
    ] };
  }
  var startHere = {
    navLabel: "Start Here: What & Why",
    title: "What Is WebAssembly (Wasm) & Bytecode Verification?",
    subtitle: "A 3-minute, zero-jargon guide to how browsers, Cloudflare Workers, and plugin sandboxes run compiled C++ and Rust safely at near-native speed.",
    stackSteps: [
      {
        label: "0. Empty Tray",
        op: "Ready",
        stack: [],
        ok: !0,
        note: "WebAssembly uses a push/pop tray (called the operand stack) instead of CPU register names. Right now the tray is empty."
      },
      {
        label: "1. Push 10",
        op: "i32.const 10",
        stack: ["10 (i32)"],
        ok: !0,
        note: "i32.const 10 puts one 32-bit whole number (i32) onto the right end (top) of the tray."
      },
      {
        label: "2. Push 20",
        op: "i32.const 20",
        stack: ["10 (i32)", "20 (i32)"],
        ok: !0,
        note: "i32.const 20 places 20 on top of 10. Now the tray holds two i32 whole numbers."
      },
      {
        label: "3. Add (i32.add)",
        op: "i32.add",
        stack: ["30 (i32)"],
        ok: !0,
        note: "i32.add pops the top two i32 values (10 and 20), adds them, and pushes one i32 result (30) back onto the tray."
      },
      {
        label: "4. Bad Add (Rejected!)",
        op: "i32.add (with only 1 item)",
        stack: ["30 (i32)"],
        ok: !1,
        note: "REJECTED BEFORE RUNNING! If the code tries another i32.add with only 30 on the tray, the verifier spots the missing second i32 in one fast scan and refuses to load the module."
      }
    ],
    glossary: [
      {
        term: "WebAssembly (Wasm)",
        kind: "info",
        desc: "A compact, portable binary instruction format that lets C++, Rust, and Go run inside browsers and edge workers at near-native speed."
      },
      {
        term: "Operand Stack",
        kind: "safe",
        desc: "A push/pop tray of typed values. Instructions pop their inputs from the right (top) and push their result back on top."
      },
      {
        term: "Value Types (i32 / i64 / f32 / f64)",
        kind: "info",
        desc: "i means whole integer, f means decimal floating-point, and 32/64 is the bit width. Every slot on the stack carries its exact type tag."
      },
      {
        term: "Bytecode Verifier",
        kind: "safe",
        desc: "A fast pre-flight checker that scans every instruction once BEFORE execution, proving no instruction ever underflows or mismatches stack types."
      },
      {
        term: "64 KiB Memory Wall",
        kind: "danger",
        desc: "Each plugin receives its own isolated array of bytes (1 page = 65,536 bytes, indices 0..65535). Any read or write hitting 65536+ traps immediately."
      },
      {
        term: "Block & Jump (br 0)",
        kind: "info",
        desc: "block...end groups instructions; br 0 jumps cleanly out of the nearest enclosing group, skipping any leftover instructions behind it."
      }
    ],
    acts: [
      {
        kicker: "Chapters 1–4",
        title: "Stack Types, Jumps & Unreachable Floors",
        desc: "See why Wasm accepts unreachable code behind br 0 while trapping bad writes, enforce i32/f32 stack types, and trace nested loop/block targets."
      },
      {
        kicker: "Chapters 5–6",
        title: "64 KB Memory Walls & Indirect Calls",
        desc: "Prevent 32-bit wraparound bugs from sneaking past page bounds, and verify host function signatures at indirect call tables."
      },
      {
        kicker: "Chapters 7–8",
        title: "Verifier Architecture & Audit Exam",
        desc: "Compare single-pass streaming validation against two-pass control-flow graphs, then audit and patch a real plugin before sign-off."
      }
    ]
  }, lessons = [
    {
      title: "A skipped add and a four-byte write",
      shortTitle: "Jump or trap?",
      teach: `<p>When a browser or plugin host loads a WebAssembly module, it runs two separate stages: first a <strong>verifier</strong> (type checker) scans every instruction once without executing anything; only if verification passes does the <strong>runner</strong> execute instructions inside an isolated <strong>linear memory page</strong> of <code>65,536</code> bytes (addresses <code>0</code> through <code>65535</code>).</p>
<p>In WebAssembly, <code>block ... end</code> wraps a group of instructions, <code>br 0</code> means “branch (jump) immediately to the end of the nearest group,” and <code>drop</code> <strong>discards the top value on the stack</strong>. Anything sitting between <code>br 0</code> and <code>end</code> is <strong>unreachable dead code</strong>.</p>
<p>Here is the famous surprise: <code>i32.add</code> normally requires two 32-bit integers on the <strong>stack</strong> (the push/pop value tray), and every block records its entry height <code>h</code> (for example, <code>h=0</code> means the stack height when the block opened). After <code>br 0</code>, the stack is empty—yet the verifier enters a <strong>polymorphic unreachable state</strong> where missing inputs match any required type, so the module loads cleanly! Then the runner skips the dead add, reaches <code>i32.store</code> (which writes 4 bytes starting at <code>base + offset</code>, where <code>offset</code> is added to the base address), checks whether all 4 bytes fit inside <code>0..65535</code>, and <strong>traps</strong> before modifying a single byte.</p>`,
      worked: {
        title: "Worked Example: Tracing Verifier vs. Runner Step by Step",
        steps: [
          "<strong>Step 0–1 (Verifier):</strong> Enter <code>block</code>, then hit <code>br 0</code>. Verifier jumps its model to unreachable mode at stack height <code>0</code>.",
          "<strong>Step 2–3 (Verifier):</strong> Sees <code>i32.add</code> then <code>drop</code> on an empty unreachable stack → supplies placeholder <code>i32</code> types and accepts the program!",
          "<strong>Step 1 (Runner):</strong> Executes <code>br 0</code> and skips right over <code>i32.add</code> and <code>drop</code> straight to <code>end</code>.",
          "<strong>Step 4–6 (Runner):</strong> Pushes base <code>65532</code> + value <code>42</code>, adds <code>offset=1</code> → needs 4 bytes <code>[65533, 65534, 65535, 65536]</code>. Byte <code>65536</code> hits the page wall → <strong>trap! 0 bytes written.</strong>"
        ],
        result: "Verification passes (dead add is behind br 0), then runtime traps cleanly on the out-of-bounds store with zero memory corrupted."
      },
      takeaway: {
        summary: "WebAssembly accepts unreachable instructions with an empty polymorphic stack after br 0, then traps at runtime before any out-of-bounds write touches memory.",
        next: "Next, we inspect how the verifier checks reachable i32 and f32 types on the stack."
      },
      intro: `Browsers and servers close to their users read WebAssembly instructions from strangers once before running them, so they can catch mistakes quickly. Here the program gets 65,536 bytes of its own memory (one 64 KiB page) to keep a bad write from changing anyone else’s data.

Your app gives a plug-in that page, a row of numbered bytes. The plug-in wants to write four bytes. You get to check its instructions before it runs. Its jump, br 0, goes to the end of the innermost block of instructions, numbered 0. That jump skips an add. The add, i32.add, needs two whole numbers from a pile called the stack. That pile is empty. After the jump, the write starts three bytes from the end.`,
      figure: { title: "Four bytes at the page edge", lines: [
        "Empty stack → jump over add → write",
        "Inside: 65533 · 65534 · 65535 | Outside: 65536"
      ] },
      question: "Where does the plug-in first stop, and how many bytes does it change?",
      choices: [
        { text: "While checking the skipped add · 0 bytes", correct: !1, feedback: "Step past br in the checker. The add will be skipped, so the checker accepts the two missing numbers without creating any values. The runner jumps over the add and reaches the write." },
        { text: "While running the write · 3 bytes", correct: !1, feedback: "Look at the last four addresses. The runner checks all four before it writes the first. Byte 65536 is outside, so the three inside stay unchanged." },
        { text: "While running the write · 0 bytes", correct: !0, feedback: "The checker accepts both missing input types after the jump. The runner skips the add, reaches the write, and stops before changing any byte." }
      ],
      program: opening(),
      rule: "The verifier checks the kinds of values each instruction takes. A block groups instructions up to its end. Here br 0 jumps out of that group. drop removes the top value. i32.const puts a 32-bit whole number on top, and i32.store writes one to memory. After br, the rest of that block is unreachable. Its empty stack is polymorphic: a missing input can match any required type. The runner follows the jump. A failed memory check stops execution with a trap.",
      repairPrompt: "Keep all four bytes of 42 inside the page. The write starts at the base address plus its offset, the extra distance in bytes. Alignment is a hint about address spacing. For example, align=4 suggests a multiple of four. The hint leaves the address alone. Which edit fits?",
      repairs: [
        { text: "Set the offset to 0", correct: !0, program: opening(0), feedback: "The write now occupies 65532 through 65535. Open “Step through this edit”, select Run values, and go to the last step. In Linear memory, each number labels an address. Above 65532 you will see 2A, which is 42 in base sixteen." },
        { text: "Keep offset 1 and change alignment to 1", correct: !1, program: opening(1, 1), feedback: "Alignment describes the expected spacing of addresses. It leaves the start at 65533. The fourth byte still falls outside." },
        { text: "Move the base to 65533", correct: !1, program: opening(1, 4, 65533), feedback: "The offset still adds one. Count four from 65534 and you reach 65537." }
      ],
      build: {
        task: "In lab.mjs, write the first check for a one-page memory. Let end name the first byte after the write. Run your file with node lab.mjs.",
        code: `function fits(start, width, size) {
  const end = start + width
  return start >= 0 && end <= size
}
console.log(fits(65533, 4, 65536))`,
        explain: "Expect false. Change 65533 to 65532. The last byte used is 65535, so an end equal to size must pass."
      }
    },
    {
      title: "What does the add take?",
      shortTitle: "Stack types",
      teach: `<p>Unlike assembly languages that name CPU registers, WebAssembly is a <strong>stack machine</strong>: values sit on an ordered tray (top at the right). Every value carries an explicit type tag: <code>i32</code> or <code>i64</code> for whole integers (32 or 64 bits), and <code>f32</code> or <code>f64</code> for floating-point decimals.</p>
<p>Every instruction declares exact input and output types. For example, <code>f32.add</code> pops two <code>f32</code> values and pushes one <code>f32</code>; <code>drop</code> discards the top item; <code>i32.add</code> pops two <code>i32</code> values and pushes one <code>i32</code>.</p>
<p>If a reachable instruction asks for an <code>i32</code> when the stack holds only one item (<strong>stack underflow</strong>) or holds an <code>f64</code> (<strong>type mismatch</strong>), the verifier rejects the entire program before a single line runs.</p>`,
      worked: {
        title: "Worked Example: Watching the Stack Through f32.add, drop, i32.add",
        steps: [
          "<code>f32.const 1.5</code>, <code>f32.const 2.25</code> → stack is <code>[f32, f32]</code>.",
          "<code>f32.add</code> pops two <code>f32</code>s and pushes their sum → stack is <code>[f32]</code>.",
          "<code>drop</code> removes the top value → stack is empty <code>[]</code>.",
          "<code>i32.const 7</code> pushes one <code>i32</code> → <code>[i32]</code>. Next, <code>i32.add</code> tries to pop two <code>i32</code>s: 1st pop gets <code>i32</code>, 2nd pop hits empty stack → <strong>rejected!</strong>"
        ],
        result: "Pushing i32.const 3 gives [i32, i32] so both pops succeed and runtime returns 10."
      },
      takeaway: {
        summary: "Stack typing catches missing operands (underflow) and wrong bit-widths/types (like f64 vs. i32) statically before execution.",
        next: "Next, we trace how jumps (br) count nested blocks and loops outward."
      },
      intro: "Build the input check for an add. Picture a stack as a list you fill and empty at the right. The label on a value is its type. In i32 and i64, i means whole number and the number gives its width in bits. In f32 and f64, f means a floating-point number, which can represent fractions. Each add takes two values of its own type.",
      figure: { title: "Top of stack is on the right", lines: [
        "[1.5 f32, 2.25 f32] → f32.add → [3.75 f32]",
        "drop removes 3.75 → []",
        "push 7 → [7 i32] → i32.add needs two"
      ] },
      question: "The first sum was removed. What happens when i32.add looks for its other input?",
      choices: [
        { text: "It reuses the earlier sum", correct: !1, feedback: "drop removed the sum. Move to the final add and count what remains on the stack." },
        { text: "The checker rejects the missing input", correct: !0, feedback: "The first pop can take 7. The second finds an empty, reachable stack. The runner never starts." },
        { text: "The add uses zero for the missing input", correct: !1, feedback: "There is no value below 7. To add zero here, the program must first put an i32 zero on the stack." }
      ],
      program: sum(),
      rule: "Arity is the number of inputs. An add has arity two. Too few inputs cause stack underflow. Two inputs with the wrong labels cause a type mismatch. Both are errors the verifier can catch before running the code.",
      repairPrompt: "Make the final i32.add return the whole number 10. Choose the value to push after 7.",
      repairs: [
        { text: "Push i64.const 3", correct: !1, program: sum([literal("i64", 3)]), feedback: "The top value is a 64-bit integer. i32.add asks for a 32-bit integer on each pop." },
        { text: "Push f64.const 3", correct: !1, program: sum([literal("f64", 3)]), feedback: "Three can be represented as a floating-point value. Its f64 label still fails the i32 input check." },
        { text: "Push i32.const 3", correct: !0, program: sum([i32(3)]), feedback: "Both pops now find i32. Inspect the last runner step for the i32 result 10." }
      ],
      build: {
        task: "Add a type check to lab.mjs. Call it twice for an add. Which call fails with only one i32?",
        code: `function take(stack, want) {
  if (!stack.length) throw Error("underflow")
  if (stack.pop() !== want) throw Error("type mismatch")
}
const inputs = ["i32"]
take(inputs, "i32")
take(inputs, "i32")`,
        explain: "The second call throws. Start with two i32 labels and both calls pass. Change the top label to i64 to exercise the other error. Remove the throwing calls before the next trial."
      }
    },
    {
      title: "Which label receives the jump?",
      shortTitle: "Branch targets",
      teach: `<p>WebAssembly has no arbitrary <code>goto</code> to random byte offsets—every jump targets a structured surrounding container (<code>block</code>, <code>loop</code>, or <code>if</code>) counted <strong>outward from the inside</strong> starting at depth <code>0</code>. When <code>if</code> pops its condition off the stack, <code>0</code> chooses <code>else</code>; any non-zero value chooses <code>then</code>.</p>
<p>Each container pushes a <strong>control label</strong> onto a label stack. Here is the key difference between <code>block</code> and <code>loop</code>:</p>
<p>Jumping to a <code>block</code> or <code>if</code> exits <strong>forward</strong> past its <code>end</code>, so the jump must carry that block’s promised <strong>result</strong> types. Jumping to a <code>loop</code> jumps <strong>backward</strong> to the loop’s start, so it must carry the loop’s <strong>input parameter</strong> types.</p>`,
      worked: {
        title: "Worked Example: Counting Depths Inside block → loop → if/else",
        steps: [
          "Program: <code>block (→ i32) { loop { i32.const 0; if { i32.const 12; br 2 } else { br 2 } } i32.const 99 }</code>. Inside the <code>else</code> arm, count enclosing labels outward: <code>0 = if</code>, <code>1 = loop</code>, <code>2 = block (results: i32)</code>.",
          "<code>br 1</code> would jump back to the start of <code>loop</code> (takes 0 inputs, loops forever).",
          "<code>br 2</code> jumps past the outer <code>block</code>’s <code>end</code>, which promises <code>[i32]</code>.",
          "With an empty stack at <code>br 2</code>, the verifier rejects! Pushing <code>i32.const 23</code> before <code>br 2</code> satisfies the outer block and skips <code>i32.const 99</code>."
        ],
        result: "Depth 0 = innermost container; blocks/ifs check results on exit, while loops check params on repeat."
      },
      takeaway: {
        summary: "Structured branch depths count outward from 0; forward jumps carry exit results while backward loop jumps carry entry parameters.",
        next: "Next, we explore the exact boundary of unreachable stack checking when a block starts with data already on the stack."
      },
      intro: "Trace a jump inside three nested regions. A block groups instructions, a loop gives them a place to repeat, and an if chooses a path. A zero chooses else. Each region supplies a label, a destination you can count outward from the current instruction. br 0 chooses the closest label.",
      figure: { title: "From inside the else arm", lines: [
        "Depth 0 · if → after its end",
        "Depth 1 · loop → back to its start, carrying no inputs",
        "Depth 2 · block → after its end, carrying one i32 result"
      ] },
      question: "The else arm executes br 2 with an empty stack. What does its destination require?",
      choices: [
        { text: "One i32 for the outer block’s exit", correct: !0, feedback: "Count if, loop, block as depths 0, 1, 2. The outer block promises an i32 at its exit, so the jump must supply one." },
        { text: "No values for the loop’s start", correct: !1, feedback: "The loop is depth 1 from inside else. br 2 counts one more label outward." },
        { text: "The zero used to select else", correct: !1, feedback: "if already took the condition off the stack. The target block describes the value needed now." }
      ],
      program: route(),
      rule: "A branch to a block or if carries its result values to the exit. A branch to a loop carries its input values back to the beginning. This loop takes zero inputs. Its enclosing block returns one i32.",
      repairPrompt: "Make the zero condition leave the outer block with 23. Choose the replacement for the else arm.",
      repairs: [
        { text: "Push i32 23, then br 1", correct: !1, program: route([i32(23), branch(1)]), feedback: "The jump targets the loop start, which takes zero inputs. It discards 23 and repeats. The runner stops at its lab step limit." },
        { text: "Push i32 23, then br 2", correct: !0, program: route([i32(23), branch(2)]), feedback: "The branch carries 23 out of the block. The runner skips the later 99 and finishes with 23." },
        { text: "Push i64 23, then br 2", correct: !1, program: route([literal("i64", 23), branch(2)]), feedback: "The destination is correct. Its exit requires an i32, but the branch supplies an i64." }
      ],
      build: {
        task: "Add a label selector. Store labels from outermost to innermost. Try depths 2 and 1 with the three labels from the sketch.",
        code: `function target(labels, depth) {
  if (!Number.isInteger(depth) || depth < 0 || depth >= labels.length)
    throw Error("unknown label")
  return labels[labels.length - 1 - depth]
}
console.log(target(["block", "loop", "if"], 2))`,
        explain: "Depth 2 returns block. Give each label its input and result lists. When you check a branch, use the loop’s inputs for a loop and the results for an exit."
      }
    },
    {
      title: "How far can an empty stack reach?",
      shortTitle: "Unreachable code",
      teach: `<p>In Chapter 1, an empty stack after <code>br 0</code> let <code>i32.add</code> pass validation. Does that mean <em>anything</em> after <code>br</code>, <code>return</code>, or <code>unreachable</code> is blindly accepted?</p>
<p><strong>No!</strong> Every container records its <strong>entry stack height</strong> (the number of values sitting below it when the container opened). Instructions inside that block can never pop below that saved floor, and any concrete value pushed <em>above</em> the floor still carries its real type!</p>
<p>Only when the stack sits right at the unreachable floor does a missing operand turn polymorphic (matching whatever type is asked). If the dead code pushes a real <code>f32</code> and then runs <code>i32.add</code>, the concrete <code>f32</code> on top still fails the <code>i32</code> check!</p>`,
      worked: {
        title: "Worked Example: Protected i32 (11) Below the Block Floor",
        steps: [
          "Push <code>i32.const 11</code> → stack is <code>[i32]</code> (height = <code>1</code>). Open <code>block</code> (floor saved at height <code>1</code>).",
          "Inside block: push <code>i64.const 9</code>, then execute <code>br 0</code>. Verifier resets the block’s stack back to floor <code>1</code> and marks it <code>unreachable</code>.",
          "Next dead instruction pushes <code>f32.const 1</code> → stack is <code>[i32 | f32]</code> (1 concrete item above the floor!).",
          "Dead <code>i32.add</code> pops top item: it finds concrete <code>f32</code> instead of <code>i32</code> → <strong>verifier rejects!</strong> Replacing <code>f32.const 1</code> with <code>i32.const 1</code> pops <code>i32</code> + polymorphic placeholder and passes."
        ],
        result: "Unreachable polymorphism only invents missing inputs at the block’s floor—it never ignores known concrete types pushed after the jump."
      },
      takeaway: {
        summary: "Block entry heights act as a protective floor: unreachable code cannot pop below it, and any concrete types pushed above it are still strictly type-checked.",
        next: "Next, we inspect how WebAssembly enforces 64 KiB linear-memory walls without 32-bit wraparound exploits."
      },
      intro: "Find the limit of the skipped-add rule. The stack holds 11 when a block begins. Inside, the program pushes 9 and jumps to the exit. The verifier keeps reading the skipped instructions. One of them puts a floating-point 1 on the stack before an integer add.",
      figure: { title: "The block’s entry height is one", lines: [
        "On entry: [11 i32] | block starts here",
        "Before jump: [11 i32] | [9 i64]",
        "After jump in the checker: [11 i32] | []",
        "Next push in skipped code: [11 i32] | [1 f32]"
      ] },
      question: "Can the skipped i32.add accept the f32 that the verifier has just seen?",
      choices: [
        { text: "Yes, every instruction after a jump passes", correct: !1, feedback: "The checker has a concrete top type. Pop f32 and compare its label with the requested i32." },
        { text: "Yes, it can reach below the line and use 11", correct: !1, feedback: "The line is the height on entry. Pops in this block cannot cross it. The first pop sees the f32 above it." },
        { text: "No, the known f32 conflicts with i32", correct: !0, feedback: "Only a missing input at the entry height can match any type. A real f32 above that height must match the requested type." }
      ],
      program: deadTail(),
      rule: "br and return transfer control. The instruction named unreachable traps if executed. All three reset the verifier’s stack to the current region’s entry height and mark the remaining path unreachable. A later push still supplies a concrete type. At end, the enclosing region’s rules resume.",
      repairPrompt: "Keep the value 11 for the function to return. Make the skipped add pass its type check.",
      repairs: [
        { text: "Push i32 1 in the skipped code", correct: !0, program: deadTail("i32"), feedback: "The add takes the concrete i32, then a missing i32 at the line. The runner skips both. Return sends the preserved 11 back to the caller." },
        { text: "Replace br with unreachable", correct: !1, program: deadTail("f32", "unreachable"), feedback: "unreachable also resets the height. The next push still supplies f32 and the verifier still rejects the add." },
        { text: "Push i64 1 in the skipped code", correct: !1, program: deadTail("i64"), feedback: "A whole number of a different width is still a known type. The add requests i32." }
      ],
      build: {
        task: "Add the reset rule. Give it a stack containing the protected i32 and a temporary i64. Inspect both the shortened stack and the frame, the record for this block.",
        code: `function markDead(stack, frame) {
  stack.length = frame.height
  frame.unreachable = true
}
const types = ["i32", "i64"]
const frame = { height: 1, unreachable: false }
markDead(types, frame)
console.log(types, frame)`,
        explain: "The i32 survives. When adapting take, return the requested type without popping only when the stack is exactly at the height and the frame is unreachable. Check every concrete value above the height."
      }
    },
    {
      title: "Will the address wrap?",
      shortTitle: "Page bounds",
      teach: `<p>In C or C++, a bad pointer can read secrets or corrupt neighboring code. WebAssembly prevents this with <strong>linear memory</strong>: a single isolated byte array starting at index <code>0</code>. One standard memory page is <code>65,536</code> bytes (<code>64 KiB</code>), covering addresses <code>0</code> through <code>65535</code>.</p>
<p>A store instruction like <code>i32.store offset=1</code> takes a 32-bit base address from the stack and writes <code>4</code> bytes starting at <code>base + offset</code>. What if a malicious plugin passes <code>base = -1</code>?</p>
<p>WebAssembly treats <code>base</code> as an <strong>unsigned 32-bit integer</strong> (<code>-1 >>> 0 = 4,294,967,295</code>), then widens the arithmetic to 64-bit precision <em>before</em> adding <code>offset</code> and width. That stops <code>4,294,967,295 + 1</code> from wrapping around 32 bits back to byte <code>0</code>!</p>`,
      worked: {
        title: "Worked Example: Widened Addition vs. 32-Bit Wraparound",
        steps: [
          "Plugin pushes base <code>-1</code> and runs <code>i32.store offset=1</code> (4 bytes wide).",
          "Convert base to unsigned 32-bit: <code>(-1) >>> 0 = 4,294,967,295</code>.",
          "Add offset in widened arithmetic (NO 32-bit wrap!): <code>start = 4,294,967,295 + 1 = 4,294,967,296</code>, <code>end = 4,294,967,300</code>.",
          "Compare <code>end <= 65536</code> → false! Traps immediately with <code>0</code> bytes modified."
        ],
        result: "Widening before adding offset guarantees huge addresses never wrap around into valid page 0."
      },
      takeaway: {
        summary: "Linear-memory bounds checks widen unsigned base + offset + width before comparing against page size, defeating integer-wrap escapes.",
        next: "Next, we verify indirect function calls through a plugin’s host call table."
      },
      intro: "Build the guard for a write near the edge of an address. Linear memory is one row of numbered bytes. A page contains 65,536 bytes, also called 64 KiB. For an address, the runner reads the 32 bits of −1 as the unsigned number 4,294,967,295. This write adds one byte of offset and needs four bytes.",
      figure: { title: "Count on the full number line", lines: [
        "Page 0 covers 0 through 65535",
        "Base 4294967295 + offset 1 = start 4294967296",
        "Start + width 4 = end 4294967300, first byte beyond the write"
      ] },
      question: "Does adding the offset send this write back to byte zero?",
      choices: [
        { text: "Yes, the address wraps to zero", correct: !1, feedback: "The runner widens the arithmetic before adding the offset. Inspect the attempted start and end at the trap." },
        { text: "No, the requested range lies beyond the page", correct: !0, feedback: "The start is 4294967296. Comparing the full end with 65536 rejects the write before it touches memory." },
        { text: "Yes, when the alignment is four", correct: !1, feedback: "Alignment gives a spacing hint. It changes neither the address nor the width of the write." }
      ],
      program: memory(),
      rule: "Convert the base to unsigned once. Add offset and width without narrowing the sum to 32 bits. Trap when end exceeds the memory’s byte length. A valid alignment hint can be larger than the actual address alignment: an ordinary unaligned store still works when every byte fits.",
      repairPrompt: "Place the four bytes at 65531 through 65534. Keep the ordinary four-byte store.",
      repairs: [
        { text: "Base −1, offset 0, alignment 1", correct: !1, program: memory(-1, 0, 1), feedback: "Removing the offset leaves an unsigned start of 4294967295. Four bytes there still exceed one page." },
        { text: "Base 65531, offset 2, alignment 1", correct: !1, program: memory(65531, 2, 1), feedback: "65531 plus 2 starts at 65533. Its fourth byte falls outside." },
        { text: "Base 65529, offset 2, alignment 4", correct: !0, program: memory(65529, 2, 4), feedback: "65529 plus 2 starts at 65531. It is unaligned, and all four bytes still fit. Find 42 at 65531." }
      ],
      build: {
        task: "Extend fits with the unsigned base and the offset. JavaScript’s >>> 0 reads a number as an unsigned 32-bit integer.",
        code: `function fits32(base, offset, width, size) {
  const start = (base >>> 0) + offset
  return fits(start, width, size)
}
console.log(fits32(-1, 1, 4, 65536))`,
        explain: "Expect false. If you apply >>> 0 after adding the offset, the large start becomes zero. Keep the sum wide enough to compare its full value."
      }
    },
    {
      title: "Which host function can run?",
      shortTitle: "Indirect calls",
      teach: `<p>To do useful work (like printing text or sending a network reply), a sandboxed plugin calls functions supplied by the host app—called <strong>host imports</strong>. When calling through a dynamic index (like a function pointer in C or virtual method in C++/Rust), WebAssembly uses <code>call_indirect</code>.</p>
<p><code>call_indirect</code> looks up a numbered slot inside a fixed <strong>function table</strong> and checks two things in order: first, the verifier checks statically that the stack has the argument types and an <code>i32</code> slot index; second, at runtime the runner checks that the slot exists and that the target function’s actual <strong>signature</strong> (inputs → outputs) matches the requested signature.</p>
<p>Even if the stack passes verification, calling slot <code>0</code> when slot <code>0</code> expects <code>i64</code> while the caller requested <code>i32</code> traps cleanly before entering the host function.</p>`,
      worked: {
        title: "Worked Example: Reading Slot 0 From Memory and Calling Table[0]",
        steps: [
          "Load 4 zero bytes from address <code>65532</code> → pushes argument <code>0 (i32)</code>, then push slot <code>0 (i32)</code>.",
          "<strong>Verifier:</strong> Sees <code>[i32 arg, i32 slot]</code> matching requested <code>(i32) → (i32)</code> → passes!",
          "<strong>Runner:</strong> Looks up table slot <code>0</code>, which holds <code>echo64 (i64 → i64)</code>.",
          "Actual signature <code>i64 → i64</code> ≠ requested <code>i32 → i32</code> → <strong>traps before calling!</strong> Switching to slot <code>1</code> (<code>echo32</code>) succeeds."
        ],
        result: "Indirect calls enforce both static argument types and exact runtime signature matching on the target table slot."
      },
      takeaway: {
        summary: "call_indirect pairs static stack checking with runtime table bounds and signature checks so plugins can never jump into functions with mismatched arguments.",
        next: "Next, we compare two classic ways to implement the bytecode verifier itself: one-pass streaming vs. two-pass graphs."
      },
      intro: "Your plug-in may call one of two functions supplied by the app. Such a function is a host import. The sandbox limits the plug-in to the listed functions. A table stores them in numbered slots. call_indirect takes a slot number from the stack and requests a signature, the input and result types it expects. Both functions here return their input.",
      figure: { title: "A call through a numbered slot", lines: [
        "Read four bytes at 65532 → i32 value 0",
        "Slot 0 · echo64 · i64 in, i64 out",
        "Slot 1 · echo32 · i32 in, i32 out",
        "Request · slot 0 · i32 in, i32 out"
      ] },
      question: "The read fits. Does the checker or the runner stop this call?",
      choices: [
        { text: "The checker rejects the slot number’s type", correct: !1, feedback: "The slot number is i32, exactly the required type. The checker also sees an i32 argument for the requested signature." },
        { text: "The runner calls echo64 with a wider zero", correct: !1, feedback: "A table call checks the selected function’s signature before calling it. It cannot change an i32 argument into i64." },
        { text: "The runner stops before entering echo64", correct: !0, feedback: "The selected slot exists, but echo64 takes and returns i64. Its signature differs from the requested i32 input and result." }
      ],
      program: indirect(),
      rule: "First check the stack against the requested signature. At runtime, look up the slot, check that it exists and holds a function, then compare the function’s signature. Only a match permits the call. The earlier memory read has its own bounds check.",
      repairPrompt: "Read the last four bytes of the page and complete one host call with the resulting i32.",
      repairs: [
        { text: "Use slot 1 and read at 65532", correct: !0, program: indirect(1), feedback: "The read fits exactly. Slot 1 names echo32, which accepts the i32 and returns it." },
        { text: "Use slot 2 and read at 65532", correct: !1, program: indirect(2), feedback: "Only slots 0 and 1 exist. Lookup at slot 2 stops before a function is entered." },
        { text: "Use slot 1 and read at 65533", correct: !1, program: indirect(1, 65533), feedback: "The function would match. The read crosses the page edge first, so the runner never reaches the call." }
      ],
      build: {
        task: "Build the lookup for this table. Each entry here stands for one signature. Try slot 0 and then slot 1.",
        code: `function requireSlot(table, slot, signature) {
  const actual = table[slot >>> 0]
  if (actual == null) throw Error("missing function")
  if (actual !== signature) throw Error("wrong signature")
  return actual
}
console.log(requireSlot(["i64→i64", "i32→i32"], 1, "i32→i32"))`,
        explain: "Slot 1 passes. In the supplied engine, a signature is a pair of type lists. Match both lists in order before the host call count goes up."
      }
    },
    {
      title: "Two paths, one result",
      shortTitle: "Two verifier designs",
      teach: `<p>Why is WebAssembly verification fast enough to run on every browser page load? Because WebAssembly’s structured control flow (<code>block</code>, <code>loop</code>, <code>if/else/end</code>) lets a browser verify an entire module in a <strong>single linear pass</strong>—reading each byte once and throwing it away!</p>
<p>Traditional compilers (and Java’s JVM verifier) often use a <strong>two-pass control-flow graph (CFG)</strong>: Pass 1 maps every branch arrow between basic blocks; Pass 2 propagates type stacks along every arrow and checks that paths meeting at a <strong>join point</strong> agree on the exact same types.</p>
<p>Crucially, both designs check <strong>every</strong> possible path—even an <code>else</code> arm that a constant condition <code>1</code> would skip at runtime!</p>`,
      worked: {
        title: "Worked Example: Condition = 1, Then = i32, Else = f64",
        steps: [
          "Condition <code>i32.const 1</code> enters <code>if (results: i32)</code>.",
          "<strong>Then arm:</strong> pushes <code>7 (i32)</code> → matches promised <code>[i32]</code>.",
          "<strong>Else arm:</strong> pushes <code>8 (f64)</code> → verifier checks <code>[f64]</code> against promised <code>[i32]</code> → <strong>rejected!</strong>",
          "Even though runtime condition <code>1</code> would never enter <code>else</code>, static verification checks all paths before running."
        ],
        result: "Both single-pass and two-pass CFG verifiers reject the mismatched else arm before execution begins."
      },
      takeaway: {
        summary: "WebAssembly’s structured labels enable fast single-pass verification that catches type mismatches on every reachable path—including untaken if/else arms.",
        next: "Finally, put everything together to audit and patch a brand-new plugin before sign-off!"
      },
      intro: "Check both paths through an if. The test value is 1, so a run would choose the first path. The if promises one i32 where the paths meet. A control-flow graph, or CFG, is a drawing of where execution can go. Each arrow carries the types a path leaves on the stack.",
      figure: { title: "Two arrows into the same join", lines: [
        "Condition 1 → then: push 7 i32 → join",
        "Condition 0 → else: push 8 f64 → join",
        "Join requires [i32] → push 1 → i32.add"
      ] },
      question: "A run would take the then path. Can this program pass the verifier?",
      choices: [
        { text: "Yes, the then path carries an i32", correct: !1, feedback: "The checker reads both arms. The else path carries f64 to an exit that promises i32." },
        { text: "No, the else path breaks the result promise", correct: !0, feedback: "At end, the else arm must leave one i32. Its f64 fails even though the constant condition selects the other arm." },
        { text: "No, two incoming arrows leave two values", correct: !1, feedback: "Only one arm runs on a given path. The checker compares each arm’s result shape with the same promise." }
      ],
      program: join(),
      rule: "A single-pass validator reads each instruction once. It checks the first arm at else and the second at end, using the saved label. A two-pass CFG design first builds the arrows. It then carries type lists along them and checks that incoming lists agree at each join. Both designs find the bad else path in this example.",
      repairPrompt: "Make both arms keep their numeric values and satisfy the join. The final add must produce an i32.",
      repairs: [
        { text: "Set the condition to 0", correct: !1, program: join("f64", "i32", 0), feedback: "Changing the chosen arrow leaves the else path’s type unchanged. Both paths still face the same check." },
        { text: "Make the if promise f64", correct: !1, program: join("f64", "f64"), feedback: "Now the first arm fails at else: 7 has type i32. The instruction after the join also needs an integer." },
        { text: "Push the else arm’s 8 as i32", correct: !0, program: join("i32"), feedback: "Both arrows now carry a single i32. At runtime the condition chooses 7, then the add returns 8." }
      ],
      build: {
        task: "Model the second pass for this join. Run the check with both incoming lists. Change the else list to make it pass.",
        code: `function agrees(incoming, expected) {
  return incoming.every(path =>
    path.length === expected.length &&
    path.every((type, i) => type === expected[i]))
}
console.log(agrees([["i32"], ["f64"]], ["i32"]))`,
        explain: "The comparison returns false. In a streaming checker, use the same comparison on each arm as it closes. The surrounding label already holds the expected list, so this check can run without storing the arrows."
      }
    },
    {
      title: "Sign off on a new plug-in",
      shortTitle: "Transfer exam",
      teach: `<p>In a real plugin audit, a broken module often has <strong>more than one bug</strong>—and the first runtime trap hides the second defect right behind it!</p>
<p>To sign off safely, trace two gates independently: first check the <strong>indirect call</strong> (does the table slot hold a function matching the requested <code>(i32) → (i32)</code> signature?); second check the <strong>linear-memory store</strong> (does <code>base + offset</code> plus 4 bytes fit strictly inside <code>0..65535</code>?).</p>
<p>Remember how <code>i32.store</code> uses stack items: it expects <code>[address, value]</code> underneath, so leaving <code>65530</code> on the stack while <code>call_indirect</code> transforms <code>42</code> through <code>echo32</code> sets up the exact inputs needed by the final store.</p>`,
      worked: {
        title: "Worked Example: Tracing Both Defects in the Plugin Under Review",
        steps: [
          "Stack before call: <code>[65530 (addr), 42 (arg), 1 (slot)]</code>. Table: <code>0 → echo32</code>, <code>1 → echo64</code>.",
          "<strong>Defect 1 (Call):</strong> Slot <code>1</code> points to <code>echo64</code>, which rejects requested <code>(i32) → (i32)</code> → traps with <code>0</code> calls and <code>0</code> writes!",
          "<strong>Partial fix (Slot 0, keep offset 3):</strong> <code>echo32</code> returns <code>42</code> (<code>1</code> call), then <code>65530 + 3 = 65533</code> tries writing <code>65533..65536</code> → traps on byte <code>65536</code> (<code>0</code> writes)!",
          "<strong>Complete fix (Slot 0, offset 2):</strong> <code>echo32</code> runs (<code>1</code> call) and store writes <code>42</code> into <code>65532..65535</code> (<code>1</code> write, status <code>done</code>)."
        ],
        result: "Fixing both the table slot (0) and store offset (2) achieves 1 call, 1 write, and clean completion."
      },
      takeaway: {
        summary: "Auditing sandboxed Wasm code requires verifying static stack shapes, indirect call signatures, and widened memory bounds end to end.",
        next: "Experiment with your own decoded instruction streams in the Edit Bytecode console below!"
      },
      intro: "A new plug-in must get 42 back from a host function and save it in the last four bytes of a page. Audit the instructions before approving the change. Predict the first failure. Then choose a patch that completes exactly one call and puts 42 at the promised address.",
      figure: { title: "The change under review", lines: [
        "Stack before call: [65530 address, 42 argument, 1 slot]",
        "Table: 0 → echo32, 1 → echo64",
        "Requested signature: i32 in, i32 out",
        "Store: base 65530, offset 3, width 4, page size 65536"
      ] },
      question: "Which check stops the original program first?",
      choices: [
        { text: "Runtime signature check, before any call or write", correct: !0, feedback: "The stack satisfies the requested signature. Slot 1 supplies echo64, so the runner stops at the call. Inspect whether the later write would fit before choosing a patch." },
        { text: "Static type check, because the address is below the argument", correct: !1, feedback: "call_indirect takes the slot and argument from the top. The address can stay underneath for the store." },
        { text: "Runtime bounds check, after one host call", correct: !1, feedback: "The store would cross the page edge, but execution reaches the table lookup first. Find which function occupies slot 1." }
      ],
      program: transfer2(),
      rule: "An earlier stop can hide a second defect. Trace the call count and the memory range separately. The accepted patch has to deliver the result to the caller’s promised address.",
      repairPrompt: "Choose a patch. Verify the call, the exact byte range, and the value left in the last four bytes.",
      repairs: [
        { text: "Select slot 0 and keep offset 3", correct: !1, program: transfer2(0, 3), feedback: "echo32 returns 42. The store then requests bytes 65533 through 65536. One call completed and zero writes completed." },
        { text: "Select slot 0 and set offset 2", correct: !0, program: transfer2(0, 2), feedback: "echo32 runs once. The store writes 65532 through 65535. Read 2a 00 00 00 from low to high address, the four-byte encoding of 42." },
        { text: "Keep slot 1 and set offset 2", correct: !1, program: transfer2(1, 2), feedback: "The proposed range fits. Execution still stops at the incompatible echo64 function, before the corrected store can run." }
      ],
      build: {
        task: "Test your sign-off against the supplied engine. Save this as audit.mjs next to lessons.js and wasm-verifier.js. Run node audit.mjs.",
        code: `import { analyze } from "./wasm-verifier.js"
import { lessons } from "./lessons.js"
const exam = lessons[7]
for (const patch of exam.repairs) {
  const { validation, runtime } = analyze(patch.program)
  console.log(validation.ok, runtime.status, runtime.calls, runtime.writes)
}`,
        explain: 'Find the only row with a completed run, one call and one write. Inside the loop, when runtime.status equals "done", make a copy with const changed = structuredClone(patch.program). Increase changed.code[0].value by one. Pass changed to analyze. Predict which count changes and whether the run finishes, then run your test again.'
      }
    }
  ];

  // view.js
  var escapeHTML = (value) => String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]), e = escapeHTML, pad = (n) => String(n).padStart(2, "0");
  function instruction(ins) {
    let fields = [ins.op];
    return "value" in ins && fields.push(ins.value), "depth" in ins && fields.push(ins.depth), ins.params?.length && fields.push("(" + ins.params.join(" ") + ")"), ins.results?.length && fields.push("→ " + ins.results.join(" ")), ins.offset !== void 0 && fields.push("offset=" + ins.offset), ins.align !== void 0 && fields.push("align=" + ins.align), fields.join(" ");
  }
  function listing(program, pc) {
    return '<ol class="listing" aria-label="Decoded instructions">' + program.code.map((ins, i) => "<li" + (pc === i ? ' class="current" aria-current="step"' : "") + "><span>" + pad(i) + "</span><code>" + e(instruction(ins)) + "</code></li>").join("") + "</ol>";
  }
  function memory2(f) {
    let a = f.access;
    return '<div class="mem-head"><h4>Linear memory</h4><small>Tail of page 0</small></div><div class="memory" aria-label="Last eight addresses, followed by the guard region">' + (f.bytes ?? Array(8).fill(null)).map((v, i) => {
      let address = 65528 + i;
      return '<div class="byte' + (a && a.start <= address && address < a.end ? " touched" : "") + '"><b>' + (v == null ? "–" : v.toString(16).toUpperCase().padStart(2, "0")) + "</b><small>" + address + "</small></div>";
    }).join("") + '<div class="guard"><b>×</b><small>65536+</small></div></div><p class="memory-note">' + (a ? "Base " + a.address + " + offset " + a.offset + " = " + a.start + ". Four bytes need [" + a.start + ", " + a.end + "). " + (a.ok ? "The whole range fits." : "The end exceeds " + a.byteLength + ". No bytes move.") : f.bytes ? "Each pair is one byte in base sixteen. The striped guard region marks addresses outside the page." : "Type checking does not read or write bytes.") + "</p>";
  }
  function state(f, program) {
    let stack = f.stack.map((x) => '<span class="chip">' + e(x.type) + (x.value === void 0 ? "" : " <b>" + e(x.value) + "</b>") + "</span>").join(""), labels = f.labels.map((x) => '<span class="chip label-chip">' + e(x.kind) + " <small>h=" + x.height + "</small>" + (x.unreachable ? " · unreachable" : "") + "</span>").join("");
    return '<div class="machine"><section><h4>Bytecode <small>instruction address</small></h4>' + listing(program, f.pc) + '</section><section class="instrument"><h4>Operand stack <small>' + (f.beforeRejection ? "before rejection · " : "") + 'top at right</small></h4><div class="chips">' + (stack || '<span class="empty">[ ] Empty</span>') + '</div><h4>Control label stack <small>innermost at right</small></h4><div class="chips">' + (labels || '<span class="empty">[ ] Exited</span>') + '</div><p class="memory-note">Each label keeps its entry height (h = stack height when the block opened).</p>' + memory2(f) + "</section></div>";
  }
  function stage(id, program, trace, running, ending) {
    let frames = [{
      pc: -1,
      op: "Ready",
      stack: [],
      labels: [{ kind: "function", height: 0 }],
      bytes: running ? Array(8).fill(0) : void 0,
      note: running ? "Start with an empty stack and one page of zero bytes." : "Start with an empty stack. Read the instructions in order."
    }, ...trace];
    return '<fieldset class="stage"><legend>Instruction step</legend>' + frames.map((f, i) => {
      let key = id + "-s" + i, button = (idx, txt) => '<label class="move" for="' + id + "-s" + idx + '">' + txt + "</label>";
      return '<input class="visually-hidden step-radio" type="radio" name="' + id + '-step" id="' + key + '"' + (i === 0 ? " checked" : "") + '><label class="step-chip" for="' + key + '"><span class="visually-hidden">Step </span>' + i + '</label><section class="snapshot"><div class="readout"><span class="point"></span><strong>' + e(f.op) + "</strong><small>" + i + " / " + (frames.length - 1) + '</small></div><p class="step-note">' + e(f.note) + "</p>" + state(f, program) + '<div class="moves">' + (i > 0 ? button(i - 1, "← Back") : "<span></span>") + (i < frames.length - 1 ? button(i + 1, "Step forward →") : "<strong>" + e(ending) + "</strong>") + "</div></section>";
    }).join("") + "</fieldset>";
  }
  function bench(id, program, result) {
    let { validation: v, runtime: r } = result, tab = (key, caption, content, checked) => '<input type="radio" class="visually-hidden mode" id="' + id + "-" + key + '" name="' + id + '-mode"' + (checked ? " checked" : "") + '><label class="mode-label" for="' + id + "-" + key + '">' + caption + '</label><div class="mode-body">' + content + "</div>";
    return '<div class="bench">' + tab("validate", "Check types", stage(id + "-v", program, v.trace, !1, v.ok ? "Types accepted" : "Types rejected"), !0) + tab("run", "Run values", r.status === "invalid" ? '<p class="invalid">Execution is blocked. ' + e(v.error) + "</p>" : stage(id + "-r", program, r.trace, !0, r.truncated ? "End of displayed steps" : { done: "Run finished", trap: "Run trapped", limit: "Lab step limit" }[r.status]), !1) + "</div>";
  }

  // <stdin>
  var lessonNumber = Number(document.body.dataset.lesson), lesson = lessons[lessonNumber - 1], stageHost = document.createElement("div"), stageSlot = () => document.querySelector("#lesson-1-view:not([hidden]) [data-wasm-stage], #start-here-view:not([hidden]) [data-wasm-stage], main > [data-wasm-stage]");
  stageSlot()?.append(stageHost);
  mountWasmVerifier3dStage(stageHost);
  var editor = document.querySelector("#editor"), field = editor.querySelector("textarea");
  field.value = JSON.stringify(lesson.program, null, 2);
  editor.hidden = !1;
  editor.querySelector("button").addEventListener("click", () => {
    let output = editor.querySelector(".experiment-output"), status = editor.querySelector('[role="status"]');
    try {
      let program = JSON.parse(field.value);
      if (!Array.isArray(program?.code) || program.code.length > 64 || program.code.some((ins) => !ins || typeof ins.op != "string" || ["params", "results"].some((k) => ins[k] !== void 0 && !Array.isArray(ins[k]))))
        throw new Error("Use up to 64 instruction objects, each with an op name and arrays for any params or results.");
      let result = analyze(program), frames = result.runtime.trace;
      frames.length > 64 && (result.runtime = { ...result.runtime, trace: frames.slice(0, 64), truncated: !0 }), output.innerHTML = bench("custom", program, result), status.textContent = (result.validation.ok ? "Types accepted. " : "Types rejected. ") + { done: "Run finished.", trap: "Run trapped.", limit: "Run reached its step limit.", invalid: "Execution blocked." }[result.runtime.status] + (frames.length > 64 ? " Showing the first 64 executed instructions." : "");
    } catch (error) {
      output.replaceChildren(), status.textContent = error.message;
    }
  });
  if (lessonNumber === 1) {
    let startView = document.querySelector("#start-here-view"), lessonView = document.querySelector("#lesson-1-view"), crumbLabel = document.querySelector("#crumb-label"), syncView = (shouldScroll = !1) => {
      let h = location.hash, showLesson = h === "#lesson-1" || h === "#build" || h === "#editor";
      startView && lessonView && (startView.hidden = showLesson, lessonView.hidden = !showLesson), stageSlot()?.append(stageHost), crumbLabel && (crumbLabel.textContent = showLesson ? "Lesson 01" : "Start Here"), document.querySelectorAll('[data-nav="start-here"]').forEach((a) => {
        showLesson ? a.removeAttribute("aria-current") : a.setAttribute("aria-current", "page");
      }), document.querySelectorAll('[data-nav="lesson-1"]').forEach((a) => {
        showLesson ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current");
      }), document.querySelectorAll('.rail-progress a[aria-label="Lesson 1"]').forEach((a) => {
        a.classList.toggle("active", showLesson);
      }), shouldScroll && window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", () => syncView(!0)), syncView(!1);
    let stackBtns = document.querySelector("#sh-stack-btns"), stackTray = document.querySelector("#sh-stack-tray"), stackNote = document.querySelector("#sh-stack-note");
    stackBtns && stackTray && stackNote && stackBtns.addEventListener("click", (e2) => {
      let btn = e2.target.closest("[data-sh-step]");
      if (!btn) return;
      let idx = Number(btn.dataset.shStep), st = startHere.stackSteps[idx];
      if (st) {
        if (stackBtns.querySelectorAll("[data-sh-step]").forEach((b) => {
          b.setAttribute("aria-pressed", String(Number(b.dataset.shStep) === idx));
        }), st.stack.length)
          stackTray.replaceChildren(...st.stack.map((item) => {
            let span = document.createElement("span");
            return span.className = "stack-item", span.textContent = item, span;
          }));
        else {
          let empty = document.createElement("span");
          empty.className = "empty", empty.textContent = "[ ] Empty Tray", stackTray.replaceChildren(empty);
        }
        stackNote.className = "primer-note" + (st.ok ? "" : " bad"), stackNote.textContent = st.note;
      }
    });
    let memBtns = document.querySelector("#sh-mem-btns"), memNote = document.querySelector("#sh-mem-note");
    memBtns && memNote && memBtns.addEventListener("click", (e2) => {
      let btn = e2.target.closest("[data-sh-mem]");
      if (!btn) return;
      let mode = btn.dataset.shMem;
      memBtns.querySelectorAll("[data-sh-mem]").forEach((b) => {
        b.setAttribute("aria-pressed", String(b.dataset.shMem === mode));
      }), mode === "fit" ? (memNote.className = "primer-note", memNote.innerHTML = "<strong>ALLOWED:</strong> Bytes 65532, 65533, 65534, and 65535 all sit inside page 0 (&lt; 65536). Value 42 (0x2A) is written cleanly.") : (memNote.className = "primer-note bad", memNote.innerHTML = "<strong>TRAPPED (0 BYTES WRITTEN):</strong> The 4th byte lands on 65536 (past the 64 KiB wall!). WebAssembly rejects the whole write before touching bytes 65533–65535.");
    });
  }
})();
