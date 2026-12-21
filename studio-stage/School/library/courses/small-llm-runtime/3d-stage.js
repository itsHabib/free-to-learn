(() => {
  // <stdin>
  var placements = { ordered: [0, 1, 2, 3], scattered: [2, 0, 3, 1] }, query = Array.from({ length: 16 }, (_, i) => ((3 * i + 1) % 11 - 5) / 4);
  function saveList(token, isValue, packed) {
    let scale = isValue ? 0.25 : 0.125, values = Array.from({ length: 16 }, (_, i) => {
      let n = token + 1;
      return ((isValue ? (19 * n + 7 * i + n * i) % 61 : (13 * n + 17 * i + n * i) % 59) - 30) * scale / 4;
    });
    if (!packed) return { values };
    let bytes = new Uint8Array(16 / 2);
    return values.forEach((value, i) => {
      let signed = Math.max(-8, Math.min(7, Math.round(value / scale)));
      bytes[i >> 1] |= (signed & 15) << 4 * (i % 2);
    }), { scale, bytes };
  }
  function signedNibble(bits) {
    return bits >= 8 ? bits - 16 : bits;
  }
  function readList(list) {
    return list.values ? list.values : Array.from({ length: 16 }, (_, i) => {
      let bits = list.bytes[i >> 1] >> i % 2 * 4 & 15;
      return signedNibble(bits) * list.scale;
    });
  }
  function attentionRead(length, layout, format, token) {
    let table = placements[layout], pages = Array.from({ length: 4 }, () => []), packed = format === "int4";
    for (let i2 = 0; i2 < length; i2++)
      pages[table[Math.floor(i2 / 4)]].push({
        key: saveList(i2, !1, packed),
        value: saveList(i2, !0, packed)
      });
    let lookup = (i2) => pages[table[Math.floor(i2 / 4)]][i2 % 4], scores = [], values = [];
    for (let i2 = 0; i2 < length; i2++) {
      let row = lookup(i2), key = readList(row.key);
      scores.push(query.reduce((sum2, q, j) => sum2 + q * key[j], 0) / Math.sqrt(16)), values.push(readList(row.value));
    }
    let largest = Math.max(...scores), weights = scores.map((score) => Math.exp(score - largest)), sum = weights.reduce((a, b) => a + b), first = values.reduce((total, v, i2) => total + weights[i2] / sum * v[0], 0), i = token - 1, page = Math.floor(i / 4);
    return {
      length,
      table,
      token,
      page,
      slot: table[page],
      offset: i % 4,
      first,
      selectedKey: lookup(i).key,
      bytes: length * (packed ? 20 : 64)
    };
  }
  var colors = {
    logical: [0.4, 0.45, 0.54],
    physical: [0.23, 0.5, 0.43],
    amber: [0.99, 0.68, 0.24],
    empty: [0.76, 0.79, 0.73],
    frame: [0.53, 0.61, 0.56],
    trace: [0.43, 0.59, 0.52],
    wire: [0.75, 0.48, 0.15],
    grid: [0.83, 0.86, 0.79],
    pulse: [1, 0.88, 0.52]
  }, PAGE_X = (i) => (i - 1.5) * 2.62, BACK = -2.06, FRONT = 2.06;
  function face(points, rgb, light = 1) {
    return { points, color: rgb.map((v) => Math.min(1, v * light)) };
  }
  function block(list, x, y, z, width, height, depth, color) {
    let lo = x - width / 2, hi = x + width / 2, far = z - depth / 2, near = z + depth / 2, top = y + height, a = [lo, top, far], b = [hi, top, far], c = [hi, top, near], d = [lo, top, near];
    list.push(
      face([a, b, c, d], color, 1.08),
      face([d, c, [hi, y, near], [lo, y, near]], color, 0.79),
      face([a, d, [lo, y, near], [lo, y, far]], color, 0.63)
    );
  }
  function ribbonPoint(from, to, t) {
    let smooth = t * t * (3 - 2 * t);
    return [PAGE_X(from) + (PAGE_X(to) - PAGE_X(from)) * smooth, 0.02, BACK + (FRONT - BACK) * t];
  }
  function ribbon(list, from, to, active) {
    let width = active ? 0.08 : 0.045, color = active ? colors.wire : colors.trace, a = ribbonPoint(from, to, 0);
    for (let j = 1; j <= 20; j++) {
      let b = ribbonPoint(from, to, j / 20), y = active ? 0.04 : 0;
      list.push(face([
        [a[0] - width, y, a[2]],
        [a[0] + width, y, a[2]],
        [b[0] + width, y, b[2]],
        [b[0] - width, y, b[2]]
      ], color)), a = b;
    }
  }
  function pageBlock(list, x, z, occupied, offset, color) {
    block(list, x, 0.09, z, 2.32, 0.22, 1.42, occupied ? colors.frame : colors.empty);
    for (let i = 3; i >= 0; i--) {
      let fill = i === offset ? colors.amber : i < occupied ? color : colors.empty, center = x + (i - 1.5) * 0.54;
      if (block(list, center, 0.32, z, 0.46, i < occupied ? 0.22 : 0.06, 1.06, fill), !(i >= occupied))
        for (let shift of [-0.21, 0.21]) block(list, center, 0.54, z + shift, 0.32, 0.065, 0.27, fill);
    }
  }
  function geometry(state) {
    let faces = [];
    for (let i = -5; i <= 5; i++)
      faces.push(face([
        [i - 9e-3, -0.04, -2.9],
        [i + 9e-3, -0.04, -2.9],
        [i + 9e-3, -0.04, 2.9],
        [i - 9e-3, -0.04, 2.9]
      ], colors.grid));
    for (let z = -3; z <= 3; z++)
      faces.push(face([
        [-5.1, -0.04, z - 0.013],
        [5.1, -0.04, z - 0.013],
        [5.1, -0.04, z + 0.013],
        [-5.1, -0.04, z + 0.013]
      ], colors.grid));
    let used = Math.ceil(state.length / 4);
    for (let page = 0; page < used; page++)
      page !== state.page && ribbon(faces, page, state.table[page], !1);
    ribbon(faces, state.page, state.slot, !0);
    for (let z of [BACK, FRONT])
      for (let slot = 3; slot >= 0; slot--) {
        let logical = z === BACK, page = logical ? slot : state.table.indexOf(slot), count = Math.max(0, Math.min(4, state.length - page * 4)), offset = page === state.page ? state.offset : -1;
        pageBlock(faces, PAGE_X(slot), z, count, offset, logical ? colors.logical : colors.physical);
      }
    return faces;
  }
  var yaw = 0.22, pitch = 0.72;
  function view([x, y, z]) {
    let d = z * Math.cos(yaw) - x * Math.sin(yaw);
    return [
      x * Math.cos(yaw) + z * Math.sin(yaw),
      y * Math.cos(pitch) - d * Math.sin(pitch),
      d * Math.cos(pitch) + y * Math.sin(pitch)
    ];
  }
  function projectFaces(faces) {
    return faces.map(({ points, color }) => ({
      points: points.map(view),
      color,
      aboveTrace: points[0][1] >= 0.09
    }));
  }
  function dimensions(canvas) {
    let ratio = Math.min(window.devicePixelRatio || 1, 2), w = Math.max(1, Math.round(canvas.clientWidth * ratio)), h = Math.max(1, Math.round(canvas.clientHeight * ratio));
    return (canvas.width !== w || canvas.height !== h) && (canvas.width = w, canvas.height = h), { w, h, scale: Math.min(w / 11.8, h / 6.5) };
  }
  function canvasOrder(scene, marker) {
    if (!marker.length) return scene;
    let pages = scene.findIndex((face2) => face2.aboveTrace);
    return [...scene.slice(0, pages), ...marker, ...scene.slice(pages)];
  }
  function canvasRenderer(canvas) {
    let ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("This browser could not open a drawing surface.");
    return (scene, marker) => {
      let { w, h, scale } = dimensions(canvas);
      ctx.clearRect(0, 0, w, h);
      for (let { points, color } of canvasOrder(scene, marker))
        ctx.fillStyle = "rgb(" + color.map((c) => Math.round(255 * c)).join(" ") + ")", ctx.beginPath(), points.forEach(([x, y], i) => {
          let px = w / 2 + x * scale, py = h / 2 - (y - 0.15) * scale;
          i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        }), ctx.closePath(), ctx.fill();
    };
  }
  function vertexData(faces) {
    let vertices = [];
    for (let { points, color } of faces)
      for (let i of [0, 1, 2, 0, 2, 3]) vertices.push(...points[i], ...color);
    return new Float32Array(vertices);
  }
  function glRenderer(canvas) {
    let gl = canvas.getContext("webgl", { alpha: !0, antialias: !0, depth: !0 });
    if (!gl) return null;
    let program = gl.createProgram();
    function attach(type, source) {
      let shader = gl.createShader(type);
      if (gl.shaderSource(shader, source), gl.compileShader(shader), !gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader), gl.deleteShader(shader);
    }
    if (attach(gl.VERTEX_SHADER, "attribute vec3 p,c; uniform vec2 zoom; varying lowp vec3 fill; void main(){gl_Position=vec4(vec2(p.x,p.y-0.15)*zoom,-p.z/12.,1.);fill=c;}"), attach(gl.FRAGMENT_SHADER, "precision mediump float; varying lowp vec3 fill; void main(){gl_FragColor=vec4(fill,1.);}"), gl.linkProgram(program), !gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    let pos = gl.getAttribLocation(program, "p"), col = gl.getAttribLocation(program, "c"), zoom = gl.getUniformLocation(program, "zoom"), stable = gl.createBuffer(), moving = gl.createBuffer();
    gl.enableVertexAttribArray(pos), gl.enableVertexAttribArray(col), gl.enable(gl.DEPTH_TEST);
    let previous;
    function draw(buffer, faces, upload, usage) {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer), upload && gl.bufferData(gl.ARRAY_BUFFER, vertexData(faces), usage), gl.vertexAttribPointer(pos, 3, gl.FLOAT, !1, 24, 0), gl.vertexAttribPointer(col, 3, gl.FLOAT, !1, 24, 12), gl.drawArrays(gl.TRIANGLES, 0, faces.length * 6);
    }
    return (scene, marker) => {
      let { w, h, scale } = dimensions(canvas);
      gl.viewport(0, 0, w, h), gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT), gl.uniform2f(zoom, 2 * scale / w, 2 * scale / h), draw(stable, scene, scene !== previous, gl.STATIC_DRAW), marker.length && draw(moving, marker, !0, gl.STREAM_DRAW), previous = scene;
    };
  }
  function mount() {
    let get = (id) => document.getElementById(id), length = get("tokens"), inspect = get("inspect"), format = get("format"), layout = get("layout"), canvas = get("memory-scene"), render;
    function useFallback() {
      let fresh = canvas.cloneNode(!1);
      canvas.replaceWith(fresh), canvas = fresh, render = canvasRenderer(canvas), canvas.dataset.renderer = "canvas2d";
    }
    try {
      render = glRenderer(canvas);
    } catch {
    }
    render ? canvas.dataset.renderer = "webgl" : useFallback();
    let state, scene, frame, reduce = matchMedia("(prefers-reduced-motion: reduce)");
    function paint(animate = !1) {
      cancelAnimationFrame(frame);
      let start = performance.now();
      function tick(now) {
        let t = Math.min(1, (now - start) / 720), marker = [];
        if (animate && !reduce.matches && !document.hidden && t < 1) {
          let a = ribbonPoint(state.page, state.slot, Math.max(0, t - 0.025)), b = ribbonPoint(state.page, state.slot, Math.min(1, t + 0.025)), height = 0.06, radius = 0.1;
          marker.push(face([
            [a[0] - radius, height, a[2]],
            [a[0] + radius, height, a[2]],
            [b[0] + radius, height, b[2]],
            [b[0] - radius, height, b[2]]
          ], colors.pulse)), frame = requestAnimationFrame(tick);
        }
        render(scene, projectFaces(marker));
      }
      tick(start);
    }
    function refresh(animate) {
      inspect.max = length.value, state = attentionRead(Number(length.value), layout.value, format.value, Number(inspect.value)), scene = projectFaces(geometry(state)), get("length-label").value = length.value, get("token-label").value = inspect.value, get("active-count").textContent = length.value + (state.length === 1 ? " token" : " tokens"), get("path").textContent = "Token " + state.token + " → page " + state.page + " → slot " + state.slot + " → offset " + state.offset, get("traffic").textContent = state.bytes + " bytes", get("time").textContent = Number((state.bytes / 10).toFixed(1)) + " ns", get("arithmetic").textContent = format.value === "int4" ? state.length + " × (16 packed bytes + 4 scale bytes)." : state.length + " × 32 numbers × 2 bytes.", get("result").textContent = state.first.toFixed(4);
      let selected = state.selectedKey;
      if (selected.bytes) {
        let bits = selected.bytes[0].toString(2).padStart(8, "0"), decoded = [bits.slice(4), bits.slice(0, 4)].map((half) => {
          let raw = parseInt(half, 2), signed = signedNibble(raw), rule = raw >= 8 ? "subtract 16 to get " + signed : "keep " + signed;
          return half + " reads as " + raw + ", so " + rule + ". Multiply " + signed + " by " + selected.scale + " to get " + signed * selected.scale + ".";
        });
        get("unpack").textContent = bits.slice(0, 4) + " " + bits.slice(4) + " · Read the right half first. " + decoded.join(" ");
      } else
        get("unpack").textContent = "The full key starts with " + selected.values[0] + " and " + selected.values[1] + ". These two numbers occupy four bytes. Switch to the packed format to inspect their shared byte.";
      paint(animate);
    }
    for (let control of [length, inspect, layout, format]) control.addEventListener("input", () => refresh(!0));
    canvas.dataset.renderer === "webgl" && canvas.addEventListener("webglcontextlost", (event) => {
      event.preventDefault(), useFallback(), paint();
    }, { once: !0 }), new ResizeObserver(() => paint()).observe(canvas.parentElement), refresh(!1);
  }
  typeof document < "u" && mount();
})();
