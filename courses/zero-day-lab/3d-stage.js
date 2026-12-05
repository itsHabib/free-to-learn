// The three views are independent safety checks on a schematic stack frame.
// Every shape is a box in the same world coordinates in both renderers.
const colors = {
  base: [0.46, 0.49, 0.47], inset: [0.29, 0.36, 0.35],
  slot: [0.43, 0.71, 0.66], brass: [0.94, 0.69, 0.34],
  alarm: [0.83, 0.38, 0.28], band: [0.84, 0.80, 0.70],
  dark: [0.23, 0.30, 0.29], marker: [0.36, 0.53, 0.73],
};

const checks = {
  bounds: {
    cases: ['Six bytes', 'Ten bytes'],
    before: 'The gold tiles are incoming data. Each green space holds one byte. Will the whole request fit?',
    after: ['Six bytes fit in eight spaces. The program accepts the request.', 'Ten bytes need more than eight spaces. The program rejects the whole request before copying anything.'],
    key: 'Incoming bytes',
  },
  sanitizer: {
    cases: ['Inside the buffer', 'Inside the red zone'],
    before: 'The striped bytes are off limits. They form the red zone. The gold tile shows where the program will write next. Will the sanitizer stop it?',
    after: ['The write lands inside the buffer. The sanitizer allows this access.', 'The write targets the red zone. The sanitizer traps at the attempted access, before the byte lands.'],
    key: 'Next write',
  },
  canary: {
    cases: ['Marker intact', 'Marker changed'],
    before: 'The marker on the right is the canary. Before the function returns, it checks this byte against the saved original above it.',
    after: ['The two marks match. The canary check allows the function to return. It only checks this marker.', 'The marks differ. The canary check stops the function before it returns. The change happened earlier.'],
    key: 'Saved original',
  },
};

function frame(check, fault, progress) {
  const boxes = [];
  const add = (x, y, z, w, h, d, color) => boxes.push({x, y, z, w, h, d, color});
  // y marks the bottom of each box. The dark inset and raised rim frame the eight slots.
  add(0, -0.50, 0, 8.8, 0.40, 3.35, colors.base);
  add(0, -0.10, 0, 8.5, 0.12, 3.1, colors.inset);
  const col = i => -3.14 + i * 1.44;
  const row = i => -0.64 + i * 1.28;
  for (let i = 0; i < 8; i++) {
    add(col(Math.floor(i / 2)), 0.02, row(i % 2), 1.31, 0.21, 1.14, colors.slot);
  }
  add(2.13, 0.03, 0, 0.11, 0.29, 2.73, colors.band);
  if (check === 'bounds') {
    const n = fault ? 10 : 6;
    for (let i = 0; i < n; i++) {
      const y = 1.78 - progress * (fault ? 0.42 : 1.55);
      const color = fault && i >= 8 && progress > 0.45 ? colors.alarm : colors.brass;
      add(col(Math.floor(i / 2)), y, row(i % 2), 1.10, 0.34, 0.96, color);
    }
  } else if (check === 'sanitizer') {
    add(3.12, 0.03, 0, 1.50, 0.17, 2.57, colors.alarm);
    for (let i = 0; i < 5; i++) add(3.12, 0.20, -1.04 + i * 0.5, 1.48, 0.04, 0.15, colors.band);
    add(fault ? 3.1 : col(2), 1.78 - progress * (fault ? 1.01 : 1.55), row(1), 0.98, 0.35, 0.93, colors.brass);
  } else {
    const originalY = 1.86 - progress * 0.64;
    for (const [y, changed] of [[0.05, fault], [originalY, false]]) {
      add(3.08, y, 0, 1.45, 0.35, 2.20, changed ? colors.alarm : colors.marker);
      // Shape as well as color distinguishes an intact pair of marks from one changed mark.
      for (const z of changed ? [0] : [-0.43, 0.43]) add(3.08, y + 0.35, z, 0.8, 0.07, 0.19, colors.band);
    }
  }
  return boxes;
}

const yaw = 0.40, pitch = 0.55;
const right = [Math.cos(yaw), 0, -Math.sin(yaw)];
const up = [-Math.sin(yaw)*Math.sin(pitch), Math.cos(pitch), -Math.cos(yaw)*Math.sin(pitch)];
const near = [Math.sin(yaw)*Math.cos(pitch), Math.sin(pitch), Math.cos(yaw)*Math.cos(pitch)];
const dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];

function facesOf(boxes) {
  const faces = [];
  for (const {x, y, z, w, h, d, color} of boxes) {
    const l = x - w/2, r = x + w/2, f = z + d/2, b = z - d/2, t = y+h;
    for (const [shade, pts] of [
      [1, [[l,t,b],[r,t,b],[r,t,f],[l,t,f]]],
      [0.79, [[l,y,f],[r,y,f],[r,t,f],[l,t,f]]],
      [0.60, [[r,y,b],[r,t,b],[r,t,f],[r,y,f]]],
    ]) faces.push({pts, rgb: color.map(v => v * shade)});
  }
  return faces;
}

