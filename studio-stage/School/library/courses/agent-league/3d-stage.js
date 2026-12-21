// Interactive 3D stage for the agent-league overview. Generated; no network access.
{
const SCENE = {"centerY":0.9,"zoom":0.55,"distance":9.5,"steps":[{"title":"A round-robin league fills a payoff table","text":"Three game-playing programs, called agents, play a round-robin: every agent plays every other agent many times. Each square is one pairing. Its height is the payoff: the share of games the row agent wins against the column agent. Half height (50%) means an even match. The flat squares on the diagonal are an agent against itself, which we skip.","boxes":[{"p":[0,-0.08,0],"s":[6.5,0.08,6.5],"c":"#9A958C","a":0.25},{"p":[-2,0,-2],"s":[1.3,0.05,1.3],"c":"#9A958C","a":0.4},{"p":[0,0,-2],"s":[1.3,1.1,1.3],"c":"#C98A1B"},{"p":[2,0,-2],"s":[1.3,1.1,1.3],"c":"#C98A1B"},{"p":[-2,0,0],"s":[1.3,1.1,1.3],"c":"#C98A1B"},{"p":[0,0,0],"s":[1.3,0.05,1.3],"c":"#9A958C","a":0.4},{"p":[2,0,0],"s":[1.3,1.1,1.3],"c":"#C98A1B"},{"p":[-2,0,2],"s":[1.3,1.1,1.3],"c":"#C98A1B"},{"p":[0,0,2],"s":[1.3,1.1,1.3],"c":"#C98A1B"},{"p":[2,0,2],"s":[1.3,0.05,1.3],"c":"#9A958C","a":0.4}],"legend":[["amber","Even match: each side wins half its games"],["grey","An agent against itself, not played"]]},{"title":"Transitive: one clear ranking","text":"Here A beats B 80% of the time, B beats C 80%, and A beats C 90%. When “beats” carries through like this it is called transitive, and a single ranking (A, then B, then C) tells the whole story. Rows are the agent whose wins are counted: A is the back row, C the front.","boxes":[{"p":[0,-0.08,0],"s":[6.5,0.08,6.5],"c":"#9A958C","a":0.25},{"p":[-2,0,-2],"s":[1.3,0.05,1.3],"c":"#9A958C","a":0.4},{"p":[0,0,-2],"s":[1.3,1.7600000000000002,1.3],"c":"#3F8F5A"},{"p":[2,0,-2],"s":[1.3,1.9800000000000002,1.3],"c":"#3F8F5A"},{"p":[-2,0,0],"s":[1.3,0.44000000000000006,1.3],"c":"#B8443A"},{"p":[0,0,0],"s":[1.3,0.05,1.3],"c":"#9A958C","a":0.4},{"p":[2,0,0],"s":[1.3,1.7600000000000002,1.3],"c":"#3F8F5A"},{"p":[-2,0,2],"s":[1.3,0.22000000000000003,1.3],"c":"#B8443A"},{"p":[0,0,2],"s":[1.3,0.44000000000000006,1.3],"c":"#B8443A"},{"p":[2,0,2],"s":[1.3,0.05,1.3],"c":"#9A958C","a":0.4}],"legend":[["green","Row agent wins most games"],["red","Row agent loses most games"],["grey","An agent against itself, not played"]],"yaw":-0.3},{"title":"A cycle: no single best agent","text":"Now the agents behave like rock, paper and scissors. Rock beats scissors, scissors beats paper, paper beats rock, each about 90% of the time. Every agent wins about half its games overall, so an average score calls them equal, and a ranking hides the real structure: whichever one you pick, another one beats it.","boxes":[{"p":[0,-0.08,0],"s":[6.5,0.08,6.5],"c":"#9A958C","a":0.25},{"p":[-2,0,-2],"s":[1.3,0.05,1.3],"c":"#9A958C","a":0.4},{"p":[0,0,-2],"s":[1.3,0.22000000000000003,1.3],"c":"#B8443A"},{"p":[2,0,-2],"s":[1.3,1.9800000000000002,1.3],"c":"#3F8F5A"},{"p":[-2,0,0],"s":[1.3,1.9800000000000002,1.3],"c":"#3F8F5A"},{"p":[0,0,0],"s":[1.3,0.05,1.3],"c":"#9A958C","a":0.4},{"p":[2,0,0],"s":[1.3,0.22000000000000003,1.3],"c":"#B8443A"},{"p":[-2,0,2],"s":[1.3,0.22000000000000003,1.3],"c":"#B8443A"},{"p":[0,0,2],"s":[1.3,1.9800000000000002,1.3],"c":"#3F8F5A"},{"p":[2,0,2],"s":[1.3,0.05,1.3],"c":"#9A958C","a":0.4}],"legend":[["green","Wins its pairing (rock over scissors, and so on)"],["red","Loses its pairing"],["grey","An agent against itself, not played"]],"yaw":-0.9},{"title":"Held-out exploitability: test against an unseen opponent","text":"Our champion beats the three opponents it trained against about 75% of the time. A held-out opponent is one kept out of training. Here it was built only to find the champion’s weak spot, and it wins 70% (the champion wins only 30%). Exploitability is how far that best counter beats an even match: 70% − 50% = 20 points. A high training score did not reveal it.","boxes":[{"p":[0,-0.08,0],"s":[8.5,0.08,3],"c":"#9A958C","a":0.25},{"p":[-3,0,0],"s":[1.2,1.6500000000000001,1.2],"c":"#3F8F5A"},{"p":[-1.4,0,0],"s":[1.2,1.6500000000000001,1.2],"c":"#3F8F5A"},{"p":[0.20000000000000018,0,0],"s":[1.2,1.6500000000000001,1.2],"c":"#3F8F5A"},{"p":[1.8,0,0],"s":[1.2,0.66,1.2],"c":"#B8443A"},{"p":[3.4,0,0],"s":[0.6,0.44000000000000006,1.2],"c":"#7A5AA6"}],"legend":[["green","Champion against its three training opponents (75%)"],["red","Champion against the held-out counter (30%)"],["purple","Exploitability: 20 points above an even match"]],"yaw":-0.4}]};
(() => {
  'use strict';
  const root = document.querySelector('[data-stage3d]');
  if (!root) return;
  const canvas = root.querySelector('canvas');
  const stepText = root.querySelector('[data-step-text]');
  const stepTitle = root.querySelector('[data-step-title]');
  const counter = root.querySelector('[data-step-count]');
  const legend = root.querySelector('[data-legend]');
  const modeNote = root.querySelector('[data-mode]');
  const prev = root.querySelector('[data-prev]');
  const next = root.querySelector('[data-next]');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let step = 0, yaw = -0.6, pitch = 0.45, targetYaw = -0.6, dirty = true;
  let gl = null, prog = null, buf = null, ctx2d = null;

  function hex(c) { const n = parseInt(c.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }
  function boxFaces(b) {
    const [x, y, z] = b.p, [w, h, d] = b.s;
    const v = [[x - w / 2, y, z - d / 2], [x + w / 2, y, z - d / 2], [x + w / 2, y + h, z - d / 2], [x - w / 2, y + h, z - d / 2], [x - w / 2, y, z + d / 2], [x + w / 2, y, z + d / 2], [x + w / 2, y + h, z + d / 2], [x - w / 2, y + h, z + d / 2]];
    return [[[0, 1, 2, 3], 0.8], [[5, 4, 7, 6], 0.8], [[4, 0, 3, 7], 0.68], [[1, 5, 6, 2], 0.68], [[3, 2, 6, 7], 1], [[4, 5, 1, 0], 0.5]].map(([ix, shade]) => ({ pts: ix.map((i) => v[i]), shade, col: hex(b.c), alpha: b.a ?? 1 }));
  }
  function project(p, w, h) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const x1 = p[0] * cy - p[2] * sy, z1 = p[0] * sy + p[2] * cy;
    const y1 = (p[1] - SCENE.centerY) * cp - z1 * sp, z2 = (p[1] - SCENE.centerY) * sp + z1 * cp;
    const f = SCENE.zoom / (z2 + SCENE.distance);
    const scale = Math.min(w * 1.75, h * 1.9);
    return [w / 2 + x1 * f * scale, h / 2 - y1 * f * scale, z2];
  }
  function triangles(w, h) {
    const toFaces = (list) => list.flatMap((b) => boxFaces(b).map((f) => {
      const q = f.pts.map((p) => project(p, w, h));
      return { q, depth: q.reduce((s, p) => s + p[2], 0) / 4, shade: f.shade, col: f.col, alpha: f.alpha };
    })).sort((a, b) => b.depth - a.depth);
    // The first box of every step is the floor plate; draw it before everything standing on it.
    const [floorBox, ...rest] = SCENE.steps[step].boxes;
    return [...toFaces([floorBox]), ...toFaces(rest)];
  }
  function initGL() {
    try { gl = canvas.getContext('webgl', { antialias: true, premultipliedAlpha: false }); } catch { gl = null; }
    if (!gl) return false;
    const vs = 'attribute vec2 p;attribute vec4 c;varying vec4 v;void main(){gl_Position=vec4(p,0.,1.);v=c;}';
    const fs = 'precision mediump float;varying vec4 v;void main(){gl_FragColor=v;}';
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return gl.getShaderParameter(o, gl.COMPILE_STATUS) ? o : null; };
    const a = sh(gl.VERTEX_SHADER, vs), b = sh(gl.FRAGMENT_SHADER, fs);
    if (!a || !b) { gl = null; return false; }
    prog = gl.createProgram(); gl.attachShader(prog, a); gl.attachShader(prog, b); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { gl = null; return false; }
    buf = gl.createBuffer();
    return true;
  }
  function drawGL(faces, w, h) {
    const data = [];
    const push = (p, c) => data.push(p[0] / w * 2 - 1, 1 - p[1] / h * 2, c[0], c[1], c[2], c[3]);
    for (const f of faces) {
      const c = [f.col[0] * f.shade, f.col[1] * f.shade, f.col[2] * f.shade, f.alpha];
      for (const t of [[0, 1, 2], [0, 2, 3]]) for (const i of t) push(f.q[i], c);
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0.98, 0.973, 0.957, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.DYNAMIC_DRAW);
    const lp = gl.getAttribLocation(prog, 'p'), lc = gl.getAttribLocation(prog, 'c');
    gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 24, 0);
    gl.enableVertexAttribArray(lc); gl.vertexAttribPointer(lc, 4, gl.FLOAT, false, 24, 8);
    gl.drawArrays(gl.TRIANGLES, 0, data.length / 6);
  }
  function draw2D(faces, w, h) {
    const c = ctx2d, r = canvas.width / w;
    c.setTransform(r, 0, 0, r, 0, 0);
    c.fillStyle = '#FAF8F4'; c.fillRect(0, 0, w, h);
    for (const f of faces) {
      c.beginPath(); f.q.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath();
      c.globalAlpha = f.alpha;
      c.fillStyle = 'rgb(' + f.col.map((v) => Math.round(v * f.shade * 255)).join(',') + ')';
      c.fill(); c.globalAlpha = 1;
    }
  }
  function render() {
    if (Math.abs(targetYaw - yaw) > 0.002) { yaw += (targetYaw - yaw) * (reduce ? 1 : 0.12); dirty = true; }
    if (dirty) {
      const w = canvas.clientWidth, h = canvas.clientHeight, r = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas.width !== Math.round(w * r)) { canvas.width = Math.round(w * r); canvas.height = Math.round(h * r); }
      const faces = triangles(w, h);
      if (gl) drawGL(faces, w, h); else draw2D(faces, w, h);
      dirty = false;
    }
    requestAnimationFrame(render);
  }
  function show(i) {
    step = Math.max(0, Math.min(SCENE.steps.length - 1, i));
    const s = SCENE.steps[step];
    stepTitle.textContent = s.title; stepText.textContent = s.text;
    counter.textContent = 'Step ' + (step + 1) + ' of ' + SCENE.steps.length;
    legend.replaceChildren(...s.legend.map(([col, label]) => {
      const li = document.createElement('li'); const sw = document.createElement('span');
      sw.className = 'stage3d-swatch stage3d-c-' + col; sw.setAttribute('aria-hidden', 'true');
      li.append(sw, document.createTextNode(label)); return li;
    }));
    prev.disabled = step === 0; next.disabled = step === SCENE.steps.length - 1;
    targetYaw = (s.yaw ?? -0.6); if (reduce) yaw = targetYaw;
    dirty = true;
  }
  prev.addEventListener('click', () => show(step - 1));
  next.addEventListener('click', () => show(step + 1));
  canvas.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { targetYaw -= 0.25; e.preventDefault(); }
    if (e.key === 'ArrowRight') { targetYaw += 0.25; e.preventDefault(); }
  });
  let drag = null;
  canvas.addEventListener('pointerdown', (e) => { drag = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => { if (drag === null) return; targetYaw += (e.clientX - drag) * 0.01; yaw = targetYaw; drag = e.clientX; dirty = true; });
  canvas.addEventListener('pointerup', () => { drag = null; });
  window.addEventListener('resize', () => { dirty = true; });
  if (!initGL()) { ctx2d = canvas.getContext('2d'); modeNote.textContent = 'Drawing with the 2D fallback because WebGL is not available.'; }
  else modeNote.textContent = 'Drawing with WebGL. Drag the picture or use the left and right arrow keys to turn it.';
  show(0);
  requestAnimationFrame(render);
})();
}
