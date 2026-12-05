// Each view draws the same heap snapshot. Positions are in world units.
import { BARRIERS, lostObjectScenario } from './gc-engine.js';

const locations = {
  root: [-2.65, 0.02, -0.48], A: [-1.32, 0.46, 0.9],
  B: [0.25, 1.13, -0.87], C: [2.15, 0.26, 0.55],
};
const palette = {
  black: [0.20, 0.23, 0.22], grey: [0.58, 0.60, 0.55],
  white: [0.99, 0.96, 0.85], freed: [0.82, 0.35, 0.25],
  root: [0.56, 0.34, 0.18], beam: [0.40, 0.42, 0.36],
  frontier: [0.14, 0.49, 0.38], rootBeam: [0.69, 0.46, 0.26],
};
const floor = -0.69;
const tau = Math.PI * 2;
const radius = 0.38;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const add = (a, b) => a.map((v, i) => v + b[i]);
const sub = (a, b) => a.map((v, i) => v - b[i]);
const mul = (v, scale) => v.map(n => n * scale);
const dot = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0);
const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
const unit = v => mul(v, 1 / (Math.hypot(...v) || 1));

// Build static faces only when the learner changes the heap. The two renderers
// share the mesh and flat lighting, including the arrowheads and the grey rings.
function buildMesh(heap) {
  const faces = [];
  function tri(a, b, c, color, lit = false) {
    const normal = unit(cross(sub(b, a), sub(c, a)));
    const light = lit ? 0.76 + 0.27 * dot(normal, [-0.4, 0.81, 0.42]) : 1;
    faces.push({ points: [a, b, c], rgb: mul(color, light) });
  }
  function quad(a, b, c, d, color, lit) {
    tri(a, b, c, color, lit);
    tri(a, c, d, color, lit);
  }
  function tube(start, end, r1, r2, color, sides = 8) {
    const dir = unit(sub(end, start));
    const axis = Math.abs(dir[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
    const u = unit(cross(dir, axis)), v = cross(dir, u);
    const rim = i => add(mul(u, Math.cos(i*tau/sides)), mul(v, Math.sin(i*tau/sides)));
    for (let i = 0; i < sides; i++) {
      const p = rim(i), q = rim(i + 1);
      quad(add(start, mul(p, r1)), add(start, mul(q, r1)),
        add(end, mul(q, r2)), add(end, mul(p, r2)), color, true);
    }
  }
  function sphere(center, r, color) {
    const point = (row, col) => {
      const lat = Math.PI * (row/8 - 0.5), lon = tau * (col + (row % 2)/2) / 16;
      return add(center, mul([Math.cos(lat)*Math.cos(lon), Math.sin(lat), Math.cos(lat)*Math.sin(lon)], r));
    };
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 16; col++) {
        const a = point(row,col), b = point(row+1,col), c = point(row+1,col+1), d = point(row,col+1);
        tri(a,b,c,color,true);
        tri(a,c,d,color,true);
      }
    }
  }
  function arrow(from, to, color) {
    const a = locations[from], b = locations[to], dir = unit(sub(b, a));
    const tip = sub(b, mul(dir, radius + 0.04)), shoulder = sub(tip, mul(dir, 0.22));
    tube(a, shoulder, 0.032, 0.032, color);
    tube(shoulder, tip, 0.112, 0, color);
  }

  const corners = [[-3.22,floor,-1.65],[3.22,floor,-1.65],[3.22,floor,1.65],[-3.22,floor,1.65]];
  quad(...corners, [0.91, 0.89, 0.82]);
  corners.forEach((p, i) => {
    const q = corners[(i + 1) % 4];
    quad(p, q, add(q, [0,-0.08,0]), add(p, [0,-0.08,0]), [0.74,0.71,0.63]);
  });
  const grid = [0.79, 0.78, 0.70], y = floor + 0.006;
  for (let x = -3; x <= 3; x += 0.5) {
    quad([x,y,-1.65],[x+0.009,y,-1.65],[x+0.009,y,1.65],[x,y,1.65],grid);
  }
  for (let z = -1.5; z <= 1.5; z += 0.5) {
    quad([-3.22,y,z],[3.22,y,z],[3.22,y,z+0.009],[-3.22,y,z+0.009],grid);
  }

  arrow('root', 'A', palette.rootBeam);
  for (const [id, pos] of Object.entries(locations)) {
    const node = heap.get(id);
    const state = node?.freed ? 'freed' : node?.color ?? 'root';
    const [x,,z] = pos;
    const foot = [x, floor + 0.014, z];
    const circle = (i, r, h) => [x + r*Math.cos(i*tau/36), h, z + r*Math.sin(i*tau/36)];
    for (let i = 0; i < 36; i++) {
      tri(foot, circle(i, radius*1.08, foot[1]), circle(i+1, radius*1.08, foot[1]), [0.76,0.75,0.68]);
      if (state === 'grey') {
        const h = pos[1] - radius*0.55;
        quad(circle(i,0.46,h), circle(i,0.51,h), circle(i+1,0.51,h), circle(i+1,0.46,h),palette.frontier);
      }
    }
    tube(foot, pos, 0.019, 0.019, [0.66,0.65,0.57]);
    sphere(pos, id === 'root' ? 0.24 : radius, palette[state]);
    for (const dest of node?.refs ?? []) {
      arrow(id, dest, heap.get(dest).freed ? palette.freed : dest === 'C' && id === 'A' ? palette.frontier : palette.beam);
    }
  }
  return faces;
}

