(async () => {
"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res, err) => function() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: !0 });
};

// visual-models.mjs
function architectureAt(tick = 0) {
  if (!Number.isInteger(tick) || tick < 0 || tick > 24) throw new RangeError("Tick must be an integer from 0 to 24.");
  let step = tick === 0 ? -1 : (tick - 1) % 3, scalarSample = Math.ceil(tick / 3), vectorBatch = Math.floor((tick - 1) / 3), row = (kind, cells, completed) => ({ kind, cells, completed, total: 8 });
  return {
    tick,
    rows: [
      row("scalar", [0, 1, 2].map((stage) => stage === step && tick > 0 ? [scalarSample] : []), Math.min(8, Math.floor(tick / 3))),
      row("simd", [0, 1, 2].map((stage) => stage === step && tick > 0 && vectorBatch < 2 ? [1, 2, 3, 4].map((n) => n + vectorBatch * 4) : []), Math.min(8, Math.floor(tick / 3) * 4)),
      row("pipeline", [0, 1, 2].map((stage) => tick - stage >= 1 && tick - stage <= 8 ? [tick - stage] : []), clamp(tick - 2, 0, 8))
    ]
  };
}
function initialClock() {
  return { edge: 0, input: 1, a: 0, b: 0, history: [] };
}
function setClockInput(state2, input) {
  if (![0, 1, 2, 3].includes(input)) throw new RangeError("Input must be a two-bit value, 0–3.");
  return { ...state2, input };
}
function clockEdge(state2) {
  let row = { edge: state2.edge + 1, input: state2.input, aBefore: state2.a, bBefore: state2.b, a: state2.input, b: state2.a };
  return { ...state2, edge: row.edge, a: row.a, b: row.b, history: [...state2.history, row].slice(-8) };
}
function initialFifo(mode = "backpressure") {
  if (!["backpressure", "drop"].includes(mode)) throw new RangeError("Unknown source mode.");
  return { tick: 0, mode, capacity: 3, queue: [], next: 1, pending: !1, sent: 0, accepted: 0, delivered: [], dropped: 0, history: [] };
}
function fifoEdge(state2, { valid = !0, ready = !1 } = {}) {
  let before = [...state2.queue], offeredValid = valid || state2.mode === "backpressure" && state2.pending, outputValid = before.length > 0, output = outputValid && ready ? before[0] : null, sourceReady = before.length < state2.capacity || output !== null, input = offeredValid ? state2.next : null, accepted = offeredValid && sourceReady, dropped = offeredValid && !sourceReady && state2.mode === "drop", stalled = offeredValid && !sourceReady && state2.mode === "backpressure", advancesSource = accepted || dropped, queue = output === null ? [...before] : before.slice(1);
  accepted && queue.push(input);
  let row = { tick: state2.tick + 1, input, sourceReady, consumerReady: ready, outputValid, accepted, dropped, stalled, output, before, after: [...queue] };
  return {
    ...state2,
    tick: row.tick,
    queue,
    pending: stalled,
    next: state2.next + Number(advancesSource),
    sent: state2.sent + Number(advancesSource),
    accepted: state2.accepted + Number(accepted),
    dropped: state2.dropped + Number(dropped),
    delivered: output === null ? state2.delivered : [...state2.delivered, output],
    history: [...state2.history, row].slice(-10)
  };
}
function timingAt(cuts = [!1, !1, !1], cycle = 0) {
  if (!Array.isArray(cuts) || cuts.length !== 3 || cuts.some((cut) => typeof cut != "boolean")) throw new TypeError("Three boolean register-cut choices are required.");
  let delaysNs = [3, 2, 4, 2], segments = [], first = 0, delayNs = 0;
  for (let index = 0; index < delaysNs.length; index += 1) {
    if (delayNs += delaysNs[index], index !== 3 && !cuts[index]) continue;
    let blocks = "ABCD".slice(first, index + 1);
    segments.push({ blocks, delayNs, budgetNs: delayNs + 1 }), first = index + 1, delayNs = 0;
  }
  let stages = segments.length;
  if (!Number.isInteger(cycle) || cycle < 0 || cycle > stages) throw new RangeError("Cycle must be an integer from 0 through the stage count.");
  let periodNs = Math.max(...segments.map((segment) => segment.budgetNs));
  return {
    cuts: [...cuts],
    delaysNs,
    allowanceNs: 1,
    targetNs: 7,
    segments,
    stages,
    partition: segments.map((segment) => segment.blocks).join(" | "),
    periodNs,
    latencyNs: stages * periodNs,
    meetsTarget: periodNs <= 7,
    cycle,
    elapsedNs: cycle * periodNs,
    complete: cycle === stages
  };
}
function dotAt({ x = [2, -1, 3, 0], weights = [[1, 2, -1, 1], [-1, 1, 2, 0]], lanes = 1, bandwidth = 4, resident = !1 } = {}, step = 0) {
  let vectorValid = (values) => Array.isArray(values) && values.length === 4 && values.every((value) => Number.isInteger(value) && value >= -8 && value <= 7);
  if (!vectorValid(x) || !Array.isArray(weights) || weights.length !== 2 || !weights.every(vectorValid)) throw new RangeError("Inputs and weights must be signed four-bit integers, -8 through 7.");
  if (![1, 2, 8].includes(lanes) || ![1, 4, 12].includes(bandwidth) || typeof resident != "boolean") throw new RangeError("Unsupported dot-product schedule or transfer setting.");
  let computeSteps = { 1: 8, 2: 4, 8: 3 }[lanes], loadWords = resident ? 4 : 12, loadSteps = Math.ceil(loadWords / bandwidth), returnSteps = Math.ceil(2 / bandwidth), totalSteps = loadSteps + computeSteps + returnSteps;
  if (!Number.isInteger(step) || step < 0 || step > totalSteps) throw new RangeError("Step is outside this dot-product schedule.");
  let sums = [0, 0], products = [Array(4).fill(null), Array(4).fill(null)], pairs = null, trace = [];
  for (let current = 1; current <= step; current += 1) {
    let compute = current - loadSteps;
    if (compute <= 0) {
      trace.push({ step: current, phase: "load", text: `Loaded ${Math.min(loadWords, current * bandwidth)} of ${loadWords} transfer words.`, operations: [] });
      continue;
    }
    if (compute > computeSteps) {
      trace.push({ step: current, phase: "return", text: `Returned ${Math.min(2, (compute - computeSteps) * bandwidth)} of 2 score words.`, operations: [] });
      continue;
    }
    if (lanes === 8) {
      if (compute === 1) for (let row = 0; row < 2; row += 1) products[row] = weights[row].map((weight, index2) => weight * x[index2] || 0);
      if (compute === 2 && (pairs = products.map((row) => [row[0] + row[1], row[2] + row[3]])), compute === 3) for (let row = 0; row < 2; row += 1) sums[row] = pairs[row][0] + pairs[row][1];
      trace.push({ step: current, phase: "compute", text: { 1: "Eight products become available; the sums are not ready.", 2: "Four pairwise sums become available; the final sums are not ready.", 3: "Two final additions produce the score vector." }[compute], operations: [] });
      continue;
    }
    let index = lanes === 1 ? (compute - 1) % 4 : compute - 1, operations = (lanes === 1 ? [Math.floor((compute - 1) / 4)] : [0, 1]).map((row) => {
      let before = sums[row], product = x[index] * weights[row][index] || 0;
      return products[row][index] = product, sums[row] += product, { row, index, x: x[index], weight: weights[row][index], product, before, after: sums[row] };
    });
    trace.push({ step: current, phase: "compute", text: operations.map((op) => `y${op.row}: ${op.before} + (${op.x} × ${op.weight}) = ${op.after}`).join("; "), operations });
  }
  let computeDone = clamp(step - loadSteps, 0, computeSteps), scoresReady = computeDone === computeSteps;
  return {
    x: [...x],
    weights: weights.map((row) => [...row]),
    lanes,
    bandwidth,
    resident,
    loadWords,
    loadSteps,
    computeSteps,
    returnSteps,
    totalSteps,
    step,
    computeDone,
    loadedWords: Math.min(loadWords, step * bandwidth),
    returnedWords: clamp((step - loadSteps - computeSteps) * bandwidth, 0, 2),
    multipliers: lanes,
    adders: { 1: 1, 2: 2, 8: 6 }[lanes],
    peakOperandValues: { 1: 2, 2: 3, 8: 12 }[lanes],
    productBits: 8,
    accumulatorBits: 10,
    products,
    pairs,
    sums,
    scoresReady,
    winner: scoresReady ? +(sums[1] > sums[0]) : null,
    complete: step === totalSteps,
    phase: trace.at(-1)?.phase || "ready",
    trace
  };
}
var clamp, architectureRules, init_visual_models = __esm({
  "visual-models.mjs"() {
    clamp = (value, lo, hi) => Math.max(lo, Math.min(hi, value));
    architectureRules = {
      scalar: { title: "Scalar CPU model", subtitle: "One sample, one operation at a time", first: 3, interval: 3, finish: 24 },
      simd: { title: "4-lane SIMD model", subtitle: "One operation across four samples", first: 3, interval: 3, finish: 6 },
      pipeline: { title: "Custom FPGA pipeline", subtitle: "Three stages work on different samples", first: 3, interval: 1, finish: 10 }
    };
  }
});

// visual-lab.mjs
var visual_lab_exports = {};
__export(visual_lab_exports, {
  mountFpgaVisual: () => mountFpgaVisual,
  renderConnectionDiagram: () => renderConnectionDiagram
});
function predictionPrompt(kind, state2) {
  return kind === "timing" ? `${predictionQuestions.timing} Selected logic groups: ${timingAt(state2.cuts).partition}.` : kind === "dot" ? `${predictionQuestions.dot} x=${JSON.stringify(state2.x.map(Number))}; W=${JSON.stringify(state2.weights.map((row) => row.map(Number)))}; layout=${state2.lanes}; bandwidth=${state2.bandwidth} padded 16-bit words per transfer step; weights already resident=${state2.resident}.` : predictionQuestions[kind];
}
function architectureView(state2, id) {
  let model = architectureAt(state2.tick), committed = state2.prediction !== null, rows = model.rows.map((row) => {
    let rules = architectureRules[row.kind], stages = ["A · scale", "B · offset", "C · limit"].map((stage, i) => `<div class="fv-stage ${row.cells[i].length ? "fv-active" : ""}"><span class="fv-stage-label">${stage}</span><div class="fv-tokens">${row.cells[i].length ? row.cells[i].map((n) => chip(`S${n}`)).join("") : empty("—")}</div></div>`).join("");
    return `<article class="fv-architecture-row"><div class="fv-row-title"><h4>${rules.title}</h4><p>${rules.subtitle}</p></div><div class="fv-stages">${stages}</div><div class="fv-count"><output aria-label="${row.completed} of 8 samples completed">${row.completed}<small> / 8</small></output><span>done</span></div></article>`;
  }).join(""), prompt = predictionQuestions.architecture, prediction2 = committed ? `<details class="fv-past-prediction"><summary>Your prediction: ${html({ scalar: "scalar CPU first", simd: "4-lane SIMD first", pipeline: "FPGA pipeline first", same: "all on the same tick" }[state2.prediction])}.</summary><p>${prompt}</p></details>` : `<fieldset class="fv-prediction"><legend>Predict before stepping</legend><p>${prompt}</p><div class="fv-choices">${choices(`${id}-prediction`, predictionOptions.architecture, state2.choice)}</div>${button("Commit prediction", "commit", !state2.choice)}</fieldset>`, result = state2.tick >= 3 ? feedback(state2.prediction === "same", "All first results appear at tick 3. More parallel work changes how many results follow, not the three operations that the first sample needs.") : "", metrics = state2.tick >= 3 ? '<div class="fv-metric-notes"><p><span>Latency</span> First result: <b>3 model ticks</b> for all three.</p><p><span>Throughput</span> Scalar: <b>1 every 3 ticks</b>. SIMD: <b>4 every 3 ticks</b>. Pipeline, once filled: <b>1 each tick</b>.</p></div>' : "";
  return `${heading("01", "Same work. Different schedules.", "Follow eight samples through three operations. S1 means sample 1.")} ${scope}
    <div class="fv-architecture">${rows}</div>
    <div class="fv-toolbar"><div class="fv-tick">Tick <output>${state2.tick}</output><span> / 24</span></div>${button("Step one tick", "step", !committed || state2.tick === 24, !0)}${button("Reset", "reset")}</div>
    ${prediction2}<div class="fv-result" aria-live="polite">${result}${metrics}</div>
    <details class="fv-details"><summary>Read the model assumptions</summary><p>These are ideal schedules, not benchmarks. A real CPU also pipelines instructions and may use several execution units; a GPU usually schedules many SIMD-like groups. An FPGA can have one pipeline, many lanes, both, or neither. Clock frequency, memory movement, I/O, precision and stalls can dominate measured performance. No nanoseconds or speedup claims are implied.</p><p>A, B and C represent scaling, adding an offset and limiting a sample. This model tracks scheduling only, not arithmetic values. A shown token did that operation on the most recent tick. The count increments when C completes; a pipeline token may appear in C and in that count on the same tick.</p></details>`;
}
function clockView(state2, id) {
  let model = state2.model, before = state2.firstBefore, prompt = predictionQuestions.clock, prediction2 = state2.prediction !== null ? `<details class="fv-past-prediction"><summary>Your first-edge prediction: B = ${state2.prediction}.</summary><p>${prompt}</p></details>` : `<fieldset class="fv-prediction"><legend>Predict the first edge</legend><p>${prompt}</p><div class="fv-choices">${choices(`${id}-prediction`, predictionOptions.clock, state2.choice)}</div>${button("Commit prediction", "commit", state2.choice === null)}</fieldset>`, rows = model.history.map((row) => `<tr><th scope="row">${row.edge}</th><td>${row.input}</td><td>${row.aBefore} → ${row.a}</td><td>${row.bBefore} → ${row.b}</td></tr>`).join(""), firstResult = model.edge > 0 ? feedback(state2.prediction === String(before.a), `B became ${before.a}, the old value of A. A became ${before.input}. Both capture together; the new value of A does not pass through B on the same edge.`) : "";
  return `${heading("02", "An edge is a shared moment.", "Change the input between edges. Watch what the registers keep.")} ${scope}
    <div class="fv-register-chain"><div class="fv-register fv-input"><span>Input D</span><output>${model.input}</output><code>${binary(model.input)}</code><small>can change between edges</small></div><span class="fv-arrow" aria-hidden="true">→</span><div class="fv-register"><span>Register A · Q</span><output>${model.a}</output><code>${binary(model.a)}</code><small>captures D at the edge</small></div><span class="fv-arrow" aria-hidden="true">→</span><div class="fv-register"><span>Register B · Q</span><output>${model.b}</output><code>${binary(model.b)}</code><small>captures A at the edge</small></div></div>
    <div class="fv-clock-line"><svg viewBox="0 0 360 46" role="img" aria-label="A rising clock edge goes from low to high. Both registers sample on that same edge."><path d="M4 34 H65 V12 H145 V34 H225 V12 H310 V34 H356"/><path class="fv-clock-marker" d="M65 42V2m-5 7 5-7 5 7"/><text x="76" y="10">rising edge</text></svg><span>One clock reaches A and B.</span></div>
    <div class="fv-toolbar"><label class="fv-select">Input D <select data-field="input" aria-label="Input D, two-bit value from 0 to 3" ${state2.prediction !== null && model.edge === 0 ? "disabled" : ""}>${[0, 1, 2, 3].map((n) => `<option value="${n}" ${model.input === n ? "selected" : ""}>${n} · ${binary(n)}</option>`).join("")}</select></label><div class="fv-tick">Edge <output>${model.edge}</output></div>${button("Step rising edge", "step", state2.prediction === null, !0)}${button("Reset", "reset")}</div>
    <p class="fv-state">${model.edge === 0 ? "Clock paused. A = 0 and B = 0. Changing D alone does not update either register." : `Clock paused after edge ${model.edge}. A = ${model.a}; B = ${model.b}. Input D is ${model.input}. Each step captures A ← D and B ← old A.`}</p>
    ${prediction2}<div class="fv-result" aria-live="polite">${firstResult}</div>
    <details class="fv-details" ${model.edge > 0 ? "open" : ""}><summary>Inspect the edge history</summary><div class="fv-table-wrap"><table><caption>Most recent eight edges. Values are decimal; two-bit registers hold 0–3.</caption><thead><tr><th scope="col">Edge</th><th scope="col">D sampled</th><th scope="col">A: before → after</th><th scope="col">B: before → after</th></tr></thead><tbody>${rows || '<tr><td colspan="4">No edges yet.</td></tr>'}</tbody></table></div></details>
    <p class="fv-footnote">The model assumes stable inputs and an ideal common clock. Real setup/hold timing, clock skew and crossing clock domains require additional design checks.</p>`;
}
function filledFifo(mode) {
  let model = initialFifo(mode);
  for (let i = 0; i < 3; i += 1) model = fifoEdge(model);
  return model;
}
function fifoView(state2, id) {
  let m = state2.model, sourceValid = state2.valid || m.pending, initial = m.tick === 3, expected = m.mode === "backpressure" ? "held" : "dropped", labels = { held: "held by the source", dropped: "dropped and counted", extra: "stored in a fourth slot" }, sourceText = m.mode === "backpressure" ? "Can wait: holds one event until accepted." : "Cannot wait: emits a new event each tick.", slots = Array.from({ length: m.capacity }, (_, i) => `<div class="fv-slot"><span>Slot ${i + 1}${i === 0 ? " · oldest" : ""}</span>${m.queue[i] ? chip(`#${m.queue[i]}`) : empty("empty")}</div>`).join(""), last = m.history.at(-1), outcome = last.stalled ? `Event #${last.input} is held at the source. It has not entered the FIFO.` : last.dropped ? `Event #${last.input} was dropped because the FIFO was full.` : last.accepted ? `Event #${last.input} entered the FIFO.` : "The source offered no event.", rows = m.history.map((row) => `<tr><th scope="row">${row.tick}</th><td>${row.input === null ? "—" : `#${row.input}`}</td><td>${row.sourceReady ? "1" : "0"}</td><td>${row.consumerReady ? "1" : "0"}</td><td>${row.accepted ? "accepted" : row.dropped ? "dropped" : row.stalled ? "held" : "idle"}</td><td>${row.output === null ? "—" : `#${row.output}`}</td><td>${row.after.map((n) => `#${n}`).join(" ") || "empty"}</td></tr>`).join("");
  return `${heading("03", "A buffer buys time, not infinite room.", "A FIFO keeps accepted events in first-in, first-out order.")} ${scope}
    <div class="fv-mode"><label>Source behavior <select data-field="mode"><option value="backpressure" ${m.mode === "backpressure" ? "selected" : ""}>Can wait · backpressure</option><option value="drop" ${m.mode === "drop" ? "selected" : ""}>Cannot wait · count drops</option></select></label><p>${sourceText} Changing this choice restarts the case.</p></div>
    <div class="fv-fifo-flow"><div class="fv-endpoint"><span>Source offers</span><output>${sourceValid ? `#${m.next}` : "—"}</output><small>valid = ${Number(sourceValid)}</small></div><span class="fv-arrow" aria-hidden="true">→</span><div class="fv-queue">${slots}<span class="fv-queue-label">FIFO · ${m.queue.length} / ${m.capacity} occupied</span></div><span class="fv-arrow" aria-hidden="true">→</span><div class="fv-endpoint"><span>Consumer</span><output>${state2.ready ? "ready" : "paused"}</output><small>ready = ${Number(state2.ready)}</small></div></div>
    <div class="fv-meter-row"><div><span>Accepted</span><output>${m.accepted}</output></div><div><span>Delivered</span><output>${m.delivered.length}</output></div><div><span>Dropped</span><output>${m.dropped}</output></div></div>
    <div class="fv-toolbar"><div class="fv-tick">Tick <output>${m.tick}</output></div>${button("Step one tick", "step", state2.prediction === null, !0)}${button("Reset", "reset")}<label class="fv-check"><input type="checkbox" data-field="ready" ${state2.ready ? "checked" : ""} ${initial ? "disabled" : ""}> Consumer ready</label><label class="fv-check"><input type="checkbox" data-field="valid" ${state2.valid ? "checked" : ""} ${initial || m.pending ? "disabled" : ""}> Source offers events</label></div>
    ${m.pending ? '<p class="fv-footnote">The pending event must stay valid until accepted. Let the consumer drain a slot before pausing new source events.</p>' : ""}
    <p class="fv-state" aria-live="polite">${initial ? "Starting case: events #1, #2 and #3 already fill all three slots. The consumer is paused." : `${outcome} ${last.output === null ? "Nothing left the FIFO." : `Event #${last.output} reached the consumer.`}`}</p>
    ${state2.prediction !== null ? `<details class="fv-past-prediction"><summary>Your full-buffer prediction: ${labels[state2.prediction]}.</summary><p>${predictionQuestions.fifo}</p></details>` : `<fieldset class="fv-prediction"><legend>Predict the full-buffer edge</legend><p>${predictionQuestions.fifo}</p><div class="fv-choices">${choices(`${id}-prediction`, predictionOptions.fifo, state2.choice)}</div>${button("Commit prediction", "commit", !state2.choice)}</fieldset>`}
    <div class="fv-result" aria-live="polite">${initial ? "" : feedback(state2.prediction === expected, m.mode === "backpressure" ? "At the first full-buffer edge, event #4 stayed at the source. Ready = 0 prevented an input transfer; a cooperative source keeps valid and the event stable until accepted." : "At the first full-buffer edge, event #4 was lost and the drop counter increased. A source that cannot pause needs enough buffering or an explicit loss policy; backpressure alone cannot preserve its event.")}</div>
    <details class="fv-details" ${initial ? "" : "open"}><summary>Inspect the event timeline</summary><div class="fv-table-wrap"><table><caption>Most recent ten ticks. Input ready includes a slot released by a simultaneous delivery.</caption><thead><tr><th scope="col">Tick</th><th scope="col">Offered</th><th scope="col">Input ready</th><th scope="col">Consumer ready</th><th scope="col">Input result</th><th scope="col">Delivered</th><th scope="col">Queue after</th></tr></thead><tbody>${rows}</tbody></table></div></details>
    <p class="fv-footnote">A transfer occurs only when valid and ready are both 1 at the edge. This FIFO can remove an old event and fill the freed slot on the same edge, even when it starts full. A newly accepted event cannot also leave on that edge. Other FIFO designs may have different full/empty timing; check their contract. This model uses one clock domain.</p>`;
}
function renderConnectionDiagram() {
  return `${heading("04", "Configure the circuit. Then talk to it.", "Loading a design and exchanging application data are different jobs.")} ${scope}
    <div class="fv-path-caption">Application data · request and response</div><ol class="fv-connection-path"><li><span>01</span><h4>Host software</h4><p>A serial application sends bytes.</p></li><li><span>02</span><h4>USB–UART bridge</h4><p>A board chip converts USB data to serial signals.</p></li><li><span>03</span><h4>UART logic</h4><p>Your FPGA design receives bytes and sends replies.</p></li><li><span>04</span><h4>Custom circuit</h4><p>A parser routes the request to registers or a datapath.</p></li></ol>
    <p class="fv-response"><span aria-hidden="true">←</span> Response bytes return through UART logic, the USB–UART bridge, then host software.</p>
    <div class="fv-configuration"><span>Configuration path · separate job</span><p>Programming software → USB / JTAG interface → FPGA configuration memory</p><p>The bitstream defines the circuit, including any UART logic. Sending serial bytes does not by itself install a new circuit.</p></div>
    <p class="fv-footnote">On Nexys Video, the UART micro-USB connector and the programming/JTAG micro-USB connector are distinct. A bridge chip does not make your custom application protocol automatically: the loaded design still needs UART and command logic. Board, cable, driver and design readiness are unverified here. No device is connected by this diagram.</p>
    <details class="fv-details"><summary>Where this can lead</summary><div class="fv-applications"><p><span>Audio</span> Mix samples or shape sound; software edits parameters.</p><p><span>Video</span> Generate timing or process pixels; software loads a palette.</p><p><span>Protocols</span> Translate messages; software configures the rules.</p><p><span>Small CPU</span> Build a processor; software becomes its program.</p><p><span>Networks</span> Inspect or route packet fields; software sets policy.</p><p><span>Instruments</span> Capture timestamped digital events; software plots traces.</p></div><p>These are application directions, not tested projects or promises of board support.</p></details>`;
}
function timingView(state2, id) {
  let plan = timingAt(state2.cuts, state2.cycle), committed = state2.prediction !== null, revealed = state2.cycle > 0, capturedAfter = revealed ? plan.segments[state2.cycle - 1].blocks.at(-1) : null, blocks = plan.delaysNs.map((delay, index) => `<div class="fv-delay-block" aria-label="Logic block ${"ABCD"[index]}, delay ${delay} nanoseconds"><span>${"ABCD"[index]}</span><output>${delay}<small>ns</small></output></div>${index < 3 ? `<span class="fv-cut-mark ${state2.cuts[index] ? "fv-cut-register" : ""} ${state2.cuts[index] && capturedAfter === "ABCD"[index] ? "fv-register-captured" : ""}" aria-label="${state2.cuts[index] ? "Register cut" : "Wire without a register"}">${state2.cuts[index] ? "R" : "→"}</span>` : ""}`).join(""), cuts = state2.cuts.map((cut, index) => `<label class="fv-check"><input type="checkbox" data-field="cut" value="${index}" ${cut ? "checked" : ""} ${committed ? "disabled" : ""}> Cut after ${"ABC"[index]}</label>`).join(""), draft = committed ? `<details class="fv-past-prediction"><summary>Your prediction: ${state2.prediction.meetsTarget ? "meets" : "misses"} target; ${state2.prediction.latencyNs} ns first-item latency.</summary><p>${predictionPrompt("timing", state2)}</p></details>` : `<fieldset class="fv-prediction"><legend>Predict before revealing the budget</legend><p>${predictionPrompt("timing", state2)}</p><div class="fv-choices">${choices(`${id}-prediction`, predictionOptions.timing, state2.draftMeets)}</div><label class="fv-latency-input">First-item latency <span><input type="number" data-field="latency" min="1" max="64" step="1" inputmode="numeric" value="${html(state2.draftLatency)}" aria-label="Predicted first-item latency, integer 1 to 64 nanoseconds"> ns</span></label>${button("Commit prediction", "commit", state2.choice === null)}</fieldset>`, correct = committed && state2.prediction.meetsTarget === plan.meetsTarget && state2.prediction.latencyNs === plan.latencyNs, result = revealed ? `${feedback(correct, `${plan.partition} needs a ${plan.periodNs} ns minimum period and ${plan.stages} cycle${plan.stages === 1 ? "" : "s"} for the first item: ${plan.stages} × ${plan.periodNs} = ${plan.latencyNs} ns. It ${plan.meetsTarget ? "meets" : "misses"} the 7 ns period target. A shorter period and a shorter first-item latency are separate goals.`)}
    <div class="fv-timing-metrics"><div><span>Minimum period</span><output>${plan.periodNs}<small> ns</small></output><p>target ≤ ${plan.targetNs} ns</p></div><div><span>First-item latency</span><output>${plan.latencyNs}<small> ns</small></output><p>${plan.stages} cycle${plan.stages === 1 ? "" : "s"} × ${plan.periodNs} ns</p></div></div>
    <div class="fv-budget"><h4>Each stage’s period budget</h4>${plan.segments.map((segment) => `<div class="fv-budget-row"><span>${segment.blocks}</span><div class="fv-budget-track"><span class="fv-budget-bar fv-budget-${segment.budgetNs}"></span><span class="fv-target-mark" aria-hidden="true"></span></div><span>${segment.delayNs} + 1 = ${segment.budgetNs} ns</span></div>`).join("")}<p>Bar = logic delay + 1 ns register allowance. Vertical mark = 7 ns target. Longest bar sets the minimum period.</p></div>` : "", progress = revealed ? `Paused after edge ${state2.cycle} of ${plan.stages}, ${plan.elapsedNs} ns after input launch. ${plan.complete ? "The first item reached the output register." : `The first item reached the register after logic ${plan.segments[state2.cycle - 1].blocks}; the output is not ready yet.`}` : `Selected groups: ${plan.partition}. Input is launched from an input register at time 0; an output register captures the final result. No result has been revealed.`;
  return `${heading("05", "A faster clock can still mean a later first result.", "Choose where registers divide four hypothetical logic delays.")} ${scope}
    <div class="fv-timing-logic">${blocks}</div><div class="fv-cut-controls">${cuts}</div>
    <p class="fv-footnote">R marks an added register between logic blocks. Input and output registers are always present. Changing cuts clears the draft prediction.</p>
    <div class="fv-timing-rule"><p>Minimum period = longest group delay + <b>1 ns</b>.</p><p>First-item latency = number of groups × that period.</p></div>
    <div class="fv-toolbar"><div class="fv-tick">Edge <output>${state2.cycle}</output></div>${button(state2.cycle === 0 ? "Reveal and step edge" : "Step next edge", "step", !committed || plan.complete, !0)}${committed ? button("Reconfigure cuts", "reconfigure") : ""}${button("Reset", "reset")}</div>
    <p class="fv-state">${progress}</p>${draft}<div class="fv-result">${result}</div>
    <details class="fv-details"><summary>Scope of this timing example</summary><p>All delays and the 7 ns target are authored, hypothetical numbers. The model runs each configuration at its own computed minimum period, assumes no stalls and counts the registered output after one full period per group. It excludes routing, hold timing, clock skew, jitter, clock-domain crossings and real timing constraints. It does not establish an achieved frequency or timing closure for any device.</p><p>Splitting logic also adds storage and requires matching data/control alignment in a real design. A period that passes this arithmetic model still needs implementation and timing analysis.</p></details>`;
}
function timingChoice(state2) {
  let value = Number(state2.draftLatency);
  return state2.draftMeets === null || state2.draftLatency === "" || !Number.isInteger(value) || value < 1 || value > 64 ? null : { meetsTarget: state2.draftMeets === "yes", latencyNs: value };
}
function dotConfig(state2) {
  return [...state2.x, ...state2.weights.flat()].every(dotInteger) ? { x: state2.x.map(Number), weights: state2.weights.map((row) => row.map(Number)), lanes: state2.lanes, bandwidth: state2.bandwidth, resident: state2.resident } : null;
}
function dotChoice(state2) {
  let steps = Number(state2.draftSteps);
  return !dotConfig(state2) || state2.draftWinner === null || state2.draftSteps === "" || !Number.isInteger(steps) || steps < 1 || steps > 16 ? null : { winner: Number(state2.draftWinner), computeSteps: steps };
}
function clearDotOutcome(state2) {
  return { ...state2, step: 0, choice: null, prediction: null, draftWinner: null, draftSteps: "" };
}
function dotView(state2, id) {
  let config = dotConfig(state2), plan = dotAt(config || { lanes: state2.lanes, bandwidth: state2.bandwidth, resident: state2.resident }, state2.step), started = state2.step > 0, rows = [state2.x, ...state2.weights].map((values, row) => `<tr><th scope="row">${["x", "W₀", "W₁"][row]}</th>${values.map((value, col) => `<td><input type="text" inputmode="numeric" maxlength="3" data-field="operand" data-cell="${row}-${col}" value="${html(value)}" aria-label="${row === 0 ? `Input x[${col}]` : `Weight W[${row - 1}][${col}]`}, integer -8 through 7" aria-invalid="${!dotInteger(value)}"></td>`).join("")}</tr>`).join(""), matrix = `<table class="fv-dot-inputs"><caption>Editable operands · signed 4-bit integers, −8 to 7</caption><thead><tr><th scope="col">Row</th>${[0, 1, 2, 3].map((n) => `<th scope="col">k=${n}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table>`, controls = `<div class="fv-dot-settings"><label>Arithmetic layout<select data-field="dot-lanes">${[[1, "1 reused MAC"], [2, "2 MACs · one per output"], [8, "8 multipliers + reduction tree"]].map(([value, label]) => `<option value="${value}" ${state2.lanes === value ? "selected" : ""}>${label}</option>`).join("")}</select></label><label>Transfer bandwidth<select data-field="dot-bandwidth">${[1, 4, 12].map((n) => `<option value="${n}" ${state2.bandwidth === n ? "selected" : ""}>${n} × 16-bit words / transfer step</option>`).join("")}</select></label><label class="fv-check"><input type="checkbox" data-field="dot-resident" ${state2.resident ? "checked" : ""}> Weights already resident</label></div>`, phases = `<ol class="fv-dot-phases">${[["load", "Load", plan.loadSteps], ["compute", "Compute", started ? plan.computeSteps : "?"], ["return", "Return", plan.returnSteps]].map(([phase, name, count]) => `<li ${plan.phase === phase ? 'class="fv-phase-current"' : ""}><span>${name}</span><output>${count}</output><small>${phase === "compute" ? "compute steps" : "transfer steps"}</small></li>`).join("")}</ol>`, work = `<div class="fv-dot-work">${[0, 1].map((row) => `<article><h4>Output ${row} · ${plan.scoresReady ? "score" : state2.lanes === 8 ? "sum pending" : "partial sum"}</h4><output class="fv-dot-sum">${state2.lanes === 8 && !plan.scoresReady ? "—" : plan.sums[row]}</output><p>Products x[k] × W${row}[k]</p><div class="fv-dot-products">${plan.products[row].map((product, index) => `<span><small>k=${index}</small><code>${product === null ? "—" : product}</code></span>`).join("")}</div>${state2.lanes === 8 && plan.pairs ? `<p>Pair sums: ${plan.pairs[row].join(", ")}</p>` : ""}</article>`).join("")}</div>`, draft = state2.prediction !== null ? `<details class="fv-past-prediction"><summary>Your prediction: output ${state2.prediction.winner}; ${state2.prediction.computeSteps} compute steps.</summary><p>${predictionPrompt("dot", state2)}</p></details>` : `<fieldset class="fv-prediction"><legend>Predict the score and schedule</legend><p>${predictionQuestions.dot}</p><div class="fv-choices">${choices(`${id}-prediction`, predictionOptions.dot, state2.draftWinner)}</div><label class="fv-latency-input">Compute steps <input type="number" data-field="dot-steps" min="1" max="16" step="1" value="${html(state2.draftSteps)}" aria-label="Predicted compute steps, integer 1 to 16"></label>${button("Commit prediction", "commit", state2.choice === null)}</fieldset>`, correct = plan.scoresReady && state2.prediction?.winner === plan.winner && state2.prediction?.computeSteps === plan.computeSteps, verdict = started ? plan.scoresReady ? feedback(correct, `Scores are [${plan.sums.join(", ")}]; output ${plan.winner} wins${plan.sums[0] === plan.sums[1] ? " by the lower-index tie rule" : ""}. The layout uses ${plan.computeSteps} compute steps. This is a linear score, not a probability or a trained policy.`) : feedback(state2.prediction.computeSteps === plan.computeSteps, `The compute schedule needs ${plan.computeSteps} steps. ${state2.lanes === 8 ? "Eight parallel products still need pairwise and final reduction stages." : "A MAC performs one multiplication and adds it to a running sum per compute step."} The winning-score prediction stays pending until both sums are ready.`, state2.prediction.computeSteps === plan.computeSteps ? "Compute-step prediction matched; winner pending." : "Revise the compute-step prediction; winner pending.") : "", trace = plan.trace.map((row) => `<tr><th scope="row">${row.step}</th><td>${row.phase}</td><td>${row.text}</td></tr>`).join("");
  return `${heading("06", "One score function. Several hardware schedules.", "Compute y = W × x: two four-term integer dot products.")} ${scope}
    ${matrix}${controls}${config ? "" : '<p class="fv-save-error" role="alert">Every operand must be an integer from −8 through 7. Results are cleared while an operand is invalid.</p>'}
    <p class="fv-footnote">MAC means multiply–accumulate: add one product to a running sum. Editing operands or settings starts a fresh prediction. “Resident” excludes an earlier weight preload; it does not make that preload free. Steps count schedule transitions with no shared physical duration.</p>
    ${phases}${started ? work : ""}
    <div class="fv-toolbar"><div class="fv-tick">Step <output>${state2.step}</output>${started ? `<span> / ${plan.totalSteps}</span>` : ""}</div>${button("Step model", "step", state2.prediction === null || plan.complete, !0)}${button("Reset", "reset")}</div>
    <p class="fv-state">${started ? `${plan.trace.at(-1).text} ${plan.scoresReady ? `${plan.returnedWords} of 2 score words returned to the host.` : "Final scores are not ready."}` : "Paused before transfer. Choose operands and a layout, then commit your prediction. No arithmetic result has been revealed."}</p>
    ${draft}<div class="fv-result">${verdict}</div>
    <div class="fv-dot-resources"><p><span>Arithmetic resources</span>${plan.multipliers} multiplier${plan.multipliers === 1 ? "" : "s"} + ${plan.adders} adder${plan.adders === 1 ? "" : "s"}.</p><p><span>Peak local operand supply</span>${plan.peakOperandValues} operand elements per compute step, with input broadcast where shared.</p><p><span>External movement</span>${plan.loadWords} ${plan.resident ? "input words (weights preloaded)" : "input/weight words"} + 2 score words; one value per padded 16-bit word. Phases are serialized.</p></div>
    <details class="fv-details"><summary>Inspect arithmetic and movement</summary><p>Products use 8 signed bits; accumulations use 10 signed bits. For the allowed operands, four products range from −224 to 256, fitting −512 to 511. A narrow signed 8-bit sum could overflow. This browser keeps exact integers in that declared range.</p><p>One MAC reuses an arithmetic path across both outputs. Two MACs each keep one output sum and broadcast one input to both. Eight multipliers form all products, followed by four pair additions and two final additions. Their stages are conceptual operations, not equal-duration physical clocks. No measured latency or speedup is implied.</p><p>The model assumes sufficient local registers or memory ports for the listed peak operand supply. More arithmetic units can require more ports, banking, broadcast wiring and routing. External movement is deliberately not overlapped with compute. Returning two score words is included; protocol framing and physical transfer timing are excluded.</p><p>Weights can be runtime data when the implementation has writable weight storage and a loading path. Changing circuit shape or available lanes can require a rebuild. Here a winning score may represent a toy class or action choice; no learning, bias, activation, policy training or LLM inference runs.</p>${started ? `<div class="fv-table-wrap"><table class="fv-dot-trace"><caption>Inspectable schedule · each row is an authored model step.</caption><thead><tr><th scope="col">Step</th><th scope="col">Phase</th><th scope="col">Operation / movement</th></tr></thead><tbody>${trace}</tbody></table></div>` : ""}</details>`;
}
function initialState(kind, mode = "backpressure") {
  if (kind === "architecture") return { tick: 0, choice: null, prediction: null };
  if (kind === "clock") return { model: initialClock(), choice: null, prediction: null, firstBefore: null };
  if (kind === "fifo") return { model: filledFifo(mode), ready: !1, valid: !0, choice: null, prediction: null };
  if (kind === "timing") return { cuts: [!1, !1, !1], cycle: 0, draftMeets: null, draftLatency: "", choice: null, prediction: null };
  if (kind === "dot") {
    let model = dotAt();
    return { x: model.x.map(String), weights: model.weights.map((row) => row.map(String)), lanes: 1, bandwidth: 4, resident: !1, step: 0, draftWinner: null, draftSteps: "", choice: null, prediction: null };
  }
  return {};
}
function mountFpgaVisual(element, { kind, onEvent = () => {
} } = {}) {
  if (!element || typeof element.replaceChildren != "function") throw new TypeError("A mount element is required.");
  if (!["architecture", "clock", "fifo", "connection", "timing", "dot"].includes(kind)) throw new RangeError(`Unknown FPGA visual: ${kind}`);
  let id = `fpga-${++instance}`, state2 = initialState(kind), destroyed = !1, saveError = "";
  element.innerHTML = '<div data-fv-content></div><p class="fv-announcer" role="status" aria-live="polite" aria-atomic="true"></p>';
  let content = element.querySelector("[data-fv-content]"), announcer = element.querySelector(".fv-announcer"), getState = () => structuredClone({ kind, ...state2 }), emit = (type, extra = {}) => onEvent({ type, kind, ...extra, state: getState() }), render = () => {
    let focused = element.contains(element.ownerDocument.activeElement) ? element.ownerDocument.activeElement : null, focusKey = focused?.dataset.action || focused?.dataset.field, focusValue = focused?.type === "radio" || focused?.dataset.field === "cut" ? focused.value : null, focusCell = focused?.dataset.cell, selection = focused?.type === "text" ? [focused.selectionStart, focused.selectionEnd] : null, view = { architecture: architectureView, clock: clockView, fifo: fifoView, connection: renderConnectionDiagram, timing: timingView, dot: dotView }[kind];
    content.innerHTML = `<section class="fpga-visual" aria-label="${{ architecture: "CPU, SIMD and FPGA scheduling model", clock: "Clock and register model", fifo: "FIFO and backpressure model", connection: "Software and FPGA connection diagram", timing: "Register cuts, clock period and first-item latency model", dot: "Integer dot-product computation and movement model" }[kind]}">${view(state2, id)}</section>`, saveError && content.querySelector(".fv-prediction")?.insertAdjacentHTML("beforeend", `<p class="fv-save-error" role="alert">${saveError}</p>`), content.querySelectorAll("[aria-live]").forEach((node) => node.removeAttribute("aria-live")), content.querySelectorAll(".fv-table-wrap").forEach((node) => {
      node.tabIndex = 0, node.setAttribute("aria-label", "Scrollable event history");
    }), content.querySelectorAll(".fv-table-wrap").forEach((node) => {
      node.insertAdjacentHTML("beforebegin", '<p class="fv-scroll-hint">Scroll the table horizontally to see every column →</p>');
    });
    let stateText = content.querySelector(".fv-state")?.textContent || (kind === "architecture" ? `Tick ${state2.tick}. ${architectureAt(state2.tick).rows.map((row) => `${architectureRules[row.kind].title}: ${row.completed} completed.`).join(" ")}` : "Software and FPGA connection diagram."), verdict = content.querySelector(".fv-feedback")?.textContent || "";
    if (announcer.textContent = `${state2.prediction !== null && state2.prediction !== void 0 ? "Prediction saved. " : ""}${stateText} ${verdict}`, !focusKey) return;
    let target = [...element.querySelectorAll("[data-action], [data-field]")].find((node) => (node.dataset.action || node.dataset.field) === focusKey && (focusValue === null || node.value === focusValue) && (focusCell === void 0 || node.dataset.cell === focusCell));
    target && !target.disabled && target.focus({ preventScroll: !0 }), target && selection && target.setSelectionRange(...selection), target?.disabled && focusKey === "step" && element.querySelector('[data-action="reset"]')?.focus({ preventScroll: !0 });
  }, reset = (mode, reason = "reset") => {
    destroyed || (state2 = initialState(kind, mode || state2.model?.mode), saveError = "", render(), emit("visual-reset", { reason }));
  }, click = (event) => {
    let control = event.target.closest("[data-action]");
    if (!control || !element.contains(control) || control.disabled) return;
    let action = control.dataset.action;
    if (action === "reset") {
      reset();
      return;
    }
    if (kind === "timing" && action === "reconfigure") {
      state2 = { ...initialState("timing"), cuts: [...state2.cuts] }, saveError = "", render(), emit("visual-reset", { reason: "timing-reconfigure" });
      return;
    }
    if (action === "commit") {
      if (state2.choice === null || state2.prediction !== null) return;
      let proposed = { ...state2, prediction: state2.choice }, accepted = !1;
      try {
        let receipt = onEvent({ type: "visual-prediction", kind, questionVersion: `${kind}-v1`, prompt: predictionPrompt(kind, state2), options: predictionOptions[kind].map(([value, label]) => ({ value, label })), ...kind === "timing" ? { responseFields: { meetsTarget: { type: "boolean" }, latencyNs: { type: "integer", min: 1, max: 64, unit: "ns" } } } : {}, ...kind === "dot" ? { responseFields: { winner: { type: "integer", min: 0, max: 1 }, computeSteps: { type: "integer", min: 1, max: 16 } }, assumptions: structuredClone(dotAssumptions), resources: { multipliers: dotAt(dotConfig(state2)).multipliers, adders: dotAt(dotConfig(state2)).adders, peakOperandValues: dotAt(dotConfig(state2)).peakOperandValues } } : {}, answer: structuredClone(proposed.prediction), state: structuredClone({ kind, ...proposed }) }), asynchronous = typeof receipt?.then == "function";
        asynchronous && Promise.resolve(receipt).catch(() => {
        }), accepted = receipt !== !1 && !asynchronous;
      } catch {
        accepted = !1;
      }
      if (!accepted) {
        saveError = "Your prediction could not be saved. It is still editable. Try saving again before stepping.", render();
        return;
      }
      state2 = proposed, saveError = "", render(), element.querySelector('[data-action="step"]')?.focus({ preventScroll: !0 });
      return;
    }
    action !== "step" || state2.prediction === null || (kind === "architecture" && (state2.tick = Math.min(24, state2.tick + 1)), kind === "clock" && (state2.model.edge === 0 && (state2.firstBefore = { ...state2.model }), state2.model = clockEdge(state2.model)), kind === "fifo" && (state2.model = fifoEdge(state2.model, { valid: state2.valid, ready: state2.ready })), kind === "timing" && (state2.cycle = Math.min(timingAt(state2.cuts).stages, state2.cycle + 1)), kind === "dot" && (state2.step = Math.min(dotAt(dotConfig(state2)).totalSteps, state2.step + 1)), render(), emit("visual-step"));
  }, change = (event) => {
    let control = event.target, field = control.dataset.field;
    if (field) {
      if (kind === "dot" && ["operand", "dot-lanes", "dot-bandwidth", "dot-resident", "dot-steps", "prediction"].includes(field)) {
        if (["operand", "dot-steps"].includes(field) && event.type === "change") return;
        if (field === "dot-steps") {
          state2.draftSteps = control.value, state2.choice = dotChoice(state2), element.querySelector('[data-action="commit"]').disabled = state2.choice === null;
          return;
        }
        if (field === "prediction") {
          state2.draftWinner = control.value, state2.choice = dotChoice(state2), render();
          return;
        }
        let hadOutcome = state2.prediction !== null;
        if (state2 = clearDotOutcome(state2), field === "operand") {
          let [row, col] = control.dataset.cell.split("-").map(Number);
          row === 0 && (state2.x[col] = control.value), row > 0 && (state2.weights[row - 1][col] = control.value);
        }
        field === "dot-lanes" && (state2.lanes = Number(control.value)), field === "dot-bandwidth" && (state2.bandwidth = Number(control.value)), field === "dot-resident" && (state2.resident = control.checked), saveError = "", render(), emit(hadOutcome ? "visual-reset" : "visual-input", { reason: "dot-config-edit", field });
        return;
      }
      if (!(field === "latency" && event.type === "change")) {
        if (kind === "timing" && ["cut", "prediction", "latency"].includes(field)) {
          if (state2.prediction !== null) return;
          if (field === "latency") {
            state2.draftLatency = control.value, state2.choice = timingChoice(state2), element.querySelector('[data-action="commit"]').disabled = state2.choice === null;
            return;
          }
          field === "cut" && (state2 = { ...initialState("timing"), cuts: state2.cuts.map((cut, index) => index === Number(control.value) ? control.checked : cut) }), field === "prediction" && (state2.draftMeets = control.value), state2.choice = timingChoice(state2), render(), field === "cut" && emit("visual-input", { field, value: [...state2.cuts] });
          return;
        }
        if (field === "mode") {
          reset(control.value, "source-mode");
          return;
        }
        field === "prediction" && (state2.choice = control.value), field === "input" && (state2.model = setClockInput(state2.model, Number(control.value))), field === "ready" && (state2.ready = control.checked), field === "valid" && (state2.valid = control.checked), render(), field !== "prediction" && emit("visual-input", { field, value: control.type === "checkbox" ? control.checked : control.value });
      }
    }
  }, input = (event) => {
    ["latency", "operand", "dot-steps"].includes(event.target.dataset.field) && change(event);
  }, destroy = () => {
    destroyed || (destroyed = !0, element.removeEventListener("click", click), element.removeEventListener("change", change), element.removeEventListener("input", input), element.ownerDocument.defaultView?.removeEventListener("pagehide", destroy), element.replaceChildren());
  };
  return element.addEventListener("click", click), element.addEventListener("change", change), element.addEventListener("input", input), element.ownerDocument.defaultView?.addEventListener("pagehide", destroy, { once: !0 }), render(), { destroy, reset: () => reset(), getState };
}
var html, button, chip, empty, binary, scope, predictionQuestions, predictionOptions, dotAssumptions, heading, choices, feedback, instance, dotInteger, init_visual_lab = __esm({
  "visual-lab.mjs"() {
    init_visual_models();
    html = (value) => String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]), button = (label, action, disabled = !1, primary = !1) => `<button type="button" data-action="${action}" ${disabled ? "disabled" : ""} class="${primary ? "fv-primary" : ""}">${label}</button>`, chip = (value, extra = "") => `<span class="fv-chip ${extra}">${value}</span>`, empty = (text) => `<span class="fv-empty">${text}</span>`, binary = (value) => value.toString(2).padStart(2, "0"), scope = '<p class="fv-scope">Conceptual browser model · no HDL simulation or hardware connection</p>', predictionQuestions = {
      architecture: "Each sample needs A, then B, then C. Each operation takes one model tick; inputs are ready and output never stalls. Which design finishes its first sample earliest?",
      clock: "Both registers start at 0. Set input D, then predict B just after the first rising edge.",
      fifo: "With the selected source behavior, what happens to event #4 on the next tick while the consumer is paused?",
      timing: "For the selected register cuts, does the computed minimum period meet the 7 ns target, and what is the first-item latency when running at that computed period? Enter latency as an integer from 1 to 64 ns.",
      dot: "Which output has the larger integer dot-product score, and how many compute steps does this layout need, excluding load and return? Ties choose output 0. Enter an integer from 1 to 16 compute steps."
    }, predictionOptions = {
      architecture: [["scalar", "Scalar CPU"], ["simd", "4-lane SIMD"], ["pipeline", "FPGA pipeline"], ["same", "All on the same tick"]],
      clock: [0, 1, 2, 3].map((n) => [String(n), `B = ${n}`]),
      fifo: [["held", "Held by the source"], ["dropped", "Dropped and counted"], ["extra", "Stored in a fourth slot"]],
      timing: [["yes", "Meets the 7 ns target"], ["no", "Misses the 7 ns target"]],
      dot: [["0", "Output 0 wins (also wins a tie)"], ["1", "Output 1 wins"]]
    }, dotAssumptions = { operandBits: 4, operandRange: [-8, 7], productBits: 8, accumulatorBits: 10, transferWordBits: 16, phases: "serialized load, compute, return; no overlap", localOperands: "all required operand values available per compute step", schedule: "conceptual steps, not physical clock periods", ties: "lower output index" };
    heading = (number, title, description) => `<header class="fv-heading"><span class="fv-number">${number}</span><div><h3>${title}</h3><p>${description}</p></div></header>`, choices = (name, options, selected, locked = !1) => options.map(([value, label]) => `<label class="fv-choice"><input type="radio" name="${name}" value="${value}" data-field="prediction" ${selected === value ? "checked" : ""} ${locked ? "disabled" : ""}><span>${label}</span></label>`).join(""), feedback = (correct, text, label = null) => `<p class="fv-feedback ${correct ? "fv-correct" : "fv-repair"}"><span>${label || (correct ? "Prediction matched." : "Revise your prediction.")}</span> ${text}</p>`, instance = 0;
    dotInteger = (value) => value !== "" && /^-?\d+$/.test(value) && Number.isInteger(Number(value)) && Number(value) >= -8 && Number(value) <= 7;
  }
});

// content.mjs
var sources = [
  { id: "mit", title: "MIT 6.004: Computation Structures (Spring 2017)", url: "https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/", note: "Conceptual spine: digital abstraction, state, architecture and performance. Linked for further study; no question bank reproduced." },
  { id: "mit-comb", title: "MIT 6.004: Combinational Logic", url: "https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c4/c4s1/", note: "Further study on combinational circuits. Original truth tables and exercises here." },
  { id: "mit-seq", title: "MIT 6.004: Sequential Logic", url: "https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c5/c5s1/", note: "Further study on storage and synchronous circuits." },
  { id: "mit-perf", title: "MIT 6.004: Performance Measures", url: "https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/c7/c7s1/", note: "Latency, throughput and tradeoffs; all course timings are explicitly hypothetical." },
  { id: "hdlbits", title: "HDLBits: Verilog Practice", url: "https://hdlbits.01xz.net/wiki/Main_Page", note: "Optional external practice. Its test-vector simulation checks are not physical-board verification. Do not copy its problem bank." },
  { id: "handshake", title: "Charles Eric LaForest: Rules for Ready/Valid Handshakes", url: "https://fpgacpu.ca/fpga/handshake.html", note: "Synchronous transfer, holding valid until acceptance, and avoiding deadlock. This course uses original examples." },
  { id: "cocotb", title: "cocotb: First Steps", url: "https://docs.cocotb.org/en/stable/first_steps.html", note: "Python-driven HDL tests and simulator scheduling. The live stable URL reported 2.1.0.dev3+re85fae95 when checked; no installed version is assumed." },
  { id: "verilator", title: "Verilator: Overview", url: "https://verilator.org/guide/latest/overview.html", note: "HDL-to-C++/SystemC compilation for simulation, lint and traces. Latest documentation reported 5.052 when checked; no toolchain was run." },
  { id: "projectf", title: "Project F: FPGA and RISC-V Tutorials", url: "https://projectf.io/tutorials/", note: "Optional routes into graphics, memories and Nexys Video examples. Board-specific instructions require a fresh compatibility check." },
  { id: "projectf-clock", title: "Project F: Hello Nexys, Part 2", url: "https://projectf.io/posts/hello-nexys-2/", note: "Clocked logic and enables. Its examples are linked, not copied or presented as a tested installation." },
  { id: "numbers", title: "Project F: Numbers in Verilog", url: "https://projectf.io/posts/numbers-in-verilog/", note: "Widths, unsigned ranges, signed numbers and extension; updated 2023-03-01. Original examples here." },
  { id: "nexys", title: "Digilent: Nexys Video Reference Manual", url: "https://digilent.com/reference/_media/reference/programmable-logic/nexys-video/nexys-video_rm.pdf", note: "Board facts: Artix-7 XC7A200T-1SBG484C, 100 MHz reference oscillator, and separate USB-UART and programming connections. Old licensing prose is not current tool guidance." },
  { id: "vivado-license", title: "AMD: Licensing FAQ", url: "https://www.amd.com/en/products/software/adaptive-socs-and-fpgas/licensing-faq.html", note: "Checked 2026-10-15: Basic 2026.1+ needs a free annual license file; ML Standard 2025.2 and earlier needs no FLEX license." },
  { id: "vivado-tiers", title: "AMD: Vivado licensing tiers", url: "https://www.amd.com/en/products/software/adaptive-socs-and-fpgas/vivado/vivado-buy.html", note: "Checked 2026-10-15: Basic supports Windows/Linux and 7-series; simulation/debug limits apply. Not an installation recommendation or tested setup." },
  { id: "litescope", title: "EnjoyDigital: LiteScope", url: "https://github.com/enjoy-digital/litescope", note: "Existing embedded analyzer design: configurable triggers, capture storage and host export. Inspiration only; BSD-2-Clause code was not reused." },
  { id: "ci-demo", title: "Joshua Rothe: FPGA CI/CD Toolchain Demo", url: "https://github.com/rothej/fpga-cicd-toolchain-demo", note: "MIT-licensed Python/RTL/test automation inspiration. Neither this repository nor a different-board example proves Nexys Video readiness." },
  { id: "harris", title: "Harris and Harris: Digital Design and Computer Architecture, RISC-V Edition resources", url: "https://pages.hmc.edu/harris/ddca/ddcarv.html", note: "Optional book and author resources, not required purchases. No protected chapter text is reproduced." }
], lesson1 = {
  id: "circuit-and-host",
  title: "What changes when software becomes a circuit?",
  minutes: 25,
  primer: [
    "Start here if you have never looked inside a chip. A bit is a single value that is either 0 (off) or 1 (on). Inside a chip, each bit travels on a wire, and tiny switches combine wires to compute new bits. Several bits stored side by side form a word, such as an 8-bit number.",
    "A clock is a signal that ticks at a steady rate. Storage boxes called registers save their input only when the clock ticks, so every register in a circuit updates at the same instant. The host is the ordinary computer connected to the chip; it reads results from the chip and runs the menus, files and plots.",
    "Watch one symbol before the first example. In hardware code, the symbol <= does not mean “less than or equal to”. It means “schedule this update; every scheduled update happens together on the next clock tick”."
  ],
  goal: "Trace a small event recorder and decide which work belongs in a circuit and which belongs on the host.",
  blocks: [
    { heading: "Software overwrites; hardware swaps in one tick", body: [
      "In software, `a = b; b = a;` runs one line after another. The first line overwrites `a`, so both variables end up holding `b` unless you add a `temp` variable.",
      "In clocked hardware, two registers (one-word storage boxes that update together on each clock tick) wired `a <= b; b <= a;` read the previous tick’s wires at the same instant and swap values in one tick with zero `temp` variable. Here `<=` means “schedule a simultaneous update on the next clock tick”, not “less than or equal to”. A word is the group of bits one register holds.",
      "An FPGA (field-programmable gate array: a chip whose logic wires and switches can be reconfigured in software) keeps sampling events on every tick while a host (your computer running the browser or Python) handles menus, files, and plots. This browser activity models that split without running hardware tools or talking to a board.",
      "Two words recur below. To capture an event is to notice it on a clock tick and note that tick; the saved note is a record. A record can reach the host later than it was captured, so capture time and arrival time are different moments."
    ], code: `// Software (runs line by line):
a = b; b = a; // both variables end up holding old b

// Hardware (reads old wires together on one clock tick):
a <= b;
b <= a; // swaps a and b in 1 tick with zero temp`, language: "systemverilog", sourceIds: ["mit", "nexys"], check: { question: "A record arrives at the browser well after capture. Which two moments should the display keep distinct?", options: ["Capture time and host arrival time", "The filename and its extension", "The graph color and its label"], answerIndex: 0, feedback: ["Correct. Keeping both moments distinguishes the measured event spacing from delivery delay.", "File naming does not describe when an event happened or arrived.", "Presentation choices do not identify capture or delivery timing."] } },
    { heading: "Follow one value through the system", body: [
      "Our conceptual recorder watches an input pulse: a one-bit signal that turns true (`1`) on selected ticks, where each tick is one numbered clock step.",
      "When a pulse arrives, the circuit attaches a tick stamp and a sequence number, then puts the record into a FIFO (a first-in, first-out queue that delivers the oldest waiting item first).",
      "On a physical board, records cross a USB-UART bridge (a translator between USB, the Universal Serial Bus, and the serial bits a UART sends one at a time) to Python and the browser. Here the browser models both sides, so a paused host stops draining the queue while events keep arriving."
    ], sourceIds: ["nexys"], figure: { type: "connection", caption: "A proposed host-to-circuit path. The current browser activity replaces the whole device path with a conceptual model." }, check: { question: "In the browser model, the host stops removing records while generated events continue. Which part must retain a record until the host can receive it?", options: ["The FIFO between capture and delivery", "The waveform label in the browser", "The timestamp field inside an earlier record"], answerIndex: 0, feedback: ["Yes. The FIFO retains the record; its finite capacity is the next constraint.", "A label presents a record after delivery. It cannot store an event that never reached it.", "A timestamp describes when one record was captured. It does not provide storage for another record."] } },
    { heading: "A program describes steps; this circuit describes continuing work", body: [
      "A CPU (central processing unit, the processor that runs ordinary programs) steps through instructions one or a few at a time. A circuit wires a counter, capture logic, and queue checks so all three run together on every clock edge (the instant a clock ticks from 0 to 1), though they still share a finite queue.",
      "HDL (hardware description language) writes down wires and boxes instead of sequential CPU steps. RTL (register-transfer level) describes the stored registers and the logic that feeds their next values, where multiple registers update simultaneously from the same old state.",
      "Keep file naming and parameter editing on the host computer, and keep tick-accurate sampling in the circuit. Choose hardware when fixed timing matters, not out of a guess that circuits beat CPUs on every task."
    ], sourceIds: ["mit"], figure: { type: "architecture", caption: "Compare explicitly simplified execution structures. Token steps illustrate scheduling; they are not speed benchmarks." }, check: { question: "You need to rename saved captures and sample an internal signal on each device clock. Which division gives each task a clear owner?", options: ["Reconfigure the FPGA for every filename edit", "Keep filenames on the host and sampling in the clocked circuit", "Use browser repaint timing as the sampling clock"], answerIndex: 1, feedback: ["Filename editing does not require changing the sampling circuit. Keep flexible presentation work on the host.", "Yes. File handling stays easy to change, while the circuit owns its clocked observations.", "Browser repainting schedules presentation. It does not establish the device clock or a reliable sampling interval."] } },
    { heading: "Learn the model rules before predicting", body: [
      "The first processed tick is 1. “Event every 2” offers a pulse at ticks 2, 4, 6 and so on. “Trigger at 2, duration 8” opens capture at tick 2 and closes it after tick 9. Only pulses inside that window attempt capture. A pulse on the trigger tick counts.",
      "At each tick, the host first removes one oldest record if this is a drain tick and the FIFO is nonempty. The model then attempts capture. A newly freed slot can accept that tick’s event. If no slot remains, the new record is dropped; earlier records stay. Each attempted capture receives a sequence number, starting at 0, even if it is dropped.",
      "Worked example: depth 1, event every 2, drain every 6, trigger 2, duration 8. Tick 2 stores sequence 0. Tick 4 drops sequence 1 because the only slot is full. Tick 6 sends sequence 0 and stores sequence 2 in the freed slot. Tick 8 drops sequence 3. Tick 12 sends sequence 2 after capture has ended. A different FIFO design could make a different same-edge choice; these are this activity’s explicit rules."
    ], check: { question: "Use a fresh run: depth 2, event every 2, drain every 6, trigger 2, duration 10. Step through tick 10. How many attempted records have been dropped?", options: ["1 record", "2 records", "3 records"], answerIndex: 1, feedback: ["Trace tick 10 as well as tick 8: both arrive after the FIFO refills at tick 6, before the next drain. Two are dropped.", "Correct. Attempts are at 2, 4, 6, 8 and 10. Tick 6 drains then refills; ticks 8 and 10 drop.", "Tick 6 has a drain before capture, so its new event fits. Only ticks 8 and 10 drop."] } },
    { heading: "Observe capture time separately from delivery time", body: [
      "A tick stamp records capture time in the model’s clock domain. It does not record when the browser paints a point. The host may receive a batch later while the original spacing between capture stamps remains intact.",
      "Here the stamp is only eight bits: it stores tick modulo 256. Tick 257 has stamp 1. A small stamp therefore needs additional context to distinguish long intervals. The absolute tick shown by the teaching interface is explanatory context that a real packet would have to provide explicitly.",
      "Sequence numbers answer a different question: which attempted captures survived? A jump can reveal a missing attempt under this contract. A stream ending early can hide a dropped suffix, so final attempt and drop counts also matter. The JavaScript sequence counter is unbounded in this model; a hardware counter would need a chosen width and wrap policy."
    ], check: { question: "A retained record has stamp 8 and reaches the host at absolute tick 20. No stamp wrap occurred. What interval does the difference 20 − 8 measure?", options: ["The delay from this capture to host delivery in model ticks", "The clock period of the FPGA in seconds", "The number of lost records before this one"], answerIndex: 0, feedback: ["Yes. It is 12 model ticks of delivery delay, under the no-wrap assumption.", "Ticks are dimensionless here. A physical clock rate and measured setup would be needed for seconds.", "Lost attempts are tracked by sequence and drop information, not by subtracting these two times."] } },
    { heading: "Decide what the experiment established", body: [
      "The browser can establish that its own rules produced a particular trace. An HDL simulation would execute a named RTL design under test inputs. Synthesis would map that design to device resources. Timing analysis would check constrained paths for a named implementation. A physical run would observe a programmed board. Each adds evidence for a different claim.",
      "Record the settings, your prediction, the observed trace, and one explanation for any difference. Then change one setting and predict again. Keep the first prediction: a correction is useful evidence of what you learned, not a reason to erase the earlier attempt.",
      "Try the optional recorder activity with draining paused. Before running, predict whether a deeper queue prevents loss forever or only delays it. Explain using incoming and outgoing records. No board is required to answer that question."
    ], sourceIds: ["verilator", "cocotb"], check: { question: "The browser trace matches your prediction. Which claim is supported by that observation?", options: ["The Nexys Video has met the intended clock frequency", "The exact RTL has passed a simulator test", "This browser model behaved as predicted for these settings"], answerIndex: 2, feedback: ["A browser trace contains no placed-and-routed device timing evidence.", "This activity does not execute RTL. A simulator test must name and run an HDL design.", "Yes. That is a useful but bounded conclusion. Keep hardware and toolchain claims separate."] } }
  ]
}, lesson2 = {
  id: "bits-and-decisions",
  title: "Make a decision from bits",
  minutes: 25,
  goal: "Translate a small capture rule into a truth table and explain how bit width changes its result.",
  blocks: [
    { heading: "A trigger is a decision with explicit inputs", body: [
      "Suppose capture should happen only when recording is armed and an event is present. Give those two inputs names: armed and event_present. Each is one bit, with 0 for false and 1 for true. The output capture is 1 only for armed=1 and event_present=1.",
      "This is combinational logic: after signals settle, the output depends on the current inputs, without remembering an earlier input. An AND operation implements this rule. A truth table lists every input combination, so another person can check the whole rule rather than a single example.",
      "For (armed,event_present) equal to (0,0), (0,1), (1,0), (1,1), capture is respectively 0,0,0,1. A physical gate has delay; “depends on current inputs” does not mean an output changes in zero physical time."
    ], sourceIds: ["mit-comb"], check: { question: "A capture filter permits an event when armed=1 and muted=0. In input order (armed,muted) = 00, 01, 10, 11, which output table implements the rule?", options: ["0, 0, 1, 0", "0, 1, 0, 1", "0, 0, 0, 1"], answerIndex: 0, feedback: ["Yes. Only the 10 input pair satisfies armed AND NOT muted.", "This copies muted, so it captures when the filter is muted.", "This uses armed AND muted; the rule requires muted to be zero."] } },
    { heading: "Read the connection, not just the syntax", body: [
      "In SystemVerilog, assign capture = armed & event_present; describes a continuing one-bit connection. It does not run once and leave a stale result. When either input changes, the modeled combinational result follows.",
      "For one-bit inputs, & combines the bits with AND, | uses OR, and ~ inverts a bit. A multiplexer selects one of several values. assign shown = inspect ? raw : filtered; chooses raw when inspect is true and filtered otherwise.",
      "Worked example: raw=6, filtered=2, inspect=0 produces shown=2. The rule selects an existing value; it does not add the two values. In a waveform viewer, inspect can switch which signal you examine without changing the signal source."
    ], sourceIds: ["mit-comb"], code: `logic armed, event_present, capture;
assign capture = armed & event_present;

logic inspect;
logic [7:0] raw, filtered, shown;
assign shown = inspect ? raw : filtered;`, language: "systemverilog", check: { question: "For raw=9, filtered=4 and inspect=1, what value does the shown output select?", options: ["4", "13", "9"], answerIndex: 2, feedback: ["That is selected when inspect is zero.", "A multiplexer selects an input; it does not add them.", "Correct. inspect=1 selects raw, whose value is 9."] } },
    { heading: "Width is part of the contract", body: [
      "A vector is a group of bits. An unsigned four-bit vector has 16 possible patterns, representing 0 through 15. SystemVerilog logic [3:0] value declares four indexed bits. The high index is not the count: indices 3,2,1,0 make four bits.",
      "An unsigned N-bit value ranges from 0 through 2^N−1. If only the low four result bits are retained, 14+3 becomes binary 0001, representing 1. The mathematical sum is still 17; the narrow destination cannot retain its high bit.",
      "To preserve a carry, extend the operands and result deliberately. The example below makes each operand five bits by prefixing a zero. The full sum is five bits; the low four bits are the wrapped sum and bit 4 is the carry. This explicit form avoids relying on subtle expression-sizing rules."
    ], sourceIds: ["numbers"], code: `logic [3:0] a, b;
logic [4:0] full_sum;
assign full_sum = {1'b0, a} + {1'b0, b};
// full_sum[3:0] = low bits; full_sum[4] = carry`, language: "systemverilog", check: { question: "A three-bit unsigned destination retains only the low three bits of 6+5. Which stored value and carry describe the result?", options: ["Stored 11, carry 0", "Stored 3, carry 1", "Stored 7, carry 1"], answerIndex: 1, feedback: ["Eleven needs four bits. A three-bit destination cannot retain that full value.", "Yes. 11 is binary 1011; low bits 011 are 3 and the discarded high bit is 1.", "Seven would be saturation. This question specifies retaining low bits, which produces 3."] } },
    { heading: "The same bits can mean different values", body: [
      "An unsigned vector and a signed two’s-complement vector can contain identical bits but represent different numbers. First read the bits as an unsigned value. For an N-bit two’s-complement field, subtract 2^N if the highest bit is 1; otherwise keep the unsigned value. Four bits 1110 are 14 unsigned. Their highest bit is 1, so the signed value is 14−16 = −2. The packet contract tells the host which interpretation to use.",
      "This matters when a circuit sends an audio sample, a status bitmask or a timestamp. A packet definition must state width and meaning. A negative audio sample must not quietly become a large positive amplitude in Python.",
      "For now, keep the recorder’s stamps unsigned. Make signedness explicit when audio appears later. Also keep bit width distinct from a bit’s electrical voltage; voltage standards belong to a separately checked board interface."
    ], sourceIds: ["numbers"], check: { question: "A four-bit packet field contains 1101. Its protocol explicitly defines two’s-complement signed values. What value should the host decode?", options: ["13", "−3", "−5"], answerIndex: 1, feedback: ["Thirteen is the unsigned interpretation. The protocol chooses signed two’s complement.", "Correct. 1101 is 13 unsigned; subtract 16 to obtain −3 in four-bit two’s complement.", "The low three bits are not a signed magnitude. Two’s complement uses the complete pattern."] } },
    { heading: "Apply it to a new control", body: [
      "Design a one-bit alarm for a music sequencer: alarm is true when playback is enabled and either the buffer is empty or the clock is missing. Write a truth table before choosing a Boolean expression. Treat clock_missing as a supplied status input here; detecting a failed clock is a different design.",
      "Then choose a field width for a visual palette with 24 entries. State which encodings are unused, and define what the display should do if it receives one. You are designing a complete contract, including unexpected inputs.",
      "These are paper-and-code exercises. Optional HDLBits practice can reinforce small circuits; its acceptance means the submitted design matched its simulator tests, not that a board ran it."
    ], sourceIds: ["hdlbits"], check: { question: "You need to encode one of 24 palette entries as an unsigned binary index. What is the smallest sufficient width?", options: ["4 bits", "5 bits", "24 bits"], answerIndex: 1, feedback: ["Four bits provide only 16 patterns, fewer than 24 entries.", "Correct. Five bits provide 32 patterns; the protocol still needs a policy for indices 24 through 31.", "One bit per entry is possible as a different encoding, but is not the smallest binary index."] } }
  ]
}, lesson3 = {
  id: "clocks-and-state",
  title: "What changes at a clock edge?",
  minutes: 30,
  goal: "Predict the old and new values of clocked registers, then state what a waveform can and cannot prove.",
  blocks: [
    { heading: "Remembering is a separate operation", body: [
      "A combinational filter can tell whether a pulse is present now. To remember when a pulse occurred, the circuit needs state: stored information that survives after the input changes. A register holds a group of bits. In our synchronous examples it captures a next value on the rising edge of a clock.",
      "Between edges, combinational logic computes possible next values from current register outputs and inputs. At an edge, registers capture those values. A clock is therefore a timing reference for state updates; it is not an instruction that tells one source-code line after another to run.",
      "Use the clock visual in two steps: change the input, then advance one edge. Watch the proposed next value and the stored value separately. The visual is an idealized state model, without electrical setup/hold timing."
    ], sourceIds: ["mit-seq"], figure: { type: "clock", caption: "Change an input, inspect next state, then advance an edge. Distinguish a proposed value from a stored value." }, check: { question: "A register currently holds 3. Its combinational next-state input changes to 7 between active edges. Before the next active edge, what does the register still hold?", options: ["7", "3", "The average, 5"], answerIndex: 1, feedback: ["The input is 7, but this synchronous register has not captured it yet.", "Correct. It holds 3 until the active edge captures the new input.", "A digital register in this model holds one bit pattern; it does not average these values."] } },
    { heading: "Every right-hand side sees the old state", body: [
      "Read this original SystemVerilog example with two columns: values before the edge, and values after it. Nonblocking assignments, written <=, schedule register updates. For this one clocked process, their right-hand sides use values from before those updates.",
      "If count was 5 and event_present is high at the edge, count becomes 6 while captured becomes 5. Reordering those two nonblocking assignments does not make captured become 6. To capture the incremented value, the design must explicitly describe that value.",
      "Reset in this example is synchronous and active high: it takes effect when reset is 1 at an active edge. It has priority over event. These choices are part of this module’s contract; other designs may use different reset behavior."
    ], sourceIds: ["mit-seq", "cocotb"], code: `// clk, reset and event_present are one-bit inputs.
logic [3:0] count, captured;
always_ff @(posedge clk) begin
  if (reset) begin
    count <= 4'd0;
    captured <= 4'd0;
  end else begin
    count <= count + 4'd1;
    if (event_present) captured <= count;
  end
end`, language: "systemverilog", check: { question: "Before an edge, count=9 and captured=2. At the edge, reset=0 and event_present=1. Which pair is stored afterward?", options: ["count=10, captured=10", "count=9, captured=9", "count=10, captured=9"], answerIndex: 2, feedback: ["captured uses the old count on the right-hand side, not the newly scheduled count.", "captured becomes 9, but count also schedules its increment.", "Correct. Both right-hand sides use the pre-edge state."] } },
    { heading: "A counter makes time finite", body: [
      "The four-bit count above retains 16 patterns. After 15, its next increment stores 0. This is a wraparound policy, not a mysterious simulator error. A timestamp counter needs enough bits for the interval you must distinguish, or a protocol that carries additional wrap information.",
      "For an eight-bit tick stamp, an event at absolute tick 250 followed by one at tick 263 has stamps 250 and 7. If you know fewer than 256 ticks elapsed, modular subtraction gives (7−250) modulo 256 = 13. Without that bound, 269 or 525 elapsed ticks would fit the same pair.",
      "A device clock period can convert cycle counts to time only when that clock is known. For a hypothetical 10 ns period, 13 cycles are 130 ns. This calculation does not measure the browser model or verify any board clock."
    ], sourceIds: ["numbers"], check: { question: "A four-bit free-running counter is 14. It increments on three active edges with no reset. What values are stored after those edges?", options: ["15, 0, 1", "15, 16, 17", "15, 15, 15"], answerIndex: 0, feedback: ["Yes. Four bits retain values modulo 16.", "Sixteen and seventeen need a fifth bit.", "That would be saturation; the stated circuit increments and retains low bits."] } },
    { heading: "Use a state machine when behavior has phases", body: [
      "A finite state machine is a circuit whose stored state names a phase of behavior. A recorder might be IDLE, ARMED, CAPTURING or COMPLETE. IDLE ignores event pulses; ARMED watches for a trigger; CAPTURING accepts eligible events; COMPLETE retains results while the host reads them.",
      "Write down transitions and their outputs together. If a trigger pulse should be recorded on the same edge that starts capture, the capture decision must consider the trigger while still ARMED. Merely testing whether the old state is CAPTURING would miss that first pulse.",
      "For the browser recorder, triggerAt is an absolute model tick and the window is triggerAt through triggerAt+duration−1. It is a teaching simplification, not an implementation of all four states or a general external trigger circuit."
    ], sourceIds: ["mit-seq"], check: { question: "An RTL recorder only enables capture when its old state is CAPTURING. A trigger and event arrive together while its old state is ARMED. What needs review if the contract says to keep that event?", options: ["Whether the host redraws quickly enough", "Whether the capture decision includes the ARMED-and-trigger case", "Whether the timestamp should be displayed in decimal"], answerIndex: 1, feedback: ["The event can be lost before it reaches the host. Redrawing cannot repair that logic.", "Correct. The same-edge contract must be represented in the output decision.", "Display format does not decide whether capture occurred."] } },
    { heading: "Make timing assumptions visible", body: [
      "Real register inputs must satisfy timing requirements around an edge. A waveform with ideal transitions does not show that an external input is safe to sample. A button, another clock domain, or a UART receive pin can change without respecting the local clock.",
      "Later modules introduce synchronization and clock-domain crossing. For now, generate test signals inside one clock domain and use a clock enable to choose which edges update a register. Do not create a new clock by casually ANDing a clock with an arbitrary signal.",
      "Trace a new two-register system as a transfer exercise: both registers update at the same edge, with a_next=b and b_next=a. Start with a=1 and b=4; predict two edges. Explain why this differs from two immediate assignments in a sequential software script."
    ], sourceIds: ["mit-seq", "projectf-clock"], check: { question: "Two registers start at a=1,b=4. At each edge they simultaneously capture a_next=b and b_next=a. What is the state after two edges?", options: ["a=4,b=4", "a=4,b=1", "a=1,b=4"], answerIndex: 2, feedback: ["That would result from overwriting one old value during an immediate sequential swap.", "This is the state after one edge; the second swaps them back.", "Correct. The pairs are (4,1) and then (1,4), because both registers use the old pair."] } }
  ]
}, lesson4 = {
  id: "queues-and-flow",
  title: "When the receiver cannot keep up",
  minutes: 30,
  goal: "Trace a queue under backpressure and choose an honest policy for data that cannot wait.",
  blocks: [
    { heading: "A finite queue buys time", body: [
      "The host can pause while the producer keeps working. A FIFO temporarily separates those schedules. Its occupancy is the number of retained records waiting to leave; its depth is the maximum occupancy.",
      "In a lossless interval, ending occupancy equals starting occupancy plus admitted records minus delivered records. If four records arrive and one leaves, occupancy grows by three. A queue cannot turn a sustained faster input into a sustained slower output without eventually filling.",
      "The optional recorder drops the newest attempted record when full. Another application could stop its source, overwrite the oldest data, compress records, or report an error. The correct policy depends on what loss means to that application."
    ], figure: { type: "fifo", caption: "Compare a source that can wait with an unthrottled event source. Keep accepted, waiting and dropped records distinct." }, check: { question: "A FIFO starts with one record, admits five more, and delivers three, with no losses. What is its ending occupancy?", options: ["9 records", "2 records", "3 records"], answerIndex: 2, feedback: ["Deliveries remove records; they are not added.", "The initial record also counts: 1+5−3=3.", "Correct. Occupancy is 1+5−3=3."] } },
    { heading: "Ready and valid form an agreement", body: [
      "A synchronous ready/valid interface has a source, a destination, and data. The source asserts valid when its item is available. The destination asserts ready when it can accept it. A transfer occurs at an active edge where both are 1.",
      "For a source holding a discrete item, valid and the item stay stable while ready is 0. After a transfer, the source may present the next item. Keeping valid high across consecutive accepted items is allowed; each edge with both signals high transfers one item.",
      "The source must not wait for ready before presenting valid, because a destination is allowed to wait for valid. Otherwise both could wait forever. This interface coordinates logic within the assumed clock domain; it is not by itself a clock-domain crossing solution."
    ], sourceIds: ["handshake"], check: { question: "At four consecutive active edges, valid is 1,1,1,1 and ready is 0,1,0,1. How many items transfer?", options: ["4", "2", "1"], answerIndex: 1, feedback: ["valid alone is insufficient; the receiver must also be ready.", "Yes. Transfers occur on the second and fourth edges.", "The interface can transfer more than once while valid stays high, if a new item follows an accepted one."] } },
    { heading: "Backpressure is useful only when the source can wait", body: [
      "A file reader can keep its next byte until ready becomes 1. An event representing “a pulse occurred at this time” cannot make the physical event wait. That source needs somewhere to record the event immediately or a policy for losing it.",
      "Compare two cases. An audio-file decoder can pause its input read while an output queue fills. A live audio input continues producing samples at its sample clock. Both may use a FIFO, but only the first can preserve every input by waiting.",
      "Before choosing backpressure, ask whether delaying the source preserves the meaning of its data. Then name what happens at full capacity. “Nothing is lost” is not a mechanism."
    ], sourceIds: ["handshake"], check: { question: "A sensor emits pulses that cannot be paused. A finite FIFO is already full when another pulse arrives. What extra design decision is unavoidable?", options: ["How to account for loss or provide another capture path", "Which color the browser uses for the waveform", "Whether to rename valid to available"], answerIndex: 0, feedback: ["Correct. The event cannot wait; the design must preserve it elsewhere or define and report its loss.", "A display color cannot create storage at the moment of arrival.", "Signal naming does not resolve a full queue or an unpausable source."] } },
    { heading: "Distinguish rate, burst size and latency", body: [
      "Throughput is completed items per unit time at a stated boundary. Latency is the time from one chosen start event to its corresponding finish. A queue can increase latency without changing the producer’s work per item.",
      "Worked comparison: a source offers one record every two ticks, while the destination can take at most one every six ticks. Over a long interval, input demand is three times output capacity. Doubling the queue depth stores a larger burst but does not change either rate.",
      "A different source sends four records, then stays quiet for many ticks. A four-slot queue may preserve that whole burst while a slow receiver drains it. These cases show why average rate and the largest expected burst both belong in an interface contract."
    ], sourceIds: ["mit-perf"], check: { question: "A producer offers 6 records in an interval while the receiver can deliver only 2. The same pattern repeats forever. What does doubling FIFO depth change?", options: ["It eventually makes the receiver deliver 6 per interval", "It guarantees no data is ever lost", "It delays filling, while the long-run rate mismatch remains"], answerIndex: 2, feedback: ["Queue depth changes storage, not service capacity.", "An indefinitely positive backlog cannot fit into finite storage.", "Correct. Extra storage absorbs more backlog but does not remove the mismatch."] } },
    { heading: "Sequence numbers make some loss visible", body: [
      "In the recorder model, every attempted capture receives a sequence number, including dropped records. Receiving sequence 6 after sequence 4 reveals that attempt 5 is missing, assuming no reset or wrap occurred. A timestamp gap alone is ambiguous because there may have been no event.",
      "A missing final record produces no later sequence gap. Read the final attempted and dropped counts as well as the stream. In a real protocol, a capture identifier also prevents confusing records from different runs.",
      "Transfer exercise: design a status strip for a browser instrument that distinguishes “source quiet,” “records waiting,” “record dropped,” and “connection lost.” Name the device evidence each label needs. Do not infer all four conditions from an empty graph."
    ], check: { question: "A run reports 8 attempted captures and 2 drops. The host has received 5 records. With no reset, how many accepted records remain queued?", options: ["1", "3", "6"], answerIndex: 0, feedback: ["Yes. Accepted=8−2=6, and queued=6−5=1.", "Three subtracts deliveries from attempts without first excluding the drops.", "Six were accepted in total; five have already reached the host."] } }
  ]
}, lesson5 = {
  id: "test-and-connect",
  title: "From a plausible trace to a checked design",
  minutes: 30,
  goal: "Choose evidence for a circuit claim and define a small host protocol that survives partial delivery.",
  blocks: [
    { heading: "Choose the claim before the tool", body: [
      "A browser experiment answers “what follows from this teaching model?” An HDL simulation answers “what did this RTL do under these stimuli?” Synthesis answers how the design maps to implementation resources. Timing analysis checks paths against declared constraints. A board observation measures a particular physical setup.",
      "These forms of evidence complement each other. A screenshot of a waveform is useful for seeing a failure, but a repeatable assertion states exactly what behavior was required. A report that passes with a missing clock constraint does not establish the intended clock target.",
      "Keep the design revision, inputs, expected outputs, tool version and actual results together. A passing result for an earlier design is historical evidence after the design changes."
    ], sourceIds: ["verilator", "cocotb"], check: { question: "Which evidence best supports “this RTL preserves order while the receiver stalls” before trying a board?", options: ["A synthesis utilization table alone", "HDL tests that vary ready, check transferred values and retain the failing trace", "The browser model’s frame rate"], answerIndex: 1, feedback: ["Resource counts do not exercise the transfer behavior.", "Yes. The test must exercise stalls and check the values at actual transfer edges.", "The browser model does not execute the RTL or measure its interface."] } },
    { heading: "Test the failure boundary, not just a friendly run", body: [
      "For a FIFO, useful cases include empty reads, filling exactly to capacity, another arrival while full, a simultaneous arrival and departure, reset, and a long receiver stall. Write the required policy before computing expected results.",
      "An independent reference model should use a simpler representation than the implementation, such as a list of retained records. A scoreboard compares accepted output records with that model. An invariant checks a property after each step: occupancy never exceeds depth, for example.",
      "cocotb drives and checks HDL simulations from Python. Verilator can compile HDL into an executable model and provide lint and tracing. Those capabilities do not imply that the tools are installed here. Also sample after the simulator has settled relevant updates: seeing a clock edge and seeing every resulting register update are distinct simulator events."
    ], sourceIds: ["cocotb", "verilator", "ci-demo"], code: `# Pseudocode: checks for an RTL test harness, not a runnable bridge.
assert 0 <= occupancy <= depth
assert attempted == accepted + dropped
assert accepted == delivered + occupancy
# Also compare each delivered record with the reference queue head.`, language: "python", check: { question: "A FIFO passes tests that never fill it. Which new test directly challenges its stated “drop newest when full” policy?", options: ["Increase the graph width", "Rename the FIFO variable", "Fill it, offer another record, and check both retained order and drop count"], answerIndex: 2, feedback: ["Presentation size does not exercise full-capacity behavior.", "Naming has no effect on the boundary condition.", "Correct. Check that old records remain, the new one is absent, and accounting increases as specified."] } },
    { heading: "A byte stream is not a list of messages", body: [
      "Suppose a device sends two event records. A host read may return part of one record or bytes from several records. The application needs framing: rules for finding message boundaries. A length field can tell the parser how many bytes are needed, while a version field tells it how to interpret them.",
      "An original teaching protocol could define a header with a version and payload length, followed by a capture ID, sequence, tick stamp and value. It must also define byte order, field widths, maximum length and what to do with malformed input. Sequence and capture ID help diagnose gaps and mixed runs; they do not detect arbitrary bit corruption.",
      "For example, encode a 16-bit unsigned value low byte first. Bytes 0x34,0x12 decode as 0x1234, or 4660. The Python helper below expresses that exact rule. It is a pure data conversion example, not an implemented serial connection."
    ], code: `def unsigned16_le(low, high):
    if not (0 <= low <= 255 and 0 <= high <= 255):
        raise ValueError("each input must be one byte")
    return low | (high << 8)`, language: "python", check: { question: "A declared payload length is 6 bytes, but only 4 payload bytes have arrived. What should a stream parser do before interpreting that record?", options: ["Retain the partial payload and wait for the remaining 2 bytes", "Treat the 4 bytes as a complete record", "Fill the missing bytes with zeros and continue"], answerIndex: 0, feedback: ["Yes. Respect the declared length, with a bounded buffer and a defined timeout/error policy.", "A read boundary is not necessarily a record boundary.", "Inventing bytes silently changes the record. Corruption should be reported or recovery should follow an explicit rule."] } },
    { heading: "Price the whole journey", body: [
      "Moving work into a circuit also moves data across boundaries. Measure or estimate host preparation, transfer in, circuit processing, transfer out and host handling. Include startup costs when each request is small.",
      "Hypothetical comparison: a CPU handles one batch in 80 microseconds. An FPGA path needs 25 microseconds in, 10 to process, 25 out and 30 for software overhead: 90 total. Faster circuit processing does not make that complete path faster. Larger batches may amortize a fixed overhead, but they may also increase waiting time.",
      "A streaming instrument can still be useful for predictable sampling, protocol timing or simultaneous I/O even when it does not reduce end-to-end runtime. State the benefit you actually need, then choose a measurement that could disprove it."
    ], sourceIds: ["mit-perf"], check: { question: "For a small request, software takes 40 microseconds. A proposed device path takes 8 to process, 18 in transfers and 20 in host overhead. Which total should be compared with 40?", options: ["8 microseconds", "46 microseconds", "26 microseconds"], answerIndex: 1, feedback: ["Eight counts only the circuit work and omits the boundary costs.", "Correct. The complete path costs 8+18+20=46 microseconds in this stated example.", "Twenty-six omits the host overhead."] } },
    { heading: "Keep the optional board route explicit", body: [
      "Nexys Video uses an Artix-7 FPGA and has a 100 MHz reference oscillator. Its USB-UART path is distinct from programming the FPGA. A future companion lab can send commands through the UART while JTAG or another supported path loads the circuit configuration.",
      "As checked on 15 October 2026, AMD says Vivado Basic 2026.1 and newer needs a free annual license file, supports Windows and Linux, includes 7-series support, and limits simulation/debug features. AMD says ML Standard 2025.2 and earlier does not need a FLEX license. Version-specific installation and board readiness have not been tested in this release.",
      "You can finish the conceptual course without a board. An optional physical lab must first identify the board revision, tool version, constraints and safe connections. Start with generated internal signals. The first release does not ask you to attach external electrical sources."
    ], sourceIds: ["nexys", "vivado-license", "vivado-tiers"], check: { question: "You complete the browser lessons without connecting a board. How should your completion be described?", options: ["Conceptual course work completed; physical board operation remains unverified", "The board implementation is timing-closed", "The USB-UART hardware path has passed an end-to-end test"], answerIndex: 0, feedback: ["Correct. Keep the evidence boundary visible rather than borrowing claims from an unrun lab.", "Timing closure requires a specific implementation and constrained timing analysis.", "That requires an actual device/host test; browser activity cannot establish it."] } }
  ]
}, planned = (id, title, summary2, goal, body, sourceIds = []) => ({
  id,
  title,
  status: "planned",
  summary: summary2,
  lessons: [{ id: `${id}-preview`, title: "Module preview", minutes: 0, goal, blocks: [{ heading: "Planned learning and experiment", body, sourceIds }] }]
}), course = {
  title: "From Software to Silicon",
  subtitle: "Understand FPGA (field-programmable gate array) circuits, trace their behavior, and connect them to software.",
  intro: "A practical course for programmers: start with small models, read real RTL (register-transfer level code, which describes stored values and how each tick updates them), and learn to ask what the evidence proves. Five foundational lessons are the first release. Later modules are an explicit curriculum plan; board projects are optional companions.",
  outcomes: [
    "Read simple combinational (output depends only on current inputs, with no memory) and clocked RTL and predict its behavior.",
    "Reason about queues, timing, data loss and software interfaces.",
    "Choose when a custom circuit is useful and when software is simpler.",
    "Separate a conceptual model, HDL simulation, implementation timing and physical observation."
  ],
  modules: [
    { id: "m01", title: "From a program to a circuit", status: "available", summary: "Trace the boundary between the chip and the host computer with a small conceptual event recorder; later lessons read RTL (register-transfer level code) and combinational logic (output depends only on current inputs).", lessons: [lesson1] },
    { id: "m02", title: "Bits, decisions and combinational logic", status: "available", summary: "Turn a rule into a circuit contract; make widths and meanings explicit.", lessons: [lesson2] },
    { id: "m03", title: "Clocks, registers and control state", status: "available", summary: "Predict simultaneous updates, wraparound and same-edge trigger behavior.", lessons: [lesson3] },
    { id: "m04", title: "Queues, streams and loss", status: "available", summary: "Distinguish waiting from dropping and match a flow-control policy to the source.", lessons: [lesson4] },
    { id: "m05", title: "Testing and the software connection", status: "available", summary: "Choose evidence, frame records and price the full input-to-output path.", lessons: [lesson5] },
    planned("m06", "Pipelines and physical timing", "Turn a long combinational path into stages; reason about latency and throughput separately.", "Choose stage boundaries and evaluate timing evidence for a simple streaming transform.", [
      "Prerequisites: modules 2–5. Planned lessons cover propagation delay, setup/hold, clock constraints, pipeline registers, valid alignment and stalls.",
      "Experiment: step tagged tokens through one long stage and three shorter stages. Predict the first output and sustained output interval. Pair this with a worked timing-report excerpt; every number is a stated example, not a board benchmark.",
      "Assessed skill: spot a data/control misalignment after adding a register and explain why a higher clock rate may still increase one-item latency. Optional companion: implement the staged transform and preserve reports for the exact build."
    ], ["mit-perf", "verilator"]),
    planned("m07", "Serial protocols and clock boundaries", "Move commands and results across a real interface without confusing bytes, messages or clocks.", "Trace a UART frame and define recovery from partial, corrupt or duplicated commands.", [
      "Prerequisites: modules 3–6. Planned lessons cover baud versus bit timing, transmit/receive state machines, framing, checksums, capture IDs and asynchronous inputs.",
      "Experiment: corrupt or split a command stream in a browser parser, then inspect the recovery trace. A second timing diagram shows why ready/valid alone does not make a clock crossing safe.",
      "Assessed skill: distinguish bit synchronization from message framing and write an idempotent command contract. Optional companion: a Python-to-USB-UART loopback on a separately checked board setup."
    ], ["nexys", "handshake", "cocotb"]),
    planned("m08", "Memory and data movement", "Choose what to retain, where to retain it, and which read/write conflicts matter.", "Choose registers or block memory for a buffer and specify simultaneous access behavior.", [
      "Prerequisites: modules 2–7. Planned lessons cover register arrays, block RAM, ports, read latency, ring buffers, capture windows and double buffering.",
      "Experiment: scrub through a trace with two writers contending for one port, then compare ping-pong buffers for producer/consumer ownership. Inputs are writes and reads; outputs are stored words and explicit conflicts.",
      "Assessed skill: budget bits, predict address wrap, and diagnose stale-frame reads. Optional companion: a deeper internal-signal recorder; DDR3 is an advanced extension, not an entry requirement."
    ], ["projectf", "litescope"]),
    planned("m09", "An audio instrument", "Use clocks and streams to make a small synthesizer whose controls remain software-friendly.", "Explain the path from a note command to samples and choose numeric formats that avoid unintended clipping.", [
      "Prerequisites: modules 2–8. Planned lessons cover sample enables, phase accumulators, lookup tables, fixed-point gain, mixing, clipping and audio buffering.",
      "Experiment: adjust a browser model of note frequency and gain, inspect phase and sample values, and compare clipping with intentional saturation. Input is a note/control message; circuit is oscillator→envelope→mixer; output is a sample stream; host edits notes and plots spectra.",
      "Assessed skill: distinguish audio sample rate from FPGA clock rate and diagnose overflow from a numeric trace. Optional board audio requires a separate codec-configuration lab and safe output-level guidance."
    ], ["projectf", "numbers", "nexys"]),
    planned("m10", "Video and a game device", "Design a stream that must meet a display schedule while game controls arrive independently.", "Predict raster timing and prevent a partially updated frame from being displayed.", [
      "Prerequisites: modules 3–8. Planned lessons cover pixel/line/frame counters, active video and blanking, sprites, framebuffers, double buffering and input sampling.",
      "Experiment: step a tiny symbolic display through a line, then move a game object only at a frame boundary. Input is a host control; circuit updates game state and generates pixels; output is a frame stream; host edits assets or receives scores.",
      "Assessed skill: separate game-update rate from pixel rate, align delayed pixel data with control signals, and explain tearing. Optional companion targets a verified display path later; no HDMI readiness is implied."
    ], ["projectf", "nexys"]),
    planned("m11", "A network instrument", "Observe and generate bounded packet behavior without promising universal line-rate processing.", "Trace a packet through parsing, buffering and reporting with explicit overload behavior.", [
      "Prerequisites: modules 4–8. Planned lessons cover packets versus streams, Ethernet layers, header parsing, counters, filtering, timestamps and bounded capture.",
      "Experiment: send a synthetic packet trace through a header filter and see what the host can reconstruct from counters and selected records. Input is packets; circuit parses and counts; output is summaries/captures; host sets filters and compares traces.",
      "Assessed skill: state exactly which bytes are inspected, price worst-case packets, and separate PHY support from a complete network stack. Optional companion uses a later reviewed Ethernet design; the current course generates no network traffic."
    ], ["nexys", "litescope"]),
    planned("m12", "A peripheral for a soft CPU", "Connect a small processor to purpose-built logic through a precise register map.", "Define a peripheral register interface and explain when polling or an interrupt fits.", [
      "Prerequisites: modules 3–8. Planned lessons cover a CPU implemented in FPGA logic, memory-mapped registers, command/status separation, read side effects and interrupt acknowledgement.",
      "Experiment: step a software driver against a peripheral model, including a delayed completion and a repeated status read. Input is a register write; circuit runs a small controller; output is status or an interrupt; host loads parameters and examines the log.",
      "Assessed skill: prevent accidental repeated commands and specify atomic snapshots of multiword results. Optional companion integrates an existing soft CPU after its license, resources and build are checked."
    ], ["mit", "harris"]),
    planned("m13", "Streaming checks and reusable verification", "Build small checkers that explain a failure and remain useful when the pipeline changes.", "Write a reference model and assertions for a bounded streaming transform.", [
      "Prerequisites: modules 4–8; audio, video or network examples provide application context but are optional. Planned lessons cover checksums, counters, valid alignment, seeded random stalls, scoreboards and fault injection.",
      "Experiment: inject missing, repeated or reordered tokens and distinguish what each checker detects. Input is a controlled stream; circuit transforms/checks; output is tagged records and errors; Python compares it with an independent model.",
      "Assessed skill: test reset and backpressure corner cases, retain a reproducible seed, and avoid using the implementation as its own oracle. Optional companion adds lint and simulation to a local CI recipe."
    ], ["cocotb", "verilator", "ci-demo"]),
    planned("m14", "Design and defend an experiment", "Turn an idea into a falsifiable experiment and explain what belongs in software.", "Produce a small design argument with a cost model, failure policy and evidence plan.", [
      "Prerequisites: modules 1–8 and one application module of your choice. Planned lessons cover workload selection, end-to-end costs, bounded automation, experiment identity and honest reporting.",
      "Experiment: an agent proposes parameters for a simulated device; a constrained controller applies only allowed changes, records the run ID and checks the returned evidence. Inputs are a bounded experiment request; circuit or simulator produces records; software validates, plots and compares them.",
      "Assessed skill: reject a fast-looking but unsupported speed claim, choose a software baseline, and distinguish an agent’s explanation from a measurement. A complete hardware build is an optional companion project, not a requirement for finishing the course."
    ], ["mit-perf", "cocotb"])
  ]
}, glossary = [
  { term: "FPGA", definition: "Field-programmable gate array: a chip with configurable digital logic, storage and interconnect." },
  { term: "Host", definition: "The computer that configures, controls or receives data from a device." },
  { term: "HDL", definition: "Hardware description language, such as SystemVerilog or VHDL." },
  { term: "RTL", definition: "Register-transfer level: a description of stored values and logic that computes their next values." },
  { term: "Combinational logic", definition: "Logic whose settled output depends on its current inputs, without stored history." },
  { term: "Register", definition: "A group of storage bits that holds a value between updates." },
  { term: "Clock edge", definition: "A transition of a clock used as a reference for updating synchronous state." },
  { term: "FIFO", definition: "First-in, first-out storage: retained items leave in the order they entered." },
  { term: "Latency", definition: "Elapsed time, or clock cycles, between a specified input event and its corresponding output." },
  { term: "Throughput", definition: "The sustained rate of completed items across a specified boundary." },
  { term: "Backpressure", definition: "A receiver’s signal that a producer must wait because it cannot accept more data." },
  { term: "Tick stamp", definition: "A captured model tick value, with an explicit width and wrap rule; not browser arrival time." },
  { term: "Sequence number", definition: "An identifier attached to ordered attempts or transfers, according to the protocol’s definition." },
  { term: "Synthesis", definition: "Mapping an HDL design into a network of implementation resources." },
  { term: "Timing analysis", definition: "Checking path timing against declared constraints for a particular implementation." },
  { term: "USB-UART bridge", definition: "A device that presents USB communication to a host and a UART serial interface to logic." }
], objectiveIds = {
  "circuit-and-host": ["FSC-01", "FSC-01", "FSC-02", "FSC-01", "FSC-01", "FSC-03"],
  "bits-and-decisions": ["FSC-04", "FSC-05", "FSC-06", "FSC-06", "FSC-06"],
  "clocks-and-state": ["FSC-07", "FSC-07", "FSC-08", "FSC-09", "FSC-07"],
  "queues-and-flow": ["FSC-11", "FSC-10", "FSC-11", "FSC-12", "FSC-11"],
  "test-and-connect": ["FSC-13", "FSC-13", "FSC-14", "FSC-15", "FSC-13"]
};
for (let lesson of [lesson1, lesson2, lesson3, lesson4, lesson5])
  lesson.blocks.forEach((block, index) => {
    block.check && (block.check.id = `${lesson.id}-b${index + 1}`, block.check.version = "1", block.check.objective = objectiveIds[lesson.id][index]);
  });

// content-extension.mjs
var content_extension_exports = {};
__export(content_extension_exports, {
  extensionGlossary: () => extensionGlossary,
  extensionModules: () => extensionModules,
  extensionRoutes: () => extensionRoutes,
  extensionSources: () => extensionSources
});
var extensionSources = [
  { id: "ext-time-limits", title: "Gymnasium: Handling Time Limits", url: "https://gymnasium.farama.org/tutorials/gymnasium_basics/handling_time_limits/", note: "Distinguishes task termination from external truncation and explains why only true termination removes the future-value term." },
  { id: "ext-qlearning", title: "Watkins and Dayan: Q-learning (1992)", url: "https://www.gatsby.ucl.ac.uk/~dayan/papers/wd92.html", note: "Consulted the author-hosted paper, p. 281 equations 1–2, for the tabular update. Original numerical exercise; no convergence or trained-policy claim." },
  { id: "ext-clock", title: "AMD UG903: Primary Clocks (2026.1)", url: "https://docs.amd.com/r/en-US/ug903-vivado-using-constraints/Primary-Clocks", note: "Clock definitions and timing constraints. Consulted 2026-10-15; no constraints or implementation were run." },
  { id: "ext-exceptions", title: "AMD UG903: Timing Exceptions (2026.1)", url: "https://docs.amd.com/r/en-US/ug903-vivado-using-constraints/Timing-Exceptions", note: "Exceptions change the analysis contract; they do not repair logic or a CDC structure." },
  { id: "ext-cdc", title: "AMD UG903: Asynchronous Clock Domain Crossings (2026.1)", url: "https://docs.amd.com/r/en-US/ug903-vivado-using-constraints/Asynchronous-Clock-Domain-Crossings", note: "Unrelated clocks, structural synchronization and constraints must be considered together." },
  { id: "ext-async-reg", title: "AMD UG903: CDC Synchronizers and ASYNC_REG (2026.1)", url: "https://docs.amd.com/r/en-US/ug903-vivado-using-constraints/CDC-Synchronizers-and-ASYNC_REG-Property", note: "Synchronizer implementation preservation/placement. This is not a board-specific instantiation recipe." },
  { id: "ext-cdc-single", title: "AMD UG974: XPM_CDC_SINGLE (2026.1)", url: "https://docs.amd.com/r/en-US/ug974-vivado-ultrascale-libraries/XPM_CDC_SINGLE", note: "A one-bit crossing requires destination sampling conditions. Family-specific macro page; used to explain scope, not to claim Nexys Video compatibility." },
  { id: "ext-cdc-fifo", title: "AMD UG974: XPM_FIFO_ASYNC (2026.1)", url: "https://docs.amd.com/r/en-US/ug974-vivado-ultrascale-libraries/XPM_FIFO_ASYNC", note: "Asynchronous FIFO behavior has reset, latency and interface requirements. Exact family/version compatibility must be checked for any implementation." },
  { id: "ext-ram", title: "AMD UG901: RAM HDL Coding Techniques (2026.1)", url: "https://docs.amd.com/r/en-US/ug901-vivado-synthesis/RAM-HDL-Coding-Techniques", note: "Memory inference, port shapes and read/write modes; actual resource inference is implementation evidence." },
  { id: "ext-framebuffer", title: "Project F: Framebuffers", url: "https://projectf.io/posts/framebuffers/", note: "Framebuffer organization, pixel pipelines and display examples. No source code or artwork reproduced." },
  { id: "ext-serial", title: "pySerial API, documentation 3.5", url: "https://pyserial.readthedocs.io/en/latest/pyserial_api.html", note: "read(size) may return fewer bytes with a timeout. No serial connection was opened." },
  { id: "ext-cocotb-time", title: "cocotb: The Timing Model", url: "https://docs.cocotb.org/en/stable/timing_model.html", note: "Simulation phases and observation after settled updates; pin an installed version before using a test recipe." },
  { id: "ext-wishbone", title: "WISHBONE Classic Bus Cycle", url: "https://wbspec.readthedocs.io/en/rst/03_classic.html", note: "A concrete bus handshake reference. Our peripheral register map is authored and is not claimed bus compliant." },
  { id: "ext-fixed", title: "Project F: Fixed Point Numbers in Verilog", url: "https://projectf.io/posts/fixed-point-numbers-in-verilog/", note: "Fixed-point scaling, range and precision. Original values and code here." },
  { id: "ext-sine", title: "Project F: FPGA Sine Lookup Table", url: "https://projectf.io/posts/fpga-sine-table/", note: "Lookup-table waveform generation. No source table or implementation copied." },
  { id: "ext-display", title: "Project F: Display Signals", url: "https://projectf.io/posts/display-signals/", note: "Active video, blanking and pixel timing. Our small raster is fictional, not a display standard." },
  { id: "ext-udp", title: "RFC 768: User Datagram Protocol", url: "https://www.rfc-editor.org/info/rfc768/", note: "Datagram transport does not guarantee ordered, duplicate-free delivery. Not a complete modern deployment guide." },
  { id: "ext-udp-use", title: "RFC 8085: UDP Usage Guidelines", url: "https://www.rfc-editor.org/info/rfc8085/", note: "Application responsibilities, congestion and bounded UDP use. No network traffic is generated by this course." },
  { id: "ext-gym", title: "Gymnasium Env API", url: "https://gymnasium.farama.org/api/env/", note: "Action→observation/reward/terminated/truncated interface. Our queue environment and reward are authored toy models." },
  { id: "ext-finn", title: "FINN documentation", url: "https://finn.readthedocs.io/en/latest/", note: "Quantized networks and network-specific dataflow architectures; no installation or model mapping performed." },
  { id: "ext-hls4ml", title: "hls4ml documentation", url: "https://fastmachinelearning.org/hls4ml/", note: "Python-to-HLS inference framework. Reference, not a dependency or promise of supported board deployment." },
  { id: "ext-tpu", title: "Jouppi et al.: In-Datacenter Performance Analysis of a TPU (2017)", url: "https://arxiv.org/abs/1704.04760", note: "Architecture case study for matrix compute and data reuse. ASIC results are not predictions for this FPGA." },
  { id: "ext-attention", title: "Vaswani et al.: Attention Is All You Need (2017)", url: "https://arxiv.org/abs/1706.03762", note: "Attention and Transformer architecture. Toy dimensions and budgets here are original." },
  { id: "ext-kv", title: "Hugging Face Transformers: Cache strategies", url: "https://huggingface.co/docs/transformers/en/kv_cache", note: "KV caching stores attention state and trades memory against recomputation. Version-sensitive implementation details are not assumed." },
  { id: "ext-flight", title: "FlightLLM (2024)", url: "https://arxiv.org/abs/2401.03868", note: "FPGA LLM architecture research on Alveo U280. Not a Nexys Video port, capacity result or present-day speed promise." },
  { id: "ext-ace", title: "NVIDIA Research: ACE-RTL", url: "https://github.com/NVlabs/ACE-RTL", note: "A host-side agent workflow for RTL generation, verification and repair. No code, setup, credentials or hosted inference used here." },
  { id: "ext-gemmini", title: "Berkeley: Gemmini", url: "https://github.com/ucb-bar/gemmini", note: "A configurable spatial-array accelerator with scratchpad and data movement. Architecture reference, not a board port." }
];
function check(id, objective, question, options, answerIndex, feedback2) {
  return { id, version: "1", objective, question, options, answerIndex, feedback: feedback2 };
}
var timingLesson = {
  id: "pipeline-timing",
  title: "Pipeline the work, then check the timing claim",
  minutes: 40,
  goal: "Choose pipeline boundaries for a streaming device and explain the costs in latency, throughput, state and timing evidence.",
  blocks: [
    { heading: "Start with a stream and a deadline", body: [
      "A programmable light sequencer receives timed brightness samples. The device must transform one sample every seven nanoseconds in our fictional design case; the host edits patterns and stores sequences. Input samples flow through decode → scale → limit → tag → output. Each sample needs its tag and valid bit to stay with its brightness value.",
      "The FPGA case is the continuing stream with a fixed interval. If the task is only to render a saved sequence once, software can avoid device transfers and implementation effort. Decide from the required boundary rate and response time, not from the arithmetic looking easy to parallelize.",
      "Prerequisites: registers, widths, ready/valid and end-to-end cost. Fast path: predict the two-stage cut in the next table and explain why its first result can arrive later while its sustained output rate improves. Then inspect the timing and stall reasoning."
    ], check: check("m06-architecture", "FSC-16", "The host generates one short offline sequence per minute, with no strict output deadline. What evidence would most strongly justify adding an FPGA transform?", ["The transform contains four arithmetic operations", "A measured complete-path requirement that the software baseline cannot meet", "The same operation can be written as four HDL statements"], 1, ["Operation count alone does not establish a system bottleneck.", "Yes. A concrete boundary requirement and baseline make the extra implementation testable.", "HDL syntax does not price transfers, setup or maintenance."]) },
    { heading: "Cuts change the slowest stage", body: [
      "Use the timing experiment’s deliberately fictional operation delays: A=3 ns, B=2 ns, C=4 ns, D=2 ns. Each stage gets a 1 ns allowance. A stage period is its operation-delay sum plus that allowance; the pipeline period is the largest stage period.",
      "With no cut, the period is 12 ns and an item traverses one stage. Cutting AB | CD makes stage totals 5 and 6 ns before the allowance: period 7 ns. An item traverses two stages, so toy-model latency is 2×7=14 ns. Once full, the pipeline can complete one item every 7 ns if every stage and the receiver can keep up.",
      "The 14 ns first-result latency is worse than the uncut 12 ns latency, while the initiation interval improves from 12 to 7 ns. Initiation interval is the time between accepting successive inputs. This is a structural tradeoff, not a measured FPGA speedup."
    ], sourceIds: ["mit-perf"], figure: { type: "timing", caption: "Fictional A/B/C/D delays plus a 1 ns allowance. Explore cuts, commit a prediction, then inspect period and item latency." }, table: { caption: "Authored pipeline model, no stalls", columns: ["Partition", "Stage work (ns)", "Period (ns)", "Stages", "Item latency (ns)"], rows: [["ABCD", "11", 12, 1, 12], ["AB | CD", "5,6", 7, 2, 14], ["AB | C | D", "5,4,2", 6, 3, 18], ["A | B | C | D", "3,2,4,2", 5, 4, 20]] }, check: check("m06-cuts", "FSC-16", "For cuts A | BC | D, use the same delays and 1 ns allowance. What period and item latency does this toy model predict?", ["Period 6 ns; latency 18 ns", "Period 7 ns; latency 21 ns", "Period 12 ns; latency 12 ns"], 1, ["The middle stage B+C takes 6 ns before its allowance, so its period is 7.", "Correct. Stage work is 3,6,2; maximum plus allowance is 7, over three stages.", "That describes the uncut path; the chosen design has three stages."]) },
    { heading: "A timing budget is a contract with physical paths", body: [
      "A real register-to-register setup check includes clock-to-output delay, combinational logic and routing, setup time, and the clock relationship, skew and uncertainty. Our 1 ns allowance hides these terms; it is not a universal register cost. Hold checks concern the earliest arrival and also matter.",
      "A simple educational budget with 10 ns period and total accounted requirement of 9.5 ns has +0.5 ns slack. A negative slack of −0.4 ns says that path misses that particular requirement by 0.4 ns. Neither number answers whether the RTL computes the correct values.",
      "Define clocks and I/O timing where needed, inspect unconstrained paths, and examine the implementation report. A false-path exception tells the analyzer not to enforce a timing relationship on a path. It does not insert a synchronizer or make a real one-cycle data dependency safe."
    ], sourceIds: ["ext-clock", "ext-exceptions"], check: check("m06-exception", "FSC-18", "A synchronous data path misses its required clock. The proposed fix is to declare it false solely because the report then turns green. What is the central defect?", ["The exception removes the check without changing the required data path", "Every false-path exception is forbidden, even for justified asynchronous paths", "The exception increases the arithmetic precision"], 0, ["Correct. An exception must follow a valid timing contract, not conceal a dependency the design still needs.", "Some exceptions are justified. The defect is the unsupported reason for excluding this required path.", "Precision is not changed by excluding a timing check."]) },
    { heading: "Pipeline metadata as carefully as the value", body: [
      "Suppose A and B enter on consecutive accepted edges, carrying tags 10 and 11. If brightness is delayed two stages but tags one stage, the output can label A with B’s tag. Every numerical result may look plausible, yet the stream is wrong.",
      "Bundle the value, tag, boundary markers and valid bit as one logical item. Under a fixed-latency, unstalled design, delay them through matching stages. Under stalls, move each item only when its stage can advance. Do not advance just the counter or just the tag.",
      "Diagnostic exercise: assign distinct values and tags to three inputs, insert one bubble, and write the pair expected at each output edge. An all-equal input pattern cannot reveal a tag/value mismatch."
    ], check: check("m06-alignment", "FSC-17", "Values are delayed three accepted stages; capture IDs are delayed two. A test uses identical values for every capture. Which additional stimulus best exposes the misalignment?", ["Hold every ID constant as well", "Only increase the clock period", "Use distinct value/ID pairs with a bubble between selected inputs"], 2, ["That removes the evidence needed to detect a wrong pairing.", "A slower clock cannot fix a functional metadata shift.", "Yes. Distinguishable pairs and a bubble expose both identity and valid alignment."]) },
    { heading: "One elastic register is already a protocol", body: [
      "A one-item stage can accept input when it is empty or its current output will be accepted. Let full mean its output is valid. Then in_ready = !full || out_ready. When full and out_ready=0, both data and full hold. When an old output leaves and a new input arrives together, the new input replaces it.",
      "Reset is a flush in this example: it clears full and discards a pending item. The surrounding interface recognizes no transfers while reset is asserted. The preservation argument applies outside reset; a system that must retain work across reset needs a different contract.",
      "The excerpt is original, illustrative SystemVerilog inside a module whose clk, reset, in_valid, in_data and out_ready inputs are already declared. It has no empty-stage combinational bypass. The readiness connection is combinational; chaining many such stages can create a long reverse timing path. A skid buffer or registered control can break that path, but introduces its own capacity and timing contract.",
      "Challenge: prove, by the empty/full and ready/not-ready cases, that the stage never overwrites a stalled item. Then state what extra storage is needed if ready is delayed by a register while the upstream can send one more item. Keep that proof separate from a physical timing claim."
    ], sourceIds: ["handshake"], code: `logic full;
logic [15:0] held;
assign in_ready = !full || out_ready;
assign out_valid = full;
assign out_data = held;
always_ff @(posedge clk) begin
  if (reset) full <= 1'b0;
  else if (in_ready) begin
    full <= in_valid;
    if (in_valid) held <= in_data;
  end
end`, language: "systemverilog", check: check("m06-elastic", "FSC-17", "With reset=0, the stage is full with item X; out_ready=0; upstream has item Y. What must happen at this edge?", ["Y replaces X because in_valid is high", "X remains and in_ready is low", "The stage accepts Y but marks both items invalid"], 1, ["Acceptance also requires in_ready; overwriting would lose X.", "Correct. The existing item must remain stable until it can leave.", "There is only one item slot; invalidating both would not preserve the stream."]) }
  ]
}, crossingLesson = {
  id: "serial-and-cdc",
  title: "Cross clocks without losing what the data means",
  minutes: 45,
  goal: "Choose a transport and synchronization method for a host-controlled device, preserving bytes, events and coherent words.",
  blocks: [
    { heading: "Separate three problems that share one cable", body: [
      "A host-controlled sound module receives note commands and returns capture records. The path is host command → byte framing → USB-UART bridge → serial receiver → command parser → device state. Returned records follow the reverse logical path. Software handles files, retries and display; the circuit owns serial timing and sample-time updates.",
      "This path contains at least three contracts: when to sample serial bits, how bytes form messages, and how information crosses unrelated clocks. A correct length parser cannot repair a missed serial bit. A synchronizer cannot decide which bytes belong to one command.",
      "An FPGA is useful when the command controls existing clocked I/O or a custom streaming path. For occasional commands to an ordinary peripheral, a microcontroller or existing host adapter can remove most of this work. Fast path: identify which of the next cases needs a level synchronizer, an acknowledged event, or an asynchronous FIFO."
    ], sourceIds: ["nexys"], check: check("m07-layers", "FSC-20", "A parser accepts only complete length-delimited messages, but the UART receiver samples at the wrong bit interval. What does the parser guarantee?", ["Correct messages despite arbitrary bit errors", "That every physical pulse crossed the clock boundary", "Only its framing policy for the bytes it actually receives"], 2, ["Framing does not restore arbitrary corrupted bits.", "Byte parsing does not prove event capture or synchronization.", "Correct. Bit sampling, message integrity and framing need their own evidence."]) },
    { heading: "Budget wire time before choosing a packet rate", body: [
      "In an authored 8N1 UART example, each byte uses one start bit, eight data bits and one stop bit: ten serial bit intervals. At a hypothetical 1,000,000 bits/s, the ideal ceiling is 100,000 bytes/s before message overhead and host effects.",
      "If a record occupies 20 transmitted bytes, that ceiling is 5,000 records/s. A producer offering 8,000 such records/s will outrun this connection even if the FPGA processes one record per device clock. Buffering can absorb a finite burst; compression, aggregation or a different transport would be needed for sustained load.",
      "This is an encoding calculation, not a supported baud-rate or USB-throughput claim for the board. Host reads can return partial messages; retain parser state and bound length, timeout and resynchronization behavior."
    ], sourceIds: ["ext-serial"], check: check("m07-wire-budget", "FSC-19", "A hypothetical 8N1 link is 2,000,000 bits/s. Each complete record uses 25 transmitted bytes. What ideal upper bound follows before further overhead?", ["80,000 records/s", "8,000 records/s", "10,000 records/s"], 1, ["That omits the ten serial intervals per transmitted byte.", "Correct. 2,000,000 / 10 / 25 = 8,000 records/s.", "That would correspond to a different record size; use all 25 bytes."]) },
    { heading: "A clock domain is an assumption about sampling", body: [
      "Signals launched and captured with a controlled clock relationship can be analyzed for synchronous timing. An asynchronous input can change close to a receiving edge. A receiving flip-flop can take unusually long to resolve; this is metastability, an analog behavior, not simply a third stable Boolean value.",
      "A destination-domain register chain gives a sampled one-bit level time to settle before downstream use and reduces failure risk under stated conditions. It is not a guarantee of zero risk. The first stage must not feed ordinary logic in parallel with the later stage. Implementation attributes, placement and a suitable number of stages matter.",
      "A short source pulse may occur entirely between destination edges and never be sampled at all. Adding a second register after the missed sample cannot recover it. Pulse width and event rate therefore belong in the clock-domain crossing (CDC) contract."
    ], sourceIds: ["ext-cdc", "ext-async-reg", "ext-cdc-single"], table: { caption: "Conceptual missed pulse; destination samples at 0,10,20 ns", columns: ["Time (ns)", "Source event level", "Destination sample"], rows: [[0, 0, "0"], [3, 1, "No edge"], [6, 0, "No edge"], [10, 0, "0"], [20, 0, "0"]] }, check: check("m07-pulse", "FSC-21", "A 3 ns pulse can fall entirely between edges of a 10 ns destination clock. Which change addresses event preservation rather than merely adding settling time?", ["Add more registers after the same sampled input", "Use a held request with acknowledgement, or a proven event-transfer mechanism with a valid rate contract", "Suppress timing analysis for the input"], 1, ["Extra stages cannot reconstruct a pulse that no edge captured.", "Yes. Preserve the event as state until the destination has observed it, with a throughput contract.", "An exception changes analysis; it does not preserve an event."]) },
    { heading: "One coherent word is more than independently safe bits", body: [
      "Consider a source counter changing from binary 0111 to 1000. Four bits change. Separate synchronizer chains can deliver different bits on different destination edges, producing a mixed word that never existed at the source. Protecting each bit against metastability does not make the bus an atomic snapshot.",
      "For infrequent configuration words, a bundled-data request/acknowledge protocol can hold the complete word stable while a synchronized control announces it. The source must not update that word until acknowledgement and the specified protocol allow it; the destination captures only at the defined safe point. Use a reviewed implementation rather than improvising delay assumptions.",
      "For a stream, an asynchronous FIFO separates write and read domains with a defined full/empty protocol. Common implementations cross encoded pointers; the stored payload is not independently synchronized bit by bit. Pointer encoding, physical skew constraints, reset and flag latency remain implementation obligations."
    ], sourceIds: ["ext-cdc", "ext-cdc-fifo"], check: check("m07-word", "FSC-21", "A host configuration contains a frequency word and an enable bit that must take effect together. Updates are infrequent. Which plan explicitly addresses coherence?", ["Synchronize every data bit independently and apply the bus continuously", "Hold one configuration snapshot through a reviewed request/acknowledge crossing, then commit it atomically", "Cross only enable and read the changing frequency bus whenever convenient"], 1, ["Independent bit arrival does not establish one coherent source snapshot.", "Correct. The word lifetime and commit event become part of a complete protocol.", "The enable crossing alone does not freeze or validate the associated frequency word."]) },
    { heading: "An event toggle is not an unlimited event counter", body: [
      "A source can encode one event by toggling a stored bit. The destination notices a change after synchronization. But two source toggles before the destination observes either can cancel: 0→1→0 looks unchanged. A toggle without a rate bound or acknowledgement is not lossless event transport.",
      "Choose by semantics: a slowly changing status level can use a one-bit level crossing; an infrequent command can wait for acknowledgement; a burst of independent records usually needs a queue or counter with a documented crossing scheme. Receiver backpressure must reach the actual producer or be replaced with explicit loss accounting.",
      "Challenge: specify reset behavior when only one clock domain resets. Explain how stale acknowledgement, a changed epoch or leftover FIFO records could be mistaken for a new command. Then write tests with independent clock periods and reset phases. Digital simulation can expose protocol errors; it does not reproduce analog metastability probabilities."
    ], sourceIds: ["ext-cdc-fifo", "ext-cocotb-time"], check: check("m07-toggle", "FSC-21", "A destination last observed toggle=0. The source produces two events and returns the toggle to 0 before the next observation. What can the destination infer from that one bit alone?", ["Exactly two events occurred", "At least one event occurred", "It cannot distinguish those two events from no event"], 2, ["The intermediate transitions were not observed or counted.", "The final level equals the old level, so even that cannot be inferred.", "Correct. Acknowledgement, a valid event-rate bound or a different transfer scheme is needed."]) }
  ]
}, memoryLesson = {
  id: "memory-bandwidth",
  title: "Design around memory ports, not just capacity",
  minutes: 40,
  goal: "Budget storage and memory traffic for a streaming device, then specify read/write behavior and buffer ownership.",
  blocks: [
    { heading: "A visual sampler needs both space and service", body: [
      "A music visualizer retains recent amplitude samples and uses a table of colors. Its input is a sample stream; logic computes a display intensity; memory holds history and palette entries; a pixel stream or host report is the output. The host edits the palette and saves snapshots.",
      "Ask two separate questions: can the data fit, and can the required accesses happen on time? A memory with ample capacity can still have too few ports. A register array that looks like a software list can infer multiplexers, registers or a memory block depending on access pattern and coding style.",
      "For a small snapshot analyzed once, host arrays may be the better solution. Device memory becomes useful when the circuit needs repeated local access while a stream continues. Fast path: calculate both bits and accesses/item before reading the worked examples."
    ], sourceIds: ["ext-ram"], check: check("m08-capacity", "FSC-22", "A packed history stores 512 samples of 12 bits each. How many data bits are required before implementation overhead?", ["6,144 bits", "768 bits", "8,192 bits"], 0, ["Correct. 512×12=6,144 bits, or 768 bytes if packed.", "768 is the byte count for a packed representation, not its bit count.", "That would be 512 samples stored in 16-bit words; it may be a chosen layout, but is not the packed data minimum."]) },
    { heading: "One port imposes a schedule", body: [
      "Assume an ideal single port transfers one 16-bit word per edge at 100 MHz. Its aggregate payload ceiling is 200 MB/s, using decimal megabytes. Reads and writes share that service budget in this model.",
      "A transform that needs two reads and one write per item spends three port operations per item. Without reuse or overlap from another port, its item-rate ceiling is 100 million / 3, about 33.3 million items/s. Replicating four arithmetic units does not provide four memory ports.",
      "Banking splits addresses across memories; replication copies read-only data to provide independent reads; caching/reuse reduces traffic; widening a word can pack multiple useful values into one transfer. Each choice requires checking address patterns, writes and resource cost. Consecutive banks help only when simultaneous requests do not collide in one bank."
    ], table: { caption: "Authored single-port schedule, one operation per edge", columns: ["Edge", "Operation", "Item result"], rows: [[1, "Read first input for A", "Pending"], [2, "Read second input for A", "Pending"], [3, "Write result A", "A complete"], [4, "Read first input for B", "Pending"]] }, check: check("m08-ports", "FSC-23", "An ideal single port accepts 80 million word operations/s. Every item requires three reads and one write. No reuse or extra ports are available. What item-rate ceiling follows?", ["80 million items/s", "320 million items/s", "20 million items/s"], 2, ["That treats four operations as one.", "Multiplying operation count by rate increases demand, not capacity.", "Correct. Four port operations per item give 80/4=20 million items/s."]) },
    { heading: "A read has a latency and a collision policy", body: [
      "A synchronous memory read returns a value after a defined clocked read step; it is not an arbitrary software-style lookup with zero latency. Delay the corresponding valid bit and tag. A request address identifies the value to return, not necessarily the value visible on the data output before that edge.",
      "When the same location is read and written on an edge, a memory can be configured to return old data, new data, or retain its previous output, depending on the primitive and mode. Cross-port collisions add restrictions. Do not infer a universal rule from one simulation template.",
      "Our illustrative RTL excerpt describes old-data behavior for a same-address write and registered read under ordinary nonblocking semantics. It is not proof of a particular RAM primitive or mode. Check inference reports and the applicable device documentation, then test collisions explicitly."
    ], sourceIds: ["ext-ram"], code: `// Original uncompiled fragment; addr is 4 bits, data is 8 bits.
logic [7:0] mem [0:15];
always_ff @(posedge clk) begin
  if (wr_en) mem[addr] <= wr_data;
  rd_data <= mem[addr];
end`, language: "systemverilog", check: check("m08-read-write", "FSC-23", "In this RTL model, mem[3] held 9 before an edge. At the edge addr=3, wr_en=1 and wr_data=12. What values are scheduled after the edge?", ["mem[3]=12, rd_data=9", "mem[3]=12, rd_data=12", "mem[3]=9, rd_data=12"], 0, ["Correct for this fragment: the read right-hand side sees the old memory value.", "That would describe a forwarding/new-data behavior that the fragment does not explicitly implement.", "The write is enabled, so the stored word becomes 12."]) },
    { heading: "Double buffering is an ownership protocol", body: [
      "A display reader must not see half of one update and half of the next. With two buffers, let the consumer own the front buffer while the producer writes the back buffer. A completed back buffer becomes eligible for a swap; the consumer switches only at its specified boundary.",
      "Completion and swap are different events. If the producer finishes twice before the consumer releases a buffer, two buffers may be insufficient unless the producer waits or an explicit replacement policy permits dropping an unpublished frame. Naming buffers front/back does not enforce exclusive ownership.",
      "For the visualizer, the host can update a back palette while scanout uses the front palette, then request a commit at a frame boundary. This can cost a second copy and one-frame control latency. If immediate interactive updates are not needed, rebuilding the image entirely in software may be simpler."
    ], sourceIds: ["ext-framebuffer"], check: check("m08-ownership", "FSC-24", "The consumer still owns buffer A. Buffer B is complete but has not been swapped in. The producer wants to start another complete update. Which response preserves both existing buffers without extra storage?", ["Write into A because B is complete", "Wait until ownership is released according to the swap protocol", "Overwrite B and still promise that every completed update is preserved"], 1, ["The consumer may still be reading A.", "Yes. Without extra storage or an allowed drop policy, the producer must wait.", "Overwriting can be a valid latest-only policy, but conflicts with preserving every completed update."]) },
    { heading: "Size the worst pause as well as the average rate", body: [
      "A stream averaging below link capacity can still overflow during a receiver pause. For a constant-rate source, a conservative burst budget is arrivals during the maximum supported pause plus occupancy already present. Then account for what happens when service resumes.",
      "If the source produces 48,000 sample records/s and the supported host pause is 20 ms, 960 new records can arrive during the pause. With 100 records already queued, at least 1,060 record slots are needed for that interval, ignoring any simultaneous draining. This is a stated workload bound, not protection against an indefinitely paused host.",
      "Challenge: compare three architectures for a rolling waveform: transmit every raw sample, compute fixed-size min/max summaries per display column, or retain a ring buffer and fetch snapshots. State which information each loses, how much traffic it saves, and which user action would reveal that loss."
    ], check: check("m08-burst", "FSC-22", "A source emits 10,000 records/s. The host may pause for 30 ms, starting with 20 records already queued. No records leave during the pause. What minimum capacity covers this stated interval?", ["300 records", "320 records", "10,020 records"], 1, ["That omits the 20 existing records.", "Correct. 10,000×0.030+20=320 record slots.", "The pause is 0.030 seconds, not one second."]) }
  ]
}, audioLesson = {
  id: "audio-as-stream",
  title: "Design a small software-controlled instrument",
  minutes: 30,
  goal: "Choose an oscillator, numeric format and host-control boundary for a small audio stream without confusing sample time with system clocks.",
  blocks: [
    { heading: "Build the path from a note to a sample", body: [
      "A small instrument needs note changes, a steady sample stream and predictable handling of gain. A useful architecture is host note sequencer → atomic parameter registers → phase accumulator → waveform table → envelope/gain → wide mixer → output FIFO. The host edits notes and records output; the circuit repeats a compact sample-time computation.",
      "Inputs are note increment, gain and gate commands. Outputs are signed samples and status counters. An envelope is gain that changes over a note, for example its attack and release. State consists of phase, envelope position and buffered samples. Start with a numeric sample model, not a codec connection.",
      "If a browser synth or an existing audio library already meets the required latency and channel count, software may win. FPGA logic is worth exploring for unusual simultaneous I/O or a tightly specified sample pipeline, after accounting for codec, clocking and control costs."
    ], check: check("m09-partition", "FSC-25", "A musician wants to revise note patterns frequently but keep the sample generator independent of host pauses. Which division fits that constraint?", ["Rebuild the FPGA configuration for every note change", "Keep the score/editor on the host and commit note parameters into the sample-time circuit", "Make each sample wait for a fresh browser command"], 1, ["Parameters can change without rebuilding the circuit structure.", "Yes. Flexible composition and continuing sample generation have distinct owners.", "That makes the sample stream depend directly on host scheduling and transport."]) },
    { heading: "Frequency becomes phase progress", body: [
      "A phase accumulator stores a position in a repeating waveform. In an N-bit model it advances modulo 2^N on each sample enable. A step of k moves k/2^N of a cycle per sample, giving an ideal phase-rotation rate k×sample_rate/2^N; the sampled waveform and exact repeating state sequence need separate interpretation.",
      "Original example: N=8, sample_rate=8,000 samples/s, step=8. The phase advances through 0,8,16,…,248 and returns to 0 after 32 samples: 250 cycles/s. A lookup table maps phase to amplitude. Keeping more phase bits than table-index bits gives finer frequency choices than table size alone suggests.",
      "The formula does not guarantee a clean spectrum: table approximation, waveform shape, quantization and aliasing matter. Frequencies near the sample-rate limit need a separate signal-processing design. The uncompiled fragment below uses 16 phase bits for finer precision than the eight-bit arithmetic example. Its enclosing module declares phase_step as 16 bits and clk, reset and sample_enable as one-bit inputs in the same clock domain."
    ], sourceIds: ["ext-sine"], code: `logic [15:0] phase;
always_ff @(posedge clk) begin
  if (reset) phase <= 16'd0;
  else if (sample_enable) phase <= phase + phase_step;
end
// waveform address can use phase[15:8]; its read latency is separate.`, language: "systemverilog", check: check("m09-phase", "FSC-25", "In an 8-bit phase model at 8,000 samples/s, step=4. What phase-cycle frequency follows?", ["125 Hz", "500 Hz", "2,000 Hz"], 0, ["Correct. 4×8,000/256=125 Hz.", "That corresponds to a larger phase increment.", "That treats the phase step as a period without accounting for its 256-state wrap."]) },
    { heading: "The binary point is a declared interpretation", body: [
      "Fixed point means an integer with an agreed scale. If a signed sample integer q represents q/32768, the 16-bit range is −1 through just below +1. The scale is not a physical bit inside the word; the host and circuit must agree on it.",
      "Two samples representing +0.75 sum to +1.5. Their integer sum is 49,152, which does not fit in signed 16 bits. Accumulate wider, then apply a stated gain, rounding and saturation policy. Saturation clamps an out-of-range result to a representable endpoint. Blind truncation wraps the bits and can turn a large positive value negative.",
      "A two-channel sum of arbitrary signed 16-bit inputs needs 17 signed bits for the full range. A gain product also changes scale: multiplying two integers each scaled by 2^15 gives a product scaled by 2^30. Choose how to return to the output format, and test the boundary values."
    ], sourceIds: ["ext-fixed"], check: check("m09-mix", "FSC-26", "Two full-range signed 16-bit channels are summed with no gain reduction. What minimum signed width preserves every possible sum?", ["16 bits", "17 bits", "32 bits"], 1, ["The sum can exceed the range of one channel.", "Correct. The full sum range is −65,536 through 65,534, which fits 17 signed bits.", "Thirty-two bits suffice but are not the minimum for this addition."]) },
    { heading: "Parameter updates belong to a sample boundary", body: [
      "A frequency word split across several host writes should not become half old and half new while generating a sample. Write a shadow configuration, then commit it atomically on a specified sample boundary. Cross clocks with the coherent transfer method from module 7 if required.",
      "Similarly, a sample enable is not automatically a good codec clock. If the desired rate is not an integer division of the fabric clock, an occasional enable can achieve an average rate while still having uneven intervals. A physical audio interface needs an appropriate clocking and serial-format design.",
      "Challenge: specify a four-voice instrument that accepts timestamped note commands. Bound late-command behavior, mixer range, queue overflow and when a parameter commit takes effect. Compare it with host-only synthesis and name a requirement that could justify the circuit."
    ], check: check("m09-commit", "FSC-27", "The host writes the low and high halves of a new phase step on different cycles. Which policy prevents a mixed intermediate value from becoming active?", ["Apply each half immediately to the live accumulator input", "Repeat the command until the sound seems correct", "Write a shadow word and activate the complete snapshot at a defined boundary"], 2, ["A sample between writes can observe a value from neither complete configuration.", "Listening is not a coherence mechanism.", "Correct. A commit event and complete snapshot make the update observable and testable."]) }
  ]
}, videoLesson = {
  id: "video-as-scheduled-data",
  title: "Treat a display as a scheduled stream",
  minutes: 30,
  goal: "Trace a small pixel stream, align its control signals and choose a host/device split for a simple game or visual tool.",
  blocks: [
    { heading: "The screen consumes data on its schedule", body: [
      "A simple visual game accepts host controls, advances game state, fetches image/color data and emits pixels with timing signals. A circuit can keep that stream moving independently of asset loading. The host can edit assets, manage menus and collect scores.",
      "The constraint is delivery at the required pixel schedule. More arithmetic parallelism is useless if memory cannot provide the next pixels. Conversely, a browser or GPU is a strong default when it already provides the required display and interaction behavior.",
      "A raster visits pixels in a scheduled line-by-line order. Blanking is the part of that schedule outside the active picture. Our raster is fictional: eight active pixels plus two blanking slots per line, four active lines plus one blanking line per frame. It teaches counter/control relationships; it is not a valid HDMI or VGA mode."
    ], sourceIds: ["ext-display"], check: check("m10-schedule", "FSC-28", "In this fictional raster, how many pixel-clock slots make one complete frame, including blanking?", ["32 slots", "40 slots", "50 slots"], 2, ["32 counts only the active 8×4 picture.", "40 omits one dimension of the blanking schedule.", "Correct. (8+2)×(4+1)=50 slots."]) },
    { heading: "Control and color must describe the same pixel", body: [
      "A pixel request may contain x/y counters, an active-video flag, a frame ID and a palette index. If palette memory returns the color one clock later, delaying only color leaves active-video and frame information one pixel ahead.",
      "In this worked one-cycle lookup model, the request for active pixel P is accepted at edge n; its color and delayed control appear after edge n+1. The matching active flag and identity travel through the same effective latency. Invalid/blanking slots still need deliberate treatment so stale color is not marked active.",
      "An input pattern alternating two contrasting colors, with a distinct color at each line boundary, reveals shifts much better than a solid screen. This is the same token-identity problem as a software data pipeline, with the additional requirement that the receiver cannot pause arbitrarily."
    ], sourceIds: ["ext-framebuffer"], check: check("m10-align", "FSC-29", "Palette RAM adds two cycles but active-video is undelayed. Which repair preserves the pixel contract?", ["Delay matching control/identity by the same effective two cycles", "Increase the frame ID width only", "Leave control unchanged because only color is stored in RAM"], 0, ["Correct. The output marker and color must refer to the same request.", "More ID bits do not correct a time shift.", "The receiver needs the control signals to match the delayed data."]) },
    { heading: "Render from one coherent game-state snapshot", body: [
      "If a moving object’s state changes halfway through scanout, one part of a frame can use the old state and another the new state. Choose a frame-boundary commit, or render a complete back buffer and swap ownership. These are state-consistency policies, not merely visual polish.",
      "A tiny active image of 8×4 pixels at one byte per pixel takes 32 data bytes. Two complete buffers take 64, before metadata or physical memory allocation. Increasing resolution and color depth multiplies both capacity and traffic; updating only dirty regions saves writes only if the scanout representation still meets every read deadline.",
      "Challenge: design a waveform viewer that displays rolling summaries rather than a game. Choose between device-generated pixels and host-rendered plots. State what data crosses the link, what is lost in a min/max summary, how updates become coherent, and which latency requirement drives your choice."
    ], check: check("m10-frame", "FSC-30", "A small application changes its visual state only between frames. What does a frame-boundary snapshot prevent?", ["All input latency", "All memory contention", "A single frame mixing two committed visual states"], 2, ["Waiting for a boundary can add latency rather than remove it.", "The snapshot policy does not manufacture memory bandwidth.", "Yes. It defines which complete state each frame uses; input latency and bandwidth remain separate constraints."]) }
  ]
}, packetLesson = {
  id: "packet-dataflow",
  title: "Build a streaming data pipeline with an explicit loss budget",
  minutes: 35,
  goal: "Choose a bounded parse/filter/aggregate architecture and explain how backpressure, state and host work affect correctness.",
  blocks: [
    { heading: "A software data pipeline can have a circuit counterpart", body: [
      "Consider an event instrument receiving framed records: validate length → decode fields → filter → update counters → select detailed captures → serialize summaries. The host configures filters, stores history and performs exploratory queries. Inputs are bounded records; outputs are counts plus selected records, with capture IDs and loss status.",
      "The FPGA fit is a stable stream with bounded parsing and an explicit service requirement. Keep changing schemas, irregular joins, complex text processing and exploratory analytics on the host unless a measured bottleneck justifies moving them. A fast arithmetic block cannot simplify an unbounded data contract.",
      "If the source is Ethernet, a PHY (physical-layer interface) is only part of the path; MAC (media access control) framing, checks and higher-layer handling remain. The examples below use synthetic records. The course does not implement a network stack or generate network traffic."
    ], sourceIds: ["nexys"], check: check("m11-bound", "FSC-31", "A proposed parser stores a whole message before filtering, but accepts an unbounded declared length. What must be fixed before making a bounded circuit?", ["Choose a faster multiply unit", "Define and enforce maximum length and malformed-message behavior", "Replace every counter with a wider one"], 1, ["Arithmetic speed does not bound storage demand.", "Correct. Storage and parser progress require a finite, enforced contract.", "Wider counters postpone overflow but do not make unbounded storage possible."]) },
    { heading: "Specify which events update which counters", body: [
      "Suppose five messages reach validation. Four are well formed; three match the filter; only two matching records fit in the capture queue. Then received=5, valid=4, matched=3, captured=2 and capture_dropped=1. Each counter names a different boundary.",
      "If matched increments only when a capture slot is free, overload quietly changes the apparent event frequency. Increment the semantic counter at the chosen match event, independently from whether detailed capture is retained. A summary then remains useful when the detailed trace is incomplete.",
      "Counters themselves need width, reset and snapshot rules. Reading the low half of a changing wide counter and then the high half can produce a mixed value. A snapshot command or a documented retry/read algorithm must preserve a coherent observation."
    ], table: { caption: "Authored boundary accounting", columns: ["Boundary", "Count", "Meaning"], rows: [["Received", 5, "Records presented for validation"], ["Valid", 4, "Length/format accepted"], ["Matched", 3, "Filter predicate true"], ["Captured", 2, "Detailed record retained"], ["Capture dropped", 1, "Match without capture capacity"]] }, check: check("m11-account", "FSC-33", "Nine records pass a filter; three detailed captures are dropped. Which count preserves how often the filter matched?", ["Matched=6", "Matched=9, capture_dropped=3", "Matched=12"], 1, ["That confuses retained capture count with match frequency.", "Yes. Retention loss is accounted separately from the semantic match.", "Drops are part of the nine matches, not extra matches."]) },
    { heading: "A join can make unrelated work wait", body: [
      "A pipeline stage that combines a sample with a matching configuration needs an identity rule. Joining “the next item from each input” works only if their order and multiplicity are guaranteed. A missing item on one branch can stall the other branch indefinitely.",
      "A bounded design might attach configuration epoch IDs, commit one stable configuration for a whole batch, and reject records from an unknown epoch. That is often simpler than buffering arbitrary unmatched pairs. If the application truly needs an irregular, large-window join, host software may be the right place.",
      "Backpressure preserves a replayable record only if every relevant branch can retain it. A fast branch must not discard its pending item while another branch waits. Reset should either flush all branches coherently or preserve enough epoch information to reject stale combinations."
    ], sourceIds: ["handshake"], check: check("m11-join", "FSC-31", "Two branches produce records with IDs. One branch can omit records after a filter. What is wrong with joining each next pair without inspecting IDs?", ["The resulting pair may combine different original records", "It always halves numeric precision", "It guarantees a stable one-to-one correspondence"], 0, ["Correct. Filtering can change branch multiplicity and destroy positional alignment.", "The error is identity, not necessarily numeric representation.", "Order alone cannot restore an omitted record on one branch."]) },
    { heading: "Transport reliability is a separate policy", body: [
      "A UDP datagram boundary does not provide guaranteed delivery, duplicate suppression or ordering. If selected captures travel that way, use application IDs and a stated recovery or loss policy. A checksum can detect some corruption; it is not an acknowledgement and does not prove that all records arrived.",
      "Even a reliable byte stream still needs application framing and bounds. Decide whether the application needs every record, latest state, aggregate counts or a bounded sample. Those goals can require very different retry and buffering behavior.",
      "Challenge: design a pipeline for game telemetry or ML feature records. Choose which fields are parsed in the circuit, which aggregation remains correct under capture loss, and which queries stay in software. Include a maximum message size, snapshot semantics and one overload trace that would falsify your design."
    ], sourceIds: ["ext-udp", "ext-udp-use"], check: check("m11-delivery", "FSC-32", "A host receives capture IDs 40 and 42 over UDP, each with a valid checksum. What does that establish about capture 41?", ["It was certainly never created", "It was certainly corrupted", "Its absence requires application-level investigation; checksums on other datagrams do not prove its fate"], 2, ["It may have been created and lost elsewhere.", "A missing datagram need not have been corrupted; it may be dropped or delayed.", "Correct. Production, buffering, transport and reordering are distinct possibilities."]) }
  ]
}, rlLesson = {
  id: "peripheral-and-rl",
  title: "Choose where an RL system spends its time",
  minutes: 35,
  goal: "Partition a toy reinforcement-learning system into environment, policy and training, and define the peripheral contract for any part moved into logic.",
  blocks: [
    { heading: "Three computations can have three owners", body: [
      "Reinforcement learning has an environment step, a policy that chooses an action, and a learning update that changes policy/value parameters. Accelerating one is not the same as accelerating all three. A compact policy scorer or many regular simulated environments may fit a circuit; training, experiment scheduling and logging can stay on the host.",
      "Use a queue-control toy environment. State includes occupancy, a reproducible arrival-source state and an episode counter. An action chooses a service budget. Each step drains first, admits arrivals up to capacity, counts drops and returns the new observation and reward. This is a simulated scheduling problem, with no physical process attached.",
      "A soft CPU is a processor implemented inside FPGA logic. It can run a local driver and coordinate custom peripherals, at a cost in resources and memory. If the desktop host already has adequate control latency, adding a soft CPU may solve no actual bottleneck. Fast path: identify which measured stage dominates before choosing what to accelerate."
    ], sourceIds: ["ext-gym", "mit"], check: check("m12-partition", "FSC-34", "A policy takes 1 microsecond, environment simulation takes 100, and training takes 10 per transition. Which first measurement most directly tests an environment accelerator idea?", ["Only the policy multiply count", "End-to-end environment-step cost including communication and returned observations", "The number of soft-CPU instructions in an unrelated program"], 1, ["The policy is not the stated dominant stage.", "Yes. Moving a step helps only if its complete replacement path improves the relevant workload.", "An unrelated instruction count does not price the proposed boundary."]) },
    { heading: "Make the reward and ordering explicit", body: [
      "Let capacity=4 and starting occupancy=3. Two new records arrive this step. Slow action drains one, costs zero, then admits the arrivals: ending occupancy 4 and no drops. Fast action drains three, costs one reward unit, then admits two: ending occupancy 2 and no drops.",
      "Define reward = 2×delivered − 5×dropped − ending_occupancy − action_cost. Slow earns 2−4=−2; fast earns 6−2−1=3. These are authored incentives, not a claim of a good real-world reward. A learner should challenge whether occupancy is the right penalty and whether the action cost captures the intended tradeoff.",
      "A reference environment and an RTL version must agree on drain/arrival order, numeric ranges, reset and episode end. Gymnasium distinguishes environment termination from external truncation, such as a time limit. Collapsing them can change learning targets."
    ], sourceIds: ["ext-gym"], check: check("m12-reward", "FSC-35", "Using this reward formula, a step delivers 2, drops 1, ends with occupancy 3 and has action_cost=0. What reward is returned?", ["−4", "−2", "4"], 0, ["Correct. 2×2−5×1−3=−4.", "That would omit or miscount one of the stated penalty terms.", "Four counts only the delivery reward."]) },
    { heading: "A peripheral needs a transaction contract", body: [
      "An authored register map might expose ACTION, START, STATUS, OBSERVATION and RUN_ID. The host writes an action, submits one start transaction, waits for completion for the same run ID, then reads an atomic observation. A busy peripheral rejects a new start or queues it according to an explicit policy.",
      "A START write is an event accepted by a bus transaction, not a level that launches a fresh step every cycle it remains high. The register map also specifies byte enables, invalid actions, completion acknowledgement and reset. For a real CPU, use that platform’s memory-mapped I/O (MMIO) accessors and ordering rules rather than assuming ordinary cached array access is equivalent.",
      "A published bus such as WISHBONE gives one concrete request/completion protocol. The small map here is only a teaching specification; it is not declared compliant with a bus or instantiated on the board."
    ], sourceIds: ["ext-wishbone"], check: check("m12-command", "FSC-35", "A driver polls STATUS ten times while one environment step is busy. Which interface behavior avoids accidentally launching ten steps?", ["Treat every STATUS read as START", "Start a step whenever ACTION remains nonzero", "Launch only on an accepted START transaction; make STATUS reads observational"], 2, ["A read side effect would need a different, explicitly stated contract.", "A stable parameter is not ten new command events.", "Correct. Separate parameter storage, command acceptance and status observation."]) },
    { heading: "Training remains a distinct computation", body: [
      "Tabular Q-learning stores an estimate Q for each state/action pair: the discounted total reward expected after choosing that action in that state. After observing a transition, it moves Q toward a new target. The immediate reward comes from the environment; max_next_Q is the largest current Q estimate among the actions in the observed next state.",
      "Alpha is the learning rate: the fraction of the gap to the target applied in this update. Gamma discounts the next-state estimate. Nonterminal means the underlying task has not terminated, so the target includes the next-state estimate. An external truncation can stop a rollout without making that state terminal. At a true terminal state, there is no future return and the target is just the immediate reward.",
      "For a nonterminal tabular transition, a toy Q-learning update is Q_new = Q + alpha×(reward + gamma×max_next_Q − Q). With Q=2, reward=1, max_next_Q=4, gamma=0.5 and alpha=0.25, the target is 3 and the new value is 2.25. This scalar example teaches the update dependency, not a complete learning algorithm.",
      "A small frozen policy could reuse the dot-product scorer from module 15. Host training can periodically produce a new parameter snapshot. Give each snapshot a policy version so returned transitions identify which policy generated their actions. Using old-policy data is a learning-algorithm choice, not something a hardware queue can decide silently.",
      "More environment steps/s is not evidence of a better learned policy. Check transition equivalence, numeric error and task evaluation separately. If a host vectorized simulator already removes the bottleneck, its flexibility may outweigh a circuit implementation."
    ], sourceIds: ["ext-qlearning", "ext-time-limits"], check: check("m12-q-update", "FSC-36", "For Q=2, reward=1, gamma=0.5, max_next_Q=4 and alpha=0.25, which value follows the stated update?", ["3", "2.25", "2.75"], 1, ["Three is the target before applying the learning rate.", "Correct. Target=3 and the update adds 0.25×(3−2).", "That uses a larger update fraction than the stated alpha."]) },
    { heading: "Batching changes both costs and semantics", body: [
      "Hypothetical costs: host environment step 20 microseconds; circuit step 0.2; complete round-trip overhead 40. One offloaded step costs 40.2 and loses. For 64 independent steps with one 40-microsecond batch overhead, ideal total is 64×0.2+40=52.8, or 0.825 per step before further overhead.",
      "Those 64 steps must be valid to batch. Sixty-four independent environment states can use already chosen actions; sixty-four sequential actions from one environment may depend on observations not yet returned. Batching can also change policy freshness and episode handling.",
      "Challenge: choose host-only, policy-only, environment-only or mixed acceleration for a simulated controller. Provide a numerical complete-path budget, state/action/observation formats, versioning and reset rules, and a counterexample where your chosen partition loses."
    ], check: check("m12-batch", "FSC-36", "A policy must choose each next action from the immediately preceding observation of one environment. What blocks blindly batching 64 future actions?", ["The causal dependency on observations not yet produced", "The fact that 64 is a power of two", "A universal ban on batching RL data"], 0, ["Correct. Independent environments or a different algorithm may batch; this sequential dependency cannot be ignored.", "The integer batch size is not the semantic issue.", "Many RL systems batch valid independent work; the stated dependency is the concern."]) }
  ]
}, verificationLesson = {
  id: "verification-that-can-fail",
  title: "Build verification that can disagree with the design",
  minutes: 35,
  goal: "Construct independent expected behavior and diagnostic stream tests, then distinguish finite checks from stronger bounded claims.",
  blocks: [
    { heading: "The scoreboard compares accepted transactions", body: [
      "A streaming transform receives tagged values and emits transformed tagged values. The reference model computes the required result from accepted inputs, not from every cycle where valid happens to be high. The output monitor compares only when output valid and ready are both true.",
      "If the implementation and oracle copy the same state machine and indexing shortcuts, they can share one bug. Prefer a simpler representation: a Python list of expected complete items, a direct mathematical function and explicit reset/flush rules. Preserve failing stimulus and expected versus actual values.",
      "The architecture is host stimulus/reference → HDL inputs → circuit under test → output monitor → scoreboard and trace. A separate optional implementation report checks timing. Keep the whole experiment in software when the goal is only to compare abstract algorithms; HDL adds value when its state and interface semantics are the subject."
    ], sourceIds: ["cocotb", "verilator"], check: check("m13-accept", "FSC-37", "in_valid stays high for four edges while in_ready is 0,0,1,0. How many items should a discrete-item input scoreboard enqueue?", ["4", "0", "1"], 2, ["The source can be offering the same pending item across several stalled edges.", "The third edge does complete an acceptance.", "Correct. Enqueue only at the one accepted transfer."]) },
    { heading: "Use values that identify the failed mechanism", body: [
      "A constant stream can hide duplication, reordering and tag misalignment. Use distinct tags and values, alternate signs, exercise minimum/maximum values and insert bubbles. Apply receiver stalls at empty, almost-full and full states, including same-edge departure and arrival.",
      "Start with short directed traces whose expected result you can compute independently. Add seeded random traces to cover combinations, but retain the seed, complete input sequence, reset schedule and build identity. A seed without the generator version may not reproduce the same stimulus.",
      "Fault injection checks the checker itself: deliberately drop one output, repeat one ID, corrupt one value and reset with work pending. Each should fail for the intended reason. A test that passes an intentionally broken design has found a verification defect."
    ], check: check("m13-checker", "FSC-38", "A checker compares only the sum of output values. Why might it miss reordering?", ["Addition can give the same total after a permutation", "Reordering always changes every numeric result", "A sum checker is equivalent to a tagged sequence comparison"], 0, ["Yes. Sequence identity and order need an order-sensitive comparison.", "The values can be unchanged while their order is wrong.", "A single aggregate discards information that the sequence comparator retains."]) },
    { heading: "Distinguish edge transfers from resulting state", body: [
      "Separate the transfer sampled at an active edge from the registered state produced by that edge. A ready/valid transfer uses the valid, ready and data values presented for the active edge. A RisingEdge followed by ReadOnly can observe settled resulting state, but those port values may already describe the next item.",
      "For example, just before an edge an output holds X with valid=1 and ready=1. If that edge also accepts replacement Y, the consumed output is X even though settled output state now holds Y with valid=1. If there is no replacement, X still transfers but settled valid becomes 0. A scoreboard that looks only at the settled ports can record Y incorrectly or miss the final X.",
      "A transaction monitor must retain the handshake values for the edge under a declared stimulus and sampling protocol. One approach samples a stable preceding phase when the interface guarantees stability through the active edge; another uses a simulator-specific monitor whose scheduling has been verified. Drive stimulus in a separate defined phase. Validate the monitor with replacement and final-drain cases on the actual simulator; do not assume identical RisingEdge scheduling across simulator backends.",
      "A useful discrete-item assertion says that a pending output remains valid with stable data while stalled. The uncompiled SystemVerilog property below disables itself during reset; that matches a design whose reset flushes pending items. If preservation across reset is required, this property is insufficient.",
      "An assertion is an executable requirement with assumptions. A passing assertion under stimuli that never stall does not establish stall behavior. Record what exercised it, or whether a formal engine proved it under explicit assumptions."
    ], sourceIds: ["ext-cocotb-time", "handshake"], code: `// Original illustrative property inside a module; not executed here.
assert property (@(posedge clk) disable iff (reset)
  out_valid && !out_ready |=> out_valid && $stable(out_data));`, language: "systemverilog", check: check("m13-reset", "FSC-39", "A property is disabled during reset, and reset discards pending items. Which claim remains unsupported by that property alone?", ["Stable pending output during an exercised non-reset stall", "Preservation of every input across reset", "A failure can identify an unstable stalled output"], 1, ["That is the intended non-reset property when its premise is exercised.", "Correct. The property explicitly excludes the reset interval and does not require retention across it.", "A violating trace can indeed expose that failure outside reset."]) },
    { heading: "Coverage describes the questions you asked", body: [
      "Code coverage reports exercised implementation structures. Functional coverage records selected scenarios, such as full+arrival+departure or reset-with-pending. Neither means every input history was checked. A corner-case matrix should come from the contract, not just from uncovered source lines.",
      "A bounded formal check explores allowed behavior up to a stated depth; an inductive proof can establish a property beyond that bound if its proof and assumptions are sound. An assumption such as “ready is always high” can make a stall property pass vacuously. Review the environment model as closely as the assertion.",
      "Challenge: after the tiny-inference lesson, return to specify an independent oracle and five adversarial tests for its dot scorer. Include signed extremes, a tie, metadata, receiver stalls and reset. State which failures each detects, which numeric format it assumes, and what a passing result still would not prove. You can instead use the already-taught event recorder now, adapting the numeric cases to timestamp wrap and sequence accounting."
    ], sourceIds: ["verilator"], check: check("m13-assumptions", "FSC-39", "A proof assumes out_ready=1 on every edge. What does it establish about a requirement to preserve data during arbitrary receiver stalls?", ["Complete stall correctness because the proof passed", "A physical timing result for the output path", "No arbitrary-stall guarantee; the assumption excluded those cases"], 2, ["A proof is conditional on its environment assumptions.", "Formal functional assumptions are not a physical timing analysis.", "Correct. The excluded histories are exactly the ones needed for that requirement."]) }
  ]
}, agentLesson = {
  id: "agents-and-bounded-experiments",
  title: "Let an agent propose; make tools establish the result",
  minutes: 30,
  goal: "Design a bounded agent-assisted circuit experiment whose success is decided by independent behavior and resource evidence.",
  blocks: [
    { heading: "The agent usually lives on the host", body: [
      "An AI agent can turn a specification into candidate RTL, run tools, inspect failures and propose a repair. That does not mean the language model itself is executing in FPGA logic. A second use is an agent calling a device’s bounded experiment API to collect and compare observations.",
      "A practical partition is host model/proposer → structured candidate or parameter request → deterministic validator → simulator/build/experiment tool → machine-readable results → independent evaluator. The circuit, when present, performs the bounded data path; software owns reasoning, history and presentation.",
      "ACE-RTL is an example of host-side RTL generation, verification and iterative repair research. Here it is a reference, not an installed workflow or claimed success rate. For a three-line data transformation, an ordinary software function is a strong baseline; automation should earn its extra complexity."
    ], sourceIds: ["ext-ace"], check: check("m14-location", "FSC-41", "A host LLM writes RTL and invokes a simulator, then proposes a repair. Which workload is actually described?", ["Agent-assisted hardware design on the host", "A language model synthesized into the FPGA", "Physical verification of the programmed board"], 0, ["Correct. Tool-driven code generation is distinct from implementing the LLM in hardware.", "Generating RTL does not place the model’s own inference graph into that RTL.", "A simulator run is not a board measurement."]) },
    { heading: "Freeze meaning before searching implementations", body: [
      "Original toy specification: for each accepted integer x, subtract 10, clamp the result into [−2,2], then emit 1 if the clamped result is positive, otherwise 0. For inputs 7,9,13, the clamped values are −2,−1,2 and flags are 0,0,1.",
      "A candidate may fuse operations or remove an intermediate register, but it must preserve the specified input domain, output sequence and interface behavior. It may optimize away the clamp for the final flag under this exact specification because positivity is equivalent to x>10; that equivalence does not preserve a separately requested clamped output.",
      "Separate semantic constraints from architecture choices. The proposer may choose pipeline cuts or resource sharing, while the oracle, accepted domain and required outputs remain fixed. A shorter design that changes the task is not an improvement."
    ], code: `def reference_flag(x):
    limited = max(-2, min(2, x - 10))
    return int(limited > 0)`, language: "python", check: check("m14-equivalence", "FSC-40", "The interface now requires both the clamped value and its positive flag. Is replacing the whole path with only x>10 sufficient?", ["Yes, because the flag is equivalent", "No, because the required clamped-value output is missing", "Yes, if the agent explains the simplification confidently"], 1, ["The flag can be equivalent while another required output is absent.", "Correct. Equivalence is judged against all declared outputs.", "An explanation does not change the interface requirement."]) },
    { heading: "A tool result needs an identity", body: [
      "Record candidate hash, specification version, test cases or seed, tool version, constraints, expected output, actual output and result type. Distinguish “proposal produced,” “syntax accepted,” “simulation passed,” “timing requirement met in analysis,” and “physical observation recorded.”",
      "If an agent changes a threshold to make a failing test pass, it has edited the objective. If it removes the failing test, it has edited the evidence. Corrections to a wrong specification or test can be legitimate, but they need a new reviewed version; they must not be silently counted as success on the old task.",
      "A bounded experiment request might allow only a listed input vector, capture duration, pipeline choice and seed. Validate ranges and retain the exact executed request. The same schema can operate a simulated device first; no physical control or external connection is needed for the lesson."
    ], check: check("m14-evidence", "FSC-42", "A candidate fails a frozen required case. The agent deletes that case and reports all remaining tests pass. How should the result be recorded?", ["Success on the original task", "Physical validation of the missing case", "A changed test set; the original failing requirement remains unresolved"], 2, ["The original acceptance criterion was not met.", "No physical measurement or missing-case result exists.", "Correct. Preserve the failure and distinguish any later revised task."]) },
    { heading: "Choose a benefit that the experiment can falsify", body: [
      "For a pipeline search, compare candidates under the same function, input bounds, clock requirement and workload. A design with fewer multipliers may save resources but reduce throughput. A design with more stages may meet period while worsening first-item latency. Report the tradeoff, not one winner without context.",
      "A software baseline may remain best when inputs are small, irregular or dominated by host transfers. Agent automation can still help explore a design space or explain a failure, but that is a different benefit from device acceleration.",
      "Challenge: give an agent a bounded search over pipeline partitions for the toy transform. Write its allowed changes, independent oracle, stopping budget and report fields. Include a deliberately misleading candidate that looks fast but drops data under backpressure, and specify how your evaluator catches it."
    ], check: check("m14-baseline", "FSC-40", "Candidate A has lower compute latency but higher complete request latency than host-only software. Which report is defensible?", ["Report the stage improvement and the end-to-end loss as separate results", "Report only the lower compute latency as an overall speedup", "Remove transfer time because the circuit designer does not control it"], 0, ["Correct. The measured boundary determines what improved.", "That would overstate the system outcome.", "An uncontrollable cost still affects the user’s complete path."]) }
  ]
}, inferenceLesson = {
  id: "tiny-inference-dataflow",
  title: "One tiny score engine, several possible systems",
  minutes: 40,
  goal: "Trace an integer classifier or action scorer, choose a resource schedule, and budget data movement and numeric error before claiming acceleration.",
  blocks: [
    { heading: "Begin with the complete question", body: [
      "A small feature vector must produce one of two decisions. The host extracts or supplies features, manages model versions and logs results. A candidate circuit holds weights, computes two dot products, compares scores and returns the scores, selected index and input ID. A dot product multiplies corresponding vector elements and adds the products.",
      "This same arithmetic can be a linear classifier, a frozen RL policy’s action scorer, or one small tile inside a larger neural layer. The surrounding state, training, nonlinear operations and transfer workload differ. Identical multiply/add structure does not make those whole systems equivalent.",
      "The example weights are authored integers, not a trained model. There is no measured accuracy or board implementation. Fast path: predict the two scores, then include loading and returning the data before comparing schedules. For occasional tiny vectors already on the host, a software dot product may finish before device communication is worthwhile."
    ], check: check("m15-system", "FSC-43", "The same dot-product block scores two RL actions and two classifier labels. Which conclusion is justified?", ["The complete training and environment algorithms are identical", "The block can be reused if its numeric/interface contracts fit, while surrounding semantics remain different", "The block is already a complete LLM"], 1, ["Shared arithmetic does not equate the rest of the systems.", "Correct. Reuse requires a matching contract; application meaning and state still matter.", "An LLM includes many other operations, state and data movement."]) },
    { heading: "Trace products before scheduling hardware", body: [
      "Use x=[2,−1,3,0] and weight rows [1,2,−1,1] and [−1,1,2,0]. Row 0 products are 2,−2,−3,0, summing to −3. Row 1 products are −2,−1,6,0, summing to 3. The larger score selects index 1. Ties in the activity select index 0.",
      "Inputs and weights are signed four-bit integers, from −8 through 7. Each product fits signed eight bits. Four products can sum as high as 256 or as low as −224; signed nine bits stop at +255, so this activity uses ten-bit accumulators. The wide result is part of the contract, not optional polish.",
      "Edit a feature in the score activity, commit a prediction, and inspect product and sum changes. Use both positive and negative values; interpreting a four-bit negative value as unsigned changes the computation before scheduling even begins."
    ], figure: { type: "dot", caption: "Editable integer score engine. Scheduling steps and transfer budgets are authored models, not physical clocks or benchmark results." }, table: { caption: "Original integer score trace", columns: ["Output", "Four products", "Sum"], rows: [[0, "2, −2, −3, 0", -3], [1, "−2, −1, 6, 0", 3]] }, check: check("m15-new-vector", "FSC-44", "Keep the same weight rows but use x=[1,2,−1,1]. Which scores result?", ["[7,−1]", "[−3,3]", "[1,7]"], 0, ["Correct. Row0=1+4+1+1=7; row1=−1+2−2+0=−1.", "Those are the previous vector’s scores; the new input must be recomputed.", "This does not preserve the signs and products of the stated rows."]) },
    { heading: "Resource sharing buys area with a schedule", body: [
      "A multiply-accumulate unit, or MAC, performs a product and adds it into an accumulator. One reused MAC can compute eight products over eight conceptual compute steps. Two MACs, one per output, do the four positions in four steps. Eight multipliers with a reduction tree use three abstract stages: products, pair sums and final sums.",
      "These are authored scheduling steps, not equal-duration device cycles. More parallel resources may require a different clock period, more wiring, extra registers and more simultaneous operand service. A vector or SIMD-style datapath applies the same operation across several lanes; it is one architectural choice, not a requirement for using an FPGA.",
      "FINN explores quantized, network-specific dataflow architectures, while hls4ml maps supported models through high-level synthesis. Such frameworks expose resource/precision choices; they do not remove the need to check correctness, capacity and complete-path costs for the actual workload."
    ], sourceIds: ["ext-finn", "ext-hls4ml"], table: { caption: "Toy resource schedules; no shared physical step duration assumed", columns: ["Structure", "Compute steps", "Arithmetic resources"], rows: [["One reused MAC", 8, "1 multiplier + 1 adder"], ["One MAC per score", 4, "2 multipliers + 2 adders"], ["Parallel products + tree", 3, "8 multipliers + 6 tree adders"]] }, check: check("m15-resources", "FSC-45", "A design doubles arithmetic lanes but its single memory port still provides only one new operand pair per cycle, with no reuse. What limits the expected gain?", ["The extra lanes guarantee twice the delivered rate", "Operand service can leave added lanes idle", "Signed arithmetic forbids parallel lanes"], 1, ["The lanes still need operands at a sufficient rate.", "Correct. Arithmetic capacity is not the same as supplied work.", "Signed representation affects widths and operations, not a universal ban on parallel structure."]) },
    { heading: "The smallest transfer can dominate the smallest model", body: [
      "The activity deliberately counts numeric payload only, with each value in a padded 16-bit word. Fresh weights require 4 input words plus 8 weight words, and returning two scores takes two words. Selected-index, input-ID and model-version metadata, framing and handshake overhead are excluded here; a real interface must budget them separately. At one word per transfer step, that is 14 movement steps, before compute. The one-MAC schedule totals 22 modeled steps; the parallel-tree schedule totals 17.",
      "With weights resident, only four input words and two result words move: six movement steps. Packing four-bit values could reduce raw payload bytes, but a protocol must still define layout, signs, lengths and alignment. Resident weights also need a version and atomic replacement policy.",
      "This explains why batching and local reuse can matter more than adding multipliers. It does not convert abstract step counts into an end-to-end speedup. Measure each phase at its actual boundary in any later implementation."
    ], check: check("m15-movement", "FSC-45", "Under fresh weights, one word/transfer step and the three-stage parallel compute schedule, how many total modeled steps are load+compute+return?", ["3", "14", "17"], 2, ["That counts compute only.", "That counts the 12 loaded and 2 returned words but omits compute.", "Correct. 12+3+2=17 abstract steps, without a physical-time claim."]) },
    { heading: "Quantization changes the numeric contract", body: [
      "Let real input values be integer features times scale 0.25, and real weights be integer weights times scale 0.5, with zero offsets and zero bias. The real dot-product scale is their product, 0.125. Our integer scores [−3,3] then represent [−0.375,0.375]. A shared positive scale preserves this two-score ordering.",
      "A later layer may need a different output scale, a bias and a nonlinearity. Requantization must state rounding and clipping, not merely discard convenient bits. Different per-output scales also mean comparing raw integers can select the wrong winner unless scale is accounted for.",
      "Integer equivalence tests can establish that RTL matches its quantized specification. They do not establish the quantized model’s task accuracy. Compare against a floating reference and an appropriate evaluation dataset separately. The precision that makes one toy case correct may fail on rare input extremes."
    ], sourceIds: ["ext-fixed", "ext-hls4ml"], check: check("m15-scale", "FSC-44", "Inputs use scale0.25 and weights scale0.5, with zero offsets and bias. An integer accumulator is 6. What real value does it represent?", ["0.75", "3", "6"], 0, ["Correct. 6×0.25×0.5=0.75.", "That applies only one of the two scales.", "The integer is not the real value until the declared scale is applied."]) },
    { heading: "A systolic array makes reuse local", body: [
      "A systolic array is a regular network of processing elements that passes operands between neighbors on a schedule. In this output-stationary example of C=A×B, each element keeps one output’s running sum locally; row and column streams are staggered so matching operands meet. This reduces repeated global movement, at the cost of fill/drain time and shape-dependent utilization.",
      "Original 2×2 example: A=[[1,2],[3,4]], B=[[5,6],[7,8]], giving C=[[19,22],[43,50]]. In the conceptual skewed schedule, C00 finishes at step 2, C01 and C10 at step 3, and C11 at step 4. A 2×2 array therefore does not finish every tile in one step just because it has four processing elements.",
      "Gemmini and the paper about Google’s Tensor Processing Unit (TPU) illustrate the surrounding importance of scratchpads, data movement and matrix structure. They are architecture references, not a performance estimate for Nexys Video.",
      "Challenge: choose one shared MAC, several lanes or a small array for a tiny classifier or frozen policy. Budget operand supply, accumulation width, movement, model version and output ordering; include a case where host software wins."
    ], sourceIds: ["ext-gemmini", "ext-tpu"], table: { caption: "Authored 2×2 systolic schedule; values are partial/final sums", columns: ["Step", "C00 PE", "C01 PE", "C10 PE", "C11 PE"], rows: [[1, "5", "—", "—", "—"], [2, "19 final", "6", "15", "—"], [3, "Complete", "22 final", "43 final", "18"], [4, "Complete", "Complete", "Complete", "50 final"]] }, check: check("m15-fill", "FSC-45", "A small array processes many matrices whose dimensions use only one of four available lanes. Which issue should its architecture comparison include?", ["Idle-lane utilization and data-movement overhead", "Only the total multiplier count", "A guarantee of fourfold throughput for every shape"], 0, ["Correct. Small or awkward shapes can fail to occupy the available resources.", "Peak resource count alone does not describe useful delivered work.", "The stated workload leaves lanes unused; a universal fourfold claim is unsupported."]) }
  ]
}, llmLesson = {
  id: "llm-inference-anatomy",
  title: "Budget an LLM path before building an accelerator",
  minutes: 35,
  goal: "Explain which LLM operations resemble the tiny score engine and reject infeasible capacity or bandwidth claims using explicit toy budgets.",
  blocks: [
    { heading: "A linear layer is a part, not the model", body: [
      "A token ID identifies a piece in the model’s vocabulary. An embedding maps that ID to a learned feature vector. Attention compares a query vector with key vectors and uses the matching weights to combine value vectors. An attention head uses one set of these projections. head_dimension counts scalar features per head; KV_heads counts the stored key/value heads, which can be shared by more query heads.",
      "A decoder-style language-model path begins with token IDs and embeddings, then repeated attention and feed-forward layers, followed by output scores and token selection. Linear projections contain many dot products, so the tiny engine suggests one building block. Attention also needs state, normalization, nonlinear operations and a controlled dataflow.",
      "A sensible exploratory partition keeps tokenization, request scheduling, sampling and logging on the host. A circuit experiment may implement one small projection, a quantized layer or a bounded streaming preprocessing function. Its outputs return to the host for comparison with a reference.",
      "Existing CPU/GPU inference is the baseline for a whole model. A custom FPGA block becomes interesting only when the workload and boundary budget justify it. This lesson is an architecture and feasibility introduction; it does not implement an LLM or claim that a large model fits the board."
    ], sourceIds: ["ext-attention", "ext-flight"], check: check("m16-scope", "FSC-46", "A dot-product tile matches one linear projection in a reference model. What additional conclusion follows automatically?", ["The entire language model is correct", "Its token latency on the board is known", "No whole-model claim follows without the remaining operations, state and integration evidence"], 2, ["A local match does not cover attention state, other layers or token generation.", "There is no measured complete board path in that local result.", "Correct. It is useful component evidence with a clear boundary."]) },
    { heading: "Separate prompt work from token-by-token work", body: [
      "Prefill processes the prompt and creates attention state. Decode produces additional tokens while reusing prior state. Prefill can expose larger matrix work and reuse; small-batch decode can be strongly constrained by moving weights and reading prior attention state. The bottleneck depends on model shape, batching, precision and hardware.",
      "The key/value cache, or KV cache, stores prior attention keys and values so decode avoids recomputing them. It is different from the weight store and grows with retained context and batch size. Grouped or shared KV heads change its size; use the number of KV heads, not blindly the query-head count.",
      "Batching can reuse weights across requests, but also increases active cache storage and can add waiting latency. A higher tokens/s aggregate does not necessarily mean a lower first-token or per-request latency."
    ], sourceIds: ["ext-kv"], check: check("m16-state", "FSC-47", "You double retained context while leaving weights and cache precision unchanged. Which storage category typically grows with that context in the stated decoder model?", ["The KV cache", "The fixed number of weight parameters", "The token vocabulary definition"], 0, ["Yes. More retained token positions require more cached attention state in this model.", "The same trained weights can serve different context lengths.", "The vocabulary is not doubled merely by retaining more tokens."]) },
    { heading: "Compute raw weight capacity first", body: [
      "Raw packed weight bytes equal parameter_count×bits_per_parameter/8. A hypothetical 7-billion-parameter model at four bits needs 3.5 billion bytes, or 3.5 GB decimal, before scales, metadata, activations or cache.",
      "Nexys Video’s documented external DDR3 capacity is 512 MiB, or 536,870,912 bytes. The raw weight payload above alone is over six times that capacity. Its roughly 13 Mbit on-chip block RAM is a different, much smaller storage pool; adding arithmetic units does not add weight-storage capacity.",
      "A 100,000-parameter four-bit toy has 50,000 raw weight bytes, but fitting those bytes does not prove an implementation. Buffers, ports, controllers, precision, timing and host traffic still need a design. “It fits in memory” and “it meets the request rate” are separate claims."
    ], sourceIds: ["nexys"], check: check("m16-weights", "FSC-46", "A toy model has 2,000,000 parameters at four bits each. What is its raw packed weight payload before overhead?", ["8,000,000 bytes", "1,000,000 bytes", "2,000,000 bytes"], 1, ["That treats four bits as four bytes.", "Correct. 2,000,000×4/8=1,000,000 bytes.", "That would be one byte per parameter, not four bits."]) },
    { heading: "Cache dimensions are an interface budget", body: [
      "For an explicitly simplified single-request cache, bytes = 2×layers×tokens×KV_heads×head_dimension×bytes_per_element. The factor two accounts for keys and values. This counts payload only, assuming every layer retains the same number of tokens with the same dimensions.",
      "A tiny example with two layers, one KV head, head dimension 8, sixteen tokens and two-byte elements uses 2×2×16×1×8×2=1,024 bytes. Thirty-two tokens require 2,048 bytes. A hypothetical 32-layer, 8-KV-head, dimension 128, context 4096, two-byte case uses 512 MiB for cache payload alone.",
      "Weight quantization does not automatically apply the same bit width to cache entries. A cache-precision change is its own numerical design and evaluation decision. Include allocation, alignment, batching and any sliding-window policy in a real budget."
    ], sourceIds: ["ext-attention", "ext-kv"], check: check("m16-cache", "FSC-47", "In the tiny two-layer cache, context grows from16 to32 tokens and batch grows from1 to2, with all other dimensions fixed. How much payload is needed?", ["2,048 bytes", "1,024 bytes", "4,096 bytes"], 2, ["That accounts for either the context doubling or batch doubling, but not both.", "Both dimensions changed, so the original size does not remain.", "Correct. The original1,024 bytes is multiplied by two for context and two for batch."]) },
    { heading: "A bandwidth bound can disprove a compute claim", body: [
      "Assume, only for a hypothetical bound, a batch-one decoder rereads all 3.5 GB of weights for each generated token over a 10 GB/s memory path. Even with free computation and no cache traffic, the ceiling is 10/3.5≈2.86 tokens/s. More arithmetic cannot beat that stated traffic limit.",
      "The 10 GB/s figure is an authored hypothetical input, not a Nexys Video measurement or advertised interface rate. Reuse, compression, a different cache/residency policy or batching can change traffic; each change must appear in the model rather than being silently assumed.",
      "FlightLLM studies a mapping flow on an Alveo U280, a different FPGA platform. Its architecture choices can guide questions about precision, scheduling and movement; its results do not establish a Nexys Video implementation or speed."
    ], sourceIds: ["ext-flight"], check: check("m16-bandwidth", "FSC-48", "A hypothetical path moves 2 GB of weights/token through a sustained 8 GB/s connection, with no reuse. Ignoring all other costs, what upper bound follows?", ["4 tokens/s", "16 tokens/s", "0.25 tokens/s"], 0, ["Correct. 8 GB/s divided by2 GB/token gives4 tokens/s.", "Multiplying rate and payload does not yield tokens/s.", "0.25 seconds/token is the reciprocal time, not the requested token rate."]) },
    { heading: "Choose a bounded experiment with a useful answer", body: [
      "A useful first experiment might compare a tiny quantized projection with its integer reference, then measure transfers separately. Another might compare a streaming feature extractor before a host model. Either can teach architecture without pretending to be a whole LLM deployment.",
      "When rejecting an FPGA path, name the limiting resource or cost: raw capacity, memory service, unsupported operations, request latency, accuracy loss or implementation effort. When selecting it, state the workload and evidence that would falsify your reason.",
      "Challenge: propose a small language-model-related or RL-policy component that could use the dot engine. Give shapes, numeric formats, weight/cache/activation bytes, host/circuit ownership and a complete latency budget. Compare a host-only baseline and explicitly list which whole-model claims your experiment cannot support."
    ], check: check("m16-decision", "FSC-48", "A candidate has enough arithmetic but its raw weights exceed total available memory. Which next step makes the feasibility argument concrete?", ["Claim the multipliers compensate for missing storage", "Choose and budget a smaller/tiled/offloaded design, including its new movement costs", "Assume every unused logic bit can hold arbitrary weights at no cost"], 1, ["Compute resources do not substitute directly for a missing memory architecture.", "Yes. A revised residency and movement plan must be explicit and costed.", "Storage mapping, ports, routing and capacity cannot be treated as free."]) }
  ]
}, extensionModules = [
  { id: "m06", title: "Pipelines and physical timing", status: "available", difficulty: "intermediate", summary: "Trade first-result latency for sustained rate, preserve item identity, and challenge timing evidence.", lessons: [timingLesson] },
  { id: "m07", title: "Serial protocols and clock boundaries", status: "available", difficulty: "advanced", summary: "Budget the link and preserve levels, events and coherent words across clock domains.", lessons: [crossingLesson] },
  { id: "m08", title: "Memory and data movement", status: "available", difficulty: "intermediate", summary: "Budget ports and bandwidth, specify memory behavior, and enforce buffer ownership.", lessons: [memoryLesson] },
  { id: "m09", title: "An audio instrument", status: "available", difficulty: "intermediate", summary: "Turn note commands into a bounded sample stream; choose phase, scale and atomic updates.", lessons: [audioLesson] },
  { id: "m10", title: "Video as scheduled data", status: "available", difficulty: "intermediate", summary: "Align pixels with timing and choose coherent frame updates or host rendering.", lessons: [videoLesson] },
  { id: "m11", title: "Network instruments and data pipelines", status: "available", difficulty: "advanced", summary: "Bound parsing and joins, preserve semantic counters, and expose transport loss.", lessons: [packetLesson] },
  { id: "m12", title: "Soft CPUs, peripherals and RL systems", status: "available", difficulty: "advanced", summary: "Separate environment, policy and training; define commands, rewards and batching semantics.", lessons: [rlLesson] },
  { id: "m13", title: "Streaming verification", status: "available", difficulty: "advanced", summary: "Build an oracle and adversarial tests that distinguish identity, state, timing and assumptions.", lessons: [verificationLesson] },
  { id: "m14", title: "Agents and bounded experiments", status: "available", difficulty: "advanced", summary: "Use agents to propose and tools to test, preserving the specification and evidence boundary.", lessons: [agentLesson] },
  { id: "m15", title: "Tiny inference and custom parallel dataflow", status: "available", difficulty: "advanced", summary: "Reuse one score engine across classifiers, policies and layer tiles; budget resources, movement and precision.", lessons: [inferenceLesson] },
  { id: "m16", title: "LLM inference anatomy and feasibility", status: "available", difficulty: "advanced", summary: "Separate component evidence from model claims and budget weights, KV cache and bandwidth.", lessons: [llmLesson] }
], extensionRoutes = [
  { id: "overview-60", title: "One-hour architecture overview", minutes: 60, outcome: "Explain the circuit/host boundary, trace one model and reject an unsupported acceleration or capacity claim. This route does not cover all exercises or teach implementation.", steps: [
    { label: "15 min · circuit and evidence", lessonId: "circuit-and-host", minutes: 15, activity: "Read the system path and evidence boundary; commit two predictions and trace one recorder run." },
    { label: "10 min · streams", lessonId: "queues-and-flow", minutes: 10, activity: "Read ready/valid and unpausable-source cases; trace one stall and choose a loss policy." },
    { label: "10 min · pipeline tradeoff", lessonId: "pipeline-timing", minutes: 10, activity: "Use the register-cut experiment; predict period and latency, then explain the difference." },
    { label: "15 min · tiny score engine", lessonId: "tiny-inference-dataflow", minutes: 15, activity: "Compute the two scores, compare one resource schedule and include load/return work." },
    { label: "10 min · LLM feasibility", lessonId: "llm-inference-anatomy", minutes: 10, activity: "Work raw-weight and bandwidth bounds; state one useful component experiment." }
  ] },
  { id: "essentials-120", title: "Two-hour software-to-circuit essentials", minutes: 120, outcome: "Predict basic clocked and streaming behavior, reason about one crossing and memory bottleneck, and defend a small host/device partition. Advanced challenges remain optional.", steps: [
    { label: "10 min · system boundary", lessonId: "circuit-and-host", minutes: 10, activity: "Trace capture/delivery and state what the browser observation proves." },
    { label: "10 min · representation", lessonId: "bits-and-decisions", minutes: 10, activity: "Use the truth table, width and signed-field examples; attempt two new cases." },
    { label: "10 min · state", lessonId: "clocks-and-state", minutes: 10, activity: "Predict old/new register values and one wrap case." },
    { label: "10 min · acceptance and loss", lessonId: "queues-and-flow", minutes: 10, activity: "Trace a stalled source and compute loss/occupancy accounting." },
    { label: "10 min · evidence and host cost", lessonId: "test-and-connect", minutes: 10, activity: "Choose a boundary test and calculate complete-path cost." },
    { label: "15 min · pipeline", lessonId: "pipeline-timing", minutes: 15, activity: "Work the cut experiment and one metadata/stall diagnostic." },
    { label: "10 min · crossings", lessonId: "serial-and-cdc", minutes: 10, activity: "Read pulse and coherent-word cases; select a crossing method." },
    { label: "10 min · memory service", lessonId: "memory-bandwidth", minutes: 10, activity: "Budget port operations and one burst; inspect buffer ownership." },
    { label: "20 min · inference component", lessonId: "tiny-inference-dataflow", minutes: 20, activity: "Trace integer scores, scaling and movement in the dot experiment." },
    { label: "15 min · feasibility argument", lessonId: "llm-inference-anatomy", minutes: 15, activity: "Calculate a weight/cache bound and write a short select-or-reject argument." }
  ] },
  { id: "main-300", title: "Five-hour main path", minutes: 300, outcome: "Produce a reasoned design for one bounded creative or ML-related data path, with representation, state, timing, bandwidth, host partition and verification decisions. This is a selected main path, not every optional exercise or a physical implementation.", steps: [
    { label: "15 min · circuit and host", lessonId: "circuit-and-host", minutes: 15, activity: "Read the path, commit checks, trace the recorder and retain one corrected prediction." },
    { label: "10 min · bit contracts", lessonId: "bits-and-decisions", minutes: 10, activity: "Practice width, signed interpretation and one control rule." },
    { label: "15 min · clocked state", lessonId: "clocks-and-state", minutes: 15, activity: "Trace registers and same-edge capture; solve one wrap case." },
    { label: "20 min · streams", lessonId: "queues-and-flow", minutes: 20, activity: "Operate the FIFO model, trace stalls, account for loss and choose a full-queue policy." },
    { label: "20 min · testing and connection", lessonId: "test-and-connect", minutes: 20, activity: "Design one boundary test, handle a partial record and compare complete-path costs." },
    { label: "25 min · pipeline design", lessonId: "pipeline-timing", minutes: 25, activity: "Predict/reveal cuts, inspect elastic state and explain a false timing fix." },
    { label: "20 min · clock crossings", lessonId: "serial-and-cdc", minutes: 20, activity: "Budget serial traffic and distinguish a level, event and coherent word." },
    { label: "20 min · memory architecture", lessonId: "memory-bandwidth", minutes: 20, activity: "Calculate traffic and pause storage; diagnose a port or ownership bottleneck." },
    { label: "10 min · audio case", lessonId: "audio-as-stream", minutes: 10, activity: "Read note-to-sample architecture, predict phase/gain behavior and choose a host role." },
    { label: "10 min · video case", lessonId: "video-as-scheduled-data", minutes: 10, activity: "Trace the toy raster and align one delayed pixel/control pair." },
    { label: "15 min · software-style dataflow", lessonId: "packet-dataflow", minutes: 15, activity: "Check boundary counters and an ID-sensitive join; choose an overload policy." },
    { label: "20 min · RL partition", lessonId: "peripheral-and-rl", minutes: 20, activity: "Work one reward/update, compare batch costs and define the accepted command." },
    { label: "30 min · tiny inference", lessonId: "tiny-inference-dataflow", minutes: 30, activity: "Operate the dot model, compare schedules/traffic, inspect scaling and systolic fill." },
    { label: "20 min · verification return", lessonId: "verification-that-can-fail", minutes: 20, activity: "Return to the score engine; specify an independent oracle and adversarial identity/stall/reset tests." },
    { label: "20 min · agents and design evidence", lessonId: "agents-and-bounded-experiments", minutes: 20, activity: "Audit a semantic simplification and write one bounded experiment proposal." },
    { label: "30 min · LLM feasibility and final argument", lessonId: "llm-inference-anatomy", minutes: 30, activity: "Compute weight/cache/bandwidth budgets; complete the final select-or-reject design argument." }
  ] }
], extensionGlossary = [
  { term: "Initiation interval", definition: "The interval between accepting successive input items; distinct from the latency of one item." },
  { term: "Timing slack", definition: "The margin between a path’s timing requirement and analyzed arrival, under the declared constraints." },
  { term: "Clock domain", definition: "A set of synchronous behavior interpreted relative to a particular clock; crossing domains needs an explicit transfer contract." },
  { term: "Metastability", definition: "Analog delayed resolution of a sampled storage element when timing conditions are violated; not a stable extra Boolean value." },
  { term: "Bundled-data handshake", definition: "A transfer in which data is held stable while a control handshake establishes when the destination may capture it." },
  { term: "Memory banking", definition: "Distributing addresses across separate memories to increase available access service when request patterns avoid bank conflicts." },
  { term: "Buffer ownership", definition: "An explicit rule determining who may read or write a buffer and when that permission transfers." }
];

// assessment-patches.mjs
var checkPatches = [
  {
    question: "In a toy recorder, a tick is a numbered update. Two clean button edges are captured at ticks 10 and 13. A paused browser displays them at ticks 30 and 51. All four numbers use the same model clock, with no wrap. Which spacing should a rhythm-game replay use to preserve the player’s timing?",
    options: [
      "21 ticks, from the display times",
      "3 ticks, from the capture times",
      "20 ticks, from the first delivery delay"
    ],
    answerIndex: 1,
    feedback: [
      "Answer: 3 ticks, from the capture times. The 21-tick display gap includes delivery scheduling. The captured edges were 13−10=3 ticks apart. Review “Learn the model rules before predicting”; then try repair R01.",
      "The capture spacing is 13−10=3 ticks. Delivery at 30 and 51 does not change when those edges occurred.",
      "Answer: 3 ticks, from the capture times. 30−10=20 is the first record’s delivery delay, not the spacing between the two captured edges. Review “Learn the model rules before predicting”; then try repair R01."
    ],
    id: "circuit-and-host-b1",
    version: "2",
    objective: "FSC-01"
  },
  {
    question: "The FIFO has two free slots. The host pauses all reads, then three generated events attempt capture under the model’s drop-newest policy. Which result follows?",
    options: [
      "All three wait safely because the host has paused",
      "The generator stops after filling the two free slots",
      "Two enter the FIFO and the third is dropped"
    ],
    answerIndex: 2,
    feedback: [
      "Answer: Two enter the FIFO and the third is dropped. Pausing reads creates no extra slots. Two events fit; the third is dropped. Review “Learn the model rules before predicting”; then try repair R01.",
      "Answer: Two enter the FIFO and the third is dropped. In this model a paused host does not stop the generator. Its third event still attempts capture and is dropped. Review “Learn the model rules before predicting”; then try repair R01.",
      "Two free slots retain two events. The unpaused generator still offers the third, which the full FIFO drops."
    ],
    id: "circuit-and-host-b2",
    version: "2",
    objective: "FSC-01"
  },
  {
    question: "A DIY music controller must preserve clean button-edge timing while its browser changes instrument names and sometimes pauses. Which design best preserves timing independently of browser work?",
    options: [
      "Send untimed edges and timestamp them when the browser handles them",
      "Timestamp edges in the device and edit names on the host",
      "Move naming into the device and timestamp edges at browser repaint"
    ],
    answerIndex: 1,
    feedback: [
      "Answer: Timestamp edges in the device and edit names on the host. Arrival timestamps include transport and browser delay. Capture-side timestamps preserve the event timing before those delays. Review “A program describes steps; this circuit describes continuing work”; then try repair R02.",
      "Capture-side timestamps preserve edge timing while the host handles changeable names. The records still need buffering and a loss policy.",
      "Answer: Timestamp edges in the device and edit names on the host. Moving names does not make browser repaint a sampling clock. Timestamp edges where they are observed, before delivery delay. Review “A program describes steps; this circuit describes continuing work”; then try repair R02."
    ],
    id: "circuit-and-host-b3",
    version: "2",
    objective: "FSC-02"
  },
  {
    question: "Use a fresh run: depth 2, event every 2, drain every 6, trigger 2, duration 10. Step through tick 10. How many attempted records have been dropped?",
    options: [
      "1 record",
      "2 records",
      "3 records"
    ],
    answerIndex: 1,
    feedback: [
      "Answer: 2 records. Trace tick 10 as well as tick 8: both arrive after the FIFO refills at tick 6, before the next drain. Two are dropped. Review “Learn the model rules before predicting”; then try repair R01.",
      "Correct. Attempts are at 2, 4, 6, 8 and 10. Tick 6 drains then refills; ticks 8 and 10 drop.",
      "Answer: 2 records. Tick 6 has a drain before capture, so its new event fits. Only ticks 8 and 10 drop. Review “Learn the model rules before predicting”; then try repair R01."
    ],
    id: "circuit-and-host-b4",
    version: "2",
    objective: "FSC-01"
  },
  {
    question: "With no wrap, two retained records have capture stamps 8 and 12 but arrive at model ticks 20 and 21. Which conclusion follows from these records alone?",
    options: [
      "The captured events were 4 ticks apart; delivery compressed their visible gap",
      "The captured events were 1 tick apart; capture stamps include host delay",
      "Three attempted events were lost between the two retained records"
    ],
    answerIndex: 0,
    feedback: [
      "Capture spacing is 12−8=4; arrival spacing is 21−20=1. Delivery can change displayed spacing without changing recorded timing.",
      "Answer: The captured events were 4 ticks apart; delivery compressed their visible gap. One tick is the arrival gap. The stamps were recorded at capture, so they show four ticks between these events. Review “Learn the model rules before predicting”; then try repair R01.",
      "Answer: The captured events were 4 ticks apart; delivery compressed their visible gap. Timing gaps do not count attempted events. You need sequence information or attempt/drop counts to establish loss. Review “Learn the model rules before predicting”; then try repair R01."
    ],
    id: "circuit-and-host-b5",
    version: "2",
    objective: "FSC-01"
  },
  {
    question: "A browser model matches a predicted record trace. An RTL design is said to implement the same rules but has not been run. Which next step would test whether that RTL agrees on this case?",
    options: [
      "Repeat the browser run until its animation looks smooth",
      "Compare only the browser’s final count with the intended RTL count",
      "Run the named RTL with the same inputs and compare its record trace"
    ],
    answerIndex: 2,
    feedback: [
      "Answer: Run the named RTL with the same inputs and compare its record trace. Repeated browser runs still execute the browser model. They do not exercise the RTL. Review “Decide what the experiment established”; then try repair R03.",
      "Answer: Run the named RTL with the same inputs and compare its record trace. Matching a planned count can miss wrong record values or order and does not execute the RTL. Run and compare the RTL trace. Review “Decide what the experiment established”; then try repair R03.",
      "Running the identified RTL on the same case provides case-specific behavioral evidence. It still does not establish physical timing or all-input correctness."
    ],
    id: "circuit-and-host-b6",
    version: "2",
    objective: "FSC-03"
  },
  {
    question: "A capture filter permits an event when armed=1 and muted=0. In input order (armed,muted) = 00, 01, 10, 11, which output table implements the rule?",
    options: [
      "0, 0, 1, 0",
      "0, 1, 0, 1",
      "0, 0, 0, 1"
    ],
    answerIndex: 0,
    feedback: [
      "Yes. Only the 10 input pair satisfies armed AND NOT muted.",
      "Answer: 0, 0, 1, 0. This copies muted, so it captures when the filter is muted. Review “A trigger is a decision with explicit inputs”; then try repair R04.",
      "Answer: 0, 0, 1, 0. This uses armed AND muted; the rule requires muted to be zero. Review “A trigger is a decision with explicit inputs”; then try repair R04."
    ],
    id: "bits-and-decisions-b1",
    version: "2",
    objective: "FSC-04"
  },
  {
    question: "In assign shown = inspect ? raw : filtered, inspect stays 0 and raw stays 9. Between clock edges filtered changes from 4 to 7. After this combinational logic settles, what is shown?",
    options: [
      "4, because an assignment retains its first result",
      "9, because raw is the first named input",
      "7, because the selected input changed"
    ],
    answerIndex: 2,
    feedback: [
      "Answer: 7, because the selected input changed. A continuous combinational assignment follows its selected input; it does not retain the earlier 4. Review “Read the connection, not just the syntax”; then try repair R05.",
      "Answer: 7, because the selected input changed. inspect=0 selects filtered, not raw. The selected filtered input is now 7. Review “Read the connection, not just the syntax”; then try repair R05.",
      "inspect=0 selects filtered, and filtered is now 7. No register or active clock edge is required for this combinational result."
    ],
    id: "bits-and-decisions-b2",
    version: "2",
    objective: "FSC-05"
  },
  {
    question: "A three-bit unsigned destination retains only the low three bits of 6+5. Which stored value and carry describe the result?",
    options: [
      "Stored 11, carry 0",
      "Stored 3, carry 1",
      "Stored 7, carry 1"
    ],
    answerIndex: 1,
    feedback: [
      "Answer: Stored 3, carry 1. Eleven needs four bits. A three-bit destination cannot retain that full value. Review “Width is part of the contract”; then try repair R06.",
      "Yes. 11 is binary 1011; low bits 011 are 3 and the discarded high bit is 1.",
      "Answer: Stored 3, carry 1. Seven would be saturation. This question specifies retaining low bits, which produces 3. Review “Width is part of the contract”; then try repair R06."
    ],
    id: "bits-and-decisions-b3",
    version: "2",
    objective: "FSC-06"
  },
  {
    question: "A four-bit packet field contains 1101. Its protocol explicitly defines two’s-complement signed values. What value should the host decode?",
    options: [
      "13",
      "−3",
      "−5"
    ],
    answerIndex: 1,
    feedback: [
      "Answer: −3. Thirteen is the unsigned interpretation. The protocol chooses signed two’s complement. Review “Width is part of the contract”; then try repair R06.",
      "Correct. 1101 is 13 unsigned; subtract 16 to obtain −3 in four-bit two’s complement.",
      "Answer: −3. The low three bits are not a signed magnitude. Two’s complement uses the complete pattern. Review “Width is part of the contract”; then try repair R06."
    ],
    id: "bits-and-decisions-b4",
    version: "2",
    objective: "FSC-06"
  },
  {
    question: "A light controller has 33 presets numbered 0 through 32. Its command uses the smallest unsigned binary index. Which width and unused-code range fit?",
    options: [
      "6 bits; codes 33 through 63 are unused",
      "5 bits; code 32 is unused",
      "33 bits; no codes are unused"
    ],
    answerIndex: 0,
    feedback: [
      "Five bits provide only 32 patterns (0–31). Six provide 64, leaving 33–63 outside the 33 defined presets.",
      "Answer: 6 bits; codes 33 through 63 are unused. Code 32 is a required preset, but five bits stop at 31. Use six bits and define a policy for 33–63. Review “Width is part of the contract”; then try repair R06.",
      "Answer: 6 bits; codes 33 through 63 are unused. One bit per preset is a different encoding. A binary index needs six bits, and 33–63 remain undefined until the protocol gives them a policy. Review “Width is part of the contract”; then try repair R06."
    ],
    id: "bits-and-decisions-b5",
    version: "2",
    objective: "FSC-06"
  },
  {
    question: "A synchronous register holds 3. Between active edges its input changes first to 7 and then to 9. Before another active edge occurs, what is stored?",
    options: [
      "7, the first new input",
      "9, the latest input",
      "3, the previous captured value"
    ],
    answerIndex: 2,
    feedback: [
      "Answer: 3, the previous captured value. This register has not captured either new input. It holds 3 until an active edge. Review “Every right-hand side sees the old state”; then try repair R07.",
      "Answer: 3, the previous captured value. The latest input is 9, but no active edge has captured it. Stored state remains 3. Review “Every right-hand side sees the old state”; then try repair R07.",
      "Changing the input changes a possible next value. Without an active edge, the stored value remains 3."
    ],
    id: "clocks-and-state-b1",
    version: "2",
    objective: "FSC-07"
  },
  {
    question: "Before an edge, count=9 and captured=2. At the edge, reset=0 and event_present=1. Which pair is stored afterward?",
    options: [
      "count=10, captured=10",
      "count=9, captured=9",
      "count=10, captured=9"
    ],
    answerIndex: 2,
    feedback: [
      "Answer: count=10, captured=9. captured uses the old count on the right-hand side, not the newly scheduled count. Review “Every right-hand side sees the old state”; then try repair R07.",
      "Answer: count=10, captured=9. captured becomes 9, but count also schedules its increment. Review “Every right-hand side sees the old state”; then try repair R07.",
      "Correct. Both right-hand sides use the pre-edge state."
    ],
    id: "clocks-and-state-b2",
    version: "2",
    objective: "FSC-07"
  },
  {
    question: "A four-bit free-running counter is 14. It increments on three active edges with no reset. What values are stored after those edges?",
    options: [
      "15, 0, 1",
      "15, 16, 17",
      "15, 15, 15"
    ],
    answerIndex: 0,
    feedback: [
      "Yes. Four bits retain values modulo 16.",
      "Answer: 15, 0, 1. Sixteen and seventeen need a fifth bit. Review “A counter makes time finite”; then try repair R08.",
      "Answer: 15, 0, 1. That would be saturation; the stated circuit increments and retains low bits. Review “A counter makes time finite”; then try repair R08."
    ],
    id: "clocks-and-state-b3",
    version: "2",
    objective: "FSC-08"
  },
  {
    question: "Capture must include an event on the edge that moves ARMED to CAPTURING and on later CAPTURING edges. No reset or expiry applies. Which condition implements that rule?",
    options: [
      "event_present AND (state is ARMED OR state is CAPTURING)",
      "event_present AND (state is CAPTURING OR (state is ARMED AND trigger))",
      "event_present AND (state is CAPTURING AND trigger)"
    ],
    answerIndex: 1,
    feedback: [
      "Answer: event_present AND (state is CAPTURING OR (state is ARMED AND trigger)). This also captures while ARMED without a trigger, before the requested window begins. Require trigger in the ARMED case. Review “Use a state machine when behavior has phases”; then try repair R09.",
      "The old state is ARMED on the entry edge, so that case needs trigger. Already-CAPTURING edges remain eligible without another trigger.",
      "Answer: event_present AND (state is CAPTURING OR (state is ARMED AND trigger)). This misses the entry edge because its old state is ARMED, and it also requires a new trigger during ongoing capture. Review “Use a state machine when behavior has phases”; then try repair R09."
    ],
    id: "clocks-and-state-b4",
    version: "2",
    objective: "FSC-09"
  },
  {
    question: "Two four-bit registers start at a=1, b=4. At each edge they simultaneously capture a_next=b and b_next=a+1. No reset occurs. What is stored after two edges?",
    options: [
      "a=2, b=5",
      "a=5, b=6",
      "a=4, b=2"
    ],
    answerIndex: 0,
    feedback: [
      "Using old values gives (4,2) after edge 1, then (2,5) after edge 2. All values fit in four bits.",
      "Answer: a=2, b=5. That follows immediate sequential overwrites. Both next values must use the old pair on each edge: (4,2), then (2,5). Review “Every right-hand side sees the old state”; then try repair R07.",
      "Answer: a=2, b=5. (4,2) is the first edge’s result. Use that whole pair as the old state for edge 2 to obtain (2,5). Review “Every right-hand side sees the old state”; then try repair R07."
    ],
    id: "clocks-and-state-b5",
    version: "2",
    objective: "FSC-07"
  },
  {
    question: "A FIFO starts with one record, admits five more, and delivers three, with no losses. What is its ending occupancy?",
    options: [
      "9 records",
      "2 records",
      "3 records"
    ],
    answerIndex: 2,
    feedback: [
      "Answer: 3 records. Deliveries remove records; they are not added. Review “A finite queue buys time”; then try repair R11.",
      "Answer: 3 records. The initial record also counts: 1+5−3=3. Review “A finite queue buys time”; then try repair R11.",
      "Correct. Occupancy is 1+5−3=3."
    ],
    id: "queues-and-flow-b1",
    version: "2",
    objective: "FSC-11"
  },
  {
    question: "At four consecutive active edges, valid is 1,1,1,1 and ready is 0,1,0,1. How many items transfer?",
    options: [
      "4",
      "2",
      "1"
    ],
    answerIndex: 1,
    feedback: [
      "Answer: 2. valid alone is insufficient; the receiver must also be ready. Review “Ready and valid form an agreement”; then try repair R10.",
      "Yes. Transfers occur on the second and fourth edges.",
      "Answer: 2. The interface can transfer more than once while valid stays high, if a new item follows an accepted one. Review “Ready and valid form an agreement”; then try repair R10."
    ],
    id: "queues-and-flow-b2",
    version: "2",
    objective: "FSC-10"
  },
  {
    question: "An unpausable pulse source offers an event to a full FIFO. Which policy can honestly account for that event?",
    options: [
      "Capture it in other available storage, or record that this attempt was lost",
      "Lower ready so the physical pulse occurs again after the FIFO drains",
      "Replace the oldest record and report zero losses because occupancy is unchanged"
    ],
    answerIndex: 0,
    feedback: [
      "An event that cannot wait needs capture capacity now or explicit loss accounting. Any extra storage is still finite.",
      "Answer: Capture it in other available storage, or record that this attempt was lost. ready can stop a cooperative data producer, but it cannot postpone or replay a physical event that already occurred. Review “A finite queue buys time”; then try repair R11.",
      "Answer: Capture it in other available storage, or record that this attempt was lost. Replacing the oldest record loses that older record. Unchanged occupancy does not mean unchanged information; the loss must be reported. Review “A finite queue buys time”; then try repair R11."
    ],
    id: "queues-and-flow-b3",
    version: "2",
    objective: "FSC-11"
  },
  {
    question: "A producer offers 6 records in an interval while the receiver can deliver only 2. The same pattern repeats forever. What does doubling FIFO depth change?",
    options: [
      "It eventually makes the receiver deliver 6 per interval",
      "It guarantees no data is ever lost",
      "It delays filling, while the long-run rate mismatch remains"
    ],
    answerIndex: 2,
    feedback: [
      "Answer: It delays filling, while the long-run rate mismatch remains. Queue depth changes storage, not service capacity. Review “Distinguish rate, burst size and latency”; then try repair R12.",
      "Answer: It delays filling, while the long-run rate mismatch remains. An indefinitely positive backlog cannot fit into finite storage. Review “Distinguish rate, burst size and latency”; then try repair R12.",
      "Correct. Extra storage absorbs more backlog but does not remove the mismatch."
    ],
    id: "queues-and-flow-b4",
    version: "2",
    objective: "FSC-12"
  },
  {
    question: "A run reports 8 attempted captures and 2 drops. The host has received 5 records. With no reset, how many accepted records remain queued?",
    options: [
      "1",
      "3",
      "6"
    ],
    answerIndex: 0,
    feedback: [
      "Yes. Accepted=8−2=6, and queued=6−5=1.",
      "Answer: 1. Three subtracts deliveries from attempts without first excluding the drops. Review “A finite queue buys time”; then try repair R11.",
      "Answer: 1. Six were accepted in total; five have already reached the host. Review “A finite queue buys time”; then try repair R11."
    ],
    id: "queues-and-flow-b5",
    version: "2",
    objective: "FSC-11"
  },
  {
    question: "An HDL test stalls the receiver and asserts only that FIFO occupancy stays within 0..depth. A bug swaps two accepted records but preserves occupancy. Which added check directly detects this bug?",
    options: [
      "Check that the final occupancy is zero after draining",
      "Compare each transferred record with the oldest expected record",
      "Check that the total transferred count matches the expected count"
    ],
    answerIndex: 1,
    feedback: [
      "Answer: Compare each transferred record with the oldest expected record. Both the correct and swapped streams can drain to zero. Compare record identities in order. Review “Test the failure boundary, not just a friendly run”; then try repair R13.",
      "Comparing each actual transfer with a separate expected queue detects the first out-of-order record, even when counts and occupancy match.",
      "Answer: Compare each transferred record with the oldest expected record. Swapping records preserves their count. Count checks need a value-and-order comparison to detect this failure. Review “Test the failure boundary, not just a friendly run”; then try repair R13."
    ],
    id: "test-and-connect-b1",
    version: "2",
    objective: "FSC-13"
  },
  {
    question: "A depth-two FIFO contains A then B. No item departs when C arrives. Its contract is drop newest when full. Which expected observation belongs in the test?",
    options: [
      "Retain B,C in order; increase the drop count by one",
      "Retain A,B in order; leave the drop count unchanged",
      "Retain A,B in order; increase the drop count by one"
    ],
    answerIndex: 2,
    feedback: [
      "Answer: Retain A,B in order; increase the drop count by one. Keeping B,C overwrites the oldest item A. That is a different policy from dropping the new C. Review “Test the failure boundary, not just a friendly run”; then try repair R13.",
      "Answer: Retain A,B in order; increase the drop count by one. A,B remain, but rejecting the attempted C must increase the drop count. Silent loss violates the accounting rule. Review “Test the failure boundary, not just a friendly run”; then try repair R13.",
      "The full queue keeps A,B; the new C is lost and counted. Check both retained order and the count."
    ],
    id: "test-and-connect-b2",
    version: "2",
    objective: "FSC-13"
  },
  {
    question: "A serial stream contains fixed two-byte unsigned readings, low byte first. Reads return [0x34], then [0x12,0x78], then [0x56]. Which sequence of completed readings should the parser emit?",
    options: [
      "Read 1: none; read 2: 0x1234; read 3: 0x5678",
      "Read 1: 0x0034; read 2: 0x7812; read 3: 0x0056",
      "Read 1: none; read 2: 0x3412; read 3: 0x7856"
    ],
    answerIndex: 0,
    feedback: [
      "Read 2 completes 0x1234 and leaves low byte 0x78 waiting. Read 3 supplies 0x56, completing 0x5678. Read boundaries do not define records.",
      "Answer: Read 1: none; read 2: 0x1234; read 3: 0x5678. Padding each short read and treating the next read as a whole record invents data and loses framing. Retain partial bytes across reads. Review “A byte stream is not a list of messages”; then try repair R14.",
      "Answer: Read 1: none; read 2: 0x1234; read 3: 0x5678. Those values reverse each low/high pair. The contract places the first byte in bits 7..0, so the readings are 0x1234 and 0x5678. Review “A byte stream is not a list of messages”; then try repair R14."
    ],
    id: "test-and-connect-b3",
    version: "2",
    objective: "FSC-14"
  },
  {
    question: "For a small request, software takes 40 microseconds. A proposed device path takes 8 to process, 18 in transfers and 20 in host overhead. Which total should be compared with 40?",
    options: [
      "8 microseconds",
      "46 microseconds",
      "26 microseconds"
    ],
    answerIndex: 1,
    feedback: [
      "Answer: 46 microseconds. Eight counts only the circuit work and omits the boundary costs. Review “Price the whole journey”; then try repair R15.",
      "Correct. The complete path costs 8+18+20=46 microseconds in this stated example.",
      "Answer: 46 microseconds. Twenty-six omits the host overhead. Review “Price the whole journey”; then try repair R15."
    ],
    id: "test-and-connect-b4",
    version: "2",
    objective: "FSC-15"
  },
  {
    question: "A report contains passing HDL tests for revision R2, but its timing report and physical-board run are both for R1. Which status is supported for R2?",
    options: [
      "The listed HDL cases passed; implementation timing and board operation still need R2 evidence",
      "All three kinds of evidence apply because R1 and R2 use the same interface",
      "The R1 board run proves R2 works if the browser displays the same values"
    ],
    answerIndex: 0,
    feedback: [
      "Evidence belongs to the tested revision. R2’s HDL cases passed, but the R1 artifacts do not establish R2 timing or physical operation.",
      "Answer: The listed HDL cases passed; implementation timing and board operation still need R2 evidence. An unchanged interface can hide changed logic or path delays. Timing and board evidence must identify the revision they actually tested. Review “Test the failure boundary, not just a friendly run”; then try repair R13.",
      "Answer: The listed HDL cases passed; implementation timing and board operation still need R2 evidence. Matching browser values does not show which design the board ran or establish R2 timing. Keep the R1 evidence labeled R1. Review “Test the failure boundary, not just a friendly run”; then try repair R13."
    ],
    id: "test-and-connect-b5",
    version: "2",
    objective: "FSC-13"
  }
];
function applyCheckPatches(course3) {
  let patches = new Map(checkPatches.map((check2) => [check2.id, check2])), seen = /* @__PURE__ */ new Set();
  for (let module of course3.modules)
    for (let lesson of module.lessons ?? [])
      for (let block of lesson.blocks ?? []) {
        let patch = patches.get(block.check?.id);
        if (patch) {
          if (seen.has(patch.id)) throw new Error("Duplicate check: " + patch.id);
          if (block.check.objective !== patch.objective) throw new Error("Objective drift: " + patch.id);
          block.check = structuredClone(patch), seen.add(patch.id);
        }
      }
  for (let id of patches.keys()) if (!seen.has(id)) throw new Error("Missing check: " + id);
  return course3;
}

// advanced-assessment-patches.mjs
var advancedCheckPatches = [
  {
    id: "m06-exception",
    version: "2",
    objective: "FSC-18",
    question: "A required one-cycle synchronous path misses timing. Someone declares it false only to make the report pass. What is wrong with that repair?",
    options: [
      "It hides a required timing check without changing when the receiving register needs the data",
      "It inserts an extra pipeline register while leaving the source RTL unchanged",
      "It guarantees the receiving register safely waits an additional cycle"
    ],
    answerIndex: 0,
    feedback: [
      "The receiving register still needs valid data on the specified edge. A false-path exception does not change that circuit requirement.",
      "A timing exception changes analysis, not the number of registers. A real pipeline change also needs corresponding data/control behavior.",
      "Excluding a path from analysis does not make the register wait. A different cycle contract must be designed and justified."
    ]
  },
  {
    id: "m06-alignment",
    version: "2",
    objective: "FSC-17",
    question: "Input A is value 20 with ID 7; input B is value 30 with ID 8. A’s value reaches the output on edge 4, but IDs arrive one edge earlier: ID 7 on edge 3 and ID 8 on edge 4. Which pair would a receiver incorrectly accept on edge 4 if it simply combines the current value and ID?",
    options: [
      "Value 20, ID 7",
      "Value 30, ID 8",
      "Value 20, ID 8"
    ],
    answerIndex: 2,
    feedback: [
      "That is the intended pair, but ID 7 arrived on edge 3. The current ID at edge 4 is already 8.",
      "B’s value has not arrived on edge 4. Combining the streams instead pairs A’s value 20 with B’s ID 8.",
      "This wrong but plausible pair is the alignment failure. Delay and stall each value and its metadata as one item."
    ]
  },
  {
    id: "m06-elastic",
    version: "2",
    objective: "FSC-17",
    question: "With reset=0, the one-item stage holds X. At this edge out_ready=1, in_valid=1 and in_data=Y. It has no empty-stage bypass. Which transfer and next state follow?",
    options: [
      "The output transfers Y immediately; the stage becomes empty",
      "The output transfers X; the stage then holds Y with valid=1",
      "The output transfers X; Y is rejected and the stage becomes empty"
    ],
    answerIndex: 1,
    feedback: [
      "Before the edge the output is the stored X. Capturing Y on the edge does not retroactively replace that transferred item.",
      "The old X leaves while Y uses the freed slot. The stage remains full after the edge.",
      "Because out_ready=1, in_ready=1 even while full. The offered Y is accepted into the freed slot."
    ]
  },
  {
    id: "m07-toggle",
    version: "2",
    objective: "FSC-21",
    question: "A source toggles one bit per event. The destination previously saw 0 and now sees 1. At most three events occurred between observations. What event count can that bit establish?",
    options: [
      "Exactly one event",
      "Exactly three events",
      "Either one or three events; the bit alone cannot distinguish them"
    ],
    answerIndex: 2,
    feedback: [
      "One toggle gives 1, but three toggles also end at 1. The stated bound still allows both.",
      "Three toggles fit, but a single toggle produces the same observed change.",
      "An odd number of toggles changes the bit. Under this bound the possibilities are one and three, so the bit is not a lossless event count."
    ]
  }
];
function applyAdvancedCheckPatches(course3) {
  let blocks = course3.modules.flatMap((m) => m.lessons ?? []).flatMap((l) => l.blocks ?? []), targets = /* @__PURE__ */ new Map();
  for (let block of blocks) {
    let id = block.check?.id;
    if (advancedCheckPatches.some((x) => x.id === id)) {
      if (targets.has(id)) throw new Error("Duplicate advanced check: " + id);
      targets.set(id, block);
    }
  }
  for (let patch of advancedCheckPatches) {
    let block = targets.get(patch.id);
    if (!block) throw new Error("Missing advanced check: " + patch.id);
    if (block.check.objective !== patch.objective) throw new Error("Objective drift: " + patch.id);
  }
  for (let patch of advancedCheckPatches) targets.get(patch.id).check = structuredClone(patch);
  return course3;
}

// application-assessment-patches.mjs
var advancedCheckPatches2 = [
  {
    id: "m09-mix",
    version: "2",
    objective: "FSC-26",
    question: "Three full-range signed 16-bit sample channels are added with no gain reduction. What minimum signed accumulator width preserves every possible sum?",
    options: [
      "17 bits",
      "18 bits",
      "32 bits"
    ],
    answerIndex: 1,
    feedback: [
      "Three minimum inputs sum to −98,304, below the 17-bit minimum of −65,536.",
      "The sum spans −98,304 through 98,301. Eighteen signed bits cover that full range.",
      "Thirty-two bits suffice, but 18 already cover the entire range and are the minimum."
    ]
  },
  {
    id: "m09-commit",
    version: "2",
    objective: "FSC-27",
    question: "A live 16-bit phase step is 0x00FF. The host changes it to 0x0100 by writing the low byte first and the high byte later, with both writes applied immediately. A sample occurs between the writes. Which unintended step can that sample use?",
    options: [
      "0x0000",
      "0x01FF",
      "0x0100"
    ],
    answerIndex: 0,
    feedback: [
      "The low byte has become 00 while the high byte is still 00. A shadow word plus atomic commit avoids this mixed intermediate step.",
      "0x01FF would require the high byte to change first, but the stated order writes the low byte first.",
      "The high byte has not arrived yet, so the full intended 0x0100 is not active between writes."
    ]
  },
  {
    id: "m10-align",
    version: "2",
    objective: "FSC-29",
    question: "An active pixel is requested on edge 5. Its color emerges from a two-cycle lookup on edge 7, when the current request is a blanking slot. What pair must the output present on edge 7 for the original pixel?",
    options: [
      "The color from edge 5 with active=1",
      "The color from edge 5 with active=0",
      "The color from edge 7 with active=1"
    ],
    answerIndex: 0,
    feedback: [
      "The color and active flag must describe the same request. Delay the edge 5 active flag alongside its color.",
      "The current blanking flag belongs to a newer request and would suppress the delayed active pixel.",
      "The edge 7 request’s color is not available until its own lookup completes. Pairing identities across requests shifts the image."
    ]
  },
  {
    id: "m11-join",
    version: "2",
    objective: "FSC-31",
    question: "The left branch emits IDs10,11,12. The right branch filters out ID11 and emits10,12. A join pairs each next left item with each next right item without inspecting IDs. Which second pair does it produce?",
    options: [
      "Left11 with right 12, mixing two original records",
      "Left11 with right11, preserving identity",
      "Left12 with right 12, automatically skipping left 11"
    ],
    answerIndex: 0,
    feedback: [
      "After pairing 10 with 10, the next available records are left 11 and right 12. Positional pairing silently changes identity.",
      "The right branch never emitted 11. A join cannot create that missing partner.",
      "Skipping left 11 requires an explicit identity and discard policy; a next-with-next join does not do it automatically."
    ]
  }
];
function applyM09M11CheckPatches(course3) {
  let blocks = course3.modules.flatMap((m) => m.lessons ?? []).flatMap((l) => l.blocks ?? []), targets = /* @__PURE__ */ new Map();
  for (let block of blocks) {
    let id = block.check?.id;
    if (advancedCheckPatches2.some((x) => x.id === id)) {
      if (targets.has(id)) throw new Error("Duplicate advanced check: " + id);
      targets.set(id, block);
    }
  }
  for (let patch of advancedCheckPatches2) {
    let block = targets.get(patch.id);
    if (!block) throw new Error("Missing advanced check: " + patch.id);
    if (block.check.objective !== patch.objective) throw new Error("Objective drift: " + patch.id);
  }
  for (let patch of advancedCheckPatches2) targets.get(patch.id).check = structuredClone(patch);
  return course3;
}

// systems-assessment-patches.mjs
var advancedCheckPatches3 = [
  {
    id: "m12-reward",
    version: "2",
    objective: "FSC-35",
    question: "Use capacity=4, starting occupancy=3 and four arrivals. The action drains two existing records first, costs 0, then admits arrivals and drops newest when full. With reward=2×delivered −5×dropped −ending_occupancy−action_cost, what reward follows?",
    options: [
      "−5",
      "−4",
      "4"
    ],
    answerIndex: 0,
    feedback: [
      "Draining leaves 1; three of the four arrivals fit, so ending occupancy 4 and drops 1. Reward=4−5−4=−5.",
      "This uses an incorrect occupancy or loss term. Ending occupancy is 4 after drain-then-admit, not the starting 3.",
      "Four counts only the reward for two deliveries; subtract one drop penalty and the ending occupancy."
    ]
  },
  {
    id: "m12-q-update",
    version: "2",
    objective: "FSC-36",
    question: "For a nonterminal transition, use Q_new=Q+alpha×(reward+gamma×max_next_Q−Q). Given Q=−1, reward=2, gamma=0.5, max_next_Q=4 and alpha=0.25, what is Q_new?",
    options: [
      "4",
      "0.25",
      "1.5"
    ],
    answerIndex: 1,
    feedback: [
      "Four is the target 2+0.5×4, not the learning-rate update from old Q=−1.",
      "Target=4; the error is 4−(−1)=5. Updating by 0.25×5 gives −1+1.25=0.25.",
      "That would use alpha=0.5. The specified alpha changes Q by only 1.25."
    ]
  },
  {
    id: "m14-equivalence",
    version: "2",
    objective: "FSC-40",
    question: "The required output is (clamp(x−10,−2,2), positive_flag). For x=12, which pair must an equivalent implementation emit?",
    options: [
      "(1,1)",
      "(2,1)",
      "(2,0)"
    ],
    answerIndex: 1,
    feedback: [
      "That emits the Boolean flag in both fields and loses the required clamped value 2.",
      "The clamped value is 2 and it is positive, so the flag is 1. Every required output must be preserved.",
      "The clamped value 2 is positive; its flag must be 1."
    ]
  }
];
function applyM12M14CheckPatches(course3) {
  let blocks = course3.modules.flatMap((m) => m.lessons ?? []).flatMap((l) => l.blocks ?? []), targets = /* @__PURE__ */ new Map();
  for (let block of blocks) {
    let id = block.check?.id;
    if (advancedCheckPatches3.some((x) => x.id === id)) {
      if (targets.has(id)) throw new Error("Duplicate advanced check: " + id);
      targets.set(id, block);
    }
  }
  for (let patch of advancedCheckPatches3) {
    let block = targets.get(patch.id);
    if (!block) throw new Error("Missing advanced check: " + patch.id);
    if (block.check.objective !== patch.objective) throw new Error("Objective drift: " + patch.id);
  }
  for (let patch of advancedCheckPatches3) targets.get(patch.id).check = structuredClone(patch);
  return course3;
}

// inference-assessment-patches.mjs
var advancedCheckPatches4 = [
  {
    id: "m15-resources",
    version: "2",
    objective: "FSC-45",
    question: "Four MAC lanes can each consume one operand pair per compute cycle. The only memory service supplies two new pairs per cycle, with no reuse. What is the long-run upper bound on useful products per cycle?",
    options: [
      "4 products/cycle",
      "2 products/cycle",
      "0.5 products/cycle"
    ],
    answerIndex: 1,
    feedback: [
      "Four is the arithmetic capacity. The stated memory service supplies only two pairs each cycle.",
      "Two pairs can support at most two useful products per cycle. A buffer cannot increase that long-run supply.",
      "Two supplied pairs each cycle support two products per cycle, not one product every two cycles."
    ]
  },
  {
    id: "m15-movement",
    version: "2",
    objective: "FSC-45",
    question: "Weights are already resident for two vectors. Each vector loads four words, uses three compute steps and returns two words. Transfers take one step per word, and nothing overlaps. Count numeric payload only, excluding tags, selected-index metadata and framing. Excluding the initial weight load, how many steps do both vectors take?",
    options: [
      "6",
      "12",
      "18"
    ],
    answerIndex: 2,
    feedback: [
      "Six counts only the two three-step computations. Both vectors also need input and result movement.",
      "Twelve counts the input/result movement for both vectors, but omits six compute steps.",
      "Each vector takes 4+3+2=9 steps; two take 18. The resident weights are not loaded again."
    ]
  },
  {
    id: "m15-scale",
    version: "2",
    objective: "FSC-44",
    question: "Inputs use scale 0.25 and weights scale 0.5, with zero offsets and bias. An integer accumulator is 6. What real value does it represent?",
    options: [
      "0.75",
      "3",
      "6"
    ],
    answerIndex: 0,
    feedback: [
      "Correct. 6×0.25×0.5=0.75.",
      "That applies only one of the two scales.",
      "The integer is not the real value until the declared scale is applied."
    ]
  },
  {
    id: "m16-cache",
    version: "2",
    objective: "FSC-47",
    question: "In the tiny two-layer cache, context grows from 16 to 32 tokens and batch grows from 1 to 2, with all other dimensions fixed. How much payload is needed?",
    options: [
      "2,048 bytes",
      "1,024 bytes",
      "4,096 bytes"
    ],
    answerIndex: 2,
    feedback: [
      "That accounts for either the context doubling or batch doubling, but not both.",
      "Both dimensions changed, so the original size does not remain.",
      "Correct. The original 1,024 bytes is multiplied by two for context and two for batch."
    ]
  },
  {
    id: "m16-bandwidth",
    version: "2",
    objective: "FSC-48",
    question: "A hypothetical path moves 2 GB of weights/token through a sustained 8 GB/s connection, with no reuse. Ignoring all other costs, what upper bound follows?",
    options: [
      "4 tokens/s",
      "16 tokens/s",
      "0.25 tokens/s"
    ],
    answerIndex: 0,
    feedback: [
      "Correct. 8 GB/s divided by 2 GB/token gives 4 tokens/s.",
      "Multiplying rate and payload does not yield tokens/s.",
      "0.25 seconds/token is the reciprocal time, not the requested token rate."
    ]
  }
];
function applyM15M16CheckPatches(course3) {
  let blocks = course3.modules.flatMap((m) => m.lessons ?? []).flatMap((l) => l.blocks ?? []), targets = /* @__PURE__ */ new Map();
  for (let block of blocks) {
    let id = block.check?.id;
    if (advancedCheckPatches4.some((x) => x.id === id)) {
      if (targets.has(id)) throw new Error("Duplicate advanced check: " + id);
      targets.set(id, block);
    }
  }
  for (let patch of advancedCheckPatches4) {
    let block = targets.get(patch.id);
    if (!block) throw new Error("Missing advanced check: " + patch.id);
    if (block.check.objective !== patch.objective) throw new Error("Objective drift: " + patch.id);
  }
  for (let patch of advancedCheckPatches4) targets.get(patch.id).check = structuredClone(patch);
  return course3;
}

// course-data.mjs
var { extensionModules: extensionModules2, extensionSources: extensionSources2, extensionGlossary: extensionGlossary2 } = content_extension_exports, routes = extensionRoutes ?? [], foundations = applyCheckPatches(structuredClone(course)), replacements = new Map(extensionModules2.map((module) => [module.id, module]));
if (replacements.size !== extensionModules2.length) throw new Error("Extension module IDs must be unique.");
for (let id of replacements.keys()) {
  let original = foundations.modules.find((module) => module.id === id);
  if (original && original.status !== "planned") throw new Error(`Extension ${id} cannot replace an available foundation.`);
  if (!original && !["m15", "m16"].includes(id)) throw new Error(`Unrecognized added module ${id}.`);
}
var draftCourse = structuredClone({ ...foundations, intro: "Start with circuits and state, then work through timing, memory and software interfaces. Each module is marked available or planned. Choose the foundations you need; navigation stays open throughout.", modules: [...foundations.modules.map((module) => replacements.get(module.id) ?? module), ...extensionModules2.filter((module) => !foundations.modules.some((original) => original.id === module.id))] }), course2 = applyM15M16CheckPatches(applyM12M14CheckPatches(applyM09M11CheckPatches(applyAdvancedCheckPatches(draftCourse)))), sourceMap = new Map(sources.map((source) => [source.id, source]));
for (let source of extensionSources2) {
  if (sourceMap.has(source.id) && sourceMap.get(source.id).url !== source.url) throw new Error(`Source ${source.id} has conflicting URLs.`);
  sourceMap.has(source.id) || sourceMap.set(source.id, source);
}
var sources2 = [...sourceMap.values()], glossaryMap = new Map(glossary.map((entry) => [entry.term, entry]));
for (let entry of extensionGlossary2) glossaryMap.has(entry.term) || glossaryMap.set(entry.term, entry);
var glossary2 = [...glossaryMap.values()];

// model.mjs
var MODEL_VERSION = "recorder-1", DEFAULT_CONFIG = Object.freeze({ triggerAt: 2, eventEvery: 2, drainEvery: 6, depth: 2, duration: 10 }), bounds = { triggerAt: [1, 260], eventEvery: [1, 16], drainEvery: [0, 32], depth: [1, 16], duration: [1, 80] };
function validateConfig(input) {
  let config = {};
  for (let [key, [min, max]] of Object.entries(bounds)) {
    let value = Number(input[key]);
    if (!Number.isInteger(value) || value < min || value > max) throw new Error(`${key} must be an integer from ${min} to ${max}.`);
    config[key] = value;
  }
  return config;
}
function createRecorder(input = DEFAULT_CONFIG) {
  return { version: MODEL_VERSION, config: validateConfig(input), tick: 0, status: "armed", queue: [], received: [], dropped: [], attempted: 0, trace: [] };
}
function stepRecorder(previous) {
  if (previous.tick >= 4096) throw new Error("This teaching trace is limited to 4096 edges. Start a new experiment.");
  let state2 = structuredClone(previous), c = state2.config, tick = ++state2.tick, row = { tick, timestamp: tick % 256, pulse: tick % c.eventEvery === 0, gate: tick >= c.triggerAt, triggered: tick === c.triggerAt, captured: null, drained: null, dropped: null };
  c.drainEvery > 0 && tick % c.drainEvery === 0 && state2.queue.length && (row.drained = state2.queue.shift(), state2.received.push({ ...row.drained, receivedAt: tick }));
  let capturing = tick >= c.triggerAt && tick < c.triggerAt + c.duration;
  return capturing && row.pulse && capture(state2, row), state2.status = tick < c.triggerAt ? "armed" : capturing && tick < c.triggerAt + c.duration - 1 ? "capturing" : "stopped", row.occupancy = state2.queue.length, row.status = state2.status, state2.trace.push(row), state2;
}
function capture(state2, row) {
  let event = { seq: state2.attempted++, tick: row.tick, timestamp: row.timestamp, value: 1 };
  if (state2.queue.length >= state2.config.depth) {
    row.dropped = event, state2.dropped.push(event);
    return;
  }
  row.captured = event, state2.queue.push(event);
}
function runRecorder(state2, ticks) {
  if (!Number.isInteger(ticks) || ticks < 0 || ticks > 4096 - state2.tick) throw new Error("Invalid number of edges.");
  let next = state2;
  for (let i = 0; i < ticks; i++) next = stepRecorder(next);
  return next;
}
function runCapture(config) {
  let state2 = createRecorder(config);
  return runRecorder(state2, state2.config.triggerAt + state2.config.duration - 1);
}
function summary(state2) {
  return { firstTick: state2.trace.find((row) => row.captured || row.dropped)?.tick ?? null, attempted: state2.attempted, dropped: state2.dropped.length, queued: state2.queue.length, received: state2.received.length };
}
var exercises = [
  {
    id: "time-wrap",
    version: "1",
    objective: "timestamp",
    question: "An 8-bit timestamp reads 250 for one event and 6 for the next. You know less than 256 ticks elapsed. How many ticks apart are they?",
    unit: "ticks",
    answer: 12,
    reason: "The counter wraps after 255: (6 − 250 + 256) mod 256 = 12 ticks. Without the less-than-256 bound, the timestamps alone are ambiguous.",
    hints: ["An 8-bit counter has 256 states, including zero.", "Count from 250 up to the wrap, then from zero to 6.", "Use (later − earlier + 256) modulo 256."]
  },
  {
    id: "burst",
    version: "1",
    objective: "buffer",
    question: "A camera controller emits 7 event records before the host can read any. The FIFO already holds 2 records. What is the smallest total FIFO capacity that keeps all records?",
    unit: "records",
    answer: 9,
    reason: "The FIFO must hold its 2 existing records plus all 7 arrivals: 9 records. This covers a finite burst; a larger FIFO cannot fix a permanent rate mismatch.",
    hints: ["No records leave during this burst.", "Count the records already waiting as well as the new ones.", "Required capacity = existing records + arrivals − departures."]
  },
  {
    id: "transfer",
    version: "1",
    objective: "handshake",
    question: "A downstream module keeps ready low for 4 edges. The source has one pending record and follows ready/valid rules. How many transfers occur during those 4 edges?",
    unit: "transfers",
    answer: 0,
    reason: "A transfer needs ready AND valid on the same edge. Valid can remain high with stable data while ready is low; waiting does not create a transfer.",
    hints: ["Valid means a record is offered, not accepted.", "Acceptance requires both ends to agree on the same edge.", "Check ready AND valid on each of the four edges."]
  }
];
function gradeExercise(id, raw) {
  let item = exercises.find((x) => x.id === id);
  if (!item) throw new Error("Unknown exercise.");
  if (String(raw).trim() === "" || !Number.isFinite(Number(raw))) throw new Error("Enter a number before checking.");
  return { correct: Number(raw) === item.answer, expected: item.answer, unit: item.unit, reason: item.reason };
}

// storage.mjs
var STORAGE_KEY = "ftl-software-to-silicon-v1";
function validateRecord(record, legacy = !1) {
  if (!record || typeof record != "object" || Array.isArray(record)) throw new Error("An attempt must be an object.");
  if ((!legacy || record.id !== void 0) && (typeof record.id != "string" || !record.id.trim())) throw new Error("An attempt ID must be a nonempty string.");
  if ((!legacy || record.order !== void 0) && (!Number.isSafeInteger(record.order) || record.order < 0)) throw new Error("An attempt order must be a nonnegative safe integer.");
}
function createJournal(storage2, key = STORAGE_KEY) {
  let prefix = `${key}:entry:`, records = [], fault = null, recovery = [];
  function read() {
    let legacy = [], entries = [], firstError = null, failed = (error, storedKey, raw) => {
      firstError ??= error, recovery.some((item) => item.key === storedKey && item.raw === raw) || recovery.push({ key: storedKey, raw });
    }, legacyRaw = storage2.getItem(key);
    if (legacyRaw !== null)
      try {
        let old = JSON.parse(legacyRaw);
        if (old?.version !== 1 || !Array.isArray(old.records)) throw new Error("Saved record has an unsupported format.");
        for (let record of old.records)
          try {
            validateRecord(record, !0), legacy.push(record);
          } catch (error) {
            failed(error, key, legacyRaw);
          }
      } catch (error) {
        failed(error, key, legacyRaw);
      }
    for (let i = 0; i < storage2.length; i++) {
      let storedKey = storage2.key(i);
      if (!storedKey?.startsWith(prefix)) continue;
      let raw = storage2.getItem(storedKey);
      try {
        let saved = JSON.parse(raw);
        if (saved?.version !== 1) throw new Error("An attempt has an unsupported format.");
        validateRecord(saved.record), entries.push(saved.record);
      } catch (error) {
        failed(error, storedKey, raw);
      }
    }
    if (entries.sort((a, b) => a.order - b.order || a.id.localeCompare(b.id)), records = [...legacy, ...entries], firstError) throw firstError;
    return records;
  }
  try {
    read();
  } catch (error) {
    fault = error;
  }
  return {
    get fault() {
      return fault;
    },
    get records() {
      if (!fault)
        try {
          read();
        } catch (error) {
          fault = error;
        }
      return structuredClone(records);
    },
    append(record) {
      if (fault) throw new Error("Storage is unavailable or unreadable. Existing data has not been replaced. Export or copy your work before retrying.");
      let current;
      try {
        current = read();
      } catch (error) {
        throw fault = error, new Error("Existing data could not be read. Nothing was submitted. Export your record before retrying.");
      }
      let order = Math.max(Date.now(), ...current.map((entry2) => (entry2.order ?? 0) + 1)), entry = { ...structuredClone(record), id: crypto.randomUUID(), order, recordedAt: (/* @__PURE__ */ new Date()).toISOString() };
      try {
        storage2.setItem(`${prefix}${entry.id}`, JSON.stringify({ version: 1, record: entry }));
      } catch {
        throw new Error("This attempt could not be saved. Nothing was submitted. Export your existing record and copy this answer before leaving.");
      }
      return records = [...current, entry], structuredClone(entry);
    },
    export() {
      if (!fault)
        try {
          read();
        } catch (error) {
          fault = error;
        }
      return JSON.stringify({ course: "from-software-to-silicon", version: 1, records, ...fault ? { recovery, recoveryError: String(fault) } : {} }, null, 2);
    }
  };
}

// <stdin>
var $ = (id) => document.getElementById(id), esc = (text) => String(text ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;"), sourceLink = (id) => {
  let source = sources2.find((s) => s.id === id);
  return source ? `<a href="${esc(source.url)}" target="_blank" rel="noreferrer">${esc(source.title)}</a>` : "";
}, storage;
try {
  storage = localStorage;
} catch {
  storage = { getItem() {
    throw new Error("Storage unavailable");
  } };
}
var journal = createJournal(storage), state = null, prediction = null, snapshots = [], resultSaved = !1, assistance = /* @__PURE__ */ new Map();
for (let record of journal.records.filter((record2) => record2.type === "hint")) assistance.set(record.item, Math.max(assistance.get(record.item) ?? 0, record.level));
var LESSON_RESPONSE_VERSION = "1", lessonDrafts = /* @__PURE__ */ new Map(), mountedVisuals = [], visualLibrary = null;
try {
  visualLibrary = await Promise.resolve().then(() => (init_visual_lab(), visual_lab_exports));
} catch {
}
function save(record) {
  try {
    let saved = journal.append(record);
    return $("save-status").textContent = "Saved in this browser. Export to keep a portable copy.", $("save-status").classList.remove("error"), renderHistory(), saved;
  } catch (error) {
    return $("save-status").textContent = error.message, $("save-status").classList.add("error"), null;
  }
}
function download(name, text) {
  let url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  Object.assign(document.createElement("a"), { href: url, download: name }).click(), setTimeout(() => URL.revokeObjectURL(url), 1e3);
}
function renderHistory() {
  let records = journal.records;
  $("history").innerHTML = records.length ? `<p>${records.length} saved records. First answers, hints, experiments and revisions remain separate.</p><ol>${records.map((r) => `<li><strong>${esc(r.type)}</strong> · ${esc(r.recordedAt)}${r.question ? `<p>${esc(r.question)}</p>` : ""}${r.answer !== void 0 ? `<p>Your answer: ${esc(typeof r.answer == "object" ? JSON.stringify(r.answer) : r.answer)}</p>` : ""}${r.result ? `<p>Result: ${esc(JSON.stringify(r.result))}</p>` : ""}</li>`).join("")}</ol>` : "<p>No saved attempts yet.</p>";
}
var availableLessons = course2.modules.flatMap((module) => module.status === "available" ? (module.lessons ?? []).map((lesson) => ({ ...lesson, moduleTitle: module.title, difficulty: module.difficulty ?? (Number(module.id.slice(1)) <= 5 ? "foundation" : "intermediate") })) : []);
function showLesson(id) {
  let lesson = availableLessons.find((item) => item.id === id) ?? availableLessons[0];
  if (!lesson) {
    $("lesson-content").textContent = "The first lesson is being prepared.";
    return;
  }
  mountedVisuals.forEach((visual) => visual.destroy?.()), mountedVisuals = [], $("lesson-nav").innerHTML = availableLessons.map((item, index) => `<a href="#lesson-${esc(item.id)}" ${item.id === lesson.id ? 'aria-current="page"' : ""}><span>${String(index + 1).padStart(2, "0")}</span> ${esc(item.title)}</a>`).join(""), $("lesson-content").innerHTML = `<p class="eyebrow">${esc(lesson.difficulty)} · LESSON ${availableLessons.indexOf(lesson) + 1} / ${availableLessons.length} · ${esc(lesson.minutes ?? "5–7")} MIN ESTIMATED WITH PRACTICE</p><h2 tabindex="-1">${esc(lesson.title)}</h2>${lesson.primer?.length ? `<section class="teaching-block lesson-primer" aria-label="Start here">${lesson.primer.map((p) => `<p>${esc(p)}</p>`).join("")}</section>` : ""}<p class="lesson-goal">${esc(lesson.goal)}</p>${lesson.blocks.map((block, i) => blockMarkup(block, lesson.id, i)).join("")}${lessonChallengeMarkup(lesson)}<div class="lesson-footer"><a class="button" href="${availableLessons.indexOf(lesson) + 1 < availableLessons.length ? "#lesson-" + availableLessons[availableLessons.indexOf(lesson) + 1].id : "#lab"}">${availableLessons.indexOf(lesson) + 1 < availableLessons.length ? "Next lesson →" : "Try the signal experiment →"}</a></div>`, lesson.blocks.forEach((block, i) => bindBlock(block, lesson.id, i)), bindLessonChallenge(lesson);
}
function revealLesson() {
  let heading2 = $("lesson-content").querySelector("h2");
  heading2 && (heading2.focus({ preventScroll: !0 }), heading2.scrollIntoView({ block: "start", behavior: "instant" }));
}
function lessonChallenge(lesson) {
  return lesson.blocks.flatMap((block) => block.body).find((paragraph) => paragraph.startsWith("Challenge:"));
}
function matchesLessonResponse(record, lessonId, question) {
  return record.type === "lesson-response" && record.lesson === lessonId && record.version === LESSON_RESPONSE_VERSION && record.question === question;
}
function lessonDraftKey(lesson, question) {
  return JSON.stringify([lesson.id, LESSON_RESPONSE_VERSION, question]);
}
function lessonChallengeMarkup(lesson) {
  let question = lessonChallenge(lesson);
  if (!question) return "";
  let prior = journal.records.filter((record) => matchesLessonResponse(record, lesson.id, question)).at(-1), answer = lessonDrafts.get(lessonDraftKey(lesson, question)) ?? prior?.answer ?? "";
  return `<form class="practice-card" id="lesson-challenge"><p class="eyebrow">DESIGN CHALLENGE · UNGRADED</p><h3>Keep your design argument.</h3><p>${esc(question)}</p><label class="field">Your trace, design and assumptions<textarea name="response" rows="6" required>${esc(answer)}</textarea></label><label><input type="checkbox" name="reference"> I used a worked answer or other assistance for this response.</label><button>Save design response</button><p class="feedback" role="status"></p><p class="fine">Saved answers remain editable. Revisions keep the original; this page does not grade your design.</p></form>`;
}
function bindLessonChallenge(lesson) {
  let question = lessonChallenge(lesson);
  if (!question) return;
  let form = $("lesson-challenge");
  form.elements.response.addEventListener("input", (event) => lessonDrafts.set(lessonDraftKey(lesson, question), event.target.value)), form.addEventListener("submit", (event) => {
    event.preventDefault();
    let answer = form.elements.response.value.trim();
    if (!answer) return;
    let prior = journal.records.filter((record) => matchesLessonResponse(record, lesson.id, question)).at(-1), referenceUsed = form.elements.reference.checked, saved = save({ type: "lesson-response", lesson: lesson.id, version: LESSON_RESPONSE_VERSION, question, answer, assisted: referenceUsed || !!prior, referenceUsed, revises: prior?.id ?? null, graded: !1 });
    form.querySelector(".feedback").textContent = saved ? "Design response saved for review. No automatic grade was assigned." : "Your response was not saved. The text remains editable; copy it before leaving.";
  });
}
function blockMarkup(block, lessonId, index) {
  let key = `${lessonId}-${index}`, body = Array.isArray(block.body) ? block.body : [block.body].filter(Boolean);
  return `<section class="teaching-block"><h3>${esc(block.heading)}</h3>${body.map((p) => `<p>${esc(p)}</p>`).join("")}${block.code ? `<pre tabindex="0" aria-label="${esc(block.language ?? "Code")} example"><code>${esc(block.code)}</code></pre>` : ""}${block.table ? renderTable(block.table) : ""}${block.figure ? `<figure><div class="embedded-visual" id="visual-${esc(key)}">${visualLibrary ? "" : '<p class="callout">The interactive diagram could not load. The explanation remains available above. Reload to try the controls again.</p>'}</div><figcaption>${esc(block.figure.caption)}${block.figure.type === "connection" ? "" : " Guided practice; the worked explanation remains available."}</figcaption></figure>` : ""}${block.check ? `<form class="practice-card inline-check" id="check-${esc(key)}"><fieldset><legend>${esc(block.check.question)}</legend>${block.check.options.map((option, n) => `<label><input type="radio" name="answer" value="${n}" required> ${esc(option)}</label>`).join("")}</fieldset><button>Check answer</button><p class="feedback" role="status"></p></form>` : ""}${block.sourceIds?.length ? `<p class="source-note">Read more: ${block.sourceIds.map(sourceLink).filter(Boolean).join(" · ")}</p>` : ""}</section>`;
}
function renderTable(table) {
  return `<div class="table-wrap" tabindex="0"><table><caption>${esc(table.caption)}</caption><thead><tr>${table.columns.map((column) => `<th scope="col">${esc(column)}</th>`).join("")}</tr></thead><tbody>${table.rows.map((row) => `<tr>${row.map((value) => `<td>${esc(value)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}
function bindBlock(block, lessonId, index) {
  let key = `${lessonId}-${index}`;
  if (block.figure && visualLibrary) {
    let element = $(`visual-${key}`);
    try {
      mountedVisuals.push(visualLibrary.mountFpgaVisual(element, { kind: block.figure.type, onEvent: (event) => {
        let assisted = event.type === "visual-prediction";
        return !!save({ type: "visual-experiment", lesson: lessonId, model: block.figure.type, assisted, context: "Guided lesson experiment; worked explanations remain visible.", event });
      } }));
    } catch {
      element.textContent = "This interactive diagram is unavailable. Use the explanation and worked table above; reload to try again.", element.classList.add("callout");
    }
  }
  if (!block.check) return;
  let form = $(`check-${key}`);
  form.addEventListener("change", () => {
    form.querySelector(".feedback").textContent = "";
  }), form.addEventListener("submit", (event) => {
    event.preventDefault();
    let answer = Number(new FormData(form).get("answer")), correct = answer === block.check.answerIndex, item = block.check.id ?? key, assisted = journal.records.some((record) => record.type === "lesson-check" && record.item === item);
    if (!save({ type: "lesson-check", lesson: lessonId, item, version: block.check.version ?? "1", objective: block.check.objective ?? null, question: block.check.question, options: block.check.options, answer, assisted, result: { correct } })) {
      form.querySelector(".feedback").textContent = "This answer was not saved. See the storage message above; your input remains editable.";
      return;
    }
    let feedback2 = form.querySelector(".feedback"), reason = block.check.feedback[answer] ?? block.check.feedback.join(" ");
    if (feedback2.textContent = `${correct ? "Your selected answer matches. " : "Reconsider this case. "}${reason}`, /repair R\d/.test(reason)) {
      let link = document.createElement("a");
      link.href = "./repair-workbook.md", link.download = "silicon-repair-workbook.md", link.textContent = " Download the fresh repair cases.", feedback2.append(link);
    }
  });
}
function renderCourse() {
  $("course-intro").textContent = course2.intro, $("route-options").hidden = routes.length === 0, $("route-cards").innerHTML = routes.map((route) => `<article class="route-card"><p class="eyebrow">ABOUT ${esc(route.minutes)} MINUTES · ESTIMATE</p><h4>${esc(route.title)}</h4><p>${esc(route.outcome)}</p><details><summary>See this route’s activities</summary><ol>${route.steps.map((step) => `<li><a href="#lesson-${esc(step.lessonId)}">${esc(step.label)}</a><p>${esc(step.activity)}</p></li>`).join("")}</ol></details></article>`).join("");
  let available = course2.modules.filter((module) => module.status === "available").length, planned2 = course2.modules.length - available;
  $("roadmap-intro").textContent = `${available} modules are available${planned2 ? `; ${planned2} remain planned` : ""}. Each includes explanations and checks. The browser experiments are conceptual; physical projects are optional companions.`, $("modules").innerHTML = course2.modules.map((module, i) => `<article id="module-${esc(module.id)}" class="module-card ${module.status === "available" ? "" : "planned"}"><p class="eyebrow">${String(i + 1).padStart(2, "0")} / ${module.status === "available" ? "AVAILABLE" : "PLANNED"}</p><h3>${esc(module.title)}</h3><p>${esc(module.summary)}</p>${module.status === "available" ? `<ul>${module.lessons.map((lesson) => `<li><a href="#lesson-${esc(lesson.id)}">${esc(lesson.title)}</a></li>`).join("")}</ul>` : `<details><summary>Read the module plan</summary>${module.lessons.map((lesson) => `<p><strong>Planned outcome:</strong> ${esc(lesson.goal)}</p>${lesson.blocks.flatMap((block) => block.body).map((p) => `<p>${esc(p)}</p>`).join("")}`).join("")}</details>`}</article>`).join(""), $("sources").innerHTML = sources2.map((source) => `<li><a href="${esc(source.url)}" target="_blank" rel="noreferrer">${esc(source.title)}</a><p>${esc(source.note)}</p></li>`).join(""), $("glossary").innerHTML = glossary2.map((item) => `<dt>${esc(item.term)}</dt><dd>${esc(item.definition)}</dd>`).join(""), showLesson(location.hash.startsWith("#lesson-") ? location.hash.slice(8) : null), renderHistory();
}
function configFromForm() {
  let form = new FormData($("prediction-form"));
  return validateConfig(Object.fromEntries(Object.keys(DEFAULT_CONFIG).map((key) => [key, form.get(key)])));
}
$("prediction-form").addEventListener("submit", (event) => {
  event.preventDefault();
  try {
    let config = configFromForm(), data = new FormData(event.currentTarget), answer = Object.fromEntries(["firstTick", "attempted", "dropped"].map((key) => [key, Number(data.get(key))])), priorExposure = journal.records.some((record) => ["experiment-result", "experiment-observation"].includes(record.type) && JSON.stringify(record.config) === JSON.stringify(config)), entry = save({ type: "prediction", version: MODEL_VERSION, question: "Predict first event tick, attempted events and dropped events at the end of this capture window; use 0 if no event.", config, answer, assisted: priorExposure, priorResultViewed: priorExposure });
    if (!entry) return;
    prediction = entry, state = createRecorder(config), snapshots = [state], resultSaved = !1, event.currentTarget.querySelectorAll("input,button").forEach((input) => {
      input.disabled = !0;
    }), $("prediction-message").textContent = `Prediction saved: first ${answer.firstTick}, attempted ${answer.attempted}, dropped ${answer.dropped}. Now step or run the model.`, renderRecorder(state);
  } catch (error) {
    $("prediction-message").textContent = error.message;
  }
});
function advance(count) {
  if (state && !(count > 0 && state.tick === 0 && !save({ type: "experiment-observation", predictionId: prediction.id, config: state.config, version: MODEL_VERSION })))
    try {
      for (let i = 0; i < count; i++)
        state = stepRecorder(state), snapshots.push(state);
      renderRecorder(state), state.status === "stopped" && !resultSaved && recordResult();
    } catch (error) {
      $("run-note").textContent = error.message;
    }
}
function recordResult() {
  let atStop = runCapture(state.config), result = summary(atStop), correct = ["firstTick", "attempted", "dropped"].every((key) => prediction.answer[key] === (result[key] ?? 0));
  save({ type: "experiment-result", predictionId: prediction.id, version: MODEL_VERSION, config: state.config, result, correct }) && (resultSaved = !0, $("capture-feedback").textContent = `${correct ? "Your prediction matches this model." : "Compare your prediction with the model."} At capture end: first event ${result.firstTick ?? "none"}, ${result.attempted} attempted, ${result.dropped} dropped. ${result.received} reached the host and ${result.queued} remain queued. Attempted = received + queued + dropped. Read-before-write frees a slot only on a scheduled read edge.`);
}
function renderRecorder(shown) {
  let data = summary(shown);
  $("lab-state").textContent = `${shown.status.toUpperCase()} · TICK ${shown.tick}`, $("metrics").innerHTML = [["Tick", shown.tick], ["Attempted", data.attempted], ["Dropped", data.dropped], ["Received", data.received]].map(([label, value]) => `<div class="metric"><span>${label}</span><strong>${value}</strong></div>`).join(""), $("waveform").innerHTML = waveform(shown), $("fifo").innerHTML = `<p>FIFO · oldest → newest · ${shown.queue.length}/${shown.config.depth} records</p>${Array.from({ length: shown.config.depth }, (_, i) => `<div class="fifo-slot ${shown.queue[i] ? "" : "empty"}">${shown.queue[i] ? `seq ${shown.queue[i].seq}<small>stamp ${shown.queue[i].timestamp}</small>` : "empty"}</div>`).join("")}`, $("event-log").innerHTML = shown.trace.map((row) => `<tr><td>${row.tick}</td><td>${row.timestamp}</td><td>${[row.triggered ? "trigger" : "", row.drained ? `read seq ${row.drained.seq}` : "", row.captured ? `store seq ${row.captured.seq}` : "", row.dropped ? `DROP seq ${row.dropped.seq}` : ""].filter(Boolean).join("; ") || "—"}</td><td>${row.occupancy}</td></tr>`).join(""), $("step").disabled = state.tick >= 4096, $("run").disabled = state.status === "stopped", $("drain").disabled = state.status !== "stopped" || !state.queue.length || state.config.drainEvery === 0, $("run-note").textContent = shown.status === "stopped" ? "Capture stopped. The host may still read pending records. Use the slider to inspect earlier edges." : "Each step updates the model once. Run advances only to the end of the capture window.", $("scrub-label").hidden = !1, $("scrub").max = state.tick, $("scrub").value = shown.tick, $("scrub-value").textContent = `tick ${shown.tick} of ${state.tick}`;
}
function waveform(shown) {
  let rows = shown.trace.slice(-32);
  if (!rows.length) return "<p>Armed at tick 0. Step to process the first edge.</p>";
  let labels = [["pulse", "Source pulse"], ["gate", "Trigger gate"], ["captured", "Stored"], ["drained", "Host read"], ["dropped", "Dropped"]], left = 122, cell = 18, tracks = labels.map(([key, label], lane) => {
    let baseline = 43 + lane * 30, points = rows.map((row, i) => `${left + i * cell},${baseline - (row[key] ? 15 : 0)} ${left + (i + 1) * cell},${baseline - (row[key] ? 15 : 0)}`).join(" ");
    return `<text x="6" y="${baseline}" fill="currentColor" font-size="11">${label}</text><polyline points="${points}" fill="none" stroke="${key === "dropped" ? "#fca88c" : "#b9e9c7"}" stroke-width="2"/>`;
  }).join("");
  return `<svg class="waveform" viewBox="0 0 720 205" role="img" aria-label="Waveform through tick ${shown.tick}. Source pulses, trigger gate, stored events, host reads and drops. Exact actions are available in the event log below.">${rows.filter((_, i) => i % 4 === 0).map((row) => `<text x="${left + rows.indexOf(row) * cell}" y="191" fill="currentColor" font-size="10">${row.tick}</text>`).join("")}${tracks}<text x="6" y="191" fill="currentColor" font-size="11">tick →</text></svg>`;
}
function renderExercises() {
  $("exercises").innerHTML = exercises.map((item) => `<form class="practice-card" id="exercise-${item.id}"><p class="eyebrow">${esc(item.objective)}</p><h3>${esc(item.question)}</h3><label class="field">Your answer (${item.unit}; exact integer)<input name="answer" type="number" step="1" required></label><button>Check answer</button><button type="button" class="hint-button">Show next hint</button><p class="hint" role="status"></p><p class="feedback" role="status"></p></form>`).join(""), exercises.forEach((item) => {
    let form = $(`exercise-${item.id}`);
    form.addEventListener("input", () => {
      form.querySelector(".feedback").textContent = "";
    });
    let savedLevel = assistance.get(item.id) ?? 0;
    savedLevel && (form.querySelector(".hint").textContent = `Previously opened hints: ${item.hints.slice(0, savedLevel).join(" ")}`), form.querySelector(".hint-button").addEventListener("click", () => {
      let count = assistance.get(item.id) ?? 0;
      if (count === 2 && !journal.records.some((record) => record.type === "exercise" && record.item === item.id)) {
        form.querySelector(".hint").textContent = "Try an answer before opening the final hint. Your first attempt will remain saved.";
        return;
      }
      if (count >= item.hints.length) {
        form.querySelector(".hint").textContent = item.hints.join(" ");
        return;
      }
      save({ type: "hint", item: item.id, version: item.version, level: count + 1, content: item.hints[count] }) && (assistance.set(item.id, count + 1), form.querySelector(".hint").textContent = `Hint ${count + 1}: ${item.hints[count]}`);
    }), form.addEventListener("submit", (event) => {
      event.preventDefault();
      let answer = new FormData(form).get("answer"), result = gradeExercise(item.id, answer), assisted = (assistance.get(item.id) ?? 0) > 0 || journal.records.some((record) => record.type === "exercise" && record.item === item.id);
      if (!save({ type: "exercise", item: item.id, version: item.version, question: item.question, answer, assisted, hintLevel: assistance.get(item.id) ?? 0, result })) {
        form.querySelector(".feedback").textContent = "This answer was not saved. Your input remains editable; export existing work before leaving.";
        return;
      }
      form.querySelector(".feedback").textContent = `${result.correct ? "Matches the reference." : `Reference answer: ${result.expected} ${result.unit}.`} ${result.reason} Your original answer remains in the record.`;
    });
  });
}
$("step").addEventListener("click", () => advance(1));
$("run").addEventListener("click", () => advance(Math.max(0, state.config.triggerAt + state.config.duration - 1 - state.tick)));
$("drain").addEventListener("click", () => advance(state.queue.length * state.config.drainEvery));
$("scrub").addEventListener("input", (event) => renderRecorder(snapshots[Number(event.target.value)]));
$("new-run").addEventListener("click", () => {
  state = null, prediction = null, snapshots = [], $("prediction-form").querySelectorAll("input,button").forEach((input) => {
    input.disabled = !1;
  }), $("prediction-message").textContent = "Previous attempts stay saved. Change one setting and make a new prediction.", $("capture-feedback").textContent = "", $("waveform").innerHTML = "<p>Make a new prediction before running.</p>", $("fifo").innerHTML = "", $("event-log").innerHTML = "", $("metrics").innerHTML = ["Tick", "Attempted", "Dropped", "Received"].map((label) => `<div class="metric"><span>${label}</span><strong>—</strong></div>`).join(""), $("lab-state").textContent = "AWAITING PREDICTION", $("run-note").textContent = "The waveform and result appear after you commit. A prediction is a hypothesis, not a score.", ["step", "run", "drain"].forEach((id) => {
    $(id).disabled = !0;
  }), $("scrub-label").hidden = !0;
});
$("save-explanation").addEventListener("click", () => {
  let answer = $("explanation").value.trim();
  if (!answer) {
    $("save-status").textContent = "Write an explanation before saving.";
    return;
  }
  save({ type: "explanation", question: "Explain an event tick and its queue state. What would preserve the missing records?", answer, predictionId: prediction?.id ?? null, config: state?.config ?? null, graded: !1 });
});
$("export").addEventListener("click", () => download("software-to-silicon-work.json", journal.export()));
$("export-trace").addEventListener("click", () => {
  if (!state) {
    $("save-status").textContent = "Run an experiment first to export a trace.";
    return;
  }
  download("conceptual-recorder-trace.json", JSON.stringify({ evidence: "conceptual JavaScript simulation; not HDL or board verification", model: MODEL_VERSION, prediction, state }, null, 2));
});
window.addEventListener("hashchange", () => {
  location.hash.startsWith("#lesson-") && (showLesson(location.hash.slice(8)), revealLesson());
});
document.addEventListener("click", (event) => {
  let link = event.target.closest?.('a[href^="#lesson-"]');
  !link || link.getAttribute("href") !== location.hash || (event.preventDefault(), revealLesson());
});
$("lesson-nav").addEventListener("focusin", (event) => {
  event.target.matches("a:focus-visible") && event.target.scrollIntoView({ block: "nearest", inline: "center", behavior: "instant" });
});
renderCourse();
location.hash.startsWith("#lesson-") && revealLesson();
renderExercises();
journal.fault && ($("save-status").textContent = "Saved data could not be read. Nothing has been replaced. Export includes raw recovery data; submissions are paused.");
async function renderWorkbook() {
  try {
    let items = [{ id: "f1-complete", lessonId: "circuit-and-host", objective: "FSC-01", kind: "completion", title: "Complete a capture trace", prompt: "Reset the conceptual recorder. Set triggerAt=3, duration=7, eventEvery=2, drainEvery=0 and depth=2. Before running, write the first capture tick, all attempted capture ticks, the final queue sequence numbers, and the number of drops. Then step through tick 9 and compare.", version: "2", hints: [{ text: "Find the inclusive capture window first. This separates trigger timing from event timing.", unlock: "on-request" }, { text: "List eventEvery multiples inside that window, then put them into the two slots in order. This separates attempts from accepted records.", unlock: "on-request" }, { text: "Sibling case: window 5–8, events every 3, depth 1 and no reads has one attempt at tick 6 and retains sequence 0. Intersect the window and event schedule in the same way.", unlock: "after-committed-attempt" }] }, { id: "f1-account", lessonId: "circuit-and-host", objective: "FSC-01", kind: "practice", title: "Find a missing suffix", prompt: "Under the recorder contract, sequence numbers start at 0 and count every attempted capture. A completed run reports attempted=6, dropped=2 and four received records numbered 0,1,2,3. The queue is empty, with no reset, wrap or losses outside the FIFO. A reader calls this a complete capture because no sequence gap is visible. Explain the error and identify the missing attempt numbers.", version: "2", hints: [{ text: "Separate attempted, accepted and delivered counts. Consecutive received numbers describe only the records that arrived.", unlock: "on-request" }, { text: "A gap needs a later number after a missing number. Check whether the final counters allow attempts after the last received record.", unlock: "on-request" }, { text: "Sibling run: four attempts, one drop, received 0,1,2 and an empty queue can have lost final attempt 3. This leaves no internal gap to display.", unlock: "after-committed-attempt" }] }, { id: "f1-transfer", lessonId: "circuit-and-host", objective: "FSC-02", kind: "transfer", title: "Preserve a player’s rhythm", prompt: "A DIY drum controller receives clean pad-edge signals at ticks 11 and 16. Its queue has room for both, but its browser pauses and receives the records at ticks 31 and 32. All times use one model clock, with no wrap or loss. Design where to attach timestamps, where to edit drum names, and what fields the controller sends. Give the original edge spacing and explain why replaying the arrival spacing changes the rhythm.", version: "2", hints: [] }, { id: "f2-table", lessonId: "bits-and-decisions", objective: "FSC-04", kind: "completion", title: "Finish a control predicate", prompt: "An alarm should be active when enabled=1 and at least one of empty or clock_missing is 1. Write the output for input rows (enabled,empty,clock_missing): 000,001,010,011,100,101,110,111. Then write the Boolean expression. Treat clock_missing as an already supplied input.", version: "2", hints: [{ text: "Evaluate the enabled=0 rows first. One false input to the final AND forces the alarm low.", unlock: "on-request" }, { text: "For enabled=1 rows, evaluate empty OR clock_missing. This isolates the inner condition before combining it with enabled.", unlock: "on-request" }, { text: "Sibling rule enabled AND fault gives 0,0,0,1 for inputs 00,01,10,11. The last AND works the same way when its second input is a combined fault.", unlock: "after-committed-attempt" }] }, { id: "f2-width", lessonId: "bits-and-decisions", objective: "FSC-06", kind: "practice", title: "Specify the spare codes", prompt: "A palette has 25 entries numbered 0–24. Choose the smallest unsigned binary index width. Name the unused codes and propose deterministic behavior if the host sends one.", version: "2", hints: [{ text: "N bits provide 2^N different patterns. You need a pattern for each entry, including entry zero.", unlock: "on-request" }, { text: "Find the smallest power of two at least 25, then compare its highest code with entry 24. This distinguishes entry count from maximum index.", unlock: "on-request" }, { text: "Sibling palette: ten entries numbered 0–9 need four bits; 10–15 are spare. A reject-and-report rule makes those spare codes deterministic.", unlock: "after-committed-attempt" }] }, { id: "f2-transfer", lessonId: "bits-and-decisions", objective: "FSC-06", kind: "transfer", title: "Two fields, one bit pattern", prompt: "A packet contains two bytes, both 11110110. The first is defined as signed two’s-complement audio; the second is an unsigned status bitmask. A host library decodes both as signed integers and calls this a simplification. Explain the problem and give the intended numeric interpretations.", version: "1", hints: [] }, { id: "f3-edges", lessonId: "clocks-and-state", objective: "FSC-07", kind: "completion", title: "Keep old and new columns", prompt: "Use the lesson’s count/captured RTL. Start at count=7,captured=3. Apply three edges with (reset,event_present) = (0,0),(0,1),(1,1). Write both stored values after each edge.", version: "2", hints: [{ text: "Keep old and next columns. Every right-hand side on one edge reads the old column.", unlock: "on-request" }, { text: "Handle reset before the normal update; otherwise update count and capture only when event_present is high. This follows the branches in the RTL.", unlock: "on-request" }, { text: "Sibling edge: old count=2,captured=9 with reset=0,event_present=1 produces count=3,captured=2. The capture uses old count, not the new 3.", unlock: "after-committed-attempt" }] }, { id: "f3-wrap", lessonId: "clocks-and-state", objective: "FSC-08", kind: "practice", title: "State the missing bound", prompt: "Two eight-bit stamps are 252 and then 7. Compute elapsed ticks if the interval is known to be shorter than 256 ticks. Then give a different nonnegative elapsed interval that fits the same stamps when that bound is removed, and explain the ambiguity.", version: "2", hints: [{ text: "An eight-bit stamp has 256 states. Trace the transition from 255 to 0 rather than treating the numbers as unbounded.", unlock: "on-request" }, { text: "Find the nonnegative modular difference; then add one full counter cycle for a second possible interval. The bound selects one member of that family.", unlock: "on-request" }, { text: "Sibling pair 254 then 3 has modular difference 5; 261 also fits after an extra wrap. This shows why two stamps cannot reveal the wrap count.", unlock: "after-committed-attempt" }] }, { id: "f3-transfer", lessonId: "clocks-and-state", objective: "FSC-09", kind: "transfer", title: "Include the start, exclude the stop", prompt: "A loop recorder has WAITING, RECORDING and COMPLETE states. Use the state before the edge. In WAITING, start=1 enters RECORDING. An event on that start edge must be captured. While RECORDING, later events are captured. stop=1 suppresses capture on that edge, even if start=1. COMPLETE never captures, and reset is absent. Write capture_now using state, start, stop and event_present. Evaluate it for (WAITING,1,0,1), (RECORDING,0,1,1) and (COMPLETE,1,0,1), where each tuple is (state,start,stop,event_present). Explain the error in testing only state==RECORDING.", version: "2", hints: [] }, { id: "f4-stall", lessonId: "queues-and-flow", objective: "FSC-10", kind: "completion", title: "Hold the item until acceptance", prompt: "A source has items A,B,C. Across five edges, ready is 0,1,1,0,1; valid stays 1. The source follows discrete-item ready/valid rules. Give the item on the data signals at each edge and the accepted sequence.", version: "2", hints: [{ text: "Mark the edges where valid AND ready is 1 before tracing data. Only those edges accept an item.", unlock: "on-request" }, { text: "Keep the same pending item on every stalled edge. Advance to the next item only after acceptance.", unlock: "on-request" }, { text: "Sibling ready trace 0,0,1 holds its first item at all three edges and accepts it at edge 3. One item can be visible more than once without being transferred more than once.", unlock: "after-committed-attempt" }] }, { id: "f4-account", lessonId: "queues-and-flow", objective: "FSC-11", kind: "practice", title: "Account for every attempted record", prompt: "A run starts with an empty queue and zero counters. It records attempted=10, dropped=3 and delivered=4, with no reset or other loss path. Compute accepted and still queued. Explain why attempted−delivered alone is not queue occupancy.", version: "2", hints: [{ text: "Dropped attempts never entered accepted storage. Separate attempts from accepted records first.", unlock: "on-request" }, { text: "Subtract delivered records from accepted records. From an empty start, this is what can still be queued.", unlock: "on-request" }, { text: "Sibling run: 5 attempts, 1 drop and 2 delivered leaves 4 accepted and 2 queued. Counting the drop as queued would violate conservation.", unlock: "after-committed-attempt" }] }, { id: "f4-transfer", lessonId: "queues-and-flow", objective: "FSC-12", kind: "transfer", title: "Reserve space for live events", prompt: "A music accessory has a shared storage pool of six record slots. Host-sent preset commands can wait before admission; clean physical pad-edge events cannot. The event contract allows at most three pad events between occasions when the host drains all pending events. Design an admission policy that preserves every event within this bound while presets are busy. State how many slots must remain available for events, what may wait, and what the host must see if a fourth event arrives before a drain.", version: "2", hints: [] }, { id: "f5-decode", lessonId: "test-and-connect", objective: "FSC-14", kind: "completion", title: "Decode the contract", prompt: "A two-byte unsigned value arrives as bytes 0x12,0x34. The protocol says low byte first. Compute the value in hexadecimal and decimal. Then state what additional parser state is needed if the first read returns only 0x12.", version: "2", hints: [{ text: "The first byte is low and the second is high. Put the second byte in bits 15 through 8.", unlock: "on-request" }, { text: "Compute low + 256×high, then track whether both bytes have arrived. Numeric interpretation and stream completeness are separate checks.", unlock: "on-request" }, { text: "Sibling bytes 0x01,0x02 form 0x0201=513. If only 0x01 arrived, retain it and wait for one high byte rather than emitting 1.", unlock: "after-committed-attempt" }] }, { id: "f5-cost", lessonId: "test-and-connect", objective: "FSC-15", kind: "practice", title: "Include the boundary", prompt: "For one small request, software takes 30 microseconds. The device route takes 12 microseconds transfer in, 4 compute, 11 transfer out and 7 host overhead. Compare complete latency and state one different benefit that could still justify exploring a circuit.", version: "2", hints: [{ text: "Include each stage between the same start and finish points. Compute-only time is a different measurement.", unlock: "on-request" }, { text: "Add input transfer, compute, output transfer and host overhead before comparing with software. The difference tells you which complete route is faster.", unlock: "on-request" }, { text: "Sibling route: 3 in + 2 compute + 4 out + 1 host overhead totals 10 microseconds. A 2-microsecond compute stage does not make its full route take 2.", unlock: "after-committed-attempt" }] }, { id: "f5-transfer", lessonId: "test-and-connect", objective: "FSC-13", kind: "transfer", title: "Review a claimed success", prompt: "A report says: “The browser graph is smooth, the RTL passed one constant-input simulation, and synthesis completed, so our board records every event at the requested clock.” Give three missing checks spanning function, implementation timing and physical operation. Tie each to the unsupported claim. For the functional check, specify actual stimuli and expected observations, not just a tool name. State one operating bound that an honest “every event” claim needs.", version: "2", hints: [] }, { id: "a06-cuts", version: "1", kind: "completion", title: "Separate clock period from item latency", prompt: "A toy pipeline has ordered operations P=2 ns, Q=4 ns, R=3 ns, S=1 ns. Each stage adds a 1 ns allowance. Compare the partitions PQRS, PQ|RS and P|Q|RS. For each, give the minimum permitted period and latency when operated at that minimum period. Assume no stalls and latency = number of stages × period.", hints: [{ text: "Add the operation delays within each stage before adding its allowance. This keeps a stage budget separate from a single operation.", unlock: "on-request" }, { text: "Use the slowest stage’s budget as the common period, then multiply by the number of stages. Faster stages still use that same clock.", unlock: "on-request" }, { text: "Sibling example: stage work 2 ns and 5 ns, with 1 ns allowance each, needs a 6 ns period and has 12 ns two-stage latency. Apply the same rule to each partition.", unlock: "after-committed-attempt" }], objective: "FSC-16" }, { id: "a06-elastic", version: "1", kind: "practice", title: "Trace simultaneous leave and replace", prompt: "Use the lesson’s one-item elastic stage, initially empty, with reset=0 throughout and no bypass. The source offers A,B,C in order and holds each until accepted. It deasserts in_valid after C is accepted. Across edges 1–5, out_ready is 1,0,1,1,1. For each edge, list any output transfer, any accepted input and the item/full state after the edge. Explain why ready=1 on edge 1 does not send A straight through.", hints: [{ text: "Write the old full/item state first. Transfers use the state visible before the edge.", unlock: "on-request" }, { text: "in_ready is true when empty or when the old output can leave. On a full ready edge, the old item can leave while the new item takes its slot.", unlock: "on-request" }, { text: "Sibling case: a full stage holding X with out_ready=1 and in_valid=1,Y transfers X and stores Y. The new Y becomes the next output, not that edge’s old output.", unlock: "after-committed-attempt" }], objective: "FSC-17" }, { id: "a06-transfer", version: "2", kind: "transfer", title: "Meet the stream contract with a defensible pipeline", prompt: "An agent-controlled sensor preprocessor applies ordered operations P=1 ns, Q=2 ns, R=4 ns, S=3 ns. A stage may contain only consecutive whole operations, and adds a 1 ns allowance. It must run on a fixed 6 ns clock with at most three stages. Choose cuts, give the minimum period allowed by your cuts, and give unstalled item latency at the actual 6 ns clock. A record contains both value and request ID. State how these move during stalls. Finally, if backpressure is delayed by one edge while the source may send one extra record, explain the additional capacity required. All delays are fictional.", hints: [], objective: "FSC-16" }, { id: "a07-wire", version: "1", kind: "completion", title: "Price every transmitted bit", prompt: "A hypothetical UART sends 8N1: 1 start, 8 data and 1 stop bit per byte. The wire rate is 960,000 bits/s. A complete record is 24 transmitted bytes, including all headers. Compute its ideal record-rate ceiling. The producer requires 4,800 records/s continuously. Explain whether a faster internal FPGA clock alone fixes the gap.", hints: [{ text: "Count serial intervals per byte before counting records. Bytes and wire bits use different units.", unlock: "on-request" }, { text: "Multiply transmitted bytes per record by intervals per byte. Divide the wire rate by that entire record cost.", unlock: "on-request" }, { text: "Sibling case: 600,000 bits/s with ten intervals/byte and 20 bytes/record allows 3,000 records/s before further overhead. A faster producer does not enlarge that wire budget.", unlock: "after-committed-attempt" }], objective: "FSC-19" }, { id: "a07-toggle", version: "1", kind: "practice", title: "Expose the missing event count", prompt: "A source toggles a bit once per event. The destination observes 1, then later 1 again. There were at most four events between observations. List every possible event count consistent with these observations. Give two distinct source histories that produce the same destination observations, then explain what an acknowledged event protocol must prevent.", hints: [{ text: "A toggle changes the bit each time. Group possible counts by whether they return to the starting level.", unlock: "on-request" }, { text: "The bound includes zero. Compare a quiet interval with a nonzero count that returns to the same bit value.", unlock: "on-request" }, { text: "Sibling start0: zero events leaves 0, and two events give 0→1→0. Identical sampled endpoints can hide different histories.", unlock: "after-committed-attempt" }], objective: "FSC-21" }, { id: "a07-transfer", version: "1", kind: "transfer", title: "Design the agent-to-device boundary", prompt: "A software agent occasionally changes a device’s gain word and enable bit; both must take effect together. The device emits 16-byte records at 2,000 records/s. A hypothetical return link is 1,000,000 bits/s with 8N1 and no other wire overhead. During a supported host pause, at most 30 new records arrive and four are already queued; none leave. Commands may wait, but captured events may not. Specify coherent command transfer across unrelated clocks, calculate the ideal link ceiling and required queue capacity for that pause, and state what must happen if the bound is exceeded. Do not claim analog CDC safety from a browser or digital trace.", hints: [], objective: "FSC-21" }, { id: "a08-layout", version: "1", kind: "completion", title: "Distinguish packed data from a chosen layout", prompt: "A table stores 1,000 unsigned values of 10 bits each. Give its packed data size in bits and bytes. Then give storage bytes if each value instead occupies one 16-bit word. State why neither number alone proves the table fits a particular FPGA memory resource.", hints: [{ text: "Multiply value count by bits per value before converting to bytes. Packing and word layout are different contracts.", unlock: "on-request" }, { text: "There are eight bits per byte; a 16-bit word uses two bytes. Keep physical allocation overhead separate.", unlock: "on-request" }, { text: "Sibling table: 20 values of 12 bits need 240 packed bits =30 bytes, but 20 separate 16-bit words occupy40 bytes before primitive overhead.", unlock: "after-committed-attempt" }], objective: "FSC-22" }, { id: "a08-collision", version: "2", kind: "practice", title: "Trace the specified read/write mode", prompt: "Use the lesson’s uncompiled RTL fragment. Initially mem[2]=5 and mem[7]=11. At edge1 addr=2,wr_en=1,wr_data=9. At edge2 addr=7,wr_en=0. At edge3 addr=2,wr_en=0. Give rd_data after each edge and the final values of mem[2] and mem[7]. Explain why this source-level trace does not establish a particular physical RAM’s collision mode.", hints: [{ text: "Separate the memory value before and after the edge. The read right-hand side uses the value before scheduled nonblocking updates.", unlock: "on-request" }, { text: "With wr_en=0 on edge2, the memory holds its value but the registered read still executes.", unlock: "on-request" }, { text: "Sibling old value5,write8 gives new memory8 and read5 on that edge. On a following read-only edge, the read can then return8.", unlock: "after-committed-attempt" }], objective: "FSC-23" }, { id: "a08-transfer", version: "1", kind: "transfer", title: "Find the memory limit in a tiny-model engine", prompt: "A toy inference engine evaluates independent items. Each item requires two reads from a read-only coefficient table and one write to a separate result memory. The coefficient memory provides one word read per edge; the result memory independently provides one write per edge. Four arithmetic lanes each have enough compute capacity for one item per edge, but there is no coefficient reuse and every read request can name any address. Compute the aggregate item-rate ceiling in items/edge. How many replicated single-read-port coefficient memories would supply just the coefficient bandwidth for four items per edge? After that replication, state whether the unchanged result port permits four completed items per edge. The table has 1,024 entries of 16 bits. Compute coefficient data bits across those copies, and describe how a host update avoids mixing old and new coefficients in one item. All ports are ideal; no device fit or timing claim is requested.", hints: [], objective: "FSC-23" }, { id: "a09-range", version: "1", kind: "practice", title: "Distinguish wrap, saturation and gain", prompt: "A signed 16-bit sample integer q represents q/32768. Two channels each contain q=20480. First accumulate exactly in a wider integer. Give the exact sum and represented amplitude. Then give the signed 16-bit result under (a) retaining only low 16 bits, (b) clamping to the signed 16-bit range, and (c) dividing the wide sum by 2 before storing. All divisions here are exact. Explain why these are three different signal policies.", hints: [{ text: "Compute the wide integer sum before narrowing it. This separates arithmetic from output policy.", unlock: "on-request" }, { text: "A signed 16-bit field ranges from −32768 to 32767. Low-bit wrapping, clamping and rescaling handle an out-of-range sum differently.", unlock: "on-request" }, { text: "Sibling sum 30000+10000=40000 has low16-bit signed interpretation40000−65536=−25536. Clamping instead gives 32767; dividing first gives20000.", unlock: "after-committed-attempt" }], objective: "FSC-26" }, { id: "a09-transfer", version: "1", kind: "transfer", title: "Make a coherent four-voice instrument contract", prompt: "A toy instrument mixes four arbitrary signed 12-bit voice samples each sample enable. Its N=10 phase accumulator advances by 16 at 16,384 sample enables/s. A host may pause while writing a new frequency word and gain in several transactions. Give the minimum signed width for the exact four-voice sum and the ideal phase-rotation frequency. Design when the new frequency/gain pair becomes active, and define what happens to a timestamped note command that arrives after its intended sample. State one test that could expose a mixed configuration. Physical audio timing is outside this model.", hints: [], objective: "FSC-27" }, { id: "a10-boundary", version: "1", kind: "practice", title: "Carry a pixel through a frame boundary", prompt: "A fictional raster has 6 active pixels plus 2 blanking slots per line and 3 active lines plus 1 blanking line per frame. Number request slots from 0. A slot is active only when its column<6 and line<3. Frame ID starts at 0. A fixed lookup returns each requested color exactly 2 slots later. For requests 30,31,32,33, give request frame ID and active flag, and give the output slot carrying each matching pair. Treat this as a stream model, not a display standard.", hints: [{ text: "Find total slots per line and per frame first. Integer quotient and remainder identify line and column.", unlock: "on-request" }, { text: "At a new frame the request counter wraps, but a delayed prior-frame color still carries its prior-frame ID and active flag.", unlock: "on-request" }, { text: "Sibling request 7 with a 2-slot lookup returns at output 9. Whatever frame/active metadata belonged to request 7 must accompany it at 9.", unlock: "after-committed-attempt" }], objective: "FSC-29" }, { id: "a10-transfer", version: "1", kind: "transfer", title: "Choose what a waveform viewer sends", prompt: "A waveform viewer receives 64,000 signed 16-bit samples/s. A proposed device sends min/max summaries for 200 display columns, 25 frames/s, storing each min and max as one 16-bit value. The link can carry 32,000 payload bytes/s; this already excludes headers and other overhead. Calculate raw and summary payload rates. Choose a host/device split that fits the link, state one question the summary cannot answer, and define how one displayed frame avoids mixing summary results from two captures. A later user may want to zoom into the raw waveform.", hints: [], objective: "FSC-30" }, { id: "a11-join", version: "1", kind: "practice", title: "Diagnose a join after filtering", prompt: "Left emits records with IDs 2,3,4; right emits 2,4 because its filter removed 3. A next-with-next join does no ID comparison. List its produced pairs and the leftover record. Then propose a bounded policy that avoids combining different IDs without waiting forever for right 3.", hints: [{ text: "Trace the two input queues separately. A positional join consumes one head from each whenever both exist.", unlock: "on-request" }, { text: "After the first pair, compare the two remaining heads. Fixing identity also needs a rule for the unmatched item.", unlock: "on-request" }, { text: "Sibling heads left 8,right 9 cannot make an identity-matched pair. An explicit rule may discard/report left 8 or request recovery; simply waiting forever is not a bounded policy.", unlock: "after-committed-attempt" }], objective: "FSC-31" }, { id: "a11-transfer", version: "1", kind: "transfer", title: "Keep semantic counts correct under capture loss", prompt: "A bounded ML-feature monitor receives records R1…R6 in order. A length≤32bytes is valid. Their(length,match) pairs are R1(12,yes), R2(40,yes), R3(12,no), R4(12,yes), R5(12,yes), R6(12,yes). Invalid records never reach the match stage. Counters received,valid,matched,captured,capture_dropped start at 0 for this interval. A depth 3 detail queue already contains one old record Z, has no departures during the interval, and drops newest when full. Give final counters and queue order. Later UDP delivery can reorder the retained details. Specify fields and a snapshot/overflow policy that let the host reconstruct what the summary actually counted without treating arrival order as capture order.", hints: [], objective: "FSC-33" }, { id: "a12-environment", version: "1", kind: "practice", title: "Make transition order part of the oracle", prompt: "A toy queue environment has capacity 5, starting occupancy 4 and five arrivals. The action delivers up to 3 existing records and costs 1. Its specified order is drain first, then admit arrivals, dropping newest when full. Reward=2×delivered −5×dropped −ending_occupancy−action_cost. Compute delivered, admitted, dropped, ending occupancy and reward. Then compute the same quantities for a mistaken admit-first implementation that drains only afterward. Explain why equal action inputs do not make those transitions equivalent.", hints: [{ text: "Trace occupancy after the first operation before processing the second. Capacity applies at the moment arrivals are admitted.", unlock: "on-request" }, { text: "For the specified order, draining frees slots before the five arrivals. For the mistaken order, only the initially free slots can accept arrivals.", unlock: "on-request" }, { text: "Sibling capacity 3, occupancy 2, arrivals 2, drain 1: drain-first admits 2 with no loss, while admit-first admits 1 and drops 1. The operation order changes the transition, not just its presentation.", unlock: "after-committed-attempt" }], objective: "FSC-35" }, { id: "a12-transfer", version: "1", kind: "transfer", title: "Choose a valid RL offload boundary", prompt: "A host environment step costs 15 microseconds; policy evaluation costs 2 and training costs 3 per transition. A proposed device environment step costs 0.5 plus 12 microseconds communication per request. Costs are sequential with no overlap. Compare a host-only transition, one individually offloaded transition, and a batch of eight independent environments with actions already chosen and one 12-microsecond batch overhead. Include policy/training work in every comparison. The baseline and candidate both update policy only after the batch. State why eight future actions from one observation-dependent environment are a different case. Define the run, environment, policy-version and reset identity needed to match returned transitions.", hints: [], objective: "FSC-36" }, { id: "a13-scoreboard", version: "1", kind: "practice", title: "Find what a checksum-style test discards", prompt: "A transform must emit (tag,2×x+1) for each accepted input, in order, with no overflow in this case. Accepted inputs are (6,−2),(7,0),(8,3). A candidate emits (6,−3),(8,7),(7,1). Give the expected sequence and first mismatch. Calculate the output-value sum for each sequence and explain why a count-plus-sum checker passes this defective result.", hints: [{ text: "Compute the mathematical result for each accepted input while retaining its tag. Do not derive expected order from the candidate output.", unlock: "on-request" }, { text: "Compare the two sequences item by item before comparing aggregates. The first wrong position identifies the defect.", unlock: "on-request" }, { text: "Sibling values 1,2,3 and 3,2,1 both count 3 and sum 6. Those aggregates cannot establish order.", unlock: "after-committed-attempt" }], objective: "FSC-38" }, { id: "a13-transfer", version: "1", kind: "transfer", title: "Write a checker that can reject the fast-looking design", prompt: "A conceptual streaming block accepts (tag,x0,x1), with integer inputs −4…4, and emits (tag,x0−2×x1) exactly once in order. While output valid=1 and ready=0, data/tag/valid must hold. Reset flushes pending work and no transfer counts during reset. If ready stays 1 after an input acceptance, its output must transfer within the next 3 edges. Write a simple independent oracle and five short adversarial tests, each with stimulus and expected observation. Include numeric extremes, distinct tags, a stall, reset with work pending, and a test/coverage check that exposes an always-ready environment assumption. State what passing these finite tests would still leave unproved.", hints: [], objective: "FSC-39" }, { id: "a14-equivalence", version: "1", kind: "practice", title: "Check every declared output", prompt: "For integer x in 0…15, the required pair is (clamp(x−10,−2,2), int(clamp(x−10,−2,2)>0)). Candidate A returns the clamp and int(x>10). Candidate B returns (int(x>10),int(x>10)). Candidate C returns the clamp and int(clamp(x−10,−2,2)>=0). Which candidates meet the full pair contract on this finite domain? Give a counterexample for each failing candidate. Explain which optimization is valid for a flag-only interface.", hints: [{ text: "Evaluate the two required fields separately. A correct Boolean flag does not replace a required numeric output.", unlock: "on-request" }, { text: "Test a negative clamped value and the zero boundary. These expose different failures in B and C.", unlock: "on-request" }, { text: "Sibling required pair(−1,0) is not equivalent to(0,0), even though both flags are 0. A comparison >=0 also differs from >0 at exactly zero.", unlock: "after-committed-attempt" }], objective: "FSC-40" }, { id: "a14-transfer", version: "1", kind: "transfer", title: "Keep the agent’s search honest about the objective", prompt: "A bounded agent search may change pipeline cuts/resource sharing for a fixed tagged transform, but must preserve all outputs, order, reset and stall behavior. Required toy period ≤5 ns and complete request latency ≤12 microseconds. Host-only software meets the behavior and takes 12 microseconds. Candidate A reports period 2 ns, compute 1 microsecond, transfer 10 and host overhead 3; it fails one frozen required stall case. Candidate B reports period 4 ns, compute 2, transfer 10 and overhead 3; all listed required tests pass. Classify both candidates against each requirement. Design a request/result record and a limit of four candidate evaluations that cannot be bypassed by the agent deleting a failing case. State which result would justify an overall speedup claim.", hints: [], objective: "FSC-42" }, { id: "a15-numeric", version: "1", kind: "practice", title: "Keep products, widths and real values consistent", prompt: "Use x=[−3,2,1,−2] and weight rows [1,2,−1,1] and [−1,1,2,0]. List each row’s four products, integer score and selected index. Ties select index 0. Inputs and weights may each use the entire signed four-bit range −8…7; there is no bias. Derive the possible range of a four-product sum and the minimum signed accumulator width. With input scale 0.25 and weight scale 0.5, both with zero offsets, give the real scores. In a separate case, raw output scores are [12,8] with respective positive scales [0.0625,0.125]. Does the larger raw integer identify the larger real score?", hints: [{ text: "Multiply corresponding elements before adding. For the width bound, include the most negative representable operand multiplied by itself.", unlock: "on-request" }, { text: "A signed n-bit number stops at 2^(n−1)−1. Combine both scales for each real dot product; per-output scales may differ.", unlock: "on-request" }, { text: "Sibling: two signed three-bit products can reach 2×(−4×−4)=32. Signed six bits stop at 31, so that sum needs seven bits. Raw scores [3,2] with scales [0.25,0.5] represent [0.75,1], reversing the raw ordering.", unlock: "after-committed-attempt" }], objective: "FSC-44" }, { id: "a15-transfer", version: "1", kind: "transfer", title: "Choose a score schedule at the complete request boundary", prompt: "A batch contains 16 four-element vectors and two weight rows. Load eight padded weight words once for the batch; each vector then loads four words and returns two score words. All word transfers take 2 ns each. A one-MAC design uses eight compute cycles/vector at 10 ns/cycle; a two-MAC design uses four at 12 ns/cycle; an eight-multiplier tree uses three at 20 ns/cycle. These are stipulated hypothetical durations, with enough operand service for each listed schedule. No transfers, vectors or compute stages overlap. Count numeric payload only; tag, selected-index and framing costs are stipulated zero in this toy budget and need separate measurement in an implementation. Host-only software costs 80 ns/vector with the same outputs. Calculate each complete batch cost and average per vector, choose the fastest complete path, and explain why lane count alone does not choose it. State what changes if only one fresh operand pair can be supplied per compute cycle with no reuse. Specify model-version/tag handling and two correctness tests, including a tie, before accepting a faster implementation.", hints: [], objective: "FSC-45" }, { id: "a16-cache", version: "1", kind: "practice", title: "Budget KV heads, batch and precision separately", prompt: "A simplified cache has four layers, 128 retained tokens per request, two KV heads, head dimension 16, two bytes per element and batch size three. There are eight query heads; only the stated two KV heads are stored. Calculate cache payload bytes and KiB, using 1 KiB=1,024 bytes. Raw weights are 262,144 parameters at four bits; reserve another 32 KiB for activations. Does their combined payload fit a 320 KiB budget? Then recompute the combined total for a proposed one-byte cache format with all other dimensions unchanged. State what these capacity calculations cannot establish about that precision change.", hints: [{ text: "Count both keys and values. Multiply by layers, tokens, KV heads, head dimension, bytes per element and batch.", unlock: "on-request" }, { text: "Convert weight bits to bytes separately. The weight bit width does not silently change cache precision.", unlock: "on-request" }, { text: "Sibling: one layer, eight tokens, one KV head, dimension four, two-byte elements and batch two need 2×1×8×1×4×2×2=256 bytes. Only the cache term halves when its element size changes to one byte.", unlock: "after-committed-attempt" }], objective: "FSC-47" }, { id: "a16-transfer", version: "1", kind: "transfer", title: "Separate a bandwidth ceiling from a feasible decoder path", prompt: "A hypothetical batch-one decoder design has 6,000,000 four-bit weights. Available device payload storage is 2,000,000 bytes, of which 128 KiB is reserved for cache and activations. Propose a weight-tiling plan that fits. Assume exactly the full raw weight payload crosses a sustained 150,000,000-byte/s path for every token, with no reuse or compression. Other work costs 4 ms compute and 3 ms cache/control per token; nothing overlaps. Calculate raw weight bytes, the weight-traffic-only token-rate ceiling, and the complete stated per-token latency/rate. Does it meet a target of at least 40 tokens/s or beat a correct host baseline of 24 ms/token? Explain what a faster isolated projection experiment would and would not establish about this complete design.", hints: [], objective: "FSC-48" }], drafts = /* @__PURE__ */ new Map(), matches = (record, item) => record.type === "workbook-response" && record.item === item.id && record.version === item.version && record.question === item.prompt, responses = journal.records.filter((record) => record.type === "workbook-response");
    for (let record of responses) {
      let item = items.find((item2) => item2.id === record.item);
      item && matches(record, item) && drafts.set(record.item, record.answer);
    }
    let selected = items.find((item) => item.id === responses.at(-1)?.item) ?? items.find((item) => item.kind === "transfer") ?? items[0], show = () => {
      let previous = journal.records.filter((record) => matches(record, selected)).at(-1);
      $("workbook-form").innerHTML = `<label class="field">Choose a task<select id="workbook-task">${items.map((item) => `<option value="${esc(item.id)}" ${item.id === selected.id ? "selected" : ""}>${esc(item.id)} · ${esc(item.kind)} · ${esc(item.title)}</option>`).join("")}</select></label><p id="workbook-prompt">${esc(selected.prompt)}</p>${previous ? '<p class="fine">Your latest saved response is available below. Saving a change creates a new revision and keeps the original.</p>' : ""}<label class="field">Your trace, design or explanation<textarea id="workbook-answer" rows="7" placeholder="State your assumptions, show the relevant steps, and explain the result.">${esc(drafts.get(selected.id) ?? "")}</textarea></label><button id="workbook-save">Save ungraded response</button><button id="workbook-hint" ${selected.hints.length ? "" : "hidden"}>Show next hint</button><p id="workbook-feedback" class="feedback" role="status"></p><p class="fine">Save before reloading. Revisions append to your record and keep the original answer.</p>`, $("workbook-task").addEventListener("change", (event) => {
        selected = items.find((item) => item.id === event.target.value), show();
      }), $("workbook-answer").addEventListener("input", (event) => {
        drafts.set(selected.id, event.target.value), $("workbook-feedback").textContent = "";
      }), $("workbook-save").addEventListener("click", () => {
        let answer = $("workbook-answer").value.trim();
        if (!answer) {
          $("workbook-feedback").textContent = "Write an answer before saving.";
          return;
        }
        let assisted = journal.records.some((record) => record.item === selected.id && record.version === selected.version && record.type === "workbook-hint"), prior = journal.records.filter((record) => matches(record, selected)).at(-1), entry = save({ type: "workbook-response", item: selected.id, version: selected.version, objective: selected.objective, question: selected.prompt, answer, assisted, revises: prior?.id ?? null, graded: !1 });
        $("workbook-feedback").textContent = entry ? "Response saved for review. No automatic grade has been assigned. Export your record to keep or share it." : "This response was not saved. Your draft remains in the box. Export existing work and copy this draft before leaving.";
      }), $("workbook-hint").addEventListener("click", () => {
        let count = journal.records.filter((record) => record.type === "workbook-hint" && record.item === selected.id && record.version === selected.version).length, level = Math.min(count, selected.hints.length - 1), hint = selected.hints[level];
        if (hint.unlock === "after-committed-attempt" && !journal.records.some((record) => matches(record, selected))) {
          $("workbook-feedback").textContent = "Save an attempt before opening the final hint.";
          return;
        }
        count < selected.hints.length && !save({ type: "workbook-hint", item: selected.id, version: selected.version, level: level + 1, content: hint.text }) || ($("workbook-feedback").textContent = `Hint ${level + 1}: ${hint.text}`);
      });
    };
    show();
  } catch {
    $("workbook-form").textContent = "The online workbook could not load. Use the workbook download above; the other course activities remain available.";
  }
}
renderWorkbook();

})();
