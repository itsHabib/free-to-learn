// Eight one-byte letters make the boundary visible. The real course uses larger records.
(() => {
  const home = 'OLD TOWN';
  const update = 'LAKE END';
  const crc32 = value => {
    let crc = 0xffffffff;
    for (const byte of new TextEncoder().encode(value)) {
      crc ^= byte;
      for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
    }
    return ((crc ^ 0xffffffff) >>> 0).toString(16).toUpperCase().padStart(8, '0');
  };

  function snapshot(method, cut) {
    const count = Math.min(cut, 8);
    const log = method === 'log';
    const primary = log ? home : update.slice(0, count) + home.slice(count);
    const secondary = log ? update.slice(0, count) : update;
    const read = log ? secondary : primary;
    const matches = read.length === 8 && crc32(read) === crc32(update);
    if (!log) {
      const outcome = matches ? 'Keep the main copy.' : 'Restore the spare copy.';
      const why = matches ? 'All eight new bytes reached the main copy. Its check number matches the finished save.' :
        'The spare already holds the finished save. Copy its eight checked bytes back to the main copy.';
      return { primary, secondary, read, matches, outcome, why, value: update };
    }
    const committed = cut === 9;
    const why = committed ? 'The new entry is complete, its check number matches, and its finish mark is on disk.' :
      (matches ? 'All eight new bytes match, but the finish mark is missing. Keep the earlier finished entry.' :
        'The new entry ended early. Follow the last finish mark back to the earlier entry.');
    return { primary, secondary, read, matches, outcome: committed ? 'Use the new entry.' : 'Use the earlier entry.', why, value: committed ? update : home };
  }

  const colors = {
    floor: [0.90, 0.88, 0.83], base: [0.65, 0.69, 0.65], deck: [0.82, 0.84, 0.78],
    new: [0.32, 0.69, 0.61], old: [0.90, 0.66, 0.36], empty: [0.74, 0.75, 0.70],
    notch: [0.97, 0.94, 0.84], mark: [0.52, 0.26, 0.16], finish: [0.29, 0.37, 0.62], screw: [0.50, 0.56, 0.53]
  };
  // An orthographic view of the two trays. Both renderers use the same ordered faces.
  function project(x, y, z) { return [x * 0.95 + z * 0.41, x * 0.17 - z * 0.60 - y * 0.86]; }

  function makeScene(method, cut, recovered, lift) {
    const faces = [];
    function face(points, color, shade) {
      faces.push({ points: points.map(p => project(...p)), color: color.map(v => v * shade) });
    }
    function box(x, y, z, w, h, d, color) {
      const a = [x, y+h, z], b = [x+w,y+h,z], c = [x+w,y+h,z+d], e = [x,y+h,z+d];
      face([[x,y,z],[x+w,y,z],b,a],color,0.69);
      face([[x,y,z+d],[x,y,z],a,e],color,0.84);
      face([a,b,c,e],color,1);
    }
    // Draw far faces before near faces, including the raised pieces casting small shadows.
    for (const z of [2.45, -2.0]) {
      const back = z > 0;
      box(-5.45,-0.31,z-0.25,11.05,0.09,2.18,colors.floor);
      box(-5.55,-0.20,z-0.16,11.02,0.32,2.12,colors.base);
      box(-5.43,0.12,z-0.06,10.80,0.12,1.94,colors.deck);
      for (const x of [-5.21,4.88]) {
        for (const dz of [1.4,0.18]) box(x,0.24,z+dz,0.19,0.055,0.17,colors.screw);
      }
      // The finish mark is a separate write after the eighth byte.
      if (back && method === 'log' && cut === 9) {
        box(4.90,0.24,z+0.86,0.12,1.69,0.14,colors.finish);
        box(5.02,1.44,z+0.86,0.68,0.49,0.14,colors.finish);
      }
      for (let i = 7; i >= 0; i--) {
        const x = -4.83 + i*1.2;
        const isLog = method === 'log';
        const appears = !isLog || !back || i < cut;
        const fresh = isLog ? back : (back || i < cut || recovered);
        const color = appears ? (fresh ? colors.new : colors.old) : colors.empty;
        box(x,0.24,z+0.04,1.1,0.09,1.57,colors.base);
        if (!appears) continue;
        const moving = !back && recovered && !isLog && i >= cut;
        const height = 0.34 + (fresh ? 0.20 : 0) + (moving ? lift*0.42 : 0);
        box(x+0.025,0.33,z+0.07,1.05,height,1.49,color);
        // New pages have two white ridges; earlier pages have one for color-independent reading.
        box(x+0.20,0.33+height,z+0.42,0.64,0.026,0.12,colors.notch);
        if (fresh) box(x+0.20,0.33+height,z+0.70,0.64,0.026,0.12,colors.notch);
      }
      if (back === (method === 'log') && cut < 8 && !recovered) {
        box(-4.91+cut*1.2,0.24,z-0.07,0.09,0.91,1.88,colors.mark);
      }
    }
    return faces;
  }

  function drawingSurface(canvas) {
    const gl = canvas.getContext('webgl', { alpha: false, antialias: true });
    if (gl) {
      const program = gl.createProgram();
      if (!program) return null;
      for (const [kind, source] of [
        [gl.VERTEX_SHADER,'attribute vec2 pos; attribute vec3 color; varying lowp vec3 ink; void main(){gl_Position=vec4(pos,0.,1.);ink=color;}'],
        [gl.FRAGMENT_SHADER,'precision mediump float; varying lowp vec3 ink; void main(){gl_FragColor=vec4(ink,1.);}']
      ]) {
        const shader = gl.createShader(kind);
        if (!shader) { gl.deleteProgram(program); return null; }
        gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(program, shader); gl.deleteShader(shader);
      }
      gl.linkProgram(program);
      if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
        gl.useProgram(program);
        const buffer = gl.createBuffer();
        if (!buffer) { gl.deleteProgram(program); return null; }
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        for (const [name, size, offset] of [['pos',2,0],['color',3,8]]) {
          const attr = gl.getAttribLocation(program, name);
          gl.enableVertexAttribArray(attr); gl.vertexAttribPointer(attr,size,gl.FLOAT,false,20,offset);
        }
        canvas.dataset.renderer = 'webgl';
        return faces => {
          const data = new Float32Array(faces.length * 30);
          let k = 0;
          for (const {points, color} of faces) {
            for (const n of [0,1,2,0,2,3]) {
              data[k++] = 2*points[n][0]/canvas.width-1; data[k++] = 1-2*points[n][1]/canvas.height;
              for (const c of color) data[k++] = c;
            }
          }
          gl.viewport(0,0,canvas.width,canvas.height); gl.clearColor(250/255,248/255,244/255,1); gl.clear(gl.COLOR_BUFFER_BIT);
          gl.bufferData(gl.ARRAY_BUFFER,data,gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLES,0,data.length/5);
        };
      }
      gl.deleteProgram(program);
      return null;
    }
    return canvasSurface(canvas);
  }

  function canvasSurface(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    canvas.dataset.renderer = '2d';
    return faces => {
      ctx.fillStyle = '#FAF8F4'; ctx.fillRect(0,0,canvas.width,canvas.height);
      for (const { points,color } of faces) {
        ctx.beginPath(); ctx.moveTo(...points[0]); for (const p of points.slice(1)) ctx.lineTo(...p);
        ctx.closePath(); ctx.fillStyle = 'rgb('+color.map(v=>Math.round(v*255)).join(',')+')'; ctx.fill();
      }
    };
  }

  function start(root) {
    root.insertAdjacentHTML('beforeend', `
      <div class="rs-plate">
        <div class="rs-plaque"><span data-back>Back · saved spare</span><span data-front>Front · main copy</span></div>
        <canvas aria-label="Two trays of eight bytes. The copy contents and check numbers appear below."></canvas>
        <div class="rs-key"><span><i></i>Earlier byte</span><span><i></i>New byte</span><span><i></i>Cut in write</span><span data-finish-key hidden><i></i>New entry’s finish mark</span></div>
      </div>
      <div class="rs-controls">
        <label>Saving method<select class="rs-method"><option value="double">Double-write · save a spare first</option><option value="log">Log · add an entry at the end</option></select></label>
        <label class="rs-cut-label"><span>Stop writing after <output class="rs-count"></output></span><input class="rs-cut" type="range" min="0" max="8" value="4"></label>
        <button class="rs-restart" type="button">Restart and recover</button>
      </div>
      <p class="rs-check" data-check></p>
      <div class="rs-result" role="status" aria-live="polite"><strong data-result></strong><p data-why></p></div>
      <details class="rs-detail"><summary>Inspect the bytes and check numbers</summary>
        <p>A byte is one small unit of stored data. Each letter or space here takes one byte. A sector is a fixed-size area on disk. An interrupted update can leave old and new bytes in the same sector. This is a torn sector. Our front tray shows eight bytes from it in the double-write model.</p>
        <p>A checksum is a number calculated from the data. CRC32 is the rule used here to calculate it. Compare the number read back with the number saved for the finished entry.</p>
        <dl><div><dt data-primary></dt><dd data-home></dd></div><div><dt data-secondary></dt><dd data-spare></dd></div><div><dt>CRC32 of bytes read</dt><dd data-crc></dd></div><div><dt>Expected CRC32</dt><dd data-expected></dd></div></dl>
      </details>`);
    let canvas = root.querySelector('canvas');
    const method = root.querySelector('.rs-method'), cut = root.querySelector('.rs-cut');
    const recover = root.querySelector('.rs-restart');
    const put = (key, value) => { root.querySelector('[data-'+key+']').textContent = value; };
    let paint = drawingSurface(canvas), recovered = false, frame = 0, started = null;

    function fallback(old) {
      const fresh = document.createElement('canvas');
      fresh.setAttribute('aria-label', old.getAttribute('aria-label'));
      old.replaceWith(fresh); canvas = fresh;
      paint = canvasSurface(fresh);
    }
    if (!paint) fallback(canvas);
    canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); fallback(canvas); draw(); });

    function draw(time = 0) {
      if (!paint) return;
      const width = Math.max(1,Math.round(canvas.clientWidth * Math.min(devicePixelRatio || 1,2)));
      const height = Math.max(1,Math.round(canvas.clientHeight * Math.min(devicePixelRatio || 1,2)));
      if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
      const progress = started === null ? 1 : Math.min(1,Math.max(0,(time-started)/380));
      const faces = makeScene(method.value,+cut.value,recovered,Math.sin(Math.PI*progress));
      const scale = Math.min(width / 15.3,height / 6.6);
      for (const face of faces) {
        for (const point of face.points) {
          point[0] = width*0.475+point[0]*scale; point[1] = height*0.61+point[1]*scale;
        }
      }
      paint(faces);
      if (progress < 1) frame = requestAnimationFrame(draw);
      else started = null;
    }
    function updateView() {
      const log = method.value === 'log';
      root.querySelector('[data-finish-key]').hidden = !log;
      cut.max = log ? 9 : 8;
      const count = +cut.value;
      const state = snapshot(method.value, count);
      const progress = count === 9 ? '8 bytes + finish mark' : count+' of 8 bytes';
      root.querySelector('.rs-count').textContent = progress; cut.setAttribute('aria-valuetext',progress);
      put('back',log ? 'Back · new entry' : 'Back · saved spare'); put('front',log ? 'Front · earlier entry' : 'Front · main copy');
      put('primary',log ? 'Earlier entry' : 'Main copy'); put('secondary',log ? 'New entry' : 'Saved spare');
      const homeRead = !log && recovered ? update : state.primary;
      put('home',homeRead); put('spare',state.secondary || '(empty)'); put('crc',crc32(log ? state.read : homeRead)); put('expected',crc32(update));
      const bytesRead = log ? state.read : homeRead;
      const check = bytesRead.length < 8 ? 'Short entry' : crc32(bytesRead) === crc32(update) ? 'Check matches' : 'Check differs';
      put('check',check+' · '+(log ? 'New entry' : 'Main copy')+' reads “'+(bytesRead || 'empty')+'”.');
      put('result',recovered ? state.outcome+' Read “'+state.value+'”.' : 'What will the sign say after restart?');
      const interrupted = log ? 'The earlier entry stays in place. The new entry grows at the end. Only a finish mark makes it count.' :
        'A complete spare sits behind the main copy. The front row shows how far the new name reached.';
      put('why',recovered ? state.why : interrupted);
      recover.textContent = recovered ? 'Inspect the cut again' : 'Restart and recover';
      cancelAnimationFrame(frame); draw(performance.now());
    }
    function change() { recovered = false; started = null; updateView(); }
    method.addEventListener('change', change); cut.addEventListener('input',change);
    recover.addEventListener('click',() => {
      recovered = !recovered;
      started = recovered && method.value === 'double' && !matchMedia('(prefers-reduced-motion: reduce)').matches ? performance.now() : null;
      updateView();
    });
    new ResizeObserver(() => { if (started === null) draw(); }).observe(root.querySelector('.rs-plate'));
    updateView();
  }
  for (const root of document.querySelectorAll('[data-recovery-stage]')) start(root);
})();
