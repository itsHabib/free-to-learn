/* Linear polarization uses twice the optical angle on the Bloch sphere.
   The fixed channel prepares and reads H/V. Eve optionally measures and resends. */
(() => {
  const canvas = document.querySelector('#photon-view');
  if (!canvas) return;

  const bit = document.querySelector('#photon-bit');
  const eve = document.querySelector('#photon-eve');
  const send = document.querySelector('#photon-send');
  const report = document.querySelector('#photon-result');
  const labels = document.querySelectorAll('.photon-labels span');
  const tau = Math.PI * 2;
  const width = 8.4;
  const centers = [-2.8, 0, 2.8];
  const radius = .86;
  const height = .12;
  const jade = [.05, .38, .29];
  const amber = [.70, .33, .10];
  const ink = [.16, .30, .25];
  const meshColor = [.51, .64, .55];
  const stone = [.60, .67, .58];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let sample = null;
  let frame = 0;
  let phase = -1;
  let start = 0;

  // Orthographic view. The front hemisphere faces positive depth.
  function turn([x, y, z]) {
    return [.924 * x - .383 * y,
      -.146 * x - .351 * y + .925 * z,
      .354 * x + .855 * y + .380 * z];
  }
  function point(cx, lon, lat) {
    const n = turn([Math.cos(lon) * Math.cos(lat), Math.sin(lon) * Math.cos(lat), Math.sin(lat)]);
    const light = .34 + .23 * Math.max(0, -.4*n[0] + .67*n[1] + .62*n[2]);
    return { p: [cx + radius*n[0], height + radius*n[1], radius*n[2]],
      c: [.44 + light*.73, .57 + light*.65, .51 + light*.68] };
  }
  function makeScene() {
    const faces = [], lines = [];
    const face = (a,b,c,color) => faces.push([[a,color], [b,color], [c,color]]);
    const line = (a,b,color) => lines.push([[a,color], [b,color]]);
    const sphere = (cx) => {
      for (let i = 0; i < 28; i++) {
        for (let j = 0; j < 18; j++) {
          const a = point(cx, i*tau/28, j*Math.PI/18-Math.PI/2);
          const b = point(cx, (i+1)*tau/28, j*Math.PI/18-Math.PI/2);
          const c = point(cx, (i+1)*tau/28, (j+1)*Math.PI/18-Math.PI/2);
          const d = point(cx, i*tau/28, (j+1)*Math.PI/18-Math.PI/2);
          if (a.p[2] < -.20 && c.p[2] < -.20) continue;
          faces.push([[a.p,a.c],[b.p,b.c],[c.p,c.c]], [[a.p,a.c],[c.p,c.c],[d.p,d.c]]);
        }
      }
      const meridian = (t,phi) => point(cx,phi,t).p;
      const parallel = (t,phi) => point(cx,t,phi).p;
      for (const [curve, angles] of [[meridian,[0,Math.PI/3,2*Math.PI/3]], [parallel,[-Math.PI/4,0,Math.PI/4]]]) {
        for (const angle of angles) {
          for (let k=0; k<80; k++) {
            const a = curve(k*tau/80,angle), b = curve((k+1)*tau/80,angle);
            if (a[2] < .01 || b[2] < .01) continue;
            line([a[0],a[1],a[2]+.012], [b[0],b[1],b[2]+.012], meshColor);
          }
        }
      }
    };
    function disc(cx,cy,rx,ry,z,color) {
      for (let i=0; i<48; i++) {
        const a = tau*i/48, b = tau*(i+1)/48;
        face([cx,cy,z], [cx+rx*Math.cos(a),cy+ry*Math.sin(a),z], [cx+rx*Math.cos(b),cy+ry*Math.sin(b),z],color);
      }
    }
    function shaft(a,b,thick,color,arrow) {
      const dx=b[0]-a[0], dy=b[1]-a[1], len=Math.hypot(dx,dy);
      const u=dx/len, v=dy/len, z=2;
      const head=arrow ? .19 : 0;
      const corner=(end,side) => [a[0]+u*end-v*side, a[1]+v*end+u*side, z];
      const p=corner(0,-thick), q=corner(0,thick), r=corner(len-head,thick), s=corner(len-head,-thick);
      face(p,q,r,color); face(p,r,s,color);
      if (arrow) face(corner(len-head,-.10),corner(len-head,.10),corner(len,0),color);
    }
    // The rail underneath the spheres marks the photon's path through the apparatus.
    const rail = [centers[0], -.99, -1.2], far = [centers[2], -.99, -1.2];
    line(rail,far,stone);
    for (const cx of centers) {
      disc(cx,-.87,.65,.14,-1.3,[.83,.85,.79]);
      disc(cx,-.83,.57,.12,-1.1,stone);
      disc(cx,-.79,.57,.12,-1,[.82,.86,.79]);
    }
    for (const [i,cx] of centers.entries()) {
      const color = i===1 ? amber : jade;
      const bypass = i===1 && eve.value==='off';
      if (bypass) continue;
      sphere(cx);
      const axis = turn(i===1 && eve.value==='diagonal' ? [1,0,0] : [0,0,1]);
      const a=[cx-radius*axis[0], height-radius*axis[1],1.8];
      const b=[cx+radius*axis[0], height+radius*axis[1],1.8];
      line(a,b,ink);
      disc(a[0],a[1],.048,.048,1.85,ink);
      disc(b[0],b[1],.048,.048,1.85,ink);
      const value = i===0 ? Number(bit.value) : sample && phase>=i ? (i===1 ? sample.middle : sample.end) : null;
      if (value!==null) {
        shaft([cx,height],value ? a : b,.037,color,true);
        disc(cx,height,.069,.069,2.1,color);
      }
    }
    return {faces,lines};
  }

  function webGL(view) {
    const gl=view.getContext('webgl',{alpha:true,antialias:true});
    if (!gl) return null;
    const program=gl.createProgram();
    function attach(type,source) {
      const shader=gl.createShader(type);
      gl.shaderSource(shader,source); gl.compileShader(shader);
      if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) return false;
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
      return true;
    }
    const vertex = 'attribute vec3 pos,col; uniform vec2 scale,offset; varying vec3 tint; void main(){gl_Position=vec4((pos.xy+offset)*scale,-pos.z*.2,1.);tint=col;}';
    const fragment = 'precision mediump float; varying vec3 tint; void main(){gl_FragColor=vec4(tint,1.);}';
    if (!attach(gl.VERTEX_SHADER,vertex) || !attach(gl.FRAGMENT_SHADER,fragment)) return null;
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) return null;
    gl.useProgram(program);
    const buffer=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    for (const [name,start] of [['pos',0],['col',12]]) {
      const loc=gl.getAttribLocation(program,name);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc,3,gl.FLOAT,false,24,start);
    }
    const scale=gl.getUniformLocation(program,'scale'), offset=gl.getUniformLocation(program,'offset');
    gl.clearColor(0,0,0,0);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    let faces=0,lines=0,bead=0;
    return {
      update(scene) {
        const data=[];
        for (const vertices of [...scene.faces,...scene.lines]) {
          for (const [p,c] of vertices) data.push(...p,...c);
        }
        faces=scene.faces.length*3; lines=scene.lines.length*2;
        for (let k=0;k<28;k++) {
          for (const a of [null,tau*k/28,tau*(k+1)/28]) {
            data.push(a===null ? 0 : .082*Math.cos(a),a===null ? 0 : .082*Math.sin(a),2.2,...amber);
          }
        }
        bead=28*3;
        gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
      },
      draw(x) {
        gl.viewport(0,0,view.width,view.height);
        gl.uniform2f(scale,2/width,2*view.width/(width*view.height));
        gl.uniform2f(offset,0,0);
        gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLES,0,faces);
        gl.drawArrays(gl.LINES,faces,lines);
        if (x===null) return;
        gl.uniform2f(offset,x,-.99);
        gl.drawArrays(gl.TRIANGLES,faces+lines,bead);
      }
    };
  }

  function canvas2D(view) {
    const ctx=view.getContext('2d');
    const still=document.createElement('canvas');
    const g=still.getContext('2d');
    function scaleToWorld(context) {
      const scale=view.width/width;
      context.setTransform(scale,0,0,-scale,view.width/2,view.height/2);
    }
    return {
      update(scene) {
        still.width=view.width; still.height=view.height;
        scaleToWorld(g);
        // Paint the same projected geometry back to front once per changed setting.
        const depth = shape => shape.reduce((sum,[p])=>sum+p[2],0)/shape.length;
        const shapes=[...scene.faces,...scene.lines].map(shape=>({shape,z:depth(shape)})).sort((a,b)=>a.z-b.z);
        for (const {shape} of shapes) {
          const color=shape[0][1].map((_,k)=>Math.round(255*shape.reduce((sum,[,c])=>sum+c[k],0)/shape.length));
          g.strokeStyle=g.fillStyle='rgb('+color.join(',')+')';
          g.beginPath();
          shape.forEach(([p],i)=>i===0 ? g.moveTo(p[0],p[1]) : g.lineTo(p[0],p[1]));
          if (shape.length===3) {g.closePath();g.fill();}
          g.lineWidth=(shape.length===3 ? .6 : 1)*width/view.width;
          g.stroke();
        }
      },
      draw(x) {
        ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,view.width,view.height);
        ctx.drawImage(still,0,0);
        if (x===null) return;
        scaleToWorld(ctx);
        ctx.beginPath();ctx.arc(x,-.99,.082,0,tau);ctx.fillStyle='#b3561a';ctx.fill();
      }
    };
  }

  let view=canvas, renderer=webGL(view);
  function fallback() {
    // A canvas with a lost WebGL context cannot also acquire a 2D context.
    const fresh=view.cloneNode(false);
    view.replaceWith(fresh);
    view=fresh;
    renderer=canvas2D(view);
    view.dataset.renderer='canvas2d';
  }
  if (renderer) {
    view.dataset.renderer='webgl';
    view.addEventListener('webglcontextlost', event=>{
      event.preventDefault(); fallback(); refresh();
    },{once:true});
  } else fallback();

  function refresh() {
    const rect=view.getBoundingClientRect();
    const dpr=Math.min(window.devicePixelRatio || 1,2);
    const w=Math.max(1,Math.round(rect.width*dpr)), h=Math.max(1,Math.round(rect.height*dpr));
    if (w!==view.width || h!==view.height) {view.width=w; view.height=h;}
    renderer.update(makeScene());
    renderer.draw(null);
  }
  function reset() {
    cancelAnimationFrame(frame);
    phase=-1; sample=null;
    labels[1].textContent=eve.value==='off' ? 'Eve · bypassed' : 'Eve · intercepts';
    const message='Ready to send '+bit.value+'. Will Bob read the same bit'+(eve.value==='off' ? ' on a direct link?' : ' if Eve measures first?');
    report.textContent=message;
    view.setAttribute('aria-label',message+' The three stations run from Alice to Eve to Bob.');
    refresh();
  }
  function finish() {
    phase=2; refresh();
    const mid=eve.value==='off' ? 'Eve let it pass.' : 'Eve measured '+(eve.value==='diagonal' ? ['the +45° diagonal (tilted up from horizontal)','the −45° diagonal (tilted down from horizontal)'][sample.middle] : ['horizontal','vertical'][sample.middle])+' and sent that state.';
    const odds=eve.value==='diagonal' ? 'With Eve’s basis turned, Bob has a 50% chance of a mismatch on each send.' : 'Bob measures in the same basis as the state he receives, so the mismatch chance is 0%.';
    const result='Alice sent '+bit.value+'. '+mid+' Bob read '+sample.end+'. '+odds;
    report.textContent=result;view.setAttribute('aria-label',result);
  }
  function travel(now) {
    const t=Math.min(1,(now-start)/900);
    const step=t<.5 ? 0 : 1;
    if (step!==phase) {phase=step;refresh();}
    if (t>=1) {finish();return;}
    renderer.draw(centers[0]+(centers[2]-centers[0])*t);
    frame=requestAnimationFrame(travel);
  }
  function transmit() {
    cancelAnimationFrame(frame);
    const value=Number(bit.value);
    // A 45-degree polarizer gives either outcome with probability cos²(45°)=1/2.
    const randomBit=()=>Math.random()<.5 ? 0 : 1;
    sample=eve.value==='diagonal' ? {middle:randomBit(),end:randomBit()} : {middle:value,end:value};
    phase=0;
    if (reduced.matches) {finish();return;}
    report.textContent='Photon in transit.';
    refresh();
    start=performance.now();frame=requestAnimationFrame(travel);
  }
  bit.addEventListener('change',reset);eve.addEventListener('change',reset);
  send.addEventListener('click',transmit);
  window.addEventListener('resize',refresh);
  reset();
})();
