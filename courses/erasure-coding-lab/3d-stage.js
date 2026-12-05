// Reed-Solomon shard rack: pull drives, watch P and Q rebuild them.
// Interactive 3D stage: WebGL scene with a flat 2D canvas fallback (add ?renderer=2d to force it).
// CSP safe: no inline styles, no network calls, no dependencies outside this course.
import { encode, recover } from './rs-engine.js';

const TAU = Math.PI * 2;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const lerp = (a, b, t) => a + (b - a) * t;

function mat4Multiply(a, b) {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) {
    const b0 = b[c * 4], b1 = b[c * 4 + 1], b2 = b[c * 4 + 2], b3 = b[c * 4 + 3];
    o[c * 4] = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3;
    o[c * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3;
    o[c * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
    o[c * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
  }
  return o;
}

function mat4Perspective(fovRad, aspect, near, far) {
  const f = 1 / Math.tan(fovRad / 2);
  const nf = 1 / (near - far);
  const o = new Float32Array(16);
  o[0] = f / Math.max(0.1, aspect);
  o[5] = f;
  o[10] = (far + near) * nf;
  o[11] = -1;
  o[14] = 2 * far * near * nf;
  return o;
}

function mat4LookAt(eye, target) {
  let zx = eye[0] - target[0], zy = eye[1] - target[1], zz = eye[2] - target[2];
  const zl = Math.hypot(zx, zy, zz) || 1;
  zx /= zl; zy /= zl; zz /= zl;
  let xx = zz, xy = 0, xz = -zx;
  const xl = Math.hypot(xx, xy, xz) || 1;
  xx /= xl; xz /= xl;
  const yx = zy * xz - zz * xy;
  const yy = zz * xx - zx * xz;
  const yz = zx * xy - zy * xx;
  const o = new Float32Array(16);
  o[0] = xx; o[4] = xy; o[8] = xz; o[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
  o[1] = yx; o[5] = yy; o[9] = yz; o[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
  o[2] = zx; o[6] = zy; o[10] = zz; o[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
  o[15] = 1;
  return o;
}

function mat4TRS(pos, rot, scale) {
  const [tx, ty, tz] = pos;
  const [rx, ry, rz] = rot;
  const [sx, sy, sz] = scale;
  const cx = Math.cos(rx), sxr = Math.sin(rx);
  const cy = Math.cos(ry), syr = Math.sin(ry);
  const cz = Math.cos(rz), szr = Math.sin(rz);
  const o = new Float32Array(16);
  o[0] = cy * cz * sx;
  o[1] = cy * szr * sx;
  o[2] = -syr * sx;
  o[4] = (sxr * syr * cz - cx * szr) * sy;
  o[5] = (sxr * syr * szr + cx * cz) * sy;
  o[6] = sxr * cy * sy;
  o[8] = (cx * syr * cz + sxr * szr) * sz;
  o[9] = (cx * syr * szr - sxr * cz) * sz;
  o[10] = cx * cy * sz;
  o[12] = tx; o[13] = ty; o[14] = tz; o[15] = 1;
  return o;
}

function projectPoint(vp, p, w, h) {
  const x = vp[0] * p[0] + vp[4] * p[1] + vp[8] * p[2] + vp[12];
  const y = vp[1] * p[0] + vp[5] * p[1] + vp[9] * p[2] + vp[13];
  const z = vp[2] * p[0] + vp[6] * p[1] + vp[10] * p[2] + vp[14];
  const pw = vp[3] * p[0] + vp[7] * p[1] + vp[11] * p[2] + vp[15];
  if (pw <= 0.05) return { sx: 0, sy: 0, z: -1, visible: false };
  const nx = x / pw, ny = y / pw;
  return { sx: (nx * 0.5 + 0.5) * w, sy: (1 - (ny * 0.5 + 0.5)) * h, z: z / pw, visible: nx >= -1.35 && nx <= 1.35 && ny >= -1.35 && ny <= 1.35 };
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
  const tri = [];
  for (const [n, a, b, c, d] of faces) for (const v of [a, b, c, a, c, d]) tri.push(...v, ...n);
  const corners = [
    [-0.5, -0.5, -0.5], [0.5, -0.5, -0.5], [0.5, 0.5, -0.5], [-0.5, 0.5, -0.5],
    [-0.5, -0.5, 0.5], [0.5, -0.5, 0.5], [0.5, 0.5, 0.5], [-0.5, 0.5, 0.5],
  ];
  const wire = [];
  for (const [i, j] of [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]]) {
    wire.push(...corners[i], 0, 1, 0, ...corners[j], 0, 1, 0);
  }
  return { tri: new Float32Array(tri), wire: new Float32Array(wire) };
}

function buildSphere(latBands = 12, lonBands = 18) {
  const pts = [];
  for (let lat = 0; lat <= latBands; lat++) {
    const t = (lat * Math.PI) / latBands, st = Math.sin(t), ct = Math.cos(t);
    for (let lon = 0; lon <= lonBands; lon++) {
      const p = (lon * TAU) / lonBands;
      const x = Math.cos(p) * st, y = ct, z = Math.sin(p) * st;
      pts.push([x * 0.5, y * 0.5, z * 0.5, x, y, z]);
    }
  }
  const v = [], s = lonBands + 1;
  for (let lat = 0; lat < latBands; lat++) {
    for (let lon = 0; lon < lonBands; lon++) {
      const a = pts[lat * s + lon], b = pts[(lat + 1) * s + lon], c = pts[(lat + 1) * s + lon + 1], d = pts[lat * s + lon + 1];
      v.push(...a, ...b, ...c, ...a, ...c, ...d);
    }
  }
  return new Float32Array(v);
}

function buildCyl(segs = 20) {
  const v = [], r = 0.5;
  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * TAU, a1 = ((i + 1) / segs) * TAU;
    const x0 = Math.cos(a0), z0 = Math.sin(a0), x1 = Math.cos(a1), z1 = Math.sin(a1);
    v.push(
      x0 * r, -0.5, z0 * r, x0, 0, z0, x1 * r, -0.5, z1 * r, x1, 0, z1, x1 * r, 0.5, z1 * r, x1, 0, z1,
      x0 * r, -0.5, z0 * r, x0, 0, z0, x1 * r, 0.5, z1 * r, x1, 0, z1, x0 * r, 0.5, z0 * r, x0, 0, z0,
    );
  }
  return new Float32Array(v);
}

function buildTorus(majorR = 0.5, tubeR = 0.04, segs = 36, tSegs = 8) {
  const v = [];
  const pt = (u, w) => {
    const cu = Math.cos(u), su = Math.sin(u), cw = Math.cos(w), sw = Math.sin(w), r = majorR + tubeR * cw;
    return [r * cu, tubeR * sw, r * su, cw * cu, sw, cw * su];
  };
  for (let i = 0; i < segs; i++) {
    const u0 = (i / segs) * TAU, u1 = ((i + 1) / segs) * TAU;
    for (let j = 0; j < tSegs; j++) {
      const w0 = (j / tSegs) * TAU, w1 = ((j + 1) / tSegs) * TAU;
      const a = pt(u0, w0), b = pt(u1, w0), c = pt(u1, w1), d = pt(u0, w1);
      v.push(...a, ...b, ...c, ...a, ...c, ...d);
    }
  }
  return new Float32Array(v);
}

const VS = `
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
}`;

const FS = `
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
}`;


// Box corners and faces shared by the 2D canvas fallback.
const BOX_CORNERS = [
  [-0.5, -0.5, -0.5], [0.5, -0.5, -0.5], [0.5, 0.5, -0.5], [-0.5, 0.5, -0.5],
  [-0.5, -0.5, 0.5], [0.5, -0.5, 0.5], [0.5, 0.5, 0.5], [-0.5, 0.5, 0.5],
];
const BOX_FACES = [
  [[4, 5, 6, 7], [0, 0, 1]], [[1, 0, 3, 2], [0, 0, -1]], [[3, 7, 6, 2], [0, 1, 0]],
  [[0, 1, 5, 4], [0, -1, 0]], [[5, 1, 2, 6], [1, 0, 0]], [[0, 4, 7, 3], [-1, 0, 0]],
];
const LIGHT = (() => { const l = Math.hypot(5, 9, 6); return [5 / l, 9 / l, 6 / l]; })();

function applyMat(m, p) {
  return [
    m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12],
    m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13],
    m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14],
  ];
}

