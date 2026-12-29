// Interactive 3D stage: B+Tree 4 KB pages and the write-ahead log tape (ES module).
// Strict-CSP safe: zero inline styles, zero network calls, zero dependencies.
// WebGL stage with a painter-sorted 2D canvas fallback when WebGL is unavailable.

const TAU = Math.PI * 2;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * t;

function mat4Multiply(a, b) {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    }
  }
  return o;
}

function mat4Perspective(fov, aspect, near, far) {
  const f = 1 / Math.tan(fov / 2), nf = 1 / (near - far), o = new Float32Array(16);
  o[0] = f / Math.max(0.1, aspect); o[5] = f; o[10] = (far + near) * nf; o[11] = -1; o[14] = 2 * far * near * nf;
  return o;
}

function mat4LookAt(eye, target) {
  let zx = eye[0] - target[0], zy = eye[1] - target[1], zz = eye[2] - target[2];
  const zl = Math.hypot(zx, zy, zz) || 1;
  zx /= zl; zy /= zl; zz /= zl;
  let xx = zz, xz = -zx;
  const xl = Math.hypot(xx, xz) || 1;
  xx /= xl; xz /= xl;
  const yx = zy * xz, yy = zz * xx - zx * xz, yz = -zy * xx;
  const o = new Float32Array(16);
  o[0] = xx; o[4] = 0; o[8] = xz; o[12] = -(xx * eye[0] + xz * eye[2]);
  o[1] = yx; o[5] = yy; o[9] = yz; o[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
  o[2] = zx; o[6] = zy; o[10] = zz; o[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
  o[15] = 1;
  return o;
}

function mat4TRS(pos, rot, scale) {
  const [rx, ry, rz] = rot, [sx, sy, sz] = scale;
  const cx = Math.cos(rx), sxr = Math.sin(rx), cy = Math.cos(ry), syr = Math.sin(ry), cz = Math.cos(rz), szr = Math.sin(rz);
  const o = new Float32Array(16);
  o[0] = cy * cz * sx; o[1] = cy * szr * sx; o[2] = -syr * sx;
  o[4] = (sxr * syr * cz - cx * szr) * sy; o[5] = (sxr * syr * szr + cx * cz) * sy; o[6] = sxr * cy * sy;
  o[8] = (cx * syr * cz + sxr * szr) * sz; o[9] = (cx * syr * szr - sxr * cz) * sz; o[10] = cx * cy * sz;
  o[12] = pos[0]; o[13] = pos[1]; o[14] = pos[2]; o[15] = 1;
  return o;
}

function project(vp, p, w, h) {
  const x = vp[0] * p[0] + vp[4] * p[1] + vp[8] * p[2] + vp[12];
  const y = vp[1] * p[0] + vp[5] * p[1] + vp[9] * p[2] + vp[13];
  const pw = vp[3] * p[0] + vp[7] * p[1] + vp[11] * p[2] + vp[15];
  if (pw <= 0.05) return { sx: 0, sy: 0, d: pw, visible: false };
  const nx = x / pw, ny = y / pw;
  return { sx: (nx * 0.5 + 0.5) * w, sy: (0.5 - ny * 0.5) * h, d: pw, visible: Math.abs(nx) <= 1.3 && Math.abs(ny) <= 1.3 };
}

function buildBox() {
  const faces = [
    [[0, 0, 1], [-0.5, -0.5, 0.5], [0.5, -0.5, 0.5], [0.5, 0.5, 0.5], [-0.5, 0.5, 0.5]],
    [[0, 0, -1], [0.5, -0.5, -0.5], [-0.5, -0.5, -0.5], [-0.5, 0.5, -0.5], [0.5, 0.5, -0.5]],
    [[0, 1, 0], [-0.5, 0.5, 0.5], [0.5, 0.5, 0.5], [0.5, 0.5, -0.5], [-0.5, 0.5, -0.5]],
    [[0, -1, 0], [-0.5, -0.5, -0.5], [0.5, -0.5, -0.5], [0.5, -0.5, 0.5], [-0.5, -0.5, 0.5]],
    [[1, 0, 0], [0.5, -0.5, 0.5], [0.5, -0.5, -0.5], [0.5, 0.5, -0.5], [0.5, 0.5, 0.5]],
    [[-1, 0, 0], [-0.5, -0.5, -0.5], [-0.5, -0.5, 0.5], [-0.5, 0.5, 0.5], [-0.5, 0.5, -0.5]],
  ];
  const v = [];
  for (const [n, a, b, c, d] of faces) for (const p of [a, b, c, a, c, d]) v.push(...p, ...n);
  return new Float32Array(v);
}

function buildSphere(lat = 12, lon = 18) {
  const pts = [], v = [], s = lon + 1;
  for (let i = 0; i <= lat; i++) {
    const t = (i * Math.PI) / lat;
    for (let j = 0; j <= lon; j++) {
      const p = (j * TAU) / lon, x = Math.cos(p) * Math.sin(t), y = Math.cos(t), z = Math.sin(p) * Math.sin(t);
      pts.push([x * 0.5, y * 0.5, z * 0.5, x, y, z]);
    }
  }
  for (let i = 0; i < lat; i++) {
    for (let j = 0; j < lon; j++) {
      const a = pts[i * s + j], b = pts[(i + 1) * s + j], c = pts[(i + 1) * s + j + 1], d = pts[i * s + j + 1];
      v.push(...a, ...b, ...c, ...a, ...c, ...d);
    }
  }
  return new Float32Array(v);
}

function buildCyl(segs = 20) {
  const v = [];
  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * TAU, a1 = ((i + 1) / segs) * TAU;
    const x0 = Math.cos(a0), z0 = Math.sin(a0), x1 = Math.cos(a1), z1 = Math.sin(a1);
    v.push(
      x0 / 2, -0.5, z0 / 2, x0, 0, z0, x1 / 2, -0.5, z1 / 2, x1, 0, z1, x1 / 2, 0.5, z1 / 2, x1, 0, z1,
      x0 / 2, -0.5, z0 / 2, x0, 0, z0, x1 / 2, 0.5, z1 / 2, x1, 0, z1, x0 / 2, 0.5, z0 / 2, x0, 0, z0,
      0, 0.5, 0, 0, 1, 0, x0 / 2, 0.5, z0 / 2, 0, 1, 0, x1 / 2, 0.5, z1 / 2, 0, 1, 0,
    );
  }
  return new Float32Array(v);
}

function hull(points) {
  const p = points.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower = [], upper = [];
  for (const q of p) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], q) <= 0) lower.pop();
    lower.push(q);
  }
  for (let i = p.length - 1; i >= 0; i--) {
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p[i]) <= 0) upper.pop();
    upper.push(p[i]);
  }
  return lower.slice(0, -1).concat(upper.slice(0, -1));
}

