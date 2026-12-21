// Interactive Rung-3 Browser Controller (Crystal Arena, Runaway Pizza Counter, Lava-Toll Bot Race).
// Strict CSP ('self' scripts, zero eval, zero inline event attributes), zero escape hatches.

import { createArenaAudio } from "./audio.mjs";
import {
  getCrystalCodeLines,
  getMazeCodeLines,
  getPizzaCodeLines,
  normalizeLang,
  UI_COPY,
} from "./labels.mjs";
import {
  CRYSTAL_TILES,
  decodeArenaCode,
  DEFAULT_CRYSTAL_GRID,
  DEFAULT_CRYSTAL_START,
  encodeArenaCode,
  PRESET_MAZE_GREEDY_POCKET,
  PRESET_MAZE_LAVA_BAIT,
  PRESET_MAZE_VOLCANO_7X7,
  traceCrystalArena,
  tracePizzaCounter,
  traceTollMazeRace,
} from "./rules.mjs";

const audio = createArenaAudio();

const ARENA_BOOKMARK_KEY = "ftl.algo.v1.arena";
const RIVER_BOOKMARK_KEY = "ftl.algo.v1.river";
const LANG_V1_KEY = "ftl.algo.lang.v1";

const BUILTIN_MAZE_CODES = new Set([
  encodeArenaCode({ world: "maze", grid: PRESET_MAZE_LAVA_BAIT }),
  encodeArenaCode({ world: "maze", grid: PRESET_MAZE_GREEDY_POCKET }),
  encodeArenaCode({ world: "maze", grid: PRESET_MAZE_VOLCANO_7X7 }),
  encodeArenaCode({ world: "maze", grid: Array.from({ length: 4 }, () => Array(4).fill(0)) }),
  encodeArenaCode({ world: "maze", grid: Array.from({ length: 5 }, () => Array(5).fill(0)) }),
  encodeArenaCode({ world: "maze", grid: Array.from({ length: 7 }, () => Array(7).fill(0)) }),
]);

const BUILTIN_CRYSTAL_MOVES = new Set([
  "",
  "RIGHT,STAY,STAY,STAY,STAY",
  "RIGHT,LEFT,DOWN,UP,RIGHT",
  "RIGHT,RIGHT,LEFT,RIGHT",
]);

const BUILTIN_PIZZA_SIGS = new Set([
  "auto:2:",
  "underflow:2:ORDER:Mia:3,ORDER:Leo:1",
  "auto:2:ORDER:Mia:3,ORDER:Leo:1,BAKE:2",
  "auto:1:ORDER:Mia:3,ORDER:Zoe:2,ORDER:Leo:1,BAKE:6",
]);

function isCustomCrystalState(cState) {
  const gridChanged = JSON.stringify(cState.grid) !== JSON.stringify(DEFAULT_CRYSTAL_GRID);
  return cState.moves.length > 0 && (gridChanged || !BUILTIN_CRYSTAL_MOVES.has(cState.moves.join(",")));
}

function isCustomPizzaState(pState) {
  const base = pState.buggyBaseline === "underflow" ? "underflow" : "auto";
  const sig = `${base}:${pState.initialSlices}:${pState.events.map((e) => (e.type === "ORDER" ? `ORDER:${e.guest}:${e.slices}` : `BAKE:${e.slices}`)).join(",")}`;
  return pState.events.length > 0 && !BUILTIN_PIZZA_SIGS.has(sig);
}

