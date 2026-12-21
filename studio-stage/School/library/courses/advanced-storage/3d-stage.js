// Interactive 3D stage for the advanced-storage overview. Generated; no network access.
{
const SCENE = {"centerY":0.8,"zoom":0.55,"distance":9,"steps":[{"title":"Every change keeps an old copy","text":"One database row, the account balance, has been changed three times. Instead of overwriting, the store keeps each saved copy, called a version (v1, v2, v3), in time order from left to right. Keeping several versions like this is MVCC (multi-version concurrency control). Reader A starts now and takes a snapshot: a promise to see the data exactly as it was at this moment. A sees v3, the newest version.","boxes":[{"p":[0,-0.08,0],"s":[8,0.08,4],"c":"#9A958C","a":0.25},{"p":[-3,0,0],"s":[1,0.9,1],"c":"#9A958C"},{"p":[-1.5,0,0],"s":[1,0.9,1],"c":"#9A958C"},{"p":[0,0,0],"s":[1,0.9,1],"c":"#3F8F5A"},{"p":[0,0,1.3],"s":[0.25,2.2,0.25],"c":"#3B6EA8"}],"legend":[["grey","Older versions v1 and v2"],["green","v3: the version reader A sees"],["blue","Reader A’s snapshot, taken when v3 was newest"]]},{"title":"A new write does not disturb the reader","text":"Writer B commits v4. To commit is to make a change final and visible to snapshots taken afterwards. Reader A’s snapshot was taken earlier, so A keeps seeing v3. A new reader would see v4. This is snapshot isolation: each reader sees one fixed moment, even while writers keep working.","boxes":[{"p":[0,-0.08,0],"s":[8,0.08,4],"c":"#9A958C","a":0.25},{"p":[-3,0,0],"s":[1,0.9,1],"c":"#9A958C"},{"p":[-1.5,0,0],"s":[1,0.9,1],"c":"#9A958C"},{"p":[0,0,0],"s":[1,0.9,1],"c":"#3F8F5A"},{"p":[1.5,0,0],"s":[1,0.9,1],"c":"#C98A1B"},{"p":[0,0,1.3],"s":[0.25,2.2,0.25],"c":"#3B6EA8"}],"legend":[["grey","Older versions v1 and v2"],["green","v3: still what reader A sees"],["amber","v4: committed by writer B, seen by new readers"],["blue","Reader A’s snapshot"]],"yaw":-0.4},{"title":"Two writers, one row: the first commit wins","text":"Writers C and D both took snapshots that showed v4, and both try to change the balance. If both succeeded, one change would silently erase the other (a lost update). The store detects this write-write conflict: C commits first and creates v5; D is refused and must start again from a fresh snapshot.","boxes":[{"p":[0,-0.08,0],"s":[8,0.08,4],"c":"#9A958C","a":0.25},{"p":[-3,0,0],"s":[1,0.9,1],"c":"#9A958C"},{"p":[-1.5,0,0],"s":[1,0.9,1],"c":"#9A958C"},{"p":[0,0,0],"s":[1,0.9,1],"c":"#9A958C"},{"p":[1.5,0,0],"s":[1,0.9,1],"c":"#C98A1B"},{"p":[3,0,-0.75],"s":[1,0.9,1],"c":"#3F8F5A"},{"p":[3,0,1],"s":[1,0.3,1],"c":"#B8443A","a":0.8}],"legend":[["grey","Older versions v1 to v3"],["amber","v4: the version both writers started from"],["green","Writer C commits first and creates v5"],["red","Writer D is refused: its change would erase C’s"]],"yaw":-0.9},{"title":"The watermark decides what can be thrown away","text":"Old versions cost space, but a version can only be removed when no open snapshot could still read it. The watermark is the time of the oldest snapshot that is still open: here reader A, at v3. Versions older than the watermark that have a newer replacement before it (v1 and v2) can be removed. v3 (green) must stay because A still reads it. v4 (amber) and v5 (green) are newer than the watermark, so they stay too.","boxes":[{"p":[0,-0.08,0],"s":[8,0.08,4],"c":"#9A958C","a":0.25},{"p":[-3,0,0],"s":[1,0.9,1],"c":"#B8443A","a":0.3},{"p":[-1.5,0,0],"s":[1,0.9,1],"c":"#B8443A","a":0.3},{"p":[0,0,0],"s":[1,0.9,1],"c":"#3F8F5A"},{"p":[1.5,0,0],"s":[1,0.9,1],"c":"#C98A1B"},{"p":[3,0,0],"s":[1,0.9,1],"c":"#3F8F5A"},{"p":[-0.75,0,0],"s":[0.08,2,3.4],"c":"#7A5AA6","a":0.45},{"p":[0,0,1.3],"s":[0.25,2.2,0.25],"c":"#3B6EA8"}],"legend":[["red","v1 and v2: safe to remove"],["green","v3 and v5: still needed (A reads v3; v5 is newest)"],["amber","v4: newer than the watermark, kept"],["purple","Watermark: time of the oldest open snapshot"],["blue","Reader A, still open, keeps v3 alive"]],"yaw":-0.5},{"title":"When the old reader finishes, the watermark moves","text":"Reader A finishes. The oldest open snapshot is now at v5, so the watermark jumps forward. v3 and v4 are no longer needed by anyone and can be removed too. Retention, the rule for how long to keep versions, follows the slowest open reader, so one forgotten long-running reader can make the store grow without limit.","boxes":[{"p":[0,-0.08,0],"s":[8,0.08,4],"c":"#9A958C","a":0.25},{"p":[-3,0,0],"s":[1,0.9,1],"c":"#B8443A","a":0.3},{"p":[-1.5,0,0],"s":[1,0.9,1],"c":"#B8443A","a":0.3},{"p":[0,0,0],"s":[1,0.9,1],"c":"#B8443A","a":0.3},{"p":[1.5,0,0],"s":[1,0.9,1],"c":"#B8443A","a":0.3},{"p":[3,0,0],"s":[1,0.9,1],"c":"#3F8F5A"},{"p":[2.25,0,0],"s":[0.08,2,3.4],"c":"#7A5AA6","a":0.45}],"legend":[["red","v1 to v4: safe to remove"],["green","v5: the only version anyone can still need"],["purple","Watermark, moved to the new oldest snapshot"]],"yaw":-0.7}]};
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
