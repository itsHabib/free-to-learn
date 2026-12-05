// A single attention head reads the same saved sequence through either page table.
const PAGE_SIZE = 4;
const WIDTH = 16;
const placements = { ordered: [0, 1, 2, 3], scattered: [2, 0, 3, 1] };
const query = Array.from({length: WIDTH}, (_, i) => ((3 * i + 1) % 11 - 5) / 4);

function saveList(token, isValue, packed) {
  // All full values and both scales are exactly representable in binary16.
  const scale = isValue ? 0.25 : 0.125;
  const values = Array.from({length: WIDTH}, (_, i) => {
    const n = token + 1;
    const sample = isValue ? (19*n + 7*i + n*i) % 61 : (13*n + 17*i + n*i) % 59;
    return (sample - 30) * scale / 4;
  });
  if (!packed) return {values};
  const bytes = new Uint8Array(WIDTH / 2);
  values.forEach((value, i) => {
    const signed = Math.max(-8, Math.min(7, Math.round(value / scale)));
    bytes[i >> 1] |= (signed & 15) << (4 * (i % 2));
  });
  return {scale, bytes};
}

function signedNibble(bits) {
  return bits >= 8 ? bits - 16 : bits;
}

function readList(list) {
  if (list.values) return list.values;
  return Array.from({length: WIDTH}, (_, i) => {
    const bits = (list.bytes[i >> 1] >> ((i % 2) * 4)) & 15;
    return signedNibble(bits) * list.scale;
  });
}

export function attentionRead(length, layout, format, token) {
  const table = placements[layout];
  const pages = Array.from({length: 4}, () => []);
  const packed = format === 'int4';
  for (let i = 0; i < length; i++) {
    pages[table[Math.floor(i / PAGE_SIZE)]].push({
      key: saveList(i, false, packed), value: saveList(i, true, packed)
    });
  }
  const lookup = i => pages[table[Math.floor(i / PAGE_SIZE)]][i % PAGE_SIZE];
  const scores = [], values = [];
  for (let i = 0; i < length; i++) {
    const row = lookup(i);
    const key = readList(row.key);
    scores.push(query.reduce((sum, q, j) => sum + q * key[j], 0) / Math.sqrt(WIDTH));
    values.push(readList(row.value));
  }
  const largest = Math.max(...scores);
  const weights = scores.map(score => Math.exp(score - largest));
  const sum = weights.reduce((a, b) => a + b);
  const first = values.reduce((total, v, i) => total + weights[i] / sum * v[0], 0);
  const i = token - 1;
  const page = Math.floor(i / PAGE_SIZE);
  return {length, table, token, page, slot: table[page], offset: i % PAGE_SIZE, first,
    selectedKey: lookup(i).key, bytes: length * (packed ? WIDTH + 4 : WIDTH * 4)};
}

const colors = {
  logical: [0.40, 0.45, 0.54], physical: [0.23, 0.50, 0.43], amber: [0.99, 0.68, 0.24],
  empty: [0.76, 0.79, 0.73], frame: [0.53, 0.61, 0.56], trace: [0.43, 0.59, 0.52],
  wire: [0.75, 0.48, 0.15], grid: [0.83, 0.86, 0.79], pulse: [1, 0.88, 0.52]
};
const PAGE_X = i => (i - 1.5) * 2.62;
const BACK = -2.06, FRONT = 2.06;

function face(points, rgb, light = 1) {
  return {points, color: rgb.map(v => Math.min(1, v * light))};
}

function block(list, x, y, z, width, height, depth, color) {
  const lo = x - width / 2, hi = x + width / 2;
  const far = z - depth / 2, near = z + depth / 2, top = y + height;
  const a = [lo, top, far], b = [hi, top, far], c = [hi, top, near], d = [lo, top, near];
  list.push(face([a,b,c,d], color, 1.08),
    face([d,c,[hi,y,near],[lo,y,near]], color, .79),
    face([a,d,[lo,y,near],[lo,y,far]], color, .63));
}

function ribbonPoint(from, to, t) {
  const smooth = t*t*(3-2*t);
  return [PAGE_X(from) + (PAGE_X(to) - PAGE_X(from)) * smooth, 0.02, BACK + (FRONT - BACK) * t];
}

function ribbon(list, from, to, active) {
  const width = active ? .08 : .045;
  const color = active ? colors.wire : colors.trace;
  let a = ribbonPoint(from, to, 0);
  for (let j = 1; j <= 20; j++) {
    const b = ribbonPoint(from, to, j / 20);
    const y = active ? .04 : 0;
    list.push(face([[a[0]-width,y,a[2]],[a[0]+width,y,a[2]],
      [b[0]+width,y,b[2]],[b[0]-width,y,b[2]]], color));
    a = b;
  }
}