function readSavedLang() {
  if (typeof window === "undefined") return "en";
  try {
    const params = new URLSearchParams(window.location.search || "");
    const qLang = params.get("lang");
    if (qLang) return normalizeLang(qLang);
  } catch (err) {
    if (err) return "en";
  }
  const rawHash = (window.location.hash || "").replace(/^#/, "").trim();
  if (rawHash) {
    for (const part of rawHash.split("&")) {
      const low = part.toLowerCase();
      if (low === "en" || low === "hi" || low === "zh" || low === "zh-hans") {
        return normalizeLang(part);
      }
    }
  }
  try {
    if (window.localStorage) {
      const v1 = window.localStorage.getItem(LANG_V1_KEY);
      if (v1) return normalizeLang(v1);
      const stored = window.localStorage.getItem("ftl.algo.lang");
      if (stored) return normalizeLang(stored);
    }
  } catch (err) {
    if (err) return "en";
  }
  return "en";
}

function saveLang(lang) {
  if (typeof window !== "undefined") {
    try {
      if (window.localStorage) {
        window.localStorage.setItem(LANG_V1_KEY, lang);
        window.localStorage.setItem("ftl.algo.lang", lang);
      }
    } catch (err) {
      if (err) return;
    }
    try {
      if (window.history && !window.location.hash.startsWith("#ARENA1-")) {
        window.history.replaceState(null, "", `#${lang}`);
      }
    } catch (err) {
      if (err) return;
    }
  }
}

function readSavedArenaBookmark() {
  if (typeof window === "undefined") return null;
  try {
    if (window.localStorage) {
      const v = window.localStorage.getItem(ARENA_BOOKMARK_KEY);
      return v && decodeArenaCode(v) ? v : null;
    }
  } catch (err) {
    return err ? null : null;
  }
  return null;
}

function readInitialRiverBridgeCode() {
  if (typeof window !== "undefined") {
    try {
      if (window.localStorage) {
        const saved = window.localStorage.getItem(RIVER_BOOKMARK_KEY);
        if (saved && saved.startsWith("RIVER1-")) return saved;
      }
    } catch (err) {
      if (err) return "RIVER1-WWIWWB-UdoLScV";
    }
  }
  return "RIVER1-WWIWWB-UdoLScV";
}

export function parseAndReplayRiver1(rawCode, syntax) {
  if (typeof rawCode !== "string") return null;
  const trimmed = rawCode.trim();
  if (!trimmed.startsWith("RIVER1-")) return null;
  const parts = trimmed.split("-");
  if (parts.length !== 3) return null;
  const mapStr = parts[1];
  const progStr = parts[2];
  if (!/^[WI]{0,8}B$/.test(mapStr)) return null;
  const map = mapStr.split("");

  let cursor = 0;
  const parseList = (stopChars, depth) => {
    if (depth > 2) return null;
    const list = [];
    while (cursor < progStr.length) {
      const ch = progStr[cursor];
      if (stopChars.includes(ch)) return list;
      if (list.length >= 8) return null;
      if (ch === "L") { cursor++; list.push({ op: "LAY" }); }
      else if (ch === "S") { cursor++; list.push({ op: "STEP" }); }
      else if (ch === "V") { cursor++; list.push({ op: "SERVE" }); }
      else if (ch === "R") {
        const d = progStr[cursor + 1];
        if (!d || d < "0" || d > "8" || progStr[cursor + 2] !== "o") return null;
        cursor += 3;
        const body = parseList(["c"], depth + 1);
        if (!body || progStr[cursor] !== "c") return null;
        cursor++;
        list.push({ op: "REPEAT", count: Number(d), body });
      } else if (ch === "U") {
        const k = progStr[cursor + 1];
        if ((k !== "b" && k !== "d") || progStr[cursor + 2] !== "o") return null;
        cursor += 3;
        const body = parseList(["c"], depth + 1);
        if (!body || progStr[cursor] !== "c") return null;
        cursor++;
        list.push({ op: "UNTIL", cond: k === "b" ? "BELL_AHEAD" : "DRY_AHEAD", body });
      } else if (ch === "F") {
        const k = progStr[cursor + 1];
        if ((k !== "w" && k !== "i") || progStr[cursor + 2] !== "o") return null;
        cursor += 3;
        const yes = parseList(["e"], depth + 1);
        if (!yes || progStr[cursor] !== "e") return null;
        cursor++;
        const no = parseList(["c"], depth + 1);
        if (!no || progStr[cursor] !== "c") return null;
        cursor++;
        list.push({ op: "IF", cond: k === "w" ? "WATER_AHEAD" : "ISLAND_AHEAD", yes, no });
      } else {
        return null;
      }
    }
    if (stopChars.length > 0) return null;
    return list;
  };

  const program = progStr === "x" ? [] : parseList([], 0);
  if (!program || (progStr !== "x" && cursor !== progStr.length)) return null;

  const lines = [];
  const isPy = syntax === "py";
  let loopSeq = 0;
  lines.push(
    isPy
      ? `cells = ${JSON.stringify(map)}; pos = -1; out = None`
      : `const cells = ${JSON.stringify(map)}; let pos = -1, out = null;`
  );
  const emit = (list, pad) => {
    for (const c of list) {
      if (c.op === "LAY") {
        lines.push(
          isPy
            ? `${pad}if not out: out = None if cells[pos+1]=="W" and not cells.__setitem__(pos+1,"P") else ("BLOCKED_LAY_ON_PLANK" if cells[pos+1]=="P" else "BLOCKED_LAY_ON_LAND")`
            : `${pad}if (!out) out = cells[pos+1]==="W" ? (cells[pos+1]="P", null) : (cells[pos+1]==="P" ? "BLOCKED_LAY_ON_PLANK" : "BLOCKED_LAY_ON_LAND");`
        );
        c._line = lines.length;
      } else if (c.op === "STEP") {
        lines.push(
          isPy
            ? `${pad}if not out: a = cells[pos+1]; pos, out = (pos+1, None) if a in ("P","I") else ((pos+1, "STEPPED_IN_WATER") if a=="W" else (pos, "BUMPED_BELL_DOCK"))`
            : `${pad}if (!out) { const a = cells[pos+1]; if (a==="P"||a==="I") pos++; else if (a==="W") { pos++; out="STEPPED_IN_WATER"; } else out="BUMPED_BELL_DOCK"; }`
        );
        c._line = lines.length;
      } else if (c.op === "SERVE") {
        lines.push(
          isPy
            ? `${pad}if not out: out = "DELIVERED_TO_BELL" if cells[pos+1]=="B" else ("SERVED_TO_FROG" if cells[pos+1]=="I" else "CAUGHT_BY_RESCUE_BOAT")`
            : `${pad}if (!out) out = cells[pos+1]==="B" ? "DELIVERED_TO_BELL" : (cells[pos+1]==="I" ? "SERVED_TO_FROG" : "CAUGHT_BY_RESCUE_BOAT");`
        );
        c._line = lines.length;
      } else if (c.op === "REPEAT") {
        const lid = loopSeq++;
        lines.push(
          isPy
            ? `${pad}for _k${lid} in range(${c.count}):`
            : `${pad}for (let k${lid} = 0; k${lid} < ${c.count} && !out; k${lid}++) {`
        );
        c._line = lines.length;
        if (c.body.length === 0) lines.push(`${pad}  ${isPy ? "pass" : "// no-op"}`);
        else emit(c.body, `${pad}  `);
        if (!isPy) lines.push(`${pad}}`);
      } else if (c.op === "UNTIL") {
        const lid = loopSeq++;
        if (isPy) {
          const pyStop = c.cond === "BELL_AHEAD" ? 'cells[pos+1] == "B"' : 'cells[pos+1] in ("I", "B")';
          lines.push(`${pad}for _g${lid} in range(33):`);
          c._line = lines.length;
          lines.push(`${pad}  if out or (${pyStop}): break`);
          lines.push(`${pad}  if _g${lid} == 32: out = "LOOP_LIMIT"; break`);
          if (c.body.length > 0) emit(c.body, `${pad}  `);
        } else {
          const expr =
            c.cond === "BELL_AHEAD"
              ? 'cells[pos+1] !== "B"'
              : 'cells[pos+1] !== "I" && cells[pos+1] !== "B"';
          lines.push(`${pad}for (let g${lid} = 0; !out && (${expr}); ) { if (++g${lid} > 32) { out = "LOOP_LIMIT"; break; }`);
          c._line = lines.length;
          if (c.body.length === 0) lines.push(`${pad}  // no-op`);
          else emit(c.body, `${pad}  `);
          lines.push(`${pad}}`);
        }
      } else if (c.op === "IF") {
        const chTok = c.cond === "WATER_AHEAD" ? "W" : "I";
        lines.push(
          isPy
            ? `${pad}if not out and cells[pos+1] == "${chTok}":`
            : `${pad}if (!out && cells[pos+1] === "${chTok}") {`
        );
        c._line = lines.length;
        if (c.yes.length === 0) lines.push(`${pad}  ${isPy ? "pass" : "// no-op"}`);
        else emit(c.yes, `${pad}  `);
        if (c.no.length > 0) {
          lines.push(isPy ? `${pad}else:` : `${pad}} else {`);
          emit(c.no, `${pad}  `);
        }
        if (!isPy) lines.push(`${pad}}`);
      }
    }
  };
  emit(program, "");
  lines.push(isPy ? 'out = out or "STOPPED_WITHOUT_SERVING"' : 'if (!out) out = "STOPPED_WITHOUT_SERVING";');

  const cells = [...map];
  let pos = -1, steps = 0, outcome = null, faultIdx = null, activeLine = 1;
  const check = (cond) => {
    const a = cells[pos + 1];
    if (cond === "BELL_AHEAD") return a === "B";
    if (cond === "DRY_AHEAD") return a === "I" || a === "B";
    if (cond === "WATER_AHEAD") return a === "W";
    return a === "I";
  };
  const exec = (list) => {
    for (const c of list) {
      if (outcome) return;
      if (c.op === "LAY") {
        steps++;
        activeLine = c._line;
        const a = cells[pos + 1];
        if (a === "W") cells[pos + 1] = "P";
        else { outcome = a === "P" ? "BLOCKED_LAY_ON_PLANK" : "BLOCKED_LAY_ON_LAND"; faultIdx = pos + 1; }
      } else if (c.op === "STEP") {
        steps++;
        activeLine = c._line;
        const a = cells[pos + 1];
        if (a === "P" || a === "I") pos++;
        else if (a === "W") { pos++; outcome = "STEPPED_IN_WATER"; faultIdx = pos; }
        else { outcome = "BUMPED_BELL_DOCK"; faultIdx = pos + 1; }
      } else if (c.op === "SERVE") {
        steps++;
        activeLine = c._line;
        const a = cells[pos + 1];
        if (a === "B") outcome = "DELIVERED_TO_BELL";
        else if (a === "I") { outcome = "SERVED_TO_FROG"; faultIdx = pos + 1; }
        else { outcome = "CAUGHT_BY_RESCUE_BOAT"; faultIdx = pos + 1; }
      } else if (c.op === "REPEAT") {
        for (let k = 0; k < c.count && !outcome; k++) exec(c.body);
      } else if (c.op === "UNTIL") {
        let g = 0;
        while (!outcome && !check(c.cond)) {
          if (++g > 32) { outcome = "LOOP_LIMIT"; faultIdx = pos + 1; activeLine = c._line; break; }
          exec(c.body);
        }
      } else if (c.op === "IF") {
        exec(check(c.cond) ? c.yes : c.no);
      }
    }
  };
  exec(program);
  if (!outcome) { outcome = "STOPPED_WITHOUT_SERVING"; faultIdx = pos + 1; activeLine = lines.length; }
  return { map, outcome, pos, steps, faultIdx, lines, activeLine };
}

const state = {
  lang: readSavedLang(),
  world: "crystal",
  syntax: "js",
  predictions: {
    crystal: null,
    pizza: null,
    maze: null,
  },
  runStarted: {
    crystal: false,
    pizza: false,
    maze: false,
  },
  crystal: {
    grid: DEFAULT_CRYSTAL_GRID.map((row) => [...row]),
    startRow: DEFAULT_CRYSTAL_START.r,
    startCol: DEFAULT_CRYSTAL_START.c,
    moves: [],
    mode: "level",
    painterOn: false,
    userCrafted: false,
  },
  pizza: {
    initialSlices: 2,
    guardStock: true,
    guardFifo: false,
    events: [
      { type: "ORDER", guest: "Mia", slices: 3 },
      { type: "ORDER", guest: "Leo", slices: 1 },
      { type: "BAKE", slices: 2 },
    ],
    tickCursor: 0,
    buggyBaseline: "auto",
    userCrafted: false,
  },
  maze: {
    grid: PRESET_MAZE_LAVA_BAIT.map((row) => [...row]),
    brush: 0,
    raceFrame: 0,
    codeAlgo: "dijkstra",
    raceTimer: null,
    userCrafted: false,
  },
  riverBridgeCode: readInitialRiverBridgeCode(),
  shareFlash: null,
};

const el = (id) => document.getElementById(id);

function clearChildren(node) {
  while (node.firstChild) {
    node.removeChild(node.firstChild);
  }
}

function setRichText(node, text) {
  clearChildren(node);
  if (typeof text !== "string" || !text.includes("`")) {
    node.textContent = text ?? "";
    return;
  }
  const parts = text.split("`");
  for (let i = 0; i < parts.length; i += 1) {
    if (parts[i].length === 0) continue;
    if (i % 2 === 1) {
      const c = document.createElement("code");
      c.textContent = parts[i];
      node.appendChild(c);
    } else {
      node.appendChild(document.createTextNode(parts[i]));
    }
  }
}

function makeEl(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) {
    if (className !== "line-src" && typeof text === "string" && text.includes("`")) {
      setRichText(node, text);
    } else {
      node.textContent = text;
    }
  }
  return node;
}

