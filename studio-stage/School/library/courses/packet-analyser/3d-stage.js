// Record 6 of the course's harbour-le-usec.pcap, including the Ethernet header.
const frame = Uint8Array.from((
  '02000000000102000000000a0800450000640f03400040063f3fc000020ac6336414' +
  'c000005010002db97ffff2075018ffffeb2c0000474554202f74696465732e747874' +
  '20485454502f312e310d0a486f73743a20686172626f75722e746573740d0a416363' +
  '6570743a202a2f2a0d0a0d0a'
).match(/../g), pair => parseInt(pair, 16));

const ipStart = 14;
const tcpStart = ipStart + (frame[ipStart] & 15) * 4;
const dataStart = tcpStart + (frame[tcpStart + 12] >> 4) * 4;
const layers = [
  { name: 'Ethernet', start: 0, end: ipStart, color: [48, 107, 117] },
  { name: 'IPv4', start: ipStart, end: tcpStart, color: [67, 118, 91] },
  { name: 'TCP', start: tcpStart, end: dataStart, color: [159, 91, 43] },
  { name: 'Request data', start: dataStart, end: frame.length, color: [103, 81, 127] },
];

// Only consult recorded bytes for decoded fields. The full frame above also
// supplies the answer diagram, which shows where unsaved bytes would have been.
function inspectLayer(saved, layerIndex) {
  const layer = layers[layerIndex];
  const needed = layer.end - layer.start;
  const present = Math.max(0, Math.min(saved.length, layer.end) - layer.start);
  const isData = layerIndex === 3;
  const title = isData ? 'Request data' : layer.name + ' header';
  const state = title + ' · ' + present + ' of ' + needed + ' bytes';
  if (present < needed && !isData) {
    return [state, 'Stop before decoding this header. It begins at byte ' +
      layer.start + ' (counting from zero) and needs ' + needed + ' bytes. ' +
      'Save ' + (layer.end - saved.length) + ' more bytes of the packet to reach its end.'];
  }
  if (!present) return [state, 'The file request begins at byte ' + dataStart + '. None of its text was saved.'];
  if (isData) {
    const text = new TextDecoder().decode(saved.subarray(dataStart));
    return [state, 'Saved request text begins “' + text.split('\r')[0] + '”. ' +
      (present === needed ? 'The whole request fits.' : (needed - present) + ' bytes of request text are missing.')];
  }
  if (layerIndex === 0) return [state, 'Bytes 12 and 13 identify the next wrapper as IPv4, which carries network addresses.'];
  if (layerIndex === 1) return [state, 'The packet travels from ' + saved.subarray(26, 30).join('.') + ' to ' +
    saved.subarray(30, 34).join('.') + '. Byte 23 identifies TCP as the next wrapper.'];
  const port = saved[tcpStart + 2] * 256 + saved[tcpStart + 3];
  return [state, 'TCP puts the request bytes in order. Its destination port, the number that selects the receiving service, is ' +
    port + '. Request text starts at byte ' + dataStart + '.'];
}

const paper = [243, 241, 233];
const blend = (a, b, amount) => a.map((channel, i) => channel + (b[i] - channel) * amount);
const light = (color, amount) => blend(color, [255, 254, 248], amount);
const dark = (color, amount) => blend(color, [30, 38, 39], amount);
const coord = byte => (byte - frame.length / 2) / 17;

// Each shell shares the same horizontal byte axis. The elevated shells
// therefore start exactly where their parent header ends.
function sceneFaces(saved, lift) {
  const faces = [];
  const face = (points, color) => faces.push({ points, color });
  const floor = -0.18;
  function slab(leftByte, rightByte, height, thickness, color) {
    if (rightByte <= leftByte) return;
    const left = coord(leftByte), right = coord(rightByte), front = 0.64, back = -0.64;
    const y = height, low = y - thickness;
    face([[left,y,back],[right,y,back],[right,y,front],[left,y,front]], color);
    face([[left,low,front],[right,low,front],[right,y,front],[left,y,front]], dark(color, .23));
    face([[right,low,front],[right,low,back],[right,y,back],[right,y,front]], dark(color, .37));
  }
  // A ground shadow and regular ticks keep the shared scale in view.
  const left = coord(0), right = coord(frame.length);
  face([[left, floor, -.7],[right + .16, floor, -.7],[right + .16, floor, .74],[left, floor, .74]], [216,215,202]);
  for (let byte = 0; byte <= frame.length; byte += 10) {
    const x = coord(byte);
    face([[x,floor,.86],[x+.012,floor,.86],[x+.012,floor,1.02],[x,floor,1.02]], [95,110,103]);
  }
  layers.forEach((layer, i) => {
    const y = .13 + i * .54 + lift[i] * .19;
    const emphasis = light(layer.color, .18 * (1 - lift[i]));
    slab(layer.start, Math.min(saved, layer.end), y, .15, emphasis);
    slab(layer.end, Math.min(saved, frame.length), y, .15, light(emphasis, .63));
    const missing = Math.max(saved, layer.start);
    slab(missing, frame.length, y, .07, [214,212,202]);
    for (let byte = missing + 2; byte + 2 < frame.length; byte += 5) {
      const x = coord(byte);
      face([[x,y+.006,-.62],[x+.025,y+.006,-.62],[x+.13,y+.006,.62],[x+.105,y+.006,.62]], [170,170,157]);
    }
    if (saved >= layer.start && saved < frame.length) {
      slab(Math.max(0, saved - .35), Math.min(frame.length, saved + .35), y + .014, .17, [189,69,23]);
    }
  });
  return faces;
}

