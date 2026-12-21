import { sightline } from "./sightline.mjs";
import { createScene } from "../scene/index.mjs";
import {
  start,
  measure,
  cm,
  probeEvent,
  gradeMeter,
  readMeter,
  sideSlice,
} from "./probe-model.mjs";
import { bridge } from "./bridge.mjs";
import { expressionText } from "./expression.mjs";
import { download } from "./record.mjs";

const el = (id) => document.getElementById(id);
const svg = el("projection");
const bay = el("bay");
const scene = createScene(bay, { onChange: draw });
const profile = scene.renderer === "profile";
const side = () => view === "side";
const pressed = (button, value) => button.setAttribute("aria-pressed", value);
const number = (name) => Number(el(name).value);
const put = (id, text) => {
  el(id).textContent = text;
};
const state = () =>
  probeEvent({
    timeMs: number("timeMs"),
    xMm: number("xMm"),
    zMm: number("zMm"),
    crossPct: number("crossPct"),
  });
const pick = (values) => {
  for (const name of Object.keys(start))
    if (name in values) el(name).value = values[name];
  draw();
};
let view = profile ? "side" : "perspective";
let mode = profile ? "waves" : "light",
  relief = false,
  rule = "first",
  checked = "";
let lastSeries = "",
  series = [],
  gestures = null,
  history = [],
  lightTrial = false;
const emit = bridge(null, (_, text) => {
  put("notice", text);
  el("notice").hidden = !text;
});
if (
  location.protocol !== "file:" &&
  new URLSearchParams(location.search).get("ftl") === "1"
) {
  el("connection").hidden = false;
  put(
    "connection",
    "Studio shows the pin in your terminal. File edits resume when you return to a lesson.",
  );
  for (const link of document.links)
    if (link.pathname.endsWith(".html")) link.search = "?ftl=1";
}

function record(kind, note, data = {}) {
  const current = state();
  const { first, second, total } = measure(current);
  history.push({ kind, note, pin: current, first, second, total, ...data });
  const li = document.createElement("li");
  li.textContent = note;
  el("history").append(li);
  put("count", "· " + history.length);
}

// Show the tip on the rendered wave, with the coordinate label inside the
// canvas even near a corner. A hidden spot keeps a reading but has no dot.
function marker({ x, z, total }) {
  const w = bay.clientWidth,
    h = bay.clientHeight;
  const [px, py] = scene.project(x, total / 100, side() ? 0 : z);
  const hit = scene.pickWater(px, py);
  const onWater =
    hit && Math.hypot(hit.x - x, hit.z - (side() ? 0 : z)) < 0.0005;
  if (!onWater) {
    svg.innerHTML = "";
    put(
      "pick-result",
      side()
        ? "The pin is outside this slice. Select Side again to fit the full width."
        : view === "top"
          ? "The pin is outside the zoomed area. Choose Top again to fit the square."
          : "The pin is hidden or out of view. Choose Top to see the full square, or move the pin to the centre.",
    );
    return;
  }
  const [xZero, yZero] = scene.project(x, 0, side() ? 0 : z);
  const label = cm(total) + " cm";
  const dx = px > w * 0.62 ? -41 : 41;
  const cx = Math.max(55, Math.min(w - 55, px + dx));
  const cy = Math.min(
    h - 46,
    py < (view === "perspective" && !relief ? h - 68 : 132) ? py + 57 : py - 57,
  );
  const night = "#073139",
    orange = "#ff924b";
  let border = "";
  if (view === "top") {
    const [left, top] = scene.project(-3, 0, -3),
      [right, bottom] = scene.project(3, 0, 3);
    border = `<rect x="${left}" y="${top}" width="${right - left}" height="${bottom - top}" rx="2" fill="none" stroke="#052c34" stroke-width="3"/><rect x="${left}" y="${top}" width="${right - left}" height="${bottom - top}" rx="2" fill="none" stroke="#fff4df" stroke-width="1.5" stroke-dasharray="6 4"/>`;
  }
  svg.innerHTML =
    border +
    `<path d="M${xZero} ${yZero}L${px} ${py}" stroke="#fffbd2" stroke-width="3" stroke-dasharray="3 3"/>
    <path d="M${px} ${py} L${cx} ${cy}" stroke="#fffcf0" stroke-width="4"/>
    <path d="M${px} ${py} L${cx} ${cy}" stroke="${night}" stroke-width="2"/>
    <circle cx="${px}" cy="${py}" r="14" fill="none" stroke="white" stroke-opacity=".85" stroke-width="1.5"/>
    <circle cx="${px}" cy="${py}" r="8" fill="${night}" stroke="#fffcf0" stroke-width="2"/>
    <circle cx="${px}" cy="${py}" r="5" fill="${orange}"/>
    <rect x="${cx - 50}" y="${cy - 15}" width="100" height="30" rx="8" fill="${night}" stroke="white"/>
    <text x="${cx}" y="${cy + 5}" fill="#ffbb85" style="font:500 14px Plex, monospace" text-anchor="middle">${label}</text>`;
  put("pick-result", "");
}

