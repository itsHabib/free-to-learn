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
  function tint(hex, light = 1) {
    return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255 * light);
  }
  function projectScene(scene, yaw, width, height) {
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
    for (let { at, size, color } of scene.boxes) {
      let vertices = corners.map((c) => project(c.map((v, i) => at[i] + v * size[i] / 2)));
      points.push(...vertices);
      for (let face of surfaces)
        project(face.normal)[2] <= 0 || polygons.push({ points: face.indices.map((i) => vertices[i]), rgb: tint(color, face.light) });
    }
    let links = (scene.links || []).map(({ from, to, color }) => {
      let a = project(from), b = project(to);
      return points.push(a, b), { a, b, rgb: tint(color) };
    }), labels = (scene.labels || []).map(({ at, text }) => {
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
  function createStage(canvas2) {
    let overlay = document.createElement("canvas");
    overlay.className = "stage-labels", overlay.setAttribute("aria-hidden", "true"), canvas2.after(overlay);
    let ctx = overlay.getContext("2d"), gl = canvas2.getContext("webgl", { alpha: !1, antialias: !0 }), gpu, scene, frame, pointer, yaw = initialYaw;
    function prepareGPU() {
      try {
        gpu = gl && makeGPU(gl);
      } catch (error) {
        console.warn("Switching diagram to canvas drawing.", error), gpu = null;
      }
      canvas2.dataset.renderer = gpu ? "webgl" : "canvas2d", schedule();
    }
    function paint() {
      frame = 0;
      let width = canvas2.clientWidth, height = canvas2.clientHeight;
      if (!scene || width < 50 || height < 64) return;
      let ratio = Math.min(2, window.devicePixelRatio || 1);
      for (let layer of [canvas2, overlay])
        layer.width !== Math.round(width * ratio) && (layer.width = Math.round(width * ratio)), layer.height !== Math.round(height * ratio) && (layer.height = Math.round(height * ratio));
      let { polygons, labels } = projectScene(scene, yaw, width, height);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0), ctx.clearRect(0, 0, width, height), gpu ? gpu(polygons, width, height) : paintFlat(ctx, polygons, width, height), paintLabels(ctx, labels, width, height);
    }
    function schedule() {
      frame || (frame = requestAnimationFrame(paint));
    }
    function turn(angle) {
      yaw = clamp(angle, -1.15, 1.15), schedule();
    }
    return canvas2.hasAttribute("tabindex") || (canvas2.tabIndex = 0), canvas2.addEventListener("keydown", (e) => {
      ["ArrowLeft", "ArrowRight", "Home"].includes(e.key) && (e.preventDefault(), turn(e.key === "Home" ? initialYaw : yaw + (e.key === "ArrowLeft" ? -0.12 : 0.12)));
    }), canvas2.addEventListener("pointerdown", (e) => {
      !e.isPrimary || e.button !== 0 || (pointer = { x: e.clientX, angle: yaw, id: e.pointerId }, canvas2.setPointerCapture(e.pointerId));
    }), canvas2.addEventListener("pointermove", (e) => {
      pointer?.id === e.pointerId && turn(pointer.angle + (e.clientX - pointer.x) * 8e-3);
    }), canvas2.addEventListener("lostpointercapture", () => {
      pointer = null;
    }), canvas2.addEventListener("webglcontextlost", (e) => {
      e.preventDefault(), gpu = null, canvas2.dataset.renderer = "canvas2d", schedule();
    }), canvas2.addEventListener("webglcontextrestored", prepareGPU), new ResizeObserver(schedule).observe(canvas2), prepareGPU(), { draw(next) {
      scene = next, schedule();
    } };
  }

  // <stdin>
  var words = "Next train leaves at noon".split(" "), colors = {
    paper: "#f5f2eb",
    border: "#465854",
    padding: "#d6e5db",
    content: "#fffaf0",
    message: "#246b65",
    button: "#cb6f41",
    ink: "#543322",
    wire: "#697972"
  };
  function measure(width) {
    let available = width - 32, lines = [], line = "";
    for (let word of words) {
      let candidate = line ? line + " " + word : word;
      line && candidate.length * 8 > available ? (lines.push(line), line = word) : line = candidate;
    }
    lines.push(line);
    let buttonTop = 16 + lines.length * 16 + 8;
    return { width, inset: 16, available, lines, buttonTop, height: buttonTop + 24 + 16 };
  }
  function box(at, size, color) {
    return { at, size, color };
  }
  function label(at, text) {
    return { at, text };
  }
  function tree() {
    let notice = [0, 2.5, -0.6], message = [-2, 0.5, 0], button = [2, 0.5, 0], messageText = [-2, -1.45, 0.6], buttonText = [2, -1.45, 0.6], parts = [
      [notice, "Notice", colors.padding],
      [message, "Message", colors.message],
      [button, "Button", colors.button],
      [messageText, "Train time", colors.content],
      [buttonText, "Tickets", colors.content]
    ];
    return {
      boxes: parts.map(([at, , color]) => box(at, [2.35, 0.85, 0.35], color)),
      links: [[notice, message], [notice, button], [message, messageText], [button, buttonText]].map(([from, to]) => ({ from, to, color: colors.wire })),
      labels: parts.map(([[x, y, z], name]) => label([x, y, z + 0.25], name))
    };
  }
  function pageScene(page, showPaint, through) {
    let { width, height, inset, available, buttonTop, lines } = page, boxes = [], labels = [], point = (x, y, z) => [(x - width / 2) / 32, (height / 2 - y) / 32, z];
    function rect(x, y, w, h, z, depth, color) {
      boxes.push(box(point(x + w / 2, y + h / 2, z), [w / 32, h / 32, depth], color));
    }
    if (rect(0, 0, width, height, 0, 0.14, colors.border), rect(2, 2, width - 4, height - 4, 0.08, 0.1, showPaint ? colors.paper : colors.padding), showPaint || rect(inset, inset, available, height - inset * 2, 0.15, 0.06, colors.content), through >= 2) {
      let depth = showPaint ? 1 : 0.22;
      lines.forEach((line, index) => {
        let x = inset;
        for (let word of line.split(" "))
          rect(x, inset + index * 16 + 4, word.length * 8, 8, depth, 0.1, colors.message), x += (word.length + 1) * 8;
      }), labels.push(label(point(inset, inset, depth + 0.3), "Message"));
    }
    if (through >= 3) {
      let depth = showPaint ? 2 : 0.23;
      rect(inset, buttonTop, 72, 24, depth, 0.13, colors.button), labels.push(label(point(inset + 36, buttonTop + 12, depth + 0.25), "Tickets"));
    }
    return through === 1 && labels.push(label(point(width / 2, height / 2, 0.23), "Paper")), { boxes, links: [], labels };
  }
  function readout(step, page, through) {
    let { width, available, lines, buttonTop } = page;
    if (step === "tree") return {
      title: "A notice has two parts",
      explanation: "The links lead from the notice to its message and button, then to the words each contains. Changing the width keeps these relationships intact.",
      heading: "Read the page tree",
      details: ["The notice contains a message followed by a button.", "The message holds “Next train leaves at noon”.", "The button holds “Tickets”."]
    };
    let count = lines.length === 1 ? "one line" : lines.length + " lines";
    if (step === "layout") return {
      title: "The message fits on " + count,
      explanation: "Each green bar stands for one word. The orange Tickets button starts " + buttonTop + " pixels below the notice’s top edge. One pixel (one small dot on the screen) is one unit of distance in this model.",
      heading: "Read the measurements",
      details: [
        "Across the notice: " + width + " pixels. On each side, the border takes 2 and the padding takes 14. The content gets " + available + " pixels.",
        "Each letter or space takes 8 pixels across. The lines read " + lines.map((line) => "“" + line + "”").join(", then ") + ".",
        "From the top to the button: 16 pixels of border and padding, " + lines.length + (lines.length === 1 ? " line" : " lines") + " of 16 pixels, then a gap of 8."
      ]
    };
    let batches = ["Fill the paper and draw its border.", "Draw the message on " + count + ".", "Draw the Tickets button below the message."];
    return {
      title: "Last drawn: " + ["Paper", "Message", "Button"][through - 1],
      explanation: "The picture separates successive drawing steps in depth so you can see their order. The finished notice would lie flat. " + through + " of 3 groups of drawing instructions are visible.",
      heading: "Read the display list",
      details: batches.map((command, index) => command + (index < through ? " Drawn." : " Waiting."))
    };
  }
  var stage = document.querySelector(".tb-stage"), canvas = stage.querySelector("#tb-canvas"), picture = stage.querySelector(".tb-view"), caption = stage.querySelector("#tb-explanation"), detail = stage.querySelector("#tb-detail");
  picture.hidden = !1;
  var view = createStage(canvas);
  function show() {
    let step = stage.querySelector('input[name="tb-step"]:checked').value, page = measure(Number(stage.querySelector('input[name="tb-width"]:checked').value)), through = step === "paint" ? Number(stage.querySelector("#tb-stop").value) : 3;
    stage.querySelector(".tb-stop").hidden = step !== "paint";
    let reading = readout(step, page, through);
    stage.querySelector("#tb-result").textContent = reading.title, caption.textContent = reading.explanation, stage.querySelector("#tb-detail-title").textContent = reading.heading, detail.replaceChildren(...reading.details.map((text) => {
      let item = document.createElement("li");
      return item.textContent = text, item;
    })), view.draw(step === "tree" ? tree() : pageScene(page, step === "paint", through));
  }
  stage.querySelector(".tb-controls").hidden = !1;
  stage.querySelector(".tb-turn").hidden = !1;
  stage.addEventListener("change", show);
  show();
})();