function rgba(c, k, a) {
  const ch = (v) => Math.round(clamp(v * k, 0, 1) * 255);
  return `rgba(${ch(c[0])},${ch(c[1])},${ch(c[2])},${a})`;
}

// 2D canvas fallback: painter-sorted, flat-shaded boxes and spheres.
function paintFallback(ctx, draws, vp, w, h) {
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, w, h);
  const polys = [];
  for (const d of draws) {
    const a = d.color[3] ?? 1;
    if (d.mesh === "sphere") {
      const c = projectPoint(vp, d.pos, w, h);
      const e = projectPoint(vp, [d.pos[0], d.pos[1] + d.scale[1] / 2, d.pos[2]], w, h);
      if (c.z < -1) continue;
      polys.push({ z: c.z, circle: [c.sx, c.sy, Math.max(1.5, Math.hypot(e.sx - c.sx, e.sy - c.sy))], fill: rgba(d.color, 1, a) });
      continue;
    }
    if (d.mesh !== "box" && d.mesh !== "boxWire") continue;
    const m = mat4TRS(d.pos, d.rot, d.scale);
    const pts = BOX_CORNERS.map((p) => projectPoint(vp, applyMat(m, p), w, h));
    if (pts.some((p) => p.z < -1)) continue;
    for (const [idx, n] of BOX_FACES) {
      const q = idx.map((i) => pts[i]);
      const cross = (q[1].sx - q[0].sx) * (q[2].sy - q[0].sy) - (q[1].sy - q[0].sy) * (q[2].sx - q[0].sx);
      if (cross > 0 && d.mesh === "box") continue;
      const wn = applyMat(m, n).map((v, i) => v - m[12 + i]);
      const nl = Math.hypot(...wn) || 1;
      const shade = d.unlit ? 1 : 0.35 + 0.65 * Math.max(0, (wn[0] * LIGHT[0] + wn[1] * LIGHT[1] + wn[2] * LIGHT[2]) / nl);
      const z = d.under ? Infinity : q.reduce((s, p) => s + p.z, 0) / 4; // floors paint first
      if (d.mesh === "boxWire") polys.push({ z, pts: q, stroke: rgba(d.color, 1, a) });
      else polys.push({ z, pts: q, fill: rgba(d.color, shade, a) });
    }
  }
  polys.sort((p, q) => q.z - p.z);
  for (const p of polys) {
    ctx.beginPath();
    if (p.circle) ctx.arc(p.circle[0], p.circle[1], p.circle[2], 0, TAU);
    else { ctx.moveTo(p.pts[0].sx, p.pts[0].sy); for (const v of p.pts.slice(1)) ctx.lineTo(v.sx, v.sy); ctx.closePath(); }
    if (p.fill) { ctx.fillStyle = p.fill; ctx.fill(); }
    if (p.stroke) { ctx.strokeStyle = p.stroke; ctx.lineWidth = 1; ctx.stroke(); }
  }
}