// Orthographic projection with a fixed reading direction. Both backends draw
// these flat faces from back to front so every cut is identical in fallback.
function project(faces, width, height) {
  const scale = Math.min((width - 30) / 7.55, (height - 20) / 3.53);
  const transform = ([x, y, z]) => [width * .5 + (x * .96 - z * .46) * scale,
    height * .5 + (.45 - y * .92 + z * .54 + x * .13) * scale];
  return faces.map(({ points, color }) => ({ points: points.map(transform), color }));
}

function canvasRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  return (faces, width, height) => {
    ctx.fillStyle = 'rgb(' + paper.join(',') + ')';
    ctx.fillRect(0, 0, width, height);
    for (const { points, color } of faces) {
      ctx.beginPath();
      points.forEach(([x,y], i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
      ctx.closePath();
      ctx.fillStyle = 'rgb(' + color.map(Math.round).join(',') + ')';
      ctx.fill();
    }
  };
}

function webglRenderer(canvas) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: true, depth: false });
  if (!gl) return null;
  const program = gl.createProgram();
  function attach(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  attach(gl.VERTEX_SHADER, 'attribute vec2 pos; attribute vec3 rgb; varying vec3 color; void main(){gl_Position=vec4(pos,0.,1.);color=rgb;}');
  attach(gl.FRAGMENT_SHADER, 'precision mediump float; varying vec3 color; void main(){gl_FragColor=vec4(color,1.);}');
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  const position = gl.getAttribLocation(program, 'pos');
  const color = gl.getAttribLocation(program, 'rgb');
  gl.enableVertexAttribArray(position);
  gl.enableVertexAttribArray(color);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 20, 0);
  gl.vertexAttribPointer(color, 3, gl.FLOAT, false, 20, 8);
  gl.clearColor(...paper.map(v => v / 255), 1);
  const vertices = new Float32Array(192 * 6 * 5);
  return (faces, width, height) => {
    let index = 0;
    for (const face of faces) {
      const [r,g,b] = face.color.map(v => v / 255);
      for (const n of [0,1,2,0,2,3]) {
        const [x,y] = face.points[n];
        vertices[index++] = x / width * 2 - 1;
        vertices[index++] = 1 - y / height * 2;
        vertices[index++] = r;
        vertices[index++] = g;
        vertices[index++] = b;
      }
    }
    gl.viewport(0, 0, width, height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bufferData(gl.ARRAY_BUFFER, vertices.subarray(0, index), gl.DYNAMIC_DRAW);
    gl.drawArrays(gl.TRIANGLES, 0, index / 5);
  };
}

function mountStage(root) {
  let canvas = root.querySelector('canvas');
  let draw = webglRenderer(canvas);
  function useFallback() {
    const replacement = canvas.cloneNode(false);
    canvas.replaceWith(replacement);
    canvas = replacement;
    draw = canvasRenderer(canvas);
    root.dataset.renderer = draw ? 'canvas2d' : 'text';
  }
  if (draw) root.dataset.renderer = 'webgl';
  else useFallback();
  const length = root.querySelector('#capture-length');
  const layer = root.querySelector('#layer');
  const lift = layers.map((_, i) => Number(i === Number(layer.value)));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let raf = 0, last = 0;
  function render(time) {
    raf = 0;
    const delta = last ? time - last : 16;
    let moving = false;
    lift.forEach((value, i) => {
      const target = Number(i === Number(layer.value));
      const fraction = reduced.matches ? 1 : 1 - Math.exp(-delta / 58);
      lift[i] = value + (target - value) * fraction;
      if (Math.abs(target - lift[i]) < .005) lift[i] = target;
      else moving = true;
    });
    if (draw) {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const width = Math.round(canvas.clientWidth * dpr);
      const height = Math.round(canvas.clientHeight * dpr);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      // Project in CSS pixels so framing is independent of display density.
      const shapes = project(sceneFaces(Number(length.value), lift), width / dpr, height / dpr);
      for (const shape of shapes) shape.points.forEach(point => { point[0] *= dpr; point[1] *= dpr; });
      draw(shapes, width, height);
    }
    last = moving ? time : 0;
    if (moving) schedule();
  }
  function schedule() { if (!raf) raf = requestAnimationFrame(render); }
  function update() {
    const saved = Number(length.value);
    root.querySelector('#count').textContent = saved + ' / ' + frame.length;
    const [state, detail] = inspectLayer(frame.subarray(0, saved), Number(layer.value));
    root.querySelector('#read-state').textContent = state;
    root.querySelector('#read-result').textContent = detail;
    schedule();
  }
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    useFallback();
    schedule();
  });
  length.addEventListener('input', update);
  layer.addEventListener('change', update);
  root.querySelectorAll('[data-cap]').forEach(button => button.addEventListener('click', () => {
    length.value = button.dataset.cap;
    update();
  }));
  new ResizeObserver(schedule).observe(root.querySelector('.scene'));
  update();
}
mountStage(document.querySelector('#envelope-stage'));