function renderCodeList(olNode, lines, activeLineOneBased) {
  clearChildren(olNode);
  lines.forEach((src, idx) => {
    const li = makeEl("li", idx + 1 === activeLineOneBased ? "code-line is-highlighted" : "code-line");
    const no = makeEl("span", "line-no", String(idx + 1));
    const code = makeEl("span", "line-src", src);
    li.append(no, code);
    olNode.appendChild(li);
  });
}

function syncShareInput() {
  let code = "";
  if (state.world === "crystal") {
    code = encodeArenaCode({
      world: "crystal",
      grid: state.crystal.grid,
      startRow: state.crystal.startRow,
      startCol: state.crystal.startCol,
      mode: state.crystal.mode,
      moves: state.crystal.moves,
    });
  } else if (state.world === "pizza") {
    code = encodeArenaCode({
      world: "pizza",
      initialSlices: state.pizza.initialSlices,
      guardStock: state.pizza.guardStock,
      guardFifo: state.pizza.guardFifo,
      buggyBaseline: state.pizza.buggyBaseline,
      events: state.pizza.events,
    });
  } else {
    code = encodeArenaCode({
      world: "maze",
      grid: state.maze.grid,
    });
  }
  const input = el("share-input");
  if (input && code) {
    input.value = code;
  }
}

function worldRunHasStarted(worldKey) {
  if (state.runStarted[worldKey]) return true;
  if (worldKey === "crystal") return state.crystal.moves.length > 0;
  if (worldKey === "pizza") return state.pizza.tickCursor > 0;
  return state.maze.raceFrame > 0;
}

function renderPredictionBlock(worldKey, copyBlock, prefix, t) {
  setRichText(el(`${prefix}-predict-q`), copyBlock.predictQ);
  const optsWrap = el(`${prefix}-predict-opts`);
  const fb = el(`${prefix}-predict-feedback`);
  clearChildren(optsWrap);

  const chosenId = state.predictions[worldKey];
  const lockedByRun = worldRunHasStarted(worldKey);
  let chosenObj = null;

  for (const opt of copyBlock.predictOpts) {
    const btn = makeEl("button", "ctrl-btn predict-opt-btn", opt.text);
    btn.type = "button";
    btn.disabled = lockedByRun;
    if (chosenId === opt.id) {
      chosenObj = opt;
      btn.classList.add(opt.ok ? "is-correct" : "is-wrong");
    }
    btn.addEventListener("click", () => {
      if (worldRunHasStarted(worldKey)) return;
      state.predictions[worldKey] = opt.id;
      if (opt.ok) audio.crystalChime(2);
      else audio.stepGround();
      renderAll();
    });
    optsWrap.appendChild(btn);
  }

  if (chosenObj) {
    fb.hidden = false;
    setRichText(fb, chosenObj.ok ? copyBlock.predictRight : copyBlock.predictWrong);
  } else if (lockedByRun) {
    fb.hidden = false;
    setRichText(fb, t.predictLockedNote);
  } else {
    fb.hidden = true;
  }
}

function renderFrontDoor(t) {
  document.documentElement.lang = state.lang;
  const wingLink = el("wing-breadcrumb");
  wingLink.textContent = t.breadcrumb;
  wingLink.href = `../index.html#${state.lang}`;
  el("eyebrow").textContent = t.eyebrow;
  el("course-title").textContent = t.title;
  el("front-pitch").textContent = t.pitch;
  el("rosetta-aside").textContent = t.rosettaNote;
  el("build-promise").textContent = t.buildPromise;
  el("map-stage-1").textContent = t.mapStage1;
  el("map-stage-2").textContent = t.mapStage2;
  el("map-stage-3").textContent = t.mapStage3;
  el("map-caption").textContent = t.mapCaption;
  el("toc-heading").textContent = t.tocHeading;

  el("sound-toggle-btn").textContent = audio.isEnabled() ? t.soundOn : t.soundOff;

  for (const btn of document.querySelectorAll(".lang-btn")) {
    const active = normalizeLang(btn.dataset.lang) === state.lang;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", active ? "true" : "false");
  }

  for (const sBtn of document.querySelectorAll(".syntax-btn")) {
    const active = sBtn.dataset.syntax === state.syntax;
    sBtn.classList.toggle("is-active", active);
    sBtn.textContent = sBtn.dataset.syntax === "js" ? t.syntaxJs : t.syntaxPy;
  }

  const toc = el("world-toc");
  const quick = el("world-quick-tabs");
  clearChildren(toc);
  clearChildren(quick);

  t.worlds.forEach((w) => {
    const li = document.createElement("li");
    const tocBtn = makeEl("button", w.id === state.world ? "toc-btn is-current" : "toc-btn");
    tocBtn.type = "button";
    tocBtn.dataset.world = w.id;
    tocBtn.appendChild(makeEl("span", "", w.tocLine));
    tocBtn.appendChild(makeEl("span", "mono", "→"));
    tocBtn.addEventListener("click", () => switchWorld(w.id, true));
    li.appendChild(tocBtn);
    toc.appendChild(li);

    const qBtn = makeEl(
      "button",
      w.id === state.world ? "ctrl-btn world-tab-btn is-active" : "ctrl-btn world-tab-btn",
      w.shortTab
    );
    qBtn.type = "button";
    qBtn.dataset.world = w.id;
    qBtn.setAttribute("role", "tab");
    qBtn.setAttribute("aria-selected", w.id === state.world ? "true" : "false");
    qBtn.addEventListener("click", () => switchWorld(w.id, false));
    quick.appendChild(qBtn);
  });

  el("world-crystal").hidden = state.world !== "crystal";
  el("world-pizza").hidden = state.world !== "pizza";
  el("world-maze").hidden = state.world !== "maze";

  el("share-title").textContent = t.shareTitle;
  el("share-load-btn").textContent = t.shareLoad;
  el("share-save-btn").textContent = t.shareSave;
  const restoreBtn = el("share-restore-btn");
  restoreBtn.textContent = t.shareRestore;
  restoreBtn.disabled = !readSavedArenaBookmark();
  el("share-copy-btn").textContent = t.shareCopy;
  el("share-reset-btn").textContent = t.shareReset;

  // Cross-Rung RIVER1 -> Code Counterexample Bridge
  el("bridge-title").textContent = t.bridgeTitle;
  setRichText(el("bridge-desc"), t.bridgeDesc);
  el("bridge-run-btn").textContent = t.bridgeRunBtn;
  el("bridge-frog-btn").textContent = t.bridgeFrogBtn;
  el("bridge-island0-btn").textContent = t.bridgeIsland0Btn;
  const bInput = el("bridge-input");
  if (document.activeElement !== bInput) {
    bInput.value = state.riverBridgeCode;
  }
  const replay = parseAndReplayRiver1(state.riverBridgeCode, state.syntax);
  const verdictEl = el("bridge-verdict");
  if (!replay) {
    verdictEl.textContent = t.bridgeBadMsg;
    verdictEl.classList.remove("is-win");
    renderCodeList(el("bridge-code-lines"), ["// Invalid RIVER1 code"], 1);
  } else {
    const isBreak = replay.outcome !== "DELIVERED_TO_BELL";
    const mapStr = replay.map.join(",");
    verdictEl.textContent = isBreak
      ? t.bridgeBreakFmt(replay.outcome, replay.faultIdx, replay.pos, replay.steps, mapStr)
      : t.bridgeOkFmt(replay.outcome, replay.pos, replay.steps, mapStr);
    verdictEl.classList.toggle("is-win", isBreak);
    renderCodeList(el("bridge-code-lines"), replay.lines, replay.activeLine);
  }

  const shareStatus = el("share-status");
  if (state.shareFlash) {
    shareStatus.hidden = false;
    shareStatus.textContent = t[state.shareFlash] || state.shareFlash;
  } else {
    shareStatus.hidden = true;
  }

  el("field-card-title").textContent = t.fieldCardTitle;
  const fcList = el("field-card-list");
  clearChildren(fcList);
  for (const item of t.fieldCardItems) {
    fcList.appendChild(makeEl("li", "", item));
  }
}

