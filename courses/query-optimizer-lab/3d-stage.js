import { hookPlans, priceHookPlans } from './optimizer-engine.js';

const format = (value) => Math.round(value).toLocaleString('en-US');
const ink = [0.17, 0.21, 0.22];
const blue = [0.22, 0.42, 0.66];
const ochre = [0.87, 0.58, 0.19];
const rust = [0.73, 0.34, 0.24];
const teal = [0.21, 0.53, 0.48];
const paper = [0.93, 0.90, 0.84];
const tint = (color, factor) => color.map((v) => Math.min(1, v * factor));
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

// A strip with independently sampled end heights. The same faces go to both renderers.
function strip(faces, x0, x1, z0, z1, bottom, h0, h1, color) {
  const a = [x0, h0, z0], b = [x1, h1, z0], c = [x1, h1, z1], d = [x0, h0, z1];
  const floor = (p) => [p[0], bottom, p[2]];
  for (const [u, v, shade] of [[a, b, 0.79], [b, c, 0.75], [c, d, 0.88], [d, a, 0.70]]) {
    faces.push({ points: [floor(u), floor(v), v, u], color: tint(color, shade) });
  }
  faces.push({ points: [a, b, c, d], color });
}

function scenes(result) {
  const rows = [];
  const surface = [];
  const maxRows = Math.max(20000, result.actual);
  strip(rows, -1.1, 1.1, -0.68, 0.68, -0.13, 0, 0, paper);
  for (const [x, count, color] of [[-0.82, result.est, blue], [0.18, result.actual, ochre]]) {
    const height = 2.06 * count / maxRows;
    strip(rows, x, x + 0.64, -0.36, 0.36, 0, height, height, color);
  }
  // Dark cross-sections mark the real count. Each ribbon samples a complete plan's cost.
  const limit = Math.ceil(maxRows * 1.15);
  const maxCost = priceHookPlans(limit).indexLoop;
  const xOf = (matches) => -2.0 + 4.0 * matches / limit;
  const yOf = (cost) => 2.2 * cost / maxCost;
  strip(surface, -2.12, 2.12, -1.0, 1.0, -0.12, 0, 0, paper);
  for (const [key, z, color] of [['indexLoop', -0.89, rust], ['seqHash', 0.10, teal]]) {
    for (let i = 0; i < 16; i++) {
      const lo = Math.round(i * limit / 16), hi = Math.round((i + 1) * limit / 16);
      const y0 = yOf(priceHookPlans(lo)[key]), y1 = yOf(priceHookPlans(hi)[key]);
      strip(surface, xOf(lo), xOf(hi), z, z + 0.79, 0, y0, y1, tint(color, i % 2 ? 1 : 1.07));
    }
    const marker = xOf(result.actual);
    const height = yOf(priceHookPlans(result.actual)[key]) + 0.018;
    strip(surface, marker - 0.035, marker + 0.035, z - 0.015, z + 0.805, 0, height, height, ink);
  }
  return [rows, surface];
}

function gpu(canvas) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true, depth: true });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, 'attribute vec3 pos, color; varying vec3 shade; void main(){ gl_Position=vec4(pos,1.); shade=color; }'],
    [gl.FRAGMENT_SHADER, 'precision mediump float; varying vec3 shade; void main(){ gl_FragColor=vec4(shade,1.); }'],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return null;
  }
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  for (const [name, offset] of [['pos', 0], ['color', 12]]) {
    const loc = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 24, offset);
  }
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  return {
    draw(faces, width, height) {
      const vertices = new Float32Array(faces.length * 36);
      let cursor = 0;
      for (const { points, color } of faces) {
        for (const i of [0, 1, 2, 0, 2, 3]) {
          const [x, y, depth] = points[i];
          vertices[cursor++] = 2 * x / width - 1;
          vertices[cursor++] = 1 - 2 * y / height;
          vertices[cursor++] = -depth / 10;
          vertices.set(color, cursor);
          cursor += 3;
        }
      }
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.DYNAMIC_DRAW);
      gl.drawArrays(gl.TRIANGLES, 0, vertices.length / 6);
    },
    destroy() {
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}

function paint2d(ctx, faces, width, height) {
  ctx.clearRect(0, 0, width, height);
  const meanDepth = ({ points }) => points.reduce((sum, p) => sum + p[2], 0) / points.length;
  faces.sort((a, b) => meanDepth(a) - meanDepth(b));
  for (const { points, color } of faces) {
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.closePath();
    ctx.fillStyle = 'rgb(' + color.map((v) => Math.round(255 * v)).join(',') + ')';
    ctx.fill();
  }
}

