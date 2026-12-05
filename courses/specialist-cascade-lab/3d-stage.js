// A route is a copper lane. Its marker can stop at the rule check, at the
// ranking decision, or at the final check of the chosen wire path.
const routeNames = ['Direct north', 'Shielded east jog', 'South bypass', 'Underpass', 'Guard channel', 'West detour'];
// Rankings and measurements from scorePolicy(board, {mode: 'bc'}) and verifyRoute.
// The two boards have the same clearance failures but different congestion.
export const stageBoards = {
  'b-104': { priority: [0, 3, 1, 4, 2, 5], gaps: [1, 1, 4, 3, 4, 4], busy: [0, .35, 0, 0, 0, 0] },
  'b-208': { priority: [0, 1, 3, 4, 5, 2], gaps: [1, 1, 4, 3, 4, 4], busy: [0, .35, 0, .429, 0, .136] },
};
const lane = i => (i - 2.5) * .65;
const copper = [0.84, 0.50, 0.21];
const teal = [0.21, 0.62, 0.57];
const gold = [0.99, 0.80, 0.39];
const stop = [0.88, 0.36, 0.26];
const stone = [0.65, 0.71, 0.66];
const dark = [0.12, 0.24, 0.25];

export function routeDecision(board, guard) {
  const eligible = board.priority.filter(i => !guard || board.gaps[i] >= 2);
  const winner = eligible[0];
  let rejection = '';
  if (board.gaps[winner] < 2) rejection = 'The gap is one square. The rule requires two';
  else if (board.busy[winner] > .25) rejection = 'Six of its 14 squares are busy (43%). The limit is 25%';
  return { eligible, winner, rejection };
}

function geometry() {
  const faces = [];
  let layer = 0;
  function face(points, color, shade = 1) {
    const projected = points.map(view);
    const depth = projected.reduce((sum, p) => sum + p[2], 0) / points.length;
    faces.push({ points: projected, depth, layer, color: color.map(v => v * shade) });
  }
  function solid(outline, y, height, color) {
    const bottom = outline.map(([x,z]) => [x, y, z]);
    const top = outline.map(([x,z]) => [x, y + height, z]);
    for (let i = 0; i < top.length; i++) {
      const j = (i + 1) % top.length;
      const dx = top[j][0] - top[i][0], dz = top[j][2] - top[i][2];
      const brightness = .68 + .17 * (dx - dz) / Math.hypot(dx, dz);
      face([bottom[i], bottom[j], top[j], top[i]], color, brightness);
    }
    face(top, color);
  }
  function block(x, z, w, d, y, h, color) {
    solid([[x-w/2,z-d/2], [x+w/2,z-d/2], [x+w/2,z+d/2], [x-w/2,z+d/2]], y, h, color);
  }
  function pin(x, z, r, y, h, color) {
    const outline = Array.from({length: 12}, (_, i) => [
      x + r * Math.cos(i * Math.PI / 6), z + r * Math.sin(i * Math.PI / 6),
    ]);
    solid(outline, y, h, color);
  }
  function strip(x1, z1, x2, z2, width, color) {
    const length = Math.hypot(x2-x1, z2-z1);
    const dx = -(z2-z1) / length * width / 2, dz = (x2-x1) / length * width / 2;
    solid([[x1+dx,z1+dz],[x2+dx,z2+dz],[x2-dx,z2-dz],[x1-dx,z1-dz]], .03, .035, color);
  }
  return { faces, block, pin, strip, solid, setLayer(value) { layer = value; } };
}

function buildBoard() {
  const {faces, block, pin, strip, solid, setLayer} = geometry();
  // Chamfered board, contact pads and gold-plated traces.
  solid([[-4.9,-2.1],[-4.65,-2.35],[4.65,-2.35],[4.9,-2.1],[4.9,2.1],[4.65,2.35],[-4.65,2.35],[-4.9,2.1]], -.27, .28, dark);
  setLayer(1);
  for (const x of [-4.62, 4.62]) for (const z of [-2.02, 2.02]) {
    pin(x, z, .11, .02, .035, stone);
    pin(x, z, .055, .055, .005, dark);
  }
  for (let i = 0; i < 6; i++) {
    const z = lane(i);
    pin(-4.24,z,.20,.02,.07,copper);
    strip(-4.24,z,-.94,z,.091,copper);
    strip(-.94,z,.94,z*.31,.091,copper);
    strip(.94,z*.31,2.1,0,.069,copper);
  }
  strip(2.1,0,4.22,0,.14,copper);
  pin(4.22,0,.34,.02,.09,copper);
  setLayer(2);
  // Two inspection arches; the ranker collects the six traces into one.
  for (const [x, depth, color] of [[-2.48, 1.98, teal], [2.95, .70, teal]]) {
    for (const z of [-depth,depth]) {
      block(x,z,.48,.4,.03,.13,stone);
      block(x,z,.28,.23,.16,.63,color);
    }
    block(x,0,.28,depth*2+.23,.79,.15,color);
  }
  for (const z of [-.81,.81]) block(.76,z,.83,.24,.04,.28,stone);

  return faces;
}

