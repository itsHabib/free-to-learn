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
  function createStage(canvas) {
    let overlay = document.createElement("canvas");
    overlay.className = "stage-labels", overlay.setAttribute("aria-hidden", "true"), canvas.after(overlay);
    let ctx = overlay.getContext("2d"), gl = canvas.getContext("webgl", { alpha: !1, antialias: !0 }), gpu, scene, frame, pointer, yaw = initialYaw;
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
      if (!scene || width < 50 || height < 64) return;
      let ratio = Math.min(2, window.devicePixelRatio || 1);
      for (let layer of [canvas, overlay])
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
      scene = next, schedule();
    } };
  }

  // <stdin>
  var form = document.querySelector("#sb-form"), receipt = document.querySelector("#sb-result"), budget = document.querySelector("#sb-budget"), view = createStage(document.querySelector(".sb-view canvas")), reducedMotion = matchMedia("(prefers-reduced-motion: reduce)"), fullBudget = 3, entrance = -6, checks = [-3.9, -1, 1.9], meter = 4.8, exit = 6.1, ink = "#334d43", paper = "#eee6d7", brass = "#c6934b", green = "#47765d", clay = "#ad5e41", titles = ["Pass", "Action", "Folder", "Reads"], readsLeft = fullBudget, animation, lastRequest = null;
  function decide(pass, action, folder, remaining) {
    return pass !== "own" ? { stop: 0, reason: "The handle on this pass belongs to another job. Choose this job’s pass to use its folder." } : action !== "read" ? { stop: 1, reason: "The list of allowed actions includes reading. Changing a photo needs permission to write." } : folder !== "inside" ? { stop: 2, reason: "The photo’s location leads outside the folder on the pass. The folder check catches the card in the side tray." } : remaining === 0 ? { stop: 3, reason: "This job has spent all three reads. Start a new job to give the filter a fresh allowance." } : { stop: 4, reason: "The pass belongs to this job, reading is allowed, and the photo is inside its folder." };
  }
  function draw(cardX, cardZ = 0) {
    let boxes = [], links = [], labels = [];
    function block(x, y, z, w, h, d, color) {
      boxes.push({ at: [x, y, z], size: [w, h, d], color });
    }
    function label(x, y, z, text) {
      labels.push({ at: [x, y, z], text });
    }
    for (let panel = 0; panel < 9; panel += 1) {
      let x = (panel - 4) * 1.52;
      block(x, -0.26, 0, 1.51, 0.4, 2.4, "#d7d1bf");
      for (let side of [-0.88, 0.88]) block(x, -0.02, side, 1.5, 0.1, 0.08, "#849489");
    }
    let reached = lastRequest?.stop ?? -1;
    checks.forEach((x, i) => {
      let closed = reached === i, color = closed ? clay : reached > i ? green : "#8c9a87";
      for (let side of [-0.86, 0.86])
        block(x, 0.16, side, 0.62, 0.29, 0.48, ink), block(x, 0.97, side, 0.28, 1.56, 0.26, color);
      block(x, 1.73, 0, 0.36, 0.26, 2.04, color), closed && block(x, 0.72, 0, 0.25, 0.48, 1.72, clay), label(x, 2.25 + i % 2 * 0.7, 0, titles[i]);
    });
    let trayX = checks[2] - 0.66, trayZ = 2.1;
    links.push({ from: [trayX, 0.02, 0], to: [trayX, 0.02, trayZ], color: clay }), block(trayX, -0.17, trayZ, 1.55, 0.27, 1.06, "#c49b81");
    for (let side of [-0.53, 0.53]) block(trayX, 0.02, trayZ + side, 1.55, 0.28, 0.11, clay);
    for (let side of [-0.75, 0.75]) block(trayX + side, 0.02, trayZ, 0.1, 0.28, 0.96, clay);
    block(meter, 0.08, -0.8, 2.04, 0.24, 1.26, ink);
    for (let slot = 0; slot < fullBudget; slot += 1) {
      let x = meter + (slot - 1) * 0.58;
      block(x, 0.24, -0.8, 0.45, 0.08, 0.79, "#9daca0"), slot < readsLeft && block(x, 0.48, -0.8, 0.4, 0.44, 0.7, brass);
    }
    label(meter, 2.9, -0.4, titles[3]), block(cardX, 0.65, cardZ, 0.94, 1.12, 0.14, paper), block(cardX, 0.71, cardZ + 0.09, 0.72, 0.68, 0.05, "#8ab5c1"), block(cardX + 0.15, 0.89, cardZ + 0.13, 0.15, 0.15, 0.04, "#edc675"), block(cardX, 0.49, cardZ + 0.13, 0.72, 0.22, 0.04, green), block(cardX - 0.16, 0.63, cardZ + 0.13, 0.3, 0.13, 0.04, green), view.draw({ boxes, links, labels });
  }
  function showJourney(decision) {
    cancelAnimationFrame(animation);
    let stopX = [...checks, meter, exit][decision.stop], end = decision.stop === 4 ? stopX : stopX - 0.66, detour = decision.stop === 2 ? 2.1 : 0;
    if (reducedMotion.matches) {
      draw(end, detour);
      return;
    }
    let distance = end - entrance, duration = (distance + detour) * 68, start = performance.now();
    function frame(now) {
      let progress = Math.min(1, (now - start) / duration), traveled = progress * (distance + detour);
      draw(entrance + Math.min(traveled, distance), Math.max(0, traveled - distance)), progress < 1 && (animation = requestAnimationFrame(frame));
    }
    animation = requestAnimationFrame(frame);
  }
  function budgetText() {
    return readsLeft === 1 ? "1 read left" : readsLeft + " reads left";
  }
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    let { pass, action, folder } = form.elements;
    lastRequest = decide(pass.value, action.value, folder.value, readsLeft);
    let allowed = lastRequest.stop === 4;
    allowed && (readsLeft -= 1);
    let verdict = allowed ? "Read allowed. " : "Stopped at " + titles[lastRequest.stop] + ". ", cost = allowed ? " Spent one read." : " Spent no reads.";
    receipt.textContent = verdict + lastRequest.reason + cost + " " + budgetText() + ".", receipt.dataset.verdict = allowed ? "pass" : "stop", budget.textContent = budgetText(), showJourney(lastRequest);
  });
  document.querySelector("#sb-reset").addEventListener("click", () => {
    cancelAnimationFrame(animation), readsLeft = fullBudget, lastRequest = null, form.reset(), budget.textContent = budgetText(), delete receipt.dataset.verdict, receipt.textContent = "New job ready. The card is waiting at the entrance with three reads to spend.", draw(entrance);
  });
  form.hidden = !1;
  draw(entrance);
})();
