// Interactive 3D stage: snapshot checkpoints and deterministic event replay.
// A classic script (not a module) so it also runs when index.html is opened straight from disk.
// It draws with WebGL when the browser offers it and falls back to the 2D canvas otherwise.
// Every number the picture shows is also written as text under it.
(function () {
  'use strict';

  var EVENTS = 24;

  // The toy program: event i changes register c by one deterministic instruction.
  function instruction(i) {
    if (i % 5 === 4) return { op: 'set', n: (i * 7) % 11 };
    if (i % 3 === 2) return { op: 'sub', n: 2 };
    return { op: 'add', n: 1 + (i % 4) };
  }
  function apply(c, ins) {
    if (ins.op === 'set') return ins.n;
    if (ins.op === 'sub') return Math.max(0, c - ins.n);
    return c + ins.n;
  }
  function runFrom(start, startValue, end) {
    var c = startValue;
    for (var i = start; i < end; i++) c = apply(c, instruction(i));
    return c;
  }
  // Value of c after events 0..t-1 have run, computed from the very beginning.
  function valueAt(t) { return runFrom(0, 0, t); }

  function seek(target, every) {
    var checkpoint = Math.floor(target / every) * every;
    var restored = valueAt(checkpoint);
    var replayed = target - checkpoint;
    var value = runFrom(checkpoint, restored, target);
    return { target: target, checkpoint: checkpoint, restored: restored, replayed: replayed, value: value,
      fromScratch: valueAt(target), saved: Math.floor((EVENTS - 1) / every) + 1 };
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
      ctx.fillStyle = '#FAF8F4'; ctx.fillRect(0, 0, w, h);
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

  var INK = [0.09, 0.19, 0.17], GOLD = [0.86, 0.62, 0.16], TEAL = [0.1, 0.55, 0.5], PALE = [0.78, 0.8, 0.76], RED = [0.72, 0.2, 0.2];

  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; }

  function mount(host) {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var state = { every: 6, target: 17, playing: false, cursor: 17, yaw: -0.3, pitch: 0.38, cx: 0, cy: 1.4, cz: 0, dist: 9.5, focal: 2.1, aspect: 1 };
    host.classList.add('replay3d');
    var title = el('h3', 'replay3d-title', 'Interactive 3D · Jump to any moment by restoring a snapshot and replaying');
    var intro = el('p', 'replay3d-intro', 'Each bar is one event (one program step) of a tiny program, and its height is the value in register c (a named CPU slot holding one number) just before that event runs. Gold slabs are snapshots, also called checkpoints: saved copies of the whole machine. To jump to an event, the debugger restores the nearest earlier snapshot and replays the events after it. Because the program is deterministic (same inputs always produce the exact same steps), the replay always lands on the same value.');
    var canvas = el('canvas', 'replay3d-canvas');
    canvas.setAttribute('role', 'img'); canvas.tabIndex = 0;
    var controls = el('div', 'replay3d-controls');
    var seekLabel = el('label', '', 'Jump to event ');
    var seekInput = el('input'); seekInput.type = 'range'; seekInput.min = '0'; seekInput.max = String(EVENTS - 1); seekInput.value = String(state.target);
    seekLabel.appendChild(seekInput);
    var everyLabel = el('label', '', 'Snapshot every ');
    var everySel = el('select');
    [3, 6, 12].forEach(function (n) { var o = el('option', '', n + ' events'); o.value = String(n); if (n === state.every) o.selected = true; everySel.appendChild(o); });
    everyLabel.appendChild(everySel);
    var play = el('button', '', reduce ? 'Step replay' : 'Play replay'); play.type = 'button';
    controls.append(seekLabel, everyLabel, play);
    var readout = el('p', 'replay3d-readout'); readout.setAttribute('aria-live', 'polite');
    var legend = el('ul', 'replay3d-legend');
    [['gold', 'Gold slab: snapshot (saved state)'], ['teal', 'Teal bar: event replayed after the restore'], ['ink', 'Dark bar: the event you jumped to'], ['pale', 'Pale bar: before the snapshot or after the jump']].forEach(function (p) {
      var li = el('li'); li.appendChild(el('span', 'replay3d-swatch replay3d-' + p[0])); li.appendChild(document.createTextNode(p[1])); legend.appendChild(li);
    });
    var backendNote = el('p', 'replay3d-note');
    host.append(title, intro, canvas, controls, readout, legend, backendNote);

    var backend = glBackend(canvas) || canvasBackend(canvas);
    backendNote.textContent = backend ? 'Drawn with ' + backend.kind + '. Drag the picture or use the arrow keys to turn it.' : 'This browser cannot draw the picture; the text above carries the same numbers.';

    function scene() {
      var r = seek(state.target, state.every), tris = [];
      var spacing = 0.5, x0 = -(EVENTS - 1) * spacing / 2;
      box(tris, x0 - 0.4, -0.12, -0.7, (EVENTS - 1) * spacing + 0.8, 0.1, 1.4, [0.9, 0.9, 0.86]);
      for (var i = 0; i < EVENTS; i++) {
        var x = x0 + i * spacing, h = 0.15 + valueAt(i) * 0.28;
        var color = PALE;
        if (i >= r.checkpoint && i < r.target) color = TEAL;
        if (i === r.target) color = INK;
        if (state.playing && i >= r.checkpoint && i < r.target && i >= state.cursor) color = PALE;
        box(tris, x - 0.17, 0, -0.17, 0.34, h, 0.34, color);
        if (i % state.every === 0) box(tris, x - 0.24, -0.02, -0.5, 0.48, 0.08, 1.0, i === r.checkpoint ? GOLD : shade(GOLD, 0.7));
      }
      if (r.value !== r.fromScratch) box(tris, x0, 4, 0, 0.3, 0.3, 0.3, RED);
      return { tris: tris, r: r };
    }
    function describe(r) {
      readout.textContent = 'Jump to event ' + r.target + ': restore the snapshot taken before event ' + r.checkpoint + ' (c = ' + r.restored + '), replay ' + r.replayed + ' event' + (r.replayed === 1 ? '' : 's') + ', and c = ' + r.value + ' as event ' + r.target + ' is about to run. Running all ' + r.target + ' events from the start also gives c = ' + r.fromScratch + '. Snapshots kept: ' + r.saved + '; most events any jump replays: ' + (state.every - 1) + '.';
      canvas.setAttribute('aria-label', readout.textContent);
    }
    function resize() {
      var w = Math.max(280, canvas.clientWidth || host.clientWidth || 640), h = Math.round(canvas.clientHeight || Math.min(360, Math.max(220, w * 0.5)));
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      state.aspect = w / h; state.focal = w < 520 ? 1.6 : 2.3;
    }
    var dirty = true, raf = 0, last = 0;
    function frame(t) {
      raf = window.requestAnimationFrame(frame);
      if (state.playing && t - last > 220) {
        last = t; state.cursor += 1; dirty = true;
        if (state.cursor > state.target) { state.playing = false; play.textContent = reduce ? 'Step replay' : 'Play replay'; }
      }
      if (!dirty || !backend) return;
      dirty = false;
      var s = scene(); describe(s.r); backend.draw(s.tris, makeCamera(state));
    }
    function update() { state.target = Number(seekInput.value); state.every = Number(everySel.value); state.playing = false; state.cursor = state.target; dirty = true; }
    seekInput.addEventListener('input', update);
    everySel.addEventListener('change', update);
    play.addEventListener('click', function () {
      var r = seek(state.target, state.every);
      if (reduce) { state.cursor = state.cursor >= state.target ? r.checkpoint : state.cursor + 1; state.playing = false; dirty = true; return; }
      state.cursor = r.checkpoint; state.playing = true; play.textContent = 'Replaying'; dirty = true;
    });
    var drag = null;
    canvas.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: e.clientY }; });
    window.addEventListener('pointerup', function () { drag = null; });
    canvas.addEventListener('pointermove', function (e) {
      if (!drag) return;
      state.yaw += (e.clientX - drag.x) * 0.01; state.pitch = Math.max(0.1, Math.min(1.2, state.pitch + (e.clientY - drag.y) * 0.006));
      drag = { x: e.clientX, y: e.clientY }; dirty = true;
    });
    canvas.addEventListener('keydown', function (e) {
      var turn = { ArrowLeft: -0.12, ArrowRight: 0.12 }[e.key];
      if (turn) { state.yaw += turn; dirty = true; e.preventDefault(); }
    });
    window.addEventListener('resize', function () { resize(); dirty = true; });
    resize(); raf = window.requestAnimationFrame(frame);
    return { seek: seek, destroy: function () { window.cancelAnimationFrame(raf); } };
  }

  window.TimeTravelStage = { mount: mount, seek: seek, valueAt: valueAt };
  function boot() { var host = document.getElementById('replay3d-time-travel'); if (host) mount(host); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