function buildMarkers(progress, result) {
  const {faces, pin, block, setLayer} = geometry();
  setLayer(2);
  for (let i = 0; i < 6; i++) {
    const legal = result.eligible.includes(i);
    const approved = i === result.winner && !result.rejection;
    const end = !legal ? 1 : i !== result.winner ? 2 : approved ? 4 : 3;
    const t = Math.min(progress, end);
    const points = [[-4.24,lane(i)],[-2.77,lane(i)],[-.94,lane(i)],[2.59,0],[4.22,0]];
    // The narrowing feed has an elbow under the ranking station.
    const path = t > 2 && t < 3 ? [[-.94,lane(i)],[.94,lane(i)*.31],[2.10,0],[2.59,0]] : null;
    const k = Math.min(3, Math.floor(t));
    const f = t - k;
    let x = points[k][0] * (1-f) + points[k+1][0]*f;
    let z = points[k][1] * (1-f) + points[k+1][1]*f;
    if (path) {
      const seg = f < .53 ? 0 : f < .86 ? 1 : 2;
      const times = [0,.53,.86,1];
      const part = (f - times[seg]) / (times[seg+1]-times[seg]);
      x = path[seg][0] + part * (path[seg+1][0]-path[seg][0]);
      z = path[seg][1] + part * (path[seg+1][1]-path[seg][1]);
    }
    let color = gold;
    if (progress >= 1 && !legal || progress >= 3 && i === result.winner && result.rejection) color = stop;
    else if (progress >= 2 && i !== result.winner) color = stone;
    else if (progress >= 2 && i === result.winner) color = teal;
    pin(x,z,.18,.10,.21,color);
    if (color === stop) block(x,z,.21,.052,.31,.025,[1,.94,.85]);
  }
  return faces;
}

// Orthographic projection shared by the depth-tested WebGL renderer and
// the painter's-order Canvas fallback. Coordinates are in board units.
function view([x,y,z]) {
  return [.957*x-.29*z, -.15*x+.84*y-.494*z, -.244*x-.544*y-.803*z];
}
function vertexData(faces) {
  const data = [];
  for (const {points, color} of faces) {
    for (let i = 1; i < points.length - 1; i++) {
      data.push(...points[0], ...color, ...points[i], ...color, ...points[i+1], ...color);
    }
  }
  return new Float32Array(data);
}

