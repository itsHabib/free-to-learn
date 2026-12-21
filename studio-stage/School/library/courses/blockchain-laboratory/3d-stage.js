(() => {
  // ../stage-view.js
  var PAPER = "#FAF8F4", corners = [
    [-1, -1, -1],
    [1, -1, -1],
    [1, 1, -1],
    [-1, 1, -1],
    [-1, -1, 1],
    [1, -1, 1],
    [1, 1, 1],
    [-1, 1, 1]
  ], surfaces = [
    { indices: [4, 5, 6, 7], normal: [0, 0, 1], light: 0.93 },
    { indices: [0, 1, 2, 3], normal: [0, 0, -1], light: 0.82 },
    { indices: [1, 2, 6, 5], normal: [1, 0, 0], light: 0.78 },
    { indices: [0, 3, 7, 4], normal: [-1, 0, 0], light: 0.8 },
    { indices: [3, 2, 6, 7], normal: [0, 1, 0], light: 1 }
  ], pitch = 0.31, initialYaw = 0.32, clamp = (n, low, high) => Math.max(low, Math.min(n, high));
  function tint(hex2, light = 1) {
    return [1, 3, 5].map((i) => parseInt(hex2.slice(i, i + 2), 16) / 255 * light);
  }
  function projectScene(scene2, yaw, width, height) {
    let sin = Math.sin(yaw), cos = Math.cos(yaw);
    function project([x, y, z]) {
      let front = x * sin + z * cos;
      return [
        x * cos - z * sin,
        front * Math.sin(pitch) - y * Math.cos(pitch),
        front * Math.cos(pitch) + y * Math.sin(pitch)
      ];
    }
    let polygons = [], points = [];
    for (let { at, size, color } of scene2.boxes) {
      let vertices = corners.map((c) => project(c.map((v, i) => at[i] + v * size[i] / 2)));
      points.push(...vertices);
      for (let face of surfaces)
        project(face.normal)[2] <= 0 || polygons.push({ points: face.indices.map((i) => vertices[i]), rgb: tint(color, face.light) });
    }
    let links = (scene2.links || []).map(({ from, to, color }) => {
      let a = project(from), b = project(to);
      return points.push(a, b), { a, b, rgb: tint(color) };
    }), labels = (scene2.labels || []).map(({ at, text }) => {
      let p = project(at);
      return points.push(p), { p, text };
    }), bounds = [0, 1, 2].map((i) => {
      let values = points.map((p) => p[i]);
      return [Math.min(...values), Math.max(...values)];
    }), [bx, by, bz] = bounds, scale = Math.min(
      (width - 42) / Math.max(0.01, bx[1] - bx[0]),
      (height - 60) / Math.max(0.01, by[1] - by[0])
    );
    function pixel([x, y, depth]) {
      return [
        width / 2 + (x - (bx[0] + bx[1]) / 2) * scale,
        height / 2 + (y - (by[0] + by[1]) / 2) * scale,
        0.9 - 1.8 * (depth - bz[0]) / Math.max(0.01, bz[1] - bz[0])
      ];
    }
    for (let polygon of polygons) polygon.points = polygon.points.map(pixel);
    for (let { a, b, rgb } of links) {
      let start = pixel(a), end = pixel(b), dx = end[0] - start[0], dy = end[1] - start[1], length = Math.hypot(dx, dy);
      if (length < 0.1) continue;
      let ox = -dy / length * 1.35, oy = dx / length * 1.35, edge = ([x, y, z], side) => [x + side * ox, y + side * oy, z];
      polygons.push({ points: [edge(start, 1), edge(end, 1), edge(end, -1), edge(start, -1)], rgb, link: !0 });
    }
    return { polygons, labels: labels.map(({ p, text }) => ({ p: pixel(p), text })) };
  }
  function makeGPU(gl) {
    function shader(type, source) {
      let result = gl.createShader(type);
      if (gl.shaderSource(result, source), gl.compileShader(result), !gl.getShaderParameter(result, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(result));
      return result;
    }
    let program = gl.createProgram(), vert = shader(gl.VERTEX_SHADER, `
    attribute vec3 position, color;
    varying lowp vec3 ink;
    void main() { gl_Position = vec4(position, 1.0); ink = color; }`), frag = shader(gl.FRAGMENT_SHADER, `
    varying lowp vec3 ink;
    void main() { gl_FragColor = vec4(ink, 1.0); }`);
    if (gl.attachShader(program, vert), gl.attachShader(program, frag), gl.linkProgram(program), gl.deleteShader(vert), gl.deleteShader(frag), !gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program), gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    for (let [name, offset] of [["position", 0], ["color", 12]]) {
      let slot = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(slot), gl.vertexAttribPointer(slot, 3, gl.FLOAT, !1, 24, offset);
    }
    return gl.enable(gl.DEPTH_TEST), gl.clearColor(...tint(PAPER), 1), (polygons, width, height) => {
      let vertices = new Float32Array(polygons.length * 36), offset = 0;
      for (let { points, rgb } of polygons)
        for (let i of [0, 1, 2, 0, 2, 3]) {
          let [x, y, z] = points[i];
          vertices.set([2 * x / width - 1, 1 - 2 * y / height, z, ...rgb], offset), offset += 6;
        }
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight), gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT), gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.DYNAMIC_DRAW), gl.drawArrays(gl.TRIANGLES, 0, vertices.length / 6);
    };
  }
  function paintFlat(ctx, polygons, width, height) {
    ctx.fillStyle = PAPER, ctx.fillRect(0, 0, width, height);
    let depth = (poly) => poly.points.reduce((sum, p) => sum + p[2], 0) / poly.points.length;
    polygons.sort((a, b) => +!!b.link - +!!a.link || depth(b) - depth(a));
    for (let { points, rgb } of polygons) {
      ctx.fillStyle = "rgb(" + rgb.map((v) => Math.round(255 * v)).join(",") + ")", ctx.beginPath(), ctx.moveTo(points[0][0], points[0][1]);
      for (let [x, y] of points.slice(1)) ctx.lineTo(x, y);
      ctx.closePath(), ctx.fill();
    }
  }
  function paintLabels(ctx, labels, width, height) {
    ctx.font = "600 13px system-ui, sans-serif", ctx.textAlign = "center", ctx.textBaseline = "middle";
    let placed = [];
    for (let { p: [x, y], text } of labels) {
      let w = Math.ceil(ctx.measureText(text).width) + 14, h = 23, left = clamp(x - w / 2, 15, width - w - 15), topAt = (dy) => clamp(y - h / 2 + dy, 14, height - h - 14), tops = [0, -28, 28, -56, 56, -84, 84].map(topAt), top = tops.find((t) => placed.every((b) => left + w + 2 < b.left || b.right + 2 < left || t + h + 2 < b.top || b.bottom + 2 < t)) ?? tops[0];
      Math.abs(top + h / 2 - y) > h / 2 && (ctx.beginPath(), ctx.moveTo(x, y), ctx.lineTo(left + w / 2, top + h / 2), ctx.strokeStyle = "#5b635e", ctx.stroke()), ctx.fillStyle = "#faf8f4", ctx.strokeStyle = "#b2aba0", ctx.beginPath(), ctx.roundRect(left, top, w, h, 5), ctx.fill(), ctx.stroke(), ctx.fillStyle = "#29342f", ctx.fillText(text, left + w / 2, top + h / 2), placed.push({ left, right: left + w, top, bottom: top + h });
    }
  }
  function createStage(canvas) {
    let overlay = document.createElement("canvas");
    overlay.className = "stage-labels", overlay.setAttribute("aria-hidden", "true"), canvas.after(overlay);
    let ctx = overlay.getContext("2d"), gl = canvas.getContext("webgl", { alpha: !1, antialias: !0 }), gpu, scene2, frame, pointer, yaw = initialYaw;
    function prepareGPU() {
      try {
        gpu = gl && makeGPU(gl);
      } catch (error) {
        console.warn("Switching diagram to canvas drawing.", error), gpu = null;
      }
      canvas.dataset.renderer = gpu ? "webgl" : "canvas2d", schedule();
    }
    function paint() {
      frame = 0;
      let width = canvas.clientWidth, height = canvas.clientHeight;
      if (!scene2 || width < 50 || height < 64) return;
      let ratio = Math.min(2, window.devicePixelRatio || 1);
      for (let layer of [canvas, overlay])
        layer.width !== Math.round(width * ratio) && (layer.width = Math.round(width * ratio)), layer.height !== Math.round(height * ratio) && (layer.height = Math.round(height * ratio));
      let { polygons, labels } = projectScene(scene2, yaw, width, height);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0), ctx.clearRect(0, 0, width, height), gpu ? gpu(polygons, width, height) : paintFlat(ctx, polygons, width, height), paintLabels(ctx, labels, width, height);
    }
    function schedule() {
      frame || (frame = requestAnimationFrame(paint));
    }
    function turn(angle) {
      yaw = clamp(angle, -1.15, 1.15), schedule();
    }
    return canvas.hasAttribute("tabindex") || (canvas.tabIndex = 0), canvas.addEventListener("keydown", (e) => {
      ["ArrowLeft", "ArrowRight", "Home"].includes(e.key) && (e.preventDefault(), turn(e.key === "Home" ? initialYaw : yaw + (e.key === "ArrowLeft" ? -0.12 : 0.12)));
    }), canvas.addEventListener("pointerdown", (e) => {
      !e.isPrimary || e.button !== 0 || (pointer = { x: e.clientX, angle: yaw, id: e.pointerId }, canvas.setPointerCapture(e.pointerId));
    }), canvas.addEventListener("pointermove", (e) => {
      pointer?.id === e.pointerId && turn(pointer.angle + (e.clientX - pointer.x) * 8e-3);
    }), canvas.addEventListener("lostpointercapture", () => {
      pointer = null;
    }), canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault(), gpu = null, canvas.dataset.renderer = "canvas2d", schedule();
    }), canvas.addEventListener("webglcontextrestored", prepareGPU), new ResizeObserver(schedule).observe(canvas), prepareGPU(), { draw(next) {
      scene2 = next, schedule();
    } };
  }

  // <stdin>
  var byId = (suffix) => document.getElementById("ledger-" + suffix), mode = byId("mode"), view = createStage(byId("canvas")), accounts = ["A", "B", "C", "D"], balances = [12, 6, 8, 4], ink = "#425752", green = "#348876", amber = "#C98C45", clay = "#B85640", gray = "#AAB3A6", encoder = new TextEncoder();
  function scene() {
    return { boxes: [], links: [], labels: [] };
  }
  function book(model, at, color, text, width = 1.3) {
    let [x, y, z] = at;
    model.boxes.push(
      { at: [x, y - 0.11, z], size: [width, 0.08, 0.83], color },
      { at, size: [width - 0.06, 0.17, 0.77], color: "#E4D6BB" },
      { at: [x, y + 0.12, z], size: [width, 0.08, 0.83], color },
      { at: [x - width / 2 + 0.08, y + 0.02, z], size: [0.14, 0.24, 0.83], color }
    ), model.labels.push({ at: [x, y + 0.44, z], text });
  }
  function join(model, from, to, color, broken = !1) {
    if (!broken) {
      model.links.push({ from, to, color });
      return;
    }
    let along = (fraction) => from.map((v, i) => v + (to[i] - v) * fraction);
    model.links.push({ from, to: along(0.36), color }, { from: along(0.64), to, color });
  }
  function show(model, title, reason, evidence) {
    view.draw(model), byId("verdict").textContent = title, byId("explain").textContent = reason, byId("evidence").textContent = evidence;
  }
  async function hash(...parts) {
    let bytes = new Uint8Array(parts.reduce((n, part) => n + part.length, 0)), offset = 0;
    for (let part of parts)
      bytes.set(part, offset), offset += part.length;
    return new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  }
  var pairHash = (left, right) => hash([1], left, right), rootHash = (top) => hash([2, 0, 0, 0, 4], top), hex = (bytes) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join(""), short = (bytes) => hex(bytes).slice(0, 8);
  async function makeProofs() {
    let leaves = await Promise.all(accounts.map((name, i) => hash([0], encoder.encode(JSON.stringify([name.toLowerCase(), balances[i], 0]))))), pairs = await Promise.all([pairHash(leaves[0], leaves[1]), pairHash(leaves[2], leaves[3])]), trusted = await rootHash(await pairHash(pairs[0], pairs[1])), proofs = await Promise.all(accounts.map(async (_, i) => {
      let sibling = i ^ 1, otherPair = pairs[1 - Math.floor(i / 2)], rebuild = async (swap) => {
        let firstPair = i % 2 === 0 !== swap ? await pairHash(leaves[i], leaves[sibling]) : await pairHash(leaves[sibling], leaves[i]), top = i < 2 ? await pairHash(firstPair, otherPair) : await pairHash(otherPair, firstPair);
        return rootHash(top);
      };
      return Promise.all([rebuild(!1), rebuild(!0)]);
    }));
    return { trusted, proofs };
  }
  function proofPicture(index, swap, matches) {
    let model = scene(), pair = Math.floor(index / 2), neighbor = index ^ 1, order = [0, 1, 2, 3];
    swap && ([order[index], order[neighbor]] = [order[neighbor], order[index]]);
    let root = [0, 2.1, -1.4], pairPoints = [[-1.9, 0.6, 0], [1.9, 0.6, 0]], active = matches ? green : clay;
    return order.forEach((account, position) => {
      let at = [(position - 1.5) * 1.94, -0.8, 1.25], color = account === index ? active : account === neighbor ? amber : gray;
      book(model, at, color, accounts[account] + " · " + balances[account]), join(model, at, pairPoints[Math.floor(position / 2)], color);
    }), pairPoints.forEach((at, i) => {
      let color = i === pair ? active : amber, pairName = accounts[order[2 * i]] + accounts[order[2 * i + 1]];
      book(model, at, color, pairName), join(model, at, root, color);
    }), book(model, root, active, "All four", 1.6), model;
  }
  var proofData;
  function drawProof() {
    if (!proofData) return;
    let i = Number(byId("account").value), swap = byId("swap").checked, rebuilt = proofData.proofs[i][Number(swap)], matches = hex(rebuilt) === hex(proofData.trusted), sibling = accounts[i ^ 1];
    byId("swap-label").textContent = "Swap " + accounts[i] + " and " + sibling;
    let side = i % 2 === 0 ? "right" : "left", otherSide = i < 2 ? "right" : "left", other = i < 2 ? "CD" : "AB", reason = matches ? "To prove " + accounts[i] + ", place " + sibling + " on its " + side + ". Put the fingerprint for " + other + " on the " + otherSide + " of that result. Including the number of accounts (four) gives the fingerprint saved from the original book." : "The proof needs " + sibling + " on the " + side + " of " + accounts[i] + ". Swapping those two changes their pair and the final fingerprint, even though all four balances are unchanged.";
    show(
      proofPicture(i, swap, matches),
      matches ? "The proof matches" : "The proof fails",
      reason,
      "First 8 characters of each fingerprint · Saved " + short(proofData.trusted) + " · Rebuilt " + short(rebuilt)
    );
  }
  var blockHash = (i, count, parent) => hash(encoder.encode(JSON.stringify([i + 1, count, parent]))), counts = [12, 6, 8, 4];
  async function makeBlocks() {
    let blocks2 = [];
    for (let [i, count] of counts.entries()) {
      let parent = i === 0 ? "" : hex(blocks2[i - 1].saved);
      blocks2.push({ parent, saved: await blockHash(i, count, parent), edited: await blockHash(i, count + 1, parent) });
    }
    return blocks2;
  }
  var blocks;
  function drawLinks() {
    if (!blocks) return;
    let edit = Number(byId("edit").value), current = blocks.map((block, i) => i === edit ? block.edited : block.saved), broken = blocks.findIndex((block, i) => i > 0 && block.parent !== hex(current[i - 1])), model = scene(), points = blocks.map((_, i) => [(i - 1.5) * 2.2, i * 0.35, -i * 0.5]);
    if (points.forEach((at, i) => {
      let color = i === edit ? amber : broken >= 0 && i >= broken ? clay : green;
      book(model, at, color, "Block " + (i + 1)), i > 0 && join(model, points[i - 1], at, i === broken ? clay : ink, i === broken);
    }), broken < 0) {
      show(model, "All three links match", "Each block after the first points to the current fingerprint of the one before it. Add one payment to an earlier day and look at the next link.", "Payments per day · " + counts.join(" → "));
      return;
    }
    let validAfter = blocks.length - broken - 1, reason = "Block " + (edit + 1) + " now records " + (counts[edit] + 1) + " payments instead of " + counts[edit] + ". Block " + (broken + 1) + " still points to the old fingerprint. " + (validAfter === 1 ? "The final link still matches, but its history passes through that break." : "The two later links still match, but both later blocks sit in a history that passes through that break.");
    show(model, "First broken link at block " + (broken + 1), reason, "First 8 characters · Saved in block " + (broken + 1) + " " + blocks[broken].parent.slice(0, 8) + " · Current previous block " + short(current[edit]));
  }
  var lengths = { A: 2, B: 1 };
  function drawFork() {
    let model = scene(), start = [-3.9, 0, 0], broken = byId("break").checked, valid = { A: lengths.A, B: broken ? 0 : lengths.B }, winner = valid.A >= valid.B ? "A" : "B";
    book(model, start, ink, "Shared");
    for (let name of ["A", "B"]) {
      let color = name === winner ? green : name === "B" && broken ? clay : gray, side = name === "A" ? 1 : -1, previous = start;
      for (let i = 1; i <= lengths[name]; i++) {
        let at = [-3.9 + i * 1.85, side * 1.05, -side * 0.85];
        book(model, at, color, name + i, 1.05), join(model, previous, at, color, i === 1 && name === "B" && broken), previous = at;
      }
      byId("grow-" + name.toLowerCase()).disabled = lengths[name] >= 4;
    }
    let reason = "Each valid block after the shared one adds one to its history’s length. " + winner + " has more valid blocks.";
    valid.A === valid.B && (reason = "Both histories have the same length. The course breaks a tie by choosing the final block whose name comes first alphabetically. A" + valid.A + " comes before B" + valid.B + "."), broken && (reason = "B’s first block points to the wrong previous block. Every later B block depends on that link, so none counts toward the valid length."), show(model, "Follow history " + winner, reason, "Valid blocks after the split · A " + valid.A + " of " + lengths.A + " · B " + valid.B + " of " + lengths.B + " · Up to 4 per side");
  }
  function update() {
    for (let name of ["proof", "links", "fork"]) byId(name + "-controls").hidden = mode.value !== name;
    mode.value === "proof" && drawProof(), mode.value === "links" && drawLinks(), mode.value === "fork" && drawFork();
  }
  for (let name of ["mode", "account", "swap", "edit", "break"]) byId(name).addEventListener("change", update);
  for (let name of ["A", "B"])
    byId("grow-" + name.toLowerCase()).addEventListener("click", () => {
      lengths[name] < 4 && lengths[name]++, drawFork();
    });
  byId("reset").addEventListener("click", () => {
    lengths.A = 2, lengths.B = 1, byId("break").checked = !1, drawFork();
  });
  Promise.all([makeProofs(), makeBlocks()]).then(([proofs, saved]) => {
    proofData = proofs, blocks = saved, update();
  }).catch(() => {
    byId("verdict").textContent = "Fingerprint calculation is unavailable", byId("explain").textContent = "Open this page over a secure connection to try the first two experiments. You can still compare histories.", mode.options[0].disabled = !0, mode.options[1].disabled = !0;
  });
})();