function pageBlock(list, x, z, occupied, offset, color) {
  block(list, x, .09, z, 2.32, .22, 1.42, occupied ? colors.frame : colors.empty);
  // The eye is left of the page. Paint the rightmost token first.
  for (let i = PAGE_SIZE - 1; i >= 0; i--) {
    const fill = i === offset ? colors.amber : i < occupied ? color : colors.empty;
    const center = x + (i - 1.5) * .54;
    block(list, center, .32, z, .46, i < occupied ? .22 : .06, 1.06, fill);
    if (i >= occupied) continue;
    // A pair of ridges marks the key list and value list in each token record.
    for (const shift of [-.21, .21]) block(list, center, .54, z + shift, .32, .065, .27, fill);
  }
}

function geometry(state) {
  const faces = [];
  for (let i = -5; i <= 5; i++) {
    faces.push(face([[i-.009,-.04,-2.9],[i+.009,-.04,-2.9],
      [i+.009,-.04,2.9],[i-.009,-.04,2.9]], colors.grid));
  }
  for (let z = -3; z <= 3; z++) {
    faces.push(face([[-5.1,-.04,z-.013],[5.1,-.04,z-.013],
      [5.1,-.04,z+.013],[-5.1,-.04,z+.013]], colors.grid));
  }
  const used = Math.ceil(state.length / PAGE_SIZE);
  for (let page = 0; page < used; page++) {
    if (page !== state.page) ribbon(faces, page, state.table[page], false);
  }
  ribbon(faces, state.page, state.slot, true);

  // The fixed camera sees the rear row first, then the front row. Within
  // each row the slots are disjoint along x, with the left slot nearer.
  for (const z of [BACK, FRONT]) {
    for (let slot = 3; slot >= 0; slot--) {
      const logical = z === BACK;
      const page = logical ? slot : state.table.indexOf(slot);
      const count = Math.max(0, Math.min(PAGE_SIZE, state.length - page * PAGE_SIZE));
      const offset = page === state.page ? state.offset : -1;
      pageBlock(faces, PAGE_X(slot), z, count, offset, logical ? colors.logical : colors.physical);
    }
  }
  return faces;
}

// One orthographic camera serves both renderers. Positive depth is toward the eye.
const yaw = 0.22, pitch = 0.72;
function view([x, y, z]) {
  const d = z * Math.cos(yaw) - x * Math.sin(yaw);
  return [x * Math.cos(yaw) + z * Math.sin(yaw),
    y * Math.cos(pitch) - d * Math.sin(pitch), d * Math.cos(pitch) + y * Math.sin(pitch)];
}

function projectFaces(faces) {
  return faces.map(({points, color}) => ({
    points: points.map(view), color, aboveTrace: points[0][1] >= .09
  }));
}

function dimensions(canvas) {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(1, Math.round(canvas.clientWidth * ratio));
  const h = Math.max(1, Math.round(canvas.clientHeight * ratio));
  if (canvas.width !== w || canvas.height !== h) {canvas.width = w; canvas.height = h;}
  return {w, h, scale: Math.min(w / 11.8, h / 6.5)};
}

function canvasOrder(scene, marker) {
  if (!marker.length) return scene;
  // The moving mark lies on the wire, below every page base.
  const pages = scene.findIndex(face => face.aboveTrace);
  return [...scene.slice(0, pages), ...marker, ...scene.slice(pages)];
}

function canvasRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('This browser could not open a drawing surface.');
  return (scene, marker) => {
    const {w, h, scale} = dimensions(canvas);
    ctx.clearRect(0, 0, w, h);
    for (const {points, color} of canvasOrder(scene, marker)) {
      ctx.fillStyle = 'rgb(' + color.map(c => Math.round(255 * c)).join(' ') + ')';
      ctx.beginPath();
      points.forEach(([x,y], i) => {
        const px = w / 2 + x * scale, py = h / 2 - (y - .15) * scale;
        if (i === 0) ctx.moveTo(px,py); else ctx.lineTo(px,py);
      });
      ctx.closePath(); ctx.fill();
    }
  };
}

function vertexData(faces) {
  const vertices = [];
  for (const {points, color} of faces) {
    for (const i of [0,1,2,0,2,3]) vertices.push(...points[i], ...color);
  }
  return new Float32Array(vertices);
}