// Light paper HUD: white rounded pills, dark ink, coloured rim and leader line.
const PAPER = "#FAF8F4", PILL = "#ffffff", INK = "#1f2328";
const GAP = 6, EDGE = 8; // px between pills, px from the canvas edge

// Deterministic lanes: pills for labels marked lane "top" stack in rows from the
// top edge, "bottom" in rows from the bottom edge, each row filled left to right
// by anchor x, so no pill sits on the 3D objects or on another pill.
function laneLayout(boxes, w, h, fromBottom) {
  const rows = [], placed = [];
  for (const b of [...boxes].sort((a, c) => a.ax - c.ax)) {
    const x = clamp(b.ax - b.bw / 2, EDGE, w - b.bw - EDGE);
    let r = rows.findIndex((right) => x >= right + GAP);
    if (r < 0) { r = rows.length; rows.push(-Infinity); }
    const y = fromBottom ? h - EDGE - b.bh - r * (b.bh + GAP) : EDGE + r * (b.bh + GAP);
    if (y < EDGE || y + b.bh > h - EDGE) continue;
    rows[r] = x + b.bw;
    placed.push({ ...b, x, y });
  }
  return placed;
}

const overlaps = (r1, r2) => r1.x < r2.x + r2.bw + GAP && r1.x + r1.bw + GAP > r2.x
  && r1.y < r2.y + r2.bh + GAP && r1.y + r1.bh + GAP > r2.y;

