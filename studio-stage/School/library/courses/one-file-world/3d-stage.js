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

  var C = { land: '#7FA65A', water: '#3C7FB5', culled: '#D6D1C7', camera: '#1F1E1B', cone: '#E0A43A', floor: '#E9E4DA' };
  var MAP = ['WWWWWW', 'WLLLWW', 'WLLLLW', 'WWLLLW', 'WLLLWW', 'WWWWWW'];
  var YAWS = [['Left', -0.6], ['Center', 0], ['Right', 0.6]];
  var state = { yaw: 1, cull: false };
  var CAM = [0, -4.6], HALF = 0.36, FAR = 7.6, MS = 0.6;

  function inView(tx, tz) {
    var a = YAWS[state.yaw][1], fx = Math.sin(a), fz = Math.cos(a);
    var vx = tx - CAM[0], vz = tz - CAM[1], len = Math.hypot(vx, vz);
    if (len > FAR) return false;
    return (vx * fx + vz * fz) / len >= Math.cos(HALF);
  }
  function scene() {
    var boxes = [{ x: 0, y: -0.25, z: -0.6, w: 8, h: 0.15, d: 9.4, color: C.floor }], drawn = 0, inside = 0;
    MAP.forEach(function (row, r) {
      row.split('').forEach(function (t, c) {
        var x = -2.5 + c, z = -2.5 + r, vis = inView(x, z), color = t === 'L' ? C.land : C.water;
        if (vis) inside += 1;
        var draw = !state.cull || vis;
        if (draw) drawn += 1;
        boxes.push({ x: x, y: -0.1, z: z, w: 0.92, h: t === 'L' ? 0.45 : 0.15, d: 0.92, color: draw ? color : C.culled });
      });
    });
    boxes.push({ x: CAM[0], y: 0, z: CAM[1], w: 0.5, h: 0.5, d: 0.5, color: C.camera });
    var a = YAWS[state.yaw][1];
    for (var i = 1; i <= 8; i++) {
      var d = i * 0.85, spread = Math.tan(HALF) * d;
      [-1, 1].forEach(function (s) {
        var px = CAM[0] + Math.sin(a) * d + Math.cos(a) * spread * s, pz = CAM[1] + Math.cos(a) * d - Math.sin(a) * spread * s;
        boxes.push({ x: px, y: 0.55, z: pz, w: 0.14, h: 0.14, d: 0.14, color: C.cone });
      });
    }
    for (var k = -3; k <= 3; k++) {
      var ang = a + HALF * k / 3;
      boxes.push({ x: CAM[0] + Math.sin(ang) * FAR, y: 0.55, z: CAM[1] + Math.cos(ang) * FAR, w: 0.14, h: 0.14, d: 0.14, color: C.cone });
    }
    return { boxes: boxes, drawn: drawn, inside: inside };
  }
  function mount(root) {
    root.innerHTML = '<p>Interactive 3D · A 6 × 6 island of tiles and a camera with a view cone.</p>' +
      '<div class="ofw3d-controls" role="group" aria-label="Camera direction">' +
      YAWS.map(function (y, i) { return '<button type="button" data-yaw="' + i + '">Turn camera: ' + y[0] + '</button>'; }).join('') + '</div>' +
      '<div class="ofw3d-controls" role="group" aria-label="Culling"><button type="button" data-cull="0">Culling: Off (draw all 36 tiles)</button><button type="button" data-cull="1">Culling: On (draw only tiles inside view)</button></div>' +
      '<canvas class="ofw3d-canvas" tabindex="0" aria-label="3D view of a six by six island grid and a camera. Drag or use arrow keys to orbit, scroll to zoom."></canvas>' +
      '<p class="ofw3d-readout" aria-live="polite"></p><div class="ofw3d-meter"><span class="ofw3d-bar"></span></div>' +
      '<p class="ofw3d-note">The bar is the frame time: green means within the 16.7 ms budget, red means over budget. The yellow dots mark the two edges of the view cone and its far cutoff: tiles beyond that far edge are skipped too.</p>' +
      '<ul class="ofw3d-legend">' + [['land', 'Land tile (drawn)'], ['water', 'Water tile (drawn)'], ['culled', 'Skipped tile (culled)'], ['camera', 'Camera'], ['cone', 'Edge and far cutoff of the view cone'], ['floor', 'Ground under the grid']]
        .map(function (l) { return '<li><span class="ofw3d-swatch ofw3d-' + l[0] + '"></span>' + l[1] + '</li>'; }).join('') + '</ul><p class="ofw3d-renderer"></p>';
    var canvas = root.querySelector('canvas'), out = root.querySelector('.ofw3d-readout'), bar = root.querySelector('.ofw3d-bar');
    var r = makeRenderer(canvas, root.querySelector('.ofw3d-renderer'));
    r.cam.yaw = 0.5; r.cam.pitch = 0.8; r.cam.dist = 14;
    function render() {
      var s = scene(); r.draw(s.boxes);
      var ms = (s.drawn * MS).toFixed(1), over = s.drawn * MS > 16.7;
      out.textContent = 'Tiles drawn: ' + s.drawn + ' of 36 (' + s.inside + ' inside the view) · frame time ' + ms + ' ms of the 16.7 ms budget for 60 frames per second · ' + (over ? 'over budget: the frame is late.' : 'within budget.');
      var pct = Math.min(100, Math.round(s.drawn * MS / 16.7 * 100 / 10) * 10);
      bar.className = 'ofw3d-bar ofw3d-w' + pct + (over ? ' ofw3d-over' : '');
      root.querySelectorAll('[data-yaw]').forEach(function (b) { b.setAttribute('aria-pressed', String(Number(b.dataset.yaw) === state.yaw)); });
      root.querySelectorAll('[data-cull]').forEach(function (b) { b.setAttribute('aria-pressed', String((b.dataset.cull === '1') === state.cull)); });
    }
    root.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.yaw) state.yaw = Number(b.dataset.yaw);
      if (b.dataset.cull) state.cull = b.dataset.cull === '1';
      render();
    });
    bindOrbit(canvas, r.cam, render);
    render();
  }
  document.querySelectorAll('[data-ofw-stage]').forEach(mount);
})();
