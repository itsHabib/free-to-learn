// Self-contained Interactive 3D 5-Node Raft Cluster, Log Monoliths & Partition Wall Stage.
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
  return new Float32Array(tri);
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

function buildCyl(segs = 18) {
  const v = [], r = 0.5;
  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * TAU, a1 = ((i + 1) / segs) * TAU;
    const x0 = Math.cos(a0), z0 = Math.sin(a0), x1 = Math.cos(a1), z1 = Math.sin(a1);
    v.push(
      x0 * r, -0.5, z0 * r, x0, 0, z0, x1 * r, -0.5, z1 * r, x1, 0, z1, x1 * r, 0.5, z1 * r, x1, 0, z1,
      x0 * r, -0.5, z0 * r, x0, 0, z0, x1 * r, 0.5, z1 * r, x1, 0, z1, x0 * r, 0.5, z0 * r, x0, 0, z0,
    );
    v.push(0, 0.5, 0, 0, 1, 0, x1 * r, 0.5, z1 * r, 0, 1, 0, x0 * r, 0.5, z0 * r, 0, 1, 0);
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
  float spec = pow(max(dot(N, normalize(L + V)), 0.0), 32.0) * 0.6;
  float rim = pow(1.0 - max(dot(N, V), 0.0), 2.6) * 0.45;
  vec3 col = uColor.rgb * (0.3 + 0.7 * diff) + vec3(0.95, 0.98, 1.0) * spec + (uColor.rgb + 0.3) * rim + uEmissive;
  gl_FragColor = vec4(col, uColor.a);
}`;

const PAL = {
  teal: [0.05, 0.58, 0.53],
  cyan: [0.13, 0.83, 0.93],
  amber: [0.92, 0.58, 0.06],
  crimson: [0.88, 0.17, 0.18],
  emerald: [0.06, 0.72, 0.51],
  cobalt: [0.23, 0.51, 0.96],
  slate: [0.24, 0.31, 0.42],
  deck: [0.11, 0.16, 0.25],
};

const NODE_POS = {
  A: [-1.85, -0.5, -1.1],
  B: [-1.55, -0.5, 1.25],
  C: [1.45, -0.5, 1.35],
  D: [2.15, -0.5, -0.25],
  E: [1.25, -0.5, -1.55],
};

export function mountRaft3dStage(hostEl, initialOpts = {}) {
  const wrap = document.createElement("div");
  wrap.className = "raft-3d-wrap";

  const viewport = document.createElement("div");
  viewport.className = "raft-3d-viewport";

  const glCanvas = document.createElement("canvas");
  glCanvas.className = "raft-3d-gl";
  glCanvas.setAttribute("aria-label", "Interactive 3D 5-Node Raft Cluster and Network Partition Stage");

  const hudCanvas = document.createElement("canvas");
  hudCanvas.className = "raft-3d-hud";
  hudCanvas.setAttribute("aria-hidden", "true");

  viewport.append(glCanvas, hudCanvas);

  const bar = document.createElement("div");
  bar.className = "raft-3d-bar";
  const presets = [
    ["iso", "Isometric 3D"],
    ["top", "Top-Down"],
    ["close", "Close-Up"],
  ];
  let cam = { yaw: 0.48, pitch: 0.58, dist: 8.8, target: [0, 0.25, 0] };
  let goal = { ...cam, target: [...cam.target] };
  for (const [key, label] of presets) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "raft-3d-btn";
    b.textContent = label;
    b.addEventListener("click", () => {
      if (key === "top") goal = { yaw: 0.0, pitch: 1.36, dist: 8.6, target: [0, 0.1, 0] };
      else if (key === "close") goal = { yaw: -0.62, pitch: 0.36, dist: 6.2, target: [-0.8, 0.3, 0] };
      else goal = { yaw: 0.48, pitch: 0.58, dist: 8.8, target: [0, 0.25, 0] };
    });
    bar.append(b);
  }
  const wallBtn = document.createElement("button");
  wallBtn.type = "button";
  wallBtn.className = "raft-3d-btn raft-3d-wall-btn";
  wallBtn.textContent = "Toggle Partition Wall";
  wallBtn.addEventListener("click", () => {
    state.demoMode = true;
    state.demoPartition = !state.demoPartition;
    wallBtn.textContent = state.demoPartition ? "Heal & Roll Back Term 2" : "Drop Partition Wall";
  });
  bar.append(wallBtn);

  const hint = document.createElement("span");
  hint.className = "raft-3d-hint";
  hint.textContent = "Drag orbit · Scroll zoom";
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
    meshes = { box: mk(buildBox()), sphere: mk(buildSphere()), cyl: mk(buildCyl()), torus: mk(buildTorus()) };
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
  }

  let dragging = false, lx = 0, ly = 0;
  glCanvas.addEventListener("pointerdown", (ev) => {
    dragging = true; lx = ev.clientX; ly = ev.clientY;
    glCanvas.setPointerCapture(ev.pointerId);
  });
  glCanvas.addEventListener("pointermove", (ev) => {
    if (!dragging) return;
    goal.yaw -= (ev.clientX - lx) * 0.0085;
    goal.pitch = clamp(goal.pitch + (ev.clientY - ly) * 0.007, 0.12, 1.46);
    lx = ev.clientX; ly = ev.clientY;
  });
  const end = () => { dragging = false; };
  glCanvas.addEventListener("pointerup", end);
  glCanvas.addEventListener("pointercancel", end);
  glCanvas.addEventListener("wheel", (ev) => {
    ev.preventDefault();
    goal.dist = clamp(goal.dist + ev.deltaY * 0.006, 4.5, 14.0);
  }, { passive: false });

  let state = {
    nodes: null,
    groups: null,
    queue: [],
    demoMode: true,
    demoPartition: true,
    ...initialOpts,
  };

  let raf = 0;
  const render = (now) => {
    const t = now * 0.001;
    const rect = viewport.getBoundingClientRect();
    const w = Math.max(260, Math.round(rect.width || 560));
    const h = Math.max(220, Math.round(rect.height || 300));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (glCanvas.width !== Math.round(w * dpr) || glCanvas.height !== Math.round(h * dpr)) {
      glCanvas.width = hudCanvas.width = Math.round(w * dpr);
      glCanvas.height = hudCanvas.height = Math.round(h * dpr);
    }

    cam.yaw = lerp(cam.yaw, goal.yaw, 0.1);
    cam.pitch = lerp(cam.pitch, goal.pitch, 0.1);
    cam.dist = lerp(cam.dist, goal.dist, 0.1);

    const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
    const eye = [
      cam.target[0] + cam.dist * cp * Math.sin(cam.yaw),
      cam.target[1] + cam.dist * sp,
      cam.target[2] + cam.dist * cp * Math.cos(cam.yaw),
    ];
    const vp = mat4Multiply(mat4Perspective((42 * Math.PI) / 180, w / h, 0.1, 60), mat4LookAt(eye, cam.target));

    const draws = [], labels = [];
    const box = (pos, scale, color, opts = {}) => draws.push({ mesh: "box", pos, rot: opts.rot || [0, 0, 0], scale, color, ...opts });
    const sphere = (pos, r, color, opts = {}) => draws.push({ mesh: "sphere", pos, rot: [0, 0, 0], scale: [r * 2, r * 2, r * 2], color, ...opts });
    const cyl = (pos, scale, color, opts = {}) => draws.push({ mesh: "cyl", pos, rot: opts.rot || [0, 0, 0], scale, color, ...opts });
    const torus = (pos, scale, color, opts = {}) => draws.push({ mesh: "torus", pos, rot: opts.rot || [0, 0, 0], scale, color, ...opts });
    const beam = (a, b, r, color, opts = {}) => {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const len = Math.hypot(dx, dy, dz) || 1;
      const rx = Math.acos(clamp(dy / len, -1, 1));
      const ry = Math.atan2(dx / len, dz / len);
      draws.push({ mesh: "cyl", pos: [(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5, (a[2] + b[2]) * 0.5], rot: [rx, ry, 0], scale: [r * 2, len, r * 2], color, ...opts });
    };

    // Museum plinth
    cyl([0, -1.35, 0], [6.6, 0.16, 6.6], [...PAL.deck, 1]);
    torus([0, -1.26, 0], [6.55, 0.45, 6.55], [...PAL.cyan, 0.25], { unlit: true, additive: true });

    const pulse = 0.5 + 0.5 * Math.sin(t * 4);
    const ids = ["A", "B", "C", "D", "E"];
    const partitioned = state.demoMode ? state.demoPartition : Boolean(state.groups && state.groups.length > 1);

    for (const id of ids) {
      const pos = NODE_POS[id];
      const live = state.nodes?.[id];
      const isLeft = id === "A" || id === "B";
      let role = "follower", alive = true, term = 1, commitIdx = 1, logLen = 2, valStr = "X=1";

      if (state.demoMode) {
        if (state.demoPartition) {
          role = id === "A" || id === "C" ? "leader" : "follower";
          term = isLeft ? 1 : 2;
          commitIdx = isLeft ? 1 : 2;
          logLen = isLeft ? 2 : 2;
          valStr = isLeft ? "X=9?" : "X=6";
        } else {
          role = id === "C" ? "leader" : "follower";
          term = 2;
          commitIdx = 2;
          logLen = 2;
          valStr = "X=6";
        }
      } else if (live) {
        role = live.role;
        alive = live.alive;
        term = live.term;
        commitIdx = live.commitIndex;
        logLen = live.log.length;
        const last = live.log.at(-1);
        valStr = last?.command?.type === "set" ? `${last.command.key}=${last.command.value}` : `X=${live.state?.X ?? 1}`;
      }

      const isLeader = alive && role === "leader";
      const isStale = isLeader && isLeft && partitioned;
      const pedCol = !alive ? PAL.slate : isStale ? PAL.amber : isLeader ? PAL.emerald : role === "candidate" ? PAL.amber : PAL.cobalt;
      cyl(pos, [0.78, 0.36, 0.78], [...pedCol, 1], {
        emissive: isLeader ? [pedCol[0] * 0.28, pedCol[1] * 0.28, pedCol[2] * 0.28] : [0, 0, 0],
      });

      const shownBlocks = Math.max(1, Math.min(4, logLen));
      for (let b = 0; b < shownBlocks; b++) {
        const committed = (b + 1) <= commitIdx || (state.demoMode && b === 0);
        const col = committed ? PAL.emerald : PAL.amber;
        const em = committed ? [0.02, 0.18, 0.12] : [0.35 * pulse, 0.16, 0.02];
        box([pos[0], pos[1] + 0.36 + b * 0.28, pos[2]], [0.46, 0.24, 0.46], [...col, committed ? 1 : 0.92], { emissive: em });
      }

      const tag = !alive ? `${id} (Down)`
        : isStale ? `${id} T${term} (${valStr} uncomm.)`
        : isLeader ? `${id} T${term} Leader (${valStr})`
        : `${id} T${term} (${valStr})`;
      const border = !alive ? "#64748b" : isStale ? "#f59e0b" : isLeader ? "#10b981" : "#3b82f6";
      labels.push({ p: [pos[0], pos[1] + 0.65 + shownBlocks * 0.28, pos[2]], text: tag, b: border });
    }

    // Majority quorum packet arcs
    const pPhase = (t * 0.9) % 1;
    const quorumLinks = [["C", "D"], ["C", "E"]];
    for (const [fId, tId] of quorumLinks) {
      const a = NODE_POS[fId], b = NODE_POS[tId];
      beam([a[0], 0.1, a[2]], [b[0], 0.1, b[2]], 0.025, [...PAL.emerald, 0.5]);
      const px = lerp(a[0], b[0], pPhase), pz = lerp(a[2], b[2], pPhase);
      const py = 0.1 + Math.sin(pPhase * Math.PI) * 0.6;
      sphere([px, py, pz], 0.08, [...PAL.emerald, 1], { emissive: [0.08, 0.4, 0.2] });
    }

    if (partitioned) {
      box([-0.1, 0.38, 0], [0.12, 2.25, 4.4], [...PAL.crimson, 0.4], { additive: true, emissive: [0.45, 0.04, 0.04] });
      labels.push({ p: [-0.1, 1.95, 0], text: "PARTITION WALL (2 vs 3)", b: "#ef4444" });
      const bx = lerp(NODE_POS.B[0], -0.18, (t * 1.1) % 1);
      sphere([bx, 0.35, 1.3], 0.08, [...PAL.amber, 1], { emissive: [0.45, 0.2, 0.02] });
    } else {
      beam([NODE_POS.C[0], 0.1, NODE_POS.C[2]], [NODE_POS.B[0], 0.1, NODE_POS.B[2]], 0.028, [...PAL.teal, 0.72]);
      beam([NODE_POS.C[0], 0.1, NODE_POS.C[2]], [NODE_POS.A[0], 0.1, NODE_POS.A[2]], 0.028, [...PAL.teal, 0.55]);
      labels.push({ p: [0, 1.72, 0], text: "HEALED: Quorum Overwrites Uncommitted", b: "#10b981" });
    }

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
          gl.drawArrays(gl.TRIANGLES, 0, m.count);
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
    update(next) {
      state = { ...state, ...next };
      if (state.demoMode === false) {
        const p = Boolean(state.groups && state.groups.length > 1);
        wallBtn.textContent = p ? "Preview Heal (Demo)" : "Preview Partition (Demo)";
      }
    },
    destroy() { if (raf) cancelAnimationFrame(raf); },
  };
}