function meter(point) {
  try {
    return readMeter(rule, point);
  } catch {
    return null;
  }
}
function plot(current, point) {
  const key = [current.xMm, current.zMm, current.crossPct, rule, mode].join(
    "/",
  );
  if (lastSeries !== key) {
    lastSeries = key;
    series = Array.from({ length: 161 }, (_, i) => {
      const values = measure({ ...current, timeMs: i * 25 });
      return { ...values, meter: mode === "code" ? meter(values) : null };
    });
  }
  const graph = el("trace"),
    w = graph.clientWidth,
    h = graph.clientHeight;
  const X = (ms) => 8 + (ms / 4000) * (w - 16);
  const Y = (height) => h / 2 - ((h / 2 - 8) * height) / 32;
  const curve = (key, color, weight = 1.5, dash = "") => {
    let d = "",
      move = true;
    for (const item of series) {
      if (item[key] === null) {
        move = true;
        continue;
      }
      d +=
        (move ? "M" : "L") +
        X(item.sample.time * 1000).toFixed(2) +
        " " +
        Y(item[key]).toFixed(2);
      move = false;
    }
    return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${weight}" stroke-dasharray="${dash}" stroke-linecap="round"/>`;
  };
  const at = X(current.timeMs);
  const grid = [0, 1, 2, 3, 4]
    .map((n) => `M${X(n * 1000)} 4 V${h - 4}`)
    .join("");
  graph.innerHTML = `<path d="M8 ${Y(0)}H${w - 8} ${grid}" stroke="#a4d6c044" stroke-dasharray="4 3"/>
    ${curve("first", "#80f9cd")}${curve("second", "#ffad70", 1.8, "5 4")}
    ${curve("total", "#ffffff", 2.5)}${mode === "code" ? curve("meter", "#ff9adb", 3.5, "1 6") : ""}
    <path d="M${at} 2 V${h - 2}" stroke="#ffa666" stroke-width="2"/>
    <circle cx="${at}" cy="${Y(point.total)}" r="6" fill="#ff924b" stroke="#fffef0" stroke-width="2"/>`;
  graph.setAttribute(
    "aria-label",
    `Four seconds at the pin. The white curve goes from ${cm(Math.min(...series.map((v) => v.total)))} to ${cm(Math.max(...series.map((v) => v.total)))} cm. Scrub time for each reading.`,
  );
}

function explain(point) {
  const { sample, x, z, total } = point;
  const f = (n) => n.toFixed(3);
  el("call").innerHTML = `const x = ${f(x)}, z = ${f(z)}
const time = ${f(sample.time)}
const cross = ${sample.cross}
<b>surface(x, z, { ...sea, time, cross })</b>
  // ${(total / 100).toFixed(5)} m`;
  put(
    "calculation",
    `// sea holds the fixed settings
const k = 2 * Math.PI / 4
const travel = 2 * time
const a = k * (x - travel)
const b = k * (0.86*x + 1.32*z
            - 1.24*travel)
const first =
  16 * Math.sin(a + Math.PI/2)
const second = 16 * cross *
  Math.sin(b + 3*Math.PI/2)
  // heights in cm`,
  );
}