// Labels without a lane go as close to their anchor as a free slot allows.
function nearLayout(boxes, placed, w, h) {
  const cands = [[0, 0]];
  for (let s = 1; s <= 8; s++) {
    const dy = s * (boxes[0]?.bh + GAP);
    cands.push([0, -dy], [0, dy]);
    if (s <= 4) cands.push([-s * 30, -dy / 2], [s * 30, -dy / 2], [-s * 30, dy / 2], [s * 30, dy / 2]);
  }
  for (const b of boxes) {
    const free = cands
      .map(([ox, oy]) => ({ x: clamp(b.x + ox, EDGE, w - b.bw - EDGE), y: clamp(b.y + oy, EDGE, h - b.bh - EDGE), bw: b.bw, bh: b.bh }))
      .find((c) => !placed.some((p) => overlaps(c, p)));
    if (free) placed.push({ ...b, x: free.x, y: free.y }); // never draw a label on top of another one
  }
  return placed;
}

function drawPill(hctx, lb, padX) {
  const cx = lb.x + lb.bw / 2, ey = lb.ay < lb.y ? lb.y : lb.ay > lb.y + lb.bh ? lb.y + lb.bh : lb.y + lb.bh / 2;
  if (Math.hypot(cx - lb.ax, ey - lb.ay) > 10) {
    hctx.strokeStyle = lb.b; hctx.lineWidth = 1.2;
    hctx.beginPath(); hctx.moveTo(lb.ax, lb.ay); hctx.lineTo(cx, ey); hctx.stroke();
    hctx.fillStyle = lb.b;
    hctx.beginPath(); hctx.arc(lb.ax, lb.ay, 2.5, 0, TAU); hctx.fill();
  }
  hctx.fillStyle = PILL; hctx.strokeStyle = lb.b; hctx.lineWidth = 1.5;
  hctx.beginPath();
  if (hctx.roundRect) hctx.roundRect(lb.x, lb.y, lb.bw, lb.bh, 6); else hctx.rect(lb.x, lb.y, lb.bw, lb.bh);
  hctx.fill(); hctx.stroke();
  hctx.fillStyle = INK;
  hctx.fillText(lb.text, lb.x + padX, lb.y + lb.bh / 2 + 0.5, lb.bw - padX * 2);
}

function paintLabels(hctx, labels, vp, w, h) {
  const compact = w < 460;
  hctx.font = compact ? "700 10px Menlo, Consolas, monospace" : "700 11px Menlo, Consolas, monospace";
  hctx.textBaseline = "middle";
  const padX = compact ? 6 : 8, bh = compact ? 18 : 20;
  const boxes = labels
    .map((lb) => ({ ...lb, pt: projectPoint(vp, lb.p, w, h) }))
    .filter((x) => x.pt.visible)
    .map((lb) => {
      const bw = Math.min(w - EDGE * 2, hctx.measureText(lb.text).width + padX * 2);
      const ax = clamp(lb.pt.sx, 10, w - 10), ay = clamp(lb.pt.sy, 10, h - 10);
      return { ...lb, ax, ay, x: clamp(ax - bw / 2, EDGE, w - bw - EDGE), y: clamp(ay - bh / 2, EDGE, h - bh - EDGE), bw, bh };
    });
  const placed = [
    ...laneLayout(boxes.filter((b) => b.lane === "top"), w, h, false),
    ...laneLayout(boxes.filter((b) => b.lane === "bottom"), w, h, true),
  ].reduce((acc, b) => (acc.some((p) => overlaps(b, p)) ? acc : [...acc, b]), []);
  const loose = boxes.filter((b) => !b.lane).sort((a, b) => a.ay - b.ay || a.ax - b.ax);
  nearLayout(loose, placed, w, h);
  for (const lb of placed) drawPill(hctx, lb, padX);
  return placed.length;
}