function renderCrystalWorld(t) {
  const cCopy = t.crystal;
  setRichText(el("crystal-heading"), cCopy.heading);
  setRichText(el("crystal-worked"), cCopy.workedIntro);
  el("crystal-step1-badge").textContent = t.step1Badge;
  el("crystal-step2-badge").textContent = t.step2Badge;
  el("crystal-step3-badge").textContent = t.step3Badge;
  el("crystal-step4-badge").textContent = t.step4Badge;

  renderPredictionBlock("crystal", cCopy, "crystal", t);

  el("crystal-preset-stand").textContent = cCopy.presetStand;
  el("crystal-preset-return").textContent = cCopy.presetReturn;
  el("crystal-preset-pace").textContent = cCopy.presetPace;
  el("crystal-clear-btn").textContent = cCopy.clearMoves;

  el("dpad-up").textContent = cCopy.dpadUp;
  el("dpad-left").textContent = cCopy.dpadLeft;
  el("dpad-stay").textContent = cCopy.dpadStay;
  el("dpad-right").textContent = cCopy.dpadRight;
  el("dpad-down").textContent = cCopy.dpadDown;

  const trace = traceCrystalArena(state.crystal.grid, state.crystal.moves, {
    mode: state.crystal.mode,
    startRow: state.crystal.startRow,
    startCol: state.crystal.startCol,
  });

  const banner = el("crystal-exploit-banner");
  banner.textContent = trace.standingExploitTriggered ? cCopy.exploitDone : cCopy.exploitQuest;
  banner.classList.toggle("is-solved", trace.standingExploitTriggered);

  const gridNode = el("crystal-grid");
  const prevFocusCell =
    typeof document !== "undefined" && gridNode.contains(document.activeElement)
      ? { r: document.activeElement.dataset.r, c: document.activeElement.dataset.c }
      : null;
  clearChildren(gridNode);
  for (let r = 0; r < 5; r += 1) {
    for (let c = 0; c < 5; c += 1) {
      const token = trace.grid[r][c];
      const hasPlayer = trace.current.r === r && trace.current.c === c;
      let cls = "arena-cell";
      if (token !== ".") cls += ` pad-${token}`;
      if (hasPlayer) cls += " has-player";
      const cellBtn = makeEl("button", cls);
      cellBtn.type = "button";
      cellBtn.dataset.r = String(r);
      cellBtn.dataset.c = String(c);
      cellBtn.setAttribute("aria-label", `Row ${r + 1} Col ${c + 1} Tile ${token}${hasPlayer ? " Player" : ""}`);
      cellBtn.appendChild(makeEl("span", "", token === "." ? "·" : `◆ ${token}`));
      if (hasPlayer) {
        cellBtn.appendChild(makeEl("span", "player-token", "★ YOU"));
      }
      cellBtn.addEventListener("click", () => handleCrystalCellTap(r, c, trace.current));
      gridNode.appendChild(cellBtn);
    }
  }
  if (prevFocusCell && prevFocusCell.r !== undefined && prevFocusCell.c !== undefined) {
    const nextCell = gridNode.querySelector(`button[data-r="${prevFocusCell.r}"][data-c="${prevFocusCell.c}"]`);
    if (nextCell && typeof nextCell.focus === "function") nextCell.focus({ preventScroll: true });
  }

  const sb = el("crystal-scoreboard");
  clearChildren(sb);
  const tiles = [
    { label: `${cCopy.statsMoves} / ${cCopy.statsBeats}`, val: `${trace.moveCount} / ${trace.beats.length}`, cls: "score-tile" },
    { label: cCopy.buggyBoard, val: `💎 ${trace.buggyScore}`, cls: "score-tile is-buggy" },
    { label: cCopy.yourBoard, val: `💎 ${trace.patchedScore}`, cls: "score-tile is-yours" },
    { label: cCopy.fairBoard, val: `💎 ${trace.fairScore}`, cls: "score-tile" },
  ];
  for (const item of tiles) {
    const box = makeEl("div", item.cls);
    box.appendChild(makeEl("span", "score-label", item.label));
    box.appendChild(makeEl("strong", "score-num", item.val));
    sb.appendChild(box);
  }

  el("crystal-timeline-title").textContent = cCopy.timelineTitle;
  const tl = el("crystal-timeline");
  clearChildren(tl);
  if (trace.beats.length === 0) {
    tl.appendChild(makeEl("span", "small-label", cCopy.timelineEmpty));
  } else {
    for (const b of trace.beats) {
      const diverged = b.buggyDelta !== b.patchedDelta || b.patchedTotal !== b.fairTotal;
      const chip = makeEl(
        "span",
        diverged ? "beat-chip is-diverged" : "beat-chip",
        `#${b.beat} [${b.tile}] Bug:+${b.buggyDelta}(${b.buggyTotal}) | You:+${b.patchedDelta}(${b.patchedTotal})`
      );
      tl.appendChild(chip);
    }
  }

  el("crystal-rule-label").textContent = cCopy.rulePickerLabel;
  const ruleStack = el("crystal-rule-switches");
  clearChildren(ruleStack);
  for (const rule of cCopy.rules) {
    const btn = makeEl(
      "button",
      rule.id === state.crystal.mode ? "ctrl-btn rule-switch-btn is-active" : "ctrl-btn rule-switch-btn"
    );
    btn.type = "button";
    btn.dataset.ruleMode = rule.id;
    const textWrap = makeEl("span", "");
    textWrap.appendChild(makeEl("strong", "", rule.label));
    textWrap.appendChild(makeEl("span", "", ` — ${rule.summary}`));
    btn.appendChild(textWrap);
    btn.addEventListener("click", () => {
      state.crystal.mode = rule.id;
      audio.flipRule();
      renderAll();
    });
    ruleStack.appendChild(btn);
  }

  const lastBeat = trace.beats[trace.beats.length - 1];
  const activeLine = lastBeat ? lastBeat.activeLine : 3;
  renderCodeList(el("crystal-code-lines"), getCrystalCodeLines(state.crystal.mode, state.syntax), activeLine);

  setRichText(el("crystal-outage-aside"), cCopy.outageAside);
  setRichText(el("crystal-counter-title"), cCopy.counterTitle);
  setRichText(el("crystal-painter-btn"), state.crystal.painterOn ? cCopy.painterToggleOn : cCopy.painterToggleOff);
  el("crystal-painter-btn").classList.toggle("brass-fill", state.crystal.painterOn);

  const counterSolved =
    state.crystal.userCrafted &&
    (state.crystal.mode === "once_ever" || state.crystal.mode === "edge") &&
    trace.beats.length >= 1 &&
    trace.beats.length <= 4 &&
    trace.patchedScore !== trace.fairScore;
  const cStatus = el("crystal-counter-status");
  setRichText(cStatus, counterSolved ? cCopy.counterSolved : cCopy.counterPending);
  cStatus.classList.toggle("is-win", counterSolved);

  setRichText(el("crystal-guide-q"), cCopy.guideQ);
}

function handleCrystalCellTap(r, c, currentPos) {
  if (state.crystal.painterOn) {
    if (r === state.crystal.startRow && c === state.crystal.startCol) return;
    const cur = state.crystal.grid[r][c];
    const next = CRYSTAL_TILES[(CRYSTAL_TILES.indexOf(cur) + 1) % CRYSTAL_TILES.length];
    state.crystal.grid[r][c] = next;
    state.crystal.userCrafted = isCustomCrystalState(state.crystal);
    audio.flipRule();
    renderAll();
    return;
  }
  const dr = r - currentPos.r;
  const dc = c - currentPos.c;
  if (dr === 0 && dc === 0) {
    pushCrystalMove("STAY");
  } else if (Math.abs(dr) + Math.abs(dc) === 1) {
    if (dr === -1) pushCrystalMove("UP");
    else if (dr === 1) pushCrystalMove("DOWN");
    else if (dc === -1) pushCrystalMove("LEFT");
    else pushCrystalMove("RIGHT");
  }
}

function pushCrystalMove(dir) {
  if (state.crystal.moves.length >= 24) return;
  state.runStarted.crystal = true;
  state.crystal.moves.push(dir);
  state.crystal.userCrafted = isCustomCrystalState(state.crystal);
  const trace = traceCrystalArena(state.crystal.grid, state.crystal.moves, {
    mode: state.crystal.mode,
    startRow: state.crystal.startRow,
    startCol: state.crystal.startCol,
  });
  const last = trace.beats[trace.beats.length - 1];
  if (last && last.patchedDelta > 0) {
    audio.crystalChime(last.patchedTotal);
  } else if (last && last.buggyDelta > 0) {
    audio.exploitFarm();
  } else {
    audio.stepGround();
  }
  renderAll();
}

