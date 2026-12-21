(function () {
  'use strict';
  // Small box renderer: WebGL when available, 2D canvas otherwise.
  function makeRenderer(canvas, statusEl) {
    var cam = { yaw: 0.6, pitch: 0.62, dist: 13 };
    var gl = null;
    try { gl = canvas.getContext('webgl', { antialias: true }); } catch (e) { gl = null; }
    var prog = null, buf = null, ctx = null;
    if (gl) prog = setupGl(gl);
    if (!prog) { gl = null; ctx = canvas.getContext('2d'); }
    if (statusEl) statusEl.textContent = gl ? 'Drawn with WebGL. Drag to turn.' : 'Drawn with a flat 2D fallback. Drag to turn.';
    function setupGl(g) {
      var vs = 'attribute vec4 p;attribute vec3 c;varying vec3 v;void main(){gl_Position=p;v=c;}';
      var fs = 'precision mediump float;varying vec3 v;void main(){gl_FragColor=vec4(v,1.0);}';
      function sh(t, s) { var o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); return g.getShaderParameter(o, g.COMPILE_STATUS) ? o : null; }
      var a = sh(g.VERTEX_SHADER, vs), b = sh(g.FRAGMENT_SHADER, fs);
      if (!a || !b) return null;
      var pr = g.createProgram(); g.attachShader(pr, a); g.attachShader(pr, b); g.linkProgram(pr);
      if (!g.getProgramParameter(pr, g.LINK_STATUS)) return null;
      buf = g.createBuffer();
      return pr;
    }
    function hex(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }
    function project(pt, w, h) {
      var cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
      var x = pt[0] * cy - pt[2] * sy, z = pt[0] * sy + pt[2] * cy, y = pt[1] - 0.6;
      var y2 = y * cp + z * sp, z2 = -y * sp + z * cp;
      var aspect = w / h, f = 2.3;
      var ax = aspect > 1 ? 1 / aspect : 1, ay = aspect > 1 ? 1 : aspect;
      return [x * f * ax, y2 * f * ay, cam.dist + z2];
    }
    function faces(boxes) {
      var out = [];
      boxes.forEach(function (b) {
        var x0 = b.x - b.w / 2, x1 = b.x + b.w / 2, y0 = b.y, y1 = b.y + b.h, z0 = b.z - b.d / 2, z1 = b.z + b.d / 2;
        var col = hex(b.color);
        var list = [
          [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], 1.0],
          [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], 0.82],
          [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], 0.82],
          [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], 0.7],
          [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0], 0.7]
        ];
        if (b.flat) list = [list[0]];
        list.forEach(function (q) { out.push({ pts: q.slice(0, 4), col: [col[0] * q[4], col[1] * q[4], col[2] * q[4]] }); });
      });
      return out;
    }
    function resize() {
      var r = canvas.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    }
    function draw(boxes) {
      resize();
      var w = canvas.width, h = canvas.height, fs = faces(boxes);
      if (gl) return drawGl(fs, w, h);
      drawCanvas(fs, w, h);
    }
    function drawGl(fs, w, h) {
      var data = [];
      fs.forEach(function (f) {
        var p = f.pts.map(function (pt) { return project(pt, w, h); });
        [0, 1, 2, 0, 2, 3].forEach(function (i) {
          var q = p[i], d = q[2], zn = ((d - 1) / 39) * 2 - 1;
          data.push(q[0], q[1], zn * d, d, f.col[0], f.col[1], f.col[2]);
        });
      });
      gl.viewport(0, 0, w, h); gl.clearColor(0.98, 0.973, 0.957, 1); gl.enable(gl.DEPTH_TEST);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.DYNAMIC_DRAW);
      var lp = gl.getAttribLocation(prog, 'p'), lc = gl.getAttribLocation(prog, 'c');
      gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 4, gl.FLOAT, false, 28, 0);
      gl.enableVertexAttribArray(lc); gl.vertexAttribPointer(lc, 3, gl.FLOAT, false, 28, 16);
      gl.drawArrays(gl.TRIANGLES, 0, data.length / 7);
    }
    function drawCanvas(fs, w, h) {
      ctx.fillStyle = '#FAF8F4'; ctx.fillRect(0, 0, w, h);
      var items = fs.map(function (f) {
        var p = f.pts.map(function (pt) { return project(pt, w, h); });
        var d = p.reduce(function (s, q) { return s + q[2]; }, 0) / 4;
        return { p: p, d: d, col: f.col };
      }).sort(function (a, b) { return b.d - a.d; });
      items.forEach(function (it) {
        ctx.beginPath();
        it.p.forEach(function (q, i) {
          var X = (q[0] / q[2] + 1) * w / 2, Y = (1 - q[1] / q[2]) * h / 2;
          if (i === 0) ctx.moveTo(X, Y); else ctx.lineTo(X, Y);
        });
        ctx.closePath();
        ctx.fillStyle = 'rgb(' + it.col.map(function (c) { return Math.round(c * 255); }).join(',') + ')';
        ctx.fill(); ctx.strokeStyle = 'rgba(31,30,27,0.18)'; ctx.lineWidth = 1; ctx.stroke();
      });
    }
    return { cam: cam, draw: draw, isGl: function () { return !!gl; } };
  }

  function bindOrbit(canvas, cam, redraw) {
    var drag = null;
    canvas.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', function (e) {
      if (!drag) return;
      cam.yaw += (e.clientX - drag.x) * 0.01;
      cam.pitch = Math.max(0.15, Math.min(1.4, cam.pitch + (e.clientY - drag.y) * 0.01));
      drag = { x: e.clientX, y: e.clientY }; redraw();
    });
    canvas.addEventListener('pointerup', function () { drag = null; });
    canvas.addEventListener('pointercancel', function () { drag = null; });
    canvas.addEventListener('wheel', function (e) {
      e.preventDefault();
      cam.dist = Math.max(8, Math.min(22, cam.dist + (e.deltaY > 0 ? 0.8 : -0.8))); redraw();
    }, { passive: false });
    canvas.addEventListener('keydown', function (e) {
      var k = { ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, -0.1], ArrowDown: [0, 0.1] }[e.key];
      if (!k) return;
      e.preventDefault(); cam.yaw += k[0]; cam.pitch = Math.max(0.15, Math.min(1.4, cam.pitch + k[1])); redraw();
    });
    window.addEventListener('resize', redraw);
  }

  var C = { floor: '#E9E4DA', pending: '#B8B2A7', interp: '#2F6FB2', wasm: '#1F8A70', bail: '#C77D16', twice: '#C0392B', nul: '#3A3833', tally: '#6B4FA0' };
  var BASE = [46, 12, 55, 38, 20, 71, 9, 33];
  var MODES = ['Interpreter only', 'Broken naive fallback', 'Guarded JIT + resume'];
  var state = { mode: 0, nullRow: 4, threshold: 2, step: 0 };

  function rows() { return BASE.map(function (v, i) { return i === state.nullRow ? null : v; }); }
  function plan() {
    var vals = rows(), ev = [], n = vals.length, i;
    if (state.mode === 0) {
      for (i = 0; i < n; i++) ev.push({ row: i, path: 'interp' });
      return ev;
    }
    for (i = 0; i < n; i++) {
      var hot = i >= state.threshold;
      if (!hot) { ev.push({ row: i, path: 'interp' }); continue; }
      if (i === state.threshold) ev.push({ row: i, path: 'compile' });
      if (vals[i] !== null) { ev.push({ row: i, path: 'wasm' }); continue; }
      if (state.mode === 2) { ev.push({ row: i, path: 'bail' }); continue; }
      for (var j = 0; j < i; j++) ev.push({ row: j, path: 'twice' });
      ev.push({ row: i, path: 'bail' });
    }
    return ev;
  }
  function cost(e) { return { interp: 3, wasm: 1, compile: 6, bail: 3, twice: 3 }[e.path]; }
  function summarize(ev) {
    var vals = rows(), seen = BASE.map(function () { return { path: 'pending', times: 0 }; }), total = 0, count = 0;
    ev.forEach(function (e) {
      total += cost(e);
      if (e.path === 'compile') return;
      var s = seen[e.row];
      s.path = e.path;
      if (vals[e.row] !== null && vals[e.row] > 30) { s.times += 1; count += 1; }
    });
    return { seen: seen, total: total, count: count };
  }
  function scene(sum, current) {
    var boxes = [{ x: 0, y: -0.2, z: 0, w: 11, h: 0.2, d: 5, color: C.floor }], vals = rows();
    sum.seen.forEach(function (s, i) {
      var x = -4.9 + i * 1.4, color = C[s.path] || C.pending;
      if (vals[i] === null) color = C.nul;
      boxes.push({ x: x, y: 0, z: 1.2, w: 1, h: 1, d: 1, color: color });
      for (var t = 0; t < s.times; t++) boxes.push({ x: x, y: 1.15 + t * 0.55, z: 1.2, w: 0.6, h: 0.45, d: 0.6, color: s.path === 'twice' ? C.twice : C.tally });
    });
    if (current && current.path !== 'compile') {
      var cx = -4.9 + current.row * 1.4, lane = current.path === 'wasm' ? C.wasm : (current.path === 'bail' ? C.bail : C.interp);
      var tall = current.path === 'wasm' ? 1 : 3;
      for (var k = 0; k < tall; k++) boxes.push({ x: cx, y: k * 0.5, z: -1.2, w: 0.9, h: 0.42, d: 0.9, color: lane });
    }
    if (current && current.path === 'compile') boxes.push({ x: 0, y: 0, z: -1.2, w: 10.6, h: 0.3, d: 0.9, color: C.wasm });
    return boxes;
  }

  function mount(root) {
    root.innerHTML = '';
    var html = '' +
      '<div class="jit3d-controls" role="group" aria-label="Choose a run">' +
      MODES.map(function (m, i) { return '<button type="button" data-mode="' + i + '">' + (i + 1) + '. ' + m + '</button>'; }).join('') + '</div>' +
      '<p class="jit3d-note">Front row: the 8 data rows (Row 0 to Row 7), with purple tallies stacked on top for each match and red ones for a match counted twice. Back row: the work steps spent on the current row: 3 steps in the interpreter, 1 step in compiled WebAssembly, and a long green bar for the one-time 6 units it takes to compile.</p>' +
      '<canvas class="jit3d-canvas" tabindex="0" aria-label="3D view of eight rows. Drag or use arrow keys to orbit, scroll to zoom."></canvas>' +
      '<div class="jit3d-controls" role="group" aria-label="Step through the run">' +
      '<button type="button" data-act="back">◀ Step back</button><button type="button" data-act="next">Step ▶</button><button type="button" data-act="end">Run to end</button>' +
      '<button type="button" data-act="null">Move missing value</button><button type="button" data-act="thr">Compile after 2 / 6 rows</button></div>' +
      '<p class="jit3d-readout" aria-live="polite"></p>' +
      '<ul class="jit3d-legend">' +
      [['pending', 'Row not read yet'], ['interp', 'Interpreter (stack, 3 steps per row)'], ['wasm', 'Compiled WebAssembly (1 step per row)'], ['bail', 'Guard fired: handed to interpreter'], ['nul', 'Row with missing value (null)'], ['tally', 'Counted once (value > 30)'], ['twice', 'Counted a second time (bug)'], ['floor', 'Floor']]
        .map(function (l) { return '<li><span class="jit3d-swatch jit3d-' + l[0] + '"></span>' + l[1] + '</li>'; }).join('') + '</ul>' +
      '<p class="jit3d-renderer"></p>';
    root.innerHTML = html;
    var canvas = root.querySelector('canvas'), out = root.querySelector('.jit3d-readout');
    var r = makeRenderer(canvas, root.querySelector('.jit3d-renderer'));
    function render() {
      var ev = plan();
      state.step = Math.max(0, Math.min(state.step, ev.length));
      var done = ev.slice(0, state.step), sum = summarize(done), cur = done[done.length - 1];
      r.draw(scene(sum, cur));
      var full = summarize(ev), interpOnly = BASE.length * 3;
      var what = cur ? describe(cur) : 'Press Step to read Row 0.';
      out.textContent = MODES[state.mode] + ' · step ' + state.step + ' of ' + ev.length + ' · ' + what +
        ' · matches so far: ' + sum.count + ' (correct total: ' + summarize(plan0()).count + ')' +
        ' · missing value in Row ' + state.nullRow + ' · compile after ' + state.threshold + ' interpreted rows' +
        ' · cost ' + full.total + ' units vs ' + interpOnly + ' for interpreter only.';
      root.querySelectorAll('[data-mode]').forEach(function (b) { b.setAttribute('aria-pressed', String(Number(b.dataset.mode) === state.mode)); });
    }
    function plan0() { var m = state.mode; state.mode = 0; var p = plan(); state.mode = m; return p; }
    function describe(e) {
      if (e.path === 'compile') return 'compiling the rule to WebAssembly (6 units, paid once)';
      if (e.path === 'wasm') return 'Row ' + e.row + ' ran in compiled code';
      if (e.path === 'bail') return 'Row ' + e.row + ' is null: guard hands this exact row to the interpreter';
      if (e.path === 'twice') return 'restarted at Row 0: Row ' + e.row + ' counted again';
      return 'Row ' + e.row + ' stepped through the stack interpreter';
    }
    root.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.mode) { state.mode = Number(b.dataset.mode); state.step = 0; }
      var a = b.dataset.act;
      if (a === 'next') state.step += 1;
      if (a === 'back') state.step -= 1;
      if (a === 'end') state.step = plan().length;
      if (a === 'null') { state.nullRow = state.nullRow % 7 + 1; state.step = 0; }
      if (a === 'thr') { state.threshold = state.threshold === 2 ? 6 : 2; state.step = 0; }
      render();
    });
    bindOrbit(canvas, r.cam, render);
    render();
  }
  document.querySelectorAll('[data-jit-stage]').forEach(mount);
})();
