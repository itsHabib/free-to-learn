(() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn, res, err) => function() {
    if (err) throw err[0];
    try {
      return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
    } catch (e) {
      throw err = [e], e;
    }
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: !0 });
  };

  // 3d-stage.js
  var d_stage_exports = {};
  __export(d_stage_exports, {
    advanceFrame: () => advanceFrame,
    mountFixedStep3dStage: () => mountFixedStep3dStage
  });
  function mat4Multiply(a, b) {
    let o = new Float32Array(16);
    for (let c = 0; c < 4; c++) {
      let b0 = b[c * 4], b1 = b[c * 4 + 1], b2 = b[c * 4 + 2], b3 = b[c * 4 + 3];
      o[c * 4] = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3, o[c * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3, o[c * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3, o[c * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
    }
    return o;
  }
  function mat4Perspective(fovRad, aspect, near, far) {
    let f = 1 / Math.tan(fovRad / 2), nf = 1 / (near - far), o = new Float32Array(16);
    return o[0] = f / Math.max(0.1, aspect), o[5] = f, o[10] = (far + near) * nf, o[11] = -1, o[14] = 2 * far * near * nf, o;
  }
  function mat4LookAt(eye, target) {
    let zx = eye[0] - target[0], zy = eye[1] - target[1], zz = eye[2] - target[2], zl = Math.hypot(zx, zy, zz) || 1;
    zx /= zl, zy /= zl, zz /= zl;
    let xx = zz, xy = 0, xz = -zx, xl = Math.hypot(xx, xy, xz) || 1;
    xx /= xl, xz /= xl;
    let yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx, o = new Float32Array(16);
    return o[0] = xx, o[4] = xy, o[8] = xz, o[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]), o[1] = yx, o[5] = yy, o[9] = yz, o[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]), o[2] = zx, o[6] = zy, o[10] = zz, o[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]), o[15] = 1, o;
  }
  function mat4TRS(pos, rot, scale) {
    let [tx, ty, tz] = pos, [rx, ry, rz] = rot, [sx, sy, sz] = scale, cx = Math.cos(rx), sxr = Math.sin(rx), cy = Math.cos(ry), syr = Math.sin(ry), cz = Math.cos(rz), szr = Math.sin(rz), o = new Float32Array(16);
    return o[0] = cy * cz * sx, o[1] = cy * szr * sx, o[2] = -syr * sx, o[4] = (sxr * syr * cz - cx * szr) * sy, o[5] = (sxr * syr * szr + cx * cz) * sy, o[6] = sxr * cy * sy, o[8] = (cx * syr * cz + sxr * szr) * sz, o[9] = (cx * syr * szr - sxr * cz) * sz, o[10] = cx * cy * sz, o[12] = tx, o[13] = ty, o[14] = tz, o[15] = 1, o;
  }
  function projectPoint(vp, p, w, h) {
    let x = vp[0] * p[0] + vp[4] * p[1] + vp[8] * p[2] + vp[12], y = vp[1] * p[0] + vp[5] * p[1] + vp[9] * p[2] + vp[13], z = vp[2] * p[0] + vp[6] * p[1] + vp[10] * p[2] + vp[14], pw = vp[3] * p[0] + vp[7] * p[1] + vp[11] * p[2] + vp[15];
    if (pw <= 0.05) return { sx: 0, sy: 0, z: -1, visible: !1 };
    let nx = x / pw, ny = y / pw;
    return { sx: (nx * 0.5 + 0.5) * w, sy: (1 - (ny * 0.5 + 0.5)) * h, z: z / pw, visible: nx >= -1.35 && nx <= 1.35 && ny >= -1.35 && ny <= 1.35 };
  }
  function buildBox() {
    let faces = [
      [[0, 0, 1], [-0.5, -0.5, 0.5], [0.5, -0.5, 0.5], [0.5, 0.5, 0.5], [-0.5, 0.5, 0.5]],
      [[0, 0, -1], [0.5, -0.5, -0.5], [-0.5, -0.5, -0.5], [-0.5, 0.5, -0.5], [0.5, 0.5, -0.5]],
      [[0, 1, 0], [-0.5, 0.5, 0.5], [0.5, 0.5, 0.5], [0.5, 0.5, -0.5], [-0.5, 0.5, -0.5]],
      [[0, -1, 0], [-0.5, -0.5, -0.5], [0.5, -0.5, -0.5], [0.5, -0.5, 0.5], [-0.5, -0.5, 0.5]],
      [[1, 0, 0], [0.5, -0.5, 0.5], [0.5, -0.5, -0.5], [0.5, 0.5, -0.5], [0.5, 0.5, 0.5]],
      [[-1, 0, 0], [-0.5, -0.5, -0.5], [-0.5, -0.5, 0.5], [-0.5, 0.5, 0.5], [-0.5, 0.5, -0.5]]
    ], tri = [];
    for (let [n, a, b, c, d] of faces) for (let v of [a, b, c, a, c, d]) tri.push(...v, ...n);
    let corners = [
      [-0.5, -0.5, -0.5],
      [0.5, -0.5, -0.5],
      [0.5, 0.5, -0.5],
      [-0.5, 0.5, -0.5],
      [-0.5, -0.5, 0.5],
      [0.5, -0.5, 0.5],
      [0.5, 0.5, 0.5],
      [-0.5, 0.5, 0.5]
    ], wire = [];
    for (let [i, j] of [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]])
      wire.push(...corners[i], 0, 1, 0, ...corners[j], 0, 1, 0);
    return { tri: new Float32Array(tri), wire: new Float32Array(wire) };
  }
  function buildSphere(latBands = 12, lonBands = 18) {
    let pts = [];
    for (let lat = 0; lat <= latBands; lat++) {
      let t = lat * Math.PI / latBands, st = Math.sin(t), ct = Math.cos(t);
      for (let lon = 0; lon <= lonBands; lon++) {
        let p = lon * TAU / lonBands, x = Math.cos(p) * st, y = ct, z = Math.sin(p) * st;
        pts.push([x * 0.5, y * 0.5, z * 0.5, x, y, z]);
      }
    }
    let v = [], s = lonBands + 1;
    for (let lat = 0; lat < latBands; lat++)
      for (let lon = 0; lon < lonBands; lon++) {
        let a = pts[lat * s + lon], b = pts[(lat + 1) * s + lon], c = pts[(lat + 1) * s + lon + 1], d = pts[lat * s + lon + 1];
        v.push(...a, ...b, ...c, ...a, ...c, ...d);
      }
    return new Float32Array(v);
  }
  function applyMat(m, p) {
    return [
      m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12],
      m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13],
      m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]
    ];
  }
  function rgba(c, k, a) {
    let ch = (v) => Math.round(clamp2(v * k, 0, 1) * 255);
    return `rgba(${ch(c[0])},${ch(c[1])},${ch(c[2])},${a})`;
  }
  function paintFallback(ctx, draws, vp, w, h) {
    ctx.fillStyle = PAPER, ctx.fillRect(0, 0, w, h);
    let polys = [];
    for (let d of draws) {
      let a = d.color[3] ?? 1;
      if (d.mesh === "sphere") {
        let c = projectPoint(vp, d.pos, w, h), e = projectPoint(vp, [d.pos[0], d.pos[1] + d.scale[1] / 2, d.pos[2]], w, h);
        if (c.z < -1) continue;
        polys.push({ z: c.z, circle: [c.sx, c.sy, Math.max(1.5, Math.hypot(e.sx - c.sx, e.sy - c.sy))], fill: rgba(d.color, 1, a) });
        continue;
      }
      if (d.mesh !== "box" && d.mesh !== "boxWire") continue;
      let m = mat4TRS(d.pos, d.rot, d.scale), pts = BOX_CORNERS.map((p) => projectPoint(vp, applyMat(m, p), w, h));
      if (!pts.some((p) => p.z < -1))
        for (let [idx, n] of BOX_FACES) {
          let q = idx.map((i) => pts[i]);
          if ((q[1].sx - q[0].sx) * (q[2].sy - q[0].sy) - (q[1].sy - q[0].sy) * (q[2].sx - q[0].sx) > 0 && d.mesh === "box") continue;
          let wn = applyMat(m, n).map((v, i) => v - m[12 + i]), nl = Math.hypot(...wn) || 1, shade = d.unlit ? 1 : 0.35 + 0.65 * Math.max(0, (wn[0] * LIGHT[0] + wn[1] * LIGHT[1] + wn[2] * LIGHT[2]) / nl), z = d.under ? 1 / 0 : q.reduce((s, p) => s + p.z, 0) / 4;
          d.mesh === "boxWire" ? polys.push({ z, pts: q, stroke: rgba(d.color, 1, a) }) : polys.push({ z, pts: q, fill: rgba(d.color, shade, a) });
        }
    }
    polys.sort((p, q) => q.z - p.z);
    for (let p of polys) {
      if (ctx.beginPath(), p.circle) ctx.arc(p.circle[0], p.circle[1], p.circle[2], 0, TAU);
      else {
        ctx.moveTo(p.pts[0].sx, p.pts[0].sy);
        for (let v of p.pts.slice(1)) ctx.lineTo(v.sx, v.sy);
        ctx.closePath();
      }
      p.fill && (ctx.fillStyle = p.fill, ctx.fill()), p.stroke && (ctx.strokeStyle = p.stroke, ctx.lineWidth = 1, ctx.stroke());
    }
  }
  function laneLayout(boxes, w, h, fromBottom) {
    let rows = [], placed = [];
    for (let b of [...boxes].sort((a, c) => a.ax - c.ax)) {
      let x = clamp2(b.ax - b.bw / 2, EDGE, w - b.bw - EDGE), r = rows.findIndex((right) => x >= right + GAP);
      r < 0 && (r = rows.length, rows.push(-1 / 0));
      let y = fromBottom ? h - EDGE - b.bh - r * (b.bh + GAP) : EDGE + r * (b.bh + GAP);
      y < EDGE || y + b.bh > h - EDGE || (rows[r] = x + b.bw, placed.push({ ...b, x, y }));
    }
    return placed;
  }
  function nearLayout(boxes, placed, w, h) {
    let cands = [[0, 0]];
    for (let s = 1; s <= 8; s++) {
      let dy = s * (boxes[0]?.bh + GAP);
      cands.push([0, -dy], [0, dy]), s <= 4 && cands.push([-s * 30, -dy / 2], [s * 30, -dy / 2], [-s * 30, dy / 2], [s * 30, dy / 2]);
    }
    for (let b of boxes) {
      let free = cands.map(([ox, oy]) => ({ x: clamp2(b.x + ox, EDGE, w - b.bw - EDGE), y: clamp2(b.y + oy, EDGE, h - b.bh - EDGE), bw: b.bw, bh: b.bh })).find((c) => !placed.some((p) => overlaps2(c, p)));
      free && placed.push({ ...b, x: free.x, y: free.y });
    }
    return placed;
  }
  function drawPill(hctx, lb, padX) {
    let cx = lb.x + lb.bw / 2, ey = lb.ay < lb.y ? lb.y : lb.ay > lb.y + lb.bh ? lb.y + lb.bh : lb.y + lb.bh / 2;
    Math.hypot(cx - lb.ax, ey - lb.ay) > 10 && (hctx.strokeStyle = lb.b, hctx.lineWidth = 1.2, hctx.beginPath(), hctx.moveTo(lb.ax, lb.ay), hctx.lineTo(cx, ey), hctx.stroke(), hctx.fillStyle = lb.b, hctx.beginPath(), hctx.arc(lb.ax, lb.ay, 2.5, 0, TAU), hctx.fill()), hctx.fillStyle = PILL, hctx.strokeStyle = lb.b, hctx.lineWidth = 1.5, hctx.beginPath(), hctx.roundRect ? hctx.roundRect(lb.x, lb.y, lb.bw, lb.bh, 6) : hctx.rect(lb.x, lb.y, lb.bw, lb.bh), hctx.fill(), hctx.stroke(), hctx.fillStyle = INK, hctx.fillText(lb.text, lb.x + padX, lb.y + lb.bh / 2 + 0.5, lb.bw - padX * 2);
  }
  function paintLabels(hctx, labels, vp, w, h) {
    let compact = w < 460;
    hctx.font = compact ? "700 10px Menlo, Consolas, monospace" : "700 11px Menlo, Consolas, monospace", hctx.textBaseline = "middle";
    let padX = compact ? 6 : 8, bh = compact ? 18 : 20, boxes = labels.map((lb) => ({ ...lb, pt: projectPoint(vp, lb.p, w, h) })).filter((x) => x.pt.visible).map((lb) => {
      let bw = Math.min(w - EDGE * 2, hctx.measureText(lb.text).width + padX * 2), ax = clamp2(lb.pt.sx, 10, w - 10), ay = clamp2(lb.pt.sy, 10, h - 10);
      return { ...lb, ax, ay, x: clamp2(ax - bw / 2, EDGE, w - bw - EDGE), y: clamp2(ay - bh / 2, EDGE, h - bh - EDGE), bw, bh };
    }), placed = [
      ...laneLayout(boxes.filter((b) => b.lane === "top"), w, h, !1),
      ...laneLayout(boxes.filter((b) => b.lane === "bottom"), w, h, !0)
    ].reduce((acc, b) => acc.some((p) => overlaps2(b, p)) ? acc : [...acc, b], []), loose = boxes.filter((b) => !b.lane).sort((a, b) => a.ay - b.ay || a.ax - b.ax);
    nearLayout(loose, placed, w, h);
    for (let lb of placed) drawPill(hctx, lb, padX);
    return placed.length;
  }
  function initGl(gl) {
    let compile = (type, src) => {
      let s = gl.createShader(type);
      return gl.shaderSource(s, src), gl.compileShader(s), s;
    }, prog = gl.createProgram();
    if (gl.attachShader(prog, compile(gl.VERTEX_SHADER, VS)), gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FS)), gl.linkProgram(prog), !gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    let loc = {};
    for (let a of ["aPos", "aNorm"]) loc[a] = gl.getAttribLocation(prog, a);
    for (let u of ["uModel", "uVP", "uColor", "uEmissive", "uEye", "uUnlit"]) loc[u] = gl.getUniformLocation(prog, u);
    let mk = (arr) => {
      let buf = gl.createBuffer();
      return gl.bindBuffer(gl.ARRAY_BUFFER, buf), gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW), { buf, count: arr.length / 6 };
    }, box = buildBox(), meshes = { box: mk(box.tri), boxWire: mk(box.wire), sphere: mk(buildSphere()) };
    return gl.enable(gl.DEPTH_TEST), gl.enable(gl.BLEND), { prog, loc, meshes };
  }
  function paintGl(gl, g, draws, vp, eye, canvas) {
    let { prog, loc, meshes } = g;
    gl.viewport(0, 0, canvas.width, canvas.height), gl.clearColor(0.98, 0.973, 0.957, 1), gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT), gl.useProgram(prog), gl.uniformMatrix4fv(loc.uVP, !1, vp), gl.uniform3fv(loc.uEye, new Float32Array(eye));
    let pass = (items, mask, add) => {
      gl.depthMask(mask), gl.blendFunc(gl.SRC_ALPHA, add ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
      for (let d of items) {
        let m = meshes[d.mesh];
        gl.bindBuffer(gl.ARRAY_BUFFER, m.buf), gl.enableVertexAttribArray(loc.aPos), gl.vertexAttribPointer(loc.aPos, 3, gl.FLOAT, !1, 24, 0), gl.enableVertexAttribArray(loc.aNorm), gl.vertexAttribPointer(loc.aNorm, 3, gl.FLOAT, !1, 24, 12), gl.uniformMatrix4fv(loc.uModel, !1, mat4TRS(d.pos, d.rot, d.scale)), gl.uniform4f(loc.uColor, d.color[0], d.color[1], d.color[2], d.color[3] ?? 1);
        let em = d.emissive || [0, 0, 0];
        gl.uniform3f(loc.uEmissive, em[0], em[1], em[2]), gl.uniform1f(loc.uUnlit, d.unlit ? 1 : 0), gl.drawArrays(d.mode === "lines" ? gl.LINES : gl.TRIANGLES, 0, m.count);
      }
    };
    pass(draws.filter((d) => !d.additive && (d.color[3] ?? 1) >= 0.99), !0, !1), pass(draws.filter((d) => d.additive || (d.color[3] ?? 1) < 0.99), !1, !1), gl.depthMask(!0);
  }
  function sceneApi() {
    let draws = [], labels = [];
    return {
      draws,
      labels,
      box: (pos, scale, color, o = {}) => draws.push({ mesh: "box", pos, rot: o.rot || [0, 0, 0], scale, color, ...o }),
      wire: (pos, scale, color, o = {}) => draws.push({ mesh: "boxWire", mode: "lines", pos, rot: [0, 0, 0], scale, color, unlit: !0, ...o }),
      sphere: (pos, r, color, o = {}) => draws.push({ mesh: "sphere", pos, rot: [0, 0, 0], scale: [r * 2, r * 2, r * 2], color, ...o }),
      label: (p, text, b, lane) => labels.push({ p, text, b, lane })
    };
  }
  function createStage(hostEl, cfg) {
    let el = (tag, cls, text) => {
      let n = document.createElement(tag);
      return cls && (n.className = cls), text && (n.textContent = text), n;
    }, P = cfg.prefix, wrap = el("div", "ivy3d-wrap " + P + "-wrap"), viewport = el("div", "ivy3d-viewport"), glCanvas = el("canvas", "ivy3d-gl");
    glCanvas.setAttribute("role", "img"), glCanvas.setAttribute("aria-label", cfg.ariaLabel);
    let hudCanvas = el("canvas", "ivy3d-hud");
    hudCanvas.setAttribute("aria-hidden", "true"), viewport.append(glCanvas, hudCanvas);
    let controls = el("div", "ivy3d-bar");
    controls.setAttribute("role", "group"), controls.setAttribute("aria-label", cfg.ariaLabel + " controls");
    let viewBar = el("div", "ivy3d-bar ivy3d-viewbar"), readout = el("p", "ivy3d-readout");
    readout.setAttribute("aria-live", "polite"), wrap.append(viewport, controls, viewBar, readout), hostEl.append(wrap);
    let home = { ...cfg.cam, target: [...cfg.cam.target] }, cam = { ...home, target: [...home.target] }, goal = { ...home, target: [...home.target] }, state = { ...cfg.state }, playing = !(typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches), clock = 0, last = 0, ctlButtons = cfg.controls.map((c) => {
      let b = el("button", "ivy3d-btn", c.label);
      return b.type = "button", b.addEventListener("click", () => {
        state = { ...state, ...c.apply(state) }, sync();
      }), controls.append(b), [b, c];
    }), playBtn = el("button", "ivy3d-btn", playing ? "Pause" : "Play");
    playBtn.type = "button", playBtn.addEventListener("click", () => {
      playing = !playing, playBtn.textContent = playing ? "Pause" : "Play";
    });
    let resetBtn = el("button", "ivy3d-btn", "Reset view");
    resetBtn.type = "button", resetBtn.addEventListener("click", () => {
      goal = { ...home, target: [...home.target] };
    });
    let hint = el("span", "ivy3d-hint", "Drag to orbit · scroll to zoom");
    viewBar.append(playBtn, resetBtn, hint);
    function sync() {
      for (let [b, c] of ctlButtons) c.pressed && b.setAttribute("aria-pressed", String(!!c.pressed(state)));
      readout.textContent = cfg.describe(state);
    }
    sync();
    let gl = /[?&]renderer=2d(&|$)/.test(location.search) ? null : glCanvas.getContext("webgl", { antialias: !0, alpha: !1 }), g = gl ? initGl(gl) : null, fallbackCtx = g ? null : glCanvas.getContext("2d");
    wrap.dataset.renderer = g ? "webgl" : "canvas2d";
    let hctx = hudCanvas.getContext("2d"), dragging = !1, lx = 0, ly = 0;
    glCanvas.addEventListener("pointerdown", (ev) => {
      dragging = !0, lx = ev.clientX, ly = ev.clientY, glCanvas.setPointerCapture(ev.pointerId);
    }), glCanvas.addEventListener("pointermove", (ev) => {
      dragging && (goal.yaw -= (ev.clientX - lx) * 85e-4, goal.pitch = clamp2(goal.pitch + (ev.clientY - ly) * 7e-3, 0.08, 1.45), lx = ev.clientX, ly = ev.clientY);
    });
    let end = () => {
      dragging = !1;
    };
    glCanvas.addEventListener("pointerup", end), glCanvas.addEventListener("pointercancel", end), glCanvas.addEventListener("wheel", (ev) => {
      ev.preventDefault(), goal.dist = clamp2(goal.dist + ev.deltaY * 6e-3, home.dist * 0.55, home.dist * 1.6);
    }, { passive: !1 });
    let raf = 0, frame = (now) => {
      let dt = last ? Math.min(0.1, (now - last) / 1e3) : 0;
      last = now, playing && (clock += dt);
      let rect = viewport.getBoundingClientRect(), w = Math.max(240, Math.round(rect.width || 560)), h = Math.max(200, Math.round(rect.height || 300)), dpr = Math.min(2, window.devicePixelRatio || 1);
      (glCanvas.width !== Math.round(w * dpr) || glCanvas.height !== Math.round(h * dpr)) && (glCanvas.width = hudCanvas.width = Math.round(w * dpr), glCanvas.height = hudCanvas.height = Math.round(h * dpr)), cam.yaw = lerp(cam.yaw, goal.yaw, 0.12), cam.pitch = lerp(cam.pitch, goal.pitch, 0.12), cam.dist = lerp(cam.dist, goal.dist, 0.12);
      let cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch), eye = [cam.target[0] + cam.dist * cp * Math.sin(cam.yaw), cam.target[1] + cam.dist * sp, cam.target[2] + cam.dist * cp * Math.cos(cam.yaw)], fit = w / h < 1.25 ? 1.25 / (w / h) : 1, vp = mat4Multiply(mat4Perspective(Math.min(80, 40 * fit) * Math.PI / 180, w / h, 0.1, 80), mat4LookAt(eye, cam.target)), api = sceneApi(), next = cfg.scene(clock, state, api, playing ? dt : 0);
      next && (state = { ...state, ...next }), g ? paintGl(gl, g, api.draws, vp, eye, glCanvas) : fallbackCtx && (fallbackCtx.setTransform(dpr, 0, 0, dpr, 0, 0), paintFallback(fallbackCtx, api.draws, vp, w, h)), hctx && (hctx.setTransform(dpr, 0, 0, dpr, 0, 0), hctx.clearRect(0, 0, w, h), wrap.dataset.labels = String(paintLabels(hctx, api.labels, vp, w, h)), wrap.dataset.labelsWanted = String(api.labels.length)), raf = requestAnimationFrame(frame);
    };
    return raf = requestAnimationFrame(frame), {
      element: wrap,
      get state() {
        return { ...state };
      },
      update(partial) {
        state = { ...state, ...partial }, sync();
      },
      destroy() {
        raf && cancelAnimationFrame(raf), raf = 0, wrap.remove();
      }
    };
  }
  function advanceFrame(sim, frameDt) {
    let { acc, prev, curr } = sim;
    acc += frameDt;
    let ticks = 0;
    for (; acc >= TICK - 1e-9; )
      prev = curr, curr += STEP, acc -= TICK, ticks++;
    return curr > 3.6 && (prev -= 7.2, curr -= 7.2), { acc, prev, curr, ticks, alpha: acc / TICK };
  }
  function stepClock(s, dt) {
    let { sim, wait, hitch, lastTicks, lastLen } = s;
    wait += dt * (s.slow ? 0.2 : 1);
    let len = hitch ? HITCH : 1 / s.hz;
    for (; wait >= len; )
      wait -= len, sim = advanceFrame(sim, len), lastTicks = sim.ticks, lastLen = len, hitch = !1, len = 1 / s.hz;
    return { sim, wait, hitch, lastTicks, lastLen };
  }
  function drawPhase(t, s, api, dt) {
    let next = stepClock(s, dt), { sim } = next;
    api.box([0, -1.25, 0.4], [9.4, 0.12, 4.6], [...COL.deck, 1], { under: !0 });
    let fill = clamp2(sim.acc / TICK, 0, 1);
    api.wire([-4.1, -0.15, -1.2], [0.9, 2.1, 0.9], [...COL.acc, 0.95]), api.box([-4.1, -1.15 + fill, -1.2], [0.8, Math.max(0.03, fill * 2), 0.8], [...COL.acc, 0.85], { emissive: [0.25, 0.12, 0] }), api.box([-4.1, 0.92, -1.2], [1.05, 0.03, 1.05], [...COL.bad, 0.9], { unlit: !0 });
    let lanes = [[-0.2, COL.tick, sim.curr], [1.4, COL.smooth, lerp(sim.prev, sim.curr, sim.alpha)]];
    for (let [z, c, x] of lanes) {
      api.box([0, -1.08, z], [8, 0.06, 0.7], [0.94, 0.93, 0.9, 1], { under: !0 });
      for (let k = -12; k <= 12; k++) api.box([k * STEP, -1.03, z + 0.36], [0.03, 0.02, 0.06], [...COL.ghost, 0.7], { unlit: !0, under: !0 });
      api.box([x, -0.72, z], [0.5, 0.66, 0.5], [...c, 1], { emissive: [c[0] * 0.15, c[1] * 0.15, c[2] * 0.15] });
    }
    api.wire([sim.prev, -0.72, 1.4], [0.52, 0.68, 0.52], [...COL.ghost, 0.55]), api.wire([sim.curr, -0.72, 1.4], [0.52, 0.68, 0.52], [...COL.ghost, 0.55]);
    let ms = (v) => (v * 1e3).toFixed(1);
    api.label([-4.1, 1.35, -1.2], `Accumulator ${ms(sim.acc)} / 33.3 ms`, CSS.acc), api.label([2.6, 0.2, -0.2], "Drawn at last tick", CSS.tick), api.label([2.6, 0.2, 1.4], `Drawn between ticks · alpha ${sim.alpha.toFixed(2)}`, CSS.smooth);
    let many = next.lastTicks > 1;
    return api.label([0, 1.5, -1.2], `Last frame ${ms(next.lastLen)} ms → ${next.lastTicks} tick${next.lastTicks === 1 ? "" : "s"}`, many ? CSS.bad : CSS.tick), next;
  }
  function mountFixedStep3dStage(hostEl, opts = {}) {
    let hz = (v) => ({ label: v + " Hz screen", pressed: (s) => s.hz === v, apply: () => ({ hz: v }) });
    return createStage(hostEl, {
      prefix: "fp3d",
      ariaLabel: "3D timing stage: an accumulator tank fills with screen time and releases fixed game ticks",
      cam: { yaw: 0.28, pitch: 0.5, dist: 10.4, target: [-0.2, -0.3, 0.2] },
      state: { hz: 60, slow: !0, hitch: !1, wait: 0, lastTicks: 0, lastLen: 1 / 60, sim: { acc: 0, prev: -3, curr: -3, ticks: 0, alpha: 0 }, ...opts },
      controls: [
        hz(30),
        hz(60),
        hz(144),
        { label: "Hitch: one 110 ms frame", apply: () => ({ hitch: !0 }) },
        { label: "Slow motion", pressed: (s) => s.slow, apply: (s) => ({ slow: !s.slow }) }
      ],
      scene: drawPhase,
      describe(s) {
        let per = (30 / s.hz).toFixed(2);
        return `The game always moves Kettle in ticks of 1/30 s (33.3 ms). A ${s.hz} Hz screen adds ${(1e3 / s.hz).toFixed(1)} ms per drawn frame, about ${per} ticks' worth, to the accumulator. Each time it holds a full 33.3 ms, one tick runs and 33.3 ms is taken out. The blue block jumps tick to tick; the green block is drawn the leftover fraction (alpha) of the way from the previous tick to the latest one, so it glides without changing the game. A hitch drops 110 ms in at once: three ticks run back to back, the same three a smooth screen would have run.${s.slow ? " Slow motion runs the clock at one fifth speed." : ""}`;
      }
    });
  }
  var TAU, clamp2, lerp, VS, FS, BOX_CORNERS, BOX_FACES, LIGHT, PAPER, PILL, INK, GAP, EDGE, overlaps2, TICK, STEP, HITCH, COL, CSS, init_d_stage = __esm({
    "3d-stage.js"() {
      TAU = Math.PI * 2, clamp2 = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), lerp = (a, b, t) => a + (b - a) * t;
      VS = `
attribute vec3 aPos;
attribute vec3 aNorm;
uniform mat4 uModel;
uniform mat4 uVP;
varying vec3 vWP;
varying vec3 vWN;
void main() {
  vec4 wp = uModel * vec4(aPos, 1.0);
  vWP = wp.xyz;
  vWN = mat3(uModel) * aNorm;
  gl_Position = uVP * wp;
}`, FS = `
precision mediump float;
uniform vec4 uColor;
uniform vec3 uEmissive;
uniform vec3 uEye;
uniform float uUnlit;
varying vec3 vWP;
varying vec3 vWN;
void main() {
  if (uUnlit > 0.5) { gl_FragColor = vec4(uColor.rgb + uEmissive, uColor.a); return; }
  vec3 N = normalize(vWN);
  vec3 V = normalize(uEye - vWP);
  vec3 L = normalize(vec3(5.0, 9.0, 6.0));
  float diff = max(dot(N, L), 0.0);
  float spec = pow(max(dot(N, normalize(L + V)), 0.0), 34.0) * 0.65;
  float rim = pow(1.0 - max(dot(N, V), 0.0), 2.6) * 0.45;
  vec3 col = uColor.rgb * (0.3 + 0.7 * diff) + vec3(0.95, 0.98, 1.0) * spec + (uColor.rgb + 0.3) * rim + uEmissive;
  gl_FragColor = vec4(col, uColor.a);
}`, BOX_CORNERS = [
        [-0.5, -0.5, -0.5],
        [0.5, -0.5, -0.5],
        [0.5, 0.5, -0.5],
        [-0.5, 0.5, -0.5],
        [-0.5, -0.5, 0.5],
        [0.5, -0.5, 0.5],
        [0.5, 0.5, 0.5],
        [-0.5, 0.5, 0.5]
      ], BOX_FACES = [
        [[4, 5, 6, 7], [0, 0, 1]],
        [[1, 0, 3, 2], [0, 0, -1]],
        [[3, 7, 6, 2], [0, 1, 0]],
        [[0, 1, 5, 4], [0, -1, 0]],
        [[5, 1, 2, 6], [1, 0, 0]],
        [[0, 4, 7, 3], [-1, 0, 0]]
      ], LIGHT = (() => {
        let l = Math.hypot(5, 9, 6);
        return [5 / l, 9 / l, 6 / l];
      })();
      PAPER = "#FAF8F4", PILL = "#ffffff", INK = "#1f2328", GAP = 6, EDGE = 8;
      overlaps2 = (r1, r2) => r1.x < r2.x + r2.bw + GAP && r1.x + r1.bw + GAP > r2.x && r1.y < r2.y + r2.bh + GAP && r1.y + r1.bh + GAP > r2.y;
      TICK = 1 / 30, STEP = 0.3, HITCH = 0.11, COL = { tick: [0.23, 0.51, 0.96], smooth: [0.06, 0.72, 0.51], acc: [0.92, 0.58, 0.06], bad: [0.88, 0.17, 0.18], deck: [0.86, 0.84, 0.8], ghost: [0.45, 0.5, 0.58] }, CSS = { tick: "#2563eb", smooth: "#059669", acc: "#d97706", bad: "#dc2626" };
    }
  });

  // ../game/core.mjs
  var RAM_SIZE = 32, ADDR = {
    FRAME: 0,
    // u16: frames played
    X: 2,
    // u16: left edge, sub-pixels
    Y: 4,
    // u16: top edge, sub-pixels
    VX: 6,
    // s16: horizontal speed
    VY: 8,
    // s16: vertical speed, down is positive
    FLAGS: 10,
    // bit 0: standing on ground; bit 1: jump was held last frame
    RNG: 11,
    // u16: the random generator's state
    COUNT: 13,
    // gems held
    SLOTS: 14,
    // four item slots, 0x0e to 0x11
    DONE: 18,
    // non-zero once the level is complete
    DEAD: 19,
    // 1 once Kettle has touched spikes or fallen out
    DROP: 20,
    // which of the level's drop places the bell chose; 255 before it rings
    BELL: 21,
    // 1 once the bell has rung
    TAKEN: 22
    // bit i set once gem i is collected
  }, GROUND = 1, HELD = 2, WALK_MAX = 24, ACCEL = 8, FRICTION = 8, AIR_ACCEL = 8, BELT = 8, RUN = 32, BOOST = 8, JUMP = 72, CUT = 16, GRAVITY = 8, FALL_MAX = 64, VX_CAP = 96, VERSIONS = ["1.0", "1.1"], u16 = (ram, a) => ram[a] | ram[a + 1] << 8, s16 = (ram, a) => {
    let v = u16(ram, a);
    return v & 32768 ? v - 65536 : v;
  }, put16 = (ram, a, v) => {
    ram[a] = v & 255, ram[a + 1] = v >> 8 & 255;
  };
  function parseLevel(text) {
    let [head, body] = text.replace(/\r/g, "").split(`
---
`);
    if (body === void 0) throw new Error('a level needs a "---" line between its header and its rows');
    let info = Object.fromEntries(head.split(`
`).filter((l) => l.trim()).map((l) => {
      let at = l.indexOf(":");
      return [l.slice(0, at).trim(), l.slice(at + 1).trim()];
    })), rows = body.split(`
`).map((r) => r.trim()).filter(Boolean), w = rows[0].length;
    if (rows.some((r) => r.length !== w)) throw new Error("every row of a level must be the same length");
    let start = null, gems = [], tiles = rows.map((r, ty) => [...r].map((c, tx) => c === "S" ? (start = { tx, ty }, ".") : c === "g" ? (gems.push({ tx, ty }), ".") : c));
    if (!start) throw new Error("a level needs a start tile S");
    let drop = info.drop ? info.drop.split(/\s+/) : null, level = {
      name: info.name ?? "untitled",
      par: info.par ? Number(info.par) : null,
      seed: info.seed ? Number(info.seed) : 1,
      w,
      h: rows.length,
      tiles,
      start,
      gems,
      dropKind: drop ? drop[0] : null,
      dropRow: drop ? Number(drop[1]) : -1,
      dropCols: drop ? drop[2].split(",").map(Number) : []
    };
    return deepFreeze(level);
  }
  function deepFreeze(o) {
    return Object.values(o).forEach((v) => {
      v && typeof v == "object" && deepFreeze(v);
    }), Object.freeze(o);
  }
  function newState(level, version = "1.0") {
    if (!VERSIONS.includes(version)) throw new Error(`unknown game version ${version}; there are ${VERSIONS.join(" and ")}`);
    let ram = new Uint8Array(RAM_SIZE);
    return put16(ram, ADDR.X, level.start.tx * 128 + 32 / 2), put16(ram, ADDR.Y, (level.start.ty + 1) * 128 - 128), put16(ram, ADDR.RNG, level.seed), ram[ADDR.FLAGS] = GROUND, ram[ADDR.DROP] = 255, { ram, level, version };
  }
  function nextRandom(ram) {
    let x = u16(ram, ADDR.RNG);
    return x ^= x << 7 & 65535, x ^= x >> 9, x ^= x << 8 & 65535, put16(ram, ADDR.RNG, x), x;
  }
  var dropActive = (st, kind) => st.level.dropKind === kind && st.ram[ADDR.DROP] !== 255;
  function tileAt(st, px2, py) {
    let tx = Math.floor(px2 / 128), ty = Math.floor(py / 128), lv = st.level;
    return tx < 0 || tx >= lv.w || ty < 0 ? "#" : ty >= lv.h ? "." : dropActive(st, "block") && tx === lv.dropCols[st.ram[ADDR.DROP]] && ty === lv.dropRow ? "#" : lv.tiles[ty][tx];
  }
  var solid = (c) => c === "#" || c === "B" || c === ">" || c === "<";
  function moveX(st, vx) {
    let ram = st.ram, x = u16(ram, ADDR.X) + vx, y = u16(ram, ADDR.Y);
    if (vx !== 0) {
      let edge = vx > 0 ? x + 96 - 1 : x;
      if (solid(tileAt(st, edge, y)) || solid(tileAt(st, edge, y + 128 - 1))) {
        let col = Math.floor(edge / 128), farSide = (vx > 0 ? edge - col * 128 + 1 : (col + 1) * 128 - edge) > 128 / 2;
        vx > 0 ? x = farSide ? (col + 1) * 128 : col * 128 - 96 : x = farSide ? col * 128 - 96 : (col + 1) * 128, farSide || put16(ram, ADDR.VX, 0);
      }
    }
    put16(ram, ADDR.X, x);
  }
  function moveY(st, vy) {
    let ram = st.ram, x = u16(ram, ADDR.X), y = u16(ram, ADDR.Y) + vy;
    if (ram[ADDR.FLAGS] &= ~GROUND, vy > 0) {
      let foot = y + 128 - 1;
      (solid(tileAt(st, x, foot)) || solid(tileAt(st, x + 96 - 1, foot))) && (y = Math.floor(foot / 128) * 128 - 128, put16(ram, ADDR.VY, 0), ram[ADDR.FLAGS] |= GROUND);
    } else vy < 0 && (solid(tileAt(st, x, y)) || solid(tileAt(st, x + 96 - 1, y))) && (tileAt(st, x + 96 / 2, y) === "B" && !ram[ADDR.BELL] && ringBell(st), y = (Math.floor(y / 128) + 1) * 128, put16(ram, ADDR.VY, 0));
    put16(ram, ADDR.Y, y);
  }
  function ringBell(st) {
    let ram = st.ram;
    ram[ADDR.BELL] = 1;
    let n = st.level.dropCols.length;
    n && (ram[ADDR.DROP] = nextRandom(ram) % n);
  }
  function overlaps(x, y, tx, ty) {
    let gx = tx * 128, gy = ty * 128;
    return !(x + 96 <= gx || x >= gx + 128 || y + 128 <= gy || y >= gy + 128);
  }
  function touch(st) {
    let ram = st.ram, x = u16(ram, ADDR.X), y = u16(ram, ADDR.Y);
    for (let [px2, py] of [[x, y], [x + 96 - 1, y], [x, y + 128 - 1], [x + 96 - 1, y + 128 - 1]]) {
      let c = tileAt(st, px2, py);
      c === "^" && (ram[ADDR.DEAD] = 1), c === "F" && (ram[ADDR.DONE] = 1);
    }
    let gems = st.level.gems.slice();
    dropActive(st, "gem") && gems.push({ tx: st.level.dropCols[ram[ADDR.DROP]], ty: st.level.dropRow });
    let room = ram[ADDR.COUNT] < 4;
    gems.forEach((g, i) => {
      !room || ram[ADDR.TAKEN] & 1 << i || !overlaps(x, y, g.tx, g.ty) || (ram[ADDR.TAKEN] |= 1 << i, ram[ADDR.SLOTS + ram[ADDR.COUNT]] = i + 1, ram[ADDR.COUNT] += 1);
    });
  }
  function step(st, input) {
    let ram = st.ram;
    if (ram[ADDR.DONE] || ram[ADDR.DEAD]) return st;
    let dir = (input & 2 ? 1 : 0) - (input & 1 ? 1 : 0), jump = (input & 4) !== 0, vx = s16(ram, ADDR.VX), vy = s16(ram, ADDR.VY), ground = (ram[ADDR.FLAGS] & GROUND) !== 0, held = (ram[ADDR.FLAGS] & HELD) !== 0;
    if (nextRandom(ram), ground && jump && !held)
      vy = -JUMP, Math.abs(vx) >= RUN && Math.sign(vx) === dir && (vx += dir * BOOST), nextRandom(ram);
    else if (ground) {
      Math.abs(vx) > WALK_MAX && (vx = Math.sign(vx) * WALK_MAX), dir !== 0 ? (vx += dir * ACCEL, Math.abs(vx) > WALK_MAX && (vx = Math.sign(vx) * WALK_MAX)) : vx = Math.abs(vx) <= FRICTION ? 0 : vx - Math.sign(vx) * FRICTION;
      let under = tileAt(st, u16(ram, ADDR.X) + 96 / 2, u16(ram, ADDR.Y) + 128);
      under === ">" && (vx += BELT), under === "<" && (vx -= BELT);
    } else dir !== 0 && dir * vx < WALK_MAX && (vx = dir * Math.min(dir * vx + AIR_ACCEL, WALK_MAX));
    return !jump && vy < -CUT && (vy = -CUT), vy = Math.min(vy + GRAVITY, FALL_MAX), vx = Math.max(-VX_CAP, Math.min(VX_CAP, vx)), put16(ram, ADDR.VX, vx), put16(ram, ADDR.VY, vy), ram[ADDR.FLAGS] = ram[ADDR.FLAGS] & ~HELD | (jump ? HELD : 0), st.version === "1.1" ? (moveY(st, vy), moveX(st, vx)) : (moveX(st, vx), moveY(st, vy)), touch(st), put16(ram, ADDR.FRAME, u16(ram, ADDR.FRAME) + 1), u16(ram, ADDR.Y) > st.level.h * 128 && (ram[ADDR.DEAD] = 1), st;
  }

  // ../game/draw.mjs
  var u162 = (ram, a) => ram[a] | ram[a + 1] << 8, clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), PAL = {
    stone: "#d2c9b8",
    stoneDark: "#bdb3a0",
    grass: "#86ad6e",
    grassDark: "#6b9455",
    belt: "#4c5566",
    beltEdge: "#363d4a",
    chevron: "#f4f7fb",
    brass: "#d49a26",
    brassDark: "#8e6312",
    plate: "#f6e7bf",
    rungPlate: "#ebe5d8",
    rungBell: "#cbbfa3",
    spike: "#b8402c",
    spikeLight: "#de7a5f",
    flagPole: "#6b5a45",
    flag: "#2b8a5e",
    gem: "#1b9c9f",
    gemLight: "#9be7e2",
    gemDark: "#0d6468",
    crate: "#b67a42",
    crateDark: "#7a4c22",
    copper: "#c96f3b"
  };
  function drawStone(g, x, y, info) {
    g.fillStyle = PAL.stone, g.fillRect(x, y, 8, 8), g.fillStyle = PAL.stoneDark, g.fillRect(x, y + 7.4, 8, 0.6), g.fillRect(x, y + 3.7, 8, 0.5), g.fillRect(x + (info.odd ? 2 : 6), y + 4, 0.5, 3.5), g.fillRect(x + (info.odd ? 6 : 2), y, 0.5, 3.7), info.grass && (g.fillStyle = PAL.grass, g.fillRect(x, y, 8, 1.7), g.fillStyle = PAL.grassDark, g.fillRect(x, y + 1.7, 8, 0.4));
  }
  function drawBelt(g, x, y, info) {
    let dir = info.tile === ">" ? 1 : -1;
    g.fillStyle = PAL.belt, g.fillRect(x, y, 8, 8), g.fillStyle = PAL.beltEdge, g.fillRect(x, y, 8, 1), g.fillRect(x, y + 7, 8, 1), g.save(), g.beginPath(), g.rect(x, y + 1, 8, 6), g.clip(), g.strokeStyle = PAL.chevron, g.lineWidth = 1.3, g.lineJoin = "miter";
    let phase = (info.frame * 0.5 * dir % 4 + 4) % 4;
    for (let cx = x - 4 + phase; cx < x + 12; cx += 4)
      g.beginPath(), g.moveTo(cx - 1.2 * dir, y + 2), g.lineTo(cx + 1.2 * dir, y + 4), g.lineTo(cx - 1.2 * dir, y + 6), g.stroke();
    g.restore();
  }
  function drawBell(g, x, y, info) {
    g.fillStyle = info.rung ? PAL.rungPlate : PAL.plate, g.fillRect(x, y, 8, 8), g.strokeStyle = info.rung ? PAL.rungBell : PAL.brassDark, g.lineWidth = 0.6, g.strokeRect(x + 0.3, y + 0.3, 7.4, 7.4), g.fillStyle = info.rung ? PAL.rungBell : PAL.brass, g.beginPath(), g.moveTo(x + 1.3, y + 6.2), g.quadraticCurveTo(x + 2.4, y + 5.4, x + 2.4, y + 3.6), g.quadraticCurveTo(x + 4, y + 0.6, x + 5.6, y + 3.6), g.quadraticCurveTo(x + 5.6, y + 5.4, x + 6.7, y + 6.2), g.closePath(), g.fill(), g.fillRect(x + 3.6, y + 1.1, 0.8, 0.8), g.fillStyle = info.rung ? PAL.rungBell : PAL.brassDark, g.beginPath(), g.arc(x + 4, y + 6.7, 0.75, 0, 7), g.fill();
  }
  function drawSpikes(g, x, y) {
    for (let i = 0; i < 3; i++) {
      let sx = x + i * 8 / 3;
      g.fillStyle = PAL.spike, g.beginPath(), g.moveTo(sx, y + 8), g.lineTo(sx + 4 / 3, y + 2), g.lineTo(sx + 8 / 3, y + 8), g.fill(), g.fillStyle = PAL.spikeLight, g.beginPath(), g.moveTo(sx + 0.5, y + 8), g.lineTo(sx + 4 / 3, y + 3.6), g.lineTo(sx + 4 / 3, y + 8), g.fill();
    }
  }
  function drawFlag(g, x, y) {
    g.fillStyle = PAL.flagPole, g.fillRect(x + 1.6, y + 0.4, 0.9, 7.6), g.fillRect(x + 0.8, y + 7.3, 2.5, 0.7), g.fillStyle = PAL.flag, g.beginPath(), g.moveTo(x + 2.5, y + 0.6), g.lineTo(x + 7.6, y + 2.5), g.lineTo(x + 2.5, y + 4.4), g.fill();
  }
  function drawGem(g, x, y) {
    g.fillStyle = PAL.gemDark, g.beginPath(), g.moveTo(x + 4, y + 1.2), g.lineTo(x + 6.8, y + 4), g.lineTo(x + 4, y + 6.8), g.lineTo(x + 1.2, y + 4), g.fill(), g.fillStyle = PAL.gem, g.beginPath(), g.moveTo(x + 4, y + 1.9), g.lineTo(x + 6.1, y + 4), g.lineTo(x + 4, y + 6.1), g.lineTo(x + 1.9, y + 4), g.fill(), g.fillStyle = PAL.gemLight, g.beginPath(), g.moveTo(x + 4, y + 1.9), g.lineTo(x + 4, y + 4), g.lineTo(x + 1.9, y + 4), g.fill();
  }
  function drawCrate(g, x, y) {
    g.fillStyle = PAL.crateDark, g.fillRect(x, y, 8, 8), g.fillStyle = PAL.crate, g.fillRect(x + 0.8, y + 0.8, 6.4, 6.4), g.strokeStyle = PAL.crateDark, g.lineWidth = 0.8, g.beginPath(), g.moveTo(x + 1, y + 1), g.lineTo(x + 7, y + 7), g.moveTo(x + 7, y + 1), g.lineTo(x + 1, y + 7), g.stroke();
  }
  function drawDropPlace(g, x, y, info) {
    g.strokeStyle = info.kind === "gem" ? PAL.gem : PAL.crate, g.lineWidth = 0.6, g.setLineDash([1, 1]), g.strokeRect(x + 0.5, y + 0.5, 7, 7), g.setLineDash([]);
  }
  function drawKettle(g, x, y, info) {
    let face = info.face;
    g.save(), info.dead && (g.globalAlpha = 0.45), g.fillStyle = "#a9542a";
    let sx = face > 0 ? x + 5.6 : x + 0.4;
    g.beginPath(), g.moveTo(sx, y + 4), g.lineTo(sx + 2 * face, y + 2.6), g.lineTo(sx + 2.3 * face, y + 3.3), g.lineTo(sx, y + 5.4), g.fill(), g.fillStyle = PAL.copper, g.beginPath(), g.roundRect(x, y + 2.4, 6, 5.6, [1.2, 1.2, 2, 2]), g.fill(), g.fillStyle = "#e8a77a", g.fillRect(face > 0 ? x + 1 : x + 4, y + 3.2, 1, 3), g.fillStyle = "#8f4723", g.fillRect(x + 0.8, y + 1.6, 4.4, 1), g.fillRect(x + 2.4, y + 0.6, 1.2, 1), g.fillStyle = "#24211c", g.fillRect(face > 0 ? x + 3.6 : x + 1.5, y + 4, 0.9, 1.1), g.fillStyle = "#5e3a22", g.fillRect(x + 0.6, y + 7.6, 1.6, 0.4), g.fillRect(x + 3.8, y + 7.6, 1.6, 0.4), g.restore();
  }
  var TILE_ART = { "#": drawStone, ">": drawBelt, "<": drawBelt, B: drawBell, "^": drawSpikes, F: drawFlag };
  function drawBackdrop(g, camX, w, h) {
    let sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#e6eff2"), sky.addColorStop(1, "#fbf8f1"), g.fillStyle = sky, g.fillRect(camX, 0, w, h), g.fillStyle = "#dde7e3", g.fillRect(camX, h - 12, w, 12);
    let first = Math.floor(camX * 0.6 / 48) - 1;
    for (let i = first; i < first + w / 48 + 3; i++)
      g.beginPath(), g.ellipse(i * 48 + camX * 0.4, h - 12, 40, 34, 0, Math.PI, 0), g.fill();
  }
  function drawTiles(g, lv, ram, camX, tiles) {
    let t0 = Math.max(0, Math.floor(camX / 8)), t1 = Math.min(lv.w, t0 + tiles + 1), info = { frame: u162(ram, ADDR.FRAME), rung: ram[ADDR.BELL] !== 0 };
    for (let ty = 0; ty < lv.h; ty++)
      for (let tx = t0; tx < t1; tx++) {
        let tile = lv.tiles[ty][tx], art = TILE_ART[tile];
        if (!art) continue;
        let above = ty > 0 ? lv.tiles[ty - 1][tx] : "#";
        art(g, tx * 8, ty * 8, { ...info, tile, odd: ty % 2 === 1, grass: !"#<>^".includes(above) });
      }
  }
  function drawItems(g, lv, ram) {
    if (lv.gems.forEach((gem, i) => {
      ram[ADDR.TAKEN] & 1 << i || drawGem(g, gem.tx * 8, gem.ty * 8);
    }), !lv.dropKind) return;
    let drop = ram[ADDR.DROP];
    if (lv.dropCols.forEach((col, i) => {
      i !== drop && drawDropPlace(g, col * 8, lv.dropRow * 8, { kind: lv.dropKind }), g.fillStyle = PAL.crate, g.font = "5px system-ui, sans-serif", g.textAlign = "center", g.fillText(String(i), col * 8 + 4, lv.dropRow * 8 - 1.5);
    }), drop === 255) return;
    let x = lv.dropCols[drop] * 8, y = lv.dropRow * 8;
    lv.dropKind === "block" && drawCrate(g, x, y);
    let taken = ram[ADDR.TAKEN] & 1 << lv.gems.length;
    lv.dropKind === "gem" && !taken && drawGem(g, x, y);
  }
  function drawWorld(g, { level, ram, k, tiles, face = 1, camX = null }) {
    let viewW = tiles * 8, levelW = level.w * 8, h = level.h * 8, kx = u162(ram, ADDR.X) / 16, ky = u162(ram, ADDR.Y) / 16, cam = camX ?? Math.round(clamp(kx + 3 - viewW * 0.42, 0, levelW - viewW) * k) / k;
    return g.setTransform(k, 0, 0, k, -cam * k, 0), drawBackdrop(g, cam, viewW, h), drawTiles(g, level, ram, cam, tiles), drawItems(g, level, ram), drawKettle(g, kx, ky, { face, dead: ram[ADDR.DEAD] !== 0 }), cam;
  }

  // data.mjs
  var LEVEL1 = `name: Level 1
par: 120
---
##########################
#........................#
#........................#
#........................#
#........................#
#................##...F..#
#.........##.....##..###.#
#S...##...##.............#
######^^^^##^^^^#####^^^##
##########################
`, LEVEL2 = `name: Level 2
par: 100
---
################################################
#..............................................#
#..............................................#
#..............................................#
#..............................................#
#...........................######.............#
#.................................#............#
#.....................####........#............#
#.................................#............#
#...........................####..#............#
#.................................#............#
#......................####.......#...F........#
#S................................#..###.......#
###>>>>>>>######################################
################################################
`, WALL = { level: "level2", from: 63, ram: [63, 0, 160, 15, 152, 5, 96, 0, 16, 0, 2, 245, 249, 0, 0, 0, 0, 0, 0, 0, 255, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], inputs: [5, 4, 5, 0, 4], runFrames: 70 };

  // <stdin>
  var $ = (id) => document.getElementById(id), u163 = (ram, a) => ram[a] | ram[a + 1] << 8, s162 = (ram, a) => {
    let v = u163(ram, a);
    return v & 32768 ? v - 65536 : v;
  }, px = (sub) => String(Math.round(sub / 16 * 100) / 100), buttons = (i) => `${i & 1 ? "L" : "."}${i & 2 ? "R" : "."}${i & 4 ? "J" : "."}`, TILES = 24, HAS_WALL = $("wall") !== null, HAS_PAR = $("par") !== null;
  function sizeCanvas(cv, level) {
    let css = cv.clientWidth || 340, k = Math.max(2, Math.ceil(css * (window.devicePixelRatio || 1) / (TILES * 8)));
    return cv.width = TILES * 8 * k, cv.height = level.h * 8 * k, k;
  }
  var faceOf = (ram, last) => {
    let vx = s162(ram, ADDR.VX);
    return vx ? Math.sign(vx) : last;
  }, wallLevel = parseLevel(LEVEL2), wall = { states: [], f: 0, guess: null };
  {
    let s = { ram: Uint8Array.from(WALL.ram), level: wallLevel, version: "1.0" };
    wall.states.push(s.ram.slice());
    for (let input of WALL.inputs)
      step(s, input), wall.states.push(s.ram.slice());
  }
  var flagRow = wallLevel.tiles.findIndex((row) => row.includes("F")), wallCol = wallLevel.tiles[flagRow].indexOf("F");
  for (; wallLevel.tiles[flagRow][wallCol] !== "#"; ) wallCol--;
  var wallX = wallCol * 8, wallCam = Math.max(0, wallX + 8 - TILES * 8 * 0.62), throughAt = wall.states.findIndex((ram, i) => i > 0 && u163(wall.states[i - 1], ADDR.X) / 16 + 6 <= wallX && u163(ram, ADDR.X) / 16 >= wallX + 8);
  function drawWall() {
    let cv = $("wall-canvas"), g = cv.getContext("2d"), k = sizeCanvas(cv, wallLevel), ram = wall.states[wall.f];
    drawWorld(g, { level: wallLevel, ram, k, tiles: TILES, face: 1, camX: wallCam });
    let x = u163(ram, ADDR.X) / 16;
    cv.setAttribute("aria-label", `Level 2, frame ${WALL.from + wall.f}: Kettle's left edge at x ${px(u163(ram, ADDR.X))}, ${x + 6 <= wallX ? "left of" : x >= wallX + 8 ? "right of" : "inside"} the wall at x ${wallX} to ${wallX + 7}.`);
  }
  function renderWallRows() {
    let body = $("wall-rows");
    body.textContent = "";
    for (let i = 0; i <= wall.f; i++) {
      let ram = wall.states[i], tr = document.createElement("tr");
      i === throughAt && (tr.className = "hit");
      let cells = [WALL.from + i, i ? buttons(WALL.inputs[i - 1]) : "start", px(u163(ram, ADDR.X)), px(s162(ram, ADDR.VX))];
      for (let c of cells) {
        let td = document.createElement("td");
        td.textContent = c, tr.append(td);
      }
      body.append(tr);
    }
    $("wall-back").disabled = wall.f === 0, $("wall-next").disabled = wall.f === wall.states.length - 1;
    let result = $("wall-result");
    if (wall.f < throughAt) {
      result.textContent = "";
      return;
    }
    let before = wall.states[throughAt - 1], after = wall.states[throughAt], move = s162(after, ADDR.VX), bx = u163(before, ADDR.X), depth = px(bx + 96 + move - wallX * 16), verdict = wall.guess === "through" ? "You called it." : "Not what you picked.";
    result.textContent = "";
    let p1 = document.createElement("p");
    p1.textContent = `${verdict} On frame ${WALL.from + throughAt} Kettle moved ${px(move)} px. Its front edge ended ${depth} px into the 8 px tile, past halfway, so the game pushed it out of the nearer side, which is the far one: x ${px(u163(after, ADDR.X))}, through the wall.`;
    let p2 = document.createElement("p");
    p2.className = "question", p2.textContent = "Walking speed is 1.5 px a frame, and at that speed the front edge can never get past halfway. So how did Kettle reach 5? Finding out, with a search you write, is what the course is for.", result.append(p1, p2);
  }
  HAS_WALL && ($("predict").addEventListener("submit", (e) => {
    e.preventDefault();
    let picked = new FormData(e.target).get("guess");
    if (!picked) {
      $("predict-hint").textContent = "Pick one answer first.";
      return;
    }
    wall.guess = picked;
    for (let el of e.target.elements) el.disabled = !0;
    $("predict-hint").textContent = "Locked in. Now step through the frames.", $("wall-step").hidden = !1, renderWallRows(), $("wall-next").focus();
  }), $("wall-next").addEventListener("click", () => {
    wall.f = Math.min(wall.f + 1, wall.states.length - 1), drawWall(), renderWallRows(), $("wall-next").disabled && ($("wall-result").textContent ? $("wall-result") : $("wall-back")).focus();
  }), $("wall-back").addEventListener("click", () => {
    wall.f = Math.max(wall.f - 1, 0), drawWall(), renderWallRows();
  }), $("wall-from").textContent = WALL.from, $("wall-start-vx").textContent = px(s162(wall.states[0], ADDR.VX)));
  var parLevel = parseLevel(LEVEL1), run = { states: [], inputs: [], held: 0, keys: 0, timer: null, rerecords: 0, face: 1 }, PADS = [["pad-l", 1], ["pad-r", 2], ["pad-j", 4]], KEYS = { ArrowLeft: 1, ArrowRight: 2, ArrowUp: 4 };
  function resetRun() {
    stopPlay(), run.states = [newState(parLevel).ram.slice()], run.inputs = [], run.face = 1, run.held = 0, run.rerecords = 0;
    for (let [id] of PADS) $(id).setAttribute("aria-pressed", "false");
    renderPar();
  }
  var lastRam = () => run.states[run.states.length - 1], finished = (ram) => ram[ADDR.DONE] !== 0 || ram[ADDR.DEAD] !== 0, heldNow = () => run.held | run.keys;
  function advance() {
    let ram = lastRam();
    if (finished(ram)) {
      stopPlay();
      return;
    }
    let s = { ram: ram.slice(), level: parLevel, version: "1.0" };
    step(s, heldNow()), run.inputs.push(heldNow()), run.states.push(s.ram), run.face = faceOf(s.ram, run.face), finished(s.ram) && stopPlay(), renderPar();
  }
  function renderPar() {
    let cv = $("par-canvas"), g = cv.getContext("2d"), k = sizeCanvas(cv, parLevel), ram = lastRam();
    drawWorld(g, { level: parLevel, ram, k, tiles: TILES, face: run.face });
    let n = run.inputs.length, par = parLevel.par, text = `Frame ${n}. Par ${par}.`;
    ram[ADDR.DONE] ? text = `Flag on frame ${n}. Par is ${par}: ${n < par ? `${par - n} under par.` : n === par ? "exactly par." : `${n - par} over.`} In the course you write the search that finds the fastest possible run.` : ram[ADDR.DEAD] && (text = `Kettle hit the spikes on frame ${n}. Go back a frame or start over.`), $("par-status").textContent = text, cv.setAttribute("aria-label", `Level 1, frame ${n}: Kettle at x ${px(u163(ram, ADDR.X))}, y ${px(u163(ram, ADDR.Y))}.`), $("par-undo").disabled = n === 0, $("par-step").disabled = finished(ram), $("par-play").disabled = finished(ram), $("par-rerecords").textContent = run.rerecords;
  }
  function stopPlay() {
    run.timer && clearInterval(run.timer), run.timer = null, $("par-play").textContent = "Play", $("par-status").setAttribute("aria-live", "polite");
  }
  if (HAS_PAR) {
    $("par-play").addEventListener("click", () => {
      if (run.timer) {
        stopPlay();
        return;
      }
      $("par-status").setAttribute("aria-live", "off"), run.timer = setInterval(advance, 1e3 / 30), $("par-play").textContent = "Pause";
    }), $("par-step").addEventListener("click", () => {
      stopPlay(), advance();
    }), $("par-undo").addEventListener("click", () => {
      stopPlay(), run.inputs.length !== 0 && (run.inputs.pop(), run.states.pop(), run.rerecords += 1, renderPar());
    }), $("par-reset").addEventListener("click", resetRun);
    for (let [id, bit] of PADS)
      $(id).addEventListener("click", () => {
        run.held ^= bit, $(id).setAttribute("aria-pressed", String((run.held & bit) !== 0));
      });
    document.addEventListener("keydown", (e) => {
      let bit = KEYS[e.key];
      !bit || !e.target.closest("#par") || (e.preventDefault(), run.keys |= bit);
    }), document.addEventListener("keyup", (e) => {
      let bit = KEYS[e.key];
      bit && (run.keys &= ~bit);
    }), window.addEventListener("blur", () => {
      run.keys = 0;
    }), $("par-value").textContent = parLevel.par;
  }
  var resizeTimer = null;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer), resizeTimer = setTimeout(() => {
      HAS_WALL && drawWall(), HAS_PAR && renderPar();
    }, 100);
  });
  HAS_WALL && drawWall();
  HAS_PAR && resetRun();
  var stage3dHost = document.getElementById("stage3d");
  stage3dHost && Promise.resolve().then(() => (init_d_stage(), d_stage_exports)).then((m) => m.mountFixedStep3dStage(stage3dHost)).catch((err) => {
    stage3dHost.textContent = "The 3D view could not load: " + err.message;
  });
})();
