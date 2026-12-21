// Back tray = new orders, middle = work waiting at each shop, front = saved counts.
(() => {
  const stage = document.querySelector('[data-query-stage]');
  if (!stage) return;
  const mix = stage.querySelector('[data-qs-mix]');
  const step = stage.querySelector('[data-qs-step]');
  const reset = stage.querySelector('[data-qs-reset]');
  const phase = stage.querySelector('[data-qs-phase]');
  const result = stage.querySelector('[data-qs-result]');
  const counts = stage.querySelectorAll('[data-qs-total]');
  let canvas = stage.querySelector('canvas');
  const shops = ['A', 'B', 'C'];
  const lanes = [-3.3, 0, 3.3];
  const inks = [[.15, .47, .43], [.74, .39, .19], [.39, .44, .63]];
  const mixes = { even: [0, 1, 2, 0, 1, 2, 0, 1, 2], busy: [0, 1, 0, 2, 0, 0, 0, 0, 0] };
  let turn = -1;
  let frame = 0;
  let previous = turn;
  let started = 0;

  function orders() {
    const seen = [0, 0, 0];
    return mixes[mix.value].map((shop, index) => ({ shop, index, place: seen[shop]++ }));
  }

  function place(order, time) {
    const {shop, index, place} = order;
    if (time < 0) return [(index - 4) * .95, .16, -2.7];
    if (place < time) return [lanes[shop], .23 + (2 + place) * .29, 2.18];
    return [lanes[shop] + ((place - time) % 3 - 1) * .71, .18 + Math.floor((place - time) / 3) * .29, -.36];
  }

  // Fixed orthographic camera. The GPU and the 2D painter share this projection.
  const project = ([x, y, z]) => [(x - z * .125) / 5.65, (y * 1.24 - z * .58 - .56) / 2.72];
  function facesForBox(list, [x, y, z], w, h, d, color) {
    const left = x-w/2, right = x+w/2, back = z-d/2, front = z+d/2, top = y+h;
    const a = [left, top, back], b = [right, top, back], c = [right, top, front], e = [left, top, front];
    const f = [right, y, back], g = [right, y, front], k = [left, y, front];
    // Paint far-to-near; sort using the camera direction perpendicular to the screen.
    for (const [points, light] of [[[b,c,g,f],.68], [[e,c,g,k],.78], [[a,b,c,e],1]]) {
      const depth = points.reduce((sum,p) => sum + p[0]*.125 + p[1]*.468 + p[2], 0) / 4;
      list.push({points: points.map(project), color: color.map(v => v * light), depth});
    }
  }

  function scene(t) {
    const faces = [];
    const bench = [.86,.84,.78], base = [.76,.76,.69];
    facesForBox(faces, [0, 0, -2.7], 9.1, .13, .9, bench);
    for (const x of lanes) {
      facesForBox(faces, [x,-.07,.98], .11, .07, 2.6, base);
      facesForBox(faces, [x,0,-.36], 2.45,.15,1.12,bench);
      facesForBox(faces, [x,0,2.18], 2.43,.2,1.32,bench);
      for (let i=0; i<2; i++) facesForBox(faces, [x,.23+i*.29,2.18],1,.24,.78,base);
    }
    for (const order of orders()) {
      const from = place(order, previous), to = place(order, turn);
      const point = from.map((v,i) => v + (to[i]-v)*t);
      if (from.some((v,i) => v !== to[i])) point[1] += Math.sin(Math.PI*t)*.6;
      const atFront = turn > order.place;
      const wasFront = previous > order.place;
      const width = .6 + .4 * ((wasFront ? 1-t : 0) + (atFront ? t : 0));
      facesForBox(faces, point, width,.24,.76,inks[order.shop]);
    }
    return faces.sort((a,b) => a.depth-b.depth);
  }

  function createGL(gl) {
    const program = gl.createProgram();
    const vertex = 'attribute vec2 position; attribute vec3 tone; varying lowp vec3 ink; void main(){gl_Position=vec4(position,0.,1.);ink=tone;}';
    const fragment = 'precision mediump float; varying lowp vec3 ink; void main(){gl_FragColor=vec4(ink,1.);}';
    for (const [kind, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const shader = gl.createShader(kind);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    for (const [name, size, offset] of [['position',2,0],['tone',3,8]]) {
      const index = gl.getAttribLocation(program,name);
      gl.enableVertexAttribArray(index);
      gl.vertexAttribPointer(index,size,gl.FLOAT,false,20,offset);
    }
    const vertices = new Float32Array(5*6*3*40);
    return faces => {
      let cursor = 0;
      for (const {points,color} of faces) {
        for (const i of [0,1,2,0,2,3]) {
          vertices.set(points[i],cursor);
          vertices.set(color,cursor+2);
          cursor += 5;
        }
      }
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clearColor(245/255,242/255,235/255,1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bufferData(gl.ARRAY_BUFFER,vertices.subarray(0,cursor),gl.DYNAMIC_DRAW);
      gl.drawArrays(gl.TRIANGLES,0,cursor/5);
    };
  }

  function canvasPainter() {
    const ctx = canvas.getContext('2d');
    if (!ctx) return () => {};
    return faces => {
      const {width,height} = canvas;
      ctx.fillStyle = '#f5f2eb';
      ctx.fillRect(0,0,width,height);
      for (const {points,color} of faces) {
        ctx.beginPath();
        for (const [i,[x,y]] of points.entries()) {
          const px = (x+1)*width/2, py = (1-y)*height/2;
          if (i === 0) ctx.moveTo(px,py); else ctx.lineTo(px,py);
        }
        ctx.closePath();
        ctx.fillStyle = 'rgb('+color.map(v=>Math.round(v*255)).join(',')+')';
        ctx.fill();
      }
    };
  }

  function replaceCanvas() {
    const fresh = canvas.cloneNode(false);
    canvas.replaceWith(fresh);
    canvas = fresh;
  }
  let paint;
  try {
    const gl = canvas.getContext('webgl', {alpha:false,antialias:true});
    paint = gl ? createGL(gl) : canvasPainter();
    if (gl) canvas.addEventListener('webglcontextlost', event => {
      event.preventDefault();
      replaceCanvas();
      paint = canvasPainter();
      resize();
      paint(scene(1));
    }, {once:true});
  } catch {
    replaceCanvas();
    paint = canvasPainter();
  }

  function resize() {
    const bounds = canvas.getBoundingClientRect(), scale = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.max(1, Math.round(bounds.width*scale));
    canvas.height = Math.max(1, Math.round(bounds.height*scale));
    paint(scene(1));
  }

  function draw(now) {
    const elapsed = Math.min(1,(now-started)/440);
    paint(scene(elapsed*elapsed*(3-2*elapsed)));
    if (elapsed < 1) frame = requestAnimationFrame(draw);
  }

  function update(next, animate) {
    cancelAnimationFrame(frame);
    previous = turn;
    turn = next;
    const loads = lanes.map((_,i) => mixes[mix.value].filter(shop => i === shop).length);
    const added = loads.map(load => Math.min(load, Math.max(turn,0)));
    const remaining = loads.map((load,i) => load - added[i]);
    const done = remaining.every(n => n === 0);
    counts.forEach((dd,i) => { dd.textContent = (2 + added[i])+' open'; });
    phase.textContent = turn < 0 ? 'Before sorting' : turn === 0 ? 'Sent to shops' : 'Turn '+turn;
    step.textContent = turn < 0 ? 'Send nine orders' : 'Count one turn';
    step.disabled = done;
    reset.disabled = turn < 0;
    const queues = remaining.map((n,i)=>shops[i]+' has '+n).join(', ');
    if (turn < 0) result.textContent = 'Six open orders are already counted. Nine new orders wait on the back tray.';
    else if (turn === 0) result.textContent = 'Each order reached its shop. Waiting to be counted: '+queues+'. Count one turn to let each worker take one.';
    else if (!done) result.textContent = 'After turn '+turn+', these orders still need counting: '+queues+'. Each finished card has added one to its shop’s saved count.';
    else result.textContent = 'All nine changes reached the saved counts in '+turn+' turns. '+(turn === 3 ? 'The shops finished together. Try sending seven orders to A.' : 'B and C finished on turn one. A worked alone for six more turns.');
    canvas.setAttribute('aria-label', phase.textContent+'. '+result.textContent);
    if (!animate || matchMedia('(prefers-reduced-motion: reduce)').matches) { paint(scene(1)); return; }
    started = performance.now();
    frame = requestAnimationFrame(draw);
  }
  mix.addEventListener('change',()=>update(-1,false));
  reset.addEventListener('click',()=>update(-1,false));
  step.addEventListener('click',()=>update(turn+1,true));
  stage.querySelector('.qs-controls').hidden = false;
  new ResizeObserver(resize).observe(stage.querySelector('.qs-board'));
  resize();
  update(-1,false);
})();