function buildPizzaLaneCard(title, snapshot, pCopy, variantClass) {
  const card = makeEl("div", `counter-lane ${variantClass}`);
  card.appendChild(makeEl("h3", "subhead", title));

  card.appendChild(makeEl("div", "small-label", `${pCopy.rackLabel}: ${snapshot.stock}`));
  const rack = makeEl("div", "slice-rack");
  if (snapshot.stock < 0) {
    for (let k = 0; k < Math.abs(snapshot.stock); k += 1) {
      rack.appendChild(makeEl("span", "slice-icon is-air-slice", "-1 AIR!"));
    }
  } else if (snapshot.stock === 0) {
    rack.appendChild(makeEl("span", "small-label", "0"));
  } else {
    for (let k = 0; k < Math.min(12, snapshot.stock); k += 1) {
      rack.appendChild(makeEl("span", "slice-icon", "🍕"));
    }
  }
  card.appendChild(rack);

  card.appendChild(makeEl("div", "small-label", pCopy.waitingLabel));
  const qRow = makeEl("div", "queue-row");
  const details = snapshot.waitingDetails || [];
  if (details.length === 0) {
    qRow.appendChild(makeEl("span", "small-label", pCopy.emptyLine));
  } else {
    details.forEach((entry, idx) => {
      qRow.appendChild(makeEl("span", "guest-ticket", `#${idx + 1} ${entry.guest} (${entry.slices})`));
    });
  }
  card.appendChild(qRow);

  card.appendChild(makeEl("div", "small-label", pCopy.servedLabel));
  const sRow = makeEl("div", "queue-row");
  if (snapshot.served.length === 0) {
    sRow.appendChild(makeEl("span", "small-label", pCopy.noneServed));
  } else {
    snapshot.served.forEach((guest) => {
      sRow.appendChild(makeEl("span", "served-plate", `✓ ${guest}`));
    });
  }
  card.appendChild(sRow);

  return card;
}

function renderPizzaWorld(t) {
  const pCopy = t.pizza;
  setRichText(el("pizza-heading"), pCopy.heading);
  setRichText(el("pizza-worked"), pCopy.workedIntro);
  el("pizza-step1-badge").textContent = t.step1Badge;
  el("pizza-step2-badge").textContent = t.step2Badge;
  el("pizza-step3-badge").textContent = t.step3Badge;
  el("pizza-step4-badge").textContent = t.step4Badge;

  renderPredictionBlock("pizza", pCopy, "pizza", t);

  el("pizza-preset-underflow").textContent = pCopy.presetUnderflow;
  el("pizza-preset-jump").textContent = pCopy.presetJump;
  el("pizza-preset-rush").textContent = pCopy.presetRush;

  const trace = tracePizzaCounter(state.pizza.initialSlices, state.pizza.events, {
    guardStock: state.pizza.guardStock,
    guardFifo: state.pizza.guardFifo,
    buggyBaseline: state.pizza.buggyBaseline,
  });

  const maxTicks = trace.ticks.length;
  const cursor = Math.max(0, Math.min(maxTicks, state.pizza.tickCursor));
  state.pizza.tickCursor = cursor;

  const zeroSnap = {
    stock: trace.initialSlices,
    served: [],
    waitingDetails: [],
    activeLine: 2,
  };
  const curTick = cursor > 0 ? trace.ticks[cursor - 1] : null;
  const buggySnap = curTick ? curTick.buggy : zeroSnap;
  const yourSnap = curTick ? curTick.patched : zeroSnap;
  const fairSnap = curTick ? curTick.fair : zeroSnap;

  const mount = el("pizza-counters-mount");
  clearChildren(mount);
  mount.appendChild(buildPizzaLaneCard(pCopy.buggyCol, buggySnap, pCopy, "has-bug"));
  mount.appendChild(
    buildPizzaLaneCard(
      pCopy.yourCol,
      yourSnap,
      pCopy,
      yourSnap.stock < 0 || yourSnap.jumped ? "has-bug" : trace.matchesFair ? "is-fair" : ""
    )
  );
  mount.appendChild(buildPizzaLaneCard(pCopy.fairCol, fairSnap, pCopy, "is-fair"));

  el("pizza-tick-prev").textContent = pCopy.tickPrev;
  el("pizza-tick-next").textContent = pCopy.tickNext;
  el("pizza-tick-all").textContent = pCopy.tickAll;
  el("pizza-tick-readout").textContent = `Tick ${cursor} / ${maxTicks}`;

  const strip = el("pizza-event-strip");
  clearChildren(strip);
  trace.ticks.forEach((tk, idx) => {
    const label =
      tk.event.type === "ORDER"
        ? `${idx + 1}. ${tk.event.guest}(${tk.event.slices})`
        : `${idx + 1}. Bake +${tk.event.slices}`;
    const diverged =
      tk.patched.stock !== tk.fair.stock ||
      JSON.stringify(tk.patched.served) !== JSON.stringify(tk.fair.served);
    const btn = makeEl("button", diverged ? "ctrl-btn beat-chip is-diverged" : "ctrl-btn beat-chip", label);
    btn.type = "button";
    btn.addEventListener("click", () => {
      state.runStarted.pizza = true;
      state.pizza.tickCursor = idx + 1;
      renderAll();
    });
    strip.appendChild(btn);
  });

  const stockBtn = el("pizza-guard-stock-btn");
  setRichText(stockBtn, state.pizza.guardStock ? pCopy.guardStockBtnOn : pCopy.guardStockBtnOff);
  stockBtn.className = state.pizza.guardStock
    ? "ctrl-btn rule-switch-btn is-active"
    : "ctrl-btn rule-switch-btn is-bug-state";

  const fifoBtn = el("pizza-guard-fifo-btn");
  setRichText(fifoBtn, state.pizza.guardFifo ? pCopy.guardFifoBtnOn : pCopy.guardFifoBtnOff);
  fifoBtn.className = state.pizza.guardFifo
    ? "ctrl-btn rule-switch-btn is-active"
    : "ctrl-btn rule-switch-btn is-bug-state";

  renderCodeList(
    el("pizza-code-lines"),
    getPizzaCodeLines(state.pizza.guardStock, state.pizza.guardFifo, state.syntax),
    yourSnap.activeLine || 5
  );

  setRichText(el("pizza-counter-title"), pCopy.counterTitle);
  el("pizza-builder-label").textContent = pCopy.builderLabel;
  el("pizza-init-minus").textContent = pCopy.initMinus;
  el("pizza-init-plus").textContent = pCopy.initPlus;
  el("pizza-init-badge").textContent = `Stock(0) = ${state.pizza.initialSlices}`;

  el("pizza-add-mia").textContent = pCopy.addMia3;
  el("pizza-add-leo").textContent = pCopy.addLeo1;
  el("pizza-add-zoe").textContent = pCopy.addZoe2;
  el("pizza-add-sam").textContent = pCopy.addSam4;
  el("pizza-bake-1").textContent = pCopy.addBake1;
  el("pizza-bake-2").textContent = pCopy.addBake2;
  el("pizza-bake-4").textContent = pCopy.addBake4;
  el("pizza-pop-btn").textContent = pCopy.popEvent;
  el("pizza-clear-btn").textContent = pCopy.clearEvents;

  const jumpProbe = tracePizzaCounter(state.pizza.initialSlices, state.pizza.events, {
    guardStock: true,
    guardFifo: false,
  });
  const shortJumpProof =
    state.pizza.userCrafted &&
    cursor > 0 &&
    state.pizza.events.length >= 2 &&
    state.pizza.events.length <= 3 &&
    JSON.stringify(jumpProbe.patchedFinal.served) !== JSON.stringify(jumpProbe.fairFinal.served);

  const pStatus = el("pizza-counter-status");
  setRichText(pStatus, shortJumpProof ? pCopy.counterSolved : pCopy.counterPending);
  pStatus.classList.toggle("is-win", shortJumpProof);
  setRichText(el("pizza-guide-q"), pCopy.guideQ);
}

