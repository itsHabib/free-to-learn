import { createScene, surface } from "../scene/index.mjs";
import { observation, tryRule } from "./bench-model.mjs";
import { expressionText } from "./expression.mjs";
import { download } from "./record.mjs";
import { round, clamp } from "./model.mjs";
const el = (id) => document.getElementById(id);
const mint = "#82f6ce",
  orange = "#ffa675",
  night = "#06282e";
const signed = (v, places = 2) =>
  (round(v, places) > 0 ? "+" : "") + round(v, places);
const time = () => Number(el("instant").value);
const span = () => Number(el("instant").max);
const log = [];
const query =
  new URLSearchParams(location.search).get("ftl") === "1" ? "?ftl=1" : "";
if (query)
  for (const link of document.links)
    if (link.pathname.endsWith(".html")) link.search = query;
let scene;
let mode = "single",
  rule = "nose / 100",
  saved = "",
  grid = false;
const editing = () => mode === "board";
const parameters = () => ({
  wave: Number(el("height").value),
  speed: Number(el("speed").value),
  cross: Number(el("cross").value),
  board: editing(),
  code: rule,
});
const tag = (x, y, title, color, down) => {
  const { clientWidth: w, clientHeight: h } = el("stage");
  const right = x < w / 2;
  const size = title.length * 7.9 + 22;
  const tx = clamp(x + (right ? 40 : -40), size / 2 + 8, w - 8 - size / 2);
  const ty = clamp(y + (down ? 65 : -68), h > 250 ? 75 : 70, h - 20);
  return `<path d="M${x},${y} L${tx},${ty}" stroke="${night}" stroke-width="4"/><path d="M${x},${y} L${tx},${ty}" stroke="${color}" stroke-width="2"/>
    <circle cx="${x}" cy="${y}" r="5.4" stroke="${night}" stroke-width="2.5" fill="${color}"/>
    <rect x="${tx - size / 2}" y="${ty - 14}" width="${size}" height="28" rx="6" fill="${night}"/>
    <text text-anchor="middle" x="${tx}" y="${ty + 4.5}" fill="${color}" style="font:500 12px Plex, monospace">${title}</text>`;
};
function chart(ocean) {
  const svg = el("trace"),
    w = svg.clientWidth,
    h = svg.clientHeight;
  const limit = mode === "crossing" ? 0.52 : 0.26;
  const x = (t) => 43 + (t / span()) * (w - 86),
    y = (v) => h * 0.44 - ((h - 35) * v) / (2 * limit);
  const at = (t) => surface(0, 0, { ...ocean, time: t });
  const path = Array.from(
    { length: 50 * span() + 1 },
    (_, i) => `${i ? "L" : "M"}${x(i / 50)},${y(at(i / 50))}`,
  ).join(" ");
  const t = time();
  svg.innerHTML = `${[limit, 0, -limit].map((v) => `<text x="35" y="${Math.max(12, y(v) + 4)}" fill="#d1ebe4" text-anchor="end" style="font:11px Plex, monospace">${signed(v * 100)}</text>`).join("")}
    <text x="${w - 5}" y="${y(0) + 4}" fill="#d1ebe4" text-anchor="end" style="font:11px Plex, monospace">cm</text>
    <path d="M${x(0)} ${y(0)}  H${x(span())}" stroke="#679893" stroke-dasharray="4 4"/>
    <path d="${path}" fill="none" stroke="${mint}" stroke-width="2.2"/>
    <path d="M${x(t)} 6 V${h - 18}" stroke="${orange}" stroke-width="2"/>
    <circle cx="${x(t)}" cy="${y(at(t))}" r="5" fill="${orange}" stroke="${night}" stroke-width="1.5"/>
    ${[0, span() / 4, span() / 2, (3 * span()) / 4, span()].map((i) => `<text x="${x(i)}" y="${h - 3}" fill="#bfe3da" text-anchor="middle" style="font:11px Plex, monospace">${i}s</text>`).join("")}`;
  svg.setAttribute(
    "aria-label",
    `Water height at the post over ${span()} seconds. Scale runs from minus ${Math.round(limit * 100)} to plus ${Math.round(limit * 100)} cm. ${t} s, ${signed(at(t) * 100)} cm.`,
  );
}
function message(text, retry = false) {
  el("outcome").textContent = text;
  el("outcome").dataset.kind = retry ? "retry" : "ok";
}
function draw() {
  if (!scene) return;
  const p = parameters();
  let m,
    invalid = "";
  try {
    m = observation(time(), p);
  } catch (e) {
    invalid = e.message;
    m = observation(time(), { ...p, code: "0" });
    message(
      invalid + " Showing a level board until the rule works at this time.",
      true,
    );
  }
  const { atPost, inputs, ocean, rise, degrees } = m;
  const pts = scene.render({
    ...ocean,
    wire: grid,
    focusY: p.board ? 0.08 : -0.13,
  });
  const txt = signed(atPost * 100) + " cm";
  el("projection").innerHTML = p.board
    ? tag(
        ...scene.project(-1, inputs.tail / 100, 0),
        "Tail " + signed(inputs.tail, 1),
        mint,
        true,
      ) +
      tag(
        ...scene.project(1, inputs.nose / 100, 0),
        "Nose " + signed(inputs.nose, 1),
        orange,
        false,
      )
    : tag(...pts.water, "Post " + txt, orange, false);
  el("sample").textContent = txt;
  el("turn").textContent = invalid
    ? "Cannot draw this result"
    : `At ${time().toFixed(2)} s, your board turns ${signed(degrees, 1)}°.`;
  el("stamp").textContent = time().toFixed(2) + " s";
  el("instant").setAttribute(
    "aria-valuetext",
    time().toFixed(2) + " seconds. Height " + txt,
  );
  el("prior").disabled = time() === 0;
  el("after").disabled = time() === span();
  el("tick").textContent = el("advance-post").textContent =
    time() >= span()
      ? "Back to zero"
      : "Move " + round(Math.min(0.5, span() - time())) + " s";
  el("local-time").textContent =
    time().toFixed(2) +
    " s · Post " +
    txt +
    (p.board
      ? `${invalid ? "" : ` · Tilt ${signed(degrees, 1)}°`} · Centre ${round(Math.abs(ocean.height * 100), 1)} cm ${ocean.height >= 0 ? "above" : "below"} water`
      : "");
  el("nose").textContent = signed(inputs.nose) + " cm";
  el("tail").textContent = signed(inputs.tail) + " cm";
  el("rise").textContent = invalid ? "—" : signed(rise, 4) + " m";
  el("height-reading").textContent = round(p.wave * 100) + " cm";
  el("speed-reading").textContent = p.speed + " m/s";
  el("cross-reading").textContent = p.cross * 100 + "%";
  for (const id of ["height", "speed", "cross"])
    el(id).setAttribute("aria-valuetext", el(id + "-reading").textContent);
  el("call").textContent = `const settings = {
  wave: ${p.wave}, wavelength: 4,
  speed: ${p.speed}, cross: ${p.cross}, offset: 180
}
const t = ${time()}
const ocean = sampleAt(${p.cross ? 3 : 2}, t, settings)
surface(0, 0, ocean)  // ${round(atPost, 5)} m`;
  const fallback =
    scene.renderer === "profile" ? " Side view only. Orbit needs WebGL 2." : "";
  const note = p.board
    ? `${invalid ? "Rule unavailable." : `Your board turns ${signed(degrees, 1)}°.`} The underside at its centre is ${round(Math.abs(ocean.height * 100), 1)} cm ${ocean.height >= 0 ? "above" : "below"} the water. The dots mark the water in cm.`
    : "The orange mark follows the water. Zero is calm water. Use + or − for 0.05 s steps. Drag the time slider or use its arrow keys.";
  el("scene-note").textContent = note + fallback;
  chart(ocean);
}
function select(id, reset = false) {
  const board = mode === "board";
  mode = id;
  el("instant").max = editing() ? 2 : 4;
  el("cross").hidden = el("cross").labels[0].hidden = mode === "single";
  for (const b of el("presets").children)
    b.setAttribute("aria-pressed", b.id === id);
  if (reset || board !== editing() || !board) {
    el("instant").value = editing() ? 0.5 : 0;
    el("speed").value = 2;
    el("height").value = 0.16;
    el("cross").value = mode === "crossing" ? 1 : 0;
  }
  if (reset && editing()) {
    el("rewrite").value = rule = "nose / 100";
    el("take").disabled = true;
    saved = "";
  }
  const [question, invite, index, action] = {
    single: [
      "When will a crest come back?",
      "A crest is the highest part of a wave. It starts at the orange post. Read its height, then step forward half a second. Crests are 4 m apart.",
      2,
      "Time another crest",
    ],
    crossing: [
      "Can a calm reading hide two waves?",
      "Start with two 16 cm waves. At the post, one starts at a crest and the other at a trough, its lowest point. Set Second wave to zero, then restore 100% and move half a second. The second wave passes 1.24 times as fast, so the two stop cancelling.",
      3,
      "Find the hidden wave",
    ],
    board: [
      "How much should the nose lift?",
      "At the starting time of 0.5 s, the water under the nose is 16 cm above calm. Under the tail it is 16 cm below calm. Edit the line to turn the board.",
      5,
      "Float the board",
    ],
  }[id];
  el("question").textContent = question;
  el("invite").textContent = invite;
  el("next-test").textContent = `${action} in lesson ${index} →`;
  el("next-test").href = `index.html${query}#lesson-${index}-predict`;
  el("settings-card").hidden = editing();
  el("formula-card").hidden = !editing();
  el("results").hidden = true;
  message("");
  draw();
}
function step(dt) {
  el("instant").value = clamp(round(time() + dt), 0, span());
  draw();
}
el("prior").onclick = () => step(-0.05);
el("after").onclick = () => step(0.05);
el("tick").onclick = el("advance-post").onclick = () =>
  step(time() >= span() ? -span() : 0.5);