const VS = `
attribute vec3 aPos;
attribute vec3 aNorm;
uniform mat4 uModel;
uniform mat4 uVP;
varying vec3 vN;
void main() {
  vN = mat3(uModel) * aNorm;
  gl_Position = uVP * uModel * vec4(aPos, 1.0);
}`;

const FS = `
precision mediump float;
uniform vec4 uColor;
uniform float uGlow;
varying vec3 vN;
void main() {
  vec3 N = normalize(vN);
  float diff = max(dot(N, normalize(vec3(0.4, 0.9, 0.55))), 0.0);
  float fill = max(dot(N, normalize(vec3(-0.6, 0.3, -0.4))), 0.0) * 0.18;
  vec3 col = uColor.rgb * (0.52 + 0.42 * diff + fill) + uColor.rgb * uGlow;
  gl_FragColor = vec4(min(col, vec3(1.0)), uColor.a);
}`;

const PAPER = [0.98, 0.973, 0.957];
const hex = (c) => '#' + c.slice(0, 3).map((x) => Math.round(clamp(x, 0, 1) * 255).toString(16).padStart(2, '0')).join('');

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

// spec: { label, camera, controls: [{ key, label, options: [[value, text]] }], actions: [{ label, run(state) }],
//         state, scene(state, t, api), onChange(state) }
function createIvyStage(hostEl, spec) {
  const wrap = el('figure', 'ivy3d-wrap');
  const viewport = el('div', 'ivy3d-viewport');
  const glCanvas = el('canvas', 'ivy3d-gl');
  glCanvas.tabIndex = 0;
  glCanvas.setAttribute('role', 'img');
  glCanvas.setAttribute('aria-label', spec.label + '. Drag or use arrow keys to orbit.');
  const hudCanvas = el('canvas', 'ivy3d-hud');
  hudCanvas.setAttribute('aria-hidden', 'true');
  viewport.append(glCanvas, hudCanvas);
  const bar = el('div', 'ivy3d-bar');
  const caption = el('figcaption', 'ivy3d-caption');
  caption.setAttribute('aria-live', 'polite');
  wrap.append(viewport, bar, caption);
  hostEl.append(wrap);

  let state = { ...spec.state };
  const home = { ...spec.camera, target: [...spec.camera.target] };
  const cam = { ...home, target: [...home.target] };
  let goal = { ...home, target: [...home.target] };
  const toggles = [];

  const syncButtons = () => {
    for (const { key, value, btn } of toggles) btn.setAttribute('aria-pressed', String(state[key] === value));
  };
  const changed = () => { syncButtons(); spec.onChange?.(state); };

  for (const c of spec.controls || []) {
    const group = el('div', 'ivy3d-group');
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', c.label);
    group.append(el('span', 'ivy3d-group-label', c.label));
    for (const [value, text] of c.options) {
      const btn = el('button', 'ivy3d-btn', text);
      btn.type = 'button';
      btn.addEventListener('click', () => { state = { ...state, [c.key]: value, stamp: performance.now() }; changed(); });
      toggles.push({ key: c.key, value, btn });
      group.append(btn);
    }
    bar.append(group);
  }
  const actions = el('div', 'ivy3d-group');
  for (const a of spec.actions || []) {
    const btn = el('button', 'ivy3d-btn ivy3d-action', a.label);
    btn.type = 'button';
    btn.addEventListener('click', () => { state = { ...state, ...a.run(state), stamp: performance.now() }; changed(); });
    actions.append(btn);
  }
  const resetBtn = el('button', 'ivy3d-btn', 'Reset view');
  resetBtn.type = 'button';
  resetBtn.addEventListener('click', () => { goal = { ...home, target: [...home.target] }; });
  actions.append(resetBtn);
  bar.append(actions, el('span', 'ivy3d-hint', 'Drag to orbit · scroll to zoom'));
  syncButtons();

  const gl = glCanvas.getContext('webgl', { antialias: true, alpha: false });
  const ctx2d = gl ? null : glCanvas.getContext('2d');
  const hctx = hudCanvas.getContext('2d');
  let prog = null, loc = {}, meshes = {};
  if (gl) {
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    for (const n of ['aPos', 'aNorm']) loc[n] = gl.getAttribLocation(prog, n);
    for (const n of ['uModel', 'uVP', 'uColor', 'uGlow']) loc[n] = gl.getUniformLocation(prog, n);
    const mk = (arr) => { const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW); return { buf, count: arr.length / 6 }; };
    meshes = { box: mk(buildBox()), sphere: mk(buildSphere()), cyl: mk(buildCyl()) };
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
  }

  let dragging = false, lx = 0, ly = 0;
  const onDown = (ev) => { dragging = true; lx = ev.clientX; ly = ev.clientY; glCanvas.setPointerCapture?.(ev.pointerId); };
  const onMove = (ev) => {
    if (!dragging) return;
    goal.yaw -= (ev.clientX - lx) * 0.008;
    goal.pitch = clamp(goal.pitch + (ev.clientY - ly) * 0.006, 0.08, 1.4);
    lx = ev.clientX; ly = ev.clientY;
  };
  const onUp = () => { dragging = false; };
  const onWheel = (ev) => { ev.preventDefault(); goal.dist = clamp(goal.dist + ev.deltaY * 0.006, home.dist * 0.55, home.dist * 1.6); };
  const onKey = (ev) => {
    const k = { ArrowLeft: [0.12, 0], ArrowRight: [-0.12, 0], ArrowUp: [0, 0.08], ArrowDown: [0, -0.08] }[ev.key];
    if (!k) return;
    ev.preventDefault();
    goal.yaw += k[0];
    goal.pitch = clamp(goal.pitch + k[1], 0.08, 1.4);
  };
  glCanvas.addEventListener('pointerdown', onDown);
  glCanvas.addEventListener('pointermove', onMove);
  glCanvas.addEventListener('pointerup', onUp);
  glCanvas.addEventListener('pointercancel', onUp);
  glCanvas.addEventListener('wheel', onWheel, { passive: false });
  glCanvas.addEventListener('keydown', onKey);

  const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  let lastCaption = '';

  const drawGl = (draws, vp) => {
    gl.viewport(0, 0, glCanvas.width, glCanvas.height);
    gl.clearColor(PAPER[0], PAPER[1], PAPER[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(prog);
    gl.uniformMatrix4fv(loc.uVP, false, vp);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    const pass = (items, depthWrite) => {
      gl.depthMask(depthWrite);
      for (const d of items) {
        const m = meshes[d.mesh];
        gl.bindBuffer(gl.ARRAY_BUFFER, m.buf);
        gl.enableVertexAttribArray(loc.aPos);
        gl.vertexAttribPointer(loc.aPos, 3, gl.FLOAT, false, 24, 0);
        gl.enableVertexAttribArray(loc.aNorm);
        gl.vertexAttribPointer(loc.aNorm, 3, gl.FLOAT, false, 24, 12);
        gl.uniformMatrix4fv(loc.uModel, false, mat4TRS(d.pos, d.rot, d.scale));
        gl.uniform4f(loc.uColor, d.color[0], d.color[1], d.color[2], d.alpha);
        gl.uniform1f(loc.uGlow, d.glow || 0);
        gl.drawArrays(gl.TRIANGLES, 0, m.count);
      }
    };
    pass(draws.filter((d) => d.alpha >= 0.99), true);
    pass(draws.filter((d) => d.alpha < 0.99).sort((a, b) => b.depth - a.depth), false);
    gl.depthMask(true);
  };

  const drawFallback = (draws, vp, w, h, dpr) => {
    ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx2d.fillStyle = hex(PAPER);
    ctx2d.fillRect(0, 0, w, h);
    for (const d of draws.slice().sort((a, b) => b.depth - a.depth)) {
      const m = mat4Multiply(vp, mat4TRS(d.pos, d.rot, d.scale));
      ctx2d.globalAlpha = d.alpha;
      if (d.mesh === 'sphere') {
        const c = project(m, [0, 0, 0], w, h), e = project(m, [0.5, 0, 0], w, h);
        if (!c.visible) continue;
        ctx2d.fillStyle = hex(d.color);
        ctx2d.beginPath(); ctx2d.arc(c.sx, c.sy, Math.max(2, Math.hypot(e.sx - c.sx, e.sy - c.sy)), 0, TAU); ctx2d.fill();
        continue;
      }
      const corners = [];
      for (const x of [-0.5, 0.5]) for (const y of [-0.5, 0.5]) for (const z of [-0.5, 0.5]) {
        const p = project(m, [x, y, z], w, h);
        if (p.d > 0.05) corners.push([p.sx, p.sy]);
      }
      if (corners.length < 3) continue;
      const poly = hull(corners);
      ctx2d.fillStyle = hex(d.color);
      ctx2d.strokeStyle = hex(d.color.map((c) => c * 0.6));
      ctx2d.lineWidth = 1;
      ctx2d.beginPath();
      poly.forEach(([x, y], i) => (i ? ctx2d.lineTo(x, y) : ctx2d.moveTo(x, y)));
      ctx2d.closePath(); ctx2d.fill(); ctx2d.stroke();
    }
    ctx2d.globalAlpha = 1;
  };

  const drawLabels = (labels, vp, w, h, dpr) => {
    hctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    hctx.clearRect(0, 0, w, h);
    const compact = w < 480;
    hctx.font = (compact ? '600 10px' : '600 12px') + ' system-ui, -apple-system, Segoe UI, sans-serif';
    hctx.textBaseline = 'middle';
    const padX = compact ? 6 : 8, bh = compact ? 20 : 24, gap = 6;
    const items = labels.map((lb) => ({ ...lb, pt: project(vp, lb.p, w, h) })).filter((x) => x.pt.visible)
      .map((lb) => {
        const bw = Math.min(w - 12, hctx.measureText(lb.text).width + padX * 2);
        const ax = clamp(lb.pt.sx, 6, w - 6), ay = clamp(lb.pt.sy, 6, h - 6);
        return { ...lb, ax, ay, bw, x: clamp(ax - bw / 2, 6, w - bw - 6), y: clamp(ay - bh - 10, 6, h - bh - 6) };
      })
      .sort((a, b) => a.ay - b.ay);
    const placed = [];
    const hits = (r) => placed.some((p) => r.x < p.x + p.bw + gap && r.x + r.bw + gap > p.x && r.y < p.y + bh + gap && r.y + bh + gap > p.y);
    for (const it of items) {
      const cands = [[0, 0]];
      for (let s = 1; s <= 10; s++) cands.push([0, -s * (bh + gap)], [0, s * (bh + gap)], [-s * 40, 0], [s * 40, 0]);
      for (const [ox, oy] of cands) {
        const r = { x: clamp(it.x + ox, 6, w - it.bw - 6), y: clamp(it.y + oy, 6, h - bh - 6), bw: it.bw };
        if (!hits(r)) { it.x = r.x; it.y = r.y; break; }
      }
      placed.push(it);
    }
    for (const lb of placed) {
      const cx = clamp(lb.ax, lb.x + 4, lb.x + lb.bw - 4), cy = lb.ay < lb.y ? lb.y : lb.y + bh;
      hctx.strokeStyle = lb.color; hctx.fillStyle = lb.color; hctx.lineWidth = 1.25;
      if (Math.hypot(cx - lb.ax, cy - lb.ay) > 6) {
        hctx.beginPath(); hctx.moveTo(lb.ax, lb.ay); hctx.lineTo(cx, cy); hctx.stroke();
        hctx.beginPath(); hctx.arc(lb.ax, lb.ay, 2.5, 0, TAU); hctx.fill();
      }
      hctx.fillStyle = '#ffffff';
      hctx.beginPath(); hctx.roundRect(lb.x, lb.y, lb.bw, bh, bh / 2); hctx.fill(); hctx.stroke();
      hctx.fillStyle = '#1f2328';
      hctx.fillText(lb.text, lb.x + padX, lb.y + bh / 2 + 0.5, lb.bw - padX * 2);
    }
    wrap.dataset.labels = String(placed.length);
  };

  let raf = 0;
  const render = (now) => {
    raf = requestAnimationFrame(render);
    if (document.hidden) return;
    const rect = viewport.getBoundingClientRect();
    const w = Math.max(240, Math.round(rect.width)), h = Math.max(200, Math.round(rect.height));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (glCanvas.width !== Math.round(w * dpr) || glCanvas.height !== Math.round(h * dpr)) {
      glCanvas.width = hudCanvas.width = Math.round(w * dpr);
      glCanvas.height = hudCanvas.height = Math.round(h * dpr);
    }
    for (const k of ['yaw', 'pitch', 'dist']) cam[k] = lerp(cam[k], goal[k], 0.12);
    for (let i = 0; i < 3; i++) cam.target[i] = lerp(cam.target[i], goal.target[i], 0.12);
    const cp = Math.cos(cam.pitch);
    const eye = [cam.target[0] + cam.dist * cp * Math.sin(cam.yaw), cam.target[1] + cam.dist * Math.sin(cam.pitch), cam.target[2] + cam.dist * cp * Math.cos(cam.yaw)];
    const fov = (w < 480 ? 50 : 40) * Math.PI / 180;
    const vp = mat4Multiply(mat4Perspective(fov, w / h, 0.1, 80), mat4LookAt(eye, cam.target));

    const draws = [], labels = [];
    const push = (mesh, pos, scale, color, o = {}) => {
      const depth = Math.hypot(pos[0] - eye[0], pos[1] - eye[1], pos[2] - eye[2]);
      draws.push({ mesh, pos, scale, rot: o.rot || [0, 0, 0], color, alpha: o.alpha ?? 1, glow: o.glow || 0, depth });
    };
    const api = {
      box: (pos, scale, color, o) => push('box', pos, scale, color, o),
      sphere: (pos, r, color, o) => push('sphere', pos, [r * 2, r * 2, r * 2], color, o),
      cyl: (pos, scale, color, o) => push('cyl', pos, scale, color, o),
      beam: (a, b, r, color, o = {}) => {
        const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], len = Math.hypot(dx, dy, dz) || 1;
        const rot = [Math.acos(clamp(dy / len, -1, 1)), Math.atan2(dx, dz), 0];
        push('cyl', [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [r * 2, len, r * 2], color, { ...o, rot });
      },
      label: (p, text, color) => labels.push({ p, text, color }),
      caption: (text) => { if (text !== lastCaption) { lastCaption = text; caption.textContent = text; } },
      since: (stamp) => (still ? 99 : (now - (stamp || 0)) / 1000),
    };
    spec.scene(state, still ? 2.5 : now / 1000, api);
    if (gl && prog) drawGl(draws, vp);
    else if (ctx2d) drawFallback(draws, vp, w, h, dpr);
    if (hctx) drawLabels(labels, vp, w, h, dpr);
  };
  raf = requestAnimationFrame(render);
  wrap.dataset.renderer = gl ? 'webgl' : 'canvas2d';

  return {
    update(next) { state = { ...state, ...next }; syncButtons(); },
    getState() { return { ...state }; },
    destroy() {
      cancelAnimationFrame(raf);
      glCanvas.removeEventListener('wheel', onWheel);
      wrap.remove();
    },
  };
}

// ---------- B+Tree pages + write-ahead log scene ----------
const C = {
  page: [0.93, 0.89, 0.8], edge: [0.36, 0.32, 0.27], key: [0.11, 0.35, 0.72], keyNew: [0.71, 0.36, 0.05],
  ok: [0.1, 0.48, 0.24], bad: [0.75, 0.15, 0.13], zero: [0.72, 0.72, 0.72], tape: [0.86, 0.93, 0.87], ink: [0.3, 0.3, 0.32],
};
const COLOR = { ok: '#1a7a3d', bad: '#b42318', key: '#1d4ed8', ink: '#57534e', amber: '#b45309' };

function btreePhaseOf(s, api) {
  if (s.phase !== 'crash') return s.phase;
  return s.wal && api.since(s.stamp) > 1.4 ? 'recovered' : 'crash';
}

function btreeScene(s, t, api) {
  const phase = btreePhaseOf(s, api);
  const split = phase !== 'before';
  const lost = phase === 'crash' && !s.wal;
  const torn = phase === 'crash';
  const root = [0, 1.55, -0.4], left = [-1.7, -0.15, -0.4], right = [1.7, -0.15, -0.4];
  const slab = [2.6, 0.32, 1.5];

  api.box([0, -1.2, 0.2], [8.6, 0.12, 5.2], [0.9, 0.87, 0.82]);
  if (split) {
    api.box(root, slab, C.page);
    api.box([root[0] + 0.6, root[1] + 0.25, root[2]], [0.3, 0.18, 0.5], C.keyNew);
    api.box([root[0] - 0.6, root[1] + 0.25, root[2]], [0.3, 0.18, 0.5], C.key);
    api.beam([root[0] - 0.6, root[1] - 0.16, root[2]], [left[0], left[1] + 0.16, left[2]], 0.035, C.ink);
  }

  const leftKeys = split ? [10, 20, 30] : [10, 20, 30, 40];
  api.box(left, slab, C.page);
  leftKeys.forEach((k, i) => api.box([left[0] - 0.9 + i * 0.6, left[1] + 0.25, left[2]], [0.42, 0.2, 0.7], C.key));

  if (split) {
    const pageColor = lost ? C.zero : torn ? [0.96, 0.84, 0.8] : C.page;
    api.box(right, slab, pageColor);
    if (!torn) [40, 50].forEach((k, i) => api.box([right[0] - 0.3 + i * 0.6, right[1] + 0.25, right[2]], [0.42, 0.2, 0.7], i ? C.keyNew : C.key));
    if (torn) [40, 50].forEach((k, i) => api.box([right[0] - 0.3 + i * 0.6, right[1] + 0.25, right[2]], [0.42, 0.2, 0.7], C.bad, { alpha: 0.25 }));
    api.beam([root[0] + 0.6, root[1] - 0.16, root[2]], [right[0], right[1] + 0.16, right[2]], 0.035, torn ? C.bad : C.ink);
  }

  const records = split && s.wal ? ['page #2 image', 'page #1 image', 'page #3 image', 'commit'] : [];
  const tapeZ = 1.65;
  api.box([0, -0.95, tapeZ], [7.4, 0.08, 0.7], C.tape);
  const grow = Math.min(1, api.since(s.stamp) / 0.9);
  records.forEach((r, i) => {
    const x = -3.1 + i * 0.95;
    const y = phase === 'split' ? lerp(0.6, -0.78, clamp(grow * 4 - i, 0, 1)) : -0.78;
    api.box([x, y, tapeZ], [0.82, 0.24, 0.55], i === 3 ? [0.05, 0.4, 0.2] : C.ok);
  });
  if (phase === 'recovered') {
    const pulse = 0.5 + 0.5 * Math.sin(t * 5);
    api.beam([-3.1, -0.66, tapeZ], [right[0], right[1] - 0.16, right[2]], 0.03, C.ok, { alpha: 0.5 + pulse * 0.4 });
  }
  if (torn) api.sphere([2.6, 1.3, 0.6], 0.22 + 0.04 * Math.sin(t * 8), C.bad, { glow: 0.3 });
  if (torn) api.label([2.6, 1.3, 0.6], '⚡ Power cut', COLOR.bad);

  if (split) api.label(root, 'Page #3 parent: 40 → page #2', COLOR.ink);
  api.label(left, split ? 'Page #1 leaf: 10 20 30' : 'Page #1 leaf: 10 20 30 40 (full)', COLOR.key);
  if (split) {
    const text = lost ? 'Page #2: all zeros, 40 50 lost' : torn ? 'Page #2: torn by power cut' : phase === 'recovered' ? 'Page #2 rebuilt: 40 50' : 'Page #2 leaf: 40 50';
    api.label(right, text, lost || torn ? COLOR.bad : phase === 'recovered' ? COLOR.ok : COLOR.key);
  }
  api.label([-1.2, -0.7, tapeZ], s.wal ? (records.length ? 'Log: 3 page images + commit' : 'Log ON: empty so far') : 'Log OFF: nothing saved', s.wal ? COLOR.ok : COLOR.ink);

  const cap = {
    before: 'Leaf page #1 is full with keys 10, 20, 30, 40. Press Insert 50 to split it and allocate page #2 and parent page #3.',
    split: s.wal
      ? 'Split done: page #1 keeps 10, 20, 30, new page #2 holds 40, 50, and new parent page #3 points at both. The log saved a full copy of all three pages first.'
      : 'Split done in memory: page #1 keeps 10, 20, 30, new page #2 holds 40, 50, and new parent page #3 points at both. Nothing was logged. Now pull the power.',
    crash: s.wal ? 'Power lost mid-split. Page #2 never reached the disk. Recovery is reading the log…' : 'Power lost mid-split with the log off. Parent page #3 points at page #2, but page #2 is all zeros: keys 40 and 50 are gone.',
    recovered: 'Restart: recovery copied the saved page #2 image from the log back onto the disk. All five keys are readable.',
  };
  api.caption(cap[phase]);
}

const btreeSpec = (initial) => ({
  label: 'Three 4 KB B+Tree pages above a write-ahead log tape',
  camera: { yaw: 0.35, pitch: 0.4, dist: 7.6, target: [0, 0.35, 0.3] },
  state: { wal: false, phase: 'before', ...initial },
  controls: [{ key: 'wal', label: 'Write-ahead log', options: [[false, 'Log OFF'], [true, 'Log ON']] }],
  actions: [
    { label: 'Insert 50 (leaf split)', run: () => ({ phase: 'split' }) },
    { label: '⚡ Pull power mid-split', run: () => ({ phase: 'crash' }) },
    { label: 'Start over', run: () => ({ phase: 'before' }) },
  ],
  scene: btreeScene,
  onChange: initial.onChange,
});

export function mountBtreeWal3dStage(container, initialState = {}) {
  return createIvyStage(container, btreeSpec(initialState));
}
