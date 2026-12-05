import { analyze, PAGE_SIZE } from './wasm-verifier.js';

const cases = {
  trap: { title: 'Out-of-bounds trap [65534..65538)', start: PAGE_SIZE - 2, type: 'i32' },
  safe: { title: 'Safe store [65532..65536)', start: PAGE_SIZE - 4, type: 'i32' },
  mismatch: { title: 'Type mismatch rejected pre-run', start: PAGE_SIZE - 4, type: 'f32' },
};

function traceFor({ start, type }) {
  const result = analyze({ code: [
    { op: 'i32.const', value: 7 }, { op: 'block' },
    { op: 'i32.const', value: start }, { op: type + '.const', value: type === 'f32' ? 4.5 : 42 },
    { op: 'i32.store' }, { op: 'end' }, { op: 'drop' },
  ] });
  // The matching examples show actual values. Rejection only has a type trace.
  return (result.validation.ok ? result.runtime : result.validation).trace.slice(1, 5);
}

const palette = {
  base: [0.76, 0.77, 0.70], saved: [0.50, 0.53, 0.51],
  frame: [0.90, 0.70, 0.37], stack: [0.31, 0.59, 0.59], top: [0.56, 0.78, 0.74],
  cell: [0.76, 0.83, 0.74], target: [0.49, 0.75, 0.70], written: [0.24, 0.59, 0.51],
  wall: [0.79, 0.35, 0.27], outside: [0.90, 0.74, 0.65], stripe: [0.99, 0.75, 0.59],
};
const towerX = -2.58;
const firstX = -0.76;
const spacing = 0.84;
const byteX = address => firstX + (address - (PAGE_SIZE - 4)) * spacing;
const wallX = byteX(PAGE_SIZE) - spacing / 2;

function scene(frame, example, step) {
  const boxes = [];
  const box = (x, y, z, w, h, d, color) => boxes.push({ x, y, z, w, h, d, color: palette[color] });
  const floor = frame.labels.at(-1).height;
  box(towerX, -0.13, 0, 2.05, 0.22, 1.85, 'base');
  frame.stack.forEach((item, i) => {
    const color = i < floor ? 'saved' : item.type === 'f32' ? 'wall' : i === floor ? 'stack' : 'top';
    box(towerX, 0.22 + i * 0.59, 0, 1.64, 0.42, 1.38, color);
  });
  const floorY = floor * 0.59 - 0.07;
  box(towerX, floorY, 0, 1.99, 0.09, 1.72, 'frame');

  for (let offset = -4; offset < 2; offset++) {
    const address = PAGE_SIZE + offset;
    const target = step >= 1 && example.type === 'i32' && address >= example.start && address < example.start + 4;
    const color = offset >= 0 ? 'outside' : target ? frame.access?.ok ? 'written' : 'target' : 'cell';
    box(byteX(address), 0.05, 0.22, spacing - 0.035, 0.42, 1.96, color);
    if (target) box(byteX(address), 0.28, 0.80, 0.64, 0.045, 0.13, offset >= 0 ? 'wall' : 'stack');
  }
  box(wallX, 0.78, 0.16, 0.12, 1.87, 2.26, 'wall');
  for (const z of [-0.64, -0.16, 0.32, 0.80]) {
    box(wallX, 1.73, z, 0.14, 0.06, 0.23, 'stripe');
  }
  return { boxes, floorY };
}

// Orthographic projection in CSS pixels. Both renderers share the camera and
// the lit faces, so the memory boundary and the stack still line up in 2D.
function camera(width, height, yaw, pitch) {
  const scale = Math.min(width / 8.65, height / 4.75);
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  return ([x, y, z]) => {
    const forward = x * sy + z * cy;
    return [width * 0.5 + scale * (x * cy - z * sy),
      height * 0.5 - scale * ((y - 0.65) * cp - forward * sp),
      -(forward * cp + (y - 0.65) * sp) / 12];
  };
}