el("restore").onclick = () => select(mode, true);
for (const id of ["height", "speed", "cross", "instant"]) el(id).oninput = draw;
for (const b of el("presets").children) b.onclick = () => select(b.id);
el("wire").onclick = () => {
  grid = !grid;
  el("wire").setAttribute("aria-pressed", grid);
  draw();
};
for (const b of el("views").children)
  b.onclick = () => {
    for (const el of b.parentElement.children)
      el.setAttribute("aria-pressed", el === b);
    scene.setView(b.id === "side" ? "side" : "perspective");
  };
el("rewrite").oninput = () => {
  el("results").hidden = true;
  el("take").disabled = true;
  message("Choose Try my rule to redraw the board.");
};
el("formula-card").onsubmit = (e) => {
  e.preventDefault();
  const code = el("rewrite").value.trim().replaceAll("−", "-");
  let result;
  try {
    observation(time(), { ...parameters(), code });
    result = tryRule(code, time());
    rule = code;
    draw();
  } catch (error) {
    result = {
      ok: false,
      message: error.message + " The board keeps the last working line.",
    };
  }
  message(result.message, !result.ok);
  const body = el("examples");
  body.replaceChildren();
  for (const { pair, value, expected, ok } of result.results || []) {
    const row = body.insertRow();
    for (const v of [pair.nose, pair.tail, value, expected]) {
      const cell = row.insertCell();
      cell.textContent =
        Math.abs(v) < 10000 ? String(round(v, 6)) : v.toExponential(1);
      if (cell.cellIndex === 2 && !ok) {
        cell.dataset.error = "";
        cell.textContent += " ×";
      }
    }
  }
  el("results").hidden = !result.results;
  saved = result.ok ? code : "";
  el("take").disabled = !result.ok;
  log.push({ code, at: time(), ...result });
  const item = document.createElement("li");
  item.textContent = `${time()} s · ${code} · ${result.message}`;
  el("history").append(item);
  el("log").disabled = false;
  const feedback = el("outcome"),
    box = feedback.getBoundingClientRect();
  if (box.bottom > innerHeight - 16 || box.top < 0)
    feedback.scrollIntoView({ block: "center" });
};
el("take").onclick = () => {
  if (saved)
    download(
      "riseMetres.mjs",
      `export function riseMetres(nose, tail) {\n  return (${expressionText(saved)});\n}\n`,
      "text/javascript",
    );
};
el("log").onclick = () =>
  download("wave-bench.json", JSON.stringify(log, null, 2));
scene = createScene(el("bay"), { onChange: draw });
if (scene.renderer === "profile") {
  el("orbit").hidden = true;
  el("side").setAttribute("aria-pressed", "true");
  el("bay").setAttribute(
    "aria-label",
    "Side view of the water. Step through time below.",
  );
}
new ResizeObserver(() => {
  scene.resize();
  draw();
}).observe(el("stage"));
select(
  ["board", "crossing"].includes(location.hash.slice(1))
    ? location.hash.slice(1)
    : "single",
);
