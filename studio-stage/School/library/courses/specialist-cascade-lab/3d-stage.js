(() => {
  // <stdin>
  var routeNames = ["Direct north", "Shielded east jog", "South bypass", "Underpass", "Guard channel", "West detour"], stageBoards = {
    "b-104": { priority: [0, 3, 1, 4, 2, 5], gaps: [1, 1, 4, 3, 4, 4], busy: [0, 0.35, 0, 0, 0, 0] },
    "b-208": { priority: [0, 1, 3, 4, 5, 2], gaps: [1, 1, 4, 3, 4, 4], busy: [0, 0.35, 0, 0.429, 0, 0.136] }
  }, lane = (i) => (i - 2.5) * 0.65, copper = [0.84, 0.5, 0.21], teal = [0.21, 0.62, 0.57], gold = [0.99, 0.8, 0.39], stop = [0.88, 0.36, 0.26], stone = [0.65, 0.71, 0.66], dark = [0.12, 0.24, 0.25];
  function routeDecision(board, guard) {
    let eligible = board.priority.filter((i) => !guard || board.gaps[i] >= 2), winner = eligible[0], rejection = "";
    return board.gaps[winner] < 2 ? rejection = "The gap is one square. The rule requires two" : board.busy[winner] > 0.25 && (rejection = "Six of its 14 squares are busy (43%). The limit is 25%"), { eligible, winner, rejection };
  }
  function geometry() {
    let faces = [], layer = 0;
    function face(points, color, shade = 1) {
      let projected = points.map(view), depth = projected.reduce((sum, p) => sum + p[2], 0) / points.length;
      faces.push({ points: projected, depth, layer, color: color.map((v) => v * shade) });
    }
    function solid(outline, y, height, color) {
      let bottom = outline.map(([x, z]) => [x, y, z]), top = outline.map(([x, z]) => [x, y + height, z]);
      for (let i = 0; i < top.length; i++) {
        let j = (i + 1) % top.length, dx = top[j][0] - top[i][0], dz = top[j][2] - top[i][2], brightness = 0.68 + 0.17 * (dx - dz) / Math.hypot(dx, dz);
        face([bottom[i], bottom[j], top[j], top[i]], color, brightness);
      }
      face(top, color);
    }
    function block(x, z, w, d, y, h, color) {
      solid([[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]], y, h, color);
    }
    function pin(x, z, r, y, h, color) {
      let outline = Array.from({ length: 12 }, (_, i) => [
        x + r * Math.cos(i * Math.PI / 6),
        z + r * Math.sin(i * Math.PI / 6)
      ]);
      solid(outline, y, h, color);
    }
    function strip(x1, z1, x2, z2, width, color) {
      let length = Math.hypot(x2 - x1, z2 - z1), dx = -(z2 - z1) / length * width / 2, dz = (x2 - x1) / length * width / 2;
      solid([[x1 + dx, z1 + dz], [x2 + dx, z2 + dz], [x2 - dx, z2 - dz], [x1 - dx, z1 - dz]], 0.03, 0.035, color);
    }
    return { faces, block, pin, strip, solid, setLayer(value) {
      layer = value;
    } };
  }
  function buildBoard() {
    let { faces, block, pin, strip, solid, setLayer } = geometry();
    solid([[-4.9, -2.1], [-4.65, -2.35], [4.65, -2.35], [4.9, -2.1], [4.9, 2.1], [4.65, 2.35], [-4.65, 2.35], [-4.9, 2.1]], -0.27, 0.28, dark), setLayer(1);
    for (let x of [-4.62, 4.62]) for (let z of [-2.02, 2.02])
      pin(x, z, 0.11, 0.02, 0.035, stone), pin(x, z, 0.055, 0.055, 5e-3, dark);
    for (let i = 0; i < 6; i++) {
      let z = lane(i);
      pin(-4.24, z, 0.2, 0.02, 0.07, copper), strip(-4.24, z, -0.94, z, 0.091, copper), strip(-0.94, z, 0.94, z * 0.31, 0.091, copper), strip(0.94, z * 0.31, 2.1, 0, 0.069, copper);
    }
    strip(2.1, 0, 4.22, 0, 0.14, copper), pin(4.22, 0, 0.34, 0.02, 0.09, copper), setLayer(2);
    for (let [x, depth, color] of [[-2.48, 1.98, teal], [2.95, 0.7, teal]]) {
      for (let z of [-depth, depth])
        block(x, z, 0.48, 0.4, 0.03, 0.13, stone), block(x, z, 0.28, 0.23, 0.16, 0.63, color);
      block(x, 0, 0.28, depth * 2 + 0.23, 0.79, 0.15, color);
    }
    for (let z of [-0.81, 0.81]) block(0.76, z, 0.83, 0.24, 0.04, 0.28, stone);
    return faces;
  }
  function buildMarkers(progress, result) {
    let { faces, pin, block, setLayer } = geometry();
    setLayer(2);
    for (let i = 0; i < 6; i++) {
      let legal = result.eligible.includes(i), approved = i === result.winner && !result.rejection, end = legal ? i !== result.winner ? 2 : approved ? 4 : 3 : 1, t = Math.min(progress, end), points = [[-4.24, lane(i)], [-2.77, lane(i)], [-0.94, lane(i)], [2.59, 0], [4.22, 0]], path = t > 2 && t < 3 ? [[-0.94, lane(i)], [0.94, lane(i) * 0.31], [2.1, 0], [2.59, 0]] : null, k = Math.min(3, Math.floor(t)), f = t - k, x = points[k][0] * (1 - f) + points[k + 1][0] * f, z = points[k][1] * (1 - f) + points[k + 1][1] * f;
      if (path) {
        let seg = f < 0.53 ? 0 : f < 0.86 ? 1 : 2, times = [0, 0.53, 0.86, 1], part = (f - times[seg]) / (times[seg + 1] - times[seg]);
        x = path[seg][0] + part * (path[seg + 1][0] - path[seg][0]), z = path[seg][1] + part * (path[seg + 1][1] - path[seg][1]);
      }
      let color = gold;
      progress >= 1 && !legal || progress >= 3 && i === result.winner && result.rejection ? color = stop : progress >= 2 && i !== result.winner ? color = stone : progress >= 2 && i === result.winner && (color = teal), pin(x, z, 0.18, 0.1, 0.21, color), color === stop && block(x, z, 0.21, 0.052, 0.31, 0.025, [1, 0.94, 0.85]);
    }
    return faces;
  }
  function view([x, y, z]) {
    return [0.957 * x - 0.29 * z, -0.15 * x + 0.84 * y - 0.494 * z, -0.244 * x - 0.544 * y - 0.803 * z];
  }
  function vertexData(faces) {
    let data = [];
    for (let { points, color } of faces)
      for (let i = 1; i < points.length - 1; i++)
        data.push(...points[0], ...color, ...points[i], ...color, ...points[i + 1], ...color);
    return new Float32Array(data);
  }
  function makePainter(canvas, boardFaces) {
    let gl = canvas.getContext("webgl", { antialias: !0, alpha: !1, preserveDrawingBuffer: !1 });
    if (!gl) return null;
    let program = gl.createProgram();
    function shader(kind, source) {
      let shader2 = gl.createShader(kind);
      if (gl.shaderSource(shader2, source), gl.compileShader(shader2), !gl.getShaderParameter(shader2, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader2));
      gl.attachShader(program, shader2), gl.deleteShader(shader2);
    }
    if (shader(gl.VERTEX_SHADER, "attribute vec3 position; attribute vec3 pigment; uniform vec2 lens; varying vec3 color; void main(){gl_Position=vec4((position.xy-vec2(0.,.18))*lens,position.z*.15,1.0);color=pigment;}"), shader(gl.FRAGMENT_SHADER, "precision mediump float; varying vec3 color; void main(){gl_FragColor=vec4(color,1.0);}"), gl.linkProgram(program), !gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    let lens = gl.getUniformLocation(program, "lens"), position = gl.getAttribLocation(program, "position"), pigment = gl.getAttribLocation(program, "pigment");
    gl.enableVertexAttribArray(position), gl.enableVertexAttribArray(pigment);
    function bind(buffer) {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer), gl.vertexAttribPointer(position, 3, gl.FLOAT, !1, 24, 0), gl.vertexAttribPointer(pigment, 3, gl.FLOAT, !1, 24, 12);
    }
    let board = gl.createBuffer(), markers = gl.createBuffer(), boardData = vertexData(boardFaces);
    return bind(board), gl.bufferData(gl.ARRAY_BUFFER, boardData, gl.STATIC_DRAW), gl.enable(gl.DEPTH_TEST), gl.clearColor(250 / 255, 248 / 255, 244 / 255, 1), (moving, sx, sy) => {
      gl.viewport(0, 0, canvas.width, canvas.height), gl.uniform2f(lens, sx, sy), gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT), bind(board), gl.drawArrays(gl.TRIANGLES, 0, boardData.length / 6);
      let data = vertexData(moving);
      bind(markers), gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW), gl.drawArrays(gl.TRIANGLES, 0, data.length / 6);
    };
  }
  var stage = globalThis.document?.querySelector("#cascade-stage");
  stage && mount(stage);
  function mount(stage2) {
    stage2.insertAdjacentHTML("beforeend", `
    <div class="funnel-scene"><canvas aria-hidden="true"></canvas></div>
    <ol class="funnel-legend" aria-label="Steps from left to right"><li>Pre-check</li><li>Rank routes</li><li>Final check</li></ol>
    <div class="funnel-controls">
      <label>Board <select id="case-select"><option value="b-104">b-104 · Narrow gap</option><option value="b-208">b-208 · Busy path</option></select></label>
      <label><input id="precheck" type="checkbox" checked> Use pre-check</label>
      <button id="stage-next" type="button">Check six routes</button>
    </div>
    <div id="stage-status" role="status"></div>`);
    let select = stage2.querySelector("#case-select"), precheck = stage2.querySelector("#precheck"), next = stage2.querySelector("#stage-next"), status = stage2.querySelector("#stage-status"), labels = stage2.querySelectorAll(".funnel-legend li"), scene = stage2.querySelector(".funnel-scene"), canvas = scene.querySelector("canvas"), boardFaces = buildBoard(), painter;
    try {
      painter = makePainter(canvas, boardFaces);
    } catch {
    }
    let motion = matchMedia("(prefers-reduced-motion: reduce)"), step = 0, progress = 0, raf = 0;
    function fallback() {
      let paper = document.createElement("canvas");
      paper.setAttribute("aria-hidden", "true"), canvas.replaceWith(paper), canvas = paper;
      let ctx = paper.getContext("2d");
      return ctx ? (moving, sx, sy) => {
        ctx.fillStyle = "#FAF8F4", ctx.fillRect(0, 0, paper.width, paper.height);
        let faces = boardFaces.concat(moving).sort((a, b) => a.layer - b.layer || b.depth - a.depth);
        for (let { points, color } of faces) {
          ctx.beginPath();
          for (let [u, v] of points) ctx.lineTo((1 + u * sx) * paper.width / 2, (1 - (v - 0.18) * sy) * paper.height / 2);
          ctx.closePath(), ctx.fillStyle = "rgb(" + color.map((n) => Math.round(255 * n)).join(",") + ")", ctx.fill();
        }
      } : (scene.hidden = !0, () => {
      });
    }
    painter ? (stage2.dataset.renderer = "webgl", canvas.addEventListener("webglcontextlost", (event) => {
      event.preventDefault(), stage2.dataset.renderer = "canvas", painter = fallback(), draw();
    }, { once: !0 })) : (stage2.dataset.renderer = "canvas", painter = fallback());
    function draw() {
      let { width, height } = scene.getBoundingClientRect();
      if (!width || !height) return;
      let dpr = Math.min(devicePixelRatio || 1, 2), w = Math.round(width * dpr), h = Math.round(height * dpr);
      (canvas.width !== w || canvas.height !== h) && (canvas.width = w, canvas.height = h);
      let scale = Math.min(w / 11.6, h / 4.7), moving = buildMarkers(progress, routeDecision(stageBoards[select.value], precheck.checked));
      painter(moving, scale * 2 / w, scale * 2 / h);
    }
    function update(animate) {
      cancelAnimationFrame(raf);
      let board = stageBoards[select.value], result = routeDecision(board, precheck.checked), winner = routeNames[result.winner], lines = [
        "Six markers show six possible wire paths. Each starts on its own copper lane.",
        precheck.checked ? "Four routes pass. Direct north and Shielded east jog stop at the first gate. Both leave just one square of clearance." : "All six routes can enter the ranking step because the first check is off.",
        winner + " ranks first among the " + result.eligible.length + " available routes. Follow its marker toward the final gate.",
        result.rejection ? winner + " stops at the final check. " + result.rejection + ". Choose another board or change the pre-check to compare." : winner + " reaches the output. It clears the obstacle by three squares and crosses no busy squares."
      ];
      status.textContent = lines[step], next.textContent = ["Check six routes", "Rank available routes", "Verify chosen path", "Replay from start"][step], labels.forEach((label, i) => label.classList.toggle("active", step === i + 1));
      let target = step === 3 && !result.rejection ? 4 : step;
      if (!animate || motion.matches) {
        progress = target, draw();
        return;
      }
      let start = performance.now(), from = progress;
      function frame(now) {
        let fraction = Math.min(1, (now - start) / 700);
        progress = from + (target - from) * fraction * fraction * (3 - 2 * fraction), draw(), fraction < 1 && (raf = requestAnimationFrame(frame));
      }
      raf = requestAnimationFrame(frame);
    }
    next.addEventListener("click", () => {
      step = (step + 1) % 4, update(step !== 0);
    });
    for (let control of [select, precheck]) control.addEventListener("change", () => {
      step = 0, update(!1);
    });
    new ResizeObserver(draw).observe(scene), update(!1);
  }
})();