function makePainter(canvas, boardFaces) {
  const gl = canvas.getContext('webgl', {antialias:true, alpha:false, preserveDrawingBuffer:false});
  if (!gl) return null;
  const program = gl.createProgram();
  function shader(kind, source) {
    const shader = gl.createShader(kind);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  shader(gl.VERTEX_SHADER, 'attribute vec3 position; attribute vec3 pigment; uniform vec2 lens; varying vec3 color; void main(){gl_Position=vec4((position.xy-vec2(0.,.18))*lens,position.z*.15,1.0);color=pigment;}');
  shader(gl.FRAGMENT_SHADER, 'precision mediump float; varying vec3 color; void main(){gl_FragColor=vec4(color,1.0);}');
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const lens = gl.getUniformLocation(program, 'lens');
  const position = gl.getAttribLocation(program, 'position');
  const pigment = gl.getAttribLocation(program, 'pigment');
  gl.enableVertexAttribArray(position);
  gl.enableVertexAttribArray(pigment);
  function bind(buffer) {
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.vertexAttribPointer(position,3,gl.FLOAT,false,24,0);
    gl.vertexAttribPointer(pigment,3,gl.FLOAT,false,24,12);
  }
  const board = gl.createBuffer(), markers = gl.createBuffer();
  const boardData = vertexData(boardFaces);
  bind(board);
  gl.bufferData(gl.ARRAY_BUFFER, boardData, gl.STATIC_DRAW);
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(250/255,248/255,244/255,1);
  return (moving, sx, sy) => {
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.uniform2f(lens,sx,sy);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    bind(board);
    gl.drawArrays(gl.TRIANGLES,0,boardData.length/6);
    const data = vertexData(moving);
    bind(markers);
    gl.bufferData(gl.ARRAY_BUFFER,data,gl.DYNAMIC_DRAW);
    gl.drawArrays(gl.TRIANGLES,0,data.length/6);
  };
}

const stage = globalThis.document?.querySelector('#cascade-stage');
if (stage) mount(stage);
function mount(stage) {
  stage.insertAdjacentHTML('beforeend', `
    <div class="funnel-scene"><canvas aria-hidden="true"></canvas></div>
    <ol class="funnel-legend" aria-label="Steps from left to right"><li>Pre-check</li><li>Rank routes</li><li>Final check</li></ol>
    <div class="funnel-controls">
      <label>Board <select id="case-select"><option value="b-104">b-104 · Narrow gap</option><option value="b-208">b-208 · Busy path</option></select></label>
      <label><input id="precheck" type="checkbox" checked> Use pre-check</label>
      <button id="stage-next" type="button">Check six routes</button>
    </div>
    <div id="stage-status" role="status"></div>`);
  const select = stage.querySelector('#case-select');
  const precheck = stage.querySelector('#precheck');
  const next = stage.querySelector('#stage-next');
  const status = stage.querySelector('#stage-status');
  const labels = stage.querySelectorAll('.funnel-legend li');
  const scene = stage.querySelector('.funnel-scene');
  let canvas = scene.querySelector('canvas');
  const boardFaces = buildBoard();
  let painter;
  try { painter = makePainter(canvas, boardFaces); } catch { /* Use a fresh Canvas context below. */ }
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let step = 0, progress = 0, raf = 0;
  function fallback() {
    const paper = document.createElement('canvas');
    paper.setAttribute('aria-hidden','true');
    canvas.replaceWith(paper);
    canvas = paper;
    const ctx = paper.getContext('2d');
    if (!ctx) { scene.hidden = true; return () => {}; }
    return (moving, sx, sy) => {
      ctx.fillStyle = '#FAF8F4';
      ctx.fillRect(0,0,paper.width,paper.height);
      const faces = boardFaces.concat(moving).sort((a,b) => a.layer-b.layer || b.depth-a.depth);
      for (const {points,color} of faces) {
        ctx.beginPath();
        for (const [u,v] of points) ctx.lineTo((1+u*sx)*paper.width/2,(1-(v-.18)*sy)*paper.height/2);
        ctx.closePath();
        ctx.fillStyle = 'rgb('+color.map(n => Math.round(255*n)).join(',')+')';
        ctx.fill();
      }
    };
  }
  if (painter) {
    stage.dataset.renderer = 'webgl';
    canvas.addEventListener('webglcontextlost', event => {
      event.preventDefault();
      stage.dataset.renderer = 'canvas';
      painter = fallback();
      draw();
    }, {once:true});
  } else {
    stage.dataset.renderer = 'canvas';
    painter = fallback();
  }
  function draw() {
    const {width,height} = scene.getBoundingClientRect();
    if (!width || !height) return;
    const dpr = Math.min(devicePixelRatio || 1,2);
    const w = Math.round(width*dpr), h = Math.round(height*dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width=w; canvas.height=h; }
    const scale = Math.min(w/11.6,h/4.7);
    const moving = buildMarkers(progress, routeDecision(stageBoards[select.value], precheck.checked));
    painter(moving, scale*2/w, scale*2/h);
  }
  function update(animate) {
    cancelAnimationFrame(raf);
    const board = stageBoards[select.value];
    const result = routeDecision(board,precheck.checked);
    const winner = routeNames[result.winner];
    const lines = [
      'Six markers show six possible wire paths. Each starts on its own copper lane.',
      precheck.checked ? 'Four routes pass. Direct north and Shielded east jog stop at the first gate. Both leave just one square of clearance.' : 'All six routes can enter the ranking step because the first check is off.',
      winner+' ranks first among the '+result.eligible.length+' available routes. Follow its marker toward the final gate.',
      result.rejection ? winner+' stops at the final check. '+result.rejection+'. Choose another board or change the pre-check to compare.' : winner+' reaches the output. It clears the obstacle by three squares and crosses no busy squares.',
    ];
    status.textContent = lines[step];
    next.textContent = ['Check six routes','Rank available routes','Verify chosen path','Replay from start'][step];
    labels.forEach((label,i) => label.classList.toggle('active',step === i+1));
    const target = step === 3 && !result.rejection ? 4 : step;
    if (!animate || motion.matches) { progress = target; draw(); return; }
    const start = performance.now(), from = progress;
    function frame(now) {
      const fraction = Math.min(1,(now-start)/700);
      progress = from+(target-from)*fraction*fraction*(3-2*fraction);
      draw();
      if (fraction < 1) raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
  }
  next.addEventListener('click', () => { step = (step+1)%4; update(step !== 0); });
  for (const control of [select,precheck]) control.addEventListener('change', () => { step = 0; update(false); });
  new ResizeObserver(draw).observe(scene);
  update(false);
}