function renderMazeWorld(t) {
  const mCopy = t.maze;
  setRichText(el("maze-heading"), mCopy.heading);
  setRichText(el("maze-worked"), mCopy.workedIntro);
  el("maze-step1-badge").textContent = t.step1Badge;
  el("maze-step2-badge").textContent = t.step2Badge;
  el("maze-step3-badge").textContent = t.step3Badge;
  el("maze-step4-badge").textContent = t.step4Badge;

  renderPredictionBlock("maze", mCopy, "maze", t);

  el("maze-preset-bait").textContent = mCopy.presetBait;
  el("maze-preset-pocket").textContent = mCopy.presetPocket;
  el("maze-preset-volcano").textContent = mCopy.presetVolcano;
  el("maze-size-4").textContent = mCopy.size4;
  el("maze-size-5").textContent = mCopy.size5;
  el("maze-size-7").textContent = mCopy.size7;

  el("maze-brush-label").textContent = mCopy.brushLabel;
  el("brush-wall").textContent = mCopy.brushWall;
  el("brush-road").textContent = mCopy.brushRoad;
  el("brush-mud").textContent = mCopy.brushMud;
  el("brush-lava").textContent = mCopy.brushLava;

  for (const bBtn of document.querySelectorAll(".brush-btn")) {
    bBtn.classList.toggle("is-active", Number(bBtn.dataset.brush) === state.maze.brush);
  }

  const race = traceTollMazeRace(state.maze.grid);
  const maxFrame = Math.max(0, race.maxRaceFrames - 1);
  const frame = Math.max(0, Math.min(maxFrame, state.maze.raceFrame));
  state.maze.raceFrame = frame;

  const posAt = (bot) => {
    if (!bot.path || bot.path.length === 0) return null;
    return bot.path[Math.min(frame, bot.path.length - 1)];
  };
  const gPos = posAt(race.bots.greedy);
  const bPos = posAt(race.bots.bfs);
  const dPos = posAt(race.bots.dijkstra);

  const dPathSet = new Set(
    race.bots.dijkstra.path.slice(0, frame + 1).map(([pr, pc]) => `${pr},${pc}`)
  );

  const gridEl = el("maze-grid");
  gridEl.dataset.cols = String(race.cols);
  clearChildren(gridEl);

  for (let r = 0; r < race.rows; r += 1) {
    for (let c = 0; c < race.cols; c += 1) {
      const val = race.grid[r][c];
      const isStart = r === 0 && c === 0;
      const isGoal = r === race.rows - 1 && c === race.cols - 1;
      let cls = "maze-cell";
      if (val < 0) cls += " is-wall";
      else if (val >= 6) cls += " is-lava";
      else if (val > 0) cls += " is-mud";
      if (dPathSet.has(`${r},${c}`) && val >= 0) cls += " on-dijkstra";

      const cell = makeEl("button", cls);
      cell.type = "button";
      const label = isStart ? "S:0" : isGoal ? `G:${val}` : val < 0 ? "#" : String(val);
      cell.setAttribute("aria-label", `Row ${r + 1} Col ${c + 1} ${label}`);
      cell.appendChild(makeEl("span", "", label));

      const pips = makeEl("span", "bot-dots");
      if (gPos && gPos[0] === r && gPos[1] === c) pips.appendChild(makeEl("span", "bot-pip pip-G", "G"));
      if (bPos && bPos[0] === r && bPos[1] === c) pips.appendChild(makeEl("span", "bot-pip pip-B", "B"));
      if (dPos && dPos[0] === r && dPos[1] === c) pips.appendChild(makeEl("span", "bot-pip pip-D", "D"));
      if (pips.childNodes.length > 0) cell.appendChild(pips);

      cell.addEventListener("click", () => paintMazeCell(r, c, race.rows, race.cols));
      gridEl.appendChild(cell);
    }
  }

  el("maze-race-run").textContent = mCopy.raceRun;
  el("maze-race-prev").textContent = mCopy.racePrev;
  el("maze-race-next").textContent = mCopy.raceNext;
  el("maze-race-end").textContent = mCopy.raceEnd;
  el("maze-frame-readout").textContent = `Step ${frame} / ${maxFrame}`;

  const sb = el("maze-scoreboard");
  clearChildren(sb);
  const rowsInfo = [
    { title: mCopy.botGreedy, bot: race.bots.greedy, cls: "bot-card" },
    { title: mCopy.botBfs, bot: race.bots.bfs, cls: "bot-card" },
    { title: mCopy.botDijkstra, bot: race.bots.dijkstra, cls: "bot-card bot-dijkstra" },
  ];
  for (const item of rowsInfo) {
    const card = makeEl("div", item.cls);
    card.appendChild(makeEl("strong", "", item.title));
    if (frame === 0) {
      card.appendChild(makeEl("div", "", t.mazeReadyAtStart));
    } else {
      const statusText = item.bot.reached ? mCopy.statusReached : mCopy.statusTrapped;
      card.appendChild(makeEl("div", "", statusText));
      const costDisp = item.bot.reached ? String(item.bot.totalCost) : `${item.bot.damageSoFar ?? "—"} (X)`;
      card.appendChild(
        makeEl(
          "div",
          "mono",
          `${mCopy.colSteps}: ${item.bot.steps ?? "—"} · ${mCopy.colWave}: ${item.bot.wavefrontCount} · ${mCopy.colCost}: ${costDisp}`
        )
      );
    }
    sb.appendChild(card);
  }

  const dBtn = el("maze-code-dijkstra");
  const bBtn = el("maze-code-bfs");
  setRichText(dBtn, mCopy.codeToggleDijkstra);
  setRichText(bBtn, mCopy.codeToggleBfs);
  dBtn.classList.toggle("is-active", state.maze.codeAlgo === "dijkstra");
  bBtn.classList.toggle("is-active", state.maze.codeAlgo === "bfs");

  setRichText(el("maze-pq-title"), mCopy.pqTitle);
  const pqSnaps = race.bots.dijkstra.pqSnapshots;
  const snapIdx = Math.min(pqSnaps.length - 1, frame);
  const snap = pqSnaps[snapIdx];
  const pqReadout = el("maze-pq-readout");
  if (snap) {
    const frontStr =
      snap.frontier.length > 0
        ? snap.frontier.map((f) => `[${f.cost}, (${f.r},${f.c})]`).join("  ")
        : "[]";
    pqReadout.textContent = `popMin -> [${snap.popped.cost}, (${snap.popped.r},${snap.popped.c})] | pq = ${frontStr}`;
  } else {
    pqReadout.textContent = "pq = [[0, (0,0)]]";
  }

  renderCodeList(el("maze-code-lines"), getMazeCodeLines(state.maze.codeAlgo, state.syntax), 5);

  setRichText(el("maze-break-title"), mCopy.breakTitle);
  const showMazeVerdict = frame > 0 && state.maze.userCrafted;
  const gBadge = el("maze-badge-greedy");
  gBadge.textContent = showMazeVerdict && race.challenges.greedyBroken ? mCopy.badgeGreedyOk : mCopy.badgeGreedyWait;
  gBadge.classList.toggle("is-met", showMazeVerdict && race.challenges.greedyBroken);

  const bBadge = el("maze-badge-bfs");
  bBadge.textContent = showMazeVerdict && race.challenges.bfsPays3x ? mCopy.badgeBfsOk : mCopy.badgeBfsWait;
  bBadge.classList.toggle("is-met", showMazeVerdict && race.challenges.bfsPays3x);

  const dStatus = el("maze-double-status");
  dStatus.textContent = showMazeVerdict && race.challenges.doubleBreak ? mCopy.doubleWin : "";
  dStatus.classList.toggle("is-win", showMazeVerdict && race.challenges.doubleBreak);

  setRichText(el("maze-guide-q"), mCopy.guideQ);
}

function paintMazeCell(r, c, rows, cols) {
  if (r === 0 && c === 0) return;
  const brush = state.maze.brush;
  if (r === rows - 1 && c === cols - 1 && brush < 0) return;
  state.maze.grid[r][c] = brush;
  const mCode = encodeArenaCode({ world: "maze", grid: state.maze.grid });
  state.maze.userCrafted = !BUILTIN_MAZE_CODES.has(mCode);
  state.runStarted.maze = true;
  state.maze.raceFrame = 99;
  audio.lavaSizzle(Math.max(0, brush));
  renderAll();
}

function resizeMazeCanvas(n) {
  const fresh = Array.from({ length: n }, () => Array(n).fill(0));
  state.maze.grid = fresh;
  state.maze.userCrafted = false;
  state.maze.raceFrame = 0;
  audio.flipRule();
  renderAll();
}

