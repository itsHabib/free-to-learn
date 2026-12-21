(() => {
  // studio-engine.js
  var WHITE = "white", GREY = "grey", BLACK = "black";
  function reachable(heap, roots) {
    let seen = /* @__PURE__ */ new Set(), todo = [...roots];
    for (; todo.length; ) {
      let id = todo.pop();
      seen.has(id) || (seen.add(id), todo.push(...heap[id]));
    }
    return seen;
  }
  function countAndFree(heap, roots) {
    let count = Object.fromEntries(Object.keys(heap).map((id) => [id, 0]));
    for (let id of roots) count[id]++;
    for (let targets of Object.values(heap)) targets.forEach((t) => {
      count[t]++;
    });
    let freed = [], changed = !0;
    for (; changed; ) {
      changed = !1;
      for (let id of Object.keys(heap))
        count[id] !== 0 || freed.includes(id) || (freed.push(id), heap[id].forEach((t) => {
          count[t]--;
        }), changed = !0);
    }
    return { count, freed };
  }
  function abandonedLoop({ trace }) {
    let heap = { A: ["B"], B: ["A"] }, roots = [];
    if (trace) {
      let live = reachable(heap, roots);
      return { freed: Object.keys(heap).filter((id) => !live.has(id)), count: null };
    }
    return countAndFree(heap, roots);
  }
  function newMarker(heap, roots) {
    let color = Object.fromEntries(Object.keys(heap).map((id) => [id, WHITE])), m = { heap, color, todo: [], visits: [] };
    return roots.forEach((id) => shade(m, id, !0)), m;
  }
  function shade(m, id, queue) {
    m.color[id] === WHITE && (m.color[id] = GREY, queue && m.todo.push(id));
  }
  function markStep(m, { checkWhite = !0 } = {}) {
    let id = m.todo.shift();
    if (id === void 0) return !1;
    m.visits.push(id);
    for (let t of m.heap[id])
      checkWhite && m.color[t] !== WHITE || (m.color[t] = GREY, m.todo.push(t));
    return m.color[id] = BLACK, !0;
  }
  function finishMarking(m, opts = {}, maxVisits = 50) {
    for (; m.visits.length < maxVisits && markStep(m, opts); ) ;
    return m.todo.length === 0;
  }
  function sweep(m) {
    return Object.keys(m.color).filter((id) => m.color[id] === WHITE);
  }
  function threeColorWave({ checkWhite, maxVisits = 12 }) {
    let m = newMarker({ A: ["B"], B: ["C"], C: ["A"], D: [] }, ["A"]), finished = finishMarking(m, { checkWhite }, maxVisits);
    return { visits: m.visits, color: m.color, finished, freed: finished ? sweep(m) : [] };
  }
  function frameSlices({ budget, sliced, boxes = 2e3, room = 300, frameMs = 16 }) {
    let frames = [];
    sliced || frames.push(boxes);
    for (let left = boxes; sliced && left > 0; left -= budget) frames.push(Math.min(budget, left));
    let stutters = frames.filter((n) => n > room).length, frozenMs = stutters ? Math.round(Math.max(...frames) / room * frameMs) : 0;
    return { frames, stutters, frozenMs };
  }
  function swapScenario({ appRunsMidScan, guard, queueOnShade, withChild }) {
    let heap = { X: [], G: ["W"], W: withChild ? ["C"] : [], Z: [] };
    withChild && (heap.C = []);
    let roots = ["X", "G"], m = newMarker(heap, roots);
    markStep(m), appRunsMidScan || finishMarking(m), heap.X = ["W"], guard && m.color.X === BLACK && m.color.W === WHITE && shade(m, "W", queueOnShade), heap.G = [], finishMarking(m);
    let freed = sweep(m), live = reachable(heap, roots);
    return { freed, freedLive: freed.filter((id) => live.has(id)), color: { ...m.color } };
  }
  function pointerSwap({ appRunsMidScan }) {
    return swapScenario({ appRunsMidScan, guard: !1 });
  }
  function guardedSwap({ queueOnShade }) {
    return swapScenario({ appRunsMidScan: !0, guard: !0, queueOnShade, withChild: !0 });
  }

  // <stdin>
  var RUNGS = {
    1: ({ on }) => {
      let r = abandonedLoop({ trace: on }), boxes = ["A", "B"].map((id) => [`${id} ${r.freed.includes(id) ? "freed" : "kept"}${r.count ? ` · count ${r.count[id]}` : ""}`, r.freed.includes(id) ? "ok" : "lost"]), answer = r.freed.length === 2 ? "both" : r.freed.length ? "A" : "none";
      return { boxes, answer, why: on ? "No chain of arrows from a root reaches A or B any more, so tracing frees both." : "B still points at A and A still points at B, so each count stays at one. Neither is ever freed: a leak.", model: r };
    },
    2: ({ on }) => {
      let r = threeColorWave({ checkWhite: on }), boxes = r.visits.map((id, i) => [`${i + 1}. ${id}`, i < 3 ? "ok" : "lost"]);
      r.finished ? boxes.push(["D white · freed", "skip"]) : boxes.push(["still going…", "lost"]);
      let answer = r.finished ? "once" : "forever";
      return { boxes, answer, why: on ? "When C points back at A, A is already black, so it is skipped. The wave stops; D was never reached, so it is freed." : "Without the check, C paints A grey again, A paints B grey again, and the wave circles the loop with no end.", model: r };
    },
    3: ({ on, budget }) => {
      let r = frameSlices({ budget, sliced: on }), boxes = r.frames.map((n, i) => [`frame ${i + 1} · ${n.toLocaleString("en-US")}`, n > 300 ? "lost" : "ok"]), answer = r.stutters ? "yes" : "no", why = on ? r.stutters ? `Each slice of ${budget} is more than the 300 a frame has room for, so ${r.stutters} frames run late.` : `Each slice fits in a frame's spare time. The collection spreads over ${r.frames.length} frames and the game never stalls.` : `All 2,000 boxes in one frame: the picture freezes for about ${r.frozenMs} milliseconds.`;
      return { boxes, answer, why, model: r };
    },
    4: ({ on }) => {
      let r = pointerSwap({ appRunsMidScan: on }), boxes = ["X", "G", "W", "Z"].map((id) => [`${id} ${r.freed.includes(id) ? "freed" : "kept"}`, r.freedLive.includes(id) ? "lost" : r.freed.includes(id) ? "skip" : "ok"]), answer = r.freed.includes("W") ? "freed" : "kept";
      return { boxes, answer, why: on ? "X was already finished, so nobody checks its arrows again. G lost its arrow before it was checked. W stays white and is freed while X still points at it." : "With the program waiting, G is checked while it still points at W, so W turns black and survives. Only Z, true garbage, is freed.", model: r };
    },
    5: ({ on }) => {
      let r = guardedSwap({ queueOnShade: on }), boxes = ["X", "G", "W", "C", "Z"].map((id) => [`${id} ${r.freed.includes(id) ? "freed" : "kept"}`, r.freedLive.includes(id) ? "lost" : r.freed.includes(id) ? "skip" : "ok"]), answer = r.freedLive.length === 0 ? "none" : r.freedLive.join("") === "C" ? "C" : "WC";
      return { boxes, answer, why: on ? "W joins the to-visit list, so it is checked, C turns grey then black, and only Z, true garbage, is freed." : "W is grey, so it survives, but nothing ever checks its arrows. C stays white and is freed while W still points at it.", model: r };
    }
  };
  function diagramBox(x, y, width, label, detail, state = "plain") {
    return `<g class="diagram-box diagram-${state}" transform="translate(${x} ${y})">
    <rect x="${-width / 2}" y="-23" width="${width}" height="46" rx="5"/>
    <text y="${detail ? -2 : 5}">${label}</text>
    ${detail ? `<text class="box-detail" y="16">${detail}</text>` : ""}
  </g>`;
  }
  function diagramArrow(step, path) {
    return `<path class="diagram-arrow" d="${path}" marker-end="url(#studio-arrow-${step})"/>`;
  }
  function loopDiagram(run2) {
    let freed = run2?.freed.includes("A"), detail = freed ? "freed" : run2 ? "count 1" : "", state = freed ? "freed" : "plain", edges = [];
    return run2 || edges.push("M94 42H126"), freed || edges.push("M193 33H241", "M242 51H194"), { boxes: diagramBox(52, 42, 84, "Program", "") + diagramBox(160, 42, 62, "A", detail, state) + diagramBox(276, 42, 62, "B", detail, state), edges, caption: run2 ? freed ? "The program let go of A. Tracing freed the entire loop." : "The program let go of A. Each box still has one arrow pointing in." : "The program holds A. A and B hold each other.", height: 84 };
  }
  function waveDiagram(run2) {
    let colors = run2?.color ?? { A: "grey", B: "white", C: "white", D: "white" }, positions = { A: [155, 35], B: [269, 35], C: [212, 116], D: [48, 116] }, boxes = diagramBox(48, 35, 74, "Roots", "");
    for (let [id, [x, y]] of Object.entries(positions)) {
      let state = run2?.freed.includes(id) ? "freed" : colors[id];
      boxes += diagramBox(x, y, 70, id, state, state);
    }
    let edges = ["M85 35H118", "M190 35H232", "M261 58L228 90", "M200 93L169 61"], caption = run2 ? run2.finished ? "The wave finished the loop. D had no incoming arrow and was freed." : `After ${run2.visits.length} visits, A is grey again. The wave is still going.` : "The wave starts at A. Follow the loop back to A.";
    return { boxes, edges, caption, height: 151 };
  }
  function frameDiagram(run2) {
    if (!run2)
      return { boxes: diagramBox(76, 40, 126, "Heap", "2,000 boxes") + diagramBox(243, 40, 130, "One frame", "room for 300"), edges: ["M139 40H176"], caption: "The game and the collector share each frame.", height: 80 };
    let last = run2.frames.length - 1, indices = last === 0 ? [0] : [0, 1, last], boxes = "";
    for (let [slot, i] of indices.entries()) {
      let count = run2.frames[i];
      boxes += diagramBox(52 + slot * 108, 40, 94, `Frame ${i + 1}`, `${count.toLocaleString("en-US")} boxes`, count > 300 ? "late" : "plain");
    }
    let edges = last === 0 ? [] : ["M100 40H111", "M208 40H219"], caption = last === 0 ? "One frame had to check every box." : `The first two frames and the last of ${last + 1} are shown. ${run2.stutters} ran late.`;
    return { boxes, edges, caption, height: 80 };
  }
  function swapDiagram(step, run2) {
    let colors = run2?.color ?? { X: "black", G: "grey", W: "white", C: "white", Z: "white" }, positions = { X: [66, 90], G: [254, 90], W: [160, 151], Z: [254, 210] };
    step === "5" && (positions.C = [66, 210]);
    let boxes = diagramBox(160, 28, 80, "Roots", "");
    for (let [id, [x, y]] of Object.entries(positions)) {
      let state = run2?.freed.includes(id) ? "freed" : colors[id];
      boxes += diagramBox(x, y, 76, id, state, state);
    }
    let edges = ["M134 51L86 65", "M186 51L234 65", run2 ? "M88 113L135 126" : "M232 113L185 126"];
    step === "5" && edges.push("M139 174L90 185");
    let caption = "G holds the arrow to W. Z is out of reach.";
    return run2?.freedLive.length ? caption = step === "4" ? "X now points at W, even though W was freed." : "X now points at W. W still points at C, even though C was freed." : run2 && (caption = step === "4" ? "X got its arrow after G found W. Only Z was freed." : "X now points at W. Checking W saved C. Only Z was freed."), { boxes, edges, caption, height: 244 };
  }
  function drawDiagram(section, model) {
    let step = section.dataset.rung, figure = section.querySelector(".studio-diagram"), svg = figure.querySelector("svg"), scenes = { 1: loopDiagram, 2: waveDiagram, 3: frameDiagram }, scene = scenes[step] ? scenes[step](model) : swapDiagram(step, model);
    svg.setAttribute("viewBox", `0 0 320 ${scene.height}`), svg.setAttribute("aria-label", scene.caption), svg.innerHTML = `<defs><marker id="studio-arrow-${step}" viewBox="0 0 8 8" refX="7" refY="4"
    markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto">
    <path class="diagram-tip" d="M0 0L8 4L0 8Z"/></marker></defs>
    ${scene.edges.map((path) => diagramArrow(step, path)).join("")}${scene.boxes}`, figure.querySelector("figcaption").textContent = scene.caption;
  }
  function renderBoxes(boxes) {
    let row = document.createElement("div");
    row.className = "boxes";
    for (let [label, state] of boxes) {
      let box = document.createElement("span");
      box.className = `box box-${state}`, box.textContent = label, row.append(box);
    }
    return row;
  }
  function verdictText(guess, answer) {
    return guess === answer ? "Your prediction held." : "Your prediction failed. Look at what happened before reading why.";
  }
  function settings(section) {
    let slider = section.querySelector("[data-budget]");
    return { on: section.querySelector("[data-switch]").checked, budget: slider ? Number(slider.value) : 0 };
  }
  function run(section) {
    let guess = section.querySelector("input[type=radio]:checked")?.value, result = RUNGS[section.dataset.rung](settings(section)), passed = guess === result.answer, verdict = document.createElement("p");
    verdict.className = passed ? "verdict verdict-held" : "verdict verdict-failed", verdict.textContent = verdictText(guess, result.answer);
    let why = document.createElement("p");
    why.textContent = result.why;
    let out = section.querySelector("[data-outcome]");
    out.replaceChildren(verdict, renderBoxes(result.boxes), why), drawDiagram(section, result.model), out.hidden = !1;
  }
  function showLines(section) {
    let on = section.querySelector("[data-switch]").checked;
    section.querySelectorAll(".toggle-line").forEach((line) => {
      let active = line.classList.contains("toggle-inverse") ? !on : on;
      line.classList.toggle("removed", !active);
    });
  }
  function wire(section) {
    let button = section.querySelector("[data-run]"), hide = () => {
      section.querySelector("[data-outcome]").hidden = !0, drawDiagram(section);
    };
    section.querySelectorAll("input[type=radio]").forEach((radio) => {
      radio.addEventListener("change", () => {
        button.disabled = !1, hide();
      });
    }), section.querySelector("[data-switch]").addEventListener("change", () => {
      showLines(section), hide();
    });
    let slider = section.querySelector("[data-budget]");
    slider?.addEventListener("input", () => {
      section.querySelector("[data-budget-out]").textContent = slider.value, hide();
    }), button.addEventListener("click", () => run(section)), showLines(section), drawDiagram(section);
  }
  document.querySelectorAll(".studio .rung").forEach(wire);
  location.hash === "#studio" && document.getElementById("studio")?.scrollIntoView();
})();