const sides = [
  [[0, 1, 3, 2], 0.75], [[4, 6, 7, 5], 0.90],
  [[0, 4, 5, 1], 0.67], [[2, 3, 7, 6], 1.0],
  [[0, 2, 6, 4], 0.82], [[1, 5, 7, 3], 0.73],
];
function projectBoxes(boxes, project) {
  const faces = [];
  for (const { x, y, z, w, h, d, color } of boxes) {
    const corners = Array.from({ length: 8 }, (_, i) => project([
      x + (i & 1 ? 0.5 : -0.5) * w, y + (i & 2 ? 0.5 : -0.5) * h, z + (i & 4 ? 0.5 : -0.5) * d,
    ]));
    for (const [indices, light] of sides) {
      const points = indices.map(i => corners[i]);
      const [a, b, c] = points;
      if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) <= 0) continue;
      faces.push({ points, color: color.map(v => v * light), depth: points.reduce((s, p) => s + p[2], 0) / 4 });
    }
  }
  return faces;
}

function webglRenderer(gl) {
  const program = gl.createProgram();
  const shaders = [
    [gl.VERTEX_SHADER, 'attribute vec3 pos, tint; varying vec3 color; void main(){color=tint;gl_Position=vec4(pos,1.0);}'],
    [gl.FRAGMENT_SHADER, 'precision mediump float; varying vec3 color; void main(){gl_FragColor=vec4(color,1.0);}'],
  ];
  for (const [type, code] of shaders) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  const buffer = gl.createBuffer();
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  for (const [name, offset] of [['pos', 0], ['tint', 12]]) {
    const loc = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 24, offset);
  }
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0, 0, 0, 0);
  return {
    draw(faces, width, height) {
      const vertices = [];
      for (const face of faces) {
        for (const i of [0, 1, 2, 0, 2, 3]) {
          const [x, y, z] = face.points[i];
          vertices.push(2 * x / width - 1, 1 - 2 * y / height, z, ...face.color);
        }
      }
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.DYNAMIC_DRAW);
      gl.drawArrays(gl.TRIANGLES, 0, vertices.length / 6);
    },
    destroy() { gl.deleteBuffer(buffer); gl.deleteProgram(program); },
  };
}

function drawFallback(ctx, faces) {
  for (const { points, color } of faces.sort((a, b) => b.depth - a.depth)) {
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.closePath();
    ctx.fillStyle = 'rgb(' + color.map(v => Math.round(v * 255)).join(',') + ')';
    ctx.fill();
  }
}

