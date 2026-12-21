(() => {
  // <stdin>
  var lerp = (a, b, t) => a + (b - a) * t, ease = (t) => t * t * (3 - 2 * t);
  function hex(c) {
    let n = parseInt(c.slice(1), 16);
    return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
  }
  function perspective(f, aspect, near, far) {
    let t = 1 / Math.tan(f / 2), nf = 1 / (near - far);
    return [t / aspect, 0, 0, 0, 0, t, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0];
  }
  function view(yaw, pitch, dist) {
    let cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    return [cy, sy * sp, -sy * cp, 0, 0, cp, sp, 0, sy, -cy * sp, cy * cp, 0, 0, 0, -dist, 1];
  }
  function mul(a, b) {
    let o = new Array(16).fill(0);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
    return o;
  }
  var CUBE = (() => {
    let faces = [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]], pos = [], nor = [];
    for (let n of faces) {
      let [a, b] = n[0] ? [[0, 1, 0], [0, 0, 1]] : n[1] ? [[1, 0, 0], [0, 0, 1]] : [[1, 0, 0], [0, 1, 0]], corner = (s, t) => [0, 1, 2].map((i) => n[i] * 0.5 + a[i] * s * 0.5 + b[i] * t * 0.5);
      for (let [s, t] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]])
        pos.push(...corner(s, t)), nor.push(...n);
    }
    return { pos: new Float32Array(pos), nor: new Float32Array(nor) };
  })(), VS = "attribute vec3 p;attribute vec3 n;uniform mat4 m;uniform vec3 o;uniform vec3 s;varying vec3 vn;void main(){vn=n;gl_Position=m*vec4(p*s+o,1.0);}", FS = "precision mediump float;uniform vec3 c;varying vec3 vn;void main(){float l=0.55+0.45*max(dot(normalize(vn),normalize(vec3(0.4,0.8,0.6))),0.0);gl_FragColor=vec4(c*l,1.0);}";
  function glRenderer(canvas) {
    let gl = canvas.getContext("webgl", { antialias: !0 });
    if (!gl) return null;
    let sh = (type, src) => {
      let s = gl.createShader(type);
      return gl.shaderSource(s, src), gl.compileShader(s), s;
    }, prog = gl.createProgram();
    if (gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)), gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)), gl.linkProgram(prog), !gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);
    let buf = (data, name) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()), gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      let loc = gl.getAttribLocation(prog, name);
      gl.enableVertexAttribArray(loc), gl.vertexAttribPointer(loc, 3, gl.FLOAT, !1, 0, 0);
    };
    buf(CUBE.pos, "p"), buf(CUBE.nor, "n");
    let u = (name) => gl.getUniformLocation(prog, name), U = { m: u("m"), o: u("o"), s: u("s"), c: u("c") };
    return gl.enable(gl.DEPTH_TEST), (boxes, cam, w, h) => {
      gl.viewport(0, 0, w, h), gl.clearColor(0.98, 0.973, 0.957, 1), gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT), gl.uniformMatrix4fv(U.m, !1, mul(perspective(0.8, w / h, 0.1, 100), view(cam.yaw, cam.pitch, cam.dist)));
      for (let b of boxes)
        gl.uniform3fv(U.o, b.p), gl.uniform3fv(U.s, b.s), gl.uniform3fv(U.c, b.c), gl.drawArrays(gl.TRIANGLES, 0, 36);
    };
  }
  function flatRenderer(canvas) {
    let ctx = canvas.getContext("2d");
    return (boxes, cam, w, h) => {
      ctx.fillStyle = "#FAF8F4", ctx.fillRect(0, 0, w, h);
      let k = Math.min(w, h) / (cam.dist * 0.75), sorted = [...boxes].sort((a, b) => a.p[2] - b.p[2]);
      for (let b of sorted) {
        let x = w / 2 + (b.p[0] - b.s[0] / 2) * k, y = h / 2 - (b.p[1] + b.s[1] / 2) * k + b.p[2] * k * 0.2, rgb = b.c.map((v) => Math.round(v * 255)).join(",");
        ctx.fillStyle = "rgb(" + rgb + ")", ctx.fillRect(x, y, b.s[0] * k, b.s[1] * k), ctx.strokeStyle = "rgba(40,36,30,0.35)", ctx.strokeRect(x, y, b.s[0] * k, b.s[1] * k);
      }
    };
  }
  function boxesFor(step) {
    let map = /* @__PURE__ */ new Map();
    for (let [id, x, y, z, w, h, d, color] of step.boxes) map.set(id, { p: [x, y, z], s: [w, h, d], c: hex(color) });
    return map;
  }
  function blend(from, to, t) {
    let out = [];
    for (let [id, b] of to) {
      let a = from.get(id) || { p: b.p, s: [1e-3, 1e-3, 1e-3], c: b.c };
      out.push({ p: a.p.map((v, i) => lerp(v, b.p[i], t)), s: a.s.map((v, i) => lerp(v, b.s[i], t)), c: a.c.map((v, i) => lerp(v, b.c[i], t)) });
    }
    return out;
  }
  function el(tag, cls, text) {
    let e = document.createElement(tag);
    return cls && (e.className = cls), text && (e.textContent = text), e;
  }
  function mountStage(root, scene2) {
    root.classList.add("s3d");
    let canvas = el("canvas", "s3d-canvas");
    canvas.setAttribute("role", "img"), canvas.setAttribute("aria-label", scene2.label);
    let counter = el("p", "s3d-count"), title = el("h3", "s3d-title"), caption = el("p", "s3d-caption");
    caption.setAttribute("aria-live", "polite");
    let legend = el("ul", "s3d-legend");
    for (let [color, text] of scene2.legend) {
      let li = el("li", "s3d-key"), sw = el("span", "s3d-swatch s3d-" + color);
      sw.setAttribute("aria-hidden", "true"), li.append(sw, document.createTextNode(text)), legend.append(li);
    }
    let prev = el("button", "s3d-btn", "Previous step"), next = el("button", "s3d-btn s3d-primary", "Next step");
    prev.type = next.type = "button";
    let controls = el("div", "s3d-controls");
    controls.append(prev, counter, next);
    let note = el("p", "s3d-note", "Drag the picture to turn it. The same story is in the text below the picture.");
    root.append(canvas, controls, title, caption, legend, note);
    let draw = glRenderer(canvas);
    draw || (draw = flatRenderer(canvas), root.classList.add("s3d-flat"), note.textContent = "This browser has no 3D graphics, so a flat drawing is shown. The text tells the same story.");
    let reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches, cam = { yaw: scene2.yaw ?? -0.35, pitch: 0.35, dist: scene2.dist ?? 14 }, index = 0, from = boxesFor(scene2.steps[0]), to = from, start = 0, dirty = !0;
    function show(i) {
      index = Math.max(0, Math.min(scene2.steps.length - 1, i));
      let s = scene2.steps[index];
      from = new Map(blend(from, to, 1).map((b, k) => [[...to.keys()][k], b])), to = boxesFor(s), start = performance.now(), counter.textContent = "Step " + (index + 1) + " of " + scene2.steps.length, title.textContent = s.title, caption.textContent = s.text, prev.disabled = index === 0, next.disabled = index === scene2.steps.length - 1, dirty = !0;
    }
    function frame(now) {
      let t = reduce ? 1 : ease(Math.min(1, (now - start) / 700));
      if (dirty || t < 1) {
        let r = Math.min(window.devicePixelRatio || 1, 2), w = Math.round(canvas.clientWidth * r), h = Math.round(canvas.clientHeight * r);
        (canvas.width !== w || canvas.height !== h) && (canvas.width = w, canvas.height = h), draw(blend(from, to, t), cam, w, h), dirty = t < 1;
      }
      requestAnimationFrame(frame);
    }
    let drag = null;
    canvas.addEventListener("pointerdown", (e) => {
      drag = { x: e.clientX, y: e.clientY }, canvas.setPointerCapture(e.pointerId);
    }), canvas.addEventListener("pointermove", (e) => {
      drag && (cam.yaw += (e.clientX - drag.x) * 8e-3, cam.pitch = Math.max(0.05, Math.min(1.2, cam.pitch + (e.clientY - drag.y) * 6e-3)), drag = { x: e.clientX, y: e.clientY }, dirty = !0);
    }), canvas.addEventListener("pointerup", () => {
      drag = null;
    }), window.addEventListener("resize", () => {
      dirty = !0;
    }), prev.addEventListener("click", () => show(index - 1)), next.addEventListener("click", () => show(index + 1)), show(0), requestAnimationFrame(frame);
  }
  function mountAll(scene2) {
    for (let root of document.querySelectorAll("[data-stage3d]")) mountStage(root, scene2);
  }
  var C = { base: "#E4DED2", idle: "#B9B1A2", on: "#3F8F6B", carry: "#D99A2B", crit: "#C2483A", latch: "#A79F91", good: "#3F8F6B", bad: "#C2483A", clk: "#4C78A8" }, X = [3.6, 1.2, -1.2, -3.6];
  function adderStep(settled, carryAt, delays, latch, clockH, title, text) {
    let boxes = [["base", -0.6, -0.65, 0, 13, 0.2, 4.2, C.base]];
    return X.forEach((x, i) => boxes.push(["fa" + i, x, 0, 0, 1.8, 1, 1.8, i < settled ? C.on : C.idle])), carryAt !== null && boxes.push(["carry", carryAt, 0.95, 0, 0.55, 0.55, 0.55, C.carry]), X.forEach((x, i) => {
      let h = delays[i] || 1e-3;
      boxes.push(["d" + i, x, -0.55 + h * 0.3, 1.5, 0.4, h * 0.6, 0.4, delays[i] === 4 ? C.crit : C.carry]);
    }), boxes.push(["latch", -6.2, 0.2, 0, 1.2, 1.6, 1.8, latch]), boxes.push(["clk", -6.2, -0.55 + clockH * 0.3, 1.5, 0.4, clockH * 0.6, 0.4, C.clk]), { title, text, boxes };
  }
  var scene = {
    label: "Four adder blocks in a row with a storage latch at the left; a carry block travels from right to left.",
    dist: 15,
    legend: [["green", "adder with a settled answer"], ["amber", "carry bit and time spent so far"], ["red", "longest wait (critical path)"], ["blue", "time until the clock ticks"], ["grey", "latch: grey waiting, green settled, red clocked too early"]],
    steps: [
      adderStep(
        0,
        null,
        [],
        C.latch,
        5,
        "Four small adders in a row",
        "A full adder is a tiny circuit that adds one bit from each number plus a carry bit. Four in a row add two 4-bit numbers. Here: 0111 (7) plus 0001 (1). Bit 0 is on the right."
      ),
      adderStep(
        1,
        X[0],
        [1],
        C.latch,
        5,
        "Bit 0 settles first",
        "1 plus 1 is 10 in binary (base-2, using only 0 and 1): write 0, carry 1. The carry (amber) must travel to the next adder. One adder delay has passed."
      ),
      adderStep(
        2,
        X[1],
        [1, 2],
        C.latch,
        5,
        "The carry ripples left",
        "Bit 1 cannot finish until the carry arrives: 1 plus 0 plus carry 1 gives 0, carry 1. Two adder delays have passed."
      ),
      adderStep(
        3,
        X[2],
        [1, 2, 3],
        C.latch,
        5,
        "Each adder waits for the one before",
        "Bit 2 does the same: 1 plus 0 plus carry 1 gives 0, carry 1. Three adder delays."
      ),
      adderStep(
        4,
        null,
        [1, 2, 3, 4],
        C.latch,
        5,
        "The critical path",
        "Bit 3: 0 plus 0 plus carry 1 gives 1. The answer is 1000 (8). The critical path is the longest chain a signal must pass through. Here the carry crossed all four adders: four delays (red)."
      ),
      adderStep(
        4,
        null,
        [1, 2, 3, 4],
        C.good,
        5,
        "The clock ticks after the answer settles",
        "A latch is a storage cell that copies its input only when the clock ticks. This clock ticks after five adder delays (blue). Four delays fit inside it, so the latch stores 1000."
      ),
      adderStep(
        3,
        X[2],
        [1, 2, 3],
        C.bad,
        3,
        "A faster clock stores the wrong answer",
        "Now the clock ticks after three delays. Bit 3 has not heard the carry yet, so the latch stores 0000. The critical path sets the fastest safe clock."
      )
    ]
  };
  mountAll(scene);
})();