function draw() {
  const current = state(),
    point = measure(current);
  const { sample, x, z, first, second, total } = point;
  const map = relief && !side();
  scene.render({
    ...(side() ? sideSlice(point) : sample),
    span:
      view === "top"
        ? (6 * bay.clientWidth) /
          Math.max(1, Math.min(bay.clientWidth - 32, bay.clientHeight - 134))
        : side()
          ? 6.7
          : sample.span,
    sun: (number("sun") - 2) / 70,
    relief: map,
  });
  el("map-key").hidden = !map;
  el("relief").hidden = side();
  pressed(el("relief"), map);
  put(
    "here",
    `First ${cm(first)} cm · Second ${cm(second)} cm · Water ${cm(total)} cm`,
  );
  for (const button of el("views").children)
    pressed(button, button.id === view);
  if (mode === "waves") {
    const ready = Object.keys(start).every((k) => current[k] === start[k]);
    const onlyFirst = current.crossPct === 0;
    el("away").hidden = ready;
    el("wave-choices").hidden = onlyFirst;
    el("waves-invite").hidden = !ready;
    put(
      "waves-heading",
      ready ? "What’s hiding at zero?" : "What will the pin read?",
    );
    if (!ready)
      put(
        "away",
        `Your pin is at x ${x.toFixed(3)} m, z ${z.toFixed(3)} m and ${sample.time.toFixed(3)} s. ` +
          (onlyFirst
            ? "The second wave is off. Raise it to try again here or return to the meeting."
            : `The second wave is at ${current.crossPct}%. What will the pin read if you turn it off here, at this same instant?`),
      );
    const choices = ready
      ? [16, 0, -16]
      : [
          ...new Set(
            [first, total, second, 0, 16, -16].map((v) => Number(cm(v))),
          ),
        ]
          .slice(0, 3)
          .sort((a, b) => a - b);
    document.querySelectorAll("[data-gap]").forEach((b, i) => {
      b.dataset.gap = String(choices[i]);
      const text =
        choices[i] === 0
          ? "Zero"
          : (choices[i] < 0 ? "−" : "+") + Math.abs(choices[i]) + " cm";
      if (b.textContent !== text) b.textContent = text;
    });
  }
  marker(point);
  plot(current, point);
  const rounded = Number(cm(first)) + Number(cm(second));
  el("rounding").hidden = cm(total) === cm(rounded);
  put(
    "precision",
    `Adding the displayed heights gives ${cm(rounded)} cm. The water adds the original values before rounding. With five decimal places you can see why. First ${first.toFixed(5)}, second ${second.toFixed(5)}, total ${total.toFixed(5)} cm.`,
  );
  put("one", cm(first) + " cm");
  put("two", cm(second) + " cm");
  put("sample", cm(total) + " cm");
  put("stamp", sample.time.toFixed(3) + " s");
  const reading = meter(point);
  put("value", reading === null ? "undefined" : cm(reading) + " cm");
  el("meter-mark").hidden = mode !== "code";
  el("timeMs").setAttribute(
    "aria-valuetext",
    `${sample.time.toFixed(3)} seconds. Water ${cm(total)} cm.`,
  );
  for (const [name, value] of Object.entries({
    xMm: x.toFixed(3) + " m",
    zMm: z.toFixed(3) + " m",
    crossPct: current.crossPct + "%",
    sun: number("sun") + "°",
  })) {
    put(name + "-reading", value);
    el(name).setAttribute("aria-valuetext", value);
  }
  el("prior").disabled = current.timeMs === 0;
  el("after").disabled = current.timeMs === 4000;
  explain(point);
  emit(current);
}

