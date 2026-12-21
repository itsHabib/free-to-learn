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
  var C = { base: "#E4DED2", node: "#4C78A8", leaf: "#A79F91", rep: "#D99A2B", help: "#7A5EA8", bar: "#C2483A", good: "#3F8F6B" }, P1 = [-5.6, -4.6, -3.6, -2.6], P2 = [0.6, 1.6];
  function tree(highlight, compressed, helper, cost, title, text) {
    let boxes = [["base", 0, -0.65, 0, 13.5, 0.2, 2.4, C.base]];
    boxes.push(["r1", -4.1, 2.4, 0, 0.7, 0.7, 0.7, C.node], ["r2", 1.6, 2.4, 0, 0.7, 0.7, 0.7, C.node], ["pen", 2.6, 1.2, 0, 0.5, 0.5, 0.5, C.node]);
    let corner = (id, x) => {
      if (compressed) {
        boxes.push([id, x, 1.2, 0, 0.55, 0.55, 0.55, C.help], [id + "n", x, 0.1, 0, 0.3, 0.3, 0.3, C.leaf]);
        return;
      }
      let c = highlight ? C.rep : C.node;
      boxes.push([id, x, 1.2, 0, 0.55, 0.55, 0.55, c], [id + "m", x - 0.22, 0.1, 0, 0.35, 0.35, 0.35, highlight ? C.rep : C.leaf], [id + "t", x + 0.22, 0.1, 0, 0.35, 0.35, 0.35, highlight ? C.rep : C.leaf]);
    };
    return P1.forEach((x, i) => corner("a" + i, x)), P2.forEach((x, i) => corner("b" + i, x)), helper && boxes.push(["h", -1.3, 3.3, 0, 0.7, 0.7, 0.7, C.help], ["hm", -1.6, 2.3, 0, 0.4, 0.4, 0.4, C.help], ["ht", -1, 2.3, 0, 0.4, 0.4, 0.4, C.help]), boxes.push(["cost", 5.4, -0.55 + cost * 0.09, 0, 1, cost * 0.18, 1, cost < 21 ? C.good : C.bar]), { title, text, boxes };
  }
  var scene = {
    label: "Two drawing programs shown as trees of boxes, with a bar on the right whose height is the total number of boxes.",
    dist: 14,
    yaw: -0.2,
    legend: [["blue", "program step"], ["grey", "small detail inside a step"], ["amber", "repeated shape"], ["violet", "shared helper and calls to it"], ["red", "total size before"], ["green", "total size after"]],
    steps: [
      tree(
        !1,
        !1,
        !1,
        21,
        "Programs are trees",
        "Each drawing program is a tree: the top box is the whole program, each box below is a step, and the small boxes are that step’s details. The left program draws a square; the right one draws two sides and lifts the pen. 21 boxes in all (red bar)."
      ),
      tree(
        !0,
        !1,
        !1,
        21,
        "The same shape repeats",
        'Six times, a step is "move forward, then turn 90°" (amber). Only the distance differs: 2 on the left, 3 on the right.'
      ),
      tree(
        !0,
        !1,
        !0,
        24,
        "Line up two repeats and keep what they share",
        "Anti-unification compares two matching subtrees (smaller branches). It keeps the parts they share and puts a parameter, a named blank called n, where they differ. The result is a helper: corner(n) = move n, turn 90° (violet). Writing it down adds 3 boxes."
      ),
      tree(
        !1,
        !0,
        !0,
        18,
        "Replace each repeat with a call",
        "Each corner becomes one call box plus its distance. Total size counts the helper once plus every program: 3 + 9 + 6 = 18, down from 21 (green bar). The helper pays for itself."
      ),
      tree(
        !1,
        !0,
        !0,
        18,
        "Check before you keep it",
        "A smaller description is only useful if every program still draws exactly the same path. Run both versions and compare every line drawn before accepting the helper."
      )
    ]
  };
  mountAll(scene);
})();