function startMazeRaceAnimation() {
  if (state.maze.raceTimer) {
    clearInterval(state.maze.raceTimer);
    state.maze.raceTimer = null;
  }
  const race = traceTollMazeRace(state.maze.grid);
  const maxFrame = Math.max(0, race.maxRaceFrames - 1);
  state.maze.raceFrame = 0;
  renderAll();

  state.maze.raceTimer = setInterval(() => {
    if (state.maze.raceFrame >= maxFrame) {
      clearInterval(state.maze.raceTimer);
      state.maze.raceTimer = null;
      if (race.challenges.doubleBreak) audio.victoryChord();
      return;
    }
    state.maze.raceFrame += 1;
    audio.stepGround();
    renderAll();
  }, 240);
}

function switchWorld(nextWorld, scrollToSection) {
  state.world = nextWorld;
  state.shareFlash = null;
  audio.flipRule();
  renderAll();
  if (scrollToSection) {
    const target = el(`world-${nextWorld}`);
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function renderAll() {
  const t = UI_COPY[state.lang] || UI_COPY.en;
  renderFrontDoor(t);
  renderCrystalWorld(t);
  renderPizzaWorld(t);
  renderMazeWorld(t);
  syncShareInput();
}

function bindEvents() {
  for (const btn of document.querySelectorAll(".lang-btn")) {
    btn.addEventListener("click", () => {
      state.lang = normalizeLang(btn.dataset.lang);
      saveLang(state.lang);
      renderAll();
    });
  }

  el("sound-toggle-btn").addEventListener("click", () => {
    audio.toggle();
    if (audio.isEnabled()) audio.crystalChime(0);
    renderAll();
  });

  for (const sBtn of document.querySelectorAll(".syntax-btn")) {
    sBtn.addEventListener("click", () => {
      state.syntax = sBtn.dataset.syntax === "py" ? "py" : "js";
      audio.flipRule();
      renderAll();
    });
  }

  for (const dBtn of document.querySelectorAll(".dpad-btn")) {
    dBtn.addEventListener("click", () => pushCrystalMove(dBtn.dataset.move));
  }

  window.addEventListener("keydown", (ev) => {
    if (state.world !== "crystal") return;
    const active = document.activeElement;
    const tag = active?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if (!active || (!active.closest("#crystal-grid") && !active.closest(".dpad-wrap"))) return;
    const keyMap = {
      ArrowUp: "UP",
      KeyW: "UP",
      ArrowDown: "DOWN",
      KeyS: "DOWN",
      ArrowLeft: "LEFT",
      KeyA: "LEFT",
      ArrowRight: "RIGHT",
      KeyD: "RIGHT",
      Space: "STAY",
    };
    if (Object.hasOwn(keyMap, ev.code)) {
      ev.preventDefault();
      pushCrystalMove(keyMap[ev.code]);
    }
  });

  el("crystal-preset-stand").addEventListener("click", () => {
    state.crystal.grid = DEFAULT_CRYSTAL_GRID.map((r) => [...r]);
    state.crystal.moves = ["RIGHT", "STAY", "STAY", "STAY", "STAY"];
    state.crystal.userCrafted = false;
    state.runStarted.crystal = true;
    audio.exploitFarm();
    renderAll();
  });

  el("crystal-preset-return").addEventListener("click", () => {
    state.crystal.grid = DEFAULT_CRYSTAL_GRID.map((r) => [...r]);
    state.crystal.moves = ["RIGHT", "LEFT", "DOWN", "UP", "RIGHT"];
    state.crystal.userCrafted = false;
    state.runStarted.crystal = true;
    audio.crystalChime(1);
    renderAll();
  });

  el("crystal-preset-pace").addEventListener("click", () => {
    state.crystal.grid = DEFAULT_CRYSTAL_GRID.map((r) => [...r]);
    state.crystal.moves = ["RIGHT", "RIGHT", "LEFT", "RIGHT"];
    state.crystal.userCrafted = false;
    state.runStarted.crystal = true;
    audio.exploitFarm();
    renderAll();
  });

  el("crystal-clear-btn").addEventListener("click", () => {
    state.crystal.moves = [];
    state.crystal.userCrafted = false;
    state.runStarted.crystal = false;
    audio.stepGround();
    renderAll();
  });

  el("crystal-painter-btn").addEventListener("click", () => {
    state.crystal.painterOn = !state.crystal.painterOn;
    audio.flipRule();
    renderAll();
  });

  // World 2 events
  el("pizza-preset-underflow").addEventListener("click", () => {
    state.pizza.initialSlices = 2;
    state.pizza.guardStock = false;
    state.pizza.guardFifo = false;
    state.pizza.buggyBaseline = "underflow";
    state.pizza.userCrafted = false;
    state.runStarted.pizza = true;
    state.pizza.events = [
      { type: "ORDER", guest: "Mia", slices: 3 },
      { type: "ORDER", guest: "Leo", slices: 1 },
    ];
    state.pizza.tickCursor = 2;
    audio.underflowBuzz();
    renderAll();
  });

  el("pizza-preset-jump").addEventListener("click", () => {
    state.pizza.initialSlices = 2;
    state.pizza.guardStock = true;
    state.pizza.guardFifo = false;
    state.pizza.buggyBaseline = "auto";
    state.pizza.userCrafted = false;
    state.runStarted.pizza = true;
    state.pizza.events = [
      { type: "ORDER", guest: "Mia", slices: 3 },
      { type: "ORDER", guest: "Leo", slices: 1 },
      { type: "BAKE", slices: 2 },
    ];
    state.pizza.tickCursor = 3;
    audio.underflowBuzz();
    renderAll();
  });

  el("pizza-preset-rush").addEventListener("click", () => {
    state.pizza.initialSlices = 1;
    state.pizza.guardStock = true;
    state.pizza.guardFifo = true;
    state.pizza.buggyBaseline = "auto";
    state.pizza.userCrafted = false;
    state.runStarted.pizza = true;
    state.pizza.events = [
      { type: "ORDER", guest: "Mia", slices: 3 },
      { type: "ORDER", guest: "Zoe", slices: 2 },
      { type: "ORDER", guest: "Leo", slices: 1 },
      { type: "BAKE", slices: 6 },
    ];
    state.pizza.tickCursor = 4;
    audio.pizzaBell();
    renderAll();
  });

  el("pizza-guard-stock-btn").addEventListener("click", () => {
    state.pizza.guardStock = !state.pizza.guardStock;
    audio.flipRule();
    renderAll();
  });

  el("pizza-guard-fifo-btn").addEventListener("click", () => {
    state.pizza.guardFifo = !state.pizza.guardFifo;
    if (state.pizza.guardStock && state.pizza.guardFifo) audio.pizzaBell();
    else audio.flipRule();
    renderAll();
  });

  el("pizza-tick-prev").addEventListener("click", () => {
    state.pizza.tickCursor = Math.max(0, state.pizza.tickCursor - 1);
    audio.stepGround();
    renderAll();
  });

  el("pizza-tick-next").addEventListener("click", () => {
    state.runStarted.pizza = true;
    state.pizza.tickCursor = Math.min(state.pizza.events.length, state.pizza.tickCursor + 1);
    audio.stepGround();
    renderAll();
  });

  el("pizza-tick-all").addEventListener("click", () => {
    state.runStarted.pizza = true;
    state.pizza.tickCursor = state.pizza.events.length;
    audio.pizzaBell();
    renderAll();
  });

  el("pizza-init-minus").addEventListener("click", () => {
    state.pizza.initialSlices = Math.max(0, state.pizza.initialSlices - 1);
    state.pizza.userCrafted = isCustomPizzaState(state.pizza);
    renderAll();
  });

  el("pizza-init-plus").addEventListener("click", () => {
    state.pizza.initialSlices = Math.min(12, state.pizza.initialSlices + 1);
    state.pizza.userCrafted = isCustomPizzaState(state.pizza);
    renderAll();
  });

  for (const id of ["pizza-add-mia", "pizza-add-leo", "pizza-add-zoe", "pizza-add-sam"]) {
    const btn = el(id);
    btn.addEventListener("click", () => {
      if (state.pizza.events.length >= 16) return;
      state.runStarted.pizza = true;
      state.pizza.events.push({
        type: "ORDER",
        guest: btn.dataset.guest,
        slices: Number(btn.dataset.slices),
      });
      state.pizza.userCrafted = isCustomPizzaState(state.pizza);
      state.pizza.tickCursor = state.pizza.events.length;
      audio.stepGround();
      renderAll();
    });
  }

  for (const id of ["pizza-bake-1", "pizza-bake-2", "pizza-bake-4"]) {
    const btn = el(id);
    btn.addEventListener("click", () => {
      if (state.pizza.events.length >= 16) return;
      state.runStarted.pizza = true;
      state.pizza.events.push({
        type: "BAKE",
        slices: Number(btn.dataset.bake),
      });
      state.pizza.userCrafted = isCustomPizzaState(state.pizza);
      state.pizza.tickCursor = state.pizza.events.length;
      audio.pizzaBell();
      renderAll();
    });
  }

  el("pizza-pop-btn").addEventListener("click", () => {
    state.pizza.events.pop();
    state.pizza.userCrafted = isCustomPizzaState(state.pizza);
    state.pizza.tickCursor = state.pizza.events.length;
    if (state.pizza.tickCursor > 0) state.runStarted.pizza = true;
    renderAll();
  });

  el("pizza-clear-btn").addEventListener("click", () => {
    state.pizza.events = [];
    state.pizza.tickCursor = 0;
    state.pizza.userCrafted = false;
    state.runStarted.pizza = false;
    renderAll();
  });

  // World 3 events
  for (const bBtn of document.querySelectorAll(".brush-btn")) {
    bBtn.addEventListener("click", () => {
      state.maze.brush = Number(bBtn.dataset.brush);
      audio.flipRule();
      renderAll();
    });
  }

  el("maze-preset-bait").addEventListener("click", () => {
    state.maze.grid = PRESET_MAZE_LAVA_BAIT.map((r) => [...r]);
    state.maze.userCrafted = false;
    state.runStarted.maze = true;
    state.maze.raceFrame = 99;
    audio.lavaSizzle(9);
    renderAll();
  });

  el("maze-preset-pocket").addEventListener("click", () => {
    state.maze.grid = PRESET_MAZE_GREEDY_POCKET.map((r) => [...r]);
    state.maze.userCrafted = false;
    state.runStarted.maze = true;
    state.maze.raceFrame = 99;
    audio.flipRule();
    renderAll();
  });

  el("maze-preset-volcano").addEventListener("click", () => {
    state.maze.grid = PRESET_MAZE_VOLCANO_7X7.map((r) => [...r]);
    state.maze.userCrafted = false;
    state.runStarted.maze = true;
    state.maze.raceFrame = 99;
    audio.lavaSizzle(9);
    renderAll();
  });

  el("maze-size-4").addEventListener("click", () => resizeMazeCanvas(4));
  el("maze-size-5").addEventListener("click", () => resizeMazeCanvas(5));
  el("maze-size-7").addEventListener("click", () => resizeMazeCanvas(7));

  el("maze-race-run").addEventListener("click", () => {
    state.runStarted.maze = true;
    startMazeRaceAnimation();
  });
  el("maze-race-prev").addEventListener("click", () => {
    state.maze.raceFrame = Math.max(0, state.maze.raceFrame - 1);
    audio.stepGround();
    renderAll();
  });
  el("maze-race-next").addEventListener("click", () => {
    state.runStarted.maze = true;
    state.maze.raceFrame += 1;
    audio.stepGround();
    renderAll();
  });
  el("maze-race-end").addEventListener("click", () => {
    state.runStarted.maze = true;
    state.maze.raceFrame = 99;
    audio.victoryChord();
    renderAll();
  });

  el("maze-code-dijkstra").addEventListener("click", () => {
    state.maze.codeAlgo = "dijkstra";
    audio.flipRule();
    renderAll();
  });
  el("maze-code-bfs").addEventListener("click", () => {
    state.maze.codeAlgo = "bfs";
    audio.flipRule();
    renderAll();
  });

  // Cross-Rung RIVER1 Bridge events
  el("bridge-run-btn").addEventListener("click", () => {
    state.riverBridgeCode = el("bridge-input").value.trim();
    audio.flipRule();
    renderAll();
  });
  el("bridge-frog-btn").addEventListener("click", () => {
    state.riverBridgeCode = "RIVER1-WWIWWB-UdoLScV";
    el("bridge-input").value = state.riverBridgeCode;
    audio.exploitFarm();
    renderAll();
  });
  el("bridge-island0-btn").addEventListener("click", () => {
    state.riverBridgeCode = "RIVER1-IWWB-LSUboFwoLSeSccV";
    el("bridge-input").value = state.riverBridgeCode;
    audio.exploitFarm();
    renderAll();
  });

  // Share bar
  function applyDecodedArenaState(parsed, flashKey) {
    state.world = parsed.world;
    if (parsed.world === "crystal") {
      state.crystal.grid = parsed.grid;
      state.crystal.startRow = parsed.startRow;
      state.crystal.startCol = parsed.startCol;
      state.crystal.mode = parsed.mode;
      state.crystal.moves = parsed.moves;
      state.crystal.userCrafted = isCustomCrystalState(parsed);
      state.runStarted.crystal = state.runStarted.crystal || parsed.moves.length > 0;
    } else if (parsed.world === "pizza") {
      state.pizza.initialSlices = parsed.initialSlices;
      state.pizza.guardStock = parsed.guardStock;
      state.pizza.guardFifo = parsed.guardFifo;
      state.pizza.buggyBaseline = parsed.buggyBaseline === "underflow" ? "underflow" : "auto";
      state.pizza.events = parsed.events;
      state.pizza.tickCursor = parsed.events.length;
      state.pizza.userCrafted = isCustomPizzaState(parsed);
      state.runStarted.pizza = state.runStarted.pizza || parsed.events.length > 0;
    } else if (parsed.world === "maze") {
      state.maze.grid = parsed.grid;
      state.maze.raceFrame = 99;
      const mCode = encodeArenaCode({ world: "maze", grid: parsed.grid });
      state.maze.userCrafted = !BUILTIN_MAZE_CODES.has(mCode);
      state.runStarted.maze = true;
    }
    state.shareFlash = flashKey;
    audio.victoryChord();
    renderAll();
  }

  el("share-load-btn").addEventListener("click", () => {
    const parsed = decodeArenaCode(el("share-input").value);
    if (!parsed) {
      state.shareFlash = "shareInvalid";
      audio.underflowBuzz();
      renderAll();
      return;
    }
    applyDecodedArenaState(parsed, "shareLoadedOk");
  });

  el("share-save-btn").addEventListener("click", () => {
    const val = el("share-input").value;
    if (decodeArenaCode(val) && typeof window !== "undefined") {
      try {
        if (window.localStorage) {
          window.localStorage.setItem(ARENA_BOOKMARK_KEY, val);
        }
      } catch (err) {
        if (err) return;
      }
      state.shareFlash = "shareSavedOk";
      audio.crystalChime(2);
      renderAll();
    }
  });

  el("share-restore-btn").addEventListener("click", () => {
    const saved = readSavedArenaBookmark();
    if (!saved) {
      state.shareFlash = "shareNoSaved";
      audio.underflowBuzz();
      renderAll();
      return;
    }
    const parsed = decodeArenaCode(saved);
    if (!parsed) {
      state.shareFlash = "shareInvalid";
      renderAll();
      return;
    }
    applyDecodedArenaState(parsed, "shareRestoredOk");
  });

  el("share-copy-btn").addEventListener("click", () => {
    const val = el("share-input").value;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(val);
    }
    state.shareFlash = "shareCopied";
    audio.crystalChime(3);
    renderAll();
  });

  el("share-reset-btn").addEventListener("click", () => {
    if (state.world === "crystal") {
      state.crystal.grid = DEFAULT_CRYSTAL_GRID.map((r) => [...r]);
      state.crystal.moves = [];
      state.crystal.mode = "level";
      state.crystal.painterOn = false;
      state.crystal.userCrafted = false;
      state.runStarted.crystal = false;
    } else if (state.world === "pizza") {
      state.pizza.initialSlices = 2;
      state.pizza.guardStock = true;
      state.pizza.guardFifo = false;
      state.pizza.buggyBaseline = "auto";
      state.pizza.events = [
        { type: "ORDER", guest: "Mia", slices: 3 },
        { type: "ORDER", guest: "Leo", slices: 1 },
        { type: "BAKE", slices: 2 },
      ];
      state.pizza.tickCursor = 0;
      state.pizza.userCrafted = false;
      state.runStarted.pizza = false;
    } else {
      state.maze.grid = PRESET_MAZE_LAVA_BAIT.map((r) => [...r]);
      state.maze.raceFrame = 0;
      state.maze.userCrafted = false;
      state.runStarted.maze = false;
    }
    state.shareFlash = null;
    audio.flipRule();
    renderAll();
  });

  window.addEventListener("hashchange", () => {
    const next = readSavedLang();
    if (next !== state.lang) {
      state.lang = next;
      renderAll();
    }
  });
}

if (typeof document !== "undefined") {
  bindEvents();
  renderAll();
}
