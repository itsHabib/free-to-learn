// Interactive 3D stage: the server's speed envelope and a lag-compensated hit cone.
// A classic script so it runs from disk and under a strict script-src 'self' policy.
// It draws with WebGL when the browser offers it and falls back to the 2D canvas otherwise.
// Every number the picture shows is also written as text under it.
(function () {
  'use strict';

  var TICK_MS = 50, MAX_SPEED = 5, REWIND_CAP_MS = 200, TARGET_SPEED = 4, RANGE = 10;

  // Movement: the browser claims a speed for one tick; the server keeps its last accepted position on refusal.
  function judgeMove(claimedSpeed) {
    var allowed = MAX_SPEED * TICK_MS / 1000, claimed = claimedSpeed * TICK_MS / 1000;
    var ok = claimed <= allowed + 1e-9;
    return { allowed: allowed, claimed: claimed, ok: ok, kept: ok ? claimed : 0 };
  }
  // Shot: the shooter aimed at the centre of a target that has since moved on for latencyMs.
  function judgeShot(latencyMs, halfAngleDeg) {
    var limit = Math.tan(halfAngleDeg * Math.PI / 180) * RANGE;
    var now = TARGET_SPEED * latencyMs / 1000;
    var rewindMs = Math.min(latencyMs, REWIND_CAP_MS);
    var rewound = TARGET_SPEED * (latencyMs - rewindMs) / 1000;
    return { limit: limit, now: now, rewindMs: rewindMs, rewound: rewound, hitNow: now <= limit, hitRewound: rewound <= limit };
  }
  // ---- tiny renderer shared by both back ends ----
  function shade(c, k) { return [c[0] * k, c[1] * k, c[2] * k, c[3] === undefined ? 1 : c[3]]; }
  function box(out, x, y, z, w, h, d, color) {
    var x1 = x + w, y1 = y + h, z1 = z + d;
    var v = [[x, y, z], [x1, y, z], [x1, y1, z], [x, y1, z], [x, y, z1], [x1, y, z1], [x1, y1, z1], [x, y1, z1]];
    var faces = [[0, 1, 2, 3, 0.78], [5, 4, 7, 6, 0.6], [4, 0, 3, 7, 0.68], [1, 5, 6, 2, 0.86], [3, 2, 6, 7, 1]]; // no bottom face: the camera never goes below the floor
    faces.forEach(function (f) {
      var c = shade(color, f[4]);
      out.push({ p: [v[f[0]], v[f[1]], v[f[2]]], c: c }, { p: [v[f[0]], v[f[2]], v[f[3]]], c: c });
    });
  }
  function makeCamera(state) {
    var cy = Math.cos(state.yaw), sy = Math.sin(state.yaw), cp = Math.cos(state.pitch), sp = Math.sin(state.pitch);
    return function (p) {
      var x = p[0] - state.cx, y = p[1] - state.cy, z = p[2] - state.cz;
      var rx = cy * x + sy * z, rz = -sy * x + cy * z;
      var ry = cp * y + sp * rz, rz2 = -sp * y + cp * rz + state.dist;
      var f = state.focal / Math.max(rz2, 0.1);
      return [rx * f / state.aspect, ry * f, rz2];
    };
  }

  function glBackend(canvas) {
    var gl = null;
    try { gl = canvas.getContext('webgl', { antialias: true }) || canvas.getContext('experimental-webgl'); } catch (e) { gl = null; }
    if (!gl) return null;
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
    var prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, 'attribute vec3 p;attribute vec4 c;varying vec4 v;void main(){v=c;gl_Position=vec4(p.xy,p.z/60.0,1.0);}'));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec4 v;void main(){gl_FragColor=v;}'));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    var buf = gl.createBuffer(), locP = gl.getAttribLocation(prog, 'p'), locC = gl.getAttribLocation(prog, 'c');
    return { kind: 'WebGL', draw: function (tris, project) {
      var data = new Float32Array(tris.length * 21), k = 0;
      tris.forEach(function (t) {
        t.p.forEach(function (pt) { var q = project(pt); data[k++] = q[0]; data[k++] = q[1]; data[k++] = q[2]; data[k++] = t.c[0]; data[k++] = t.c[1]; data[k++] = t.c[2]; data[k++] = t.c[3]; });
      });
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0.97, 0.965, 0.94, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(locP); gl.vertexAttribPointer(locP, 3, gl.FLOAT, false, 28, 0);
      gl.enableVertexAttribArray(locC); gl.vertexAttribPointer(locC, 4, gl.FLOAT, false, 28, 12);
      gl.drawArrays(gl.TRIANGLES, 0, tris.length * 3);
    } };
  }
  function canvasBackend(canvas) {
    var ctx = canvas.getContext('2d');
    if (!ctx) return null;
    return { kind: '2D canvas', draw: function (tris, project) {
      var w = canvas.width, h = canvas.height;
      ctx.fillStyle = '#f7f6f0'; ctx.fillRect(0, 0, w, h);
      var list = tris.map(function (t) { var q = t.p.map(project); return { q: q, c: t.c, z: (q[0][2] + q[1][2] + q[2][2]) / 3 }; });
      list.sort(function (a, b) { return b.z - a.z; });
      list.forEach(function (t) {
        ctx.beginPath();
        t.q.forEach(function (q, i) { var X = (q[0] + 1) * w / 2, Y = (1 - q[1]) * h / 2; if (i) ctx.lineTo(X, Y); else ctx.moveTo(X, Y); });
        ctx.closePath();
        var c = t.c; ctx.fillStyle = 'rgba(' + Math.round(c[0] * 255) + ',' + Math.round(c[1] * 255) + ',' + Math.round(c[2] * 255) + ',' + c[3] + ')';
        ctx.fill(); ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 0.6; ctx.stroke();
      });
    } };
  }


  var INK = [0.09, 0.12, 0.16], GREEN = [0.18, 0.54, 0.29], RED = [0.72, 0.2, 0.2], BLUE = [0.18, 0.38, 0.72], GREY = [0.54, 0.56, 0.53], GOLD = [0.86, 0.62, 0.16];

  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; }
  function disc(out, cx, y, cz, r, color, segments) {
    for (var i = 0; i < segments; i++) {
      var a = i / segments * Math.PI * 2, b = (i + 1) / segments * Math.PI * 2;
      out.push({ p: [[cx, y, cz], [cx + Math.cos(a) * r, y, cz + Math.sin(a) * r], [cx + Math.cos(b) * r, y, cz + Math.sin(b) * r]], c: color });
    }
  }
  function slider(labelText, min, max, step, value) {
    var label = el('label', '', labelText + ' '), input = el('input'), out = el('output');
    input.type = 'range'; input.min = String(min); input.max = String(max); input.step = String(step); input.value = String(value);
    label.append(input, out);
    return { label: label, input: input, out: out };
  }

  function mount(host) {
    var state = { speed: 9, latency: 150, cone: 4, yaw: -0.35, pitch: 0.62, cx: 0.5, cy: 0.3, cz: 0, dist: 10, focal: 2.1, aspect: 1, t: 0 };
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    host.classList.add('authority-stage');
    var title = el('h3', 'authority-stage-title', 'Interactive 3D · The server checks every claim against its own record');
    var intro = el('p', 'authority-stage-intro', 'Left: the green disc is how far a player may move in one 50 ms game step at the 5 m/s top speed. The browser claims a move; the server accepts it only inside the disc. Right: a shooter aimed at a target, but the click arrived late. The server can rewind the target by the delay, up to a 200 ms cap, before testing whether it sat inside the aiming cone. The target runs sideways at 4 m/s and stands 10 m away from the shooter. The aiming cone half-width is the angle from the centre aim line to either edge of the cone.');
    var canvas = el('canvas', 'authority-stage-canvas'); canvas.setAttribute('role', 'img'); canvas.tabIndex = 0;
    var controls = el('div', 'authority-stage-controls');
    var sp = slider('Speed the browser claims (m/s)', 1, 15, 1, state.speed);
    var la = slider('Delay before the click arrives (ms)', 0, 400, 25, state.latency);
    var co = slider('Aiming cone half-width (degrees)', 1, 10, 1, state.cone);
    controls.append(sp.label, la.label, co.label);
    var readout = el('p', 'authority-stage-readout'); readout.setAttribute('aria-live', 'polite');
    var legend = el('ul', 'authority-stage-legend');
    [['green', 'Green: allowed area, or an accepted claim'], ['red', 'Red: a refused claim'], ['grey', 'Grey: the target where it is now'], ['blue', 'Blue: the target after the server rewinds it'], ['gold', 'Gold: the aiming cone'], ['ink', 'Black: player\'s last accepted position and shooter']].forEach(function (p) {
      var li = el('li'); li.appendChild(el('span', 'authority-stage-swatch authority-stage-' + p[0])); li.appendChild(document.createTextNode(p[1])); legend.appendChild(li);
    });
    var note = el('p', 'authority-stage-note');
    host.append(title, intro, canvas, controls, readout, legend, note);
    var backend = glBackend(canvas) || canvasBackend(canvas);
    note.textContent = backend ? 'Drawn with ' + backend.kind + '. Drag the picture or use the arrow keys to turn it.' : 'This browser cannot draw the picture; the text above carries the same numbers.';

    function scene() {
      var m = judgeMove(state.speed), s = judgeShot(state.latency, state.cone), tris = [];
      box(tris, -5.2, -0.12, -2.2, 11.4, 0.1, 4.4, [0.92, 0.92, 0.89]);
      // Movement envelope: 1 m of ground = 4 picture units so a 0.25 m step reads clearly.
      var mx = -3.2, scale = 4;
      disc(tris, mx, -0.01, 0, m.allowed * scale, [GREEN[0], GREEN[1], GREEN[2], 0.35], 40);
      box(tris, mx - 0.14, 0, -0.14, 0.28, 0.9, 0.28, INK);
      var px = mx + m.claimed * scale;
      box(tris, px - 0.12, 0, -0.12, 0.24, 0.6 + 0.08 * Math.sin(state.t * 4), 0.24, m.ok ? GREEN : RED);
      // Hit cone from a shooter at x = 0.4, pointing along +x for RANGE metres (drawn at 0.5 units per metre).
      var sx = 0.4, k = 0.5, half = state.cone * Math.PI / 180;
      var tip = [sx + RANGE * k, 0.01, 0];
      tris.push({ p: [[sx, 0.01, 0], [tip[0], 0.01, -Math.tan(half) * RANGE * k], [tip[0], 0.01, Math.tan(half) * RANGE * k]], c: [GOLD[0], GOLD[1], GOLD[2], 0.45] });
      box(tris, sx - 0.2, 0, -0.2, 0.4, 0.5, 0.4, INK);
      box(tris, tip[0] - 0.15, 0, s.now * k - 0.15, 0.3, 0.7, 0.3, GREY);
      box(tris, tip[0] - 0.15, 0, s.rewound * k - 0.15, 0.3, 0.72, 0.3, [BLUE[0], BLUE[1], BLUE[2], 0.85]);
      return { tris: tris, m: m, s: s };
    }
    function describe(m, s) {
      var move = 'Move: the browser claims ' + state.speed + ' m/s, a ' + m.claimed.toFixed(2) + ' m step; the server allows ' + m.allowed.toFixed(2) + ' m, so it ' + (m.ok ? 'accepts the move.' : 'refuses it and keeps the last accepted position.');
      var shot = ' Shot: after ' + state.latency + ' ms the target has moved ' + s.now.toFixed(2) + ' m; the cone reaches ' + s.limit.toFixed(2) + ' m either side at ' + RANGE + ' m. Without rewind: ' + (s.hitNow ? 'hit' : 'miss') + '. Rewinding ' + s.rewindMs + ' ms puts the target ' + s.rewound.toFixed(2) + ' m off: ' + (s.hitRewound ? 'hit' : 'miss') + (state.latency > REWIND_CAP_MS ? ', because the server never rewinds past ' + REWIND_CAP_MS + ' ms.' : '.');
      readout.textContent = move + shot;
      canvas.setAttribute('aria-label', readout.textContent);
      sp.out.textContent = String(state.speed); la.out.textContent = String(state.latency); co.out.textContent = String(state.cone);
    }
    function resize() {
      var w = Math.max(280, host.clientWidth || 640), h = Math.round(Math.min(380, Math.max(240, w * 0.52)));
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      h = canvas.clientHeight || h; // height comes from .authority-stage-canvas in style.css: no inline style
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      state.aspect = w / h; state.focal = w < 520 ? 1.75 : 2.5;
    }
    var dirty = true, raf = 0, lastText = '';
    function frame(t) {
      raf = window.requestAnimationFrame(frame);
      if (!backend) return;
      if (!reduce) { state.t = t / 1000; dirty = true; }
      if (!dirty) return;
      dirty = false;
      var s = scene();
      var key = state.speed + '/' + state.latency + '/' + state.cone;
      if (key !== lastText) { lastText = key; describe(s.m, s.s); }
      backend.draw(s.tris, makeCamera(state));
    }
    function update() { state.speed = Number(sp.input.value); state.latency = Number(la.input.value); state.cone = Number(co.input.value); dirty = true; }
    [sp, la, co].forEach(function (c) { c.input.addEventListener('input', update); });
    var drag = null;
    canvas.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: e.clientY }; });
    window.addEventListener('pointerup', function () { drag = null; });
    canvas.addEventListener('pointermove', function (e) {
      if (!drag) return;
      state.yaw += (e.clientX - drag.x) * 0.01; state.pitch = Math.max(0.15, Math.min(1.3, state.pitch + (e.clientY - drag.y) * 0.006));
      drag = { x: e.clientX, y: e.clientY }; dirty = true;
    });
    canvas.addEventListener('keydown', function (e) {
      var turn = { ArrowLeft: -0.12, ArrowRight: 0.12 }[e.key];
      if (turn) { state.yaw += turn; dirty = true; e.preventDefault(); }
    });
    window.addEventListener('resize', function () { resize(); dirty = true; });
    resize(); describe(judgeMove(state.speed), judgeShot(state.latency, state.cone)); raf = window.requestAnimationFrame(frame);
    return { destroy: function () { window.cancelAnimationFrame(raf); } };
  }

  window.AntiCheatStage = { mount: mount, judgeMove: judgeMove, judgeShot: judgeShot };
  function boot() { var host = document.getElementById('authority-stage-anti-cheat'); if (host) mount(host); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
