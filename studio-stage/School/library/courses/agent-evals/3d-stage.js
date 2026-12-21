(() => {
  // <stdin>
  function batch(batchNumber) {
    let seed = Math.imul(1709, batchNumber), draw = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0, seed / 4294967296);
    return [0.2, 0.7, 0.4, 0.6, 0.3, 0.5].map((rate) => Array.from({ length: 3 }, () => ({ paid: draw() < rate, mistakenPass: draw() < 0.45 })));
  }
  function measure(orders, tries, condition) {
    let reported = 0, paid = 0, falsePasses = 0, unseenPaid = 0;
    return { cells: orders.map((order, i) => {
      let rehearsed = condition === "seen" && i % 2 === 0, row = order.slice(0, tries).map((trial) => rehearsed ? "seen" : trial.paid ? "paid" : condition === "loose" && trial.mistakenPass ? "mistake" : "miss"), real = row.includes("paid") || rehearsed;
      return paid += Number(real), unseenPaid += Number(real && !rehearsed), reported += Number(real || row.includes("mistake")), falsePasses += row.filter((cell) => cell === "mistake").length, row;
    }), reported, paid, falsePasses, unseenPaid };
  }
  var palette = {
    base: ["#e1dace", "#b4aa99", "#c7bba7"],
    rail: ["#ece7db", "#c2b9a7", "#d0c7b6"],
    slot: ["#c6c1b8", "#aea99f", "#bbb5a9"],
    paid: ["#5db995", "#287b61", "#419776"],
    miss: ["#bdafa2", "#8f8276", "#a29488"],
    mistake: ["#f7a165", "#b7562d", "#d97842"],
    seen: ["#b0a1d6", "#736196", "#8d79af"],
    paper: ["#faf8f4", "#faf8f4", "#faf8f4"]
  };
  function geometry(cells) {
    let faces = [];
    function face(corners, ink) {
      faces.push({ ink, points: corners.map(([x, y, z]) => [43 + x * 66 + z * 29, 155 + x * 10 - z * 27, y * 55]) });
    }
    function box(x, z, width, depth, bottom, top, colors) {
      let a = x + width, b = z + depth;
      face([[x, bottom, z], [a, bottom, z], [a, top, z], [x, top, z]], colors[1]), face([[a, bottom, z], [a, bottom, b], [a, top, b], [a, top, z]], colors[2]), face([[x, top, z], [a, top, z], [a, top, b], [x, top, b]], colors[0]);
    }
    box(-0.24, -0.28, 6.42, 3.45, -0.12, 0, palette.base);
    for (let x = 0; x < 6; x++) box(x, -0.12, 0.88, 3.12, 0, 0.05, palette.rail);
    let heights = { paid: 0.68, miss: 0.16, mistake: 0.45, seen: 0.68 };
    for (let z = 2; z >= 0; z--)
      for (let x = 0; x < 6; x++) {
        let state = cells[x][z];
        if (box(x + 0.07, z + 0.09, 0.74, 0.79, 0.05, 0.075, palette.slot), !state) continue;
        let height = heights[state];
        box(x + 0.12, z + 0.14, 0.64, 0.68, 0.075, height, palette[state]);
        let stroke = (x1, z1, x2, z2) => {
          let dx = x2 - x1, dz = z2 - z1, n = Math.hypot(dx, dz), u = -0.038 * dz / n, v = 0.038 * dx / n;
          face([
            [x + x1 + u, height, z + z1 + v],
            [x + x2 + u, height, z + z2 + v],
            [x + x2 - u, height, z + z2 - v],
            [x + x1 - u, height, z + z1 - v]
          ], palette.paper[0]);
        };
        state === "miss" && stroke(0.27, 0.48, 0.6, 0.48), state === "paid" && (stroke(0.25, 0.48, 0.39, 0.34), stroke(0.39, 0.34, 0.62, 0.63)), state === "mistake" && (stroke(0.29, 0.32, 0.59, 0.64), stroke(0.29, 0.64, 0.59, 0.32)), state === "seen" && (stroke(0.25, 0.41, 0.61, 0.41), stroke(0.25, 0.57, 0.61, 0.57));
      }
    return faces;
  }
  var viewWidth = 558, viewHeight = 241;
  function canvasRenderer(canvas) {
    let ctx = canvas.getContext("2d");
    if (!ctx) return null;
    let faces = [];
    return {
      load(data) {
        faces = data;
      },
      paint(rise) {
        ctx.setTransform(canvas.width / viewWidth, 0, 0, canvas.height / viewHeight, 0, 0), ctx.clearRect(0, 0, viewWidth, viewHeight);
        for (let { points, ink } of faces)
          ctx.beginPath(), points.forEach(([x, y, h], i) => i ? ctx.lineTo(x, y - h * rise) : ctx.moveTo(x, y - h * rise)), ctx.closePath(), ctx.fillStyle = ink, ctx.fill();
      },
      dispose() {
      }
    };
  }
  function webRenderer(canvas, gl) {
    let program = gl.createProgram(), shaders = [], buffer;
    function dispose() {
      gl.deleteBuffer(buffer || null);
      for (let shader of shaders) gl.deleteShader(shader);
      gl.deleteProgram(program);
    }
    try {
      let sources = [
        [gl.VERTEX_SHADER, `attribute vec3 point;
      attribute vec3 color;
      uniform float rise;
      varying lowp vec3 shade;
      void main() { gl_Position = vec4(2.*point.x/${viewWidth}.-1., 1.-2.*(point.y-rise*point.z)/${viewHeight}., 0., 1.); shade=color; }`],
        [gl.FRAGMENT_SHADER, "varying lowp vec3 shade; void main() { gl_FragColor=vec4(shade,1.); }"]
      ];
      for (let [type, source] of sources) {
        let shader = gl.createShader(type);
        if (shaders.push(shader), gl.shaderSource(shader, source), gl.compileShader(shader), !gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
        gl.attachShader(program, shader);
      }
      if (gl.linkProgram(program), !gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
      gl.useProgram(program), buffer = gl.createBuffer(), gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      for (let [name, offset] of [["point", 0], ["color", 12]]) {
        let location = gl.getAttribLocation(program, name);
        gl.enableVertexAttribArray(location), gl.vertexAttribPointer(location, 3, gl.FLOAT, !1, 24, offset);
      }
    } catch (error) {
      throw dispose(), error;
    }
    let rise = gl.getUniformLocation(program, "rise"), count = 0;
    return {
      load(faces) {
        let values = [];
        for (let { points, ink } of faces) {
          let rgb = ink.slice(1).match(/../g).map((hex) => parseInt(hex, 16) / 255);
          for (let i of [0, 1, 2, 0, 2, 3]) values.push(...points[i], ...rgb);
        }
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(values), gl.STATIC_DRAW), count = values.length / 6;
      },
      paint(value) {
        gl.viewport(0, 0, canvas.width, canvas.height), gl.clear(gl.COLOR_BUFFER_BIT), gl.uniform1f(rise, value), gl.drawArrays(gl.TRIANGLES, 0, count);
      },
      dispose
    };
  }
  var trialOutcome = {
    paid: "paid, marked paid",
    miss: "unpaid, marked unpaid",
    mistake: "unpaid, marked paid by mistake",
    seen: "practiced order, paid and marked paid"
  };
  function describeOrders(list, cells) {
    list.replaceChildren();
    for (let [index, row] of cells.entries()) {
      let order = document.createElement("dt");
      order.textContent = "Order " + (index + 1);
      let outcomes = document.createElement("dd");
      outcomes.textContent = row.map((cell, i) => `Try ${i + 1}: ${trialOutcome[cell]}.`).join(" "), list.append(order, outcomes);
    }
  }
  var layout = `
<section class="refund-bench" aria-label="Refund trial experiment">
  <p class="refund-kicker">Interactive 3D · Refund trials</p>
  <h2>Which customers get their money back?</h2>
  <p>Six customers ask a support program for refunds. Each try, called a <strong>trial</strong>, starts with a fresh copy of an order that still needs its refund. A rule called a <strong>grader</strong> marks each try paid or unpaid. Predict how many more customers will get a refund if you allow a second try.</p>
  <p class="refund-control-help">Changing a setting updates this batch at once. Choose <strong>Miss some errors</strong> to let the grader mark some unpaid tries as paid. <strong>Repeat the test</strong> gives the same orders a new batch of tries.</p>
  <div class="refund-controls">
    <label>Tries per order<select name="tries"><option value="1">One try</option><option value="2">Two tries</option><option value="3">Three tries</option></select></label>
    <label>Test conditions<select name="condition"><option value="clean">Unseen orders</option><option value="loose">Miss some errors</option><option value="seen">Practiced orders</option></select></label>
    <button type="button" name="repeat">Repeat the test</button>
  </div>
  <div class="refund-board">
    <div class="refund-readout"><span class="refund-batch"></span><strong class="refund-count"></strong></div>
    <canvas aria-hidden="true"></canvas>
    <ul class="refund-key" aria-label="Trial marks"><li class="paid">✓ Paid</li><li class="miss">– Unpaid</li></ul>
  </div>
  <p class="refund-caption">Orders 1 to 6 run left to right. Follow each lane from front to back to read its tries. Each block marks one try. Empty spaces are unused tries.</p>
  <div class="refund-result" role="status" aria-live="polite" aria-atomic="true"></div>
  <details class="refund-guide"><summary>Read the tries for each order</summary><dl class="refund-orders"></dl></details>
  <details class="refund-guide"><summary>Read the test conditions</summary>
    <p><strong>Unseen orders</strong> were kept out of practice. These are the held-out cases. <strong>Miss some errors</strong> lets the grader sometimes mark an unpaid order as paid. This mistaken pass is a false positive. A grader whose marks can change for the same outcome is flaky.</p>
    <p><strong>Practiced orders</strong> replace three unseen orders with examples the program learned by heart. This overlap between practice and test is called held-out contamination. Compare the score for all six with the score for the three unseen orders.</p>
    <p><strong>Repeat the test</strong> gives the same six orders new simulated tries. Differences between batches show trial variance, the way results can change by chance. Switching conditions keeps the same batch so you can compare like with like.</p>
  </details>
</section>`, RefundTrials = class extends HTMLElement {
    connectedCallback() {
      this.innerHTML = layout;
      let number = 1, frame = 0, canvas = this.querySelector("canvas"), renderer, fallback = () => {
        let replacement = canvas.cloneNode(!1);
        canvas.replaceWith(replacement), canvas = replacement, renderer = canvasRenderer(canvas);
      };
      try {
        let gl = canvas.getContext("webgl", { alpha: !0, antialias: !0, depth: !1 });
        renderer = gl ? webRenderer(canvas, gl) : canvasRenderer(canvas);
      } catch {
        fallback();
      }
      let triesControl = this.querySelector("[name=tries]"), conditionControl = this.querySelector("[name=condition]"), result = this.querySelector(".refund-result"), key = this.querySelector(".refund-key"), data, resize = () => {
        let scale = Math.min(window.devicePixelRatio || 1, 2), width = Math.max(1, Math.round(canvas.clientWidth * scale)), height = Math.max(1, Math.round(canvas.clientHeight * scale));
        (canvas.width !== width || canvas.height !== height) && (canvas.width = width, canvas.height = height), renderer?.paint(1);
      };
      canvas.addEventListener("webglcontextlost", (event) => {
        event.preventDefault(), fallback(), renderer?.load(geometry(data.cells)), resize();
      }, { once: !0 });
      let update = (animated) => {
        let tries = Number(triesControl.value), condition = conditionControl.value;
        if (data = measure(batch(number), tries, condition), renderer?.load(geometry(data.cells)), describeOrders(this.querySelector(".refund-orders"), data.cells), this.querySelector(".refund-batch").textContent = "Batch " + number, this.querySelector(".refund-count").textContent = data.reported + " of 6 marked paid", key.querySelector(".extra")?.remove(), condition !== "clean") {
          let item = document.createElement("li");
          item.className = "extra " + (condition === "loose" ? "mistake" : "seen"), item.textContent = condition === "loose" ? "× Mistaken pass" : "= Practiced", key.append(item);
        }
        let evidence = "The grader checks the payment record. Each paid order earns one pass, even if several tries succeeded.";
        if (condition === "loose" && (evidence = `The grader sometimes accepts an unpaid try. It gave ${data.falsePasses} mistaken ${data.falsePasses === 1 ? "pass" : "passes"} across ${tries * 6} trials. The payment records confirm refunds for ${data.paid} of 6 orders.`), condition === "seen" && (evidence = `Three orders were practiced and always pass here. Among the three unseen orders, ${data.unseenPaid} got a refund.`), result.textContent = `Batch ${number}. ${data.reported} of 6 orders earned at least one pass in ${tries === 1 ? "one try" : tries + " tries"}. That share is the reported pass@${tries}. In pass@k, k means the number of tries per order. ${evidence}`, cancelAnimationFrame(frame), !animated || !renderer || matchMedia("(prefers-reduced-motion: reduce)").matches) {
          resize();
          return;
        }
        let start = performance.now(), animate = (now) => {
          let t = Math.min(1, Math.max(0, (now - start) / 240));
          renderer.paint(0.72 + 0.28 * (1 - (1 - t) ** 3)), t < 1 && (frame = requestAnimationFrame(animate));
        };
        frame = requestAnimationFrame(animate);
      };
      this.querySelector(".refund-controls").addEventListener("change", () => update(!0)), this.querySelector("[name=repeat]").addEventListener("click", () => {
        number++, update(!0);
      });
      let observer = new ResizeObserver(resize);
      observer.observe(this.querySelector(".refund-board")), this.cleanup = () => {
        observer.disconnect(), cancelAnimationFrame(frame), renderer?.dispose();
      }, update(!1);
    }
    disconnectedCallback() {
      this.cleanup?.();
    }
  };
  customElements.define("refund-trials", RefundTrials);
})();
