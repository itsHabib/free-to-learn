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
    bankRounds: () => bankRounds,
    mountWarpBank3dStage: () => mountWarpBank3dStage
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
    let ch = (v) => Math.round(clamp(v * k, 0, 1) * 255);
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
      let x = clamp(b.ax - b.bw / 2, EDGE, w - b.bw - EDGE), r = rows.findIndex((right) => x >= right + GAP);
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
      let free = cands.map(([ox, oy]) => ({ x: clamp(b.x + ox, EDGE, w - b.bw - EDGE), y: clamp(b.y + oy, EDGE, h - b.bh - EDGE), bw: b.bw, bh: b.bh })).find((c) => !placed.some((p) => overlaps(c, p)));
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
      let bw = Math.min(w - EDGE * 2, hctx.measureText(lb.text).width + padX * 2), ax = clamp(lb.pt.sx, 10, w - 10), ay = clamp(lb.pt.sy, 10, h - 10);
      return { ...lb, ax, ay, x: clamp(ax - bw / 2, EDGE, w - bw - EDGE), y: clamp(ay - bh / 2, EDGE, h - bh - EDGE), bw, bh };
    }), placed = [
      ...laneLayout(boxes.filter((b) => b.lane === "top"), w, h, !1),
      ...laneLayout(boxes.filter((b) => b.lane === "bottom"), w, h, !0)
    ].reduce((acc, b) => acc.some((p) => overlaps(b, p)) ? acc : [...acc, b], []), loose = boxes.filter((b) => !b.lane).sort((a, b) => a.ay - b.ay || a.ax - b.ax);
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
    }, P = cfg.prefix, wrap = el("div", "gpu3d-wrap " + P + "-wrap"), viewport = el("div", "gpu3d-viewport"), glCanvas = el("canvas", "gpu3d-gl");
    glCanvas.setAttribute("role", "img"), glCanvas.setAttribute("aria-label", cfg.ariaLabel);
    let hudCanvas = el("canvas", "gpu3d-hud");
    hudCanvas.setAttribute("aria-hidden", "true"), viewport.append(glCanvas, hudCanvas);
    let controls = el("div", "gpu3d-bar");
    controls.setAttribute("role", "group"), controls.setAttribute("aria-label", cfg.ariaLabel + " controls");
    let viewBar = el("div", "gpu3d-bar gpu3d-viewbar"), readout = el("p", "gpu3d-readout");
    readout.setAttribute("aria-live", "polite"), wrap.append(viewport, controls, viewBar, readout), hostEl.append(wrap);
    let home = { ...cfg.cam, target: [...cfg.cam.target] }, cam = { ...home, target: [...home.target] }, goal = { ...home, target: [...home.target] }, state = { ...cfg.state }, playing = !(typeof matchMedia == "function" && matchMedia("(prefers-reduced-motion: reduce)").matches), clock = 0, last = 0, ctlButtons = cfg.controls.map((c) => {
      let b = el("button", "gpu3d-btn", c.label);
      return b.type = "button", b.addEventListener("click", () => {
        state = { ...state, ...c.apply(state) }, sync();
      }), controls.append(b), [b, c];
    }), playBtn = el("button", "gpu3d-btn", playing ? "Pause" : "Play");
    playBtn.type = "button", playBtn.addEventListener("click", () => {
      playing = !playing, playBtn.textContent = playing ? "Pause" : "Play";
    });
    let resetBtn = el("button", "gpu3d-btn", "Reset view");
    resetBtn.type = "button", resetBtn.addEventListener("click", () => {
      goal = { ...home, target: [...home.target] };
    });
    let hint = el("span", "gpu3d-hint", "Drag to orbit · scroll to zoom");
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
      dragging && (goal.yaw -= (ev.clientX - lx) * 85e-4, goal.pitch = clamp(goal.pitch + (ev.clientY - ly) * 7e-3, 0.08, 1.45), lx = ev.clientX, ly = ev.clientY);
    });
    let end = () => {
      dragging = !1;
    };
    glCanvas.addEventListener("pointerup", end), glCanvas.addEventListener("pointercancel", end), glCanvas.addEventListener("wheel", (ev) => {
      ev.preventDefault(), goal.dist = clamp(goal.dist + ev.deltaY * 6e-3, home.dist * 0.55, home.dist * 1.6);
    }, { passive: !1 });
    let raf = 0, frame = (now) => {
      let dt = last ? Math.min(0.1, (now - last) / 1e3) : 0;
      last = now, playing && (clock += dt);
      let rect = viewport.getBoundingClientRect(), w = Math.max(240, Math.round(rect.width || 560)), h = Math.max(200, Math.round(rect.height || 300)), dpr = Math.min(2, window.devicePixelRatio || 1);
      (glCanvas.width !== Math.round(w * dpr) || glCanvas.height !== Math.round(h * dpr)) && (glCanvas.width = hudCanvas.width = Math.round(w * dpr), glCanvas.height = hudCanvas.height = Math.round(h * dpr)), cam.yaw = lerp(cam.yaw, goal.yaw, 0.12), cam.pitch = lerp(cam.pitch, goal.pitch, 0.12), cam.dist = lerp(cam.dist, goal.dist, 0.12);
      let cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch), eye = [cam.target[0] + cam.dist * cp * Math.sin(cam.yaw), cam.target[1] + cam.dist * sp, cam.target[2] + cam.dist * cp * Math.cos(cam.yaw)], fit2 = w / h < 1.25 ? 1.25 / (w / h) : 1, vp = mat4Multiply(mat4Perspective(Math.min(80, 40 * fit2) * Math.PI / 180, w / h, 0.1, 80), mat4LookAt(eye, cam.target)), api = sceneApi(), next = cfg.scene(clock, state, api, playing ? dt : 0);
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
  function bankRounds(pattern, activeCount) {
    let queues = Array.from({ length: BANKS }, () => /* @__PURE__ */ new Map());
    for (let x = 0; x < activeCount; x++) {
      let word = PATTERNS[pattern].words(x), q = queues[word % BANKS];
      q.has(word) || q.set(word, []), q.get(word).push(x);
    }
    let lists = queues.map((q) => [...q.values()]), rounds = Math.max(1, ...lists.map((l) => l.length)), servedIn = new Array(LANES).fill(-1);
    lists.forEach((l) => l.forEach((readers, r) => readers.forEach((x) => {
      servedIn[x] = r;
    })));
    let bankOf = Array.from({ length: LANES }, (_, x) => PATTERNS[pattern].words(x) % BANKS);
    return { rounds, servedIn, bankOf };
  }
  function drawWarp(t, s, api) {
    let plan = bankRounds(s.pattern, s.active), cycle = plan.rounds * ROUND + 1, tc = t % cycle, round = Math.min(plan.rounds - 1, Math.floor(tc / ROUND)), ph = clamp((tc - round * ROUND) / (ROUND * 0.8), 0, 1), finished = tc >= plan.rounds * ROUND;
    api.box([0, -0.85, 0], [9.4, 0.12, 5.2], [...COL.deck, 1], { under: !0 }), api.wire([0, -0.78, 0], [9.45, 0.02, 5.25], [0.55, 0.52, 0.47, 0.6]);
    let xs = (i) => -3.5 + i;
    for (let b = 0; b < BANKS; b++) {
      let load = plan.servedIn.filter((r, x) => r >= 0 && plan.bankOf[x] === b).length;
      api.box([xs(b), -0.1, -1.7], [0.72, 1.3, 0.72], [...COL.bank, 1], { emissive: load > 1 ? [0.25, 0.04, 0.04] : [0, 0, 0] });
      for (let q = 0; q < load; q++) api.box([xs(b), 0.7 + q * 0.2, -1.7], [0.6, 0.12, 0.6], [...load > 1 ? [0.88, 0.17, 0.18] : COL.bank, 0.85]);
    }
    for (let x = 0; x < LANES; x++) {
      let active = x < s.active, r = plan.servedIn[x], c = COL.idle;
      if (active && (c = finished || r < round ? COL.done : r === round ? COL.lane : COL.wait), api.box([xs(x), -0.3, 1.7], [0.62, 0.9, 0.62], [...c, 1], { emissive: active && r > round && !finished ? [0.18, 0.1, 0] : [0, 0, 0] }), !active || finished || r !== round) continue;
      let bx = xs(plan.bankOf[x]);
      api.sphere([lerp(xs(x), bx, ph), 0.45 + Math.sin(ph * Math.PI) * 0.8, lerp(1.7, -1.7, ph)], 0.12, [...COL.lane, 1], { emissive: [0.1, 0.2, 0.4] });
    }
    let conflict = plan.rounds > 1;
    api.label([0, 2.25, -1.7], conflict ? `${plan.rounds}-way bank conflict: ${plan.rounds} rounds` : "No conflict: 1 round", conflict ? CSS.bad : CSS.done), api.label([-3.2, 0.55, 1.7], `${s.active} of ${LANES} lanes busy`, CSS.lane), api.label([3.2, 0.55, 1.7], finished ? "All reads back" : `Round ${round + 1} of ${plan.rounds}`, finished ? CSS.done : CSS.wait), api.label([3.6, -0.6, -1.7], "8 memory banks", CSS.bank);
  }
  function mountWarpBank3dStage(hostEl, opts = {}) {
    let pick = (p) => ({ label: PATTERNS[p].label, pressed: (s) => s.pattern === p, apply: () => ({ pattern: p }) });
    return createStage(hostEl, {
      prefix: "gpu3d",
      ariaLabel: "3D warp: 8 lanes in front reading from 8 memory banks behind",
      cam: { yaw: 0.36, pitch: 0.55, dist: 10.2, target: [0, 0.2, 0] },
      state: { pattern: "stride1", active: LANES, ...opts },
      controls: [
        ...Object.keys(PATTERNS).map(pick),
        { label: "Half the lanes idle", pressed: (s) => s.active < LANES, apply: (s) => ({ active: s.active < LANES ? LANES : LANES / 2 }) }
      ],
      scene: drawWarp,
      describe(s) {
        let plan = bankRounds(s.pattern, s.active), head = `${PATTERNS[s.pattern].label}: lane x reads word ${s.pattern === "same" ? "5" : s.pattern === "stride1" ? "x" : PATTERNS[s.pattern].words(1) + " × x"}, and a word lives in bank (word mod 8).`;
        return s.pattern === "same" ? `${head} Every lane wants the same word, so one bank serves it once and shares it: 1 round.` : plan.rounds === 1 ? `${head} Each lane hits a different bank, so all ${s.active} reads finish in 1 round.` : `${head} ${plan.rounds} different words land in the same bank, which serves one per round, so the whole warp waits ${plan.rounds} rounds.`;
      }
    });
  }
  var TAU, clamp, lerp, VS, FS, BOX_CORNERS, BOX_FACES, LIGHT, PAPER, PILL, INK, GAP, EDGE, overlaps, LANES, BANKS, PATTERNS, COL, CSS, ROUND, init_d_stage = __esm({
    "3d-stage.js"() {
      TAU = Math.PI * 2, clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), lerp = (a, b, t) => a + (b - a) * t;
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
      overlaps = (r1, r2) => r1.x < r2.x + r2.bw + GAP && r1.x + r1.bw + GAP > r2.x && r1.y < r2.y + r2.bh + GAP && r1.y + r1.bh + GAP > r2.y;
      LANES = 8, BANKS = 8, PATTERNS = {
        stride1: { label: "Stride 1", words: (x) => x },
        stride2: { label: "Stride 2", words: (x) => x * 2 },
        stride8: { label: "Stride 8", words: (x) => x * 8 },
        same: { label: "Same word", words: () => 5 }
      }, COL = { lane: [0.23, 0.51, 0.96], idle: [0.72, 0.74, 0.77], wait: [0.92, 0.58, 0.06], done: [0.06, 0.72, 0.51], bank: [0.55, 0.36, 0.96], deck: [0.86, 0.84, 0.8] }, CSS = { lane: "#2563eb", wait: "#d97706", done: "#059669", bank: "#7c3aed", bad: "#dc2626" };
      ROUND = 0.9;
    }
  });

  // raster.mjs
  var SUB = 16;
  function snap2(tri) {
    let snap = (v) => Math.round(v * SUB);
    return tri.map(([x, y]) => [snap(x), snap(y)]);
  }
  function edge(a, b, p) {
    return (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
  }
  function owns(a, b) {
    let gx = -(b[1] - a[1]), gy = b[0] - a[0];
    return gx > 0 || gx === 0 && gy > 0;
  }
  function rasterize(tri, rect, emit) {
    let [v0, v1, v2] = tri, area = edge(v0, v1, v2);
    if (area === 0) return 0;
    let swapped = area < 0;
    swapped && ([v1, v2] = [v2, v1]);
    let xs = [v0[0], v1[0], v2[0]], ys = [v0[1], v1[1], v2[1]], x0 = Math.max(rect.x0, Math.floor(Math.min(...xs) / SUB)), x1 = Math.min(rect.x1, Math.ceil(Math.max(...xs) / SUB)), y0 = Math.max(rect.y0, Math.floor(Math.min(...ys) / SUB)), y1 = Math.min(rect.y1, Math.ceil(Math.max(...ys) / SUB)), own = [owns(v1, v2), owns(v2, v0), owns(v0, v1)], inside = (w, k) => w > 0 || w === 0 && own[k], count = 0;
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++) {
        let p = [x * SUB + SUB / 2, y * SUB + SUB / 2], w0 = edge(v1, v2, p), w1 = edge(v2, v0, p), w2 = edge(v0, v1, p);
        !inside(w0, 0) || !inside(w1, 1) || !inside(w2, 2) || (swapped ? emit(x, y, w0, w2, w1) : emit(x, y, w0, w1, w2), count++);
      }
    return count;
  }

  // <stdin>
  var $ = (id) => document.getElementById(id), C = {
    paper: "#ffffff",
    line: "#e2dccf",
    block: "#c9c1b1",
    ink: "#2b2620",
    soft: "#6f685d",
    blue: "#7fb0d6",
    orange: "#f0b27a",
    both: "#7d4fa8",
    miss: "#c0392b",
    cover: "#7fb0d6",
    waste: "#f3eee4",
    warp: "#2f6f8f",
    handle: "#b5541c"
  }, HAS_SEAM = $("seam") !== null, HAS_WARP = $("warp") !== null;
  function fit(cv, W, H) {
    let css = cv.clientWidth || 320, k = Math.max(4, Math.floor(css * (window.devicePixelRatio || 1) / W));
    return cv.width = W * k, cv.height = H * k, k;
  }
  var cell = (g, k, H, x, y, fill) => {
    g.fillStyle = fill, g.fillRect(x * k, (H - 1 - y) * k, k, k);
  }, toCanvas = (k, H, [sx, sy]) => [sx / SUB * k, (H - sy / SUB) * k];
  function gridLines(g, k, W, H, colour, every = 1, everyY = every) {
    g.strokeStyle = colour, g.lineWidth = Math.max(1, k / 24), g.beginPath();
    for (let x = 0; x <= W; x += every)
      g.moveTo(x * k, 0), g.lineTo(x * k, H * k);
    for (let y = 0; y <= H; y += everyY)
      g.moveTo(0, (H - y) * k), g.lineTo(W * k, (H - y) * k);
    g.stroke();
  }
  function outline(g, k, H, tri, colour, width) {
    g.strokeStyle = colour, g.lineWidth = width, g.beginPath(), tri.forEach((p, i) => {
      let [x, y] = toCanvas(k, H, p);
      i ? g.lineTo(x, y) : g.moveTo(x, y);
    }), g.closePath(), g.stroke();
  }
  var SW = 10, SH = 8, BELOW = snap2([[1, 0], [9, 0], [1, 8]]), ABOVE = snap2([[9, 0], [9, 8], [1, 8]]), seam = { guess: null, rule: null };
  function coverWith(tri, onEdgeInside) {
    let out = /* @__PURE__ */ new Set(), [v0, v1, v2] = tri;
    for (let y = 0; y < SH; y++)
      for (let x = 0; x < SW; x++) {
        let p = [x * SUB + SUB / 2, y * SUB + SUB / 2];
        [edge(v1, v2, p), edge(v2, v0, p), edge(v0, v1, p)].every((w) => onEdgeInside ? w >= 0 : w > 0) && out.add(`${x},${y}`);
      }
    return out;
  }
  function cover(tri, rule) {
    if (rule !== "tie") return coverWith(tri, rule === "ge");
    let out = /* @__PURE__ */ new Set();
    return rasterize(tri, { x0: 0, y0: 0, x1: SW, y1: SH }, (x, y) => out.add(`${x},${y}`)), out;
  }
  var onDiagonal = (x, y) => x >= 1 && x <= 8 && x + y === 8;
  function drawSeam() {
    let cv = $("seam-canvas"), g = cv.getContext("2d"), k = fit(cv, SW, SH);
    g.fillStyle = C.paper, g.fillRect(0, 0, cv.width, cv.height);
    let a = seam.rule ? cover(BELOW, seam.rule) : null, b = seam.rule ? cover(ABOVE, seam.rule) : null, twice = 0, missed = 0, drawn = 0;
    for (let y = 0; y < SH; y++)
      for (let x = 0; x < SW; x++) {
        let key = `${x},${y}`, inSquare = x >= 1 && x <= 8;
        if (!a) {
          inSquare && !onDiagonal(x, y) && cell(g, k, SH, x, y, x + y < 8 ? C.blue : C.orange);
          continue;
        }
        let n = (a.has(key) ? 1 : 0) + (b.has(key) ? 1 : 0);
        drawn += n, n === 2 ? (twice++, cell(g, k, SH, x, y, C.both)) : n === 1 ? cell(g, k, SH, x, y, a.has(key) ? C.blue : C.orange) : inSquare && missed++;
      }
    gridLines(g, k, SW, SH, C.line);
    for (let x = 1; x <= 8; x++) {
      let y = 8 - x, key = `${x},${y}`, n = a ? (a.has(key) ? 1 : 0) + (b.has(key) ? 1 : 0) : -1;
      (n === 0 || n === -1) && (g.strokeStyle = n === 0 ? C.miss : C.soft, g.lineWidth = Math.max(2, k / 10), g.beginPath(), g.arc((x + 0.5) * k, (SH - y - 0.5) * k, k * 0.28, 0, Math.PI * 2), g.stroke());
    }
    if (outline(g, k, SH, BELOW, C.ink, Math.max(1.5, k / 16)), outline(g, k, SH, ABOVE, C.ink, Math.max(1.5, k / 16)), !seam.rule) return;
    let words = { ge: '"On an edge counts as inside"', gt: '"On an edge counts as outside"', tie: "The tie rule" };
    $("seam-status").textContent = `${words[seam.rule]}: ${drawn} pixels drawn for a square of 64. ${twice} drawn twice, ${missed} missed.`, cv.setAttribute("aria-label", `The square under ${words[seam.rule].replace(/"/g, "")}: ${twice} pixels on the diagonal drawn by both triangles, ${missed} drawn by neither.`);
    let miss = $("seam-key-miss");
    miss && (miss.hidden = !1);
    let result = $("seam-result");
    result.textContent = "";
    let p = document.createElement("p");
    seam.rule === "ge" ? p.textContent = `${seam.guess === "both" ? "You called it." : "Not what you picked."} Both triangles count the 8 centres as theirs, so those pixels are coloured twice. With see-through surfaces they show as a darker seam, and the GPU does the work for 8 pixels twice. Try the other two tests.` : seam.rule === "gt" ? p.textContent = "Now neither triangle takes the 8 centres, and the square has a crack along its diagonal that the background shows through." : p.textContent = "A centre exactly on an edge is a tie. The tie rule gives it to the triangle whose inside lies to the right of that edge on the screen, toward larger x, or above it when the edge is flat. Orange's inside lies to the right of the diagonal and blue's to the left, so orange keeps all 8: 64 pixels, each drawn once. Both triangles apply the same rule to the same edge, so a tie can never go to both or to neither. The course has you write this rule, prove it with a check, and compare it with your own browser's GPU.", result.append(p);
  }
  if (HAS_SEAM) {
    $("seam-predict").addEventListener("submit", (e) => {
      e.preventDefault();
      let picked = new FormData(e.target).get("guess");
      if (!picked) {
        $("seam-hint").textContent = "Pick one answer first.";
        return;
      }
      seam.guess = picked;
      for (let el of e.target.elements) el.disabled = !0;
      $("seam-hint").textContent = "Locked in. Now try each test.", $("seam-rules").hidden = !1;
      let first = document.querySelector('#seam-rules input[value="ge"]');
      first.checked = !0, seam.rule = "ge", drawSeam(), first.focus();
    });
    for (let input of document.querySelectorAll("#seam-rules input"))
      input.addEventListener("change", () => {
        seam.rule = input.value, drawSeam();
      });
    window.addEventListener("resize", drawSeam);
  }
  var WW = 32, WH = 24, SHAPES = {
    big: [[3.3, 2.6], [27.8, 6.1], [12.4, 21.7]],
    sliver: [[2.2, 3.1], [29.6, 9.4], [29.1, 10.6]],
    tiny: [[14.2, 10.3], [16.1, 10.9], [14.9, 12.4]]
  }, warp = { tri: snap2(SHAPES.big), pick: 0, drag: -1, open: !1 }, NAMES = ["A", "B", "C"], px = (s) => String(s / SUB);
  function measure() {
    let covered = [];
    rasterize(warp.tri, { x0: 0, y0: 0, x1: WW, y1: WH }, (x, y) => covered.push([x, y]));
    let blocks = new Set(covered.map(([x, y]) => `${Math.floor(x / 4)},${Math.floor(y / 2)}`));
    return { covered, blocks };
  }
  function drawWarp2() {
    let cv = $("warp-canvas"), g = cv.getContext("2d"), k = fit(cv, WW, WH);
    g.fillStyle = C.paper, g.fillRect(0, 0, cv.width, cv.height);
    let { covered, blocks } = measure();
    for (let b of blocks) {
      let [bx, by] = b.split(",").map(Number);
      for (let y = by * 2; y < by * 2 + 2; y++) for (let x = bx * 4; x < bx * 4 + 4; x++) cell(g, k, WH, x, y, C.waste);
    }
    for (let [x, y] of covered) cell(g, k, WH, x, y, C.cover);
    gridLines(g, k, WW, WH, C.line), gridLines(g, k, WW, WH, C.block, 4, 2), g.strokeStyle = C.warp, g.lineWidth = Math.max(2, k / 8);
    for (let b of blocks) {
      let [bx, by] = b.split(",").map(Number);
      g.strokeRect(bx * 4 * k, (WH - by * 2 - 2) * k, 4 * k, 2 * k);
    }
    outline(g, k, WH, warp.tri, C.ink, Math.max(1.5, k / 10)), [0, 1, 2].filter((i) => i !== warp.pick).concat(warp.pick).forEach((i) => {
      let p = warp.tri[i], [x, y] = toCanvas(k, WH, p);
      g.fillStyle = i === warp.pick ? C.handle : C.ink, g.beginPath(), g.arc(x, y, Math.max(9, k * 0.6), 0, Math.PI * 2), g.fill(), g.fillStyle = "#fff", g.font = `bold ${Math.max(11, Math.round(k * 0.7))}px -apple-system, Helvetica, Arial, sans-serif`, g.textAlign = "center", g.textBaseline = "middle", g.fillText(NAMES[i], x, y + 1);
    });
    let lanes = blocks.size * 8, used = covered.length, pct = lanes ? Math.round(100 * used / lanes) : 0, text = used ? `${used} pixels covered. ${blocks.size} warps launched, ${lanes} lanes: ${used} do work and ${lanes - used} wait (${pct}% busy).` : "The triangle covers no pixel centre, so no warp is launched.";
    $("warp-status").textContent = text, $("warp-coords").textContent = "Corners in pixels, after snapping to 1/16: " + warp.tri.map((p, i) => `${NAMES[i]} (${px(p[0])}, ${px(p[1])})`).join(", ") + ".";
  }
  function pickCorner(i) {
    warp.pick = i;
    for (let b of document.querySelectorAll(".corner")) b.setAttribute("aria-pressed", String(Number(b.dataset.k) === i));
    drawWarp2();
  }
  var clampS = (v, max) => Math.max(0, Math.min(max * SUB, v));
  function toSub(cv, e) {
    let r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * WW, y = WH - (e.clientY - r.top) / r.height * WH;
    return [clampS(Math.round(x * SUB), WW), clampS(Math.round(y * SUB), WH)];
  }
  if (HAS_WARP) {
    let cv = $("warp-canvas");
    cv.addEventListener("pointerdown", (e) => {
      if (!warp.open) return;
      let p = toSub(cv, e), best = -1, bestD = (1.6 * SUB) ** 2;
      warp.tri.forEach((q, i) => {
        let d = (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2;
        d < bestD && (bestD = d, best = i);
      }), !(best < 0) && (warp.drag = best, $("warp-status").setAttribute("aria-live", "off"), cv.setPointerCapture(e.pointerId), pickCorner(best), e.preventDefault());
    }), cv.addEventListener("pointermove", (e) => {
      warp.drag < 0 || (warp.tri[warp.drag] = toSub(cv, e), drawWarp2());
    });
    let end = () => {
      warp.drag < 0 || (warp.drag = -1, $("warp-status").setAttribute("aria-live", "polite"), drawWarp2());
    };
    cv.addEventListener("pointerup", end), cv.addEventListener("pointercancel", end);
    for (let b of document.querySelectorAll(".corner")) b.addEventListener("click", () => pickCorner(Number(b.dataset.k)));
    for (let b of document.querySelectorAll("[data-shape]"))
      b.addEventListener("click", () => {
        warp.tri = snap2(SHAPES[b.dataset.shape]), drawWarp2();
      });
    let busy = (tri) => {
      let before = warp.tri;
      warp.tri = snap2(tri);
      let { covered, blocks } = measure();
      return warp.tri = before, Math.round(100 * covered.length / (blocks.size * 8));
    };
    $("warp-predict").addEventListener("submit", (e) => {
      e.preventDefault();
      let picked = new FormData(e.target).get("guess");
      if (!picked) {
        $("warp-hint").textContent = "Pick one answer first.";
        return;
      }
      for (let el of e.target.elements) el.disabled = !0;
      warp.open = !0, $("warp-play").hidden = !1;
      let big = busy(SHAPES.big), thin = busy(SHAPES.sliver);
      warp.tri = snap2(SHAPES.sliver), drawWarp2(), $("warp-hint").textContent = "Locked in. The grid now shows the sliver, and the corners and shapes below are yours to try.";
      let p = document.createElement("p");
      p.textContent = `${picked === "less" ? "You called it." : "Not what you picked."} The big triangle keeps ${big}% of its lanes busy, the sliver ${thin}%. A thin triangle crosses many blocks but covers only a pixel or two in each, so most lanes in each warp carry no pixel. In the course, the floor of a 3D scene drawn by warps keeps 7.74 of 8 lanes busy on average, and a scene of smaller, thinner triangles only 5.03. Drag the corners and see how thin a triangle can get before its warps are mostly empty.`, $("warp-result").textContent = "", $("warp-result").append(p), $("warp-result").focus();
    });
    let MOVES = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
    $("warp").addEventListener("keydown", (e) => {
      let m = MOVES[e.key];
      if (!m || !warp.open || !(e.target === cv || e.target.classList.contains("corner"))) return;
      e.preventDefault();
      let step = e.shiftKey ? SUB : 1, p = warp.tri[warp.pick];
      warp.tri[warp.pick] = [clampS(p[0] + m[0] * step, WW), clampS(p[1] + m[1] * step, WH)], drawWarp2();
    }), window.addEventListener("resize", drawWarp2);
  }
  var advanced = document.querySelector(".bench-advanced"), stage3dHost = $("stage3d"), stageStarted = !1;
  function showBench() {
    advanced && !advanced.open || (HAS_SEAM && drawSeam(), HAS_WARP && drawWarp2(), !(!stage3dHost || stageStarted) && (stageStarted = !0, Promise.resolve().then(() => (init_d_stage(), d_stage_exports)).then((m) => m.mountWarpBank3dStage(stage3dHost)).catch((err) => {
      stage3dHost.textContent = "The 3D view could not load: " + err.message;
    })));
  }
  advanced?.addEventListener("toggle", showBench);
  showBench();
})();
