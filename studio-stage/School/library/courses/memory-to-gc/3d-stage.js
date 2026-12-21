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
  var C = { base: "#E4DED2", frame: "#4C78A8", obj: "#3F8F6B", hole: "#D4CCBD", bump: "#7A5EA8", ptr: "#D99A2B", bad: "#C2483A" }, H0 = -1.5;
  function memStep(frames, objs, bump, ptr, title, text) {
    let boxes = [["stackbase", -4.5, -0.65, 0, 2.6, 0.2, 2.4, C.base], ["heapbase", 2.5, -0.65, 0, 8.6, 0.2, 2.4, C.base]];
    frames.forEach((f, i) => boxes.push(["frame-" + f, -4.5, -0.15 + i * 0.95, 0, 2.2, 0.8, 1.8, C.frame]));
    for (let [id, at, size, color] of objs) boxes.push(["obj-" + id, H0 + at + size / 2, 0, 0, size - 0.12, 0.9, 1.8, color]);
    return boxes.push(["bump", H0 + bump, 0.4, 0, 0.12, 2, 2.2, C.bump]), ptr && boxes.push(["ptr", -1.95, -0.15 + (frames.length - 1) * 0.95, 1.1, 2.9, 0.12, 0.12, ptr]), { title, text, boxes };
  }
  var scene = {
    label: "A stack of call frames on the left and a heap arena on the right, with a violet pointer marking the next free byte.",
    dist: 13,
    yaw: -0.25,
    legend: [["blue", "stack frame (one function call)"], ["green", "object on the heap"], ["grey", "freed hole"], ["violet", "bump pointer: next free spot"], ["amber", "pointer from a frame to an object"], ["red", "dangling pointer"]],
    steps: [
      memStep(
        ["main"],
        [],
        0,
        null,
        "Two places to keep data",
        "The stack (left) holds one frame per running function call: its local variables. The heap (right) is an arena, a big block of memory for objects that must outlive a call."
      ),
      memStep(
        ["main", "f"],
        [["A", 0, 2, C.obj]],
        2,
        C.ptr,
        "Bump-pointer allocation",
        "Calling f adds a frame on top. f asks for object A (2 units). The allocator hands out the next free space and slides the bump pointer (violet) forward. The amber bar is f’s pointer to A."
      ),
      memStep(
        ["main", "f"],
        [["A", 0, 2, C.obj], ["B", 2, 1, C.obj], ["C", 3, 2, C.obj]],
        5,
        C.ptr,
        "Allocation is just a slide",
        "B (1 unit) and C (2 units) follow. Each allocation is one addition, which is why bump allocation is fast."
      ),
      memStep(
        ["main", "f"],
        [["A", 0, 2, C.obj], ["B", 2, 1, C.hole], ["C", 3, 2, C.obj]],
        5,
        C.ptr,
        "Freeing leaves a hole",
        "B is freed. The bump pointer cannot move back past C, so B becomes a hole. A free list is a list of such holes that later requests may reuse."
      ),
      memStep(
        ["main", "f"],
        [["A", 0, 2, C.obj], ["B", 2, 1, C.hole], ["C", 3, 2, C.obj], ["D", 5, 2, C.obj]],
        7,
        C.ptr,
        "Fragmentation",
        "D needs 2 units. The 1-unit hole is too small, so D goes at the end. Fragmentation means free memory is split into holes too small to use."
      ),
      memStep(
        ["main", "f"],
        [["A", 0, 2, C.hole], ["B", 2, 1, C.hole], ["C", 3, 2, C.obj], ["D", 5, 2, C.obj]],
        7,
        C.bad,
        "A dangling pointer",
        "The program frees A, but f still holds its address. A dangling pointer is an address that still refers to memory after it was freed. If E (2 units) reuses that hole, f reads E’s data by mistake."
      ),
      memStep(
        ["main", "f"],
        [["A", 0, 2, C.obj], ["B", 2, 1, C.hole], ["C", 3, 2, C.obj], ["D", 5, 2, C.obj]],
        7,
        C.ptr,
        "What a garbage collector changes",
        "A garbage collector frees an object only when no pointer can reach it. f still points at A, so A stays. That removes dangling pointers, at the cost of the collector’s own work."
      )
    ]
  };
  mountAll(scene);
})();