const presets = [
  ['Austin orders · 2% Austin, 10% Texas', 0.02, 0.10],
  ['Fewer Austin orders · 0.5% Austin, 10% Texas', 0.005, 0.10],
  ['More Texas orders · 2% Austin, 50% Texas', 0.02, 0.50],
];

export function mountQueryOptimizer3dStage(container, initialState = {}) {
  const settings = { mode: 'independent', citySel: 0.02, stateSel: 0.10, ...initialState };
  const section = element('section', 'qopt-stage');
  section.setAttribute('aria-label', 'Join-plan cost surface');
  const title = element('h3', '', 'What does a wrong row count cost?');
  const intro = element('p', '', 'Find orders from Austin, Texas, and match each order to its customer. Switch how the database counts Austin orders and watch which plan it picks.');
  const plate = element('div', 'qopt-plate');
  const charts = ['Matching orders', 'Work as more orders match'].map((heading) => {
    const chart = element('div', 'qopt-chart');
    const plot = element('div', 'qopt-space');
    const labels = element('div', 'qopt-pills');
    chart.append(element('h4', '', heading), plot, labels);
    plate.append(chart);
    return { plot, labels };
  });
  let canvas = element('canvas', 'qopt-canvas');
  canvas.setAttribute('aria-hidden', 'true');
  plate.prepend(canvas);
  let renderer = gpu(canvas);
  let ctx;
  function useCanvas() {
    const replacement = canvas.cloneNode(false);
    canvas.replaceWith(replacement);
    canvas = replacement;
    ctx = canvas.getContext('2d');
    renderer = null;
    section.dataset.renderer = 'canvas2d';
  }
  section.dataset.renderer = 'webgl';
  if (!renderer) useCanvas();
  const contextLost = () => { useCanvas(); schedule(); };
  if (renderer) canvas.addEventListener('webglcontextlost', contextLost, { once: true });
  const method = element('p', 'qopt-method', 'Independence Stats multiplies the shares of orders from Austin and from Texas. Correlated Stats counts Austin orders once because every Austin order in this table already comes from Texas.');
  const status = element('p', 'qopt-result');
  status.setAttribute('aria-live', 'polite');
  const controls = element('div', 'qopt-controls');
  const modes = element('div', 'toggle');
  modes.setAttribute('role', 'group');
  modes.setAttribute('aria-label', 'Statistics');
  const buttons = ['independent', 'correlated'].map((mode) => {
    const button = element('button');
    button.type = 'button';
    button.dataset.toggle = 'Statistics';
    button.addEventListener('click', () => update({ mode }));
    modes.append(button);
    return button;
  });
  const chooser = element('select');
  for (const [index, [name]] of presets.entries()) chooser.add(new Option(name, String(index)));
  chooser.add(new Option('Custom city share', 'custom', false, false));
  chooser.lastElementChild.disabled = true;
  chooser.addEventListener('change', () => {
    const [, citySel, stateSel] = presets[Number(chooser.value)];
    update({ citySel, stateSel });
  });
  const selectorLabel = element('label', '', 'Order mix');
  selectorLabel.append(chooser);
  const slider = element('input');
  Object.assign(slider, { type: 'range', min: '0.005', max: '0.1', step: '0.005' });
  slider.dataset.slider = 'city = Austin selectivity';
  slider.addEventListener('input', () => update({ citySel: Number(slider.value) }));
  const share = element('span');
  const sliderLabel = element('label');
  sliderLabel.append(share, slider);
  const reset = element('button', 'qopt-reset', 'Reset view');
  reset.type = 'button';
  reset.addEventListener('click', () => { yaw = -0.36; pitch = 0.38; schedule(); });
  const hint = element('span', 'qopt-hint', 'Drag the plot or use its arrow keys to turn it.');
  const camera = element('div', 'qopt-camera');
  camera.append(hint, reset);
  controls.append(modes, selectorLabel, sliderLabel);
  const caption = element('p', 'qopt-caption', 'Taller columns mean more orders. Each ribbon rises with the work of its plan as matches increase from left to right. The dark band marks the real count. One cost unit is the work of reading one block of nearby rows.');
  section.append(title, intro, plate, caption, status, method, controls, camera);
  container.append(section);

  let yaw = -0.36, pitch = 0.38, frame = 0;
  let geometry;
  function draw() {
    frame = 0;
    const box = plate.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const w = Math.round(box.width * ratio), h = Math.round(box.height * ratio);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const faces = [];
    const sinY = Math.sin(yaw), cosY = Math.cos(yaw), sinP = Math.sin(pitch), cosP = Math.cos(pitch);
    for (const [index, chart] of charts.entries()) {
      const rect = chart.plot.getBoundingClientRect();
      const projected = geometry[index].map(({ points, color }) => ({
        color, points: points.map(([x, y, z]) => {
          const d = -x * sinY + z * cosY;
          return [x * cosY + z * sinY, d * sinP - y * cosP, d * cosP + y * sinP];
        }),
      }));
      const points = projected.flatMap((face) => face.points);
      const xs = points.map(([x]) => x), ys = points.map(([, y]) => y);
      const left = Math.min(...xs), right = Math.max(...xs);
      const top = Math.min(-1.6, ...ys), bottom = Math.max(...ys);
      const scale = Math.min((rect.width - 16) / (right - left), (rect.height - 16) / (bottom - top));
      for (const face of projected) {
        for (const p of face.points) {
          p[0] = rect.left - box.left + rect.width / 2 + (p[0] - (left + right) / 2) * scale;
          p[1] = rect.top - box.top + rect.height / 2 + (p[1] - (top + bottom) / 2) * scale;
        }
      }
      faces.push(...projected);
    }
    if (renderer) return renderer.draw(faces, box.width, box.height);
    if (ctx) {
      ctx.setTransform(w / box.width, 0, 0, h / box.height, 0, 0);
      paint2d(ctx, faces, box.width, box.height);
    }
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(draw); }
  plate.tabIndex = 0;
  plate.setAttribute('role', 'group');
  plate.setAttribute('aria-label', 'Rotate the chart with the arrow keys');
  let drag;
  plate.addEventListener('pointerdown', (e) => {
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId };
    plate.setPointerCapture(e.pointerId);
  });
  plate.addEventListener('pointermove', (e) => {
    if (e.pointerId !== drag?.id) return;
    yaw = clamp(yaw + (e.clientX - drag.x) * 0.009, -1.3, 1.3);
    pitch = clamp(pitch + (e.clientY - drag.y) * 0.008, 0.12, 1.1);
    drag.x = e.clientX;
    drag.y = e.clientY;
    schedule();
  });
  plate.addEventListener('lostpointercapture', () => { drag = null; });
  plate.addEventListener('keydown', (e) => {
    const delta = { ArrowRight: [0.12, 0], ArrowLeft: [-0.12, 0], ArrowUp: [0, 0.10], ArrowDown: [0, -0.10] }[e.key];
    if (!delta) return;
    e.preventDefault();
    yaw = clamp(yaw + delta[0], -1.3, 1.3);
    pitch = clamp(pitch + delta[1], 0.12, 1.1);
    schedule();
  });
  function update(changes, notify = true) {
    Object.assign(settings, changes);
    const result = hookPlans(settings);
    geometry = scenes(result);
    const prices = priceHookPlans(result.actual);
    const independent = hookPlans({ ...settings, mode: 'independent' });
    buttons[0].textContent = 'Independence Stats (' + format(independent.error) + '× Underestimate)';
    buttons[1].textContent = 'Correlated Stats (Exact)';
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String((i === 0) === (settings.mode === 'independent'))));
    slider.value = String(settings.citySel);
    share.textContent = 'City = Austin selectivity (share of orders) · ' + Number((settings.citySel * 100).toFixed(1)) + '%';
    const preset = presets.findIndex(([, c, s]) => c === settings.citySel && s === settings.stateSel);
    chooser.value = preset < 0 ? 'custom' : String(preset);
    charts[0].labels.replaceChildren(element('span', 'qopt-est', 'Estimate ' + format(result.est)), element('span', 'qopt-actual', 'Actual ' + format(result.actual)));
    charts[1].labels.replaceChildren(element('span', 'qopt-loop', 'Index + loop ' + format(prices.indexLoop)), element('span', 'qopt-hash', 'Scan + hash ' + format(prices.seqHash)));
    status.replaceChildren(element('strong', '', result.scan + ' + ' + result.join + '. '), document.createTextNode(
      'Finding each customer separately costs ' + format(prices.loop) + ' units for the lookups alone. Reading orders in order and matching customers in a lookup table costs ' + format(prices.seqHash) + ' units in total.'));
    schedule();
    if (notify) settings.onChange?.({ mode: settings.mode, stateSel: settings.stateSel, citySel: settings.citySel });
  }
  const observer = new ResizeObserver(schedule);
  observer.observe(plate);
  update({}, false);
  return {
    update,
    destroy() {
      observer.disconnect();
      cancelAnimationFrame(frame);
      canvas.removeEventListener('webglcontextlost', contextLost);
      renderer?.destroy();
      section.remove();
    },
  };
}