function glRenderer(canvas) {
  const gl = canvas.getContext('webgl', {alpha:true, antialias:true, depth:true});
  if (!gl) return null;
  const program = gl.createProgram();
  function attach(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source); gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader); gl.deleteShader(shader);
  }
  attach(gl.VERTEX_SHADER, 'attribute vec3 p,c; uniform vec2 zoom; varying lowp vec3 fill; void main(){gl_Position=vec4(vec2(p.x,p.y-0.15)*zoom,-p.z/12.,1.);fill=c;}');
  attach(gl.FRAGMENT_SHADER, 'precision mediump float; varying lowp vec3 fill; void main(){gl_FragColor=vec4(fill,1.);}');
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const pos = gl.getAttribLocation(program, 'p'), col = gl.getAttribLocation(program, 'c');
  const zoom = gl.getUniformLocation(program,'zoom');
  const stable = gl.createBuffer(), moving = gl.createBuffer();
  gl.enableVertexAttribArray(pos); gl.enableVertexAttribArray(col);
  gl.enable(gl.DEPTH_TEST);
  let previous;
  function draw(buffer, faces, upload, usage) {
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    if (upload) gl.bufferData(gl.ARRAY_BUFFER, vertexData(faces), usage);
    gl.vertexAttribPointer(pos,3,gl.FLOAT,false,24,0); gl.vertexAttribPointer(col,3,gl.FLOAT,false,24,12);
    gl.drawArrays(gl.TRIANGLES, 0, faces.length * 6);
  }
  return (scene, marker) => {
    const {w,h,scale} = dimensions(canvas);
    gl.viewport(0,0,w,h); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform2f(zoom,2*scale/w,2*scale/h);
    draw(stable,scene,scene !== previous,gl.STATIC_DRAW);
    if (marker.length) draw(moving,marker,true,gl.STREAM_DRAW);
    previous = scene;
  };
}

function mount() {
  const get = id => document.getElementById(id);
  const length = get('tokens'), inspect = get('inspect'), format = get('format'), layout = get('layout');
  let canvas = get('memory-scene'), render;
  function useFallback() {
    const fresh = canvas.cloneNode(false);
    canvas.replaceWith(fresh); canvas = fresh;
    render = canvasRenderer(canvas); canvas.dataset.renderer = 'canvas2d';
  }
  try { render = glRenderer(canvas); } catch { /* Shader setup failure also gets the portable renderer. */ }
  if (!render) useFallback();
  else canvas.dataset.renderer = 'webgl';
  let state, scene, frame;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  function paint(animate = false) {
    cancelAnimationFrame(frame);
    const start = performance.now();
    function tick(now) {
      const t = Math.min(1, (now - start) / 720);
      const marker = [];
      if (animate && !reduce.matches && !document.hidden && t < 1) {
        const a = ribbonPoint(state.page, state.slot, Math.max(0, t - .025));
        const b = ribbonPoint(state.page, state.slot, Math.min(1, t + .025));
        const height = .06, radius = .10;
        marker.push(face([[a[0]-radius,height,a[2]],[a[0]+radius,height,a[2]],
          [b[0]+radius,height,b[2]],[b[0]-radius,height,b[2]]], colors.pulse));
        frame = requestAnimationFrame(tick);
      }
      render(scene, projectFaces(marker));
    }
    tick(start);
  }
  function refresh(animate) {
    inspect.max = length.value;
    state = attentionRead(Number(length.value), layout.value, format.value, Number(inspect.value));
    scene = projectFaces(geometry(state));
    get('length-label').value = length.value; get('token-label').value = inspect.value;
    get('active-count').textContent = length.value + (state.length === 1 ? ' token' : ' tokens');
    get('path').textContent = 'Token ' + state.token + ' → page ' + state.page + ' → slot ' + state.slot + ' → offset ' + state.offset;
    get('traffic').textContent = state.bytes + ' bytes';
    get('time').textContent = Number((state.bytes / 10).toFixed(1)) + ' ns';
    get('arithmetic').textContent = format.value === 'int4'
      ? state.length + ' × (16 packed bytes + 4 scale bytes).'
      : state.length + ' × 32 numbers × 2 bytes.';
    get('result').textContent = state.first.toFixed(4);
    const selected = state.selectedKey;
    if (selected.bytes) {
      const bits = selected.bytes[0].toString(2).padStart(8, '0');
      const halves = [bits.slice(4), bits.slice(0, 4)];
      const decoded = halves.map(half => {
        const raw = parseInt(half, 2);
        const signed = signedNibble(raw);
        const rule = raw >= 8 ? 'subtract 16 to get ' + signed : 'keep ' + signed;
        return half + ' reads as ' + raw + ', so ' + rule + '. Multiply ' + signed + ' by ' + selected.scale + ' to get ' + signed * selected.scale + '.';
      });
      get('unpack').textContent = bits.slice(0, 4) + ' ' + bits.slice(4) + ' · Read the right half first. ' + decoded.join(' ');
    } else {
      get('unpack').textContent = 'The full key starts with ' + selected.values[0] + ' and ' + selected.values[1] +
        '. These two numbers occupy four bytes. Switch to the packed format to inspect their shared byte.';
    }
    paint(animate);
  }
  for (const control of [length, inspect, layout, format]) control.addEventListener('input', () => refresh(true));
  if (canvas.dataset.renderer === 'webgl') canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault(); useFallback(); paint();
  }, {once:true});
  new ResizeObserver(() => paint()).observe(canvas.parentElement);
  refresh(false);
}

if (typeof document !== 'undefined') mount();