function changeView(newView) {
  view = profile ? "side" : newView;
  scene.setView(view);
  if (side())
    put(
      "scene-note",
      "Side slices the water at the selected depth. Tap anywhere along the slice to set x. Change time to follow the pin. The white line tracks four seconds.",
    );
  else
    put(
      "scene-note",
      (view === "top"
        ? "Tap inside the dashed square. It spans 6 m in each direction. Select Top again to fit it."
        : "Tap up to 3 m from the centre along each axis. Drag in Orbit.") +
        " With the picture focused, use + or − to zoom and Home to reset. The white line spans four seconds.",
    );
}
function select(name) {
  mode = name;
  for (const button of el("presets").children) {
    pressed(button, button.id === mode);
    el(button.id + "-pane").hidden = button.id !== mode;
  }
  if (name === "waves") {
    pick(start);
    put("waves-result", "");
    for (const b of document.querySelectorAll("[data-gap]")) pressed(b, false);
  } else if (name === "code" && number("crossPct") === 0) {
    el("crossPct").value = 100;
    put(
      "reconnected",
      "We restored the second wave to 100% so both waves reach your meter.",
    );
  } else if (name === "code") {
    put("reconnected", "");
  } else if (name === "light") {
    relief = false;
    if (side()) changeView("perspective");
    el("sun").value = 5;
    el("sun").disabled = true;
    lightTrial = false;
    el("to-waves").hidden = true;
    put(
      "light-question",
      "Keep time frozen. Choose a prediction to raise the sun to 55°. What happens to the pin?",
    );
    put("light-result", "");
    for (const b of document.querySelectorAll("[data-guess]"))
      pressed(b, false);
  }
  draw();
}
function lightGuess(button) {
  const guess = button.dataset.guess;
  for (const b of document.querySelectorAll("[data-guess]"))
    pressed(b, b === button);
  relief = false;
  if (side()) changeView("perspective");
  const previous = number("sun");
  const to = lightTrial ? (previous < 30 ? 55 : 5) : 55;
  const before = cm(measure(state()).total);
  el("sun").value = to;
  el("sun").disabled = false;
  draw();
  const after = cm(measure(state()).total);
  const { x, z, sample } = measure(state());
  const result = `${previous}° → ${to}°. At x ${x.toFixed(3)} m and z ${z.toFixed(3)} m, time ${sample.time.toFixed(3)} s, the pin read ${before} cm before and ${after} cm after.`;
  put(
    "light-result",
    (guess === "same" ? "Yes. " : "Check the orange pin. ") +
      result +
      " The sun moves the glint. The height comes from the two waves. Try Heights to hide reflections.",
  );
  record("light", button.textContent + " · " + result, {
    guess,
    from: previous,
    to,
  });
  lightTrial = true;
  el("to-waves").hidden = false;
  put(
    "light-question",
    "Try a new spot. Choose again to change the sun angle. Your previous test stays below.",
  );
}
function waveGuess(button) {
  const from = state(),
    guess = Number(button.dataset.gap),
    choice = button.textContent;
  if (!from.crossPct) return;
  const { first, second, total, x, z, sample } = measure(from);
  const right = guess === Number(cm(first));
  const ready = Object.keys(start).every((k) => from[k] === start[k]);
  pick({ crossPct: 0 });
  const result = `You predicted ${choice}. At x ${x.toFixed(3)} m, z ${z.toFixed(3)} m and ${sample.time.toFixed(3)} s, turning off the second wave changed ${cm(total)} cm to ${cm(first)} cm.`;
  put(
    "waves-result",
    (right ? "Last try · Correct. " : "Last try · Check the first wave. ") +
      result +
      (ready
        ? " The second wave had pulled the water down by 16 cm. Try a different percentage. The question still asks what remains when that wave is off."
        : ` The second wave had contributed ${cm(second)} cm at ${from.crossPct}%. The first wave is unchanged.`),
  );
  record("waves", result, { guess, from, right });
  el("waves-result").tabIndex = -1;
  el("waves-result").focus();
}

for (const button of el("presets").children)
  button.onclick = () => select(button.id);
for (const button of document.querySelectorAll("[data-to]"))
  button.onclick = () => {
    select(button.dataset.to);
    el(button.dataset.to).focus();
  };
for (const button of el("views").children)
  button.onclick = () => changeView(button.id);
for (const button of document.querySelectorAll("[data-guess]"))
  button.onclick = () => lightGuess(button);
for (const button of document.querySelectorAll("[data-gap]"))
  button.onclick = () => waveGuess(button);
for (const id of ["xMm", "zMm", "sun", "crossPct", "timeMs"])
  el(id).oninput = draw;
el("relief").onclick = () => {
  relief = !relief;
  draw();
};
el("prior").onclick = () => pick({ timeMs: number("timeMs") - 25 });
el("after").onclick = () => pick({ timeMs: number("timeMs") + 25 });
el("centre").onclick = () => pick({ xMm: 0, zMm: 0 });
el("meet").onclick = () => select("waves");
el("reset").onclick = () => {
  relief = false;
  el("sun").value = 5;
  changeView("perspective");
  pick(start);
  select(mode);
};

bay.addEventListener("pointerdown", (e) => {
  gestures = !gestures && e.isPrimary && e.button === 0 ? e : null;
});
bay.addEventListener("pointermove", (e) => {
  if (
    gestures &&
    Math.hypot(e.clientX - gestures.clientX, e.clientY - gestures.clientY) > 5
  )
    gestures = null;
});
bay.addEventListener("pointercancel", () => {
  gestures = null;
});
bay.addEventListener("pointerup", (e) => {
  const start = gestures;
  gestures = null;
  if (
    !start ||
    e.pointerId !== start.pointerId ||
    Math.hypot(e.clientX - start.clientX, e.clientY - start.clientY) > 5
  )
    return;
  const r = bay.getBoundingClientRect();
  const hit = scene.pickWater(e.clientX - r.left, e.clientY - r.top);
  if (!hit) {
    put(
      "pick-result",
      view === "top"
        ? "Choose a spot within the dashed square."
        : "Try the nearer water. The pin can move up to 3 m along each axis.",
    );
    return;
  }
  pick({
    xMm: Math.round(hit.x * 1000),
    zMm: side() ? number("zMm") : Math.round(hit.z * 1000),
  });
});
function seek(e) {
  const rect = el("trace").getBoundingClientRect();
  pick({
    timeMs:
      25 *
      Math.min(
        160,
        Math.max(
          0,
          Math.round(((e.clientX - rect.left - 8) * 160) / (rect.width - 16)),
        ),
      ),
  });
}
el("trace").onpointerdown = (e) => {
  el("trace").setPointerCapture(e.pointerId);
  seek(e);
};
el("trace").onpointermove = (e) => {
  if (el("trace").hasPointerCapture(e.pointerId)) seek(e);
};

