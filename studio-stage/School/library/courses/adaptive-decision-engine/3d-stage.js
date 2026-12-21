// The two rows are crew conditions. The two columns are possible paths.
// Both renderers consume the same world-space faces, ordered back to front.
(() => {
  const stage = document.querySelector('[data-beacon-stage]');
  if (!stage) return;

  const teams = ['Rested', 'Tired'];
  const paths = ['Ridge', 'Marsh'];
  const seeds = [[ [15, 18], [2, 5] ], [ [5, 16], [4, 6] ]];
  const chances = [[.83, .54], [.30, .72]];
  const colors = [
    ['#307968', '#236151', '#6aa691'],
    ['#ba7b43', '#995f30', '#dcab74']
  ];
  const teamSelect = stage.querySelector('select');
  const result = stage.querySelector('[role=status]');
  const floodButton = stage.querySelector('[data-trip=flood]');
  const percent = n => Math.round(n * 100) + '%';

  function createRecords() {
    return seeds.map(row => row.map(([wins, trips]) => ({
      // Interleave successes and failures so the rolling window can drop old trips.
      trips: Array.from({length: trips}, (_, i) =>
        Math.floor((i + 1) * wins / trips) > Math.floor(i * wins / trips)),
      firstTrips: trips
    })));
  }

  function estimate(trips) {
    const n = trips.length;
    const wins = trips.filter(Boolean).length;
    const rate = wins / n;
    const z = 1.96;
    const scale = 1 + z * z / n;
    const center = (rate + z * z / (2 * n)) / scale;
    const half = z * Math.sqrt(rate * (1 - rate) / n + z * z / (4 * n * n)) / scale;
    return {rate, lo: Math.max(0, center - half), hi: Math.min(1, center + half), wins, n};
  }

  function recent(record) { return estimate(record.trips.slice(-24)); }
  function detectDrift(record) {
    if (record.trips.length - record.firstTrips < 12) return 'Compare again after 12 new trips on this path for this crew.';
    const before = estimate(record.trips.slice(0, record.firstTrips));
    const after = estimate(record.trips.slice(-12));
    const apart = after.hi < before.lo || before.hi < after.lo;
    return (apart ? 'Drift warning: the ranges have separated.' : 'The ranges still overlap.') +
      ' Original trips: ' + percent(before.lo) + '–' + percent(before.hi) +
      '. Latest 12: ' + percent(after.lo) + '–' + percent(after.hi) + '.';
  }

  // A per-path draw index makes side-by-side replays compare the same trips.
  function draw(team, path, index) {
    let bits = Math.imul(index + 1 + 313 * team + 997 * path, 0x9e3779b1);
    bits = Math.imul(bits ^ bits >>> 16, 0x21f0aaad);
    bits = Math.imul(bits ^ bits >>> 15, 0x735a2d97);
    return ((bits ^ bits >>> 15) >>> 0) / 4294967296;
  }

  let records = createRecords();
  let flooded = false;
  const crew = () => teamSelect.selectedIndex;
  const measures = () => records.flatMap(row => row.map(recent));

  function updateReadings() {
    records[crew()].forEach((record, path) => {
      const m = recent(record);
      stage.querySelector('[data-reading=' + paths[path].toLowerCase() + ']').textContent =
        m.wins + ' of ' + m.n + ' trips brought fuel home (' + percent(m.rate) + '). Range ' +
        percent(m.lo) + '–' + percent(m.hi) + '.';
    });
    floodButton.disabled = flooded;
  }

  const point = (x, y, z) => [x, y, z];
  function project([x, y, z]) {
    return [.47 + .164 * x - .096 * z, .66 + .061 * x + .122 * z - .435 * y];
  }
  function scene(ms) {
    const faces = [];
    function tile(x0, x1, z0, z1, y, color) {
      faces.push({color, corners: [point(x0,y,z0), point(x1,y,z0), point(x1,y,z1), point(x0,y,z1)]});
    }
    function box(x, z, wx, wz, bottom, top, palette) {
      const [l,r,b,f] = [x-wx, x+wx, z-wz, z+wz];
      faces.push({color: palette[0], corners: [point(l,bottom,f),point(r,bottom,f),point(r,top,f),point(l,top,f)]});
      faces.push({color: palette[1], corners: [point(r,bottom,b),point(r,top,b),point(r,top,f),point(r,bottom,f)]});
      tile(l,r,b,f,top,palette[2]);
    }
    box(0,0,1.56,1.13,-.04,0,['#d4cdbd','#c6beac','#eae5d9']);
    for (let team=0;team<2;team++) {
      const z = team === 0 ? -.58 : .58;
      tile(-1.52,1.52,z-.50,z+.50,.003,team===crew() ? '#e2e9df' : '#efebe2');
    }
    for (const x of [-1.48,0,1.48]) tile(x-.008,x+.008,-1.04,1.04,.005,'#c4c5b6');
    const ink=['#33473c','#33473c','#536151'];
    for (let team=0;team<2;team++) {
      for (let path=0;path<2;path++) {
        const x=path===0 ? -.86 : .86;
        const z=team===0 ? -.58 : .58;
        const m=ms[team*2+path];
        box(x,z,.20,.18,.007,Math.max(.008,m.rate),colors[path]);
        // Put the interval beside the observed rate so both ends stay visible.
        const stem=x+.38;
        box(stem,z,.014,.014,m.lo,m.hi,ink);
        for (const y of [m.lo,m.hi]) box(stem,z,.082,.018,y-.006,y+.006,ink);
      }
    }
    return faces;
  }

  function webgl(canvas) {
    const gl = canvas.getContext('webgl', {alpha: false, antialias: true});
    if (!gl) return null;
    function compile(type, src) {
      const shader=gl.createShader(type);
      gl.shaderSource(shader,src);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      return shader;
    }
    const program=gl.createProgram();
    gl.attachShader(program,compile(gl.VERTEX_SHADER,`
      attribute vec3 aPoint;
      attribute vec3 aColor;
      varying lowp vec3 tint;
      void main() {
        vec2 uv = vec2(0.47 + dot(aPoint, vec3(0.164, 0.0, -0.096)),
                       0.66 + dot(aPoint, vec3(0.061, -0.435, 0.122)));
        gl_Position = vec4(uv * vec2(2.0, -2.0) + vec2(-1.0, 1.0), 0.0, 1.0);
        tint = aColor;
      }`));
    gl.attachShader(program,compile(gl.FRAGMENT_SHADER,`
      precision mediump float;
      varying lowp vec3 tint;
      void main() { gl_FragColor = vec4(tint, 1.0); }`));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    for (const [name,offset] of [['aPoint',0],['aColor',12]]) {
      const id=gl.getAttribLocation(program,name);
      gl.enableVertexAttribArray(id);
      gl.vertexAttribPointer(id,3,gl.FLOAT,false,24,offset);
    }
    return faces => {
      const data = new Float32Array(faces.length * 36);
      let i=0;
      for (const {corners,color} of faces) {
        const rgb=parseInt(color.slice(1),16);
        const tint=[(rgb>>16)/255,((rgb>>8)&255)/255,(rgb&255)/255];
        for (const j of [0,1,2,0,2,3]) {
          data.set(corners[j],i);
          data.set(tint,i+3);
          i+=6;
        }
      }
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clearColor(245/255,242/255,235/255,1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bufferData(gl.ARRAY_BUFFER,data,gl.DYNAMIC_DRAW);
      gl.drawArrays(gl.TRIANGLES,0,data.length/6);
    };
  }

  function flat(canvas) {
    const ctx=canvas.getContext('2d');
    if (!ctx) return () => {};
    return faces => {
      ctx.clearRect(0,0,canvas.width,canvas.height);
      for (const {corners,color} of faces) {
        ctx.fillStyle=color;
        ctx.beginPath();
        corners.forEach((p,i) => {
          const [u,v]=project(p);
          if (i) ctx.lineTo(u*canvas.width,v*canvas.height);
          else ctx.moveTo(u*canvas.width,v*canvas.height);
        });
        ctx.closePath();
        ctx.fill();
      }
    };
  }

  const plot=stage.querySelector('.trip-plot');
  let canvas=plot.querySelector('canvas');
  let paint;
  function fallback() {
    const fresh=canvas.cloneNode(false);
    canvas.replaceWith(fresh);
    canvas=fresh;
    paint=flat(fresh);
    plot.dataset.renderer='canvas2d';
    if (typeof drawFrame === 'function') requestAnimationFrame(drawFrame);
  }
  try { paint=webgl(canvas); } catch { /* The full chart is available in 2D. */ }
  if (paint) {
    plot.dataset.renderer='webgl';
    canvas.addEventListener('webglcontextlost', e => {e.preventDefault(); fallback();}, {once:true});
  } else fallback();

  const labels=document.createElement('canvas');
  labels.setAttribute('aria-hidden','true');
  labels.className='trip-labels';
  plot.append(labels);
  const text=labels.getContext('2d');
  function labelAxes() {
    if (!text) return;
    const w=labels.width, h=labels.height;
    const size=Math.max(10,Math.min(15,plot.clientWidth*.035)) * w / plot.clientWidth;
    text.clearRect(0,0,w,h);
    text.textBaseline='middle';
    function label(word,p,align,weight) {
      const [u,v]=project(p);
      text.font=weight+' '+size+'px system-ui, sans-serif';
      text.fillStyle='#34473e';
      text.textAlign=align;
      text.fillText(word,u*w,v*h);
    }
    paths.forEach((name,i)=>label(name,point(i===0 ? -.86 : .86,-.12,1.38),'center','650'));
    teams.forEach((name,i)=>label(name,point(1.65,-.04,i===0 ? -.58 : .58),'left',i===crew()?'750':'500'));
  }

  let previous=measures(), target=previous, showing=previous, start=0, frame=0;
  function drawFrame(time) {
    frame=0;
    if (!plot.clientWidth || !plot.clientHeight) return;
    const ratio=Math.min(devicePixelRatio || 1,2);
    const w=Math.round(plot.clientWidth*ratio), h=Math.round(plot.clientHeight*ratio);
    for (const c of [canvas,labels]) {
      if (c.width!==w) c.width=w;
      if (c.height!==h) c.height=h;
    }
    const t=start===0 ? 1 : Math.min(1,(time-start)/340);
    const blend=1-(1-t)**3;
    showing=target.map((m,i) => {
      const n=previous[i];
      return {rate:n.rate+(m.rate-n.rate)*blend,lo:n.lo+(m.lo-n.lo)*blend,hi:n.hi+(m.hi-n.hi)*blend};
    });
    paint(scene(showing));
    labelAxes();
    if (t<1) frame=requestAnimationFrame(drawFrame);
  }
  function redraw(animate) {
    previous=showing;
    target=measures();
    start=animate && !matchMedia('(prefers-reduced-motion: reduce)').matches ? performance.now() : 0;
    if (!frame) frame=requestAnimationFrame(drawFrame);
  }

  stage.addEventListener('click', event => {
    const action=event.target.closest('button[data-trip]')?.dataset.trip;
    if (!action) return;
    if (action==='reset') {
      records=createRecords();
      flooded=false;
      teamSelect.selectedIndex=0;
      result.textContent='Original trip records restored. Both paths are dry.';
    } else if (action==='flood') {
      flooded=true;
      result.textContent='The ridge is flooded. The posts still show completed trips. Send crews to see what changes.';
    } else {
      const team=crew(), row=records[team];
      const leader=recent(row[0]).rate>=recent(row[1]).rate ? 0 : 1;
      const path=action==='explore' ? 1-leader : leader;
      const record=row[path];
      const chance=flooded && path===0 ? .08 : chances[team][path];
      let wins=0;
      for (let i=0;i<6;i++) {
        const win=draw(team,path,record.trips.length-record.firstTrips)<chance;
        record.trips.push(win);
        if (win) wins++;
      }
      result.textContent=teams[team]+' crews took the '+paths[path].toLowerCase()+'. '+wins+
        ' of these 6 brought fuel home. '+detectDrift(record);
    }
    updateReadings();
    redraw(true);
  });
  teamSelect.addEventListener('change', () => {
    result.textContent='Showing '+teams[crew()].toLowerCase()+' crews. Choose how to send the next six.';
    updateReadings();
    redraw(false);
  });
  new ResizeObserver(() => redraw(false)).observe(plot);
  updateReadings();
  redraw(false);
})();