function initGl(gl) {
  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, VS));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  const loc = {};
  for (const a of ["aPos", "aNorm"]) loc[a] = gl.getAttribLocation(prog, a);
  for (const u of ["uModel", "uVP", "uColor", "uEmissive", "uEye", "uUnlit"]) loc[u] = gl.getUniformLocation(prog, u);
  const mk = (arr) => {
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW);
    return { buf, count: arr.length / 6 };
  };
  const box = buildBox();
  const meshes = { box: mk(box.tri), boxWire: mk(box.wire), sphere: mk(buildSphere()) };
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  return { prog, loc, meshes };
}

function paintGl(gl, g, draws, vp, eye, canvas) {
  const { prog, loc, meshes } = g;
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.clearColor(0.980, 0.973, 0.957, 1.0); // #FAF8F4 paper
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.useProgram(prog);
  gl.uniformMatrix4fv(loc.uVP, false, vp);
  gl.uniform3fv(loc.uEye, new Float32Array(eye));
  const pass = (items, mask, add) => {
    gl.depthMask(mask);
    gl.blendFunc(gl.SRC_ALPHA, add ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
    for (const d of items) {
      const m = meshes[d.mesh];
      gl.bindBuffer(gl.ARRAY_BUFFER, m.buf);
      gl.enableVertexAttribArray(loc.aPos);
      gl.vertexAttribPointer(loc.aPos, 3, gl.FLOAT, false, 24, 0);
      gl.enableVertexAttribArray(loc.aNorm);
      gl.vertexAttribPointer(loc.aNorm, 3, gl.FLOAT, false, 24, 12);
      gl.uniformMatrix4fv(loc.uModel, false, mat4TRS(d.pos, d.rot, d.scale));
      gl.uniform4f(loc.uColor, d.color[0], d.color[1], d.color[2], d.color[3] ?? 1);
      const em = d.emissive || [0, 0, 0];
      gl.uniform3f(loc.uEmissive, em[0], em[1], em[2]);
      gl.uniform1f(loc.uUnlit, d.unlit ? 1 : 0);
      gl.drawArrays(d.mode === "lines" ? gl.LINES : gl.TRIANGLES, 0, m.count);
    }
  };
  pass(draws.filter((d) => !d.additive && (d.color[3] ?? 1) >= 0.99), true, false);
  pass(draws.filter((d) => d.additive || (d.color[3] ?? 1) < 0.99), false, false);
  gl.depthMask(true);
}

function sceneApi() {
  const draws = [], labels = [];
  return {
    draws, labels,
    box: (pos, scale, color, o = {}) => draws.push({ mesh: "box", pos, rot: o.rot || [0, 0, 0], scale, color, ...o }),
    wire: (pos, scale, color, o = {}) => draws.push({ mesh: "boxWire", mode: "lines", pos, rot: [0, 0, 0], scale, color, unlit: true, ...o }),
    sphere: (pos, r, color, o = {}) => draws.push({ mesh: "sphere", pos, rot: [0, 0, 0], scale: [r * 2, r * 2, r * 2], color, ...o }),
    label: (p, text, b, lane) => labels.push({ p, text, b, lane }),
  };
}

// cfg: { prefix, ariaLabel, cam, state, controls: [{ label, pressed?(s), apply(s) -> partial }], scene(t, s, api), describe(s) }
function createStage(hostEl, cfg) {
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  const P = cfg.prefix;
  const wrap = el("div", "ivy3d-wrap " + P + "-wrap");
  const viewport = el("div", "ivy3d-viewport");
  const glCanvas = el("canvas", "ivy3d-gl");
  glCanvas.setAttribute("role", "img");
  glCanvas.setAttribute("aria-label", cfg.ariaLabel);
  const hudCanvas = el("canvas", "ivy3d-hud");
  hudCanvas.setAttribute("aria-hidden", "true");
  viewport.append(glCanvas, hudCanvas);

  const controls = el("div", "ivy3d-bar");
  controls.setAttribute("role", "group");
  controls.setAttribute("aria-label", cfg.ariaLabel + " controls");
  const viewBar = el("div", "ivy3d-bar ivy3d-viewbar");
  const readout = el("p", "ivy3d-readout");
  readout.setAttribute("aria-live", "polite");
  wrap.append(viewport, controls, viewBar, readout);
  hostEl.append(wrap);

  const home = { ...cfg.cam, target: [...cfg.cam.target] };
  const cam = { ...home, target: [...home.target] };
  let goal = { ...home, target: [...home.target] };
  let state = { ...cfg.state };
  const reduced = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  let playing = !reduced, clock = 0, last = 0;

  const ctlButtons = cfg.controls.map((c) => {
    const b = el("button", "ivy3d-btn", c.label);
    b.type = "button";
    b.addEventListener("click", () => { state = { ...state, ...c.apply(state) }; sync(); });
    controls.append(b);
    return [b, c];
  });
  const playBtn = el("button", "ivy3d-btn", playing ? "Pause" : "Play");
  playBtn.type = "button";
  playBtn.addEventListener("click", () => { playing = !playing; playBtn.textContent = playing ? "Pause" : "Play"; });
  const resetBtn = el("button", "ivy3d-btn", "Reset view");
  resetBtn.type = "button";
  resetBtn.addEventListener("click", () => { goal = { ...home, target: [...home.target] }; });
  const hint = el("span", "ivy3d-hint", "Drag to orbit · scroll to zoom");
  viewBar.append(playBtn, resetBtn, hint);

  function sync() {
    for (const [b, c] of ctlButtons) if (c.pressed) b.setAttribute("aria-pressed", String(Boolean(c.pressed(state))));
    readout.textContent = cfg.describe(state);
  }
  sync();

  const force2d = /[?&]renderer=2d(&|$)/.test(location.search);
  const gl = force2d ? null : glCanvas.getContext("webgl", { antialias: true, alpha: false });
  const g = gl ? initGl(gl) : null;
  const fallbackCtx = g ? null : glCanvas.getContext("2d");
  wrap.dataset.renderer = g ? "webgl" : "canvas2d";
  const hctx = hudCanvas.getContext("2d");

  let dragging = false, lx = 0, ly = 0;
  glCanvas.addEventListener("pointerdown", (ev) => { dragging = true; lx = ev.clientX; ly = ev.clientY; glCanvas.setPointerCapture(ev.pointerId); });
  glCanvas.addEventListener("pointermove", (ev) => {
    if (!dragging) return;
    goal.yaw -= (ev.clientX - lx) * 0.0085;
    goal.pitch = clamp(goal.pitch + (ev.clientY - ly) * 0.007, 0.08, 1.45);
    lx = ev.clientX; ly = ev.clientY;
  });
  const end = () => { dragging = false; };
  glCanvas.addEventListener("pointerup", end);
  glCanvas.addEventListener("pointercancel", end);
  glCanvas.addEventListener("wheel", (ev) => { ev.preventDefault(); goal.dist = clamp(goal.dist + ev.deltaY * 0.006, home.dist * 0.55, home.dist * 1.6); }, { passive: false });

  let raf = 0;
  const frame = (now) => {
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
    last = now;
    if (playing) clock += dt;
    const rect = viewport.getBoundingClientRect();
    const w = Math.max(240, Math.round(rect.width || 560));
    const h = Math.max(200, Math.round(rect.height || 300));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (glCanvas.width !== Math.round(w * dpr) || glCanvas.height !== Math.round(h * dpr)) {
      glCanvas.width = hudCanvas.width = Math.round(w * dpr);
      glCanvas.height = hudCanvas.height = Math.round(h * dpr);
    }
    cam.yaw = lerp(cam.yaw, goal.yaw, 0.12);
    cam.pitch = lerp(cam.pitch, goal.pitch, 0.12);
    cam.dist = lerp(cam.dist, goal.dist, 0.12);
    const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
    const eye = [cam.target[0] + cam.dist * cp * Math.sin(cam.yaw), cam.target[1] + cam.dist * sp, cam.target[2] + cam.dist * cp * Math.cos(cam.yaw)];
    const fit = w / h < 1.25 ? 1.25 / (w / h) : 1; // keep the whole scene in a narrow phone frame
    const vp = mat4Multiply(mat4Perspective((Math.min(80, 40 * fit) * Math.PI) / 180, w / h, 0.1, 80), mat4LookAt(eye, cam.target));
    const api = sceneApi();
    const next = cfg.scene(clock, state, api, playing ? dt : 0);
    if (next) state = { ...state, ...next };
    if (g) paintGl(gl, g, api.draws, vp, eye, glCanvas);
    else if (fallbackCtx) { fallbackCtx.setTransform(dpr, 0, 0, dpr, 0, 0); paintFallback(fallbackCtx, api.draws, vp, w, h); }
    if (hctx) {
      hctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      hctx.clearRect(0, 0, w, h);
      wrap.dataset.labels = String(paintLabels(hctx, api.labels, vp, w, h));
      wrap.dataset.labelsWanted = String(api.labels.length);
    }
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);

  return {
    element: wrap,
    get state() { return { ...state }; },
    update(partial) { state = { ...state, ...partial }; sync(); },
    destroy() { if (raf) cancelAnimationFrame(raf); raf = 0; wrap.remove(); },
  };
}

// Reed-Solomon (k = 4 data + m = 2 check) shard rack. The bytes come from the
// course's own rs-engine.js: encode() writes P and Q, recover() rebuilds the gaps.
const K = 4, M = 2;
const NAMES = ["D0", "D1", "D2", "D3", "P", "Q"];
const DATA = ["Phot", "o of", " a c", "at!!"].map((s) => Array.from(s, (ch) => ch.charCodeAt(0)));
const SHARDS = encode(DATA, M).map((row) => Array.from(row));
const hex = (v) => "0x" + v.toString(16).padStart(2, "0").toUpperCase();
const COL = {
  data: [0.23, 0.51, 0.96], check: [0.92, 0.58, 0.06], ok: [0.06, 0.72, 0.51],
  bad: [0.88, 0.17, 0.18], deck: [0.86, 0.84, 0.8], ghost: [0.55, 0.6, 0.68],
};
const CSS = { data: "#2563eb", check: "#d97706", ok: "#059669", bad: "#dc2626" };

export function rebuildPlan(down) {
  const shards = SHARDS.map((row, i) => (down.includes(i) ? null : row));
  try {
    const r = recover(shards, K, M);
    return { ok: true, selected: r.selected, rebuilt: r.shards.map((row) => Array.from(row)) };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

function toggle(i) {
  return (s) => {
    const down = s.down.includes(i) ? s.down.filter((x) => x !== i) : [...s.down, i].sort();
    return { down, plan: rebuildPlan(down), since: 0 };
  };
}

function drawRack(t, s, api, dt) {
  const since = s.since + dt;
  const grow = clamp(since / 1.6, 0, 1);
  const { plan } = s;
  api.box([0, -1.45, 0], [10.2, 0.14, 2.6], [...COL.deck, 1], { under: true });
  api.wire([0, -1.38, 0], [10.25, 0.02, 2.65], [0.55, 0.52, 0.47, 0.6]);
  for (let i = 0; i < K + M; i++) {
    const x = -3.75 + i * 1.5;
    const base = i < K ? COL.data : COL.check;
    const lost = s.down.includes(i);
    const frame = lost ? (plan.ok ? COL.ok : COL.bad) : base;
    api.wire([x, 0, 0], [1.16, 2.6, 1.3], [...frame, 0.95]);
    if (!lost) api.box([x, 0, 0], [1.08, 2.52, 1.22], [0.93, 0.92, 0.89, 1]);
    for (let r = 0; r < 4; r++) {
      const y = -0.85 + r * 0.58;
      if (!lost) { api.box([x, y, 0.02], [0.9, 0.34, 1.26], [...base, 1]); continue; }
      if (!plan.ok) { api.box([x, y, 0], [0.9, 0.34, 1.2], [...COL.bad, 0.25 + 0.15 * Math.sin(t * 6)], { additive: true }); continue; }
      const k = clamp(grow * 4 - r, 0, 1);
      if (k > 0) api.box([x, y, 0], [0.9 * k, 0.34, 1.2 * k], [...COL.ok, 0.9], { emissive: [0.02, 0.3, 0.15] });
      else api.wire([x, y, 0], [0.9, 0.34, 1.2], [...COL.ghost, 0.6]);
    }
    const shown = lost && plan.ok ? plan.rebuilt[i][0] : SHARDS[i][0];
    let text = NAMES[i] + " " + hex(shown);
    let color = i < K ? CSS.data : CSS.check;
    if (lost) { text = plan.ok ? NAMES[i] + " rebuilt " + hex(shown) : NAMES[i] + " lost"; color = plan.ok ? CSS.ok : CSS.bad; }
    api.label([x, 1.32, 0], text, color, "top");
  }
  if (plan.ok && s.down.length) {
    for (const src of plan.selected) {
      for (const dst of s.down) {
        for (let j = 0; j < 3; j++) {
          const ph = (t * 0.9 + j / 3 + src * 0.07) % 1;
          const x = lerp(-3.75 + src * 1.5, -3.75 + dst * 1.5, ph);
          api.sphere([x, 1.45 + Math.sin(ph * Math.PI) * 0.35, 0.75], 0.07, [...COL.ok, 1], { emissive: [0.05, 0.3, 0.15] });
        }
      }
    }
  }
  if (!plan.ok) api.label([0, -1.2, 1.4], `${s.down.length} lost, only 2 checks: unrecoverable`, CSS.bad, "bottom");
  else if (s.down.length) api.label([0, -1.2, 1.4], `Solved from ${plan.selected.map((i) => NAMES[i]).join(" ")}`, CSS.ok, "bottom");
  else api.label([0, -1.2, 1.4], "All 6 drives read · pull any 2", CSS.data, "bottom");
  return { since };
}

export function mountErasure3dStage(hostEl, opts = {}) {
  const down = opts.down || [];
  return createStage(hostEl, {
    prefix: "ec3d",
    ariaLabel: "3D drive rack: four data drives D0 to D3 and two check drives P and Q",
    cam: { yaw: 0.32, pitch: 0.3, dist: 10.5, target: [0, 0.35, 0] },
    state: { down, plan: rebuildPlan(down), since: 0 },
    controls: [
      ...NAMES.map((n, i) => ({ label: "Pull " + n, pressed: (s) => s.down.includes(i), apply: toggle(i) })),
      { label: "Put all back", apply: () => ({ down: [], plan: rebuildPlan([]), since: 0 }) },
    ],
    scene: drawRack,
    describe(s) {
      const lost = s.down.map((i) => NAMES[i]);
      if (!lost.length) return "All six drives read. The photo is split across D0 to D3, and P and Q hold two different check sums of those four. Pull drives to see what can be rebuilt.";
      if (!s.plan.ok) return `${lost.join(", ")} are offline. Three unknowns and only two check sums: the missing pieces cannot be worked out, so the photo is lost.`;
      return `${lost.join(" and ")} offline. Any four surviving drives give four equations for four unknowns, so ${lost.join(" and ")} ${lost.length === 1 ? "is" : "are"} rebuilt byte for byte from ${s.plan.selected.map((i) => NAMES[i]).join(", ")}.`;
    },
  });
}