function showChecks(rows) {
  const table = el("examples");
  table.replaceChildren();
  el("results").hidden = !rows;
  for (const [i, row] of (rows || []).entries()) {
    const tr = table.insertRow(),
      b = document.createElement("button");
    b.type = "button";
    b.textContent = i ? i : "Pin";
    b.setAttribute(
      "aria-label",
      i ? "Inspect test " + i : "Inspect your test pin",
    );
    b.onclick = () => {
      for (const other of table.rows) delete other.dataset.selected;
      tr.dataset.selected = "";
      pick(row.state);
    };
    tr.insertCell().append(b);
    for (const key of ["first", "second", "reading", "total"]) {
      const cell = tr.insertCell();
      cell.textContent = cm(row[key]);
      if (key === "reading" && !row.pass) {
        cell.dataset.error = "";
        cell.textContent += " ×";
      }
    }
  }
}
el("rewrite").oninput = () => {
  checked = "";
  el("take").hidden = true;
  put("outcome", "Press Test my meter to redraw the dotted line.");
  showChecks(null);
};
el("tip").onclick = () => {
  const message =
    "Imagine a 12 cm rise and a 5 cm drop. The second number is already −5. Which operation leaves 7?";
  put("outcome", message);
  record("hint", message);
};
el("code-pane").onsubmit = (e) => {
  e.preventDefault();
  const code = el("rewrite").value.trim().replaceAll("−", "-");
  let result;
  try {
    result = gradeMeter(code, state());
    rule = code;
  } catch (error) {
    result = {
      pass: false,
      reason: error.message + " The dotted line keeps your last working rule.",
    };
  }
  checked = result.pass ? code : "";
  el("outcome").dataset.kind = result.pass ? "correct" : "retry";
  put("outcome", result.reason);
  showChecks(result.rows);
  el("take").hidden = !checked;
  record("meter", `${code} · ${result.reason}`, { code, ...result });
  draw();
  const feedback = el("outcome"),
    box = feedback.getBoundingClientRect();
  if (box.bottom > innerHeight - 16 || box.top < 0)
    feedback.scrollIntoView({ block: "center" });
};
el("take").onclick = () => {
  if (checked)
    download(
      "heightCm.mjs",
      `export function heightCm(first, second) {\n  return (${expressionText(checked)});\n}\n`,
      "text/javascript",
    );
};
el("save").onclick = () =>
  download(
    "wave-pin.json",
    JSON.stringify(
      {
        format: "ftl-wave-pin-v1",
        pin: state(),
        ...measure(state()),
        sunDegrees: number("sun"),
        view,
        camera: scene.captureCamera(),
        heights: relief && !side(),
        rule,
        attempts: history,
      },
      null,
      2,
    ),
  );

if (profile) {
  for (const id of ["top", "perspective", "map-help", "light", "relief"])
    el(id).hidden = true;
  put(
    "intro",
    "This browser shows the wave from the side. A surfer wants to find a high spot. The water looks calm at the orange pin. Can two waves still be passing through it?",
  );
  put("waves", "1 · Waves");
  put("code", "2 · Meter");
  put(
    "challenge",
    "In Waves, restore 100%. Keep the pin at the centre. Find two consecutive steps with opposite signs. In between, the water crossed zero.",
  );
  bay.setAttribute(
    "aria-label",
    "Side view of the water. Use the position slider to set the pin.",
  );
}
new ResizeObserver(() => {
  scene.resize();
  draw();
}).observe(el("stage"));
changeView(view);
select(mode);

let firstContact = false;
function useRay(value) {
  firstContact = value;
  const ridge = number("ridge");
  const { pic, insight } = sightline(ridge, value);
  el("ray").innerHTML = pic;
  pressed(el("flat"), !value);
  pressed(el("near"), value);
  put("explain-ray", insight);
  put("ridge-value", ridge + " cm");
  el("ridge").setAttribute("aria-valuetext", ridge + " cm");
}
el("flat").onclick = () => useRay(false);
el("near").onclick = () => useRay(true);
el("ridge").oninput = () => useRay(firstContact);
useRay(false);
