// A tiny tabletop for the two examples. Coordinates are in display units.
// x points right, y up, z out of the display. Static mesh, draw on demand.
const Stage = (() => {
  const tau = 2 * Math.PI,
    radians = (n) => (n * tau) / 360;
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const unit = (a) => mul(a, 1 / (Math.sqrt(dot(a, a)) || 1));
  const cross = ([x, y, z], [a, b, c]) => [
    y * c - z * b,
    z * a - x * c,
    x * b - y * a,
  ];
  const rgb = (hex) =>
    [0, 2, 4].map((k) => parseInt(hex.slice(k, k + 2), 16) / 255);

  // Rotations in degrees, applied about local x, then y, then z.
  function turn([a = 0, b = 0, c = 0] = []) {
    const [sx, sy, sz] = [a, b, c].map((v) => Math.sin(radians(v)));
    const [cx, cy, cz] = [a, b, c].map((v) => Math.cos(radians(v)));
    return ([x, y, z]) => {
      [y, z] = [y * cx - z * sx, y * sx + z * cx];
      [x, z] = [x * cy + z * sy, z * cy - x * sy];
      return [x * cz - y * sz, x * sz + y * cz, z];
    };
  }
  function mesh() {
    const points = [],
      faces = [];
    let move = (v) => v,
      aim = (v) => v;
    function group(at, angles, make) {
      const shift = move,
        normal = aim,
        spin = turn(angles);
      move = (p) => shift(add(at, spin(p)));
      aim = (n) => normal(spin(n));
      make();
      move = shift;
      aim = normal;
    }
    function patch(u, v, center, color, angles, shine, sample) {
      const spin = turn(angles),
        ink = rgb(color);
      for (let i = 0; i <= u; i++)
        for (let j = 0; j <= v; j++) {
          const [p, n] = sample(i / u, j / v);
          const k =
            points.push([
              ...move(add(center, spin(p))),
              ...aim(spin(n)),
              ...ink,
              shine,
            ]) - 1;
          if (i * j) faces.push(k - v - 2, k - v - 1, k, k - v - 2, k, k - 1);
        }
    }
    // shine < 0 makes an illuminated surface, e.g. a pixel on the face.
    function oval(at, size, color, angles = [], shine = 0.35, n = 16) {
      patch(n, Math.ceil(n * 0.65), at, color, angles, shine, (u, v) => {
        const a = u * tau,
          e = (v - 0.5) * Math.PI;
        const s = [
          Math.cos(a) * Math.cos(e),
          Math.sin(e),
          Math.sin(a) * Math.cos(e),
        ];
        return [
          s.map((x, i) => x * size[i]),
          unit(s.map((x, i) => x / size[i])),
        ];
      });
    }

    function box(
      at,
      size,
      color,
      radius = 0.04,
      angles = [],
      shine = 0.35,
      n = 4,
    ) {
      const h = mul(size, 0.5),
        r = Math.min(...h, radius);
      // Allocate segments to the rounded edge. A large flat face only needs two ends.
      function edge(axis, t) {
        const k = t * (2 * n + 1),
          side = k < n + 0.5 ? -1 : 1;
        return side * (h[axis] - (r * Math.min(k, 2 * n + 1 - k)) / n);
      }
      for (let axis = 0; axis < 3; axis++)
        for (const sign of [-1, 1]) {
          const x = (axis + 1) % 3,
            y = (axis + 2) % 3;
          patch(n * 2 + 1, n * 2 + 1, at, color, angles, shine, (u, v) => {
            const p = [];
            p[axis] = sign * h[axis];
            p[x] = edge(x, u);
            p[y] = edge(y, v);
            const q = p.map((k, i) =>
              Math.max(-h[i] + r, Math.min(k, h[i] - r)),
            );
            const normal = unit(add(p, mul(q, -1)));
            return [add(q, mul(normal, r)), normal];
          });
        }
    }
    function cylinder(
      at,
      r,
      height,
      color,
      angles = [],
      shine = 0.36,
      n = 36,
      top = r,
    ) {
      const side = (a, d, y) => [Math.sin(a) * d, y, Math.cos(a) * d];
      patch(n, 1, at, color, angles, shine, (u, v) => [
        side(u * tau, r + (top - r) * v, (v - 0.5) * height),
        unit(side(u * tau, height, r - top)),
      ]);
      for (const end of [-1, 1])
        patch(n, 1, at, color, angles, shine, (u, v) => [
          side(u * tau, (end > 0 ? top : r) * v, height * 0.5 * end),
          [0, end, 0],
        ]);
    }
    function hoop(at, r, width, color, angles = [], shine = 0.65, n = 48) {
      patch(n, 10, at, color, angles, shine, (u, v) => {
        const edge = [Math.sin(u * tau), 0, Math.cos(u * tau)];
        const normal = add(mul(edge, Math.cos(v * tau)), [
          0,
          Math.sin(v * tau),
          0,
        ]);
        return [add(mul(edge, r), mul(normal, width)), normal];
      });
    }
    return { points, faces, group, oval, box, cylinder, hoop };
  }

  function camera({ eye, target, fov }) {
    const back = unit(add(eye, mul(target, -1)));
    const right = unit(cross([0, 1, 0], back));
    const up = cross(back, right);
    return { eye, right, up, back, lens: 1 / Math.tan(radians(fov / 2)) };
  }

  const vert = `
    precision mediump float;
    attribute vec3 point, normal, color;
    attribute float gloss;
    uniform vec3 eye, right, up, back;
    uniform float lens, aspect;
    varying vec3 face, tint, viewer;
    varying float coat;
    void main(){
      face=normal; tint=color; coat=gloss;
      vec3 p=point-eye;
      viewer=-p;
      float d=-dot(p,back);
      gl_Position=vec4(lens*dot(p,right)/aspect,lens*dot(p,up),1.02*d-0.808,d);
    }
  `;
  const frag = `
    precision mediump float;
    varying vec3 face, tint, viewer;
    varying float coat;
    uniform vec3 key, bounce;
    uniform float power, fill;
    float shine(vec3 light, vec3 n, vec3 v) {
      float s=max(0.,dot(n,normalize(light+v)));
      return pow(s,48.)+.18*pow(s,9.);
    }
    void main(){
      vec3 n=normalize(face), v=normalize(viewer);
      if(coat<0.){gl_FragColor=vec4(tint,1.);return;}
      float k=max(0.,dot(n,key))*power;
      float f=max(0.,dot(n,bounce))*fill;
      float edge=pow(clamp(1.-dot(n,v),0.,1.),3.);
      float rim=edge*(.12+.5*max(0.,n.y));
      vec3 warm=vec3(1.,.91,.77), cool=vec3(.64,.84,1.);
      vec3 ink=tint*(vec3(.11,.104,.19) + k*warm + f*cool);
      ink+=coat*(shine(key,n,v)*power*warm + shine(bounce,n,v)*fill*cool);
      ink+=rim*vec3(.8,.92,1.);
      gl_FragColor=vec4(ink,1.);
    }
  `;
  function device(gl, { points, faces }) {
    const program = gl.createProgram();
    function shader(type, code) {
      const s = gl.createShader(type);
      gl.shaderSource(s, code);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
        throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(program, s);
    }
    shader(gl.VERTEX_SHADER, vert);
    shader(gl.FRAGMENT_SHADER, frag);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    gl.enable(gl.DEPTH_TEST);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    const data = new Float32Array(faces.length * 10);
    faces.forEach((k, i) => data.set(points[k], 10 * i));
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);

    ["point", "normal", "color", "gloss"].forEach((name, i) => {
      const slot = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(slot);
      gl.vertexAttribPointer(
        slot,
        i === 3 ? 1 : 3,
        gl.FLOAT,
        false,
        40,
        i * 12,
      );
    });
    return (params) => {
      for (const [name, value] of Object.entries(params)) {
        const slot = gl.getUniformLocation(program, name);
        if (typeof value === "number") gl.uniform1f(slot, value);
        else gl.uniform3fv(slot, value);
      }
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, faces.length);
    };
  }

  // When WebGL is off, draw the same objects with a software depth buffer.
  // This preview samples light at the vertices. The GPU samples per pixel.
  function fallback(ctx, { points, faces }) {
    const { width: w, height: h } = ctx.canvas;
    const image = ctx.createImageData(w, h),
      buf = image.data,
      z = new Float32Array(w * h);
    return ({ eye, back, right, up, lens, key, bounce, power, fill }) => {
      buf.fill(0);
      z.fill(0);
      const pixels = points.map((p) => {
        const v = add(eye, mul(p, -1)),
          scale = 1 / dot(v, back);
        const x = w / 2 - (dot(v, right) * scale * lens * h) / 2,
          y = h / 2 + (dot(v, up) * scale * lens * h) / 2;
        const n = p.slice(3, 6),
          color = p.slice(6, 9);
        if (p[9] < 0) return [x, y, scale, ...color];
        const k = power * Math.max(0, dot(n, key)),
          f = fill * Math.max(0, dot(n, bounce));
        const view = unit(v);
        const rim =
          (1 - Math.max(0, dot(n, view))) ** 3 *
          (0.12 + 0.5 * Math.max(0, n[1]));
        const sheen = (light) =>
          Math.max(0, dot(n, unit(add(light, view)))) ** 36;
        const spec = p[9] * (power * sheen(key) + fill * sheen(bounce));
        return [
          x,
          y,
          scale,
          color[0] * (0.11 + k + 0.64 * f) + 0.8 * rim + spec,
          color[1] * (0.104 + 0.91 * k + 0.84 * f) + 0.92 * rim + spec,
          color[2] * (0.19 + 0.77 * k + f) + rim + spec,
        ];
      });

      for (let i = 0; i < faces.length; i += 3) {
        const a = pixels[faces[i]],
          b = pixels[faces[i + 1]],
          c = pixels[faces[i + 2]];
        if (Math.min(a[2], b[2], c[2]) <= 0) continue;
        const dx = b[0] - a[0],
          dy = b[1] - a[1],
          ex = c[0] - a[0],
          ey = c[1] - a[1];
        const area = dx * ey - dy * ex;
        if (Math.abs(area) < 1e-6) continue;
        const left = Math.max(0, Math.ceil(Math.min(a[0], b[0], c[0])));
        const rightmost = Math.min(
          w - 1,
          Math.floor(Math.max(a[0], b[0], c[0])),
        );
        const top = Math.max(0, Math.ceil(Math.min(a[1], b[1], c[1])));
        const bottom = Math.min(h - 1, Math.floor(Math.max(a[1], b[1], c[1])));
        for (let y = top; y <= bottom; y++)
          for (let x = left; x <= rightmost; x++) {
            const u = ((x - a[0]) * ey - (y - a[1]) * ex) / area;
            const v = (dx * (y - a[1]) - dy * (x - a[0])) / area;
            const t = 1 - u - v;
            if (Math.min(t, u, v) < -1e-6) continue;
            const d = t * a[2] + u * b[2] + v * c[2],
              j = x + y * w;
            if (d <= z[j]) continue;
            z[j] = d;
            for (let s = 0; s < 3; s++)
              buf[4 * j + s] =
                255 * (t * a[3 + s] + u * b[3 + s] + v * c[3 + s]);
            buf[j * 4 + 3] = 255;
          }
      }
      ctx.putImageData(image, 0, 0);
    };
  }

  function mount(canvas, scene, refresh) {
    const mode = document.getElementById("renderer");
    let gl;
    try {
      gl = canvas.getContext("webgl", {
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true,
      });
    } catch {
      /* Some browsers disable the graphics device. */
    }
    let gpu, software;
    const spare = document.createElement("canvas");
    function switchToSoftware() {
      if (!software) {
        spare.height = 440;
        spare.width = Math.round((spare.height * canvas.width) / canvas.height);
        spare.setAttribute("aria-hidden", "true");
        canvas.after(spare);
        software = fallback(spare.getContext("2d"), scene);
      }
      gpu = null;
      mode.textContent = "Software preview";
      canvas.style.visibility = "hidden";
      spare.hidden = false;
    }

    function start() {
      if (!gl) return switchToSoftware();
      try {
        gpu = device(gl, scene);
        mode.textContent = "WebGL";
        canvas.style.visibility = "visible";
        spare.hidden = true;
      } catch (error) {
        console.warn("Using a software preview.", error);
        switchToSoftware();
      }
    }
    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      switchToSoftware();
      refresh();
    });
    canvas.addEventListener("webglcontextrestored", () => {
      start();
      refresh();
    });
    start();
    return ({
      eye,
      target,
      fov,
      power,
      fill,
      key = [-1, 0.72, 0.32],
      bounce = [0.94, 0.18, 0.72],
    }) => {
      (gpu || software)({
        ...camera({ eye, target, fov }),
        aspect: canvas.width / canvas.height,
        key: unit(key),
        bounce: unit(bounce),
        power,
        fill,
      });
    };
  }
  return { mesh, mount, radians, camera, add, dot, turn };
})();