function fallback(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  canvas.dataset.renderer = 'canvas2d';
  return (faces, w, h, scale) => {
    ctx.clearRect(0, 0, w, h);
    // The tray is emitted first, then slots from back to front, then the raised pieces.
    for (const {pts, rgb} of faces) {
      ctx.fillStyle = 'rgb(' + rgb.map(v => Math.round(v*255)).join(' ') + ')';
      ctx.beginPath();
      pts.forEach((pt, i) => {
        const x = w/2 + dot(pt, right)*scale, y = h*0.58 - dot(pt, up)*scale;
        if (i) ctx.lineTo(x,y); else ctx.moveTo(x,y);
      });
      ctx.closePath();
      ctx.fill();
    }
  };
}

function renderer(canvas) {
  const gl = canvas.getContext('webgl', {alpha: true, antialias: true});
  if (!gl) return fallback(canvas);
  const program = gl.createProgram();
  function attach(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  attach(gl.VERTEX_SHADER, `
    attribute vec3 position, color;
    uniform vec3 right, up, near;
    uniform vec2 scale;
    varying lowp vec3 tint;
    void main() {
      gl_Position = vec4(dot(position,right)*scale.x, dot(position,up)*scale.y-0.16,
                         -dot(position,near)*0.08, 1.0);
      tint = color;
    }`);
  attach(gl.FRAGMENT_SHADER, `
    precision mediump float;
    varying lowp vec3 tint;
    void main() { gl_FragColor = vec4(tint, 1.0); }`);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    // A canvas cannot switch context type once it has acquired a WebGL context.
    const replacement = canvas.cloneNode(false);
    canvas.replaceWith(replacement);
    gl.deleteProgram(program);
    return fallback(replacement);
  }
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  for (const [attr, offset] of [['position', 0], ['color', 12]]) {
    const loc = gl.getAttribLocation(program, attr);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 24, offset);
  }
  gl.uniform3fv(gl.getUniformLocation(program, 'right'), right);
  gl.uniform3fv(gl.getUniformLocation(program, 'up'), up);
  gl.uniform3fv(gl.getUniformLocation(program, 'near'), near);
  const scaleLoc = gl.getUniformLocation(program, 'scale');
  canvas.dataset.renderer = 'webgl';
  return (faces, w, h, s) => {
    const vertices = new Float32Array(faces.length * 36);
    let offset = 0;
    for (const {pts, rgb} of faces) {
      for (const i of [0,1,2,0,2,3]) {
        vertices.set(pts[i], offset);
        vertices.set(rgb, offset + 3);
        offset += 6;
      }
    }
    gl.viewport(0, 0, w, h);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform2f(scaleLoc, 2*s/w, 2*s/h);
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.DYNAMIC_DRAW);
    gl.drawArrays(gl.TRIANGLES, 0, vertices.length / 6);
  };
}

function mount(host) {
  const check = host.querySelector('[name=frame-check]');
  const sample = host.querySelector('[name=frame-case]');
  const run = host.querySelector('[data-run]');
  const status = host.querySelector('[data-result]');
  const key = host.querySelector('[data-key]');
  let canvas = host.querySelector('canvas');
  let paint = renderer(canvas);
  canvas = host.querySelector('canvas');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let progress = 0, pending = 0;

  function draw() {
    const rect = canvas.getBoundingClientRect();
    const density = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.round(rect.width*density), h = Math.round(rect.height*density);
    if (!w || !h) return;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const model = frame(check.value, sample.value === '1', progress);
    paint(facesOf(model), w, h, Math.min(w/10.6, h/5.5));
  }
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    const next = canvas.cloneNode(false);
    canvas.replaceWith(next);
    canvas = next;
    paint = fallback(next);
    draw();
  });
  function reset() {
    cancelAnimationFrame(pending);
    progress = 0;
    run.textContent = 'Run check';
    status.textContent = checks[check.value].before;
    draw();
  }
  function selectCheck() {
    const current = checks[check.value];
    sample.options[0].textContent = current.cases[0];
    sample.options[1].textContent = current.cases[1];
    key.textContent = current.key;
    host.dataset.check = check.value;
    reset();
  }
  run.addEventListener('click', () => {
    cancelAnimationFrame(pending);
    const started = performance.now();
    const step = now => {
      const t = reduceMotion.matches ? 1 : Math.min(1, (now-started)/560);
      progress = t*t*(3-2*t);
      draw();
      if (t < 1) { pending = requestAnimationFrame(step); return; }
      status.textContent = checks[check.value].after[Number(sample.value)];
      run.textContent = 'Replay check';
    };
    pending = requestAnimationFrame(step);
  });
  check.addEventListener('change', selectCheck);
  sample.addEventListener('change', reset);
  new ResizeObserver(draw).observe(host);
  selectCheck();
}

document.querySelectorAll('[data-frame-stage]').forEach(mount);
