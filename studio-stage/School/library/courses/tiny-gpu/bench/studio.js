(() => {
  // studio-sim.mjs
  var lanes = Array.from({ length: 32 }, (_, i) => i), PROGRAM = ["read x", "x = x * 2", "x = x + 1", "write x"];
  function lockstep(step) {
    let line = Math.max(0, Math.min(PROGRAM.length - 1, step)), values = lanes.map((lane) => {
      let loaded = lane + 1;
      return line === 0 ? loaded : line === 1 ? loaded * 2 : loaded * 2 + 1;
    });
    return { line, perLane: lanes.map(() => line), distinct: 1, values };
  }
  var DETOUR = 4;
  function takes(rule, n) {
    return rule === "below" ? lanes.filter((x) => x < n) : rule === "even" ? lanes.filter((x) => x % 2 === 0) : rule === "all" ? lanes.slice() : [];
  }
  function detours(taken) {
    let a = taken.length, b = 32 - a, passes = [a > 0 && { name: "A", run: taken }, b > 0 && { name: "B", run: lanes.filter((x) => !taken.includes(x)) }].filter(Boolean), steps = passes.length * DETOUR, idle = passes.reduce((sum, p) => sum + (32 - p.run.length) * DETOUR, 0);
    return { passes, steps, idle, busy: 32 * DETOUR };
  }
  function doors(stride, active = lanes) {
    let queues = Array.from({ length: 32 }, () => /* @__PURE__ */ new Set());
    for (let x of active) {
      let word = x * stride;
      queues[word % 32].add(word);
    }
    let sizes = queues.map((q) => q.size);
    return { sizes, trips: Math.max(0, ...sizes), words: queues.map((q) => [...q]) };
  }
  var SEAM = 8, TRIANGLES = { blue: [[0, 0], [0, 8], [8, 8]], orange: [[0, 0], [8, 0], [8, 8]] };
  function inwardEdges(tri) {
    return tri.map((a, i) => {
      let b = tri[(i + 1) % 3], c = tri[(i + 2) % 3], nx = -(b[1] - a[1]), ny = b[0] - a[0];
      return nx * (c[0] - a[0]) + ny * (c[1] - a[1]) < 0 && (nx = -nx, ny = -ny), { a, nx, ny, topLeft: nx > 0 || nx === 0 && ny > 0 };
    });
  }
  function covers(tri, rule, px, py) {
    return inwardEdges(tri).every(({ a, nx, ny, topLeft }) => {
      let w = nx * (px - a[0]) + ny * (py - a[1]);
      return w !== 0 ? w > 0 : rule === "both" || rule === "topleft" && topLeft;
    });
  }
  function seam(rule) {
    let cells = [], drawn = 0, twice = 0, missed = 0;
    for (let y = 0; y < SEAM; y++)
      for (let x = 0; x < SEAM; x++) {
        let blue = covers(TRIANGLES.blue, rule, x + 0.5, y + 0.5), orange = covers(TRIANGLES.orange, rule, x + 0.5, y + 0.5), n = blue + orange;
        drawn += n, n === 2 && twice++, n === 0 && missed++, cells.push({ x, y, blue, orange, onSeam: x === y });
      }
    return { cells, drawn, twice, missed };
  }
  var PROGRAM5 = ["add", "add", "load", "add", "add"], LATENCY = 10;
  function schedule(rows) {
    let at = Array(rows).fill(0), next = Array(rows).fill(0), grid = Array.from({ length: rows }, () => []), core = [], last = rows - 1;
    for (let t = 0; next.some((i) => i < PROGRAM5.length); t++) {
      let pick = Array.from({ length: rows }, (_, k) => (last + 1 + k) % rows).find((r) => next[r] < PROGRAM5.length && at[r] <= t) ?? -1;
      for (let r = 0; r < rows; r++)
        next[r] >= PROGRAM5.length ? grid[r].push("done") : r === pick ? grid[r].push(PROGRAM5[next[r]] === "load" ? "load" : "run") : grid[r].push(at[r] > t ? "parked" : "ready");
      core.push(pick >= 0), !(pick < 0) && (last = pick, at[pick] = t + (PROGRAM5[next[pick]] === "load" ? LATENCY : 1), next[pick]++);
    }
    let busy = core.filter(Boolean).length;
    return { grid, core, cycles: core.length, busy, idle: core.length - busy };
  }

  // <stdin>
  var $ = (id) => document.getElementById(id), NS = "http://www.w3.org/2000/svg", K = { paper: "#FAF8F4", card: "#ffffff", line: "#d8d0c2", ink: "#2b2620", soft: "#6f685d", blue: "#7fb0d6", deep: "#2f6f8f", orange: "#f0b27a", both: "#7d4fa8", miss: "#c0392b", idle: "#ece5d8", amber: "#e0a43a" }, still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function el(name, attrs = {}, text) {
    let node = document.createElementNS(NS, name);
    for (let [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
    return text !== void 0 && (node.textContent = text), node;
  }
  function clear(svg, w, h) {
    return svg.replaceChildren(), svg.setAttribute("viewBox", `0 0 ${w} ${h}`), svg.append(el("rect", { x: 0, y: 0, width: w, height: h, fill: K.paper, rx: 10 })), svg;
  }
  var label = (x, y, text, size = 20, extra = {}) => el("text", { x, y, "font-size": size, fill: K.ink, "font-family": "Helvetica, Arial, sans-serif", ...extra }, text);
  function gate(n, answer, why, onOpen) {
    let form = $(`rung${n}-predict`), hint = $(`rung${n}-hint`), reveal = $(`rung${n}-reveal`), verdict = $(`rung${n}-verdict`);
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let picked = form.querySelector('input[type="radio"]:checked');
      if (!picked) {
        hint.textContent = "Pick one answer first.";
        return;
      }
      let right = picked.value === answer;
      hint.textContent = "", verdict.textContent = right ? `You called it. ${why[answer]}` : `Not quite. ${why[picked.value]}`, verdict.className = right ? "verdict right" : "verdict wrong", reveal.hidden = !1, onOpen(), verdict.focus();
    });
  }
  function rung1() {
    let svg = $("rung1-svg"), status = $("rung1-status"), code = $("rung1-code"), step = 1, revealed = !1, timer = 0, draw = () => {
      let { distinct, values } = lockstep(revealed ? step : 0), when = `${revealed ? "After" : "Before"} line ${step + 1}`;
      clear(svg, 640, 148), svg.setAttribute("aria-label", `${when}, the first four workers hold ${values.slice(0, 4).join(", ")}. The last holds ${values.at(-1)}.`), svg.append(label(16, 32, `Values of x ${when.toLowerCase()}`, 26)), values.forEach((value, lane) => {
        let x = 14 + lane % 16 * 39, y = 46 + Math.floor(lane / 16) * 46;
        svg.append(el("rect", { x, y, width: 37, height: 40, rx: 5, fill: revealed ? K.blue : K.idle, stroke: K.deep, "stroke-width": 1.5, class: "lane" })), svg.append(label(x + 18.5, y + 28, value, 23, { "text-anchor": "middle" }));
      });
      for (let [i, li] of [...code.children].entries()) li.className = i === step ? "now" : "";
      $("rung1-step").textContent = step === PROGRAM.length - 1 ? "Restart with 1–32" : "Call the next line", status.textContent = `Line ${step + 1} of ${PROGRAM.length}: 1 line called, and all 32 workers ran it, each on its own x. Different lines running: ${distinct}.`;
    }, next = () => {
      step = step + 1 >= PROGRAM.length ? 0 : step + 1, draw();
    };
    $("rung1-step").addEventListener("click", () => {
      stop(), next();
    });
    let stop = () => {
      clearInterval(timer), timer = 0, $("rung1-play").textContent = "Play";
    };
    $("rung1-play").addEventListener("click", () => {
      if (timer) {
        stop();
        return;
      }
      if (still()) {
        step = PROGRAM.length - 1, draw();
        return;
      }
      $("rung1-play").textContent = "Pause", timer = setInterval(() => {
        next(), step === PROGRAM.length - 1 && stop();
      }, 800);
    }), draw(), gate(1, "one", {
      one: "All 32 workers run line 2 together. Each one doubles its own number.",
      many: "The row has one conductor, so there is only one line at a time. Each worker has its own number, not its own program.",
      turns: "They do not take turns. All 32 run the called line in the same moment, which is why a row is fast."
    }, () => {
      stop(), step = 1, revealed = !0, draw();
    });
  }
  function rung2() {
    let svg = $("rung2-svg"), status = $("rung2-status"), rule = $("rung2-rule"), n = $("rung2-n"), out = $("rung2-n-out"), open = !1, draw = () => {
      n.disabled = rule.value !== "below";
      let taken = takes(rule.value, Number(n.value)), run = detours(taken);
      out.textContent = String(taken.length), n.disabled && (n.value = String(taken.length)), clear(svg, 660, open ? 230 : 116);
      let cw = 19, x0 = 24;
      if (!open) {
        svg.append(label(x0, 38, "Which detour each worker needs", 26));
        for (let x = 0; x < 32; x++) svg.append(el("rect", { x: x0 + x * cw, y: 50, width: cw - 3, height: 46, rx: 3, fill: taken.includes(x) ? K.blue : K.orange }));
        return;
      }
      ["A", "B"].forEach((name, band) => {
        let y = 46 + band * 94, lanesHere = name === "A" ? taken : run.passes.find((p) => p.name === "B")?.run ?? [], used = lanesHere.length > 0;
        svg.append(label(x0, y - 10, used ? `${name}: ${DETOUR} steps, ${lanesHere.length} work, ${32 - lanesHere.length} idle` : `${name}: nobody takes it, skipped`, 26));
        for (let x = 0; x < 32; x++) {
          let on = lanesHere.includes(x);
          svg.append(el("rect", { x: x0 + x * cw, y, width: cw - 3, height: 46, rx: 3, fill: used ? on ? name === "A" ? K.blue : K.orange : K.idle : K.paper, stroke: used ? K.line : K.paper }));
        }
      }), svg.append(label(x0, 224, "worker 0", 24, { fill: K.soft })), svg.append(label(x0 + 32 * cw - 3, 224, "worker 31", 24, { fill: K.soft, "text-anchor": "end" })), status.textContent = `${taken.length} of 32 workers take detour A. The row needs ${run.steps} steps. Useful worker-turns: ${run.busy} · Idle worker-turns: ${run.idle}.`;
    };
    rule.addEventListener("change", draw), n.addEventListener("input", draw), draw(), gate(2, "eight", {
      eight: "One conductor calls detour A while the other half waits, then detour B. 4 + 4 = 8 steps.",
      four: "Both detours cannot run at once: the row has one conductor. It calls A while B’s workers wait, then swaps, so 4 + 4 = 8.",
      sixtyfour: "The workers in each half still move together. Only the two halves take turns: 4 + 4 = 8 steps, not one worker at a time."
    }, () => {
      open = !0, draw();
    });
  }
  function rung3() {
    let svg = $("rung3-svg"), status = $("rung3-status"), stride = $("rung3-stride"), out = $("rung3-stride-out"), draw = () => {
      let s = Number(stride.value), d = doors(s);
      out.textContent = s === 0 ? "0 (every worker reads item 0)" : String(s), clear(svg, 660, 306);
      let cw = 19, x0 = 24, base = 262, unit = Math.min(20, 196 / Math.max(1, d.trips));
      svg.append(label(x0, 34, `Step size ${s} → ${d.trips} ${d.trips === 1 ? "trip" : "trips"} (busiest door)`, 26));
      for (let b = 0; b < 32; b++)
        svg.append(el("rect", { x: x0 + b * cw, y: base, width: cw - 3, height: 8, fill: K.ink })), d.words[b].forEach((w, k) => {
          svg.append(el("rect", { x: x0 + b * cw, y: base - (k + 1) * unit, width: cw - 3, height: unit - 2, rx: 2, fill: d.sizes[b] === d.trips && d.trips > 1 ? K.orange : K.blue }));
        });
      svg.append(label(x0, 298, "door 0", 26, { fill: K.soft })), svg.append(label(x0 + 32 * cw - 3, 298, "door 31", 26, { fill: K.soft, "text-anchor": "end" }));
      let shared = s === 0 ? " All 32 asked for the same item, so door 0 hands it to everyone at once." : "", reads = s === 0 ? "every worker reads item 0" : `worker 0 reads item 0, worker 1 item ${s}, worker 2 item ${2 * s}`;
      status.textContent = `Step size ${s}: ${reads}. The busiest door has ${d.trips} different ${d.trips === 1 ? "item" : "items"} to hand out, so ${d.trips} ${d.trips === 1 ? "trip" : "trips"}.${shared}`;
    };
    stride.addEventListener("input", draw), draw(), gate(3, "thirtytwo", {
      thirtytwo: "Items 0, 32, 64 and on all wrap back to door 0, so all 32 workers queue at one door: 32 trips.",
      one: "Every item the workers ask for is a multiple of 32, so each one wraps back to door 0. One door, 32 different items: 32 trips.",
      two: "There is no pairing up: all 32 items are behind door 0, and a door hands out one item per trip. 32 trips."
    }, () => {
      stride.value = "32", draw();
    });
  }
  function rung4() {
    let svg = $("rung4-svg"), status = $("rung4-status"), form = $("rung4-rules"), open = !1, draw = () => {
      let rule = form.querySelector("input:checked")?.value ?? "neither", r = seam(rule), c = 40, o = 20, size = SEAM * c + 2 * o;
      clear(svg, size, size);
      for (let cell of r.cells) {
        let x = o + cell.x * c, y = o + cell.y * c, fill = cell.blue && cell.orange ? K.both : cell.blue ? K.blue : cell.orange ? K.orange : K.card;
        if (!open && cell.onSeam) {
          svg.append(el("rect", { x, y, width: c, height: c, fill: K.card, stroke: K.line, "stroke-width": 1 })), svg.append(el("circle", { cx: x + c / 2, cy: y + c / 2, r: 12, fill: "none", stroke: K.soft, "stroke-width": 3 }));
          continue;
        }
        svg.append(el("rect", { x, y, width: c, height: c, fill, stroke: K.line, "stroke-width": 1 })), cell.onSeam && !cell.blue && !cell.orange && svg.append(el("circle", { cx: x + c / 2, cy: y + c / 2, r: 12, fill: "none", stroke: K.miss, "stroke-width": 3, "stroke-dasharray": "4 3" })), cell.blue && cell.orange && svg.append(el("circle", { cx: x + c / 2, cy: y + c / 2, r: 14, fill: "none", stroke: "#ffffff", "stroke-width": 3 })), cell.onSeam && svg.append(el("circle", { cx: x + c / 2, cy: y + c / 2, r: 3, fill: K.ink }));
      }
      svg.append(el("line", { x1: o, y1: o, x2: o + SEAM * c, y2: o + SEAM * c, stroke: K.ink, "stroke-width": 2 })), svg.append(el("rect", { x: o, y: o, width: SEAM * c, height: SEAM * c, fill: "none", stroke: K.ink, "stroke-width": 2 }));
      let verdict = r.twice ? "double glow on the seam" : r.missed ? "a crack along the seam" : "every pixel drawn exactly once";
      status.textContent = `${r.drawn} pixels drawn for a square of 64: ${r.twice} twice, ${r.missed} missed. ${verdict[0].toUpperCase() + verdict.slice(1)}.`;
    };
    form.addEventListener("change", draw), draw(), gate(4, "56", {
      56: "The 8 seam centres count as outside for both triangles, so 64 − 8 = 56 pixels: a crack.",
      64: "Under “neither claims it” the 8 centres on the seam are outside both triangles. 64 − 8 = 56, and the gap shows as a crack.",
      72: "72 is what “both claim it” gives: 8 pixels drawn twice. “Neither” drops those 8 from both triangles: 56."
    }, () => {
      open = !0, form.querySelector('input[value="neither"]').checked = !0, draw();
    });
  }
  function sharedTile() {
    let svg = $("tile-svg"), choices = $("tile-choices"), draw = () => {
      let right = choices.querySelector("input:checked").value === "right", start = right ? 1 : 0, center = right ? 7 : 6;
      clear(svg, 320, 168);
      for (let row = 0; row < 3; row++)
        for (let col = 0; col < 4; col++) {
          let value = row * 4 + col + 1, x = 24 + col * 68, y = 12 + row * 48, active = col >= start && col < start + 3;
          svg.append(el("rect", { x, y, width: 64, height: 44, rx: 4, fill: active ? K.blue : K.idle })), value === center && svg.append(el("circle", { cx: x + 32, cy: y + 22, r: 17, fill: K.deep })), svg.append(label(x + 32, y + 29, value, 20, { fill: value === center ? K.card : K.ink, "text-anchor": "middle" }));
        }
      svg.append(el("rect", { x: 21 + start * 68, y: 9, width: 206, height: 146, fill: "none", stroke: K.deep, "stroke-width": 3, rx: 6 })), svg.setAttribute("aria-label", `Blurring pixel ${center}. Its nine inputs occupy the ${right ? "right" : "left"} three columns. Pixels 2, 3, 6, 7, 10 and 11 are shared by both blurs.`);
    };
    choices.addEventListener("change", draw), draw();
  }
  function rung5() {
    let svg = $("rung5-svg"), status = $("rung5-status"), rows = $("rung5-rows"), out = $("rung5-rows-out"), widest = schedule(8).cycles, draw = () => {
      let R = Number(rows.value), s = schedule(R);
      out.textContent = String(R);
      let colw = 36, ch = 13, x0 = 44, top = 104, coreX = x0 + 8 * colw + 10, w = coreX + colw + 8, h = top + widest * ch + 44;
      clear(svg, w, h), svg.append(label(10, 30, `${s.cycles} cycles: ${s.busy} busy, ${s.idle} idle`, 24));
      let fill = { run: K.blue, load: K.deep, parked: K.amber, ready: K.idle, done: K.paper };
      for (let r = 0; r < 8; r++) svg.append(label(x0 + r * colw + colw / 2 - 2, top - 12, `R${r + 1}`, 17, { fill: r < R ? K.ink : K.line, "text-anchor": "middle", "font-weight": 700 }));
      svg.append(label(coreX + colw / 2, top - 12, "core", 17, { "text-anchor": "middle", "font-weight": 700 })), svg.append(label(x0, top - 38, "rows R1 to R8, one column each", 17, { fill: K.soft }));
      for (let t = 0; t <= widest; t += 5) svg.append(label(x0 - 8, top + t * ch + 5, String(t), 14, { fill: K.soft, "text-anchor": "end" }));
      s.grid.forEach((cells, r) => cells.forEach((kind, t) => svg.append(el("rect", { x: x0 + r * colw, y: top + t * ch, width: colw - 4, height: ch - 2, fill: fill[kind] })))), s.core.forEach((busy, t) => {
        let kind = s.grid.some((cells) => cells[t] === "load") ? K.deep : K.blue;
        svg.append(el("rect", { x: coreX, y: top + t * ch, width: colw - 4, height: ch - 2, fill: busy ? kind : K.card, stroke: busy ? kind : K.miss, "stroke-width": 1 }));
      }), svg.append(label(10, h - 14, "time runs down: one box per cycle ↓", 17, { fill: K.soft })), status.textContent = `${R} ${R === 1 ? "row" : "rows"} of 5 steps each: ${s.cycles} cycles, ${s.busy} busy and ${s.idle} idle. The core works ${Math.round(100 * s.busy / s.cycles)}% of the time.`;
    };
    rows.addEventListener("input", draw), draw(), gate(5, "fewer", {
      fewer: `While one row waits ${LATENCY} cycles for memory, the scheduler hands the core to a row that is ready.`,
      same: "The scheduler does not wait for the parked row. Any row whose next step is ready steps in, so the wait is filled with other work.",
      more: "More rows add work, but that work lands in the gaps where the core would sit idle, so idle cycles go down."
    }, () => {
      rows.value = "4", draw();
    });
  }
  $("watch-poke") && (rung1(), rung2(), rung3(), rung4(), sharedTile(), rung5());
})();
