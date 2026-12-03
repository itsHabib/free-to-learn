// Self-contained Interactive 3D BVH Sibling Bounding-Box & Laser Ray Stage.
// Strict CSP safe: zero inline styles, zero network calls, zero external dependencies.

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

function buildSphere(latBands = 14, lonBands = 20) {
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

function buildCyl(segs = 16) {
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

function buildPrism() {
  const top = [0, 0.58, 0], bot = [0, -0.58, 0], ring = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    ring.push([Math.cos(a) * 0.52, 0, Math.sin(a) * 0.52]);
  }
  const v = [];
  const tri = (a, b, c) => {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz) || 1;
    nx /= l; ny /= l; nz /= l;
    v.push(...a, nx, ny, nz, ...b, nx, ny, nz, ...c, nx, ny, nz);
  };
  for (let i = 0; i < 6; i++) {
    const p0 = ring[i], p1 = ring[(i + 1) % 6];
    tri(top, p1, p0);
    tri(bot, p0, p1);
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

function hitAABB(orig, dir, center, size) {
  let tmin = -Infinity, tmax = Infinity;
  for (let i = 0; i < 3; i++) {
    const lo = center[i] - size[i] * 0.5;
    const hi = center[i] + size[i] * 0.5;
    const inv = 1 / (dir[i] || 1e-9);
    let t0 = (lo - orig[i]) * inv;
    let t1 = (hi - orig[i]) * inv;
    if (inv < 0) { const tmp = t0; t0 = t1; t1 = tmp; }
    tmin = Math.max(tmin, t0);
    tmax = Math.min(tmax, t1);
    if (tmax < tmin) return null;
  }
  return tmax > 0 ? Math.max(0, tmin) : null;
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
  float rim = pow(1.0 - max(dot(N, V), 0.0), 2.6) * 0.48;
  vec3 col = uColor.rgb * (0.3 + 0.7 * diff) + vec3(0.95, 0.98, 1.0) * spec + (uColor.rgb + 0.3) * rim + uEmissive;
  gl_FragColor = vec4(col, uColor.a);
}`;

const PAL = {
  cyan: [0.13, 0.83, 0.93],
  emerald: [0.06, 0.72, 0.51],
  amber: [0.92, 0.58, 0.06],
  crimson: [0.88, 0.17, 0.18],
  slate: [0.24, 0.31, 0.42],
  silver: [0.76, 0.82, 0.9],
  deck: [0.11, 0.16, 0.25],
};

export function mountRaytracer3dStage(hostEl, initialOpts = {}) {
  const wrap = document.createElement("div");
  wrap.className = "rt-3d-wrap";

  const viewport = document.createElement("div");
  viewport.className = "rt-3d-viewport";

  const glCanvas = document.createElement("canvas");
  glCanvas.className = "rt-3d-gl";
  glCanvas.setAttribute("aria-label", "Interactive 3D BVH Sibling Bounding Boxes and Laser Ray Stage");

  const hudCanvas = document.createElement("canvas");
  hudCanvas.className = "rt-3d-hud";
  hudCanvas.setAttribute("aria-hidden", "true");

  viewport.append(glCanvas, hudCanvas);

  const bar = document.createElement("div");
  bar.className = "rt-3d-bar";
  const presets = [
    ["iso", "Isometric 3D"],
    ["top", "Top-Down"],
    ["close", "Close-Up"],
  ];
  let cam = { yaw: 0.48, pitch: 0.44, dist: 8.6, target: [0, 0.18, 0] };
  let goal = { ...cam, target: [...cam.target] };
  for (const [key, label] of presets) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "rt-3d-btn";
    b.textContent = label;
    b.addEventListener("click", () => {
      if (key === "top") goal = { yaw: 0.0, pitch: 1.34, dist: 8.3, target: [0, 0.1, 0] };
      else if (key === "close") goal = { yaw: 0.82, pitch: 0.28, dist: 5.9, target: [0.9, 0.15, 0] };
      else goal = { yaw: 0.48, pitch: 0.44, dist: 8.6, target: [0, 0.18, 0] };
    });
    bar.append(b);
  }
  const hint = document.createElement("span");
  hint.className = "rt-3d-hint";
  hint.textContent = "Drag orbit · Shift+Drag ray · Scroll zoom";
  bar.append(hint);

  wrap.append(viewport, bar);
  hostEl.append(wrap);

  const gl = glCanvas.getContext("webgl", { antialias: true, alpha: false })
    || glCanvas.getContext("experimental-webgl", { antialias: true, alpha: false });
  const hctx = hudCanvas.getContext("2d");

  let prog = null, loc = {}, meshes = {};
  if (gl) {
    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    loc = {
      aPos: gl.getAttribLocation(prog, "aPos"),
      aNorm: gl.getAttribLocation(prog, "aNorm"),
      uModel: gl.getUniformLocation(prog, "uModel"),
      uVP: gl.getUniformLocation(prog, "uVP"),
      uColor: gl.getUniformLocation(prog, "uColor"),
      uEmissive: gl.getUniformLocation(prog, "uEmissive"),
      uEye: gl.getUniformLocation(prog, "uEye"),
      uUnlit: gl.getUniformLocation(prog, "uUnlit"),
    };
    const mk = (arr) => {
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW);
      return { buf, count: arr.length / 6 };
    };
    const box = buildBox();
    meshes = {
      box: mk(box.tri),
      boxWire: mk(box.wire),
      sphere: mk(buildSphere()),
      cyl: mk(buildCyl()),
      prism: mk(buildPrism()),
      torus: mk(buildTorus()),
    };
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
  }

  let state = {
    mode: "bvh", // "bvh" | "brute"
    rayAngleDeg: 8,
    rayElev: 0.0,
    triCount: 2048,
    boxTests: null,
    triTests: null,
    onRayDrag: null,
    ...initialOpts,
  };

  let dragging = false, dragMode = "orbit", lx = 0, ly = 0;
  glCanvas.addEventListener("pointerdown", (ev) => {
    dragging = true;
    lx = ev.clientX;
    ly = ev.clientY;
    dragMode = ev.shiftKey ? "ray" : "orbit";
    glCanvas.setPointerCapture(ev.pointerId);
  });
  glCanvas.addEventListener("pointermove", (ev) => {
    if (!dragging) return;
    const dx = ev.clientX - lx, dy = ev.clientY - ly;
    lx = ev.clientX; ly = ev.clientY;
    if (dragMode === "ray") {
      state.rayAngleDeg = clamp(state.rayAngleDeg + dx * 0.35, -45, 45);
      state.rayElev = clamp(state.rayElev - dy * 0.008, -0.55, 0.75);
      state.onRayDrag?.(Math.round(state.rayAngleDeg), state.rayElev);
    } else {
      goal.yaw -= dx * 0.0085;
      goal.pitch = clamp(goal.pitch + dy * 0.007, 0.1, 1.46);
    }
  });
  const end = () => { dragging = false; };
  glCanvas.addEventListener("pointerup", end);
  glCanvas.addEventListener("pointercancel", end);
  glCanvas.addEventListener("wheel", (ev) => {
    ev.preventDefault();
    goal.dist = clamp(goal.dist + ev.deltaY * 0.006, 4.4, 13.8);
  }, { passive: false });

  let raf = 0;
  const render = (now) => {
    const t = now * 0.001;
    const rect = viewport.getBoundingClientRect();
    const w = Math.max(260, Math.round(rect.width || 560));
    const h = Math.max(220, Math.round(rect.height || 310));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (glCanvas.width !== Math.round(w * dpr) || glCanvas.height !== Math.round(h * dpr)) {
      glCanvas.width = hudCanvas.width = Math.round(w * dpr);
      glCanvas.height = hudCanvas.height = Math.round(h * dpr);
    }

    cam.yaw = lerp(cam.yaw, goal.yaw, 0.1);
    cam.pitch = lerp(cam.pitch, goal.pitch, 0.1);
    cam.dist = lerp(cam.dist, goal.dist, 0.1);
    cam.target[0] = lerp(cam.target[0], goal.target[0], 0.1);
    cam.target[1] = lerp(cam.target[1], goal.target[1], 0.1);
    cam.target[2] = lerp(cam.target[2], goal.target[2], 0.1);

    const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
    const eye = [
      cam.target[0] + cam.dist * cp * Math.sin(cam.yaw),
      cam.target[1] + cam.dist * sp,
      cam.target[2] + cam.dist * cp * Math.cos(cam.yaw),
    ];
    const vp = mat4Multiply(mat4Perspective((42 * Math.PI) / 180, w / h, 0.1, 60), mat4LookAt(eye, cam.target));

    const draws = [], labels = [];
    const box = (pos, scale, color, opts = {}) => draws.push({ mesh: "box", pos, rot: opts.rot || [0, 0, 0], scale, color, ...opts });
    const wire = (pos, scale, color, opts = {}) => draws.push({ mesh: "boxWire", mode: "lines", pos, rot: opts.rot || [0, 0, 0], scale, color, unlit: true, ...opts });
    const sphere = (pos, r, color, opts = {}) => draws.push({ mesh: "sphere", pos, rot: [0, 0, 0], scale: [r * 2, r * 2, r * 2], color, ...opts });
    const prism = (pos, scale, color, opts = {}) => draws.push({ mesh: "prism", pos, rot: opts.rot || [0, 0, 0], scale, color, ...opts });
    const torus = (pos, scale, color, opts = {}) => draws.push({ mesh: "torus", pos, rot: opts.rot || [0, 0, 0], scale, color, ...opts });
    const cyl = (pos, scale, color, opts = {}) => draws.push({ mesh: "cyl", pos, rot: opts.rot || [0, 0, 0], scale, color, ...opts });
    const beam = (a, b, r, color, opts = {}) => {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const len = Math.hypot(dx, dy, dz) || 1;
      const rx = Math.acos(clamp(dy / len, -1, 1));
      const ry = Math.atan2(dx / len, dz / len);
      draws.push({ mesh: "cyl", pos: [(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5, (a[2] + b[2]) * 0.5], rot: [rx, ry, 0], scale: [r * 2, len, r * 2], color, ...opts });
    };

    // Museum plinth
    cyl([0, -1.45, 0], [6.5, 0.16, 6.5], [...PAL.deck, 1]);
    torus([0, -1.36, 0], [6.45, 0.45, 6.45], [...PAL.cyan, 0.25], { unlit: true, additive: true });

    const rootCenter = [0.0, 0.15, 0], rootSize = [4.85, 2.5, 2.65];
    const leftCenter = [-1.35, 0.12, -0.3], leftSize = [1.72, 1.85, 1.72];
    const rightCenter = [1.2, 0.15, 0.15], rightSize = [1.9, 1.95, 1.9];

    // Laser ray derived from rayAngleDeg + rayElev
    const rayStart = [-2.85, 0.15 + state.rayElev * 1.4, 2.15];
    const yawRad = (state.rayAngleDeg * Math.PI) / 180;
    const baseTarget = [1.2, 0.15 + state.rayElev * 2.2, 0.15];
    const dx0 = baseTarget[0] - rayStart[0], dz0 = baseTarget[2] - rayStart[2];
    const rxDir = dx0 * Math.cos(yawRad) - dz0 * Math.sin(yawRad);
    const rzDir = dx0 * Math.sin(yawRad) + dz0 * Math.cos(yawRad);
    const ryDir = baseTarget[1] - rayStart[1];
    const rLen = Math.hypot(rxDir, ryDir, rzDir) || 1;
    const dir = [rxDir / rLen, ryDir / rLen, rzDir / rLen];

    const tRoot = hitAABB(rayStart, dir, rootCenter, rootSize);
    const tLeft = tRoot !== null ? hitAABB(rayStart, dir, leftCenter, leftSize) : null;
    const tRight = tRoot !== null ? hitAABB(rayStart, dir, rightCenter, rightSize) : null;

    const isBvh = state.mode === "bvh";
    const hitLeft = tLeft !== null;
    const hitRight = tRight !== null;
    const hitAny = hitLeft || hitRight;
    const pulse = 0.5 + 0.5 * Math.sin(t * 4);

    // Root outer box
    const rootCol = !isBvh ? PAL.amber : tRoot === null ? PAL.crimson : PAL.cyan;
    wire(rootCenter, rootSize, [...rootCol, 0.85]);
    box(rootCenter, rootSize, [...rootCol, tRoot === null ? 0.14 : 0.05], { additive: true });

    // Left sibling child box + cluster of 6 small prisms
    const leftCol = isBvh ? (hitLeft ? PAL.emerald : PAL.slate) : PAL.amber;
    wire(leftCenter, leftSize, [...leftCol, hitLeft || !isBvh ? 0.9 : 0.45]);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      prism(
        [leftCenter[0] + Math.cos(a) * 0.36, leftCenter[1] + ((i % 2) - 0.5) * 0.32, leftCenter[2] + Math.sin(a) * 0.36],
        [0.34, 0.38, 0.34],
        [...(isBvh && !hitLeft ? [0.35, 0.41, 0.51] : hitLeft ? PAL.emerald : PAL.amber), 0.78],
        { rot: [i * 0.5, t * 0.2 + i, 0] }
      );
    }

    // Right sibling child box + nested leaf + glass & chrome prism
    const rightCol = !isBvh ? PAL.amber : hitRight ? PAL.emerald : PAL.slate;
    wire(rightCenter, rightSize, [...rightCol, hitRight || !isBvh ? 0.92 : 0.45]);
    if (isBvh) wire(rightCenter, [1.28, 1.32, 1.32], [...(hitRight ? PAL.emerald : PAL.slate), hitRight ? 0.95 : 0.3]);
    prism(rightCenter, [1.05, 1.15, 1.05], [...PAL.cyan, 0.42], { rot: [0, t * 0.25, 0] });
    sphere(rightCenter, 0.28, [...PAL.silver, 1], { emissive: [0.08, 0.16, 0.22] });

    // Ray endpoint
    let hitDist = 6.2;
    let impactPt = null;
    if (hitLeft && (!hitRight || tLeft < tRight)) {
      hitDist = tLeft + 0.45;
      impactPt = [rayStart[0] + dir[0] * hitDist, rayStart[1] + dir[1] * hitDist, rayStart[2] + dir[2] * hitDist];
    } else if (hitRight) {
      hitDist = tRight + 0.55;
      impactPt = [rayStart[0] + dir[0] * hitDist, rayStart[1] + dir[1] * hitDist, rayStart[2] + dir[2] * hitDist];
    }
    const rayEnd = impactPt || [rayStart[0] + dir[0] * 5.8, rayStart[1] + dir[1] * 5.8, rayStart[2] + dir[2] * 5.8];
    const rayCol = hitAny ? PAL.amber : PAL.crimson;
    beam(rayStart, rayEnd, 0.045, [...rayCol, 1], { emissive: [rayCol[0] * 0.6, rayCol[1] * 0.6, rayCol[2] * 0.6], unlit: true });
    sphere(rayStart, 0.13, [...rayCol, 1], { emissive: [0.45, 0.28, 0.04] });

    if (impactPt) {
      sphere(impactPt, 0.12 + pulse * 0.05, [...PAL.emerald, 0.92], { additive: true });
      beam(impactPt, [impactPt[0] + 1.35, impactPt[1] - 0.55, impactPt[2] - 0.95], 0.03, [...PAL.emerald, 0.85], { additive: true, unlit: true });
    }

    const triShown = state.triTests ?? (isBvh ? (hitAny ? 7 : 0) : state.triCount);
    labels.push({
      p: [leftCenter[0], 1.28, 0],
      text: isBvh ? (hitLeft ? "Left Leaf Hit" : "Left Box: Skipped") : `Brute: ${state.triCount} tris`,
      b: isBvh ? (hitLeft ? "#10b981" : "#64748b") : "#f59e0b",
    });
    labels.push({
      p: [rightCenter[0], 1.45, 0],
      text: isBvh ? (hitRight ? `Right Leaf Hit (${triShown} tris)` : tRoot === null ? "Root Miss (0 tris)" : "Right Leaf: Skipped") : "All Boxes Checked",
      b: hitRight ? "#10b981" : tRoot === null ? "#ef4444" : "#38bdf8",
    });
    labels.push({
      p: rayStart,
      text: `Laser Ray (${Math.round(state.rayAngleDeg)} deg)`,
      b: "#f59e0b",
    });

    if (gl && prog) {
      gl.viewport(0, 0, glCanvas.width, glCanvas.height);
      gl.clearColor(0.047, 0.078, 0.141, 1.0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(prog);
      gl.uniformMatrix4fv(loc.uVP, false, vp);
      gl.uniform3fv(loc.uEye, new Float32Array(eye));

      const drawPass = (items, mask, add) => {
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
      drawPass(draws.filter((d) => !d.additive && (d.color[3] ?? 1) >= 0.99), true, false);
      drawPass(draws.filter((d) => d.additive || (d.color[3] ?? 1) < 0.99), false, true);
      gl.depthMask(true);
    }

    if (hctx) {
      hctx.save();
      hctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      hctx.clearRect(0, 0, w, h);
      const compact = w < 460;
      hctx.font = compact ? "700 10px Menlo, Consolas, monospace" : "700 11px Menlo, Consolas, monospace";
      hctx.textBaseline = "middle";
      const padX = compact ? 5 : 7, bh = compact ? 18 : 20, margin = 5;

      const pts = labels
        .map((lb) => ({ ...lb, pt: projectPoint(vp, lb.p, w, h) }))
        .filter((x) => x.pt.visible)
        .map((lb) => {
          const tw = hctx.measureText(lb.text).width;
          const bw = Math.min(w - 16, tw + padX * 2);
          const ax = clamp(lb.pt.sx, 10, w - 10);
          const ay = clamp(lb.pt.sy, 10, h - 10);
          return { ...lb, ax, ay, x: clamp(ax - bw / 2, 8, w - bw - 8), y: clamp(ay - bh / 2, 8, h - bh - 8), bw, bh };
        })
        .sort((a, b) => a.ay - b.ay || a.ax - b.ax);

      const placed = [];
      const overlaps = (r1, r2) =>
        r1.x < r2.x + r2.bw + margin && r1.x + r1.bw + margin > r2.x &&
        r1.y < r2.y + r2.bh + margin && r1.y + r1.bh + margin > r2.y;

      for (const boxItem of pts) {
        let bx = boxItem.x, by = boxItem.y;
        const cands = [[0, 0]];
        for (let s = 1; s <= 8; s++) {
          const dy = s * (bh + 5);
          cands.push([0, -dy], [0, dy]);
          if (s <= 4) {
            const dx = s * 30;
            cands.push([-dx, -dy * 0.5], [dx, -dy * 0.5], [-dx, dy * 0.5], [dx, dy * 0.5]);
          }
        }
        for (const [ox, oy] of cands) {
          const cx = clamp(boxItem.x + ox, 8, w - boxItem.bw - 8);
          const cy = clamp(boxItem.y + oy, 8, h - boxItem.bh - 8);
          const cand = { x: cx, y: cy, bw: boxItem.bw, bh: boxItem.bh };
          if (!placed.some((p) => overlaps(cand, p))) { bx = cx; by = cy; break; }
        }
        boxItem.x = bx; boxItem.y = by;
        placed.push(boxItem);
      }

      for (const lb of placed) {
        const cx = lb.x + lb.bw / 2, cy = lb.y + lb.bh / 2;
        if (Math.hypot(cx - lb.ax, cy - lb.ay) > 12) {
          hctx.strokeStyle = lb.b;
          hctx.lineWidth = 1.2;
          hctx.beginPath(); hctx.moveTo(lb.ax, lb.ay); hctx.lineTo(cx, cy); hctx.stroke();
          hctx.fillStyle = lb.b;
          hctx.beginPath(); hctx.arc(lb.ax, lb.ay, 2.5, 0, TAU); hctx.fill();
        }
        hctx.fillStyle = "#0f172a";
        hctx.strokeStyle = lb.b;
        hctx.lineWidth = 1.25;
        hctx.beginPath();
        hctx.roundRect(lb.x, lb.y, lb.bw, lb.bh, 5);
        hctx.fill();
        hctx.stroke();
        hctx.fillStyle = "#f8fafc";
        hctx.fillText(lb.text, lb.x + padX, lb.y + lb.bh / 2 + 0.5, lb.bw - padX * 2);
      }
      hctx.restore();
    }
    raf = requestAnimationFrame(render);
  };
  raf = requestAnimationFrame(render);

  return {
    update(next) { state = { ...state, ...next }; },
    destroy() { if (raf) cancelAnimationFrame(raf); },
  };
}