function gpu(canvas) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true });
  if (!gl) return null;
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
    uniform vec3 right, up, depth;
    uniform vec2 scale;
    varying lowp vec3 tint;
    void main() {
      gl_Position = vec4(dot(position,right)*scale.x, (dot(position,up)-0.16)*scale.y, -dot(position,depth)/12., 1.);
      tint = color;
    }`);
  attach(gl.FRAGMENT_SHADER, 'varying lowp vec3 tint; void main(){ gl_FragColor=vec4(tint,1.); }');
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  const buffer = gl.createBuffer();
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  for (const [name, offset] of [['position',0], ['color',12]]) {
    const index = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(index);
    gl.vertexAttribPointer(index,3,gl.FLOAT,false,24,offset);
  }
  const uniforms = Object.fromEntries(['right','up','depth','scale'].map(name => [name,gl.getUniformLocation(program,name)]));
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0,0,0,0);
  return {
    setMesh(faces) {
      const vertices = faces.flatMap(f => f.points.flatMap(p => [...p, ...f.rgb]));
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
    },
    draw(view, count) {
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      for (const name of ['right','up','depth']) gl.uniform3fv(uniforms[name], view[name]);
      gl.uniform2f(uniforms.scale, 2*view.unit/view.width, 2*view.unit/view.height);
      gl.drawArrays(gl.TRIANGLES,0,count*3);
    },
    destroy() { gl.deleteBuffer(buffer); gl.deleteProgram(program); gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}

function paintFallback(ctx, faces, project) {
  const sorted = faces.map(({points,rgb}) => {
    const p = points.map(project);
    return { p, depth: p[0][2] + p[1][2] + p[2][2], rgb };
  }).sort((a,b) => a.depth-b.depth);
  for (const {p,rgb} of sorted) {
    ctx.fillStyle = 'rgb(' + rgb.map(v => Math.round(v*255)).join(',') + ')';
    ctx.beginPath();
    ctx.moveTo(p[0][0],p[0][1]); ctx.lineTo(p[1][0],p[1][1]); ctx.lineTo(p[2][0],p[2][1]);
    ctx.closePath(); ctx.fill();
  }
}

// Labels get independent vertical lanes whenever their horizontal spans cross.
function paintLabels(ctx, view, project, heap) {
  const placed = [];
  ctx.font = 'bold 12px Helvetica, Arial, sans-serif';
  ctx.textAlign = 'center';
  for (const [id, pos] of Object.entries(locations)) {
    const n = heap.get(id);
    const label = n ? id + ' · ' + (n.freed ? 'freed' : n.color) : 'Root';
    const [sx,sy] = project(pos), width = Math.ceil(ctx.measureText(label).width) + 16;
    const left = clamp(sx-width/2, 4, view.width-width-4);
    const above = sy - (id === 'root' ? 0.24 : radius)*view.unit - 31;
    const below = sy + radius*view.unit + 9;
    const fits = top => !placed.some(r => left < r.right+3 && left+width+3 > r.left && top < r.top+26 && top+26 > r.top);
    const candidates = [above,below, ...Array.from({length: Math.floor(view.height/26)}, (_,i) => 4+26*i)];
    const top = candidates.map(v => clamp(v,4,view.height-26)).find(fits);
    placed.push({ left, right: left+width, top });
    ctx.strokeStyle = '#817b68'; ctx.lineWidth=1;
    ctx.beginPath(); ctx.moveTo(sx,sy + Math.sign(top-sy)*radius*view.unit*0.88);
    ctx.lineTo(left+width/2, top < sy ? top+22 : top); ctx.stroke();
    ctx.fillStyle = n?.freed ? '#fbe0d5' : '#fffdf6';
    ctx.beginPath(); ctx.roundRect(left,top,width,22,11); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#282b25'; ctx.fillText(label,left+width/2,top+15);
  }
}

const make = (tag, className, text) => {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
};

export function mountGcTricolor3dStage(container, initialState = {}) {
  const stage = make('section', 'heap-stage');
  stage.setAttribute('aria-label','Heap object graph');
  const viewport = make('div','heap-viewport'), meshCanvas = make('canvas','heap-gl'), hud = make('canvas','heap-hud');
  meshCanvas.setAttribute('aria-hidden','true'); hud.setAttribute('aria-hidden','true');
  viewport.tabIndex = 0;
  viewport.setAttribute('aria-label','Heap graph. Drag or use the arrow keys to turn the view.');
  viewport.append(meshCanvas,hud);
  let renderer = gpu(meshCanvas);
  stage.dataset.renderer = renderer ? 'webgl' : 'canvas2d';
  const ctx = hud.getContext('2d');
  const buttons = make('div','toggle');
  buttons.setAttribute('role','group'); buttons.setAttribute('aria-label','Write barrier');
  const status = make('p','heap-status'); status.setAttribute('role','status');
  const queue = make('div','heap-frontier');
  const controls = make('div','stepper heap-stepper');
  const button = (text, callback, parent) => {
    const b = make('button','',text);
    b.type = 'button'; b.addEventListener('click',callback); parent.append(b);
    return b;
  };
  let mode = initialState.barrier ?? 'off', index = initialState.step ?? 1;
  let frames = lostObjectScenario(mode).frames, faces = [], frameRequest = 0;
  let yaw = -0.26, pitch = 0.42;
  function render() {
    frameRequest = 0;
    const width = viewport.clientWidth, height = viewport.clientHeight;
    if (!width || !height) return;
    const ratio = Math.min(devicePixelRatio || 1,2);
    for (const canvas of [meshCanvas,hud]) {
      if (canvas.width !== Math.round(width*ratio)) canvas.width = Math.round(width*ratio);
      if (canvas.height !== Math.round(height*ratio)) canvas.height = Math.round(height*ratio);
    }
    const right = [Math.cos(yaw),0,-Math.sin(yaw)];
    const depth = [Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)];
    const up = cross(depth,right);
    const view = { right,up,depth,width,height,unit: Math.min(width/7.6,height/4.1) };
    const project = p => [width/2 + dot(p,right)*view.unit,height/2-(dot(p,up)-0.16)*view.unit,dot(p,depth)];
    ctx.setTransform(ratio,0,0,ratio,0,0); ctx.clearRect(0,0,width,height);
    if (renderer) renderer.draw(view,faces.length);
    else paintFallback(ctx,faces,project);
    paintLabels(ctx,view,project,frames[index].heap);
  }
  function schedule() { if (!frameRequest) frameRequest = requestAnimationFrame(render); }
  function refresh() {
    const {heap} = frames[index];
    faces = buildMesh(heap);
    renderer?.setMesh(faces);
    const grey = heap.live().filter(n => n.color === 'grey').map(n => n.id);
    queue.textContent = 'Waiting to scan  ·  ' + (grey.join(' + ') || 'none');
    const captions = [
      'The app holds A directly. Cleanup will scan A first. Press Step to see which object it finds.',
      'A has been scanned. B is waiting. C is still untouched. What happens if the app changes its arrows now?',
      'A.ref = C. The app replaces A’s link to B with a link to C. ' + (mode === 'dijkstra' ? 'Dijkstra marks the new target C grey.' : 'C stays white. B still points to it.'),
      'B.ref = null. The app clears B’s link. ' + (mode === 'yuasa' ? 'Yuasa marks the old target C grey before the link disappears.' : mode === 'dijkstra' ? 'C is already waiting to be scanned.' : 'A now holds the only link to C.'),
      'Cleanup scans the remaining grey objects. ' + (heap.get('C').color === 'white' ? 'A was already scanned, so cleanup misses C.' : 'C has been scanned and marked black.'),
      heap.get('C').freed ? 'C was swept while live! Cleanup freed C even though the app can still reach it through A.' : 'C survives the sweep. The barrier put C on the waiting list in time.',
    ];
    status.textContent = captions[index];
    count.textContent = `Step ${index+1} of ${frames.length}`;
    prev.disabled = index === 0; next.disabled = index === frames.length-1;
    for (const b of buttons.children) b.setAttribute('aria-pressed',String(b.value === mode));
    schedule();
  }
  function setBarrier(value) {
    mode = value; frames = lostObjectScenario(mode).frames; index = 0; refresh();
    initialState.onBarrierChange?.(mode);
  }
  for (const value of BARRIERS) {
    const b = button({off:'OFF',dijkstra:'Dijkstra (new link)',yuasa:'Yuasa (old link)'}[value],() => setBarrier(value),buttons);
    b.value = value;
  }
  const prev = button('Back',() => { index--; refresh(); },controls);
  const next = button('Step',() => { index++; refresh(); },controls);
  button('Restart',() => { index=0; refresh(); },controls);
  const count = make('span','heap-count'); controls.append(count);
  const viewTools = make('div','heap-view-tools');
  viewTools.append(make('span','','Drag to orbit · Arrow keys to turn'));
  button('Reset view',() => { yaw=-0.26; pitch=0.42; schedule(); },viewTools);
  stage.append(make('h3','','Follow the collector through memory'),
    make('p','heap-explainer','The root is the app’s starting point. Arrows link the objects it can reach. Black means scanned, grey means waiting, and white means unseen.'),
    viewport, viewTools, queue, status, controls);
  if (!initialState.fixedBarrier) stage.append(make('span','toggle-label heap-barrier-label','Write barrier · rule for a changed link'), buttons);
  container.append(stage);
  let pointer = null;
  viewport.addEventListener('pointerdown', e => {
    if (pointer || e.button !== 0) return;
    pointer = { id:e.pointerId, x:e.clientX, y:e.clientY };
    viewport.setPointerCapture(e.pointerId);
  });
  viewport.addEventListener('pointermove', e => {
    if (pointer?.id !== e.pointerId) return;
    yaw -= (e.clientX-pointer.x)*0.01;
    pitch = clamp(pitch+(e.clientY-pointer.y)*0.01,0.1,1.3);
    pointer.x=e.clientX; pointer.y=e.clientY; schedule();
  });
  viewport.addEventListener('lostpointercapture', () => { pointer=null; });
  viewport.addEventListener('keydown', e => {
    if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)) return;
    e.preventDefault();
    if (e.key === 'ArrowLeft') yaw-=0.12;
    if (e.key === 'ArrowRight') yaw+=0.12;
    if (e.key === 'ArrowUp') pitch=clamp(pitch+0.12,0.1,1.3);
    if (e.key === 'ArrowDown') pitch=clamp(pitch-0.12,0.1,1.3);
    schedule();
  });
  let disposed = false;
  meshCanvas.addEventListener('webglcontextlost',() => {
    if (disposed) return;
    renderer=null; stage.dataset.renderer='canvas2d'; schedule();
  });
  const resize = new ResizeObserver(schedule);
  resize.observe(viewport); refresh();
  return {
    destroy() { disposed=true; resize.disconnect(); cancelAnimationFrame(frameRequest); renderer?.destroy(); },
  };
}