function callout(ctx, text, x, y, point, right) {
  ctx.font = '600 12px Menlo, Consolas, monospace';
  const w = ctx.measureText(text).width + 18;
  const left = right ? x - w : x;
  const fromX = Math.min(left + w - 8, Math.max(left + 8, point[0]));
  ctx.beginPath();
  ctx.moveTo(fromX, y + 11);
  ctx.lineTo(point[0], point[1]);
  ctx.strokeStyle = '#827e6e';
  ctx.stroke();
  ctx.fillStyle = '#5a594e';
  ctx.beginPath();
  ctx.arc(point[0], point[1], 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(left, y, w, 23, 11.5);
  ctx.fillStyle = '#fffcf4';
  ctx.fill();
  ctx.strokeStyle = '#cec8b8';
  ctx.stroke();
  ctx.fillStyle = '#35392f';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(text, left + 9, y + 12);
}

const stepNames = ['Open the block', 'Push the address', 'Push the value', 'Check the write'];
function describe(frame, example, step) {
  const checking = example.type === 'f32';
  if (step === 0) return checking
    ? 'Before running anything, the checker records the type of an older value. The gold floor keeps it below this group of instructions.'
    : 'The checker accepted the types. The runner opens a group of instructions above an older value, 7. The gold floor marks that boundary.';
  if (step === 1) return checking
    ? 'The checker sees an instruction that supplies a whole-number address. It puts that type on its model of the stack.'
    : 'The runner puts ' + example.start + ' on the stack. The four marks show the byte positions the write would need.';
  if (step === 2) return checking
    ? 'The checker sees an instruction that supplies a decimal number (f32). Can the next instruction use that kind of value?'
    : 'The runner puts 42 above the address. The next instruction needs four bytes. Count from the address to the red wall.';
  if (frame.beforeRejection) return 'Rejected before running. The write needs a whole number (i32) on top. The checker found a decimal number (f32). No instruction ran.';
  if (!frame.access.ok) return 'Trapped. Bytes 65534 and 65535 fit, but 65536 and 65537 fall beyond the wall. The runner stops with zero bytes written.';
  return 'Stored. Bytes 65532 through 65535 all fit. The runner takes both inputs off the stack and writes four bytes: 42, 0, 0, 0.';
}

export function mountWasmVerifier3dStage(container, initialState = {}) {
  const section = document.createElement('section');
  section.className = 'wasm-stage';
  section.setAttribute('aria-label', 'Interactive WebAssembly memory boundary');
  section.innerHTML = `
    <header><h2>Will all four bytes fit?</h2>
      <p>A plug-in wants to save a number. Step through its write to see what stops it.</p></header>
    <div class="wasm-scene" tabindex="0" role="group" aria-label="3D stack and memory. Drag or use arrow keys to orbit.">
      <canvas class="wasm-geometry" aria-hidden="true"></canvas><canvas class="wasm-labels" aria-hidden="true"></canvas>
    </div>
    <div class="wasm-bytes" role="group" aria-label="Byte addresses and their contents"></div>
    <div class="wasm-readout" aria-live="polite" aria-atomic="true">
      <p><strong class="wasm-step-title"></strong> <span class="wasm-note"></span></p>
      <p class="wasm-stack"></p>
    </div>
    <div class="wasm-stage-controls">
      <label>Write to inspect <select></select></label>
      <div class="wasm-step-controls"><button type="button" data-move="-1">Previous step</button>
      <button type="button" data-move="1">Next step</button></div>
      <button type="button" class="wasm-reset">Reset view</button>
    </div>
    <p class="wasm-legend">The tower holds inputs (the operand stack). The gold shelf marks the stack height when this group began (the control frame’s floor). The grey block beneath the shelf holds 7, a value saved before the block began. Each green tile is one byte. Drag the drawing or use the arrow keys to turn it.</p>`;
  container.append(section);
  const get = s => section.querySelector(s);
  const sceneBox = get('.wasm-scene');
  const canvas = get('.wasm-geometry');
  const labels = get('.wasm-labels');
  const ctx = labels.getContext('2d');
  const gl = canvas.getContext('webgl', { antialias: true, alpha: true });
  let renderer = gl && webglRenderer(gl);
  const select = get('select');
  for (const [key, example] of Object.entries(cases)) select.add(new Option(example.title, key));
  const cells = Array.from({ length: 6 }, (_, i) => {
    const address = PAGE_SIZE - 4 + i;
    const cell = document.createElement('span');
    const label = document.createElement('small');
    const value = document.createElement('b');
    label.textContent = address;
    cell.append(label, value);
    cell.classList.toggle('wasm-outside', address >= PAGE_SIZE);
    get('.wasm-bytes').append(cell);
    return value;
  });
  let mode = Object.hasOwn(cases, initialState.mode) ? initialState.mode : 'trap';
  let step = Number.isInteger(initialState.step) ? Math.max(0, Math.min(3, initialState.step)) : 2;
  let trace = traceFor(cases[mode]);
  let yaw = -0.31, pitch = 0.48;
  let pending = 0;
  let drag = null;
  const queueDraw = () => { if (!pending) pending = requestAnimationFrame(draw); };

  function draw() {
    pending = 0;
    const width = sceneBox.clientWidth, height = sceneBox.clientHeight;
    if (!width || !height || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    for (const layer of [canvas, labels]) {
      if (layer.width !== Math.round(width * dpr)) layer.width = Math.round(width * dpr);
      if (layer.height !== Math.round(height * dpr)) layer.height = Math.round(height * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const frame = trace[step];
    const { boxes, floorY } = scene(frame, cases[mode], step);
    const project = camera(width, height, yaw, pitch);
    const faces = projectBoxes(boxes, project);
    if (renderer) renderer.draw(faces, width, height);
    else drawFallback(ctx, faces);
    callout(ctx, 'Stack tower', 10, 10, project([towerX, frame.stack.length * 0.59 - 0.15, 0]), false);
    callout(ctx, '65536 · wall', width - 10, 10, project([wallX, 1.72, 0]), true);
    callout(ctx, 'Frame floor', 10, height - 33, project([towerX, floorY, 0.84]), false);
    callout(ctx, '65535 · last byte', width - 10, height - 33, project([byteX(PAGE_SIZE - 1), 0.26, 0.85]), true);
  }

  function refresh() {
    const frame = trace[step];
    const values = frame.stack.map(item => item.value ?? (item.type === 'i32' ? 'whole number' : 'decimal number'));
    cells.forEach((value, i) => {
      const address = PAGE_SIZE - 4 + i;
      value.textContent = i < 4 ? String(frame.bytes?.[i + 4] ?? 0) : 'outside';
      value.parentElement.classList.toggle('wasm-in-range',
        step >= 1 && mode !== 'mismatch' && address >= cases[mode].start && address < cases[mode].start + 4);
    });
    select.value = mode;
    get('.wasm-step-title').textContent = (step + 1) + '/4 · ' + stepNames[step] + '.';
    get('.wasm-note').textContent = describe(frame, cases[mode], step);
    get('.wasm-stack').textContent = (mode === 'mismatch' ? 'Types, bottom to top' : 'Stack, bottom to top') + ' · ' + values.join(' → ');
    get('[data-move="-1"]').disabled = step === 0;
    get('[data-move="1"]').disabled = step === 3;
    sceneBox.dataset.renderer = renderer ? 'webgl' : 'canvas2d';
    queueDraw();
  }
  select.addEventListener('change', () => {
    mode = select.value;
    trace = traceFor(cases[mode]);
    step = 2;
    refresh();
  });
  for (const button of section.querySelectorAll('[data-move]')) button.addEventListener('click', () => {
    step += Number(button.dataset.move);
    refresh();
  });
  function rotate(x, y) {
    yaw += x;
    pitch = Math.max(0.16, Math.min(1.08, pitch + y));
    queueDraw();
  }
  sceneBox.addEventListener('pointerdown', event => {
    if (event.button !== 0 || !event.isPrimary) return;
    drag = [event.clientX, event.clientY];
    sceneBox.setPointerCapture(event.pointerId);
  });
  sceneBox.addEventListener('pointermove', event => {
    if (!drag || !event.isPrimary) return;
    rotate((event.clientX - drag[0]) * 0.008, (event.clientY - drag[1]) * 0.006);
    drag = [event.clientX, event.clientY];
  });
  sceneBox.addEventListener('lostpointercapture', () => { drag = null; });
  sceneBox.addEventListener('keydown', event => {
    const delta = { ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, 0.08], ArrowDown: [0, -0.08] }[event.key];
    if (!delta) return;
    event.preventDefault();
    rotate(...delta);
  });
  get('.wasm-reset').addEventListener('click', () => { yaw = -0.31; pitch = 0.48; queueDraw(); });
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    renderer = null;
    refresh();
  });
  canvas.addEventListener('webglcontextrestored', () => { renderer = webglRenderer(gl); refresh(); });
  const observer = new ResizeObserver(queueDraw);
  observer.observe(sceneBox);
  refresh();
  return { destroy() {
    observer.disconnect();
    cancelAnimationFrame(pending);
    renderer?.destroy();
    section.remove();
  } };
}
