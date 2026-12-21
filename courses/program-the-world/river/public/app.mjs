// Interactive Browser Workshop Controller for Tack's River — Breakfast Across the River.
// Connects rules.mjs, stage-svg.mjs, labels.mjs, and audio.mjs with zero external calls
// and strict CSP compatibility.

import {
  cloneProgram,
  decodeShareCode,
  encodeShareCode,
  resumeFromSnapshot,
  sweepAll511Rivers,
  toPythonLines,
  traceRiver,
  validateProgram,
} from "./rules.mjs";
import {
  cellName,
  describeSnapshot,
  GROWNUP_CHALLENGES,
  LANGS,
  OUTCOME_COPY,
  PDF_BY_LANG,
  spaceLabel,
  toPlainSentences,
  UI_TEXT,
  VISITS,
} from "./labels.mjs";
import { renderRiverStageSVG } from "./stage-svg.mjs";
import { createFoley } from "./audio.mjs";

const STORAGE_KEY = "ftl.algo.v1.river";
const LANG_STORAGE_KEY = "ftl.algo.lang.v1";
const foley = createFoley();

function normalizeLangToken(raw) {
  if (!raw) return null;
  const s = String(raw).trim().toLowerCase();
  if (s === "en") return "en";
  if (s === "hi") return "hi";
  if (s === "zh" || s === "zh-hans" || s === "zh-cn") return "zh";
  return null;
}

function langToWingHash(lang) {
  if (lang === "zh") return "zh-Hans";
  return lang;
}

function readSavedBookmark() {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      const v = window.localStorage.getItem(STORAGE_KEY);
      return v && decodeShareCode(v) ? v : null;
    }
  } catch (err) {
    return err ? null : null;
  }
  return null;
}

const state = {
  lang: "en",
  visitId: 1,
  map: [...VISITS[0].defaultMap],
  program: cloneProgram(VISITS[0].starterProgram),
  undoStack: [],
  trace: [],
  stepIndex: 0,
  playing: false,
  timerId: null,
  calmMode: false,
  lookInsideOpen: false,
  paletteOpen: false,
  targetSlot: "",
  selectedCardPath: null,
  predictedFinishCell: null,
  committedPrediction: null,
  runStartedFromZero: false,
  sweepReport: null,
  // Visit 6 Counterexample ("Fool the Grown-Up") state
  activeChallengeId: GROWNUP_CHALLENGES[0].id,
  foolLocked: false,
  foolRevealed: false,
  foolPredictWarning: false,
  selectedTile: 0,
  foolPredictedCell: null,
  committedFoolPrediction: null,
};

function activeSweepReport() {
  if (!state.sweepReport) return null;
  if (state.sweepReport.programKey !== JSON.stringify(state.program)) {
    state.sweepReport = null;
    return null;
  }
  return state.sweepReport;
}

function currentVisit() {
  return VISITS.find((v) => v.id === state.visitId) || VISITS[0];
}

function stopPlayback() {
  state.playing = false;
  if (state.timerId !== null) {
    clearTimeout(state.timerId);
    state.timerId = null;
  }
}

function rebuildTrace(keepStep = false) {
  const prevStep = state.stepIndex;
  state.trace = traceRiver(state.map, state.program);
  if (keepStep) {
    state.stepIndex = Math.min(prevStep, state.trace.length - 1);
  } else {
    state.stepIndex = 0;
    state.committedPrediction = null;
    state.committedFoolPrediction = null;
    state.runStartedFromZero = false;
  }
}

function capturePreRunPrediction() {
  if (state.stepIndex === 0 && !state.runStartedFromZero) {
    state.committedPrediction = state.predictedFinishCell;
    state.committedFoolPrediction = state.foolPredictedCell;
    state.runStartedFromZero = true;
  }
}

function pushUndo() {
  state.undoStack.push(cloneProgram(state.program));
  if (state.undoStack.length > 24) state.undoStack.shift();
}

function getContainerList(program, slotPath) {
  if (!slotPath) return program;
  const parts = slotPath.split(".");
  let cur = program;
  for (let i = 0; i < parts.length; i += 2) {
    const idx = Number(parts[i]);
    const branch = parts[i + 1];
    if (!cur[idx] || !Array.isArray(cur[idx][branch])) return null;
    cur = cur[idx][branch];
  }
  return cur;
}

function ensureValidTargetSlot() {
  const list = getContainerList(state.program, state.targetSlot);
  if (!list) state.targetSlot = "";
}

function resolveCardParent(program, cardPath) {
  if (!cardPath) return null;
  const parts = cardPath.split(".");
  if (parts.length === 1) {
    const idx = Number(parts[0]);
    if (!Number.isInteger(idx) || idx < 0 || idx >= program.length) return null;
    return { list: program, index: idx, slotPath: "" };
  }
  const slotPath = parts.slice(0, -1).join(".");
  const idx = Number(parts[parts.length - 1]);
  const list = getContainerList(program, slotPath);
  if (!list || !Number.isInteger(idx) || idx < 0 || idx >= list.length) return null;
  return { list, index: idx, slotPath };
}

function slotDepth(slotPath) {
  if (!slotPath) return 0;
  return slotPath.split(".").length / 2;
}

function defaultTargetSlotForProgram(prog) {
  for (let i = 0; i < prog.length; i++) {
    if (prog[i].op === "REPEAT" || prog[i].op === "UNTIL") {
      return `${i}.body`;
    }
  }
  return "";
}

function playStepSound(prevSnap, nextSnap) {
  if (!foley.isEnabled()) return;
  if (nextSnap.rivetsFilled > (prevSnap ? prevSnap.rivetsFilled : 0)) {
    foley.rivet(nextSnap.rivetsFilled);
  }
  if (nextSnap.phase === "action") {
    if (nextSnap.outcome === "DELIVERED_TO_BELL") foley.bell();
    else if (nextSnap.outcome === "SERVED_TO_FROG") foley.frog();
    else if (nextSnap.outcome === "STEPPED_IN_WATER" || nextSnap.outcome === "CAUGHT_BY_RESCUE_BOAT") foley.splash();
    else if (
      nextSnap.outcome === "BLOCKED_LAY_ON_LAND" ||
      nextSnap.outcome === "BLOCKED_LAY_ON_PLANK" ||
      nextSnap.outcome === "BUMPED_BELL_DOCK"
    ) {
      foley.bonk();
    } else if (nextSnap.op === "LAY") {
      foley.lay();
    } else if (nextSnap.op === "STEP") {
      const landed = nextSnap.cells[nextSnap.pos];
      foley.step(landed === "I", nextSnap.passes);
    }
  } else if (nextSnap.phase === "test") {
    if (nextSnap.outcome === "LOOP_LIMIT") foley.bonk();
    else foley.test(Boolean(nextSnap.condResult));
  }
}

function scheduleNextTick() {
  if (!state.playing) return;
  const delay = state.calmMode ? 520 : 330;
  state.timerId = setTimeout(() => {
    if (!state.playing) return;
    if (state.stepIndex >= state.trace.length - 1) {
      stopPlayback();
      renderAll();
      return;
    }
    const prev = state.trace[state.stepIndex];
    state.stepIndex++;
    const cur = state.trace[state.stepIndex];
    playStepSound(prev, cur);
    if (state.stepIndex >= state.trace.length - 1) {
      if (state.visitId === 6 && state.foolLocked) {
        state.foolRevealed = true;
      }
      stopPlayback();
    } else {
      scheduleNextTick();
    }
    renderAll();
  }, delay);
}

function startWindAndRun() {
  if (state.playing) {
    stopPlayback();
    renderAll();
    return;
  }
  const effectiveFoolGuess = state.runStartedFromZero
    ? state.committedFoolPrediction
    : state.foolPredictedCell;
  if (state.visitId === 6 && state.foolLocked && effectiveFoolGuess === null) {
    state.foolPredictWarning = true;
    foley.bonk();
    renderAll();
    return;
  }
  state.foolPredictWarning = false;
  if (state.stepIndex >= state.trace.length - 1) {
    if (state.visitId === 6 && state.foolLocked) {
      state.foolRevealed = false;
    }
    rebuildTrace(false);
  } else if (state.stepIndex > 0) {
    const prefix = state.trace.slice(0, state.stepIndex);
    const resumed = resumeFromSnapshot(state.trace[state.stepIndex], state.program);
    state.trace = [...prefix, ...resumed];
  }
  capturePreRunPrediction();
  if (state.trace.length <= 1 && state.visitId === 6 && state.foolLocked) {
    state.foolRevealed = true;
  }
  foley.wind();
  state.playing = true;
  renderAll();
  scheduleNextTick();
}

function stepForward() {
  stopPlayback();
  const effectiveFoolGuess = state.runStartedFromZero
    ? state.committedFoolPrediction
    : state.foolPredictedCell;
  if (state.visitId === 6 && state.foolLocked && effectiveFoolGuess === null) {
    state.foolPredictWarning = true;
    foley.bonk();
    renderAll();
    return;
  }
  state.foolPredictWarning = false;
  if (state.stepIndex < state.trace.length - 1) {
    capturePreRunPrediction();
    const prev = state.trace[state.stepIndex];
    state.stepIndex++;
    const cur = state.trace[state.stepIndex];
    playStepSound(prev, cur);
    if (state.visitId === 6 && state.foolLocked && state.stepIndex >= state.trace.length - 1) {
      state.foolRevealed = true;
    }
  }
  renderAll();
}

function stepBackward() {
  stopPlayback();
  if (state.stepIndex > 0) {
    state.stepIndex--;
  }
  renderAll();
}

function findMistakeStepIndex() {
  for (let i = state.trace.length - 1; i >= 1; i--) {
    const s = state.trace[i];
    if (s.phase === "action" && s.outcome && s.outcome !== "DELIVERED_TO_BELL") {
      if (s.op === "SERVE" && i >= 2 && state.trace[i - 1].phase === "test") {
        return i - 1;
      }
      return i;
    }
    if (s.phase === "test" && s.outcome === "LOOP_LIMIT") {
      return Math.max(1, i - 2);
    }
  }
  return Math.max(0, state.trace.length - 2);
}

function loadVisit(id) {
  stopPlayback();
  const v = VISITS.find((item) => item.id === id) || VISITS[0];
  state.visitId = v.id;
  state.map = [...v.defaultMap];
  state.program = cloneProgram(v.starterProgram);
  state.undoStack = [];
  state.selectedCardPath = null;
  state.predictedFinishCell = null;
  state.sweepReport = null;
  // Auto-open the card palette on Visit 5 where snapping in If/Otherwise is the main task;
  // keep collapsed on Visits 1-4 for calm first-15-seconds focus!
  state.paletteOpen = v.id === 5;

  if (v.id === 6) {
    const ch = GROWNUP_CHALLENGES[0];
    state.activeChallengeId = ch.id;
    state.map = [...ch.startMap];
    state.program = cloneProgram(ch.program);
    state.foolLocked = true;
    state.foolRevealed = false;
    state.foolPredictWarning = false;
    state.selectedTile = 0;
    state.foolPredictedCell = null;
  } else {
    state.foolLocked = false;
    state.foolRevealed = false;
    state.foolPredictWarning = false;
  }

  state.targetSlot = defaultTargetSlotForProgram(state.program);
  rebuildTrace(false);
  renderAll();
}

function mutateProgram(mutator) {
  if (state.visitId === 6 && state.foolLocked) return;
  stopPlayback();
  const draft = cloneProgram(state.program);
  const changed = mutator(draft);
  if (!changed || !validateProgram(draft)) return;
  pushUndo();
  state.program = draft;
  state.sweepReport = null;
  ensureValidTargetSlot();
  rebuildTrace(false);
  renderAll();
}

function cycleLoopHeader(cardPath) {
  mutateProgram((draft) => {
    const ref = resolveCardParent(draft, cardPath);
    if (!ref) return false;
    const node = ref.list[ref.index];
    if (node.op === "REPEAT") {
      ref.list[ref.index] = { op: "UNTIL", cond: "DRY_AHEAD", body: node.body };
      return true;
    }
    if (node.op === "UNTIL" && node.cond === "DRY_AHEAD") {
      ref.list[ref.index] = { op: "UNTIL", cond: "BELL_AHEAD", body: node.body };
      return true;
    }
    if (node.op === "UNTIL" && node.cond === "BELL_AHEAD") {
      ref.list[ref.index] = { op: "REPEAT", count: 5, body: node.body };
      return true;
    }
    return false;
  });
}

function adjustRepeatCount(cardPath, delta) {
  mutateProgram((draft) => {
    const ref = resolveCardParent(draft, cardPath);
    if (!ref) return false;
    const node = ref.list[ref.index];
    if (node.op !== "REPEAT") return false;
    const next = Math.max(0, Math.min(8, node.count + delta));
    if (next === node.count) return false;
    node.count = next;
    return true;
  });
}

function cycleIfHeader(cardPath) {
  mutateProgram((draft) => {
    const ref = resolveCardParent(draft, cardPath);
    if (!ref) return false;
    const node = ref.list[ref.index];
    if (node.op !== "IF") return false;
    node.cond = node.cond === "WATER_AHEAD" ? "ISLAND_AHEAD" : "WATER_AHEAD";
    return true;
  });
}

function addCardToTarget(kind) {
  mutateProgram((draft) => {
    let slot = state.targetSlot;
    let list = getContainerList(draft, slot);
    if (!list) {
      slot = "";
      list = draft;
    }
    if (list.length >= 8) return false;
    const depth = slotDepth(slot);

    let newCard = null;
    if (kind === "LAY") newCard = { op: "LAY" };
    else if (kind === "STEP") newCard = { op: "STEP" };
    else if (kind === "SERVE") newCard = { op: "SERVE" };
    else if (kind === "LOOP") {
      if (depth >= 2) return false;
      newCard =
        state.visitId >= 4
          ? { op: "UNTIL", cond: "BELL_AHEAD", body: [{ op: "LAY" }, { op: "STEP" }] }
          : { op: "REPEAT", count: 5, body: [{ op: "LAY" }, { op: "STEP" }] };
    } else if (kind === "IF") {
      if (depth >= 2) return false;
      newCard = {
        op: "IF",
        cond: "WATER_AHEAD",
        yes: [{ op: "LAY" }, { op: "STEP" }],
        no: [{ op: "STEP" }],
      };
    }
    if (!newCard) return false;

    if (slot === "" && kind !== "SERVE" && list.length > 0 && list[list.length - 1].op === "SERVE") {
      const insertIdx = list.length - 1;
      list.splice(insertIdx, 0, newCard);
      state.selectedCardPath = `${insertIdx}`;
    } else {
      list.push(newCard);
      const newIdx = list.length - 1;
      state.selectedCardPath = slot ? `${slot}.${newIdx}` : `${newIdx}`;
    }
    return true;
  });
}

function moveSelectedCard(delta) {
  if (!state.selectedCardPath) return;
  const curPath = state.selectedCardPath;
  mutateProgram((draft) => {
    const ref = resolveCardParent(draft, curPath);
    if (!ref) return false;
    const targetIdx = ref.index + delta;
    if (targetIdx < 0 || targetIdx >= ref.list.length) return false;
    const [item] = ref.list.splice(ref.index, 1);
    ref.list.splice(targetIdx, 0, item);
    state.selectedCardPath = ref.slotPath ? `${ref.slotPath}.${targetIdx}` : `${targetIdx}`;
    return true;
  });
}

function deleteSelectedCard() {
  if (!state.selectedCardPath) return;
  const curPath = state.selectedCardPath;
  mutateProgram((draft) => {
    const ref = resolveCardParent(draft, curPath);
    if (!ref) return false;
    ref.list.splice(ref.index, 1);
    state.selectedCardPath = null;
    return true;
  });
}

function slotDisplayName(slotPath, t) {
  if (!slotPath) return t.slotTop;
  if (slotPath.endsWith(".yes")) return t.slotYes;
  if (slotPath.endsWith(".no")) return t.slotNo;
  return t.slotLoop;
}

function buildCardStripDOM(t, snap) {
  const container = document.getElementById("card-strip");
  container.innerHTML = "";
  const cardsLocked = state.visitId === 6 && state.foolLocked;
  const showSlots = !cardsLocked && state.paletteOpen;

  const makeSlotBtn = (slotPath, labelText) => {
    if (!showSlots) return null;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `slot-target-btn${state.targetSlot === slotPath ? " is-target" : ""}`;
    btn.textContent = labelText;
    btn.addEventListener("click", () => {
      state.targetSlot = slotPath;
      renderAll();
    });
    return btn;
  };

  const renderList = (list, prefix, depth) => {
    const frag = document.createDocumentFragment();
    if (list.length === 0) {
      const p = document.createElement("p");
      p.className = "empty-branch-note";
      p.textContent = prefix ? t.emptyBranch : t.emptyStrip;
      frag.appendChild(p);
      return frag;
    }

    for (let i = 0; i < list.length; i++) {
      const c = list[i];
      const path = prefix ? `${prefix}.${i}` : `${i}`;
      const cardEl = document.createElement("div");
      const isRunning =
        !(state.visitId === 6 && state.foolLocked && !state.foolRevealed) &&
        snap.activePath === path;
      const isSelected = !cardsLocked && state.selectedCardPath === path;
      cardEl.className = `inst-card${isRunning ? " is-running" : ""}${isSelected ? " is-selected" : ""}`;
      cardEl.dataset.cardPath = path;

      const row = document.createElement("div");
      row.className = "card-row";

      const mainBtn = document.createElement("button");
      mainBtn.type = "button";
      mainBtn.className = "card-select-btn";

      const icon = document.createElement("span");
      icon.className = "card-icon";
      const labelSpan = document.createElement("span");

      if (c.op === "LAY") {
        icon.textContent = "🪵";
        labelSpan.textContent = t.cardLay;
      } else if (c.op === "STEP") {
        icon.textContent = "🐾";
        labelSpan.textContent = t.cardStep;
      } else if (c.op === "SERVE") {
        icon.textContent = "🥞";
        labelSpan.textContent = t.cardServe;
      } else if (c.op === "REPEAT") {
        icon.textContent = "↻";
        labelSpan.textContent = t.repeatTotal(c.count);
        mainBtn.title = t.cycleLoopHint;
      } else if (c.op === "UNTIL") {
        icon.textContent = "🔭";
        labelSpan.textContent = c.cond === "BELL_AHEAD" ? t.untilBell : t.untilDry;
        mainBtn.title = t.cycleLoopHint;
      } else if (c.op === "IF") {
        icon.textContent = "⑂";
        labelSpan.textContent = c.cond === "WATER_AHEAD" ? t.ifWater : t.ifIsland;
        mainBtn.title = t.cycleIfHint;
      }

      mainBtn.appendChild(icon);
      mainBtn.appendChild(labelSpan);

      mainBtn.addEventListener("click", () => {
        if (cardsLocked) return;
        state.selectedCardPath = path;
        if (c.op === "REPEAT" || c.op === "UNTIL") {
          cycleLoopHeader(path);
          return;
        }
        if (c.op === "IF") {
          cycleIfHeader(path);
          return;
        }
        renderAll();
      });

      row.appendChild(mainBtn);

      if (!cardsLocked && c.op === "REPEAT") {
        const stepper = document.createElement("div");
        stepper.className = "count-stepper";

        const minusBtn = document.createElement("button");
        minusBtn.type = "button";
        minusBtn.className = "action-btn";
        minusBtn.textContent = "−";
        minusBtn.setAttribute("aria-label", "Decrease repeat count");
        minusBtn.disabled = c.count <= 0;
        minusBtn.addEventListener("click", () => {
          state.selectedCardPath = path;
          adjustRepeatCount(path, -1);
        });

        const plusBtn = document.createElement("button");
        plusBtn.type = "button";
        plusBtn.className = "action-btn";
        plusBtn.textContent = "+";
        plusBtn.setAttribute("aria-label", "Increase repeat count");
        plusBtn.disabled = c.count >= 8;
        plusBtn.addEventListener("click", () => {
          state.selectedCardPath = path;
          adjustRepeatCount(path, 1);
        });

        stepper.appendChild(minusBtn);
        stepper.appendChild(plusBtn);
        row.appendChild(stepper);
      }

      if (!cardsLocked && (c.op === "REPEAT" || c.op === "UNTIL" || c.op === "IF")) {
        const pickBtn = document.createElement("button");
        pickBtn.type = "button";
        pickBtn.className = "action-btn";
        pickBtn.textContent = "⋯";
        pickBtn.setAttribute("aria-label", "Select container card");
        pickBtn.addEventListener("click", () => {
          state.selectedCardPath = state.selectedCardPath === path ? null : path;
          renderAll();
        });
        row.appendChild(pickBtn);
      }

      cardEl.appendChild(row);

      // Per-loop Brass Rivet Rail using snap.rivetsByPath[path] (0..c.count)!
      if (c.op === "REPEAT" && c.count > 0) {
        const rail = document.createElement("div");
        rail.className = "rivet-rail";
        const hideSpoilers = state.visitId === 6 && state.foolLocked && !state.foolRevealed;
        const localFilled =
          hideSpoilers || !snap.rivetsByPath || snap.rivetsByPath[path] === undefined
            ? 0
            : snap.rivetsByPath[path];
        const clamped = Math.min(localFilled, c.count);
        rail.setAttribute("aria-label", t.rivetsLabel(clamped, c.count));
        for (let r = 0; r < c.count; r++) {
          const dot = document.createElement("span");
          dot.className = `rivet-dot${r < clamped ? " is-stamped" : ""}`;
          rail.appendChild(dot);
        }
        cardEl.appendChild(rail);
      }

      if (c.op === "REPEAT" || c.op === "UNTIL") {
        const nested = document.createElement("div");
        nested.className = "nested-block";
        nested.appendChild(renderList(c.body, `${path}.body`, depth + 1));
        if (depth < 2) {
          const slotBtn = makeSlotBtn(`${path}.body`, t.addHereLoop);
          if (slotBtn) nested.appendChild(slotBtn);
        }
        cardEl.appendChild(nested);
      } else if (c.op === "IF") {
        const yesHeader = document.createElement("div");
        yesHeader.className = "branch-label";
        yesHeader.textContent = t.yesLabel;
        cardEl.appendChild(yesHeader);

        const yesBlock = document.createElement("div");
        yesBlock.className = "nested-block";
        yesBlock.appendChild(renderList(c.yes, `${path}.yes`, depth + 1));
        if (depth < 2) {
          const yesSlot = makeSlotBtn(`${path}.yes`, t.addHereYes);
          if (yesSlot) yesBlock.appendChild(yesSlot);
        }
        cardEl.appendChild(yesBlock);

        const noHeader = document.createElement("div");
        noHeader.className = "branch-label";
        noHeader.textContent = t.elseLabel;
        cardEl.appendChild(noHeader);

        const noBlock = document.createElement("div");
        noBlock.className = "nested-block";
        noBlock.appendChild(renderList(c.no, `${path}.no`, depth + 1));
        if (depth < 2) {
          const noSlot = makeSlotBtn(`${path}.no`, t.addHereNo);
          if (noSlot) noBlock.appendChild(noSlot);
        }
        cardEl.appendChild(noBlock);
      }

      frag.appendChild(cardEl);
    }
    return frag;
  };

  container.appendChild(renderList(state.program, "", 0));
  const mainSlotBtn = makeSlotBtn("", t.addHereMain);
  if (mainSlotBtn) container.appendChild(mainSlotBtn);
}

function renderLookInside(t, snap, hideSpoilers) {
  const drawer = document.getElementById("look-inside-drawer");
  drawer.hidden = !state.lookInsideOpen;
  if (!state.lookInsideOpen) return;

  document.getElementById("look-words-title").textContent = t.lookWordsTitle;
  document.getElementById("look-python-title").textContent = t.lookPythonTitle;

  const shownPos = hideSpoilers ? -1 : snap.pos;
  const shownCells = hideSpoilers ? state.map : snap.cells;
  const aheadCode = shownCells[shownPos + 1] ?? "NONE";
  const aheadWord =
    aheadCode === "W"
      ? "WATER"
      : aheadCode === "P"
        ? "PLANK"
        : aheadCode === "I"
          ? "ISLAND"
          : aheadCode === "B"
            ? "BELL"
            : "END";
  document.getElementById("live-vars-bar").textContent = t.liveVars(
    shownPos,
    aheadWord,
    hideSpoilers ? 0 : snap.passes,
    hideSpoilers ? 0 : snap.actions
  );

  const activePath = hideSpoilers ? "start" : snap.activePath;
  const pyLines = toPythonLines(state.program);
  const wordLines = toPlainSentences(state.program, state.lang);

  const wordsOl = document.getElementById("plain-words-list");
  wordsOl.innerHTML = "";
  for (const row of wordLines) {
    const li = document.createElement("li");
    li.textContent = `${"  ".repeat(row.indent)}${row.text}`;
    if (row.path === activePath || (activePath === "finish" && row === wordLines[wordLines.length - 1])) {
      li.className = "is-active-line";
    }
    wordsOl.appendChild(li);
  }

  const pyOl = document.getElementById("python-code-list");
  pyOl.innerHTML = "";
  for (const row of pyLines) {
    const li = document.createElement("li");
    li.textContent = row.text;
    if (row.line === (hideSpoilers ? 1 : snap.pythonLine)) {
      li.className = "is-active-line";
    }
    pyOl.appendChild(li);
  }
}

function handleRiverTileClick(cellIdx) {
  const travelCount = state.map.length - 1;
  if (state.visitId === 6) {
    if (cellIdx < travelCount) {
      stopPlayback();
      state.selectedTile = cellIdx;
      state.map[cellIdx] = state.map[cellIdx] === "W" ? "I" : "W";
      if (state.foolLocked) state.foolRevealed = false;
      rebuildTrace(false);
      renderAll();
    } else {
      // Freeze prediction changes once a run has started (even if rewound to step 0) until Reset River!
      if (state.runStartedFromZero) return;
      state.foolPredictedCell = state.foolPredictedCell === cellIdx ? null : cellIdx;
      if (state.foolPredictedCell !== null) state.foolPredictWarning = false;
      renderAll();
    }
    return;
  }

  // Visits 1..5: predictions can only be entered or changed before a run starts (frozen across Back until Reset River)!
  if (state.runStartedFromZero) return;
  state.predictedFinishCell = state.predictedFinishCell === cellIdx ? null : cellIdx;
  renderAll();
}

function posDisplayName(posIdx, t) {
  if (posIdx < 0) return t.bankLabel;
  if (posIdx >= state.map.length - 1) return t.bellWord;
  return spaceLabel(posIdx, state.lang);
}

function renderAll() {
  const t = UI_TEXT[state.lang] || UI_TEXT.en;
  const visit = currentVisit();
  const vCopy = visit.copy[state.lang] || visit.copy.en;
  const snap = state.trace[state.stepIndex] || state.trace[0];
  const hideSpoilers = state.visitId === 6 && state.foolLocked && !state.foolRevealed;
  const cardsLocked = state.visitId === 6 && state.foolLocked;

  document.documentElement.lang = state.lang === "zh" ? "zh-Hans" : state.lang;
  const wingLink = document.getElementById("wing-breadcrumb");
  wingLink.textContent = t.breadcrumb;
  wingLink.href = `../index.html#${langToWingHash(state.lang)}`;
  const pdfLink = document.getElementById("printable-link");
  pdfLink.textContent = t.printableBtn;
  pdfLink.href = PDF_BY_LANG[state.lang] || PDF_BY_LANG.en;

  for (const btn of document.querySelectorAll(".lang-btn")) {
    btn.classList.toggle("is-active", btn.dataset.lang === state.lang);
  }

  document.getElementById("rung-badge").textContent = t.badge;
  document.getElementById("course-title").textContent = t.title;
  document.getElementById("front-pitch").textContent = t.frontPitch;
  document.getElementById("visits-heading").textContent = t.visitsLabel;

  // 6-Visit TOC Tabs
  const tabsOl = document.getElementById("visit-tabs");
  tabsOl.innerHTML = "";
  for (const v of VISITS) {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `visit-tab-btn${v.id === state.visitId ? " is-active" : ""}`;
    btn.dataset.visitId = String(v.id);
    btn.textContent = (v.copy[state.lang] || v.copy.en).shortTitle;
    btn.addEventListener("click", () => loadVisit(v.id));
    li.appendChild(btn);
    tabsOl.appendChild(li);
  }

  // Visit Story & Presets
  document.getElementById("visit-title").textContent = vCopy.title;
  document.getElementById("visit-story").textContent = vCopy.story;
  document.getElementById("visit-question").textContent = vCopy.question;

  const presetRow = document.getElementById("preset-row");
  presetRow.innerHTML = "";
  for (const p of visit.presets) {
    const btn = document.createElement("button");
    btn.type = "button";
    const activeMap = state.map.join("") === p.map.join("");
    btn.className = `action-btn ${activeMap ? "primary-btn" : "brass-btn"}`;
    btn.dataset.presetId = p.id;
    btn.textContent = p.label[state.lang] || p.label.en;
    btn.addEventListener("click", () => {
      stopPlayback();
      state.map = [...p.map];
      state.predictedFinishCell = null;
      rebuildTrace(false);
      renderAll();
    });
    presetRow.appendChild(btn);
  }

  // Render SVG River Stage
  const stageMount = document.getElementById("river-stage");
  const activePrediction =
    state.runStartedFromZero
      ? state.visitId === 6
        ? state.committedFoolPrediction
        : state.committedPrediction
      : state.visitId === 6
        ? state.foolPredictedCell
        : state.predictedFinishCell;
  stageMount.innerHTML = renderRiverStageSVG({
    map: state.map,
    snapshot: snap,
    lang: state.lang,
    calmMode: state.calmMode,
    editMode: state.visitId === 6,
    selectedTile: state.selectedTile,
    predictedCell: activePrediction,
    hideOutcomeSpoilers: hideSpoilers,
  });

  for (const tileEl of stageMount.querySelectorAll(".river-tile-hit")) {
    const idx = Number(tileEl.dataset.cellIndex);
    tileEl.addEventListener("click", () => handleRiverTileClick(idx));
    tileEl.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        handleRiverTileClick(idx);
      }
    });
  }

  // Predict -> Run -> Compare Ritual Bar (Visits 1..5)
  const predictBar = document.getElementById("predict-bar");
  predictBar.hidden = state.visitId === 6;
  if (state.visitId !== 6) {
    const clearBtn = document.getElementById("predict-clear-btn");
    const boundGuess = state.runStartedFromZero ? state.committedPrediction : state.predictedFinishCell;
    if (boundGuess === null) {
      predictBar.className = "predict-bar";
      document.getElementById("predict-prompt").textContent = t.predictPrompt;
      clearBtn.hidden = true;
    } else {
      const guessedLabel = posDisplayName(boundGuess, t);
      if (snap.outcome && state.stepIndex > 0) {
        const hit = snap.pos === boundGuess;
        predictBar.className = `predict-bar${hit ? " is-hit" : ""}`;
        document.getElementById("predict-prompt").textContent = hit
          ? t.predictHit(guessedLabel)
          : t.predictMiss(guessedLabel, posDisplayName(snap.pos, t));
      } else {
        predictBar.className = "predict-bar";
        document.getElementById("predict-prompt").textContent = t.predictedAt(guessedLabel);
      }
      clearBtn.textContent = t.predictClear;
      clearBtn.hidden = state.runStartedFromZero;
      clearBtn.disabled = state.runStartedFromZero;
    }
  }

  // Visit 6 Counterexample ("Fool the Grown-Up") Controls
  const foolPanel = document.getElementById("fool-panel");
  foolPanel.hidden = state.visitId !== 6;
  if (state.visitId === 6) {
    document.getElementById("fool-header").textContent = t.foolHeader;
    document.getElementById("fool-choose-label").textContent = t.foolChooseTitle;

    const chalWrap = document.getElementById("grownup-buttons");
    chalWrap.innerHTML = "";
    for (const ch of GROWNUP_CHALLENGES) {
      const b = document.createElement("button");
      b.type = "button";
      b.dataset.challengeId = ch.id;
      const isCur = state.activeChallengeId === ch.id && state.foolLocked;
      b.className = `action-btn ${isCur ? "primary-btn" : ""}`;
      b.textContent = ch.label[state.lang] || ch.label.en;
      b.addEventListener("click", () => {
        stopPlayback();
        state.activeChallengeId = ch.id;
        state.map = [...ch.startMap];
        state.program = cloneProgram(ch.program);
        state.sweepReport = null;
        state.foolLocked = true;
        state.foolRevealed = false;
        state.foolPredictWarning = false;
        state.selectedTile = 0;
        state.foolPredictedCell = null;
        rebuildTrace(false);
        renderAll();
      });
      chalWrap.appendChild(b);
    }

    const lockBtn = document.getElementById("fool-lock-btn");
    lockBtn.textContent = state.foolLocked ? t.foolUnlockEdit : t.foolLockOwn;

    const lockNotice = document.getElementById("fool-locked-notice");
    lockNotice.hidden = !hideSpoilers;
    lockNotice.textContent = t.foolLockedNotice;

    document.getElementById("fool-map-label").textContent = t.foolMapTitle;
    const travelCount = state.map.length - 1;
    if (state.selectedTile >= travelCount) {
      state.selectedTile = Math.max(0, travelCount - 1);
    }
    const curKind = travelCount > 0 ? cellName(state.map[state.selectedTile], state.lang) : "";
    document.getElementById("tile-selected-info").textContent = t.tileSelectedInfo(
      state.selectedTile,
      travelCount,
      curKind
    );

    const prevTileBtn = document.getElementById("tile-prev-btn");
    prevTileBtn.textContent = t.tilePrev;
    prevTileBtn.disabled = travelCount <= 1 || state.selectedTile <= 0;

    const nextTileBtn = document.getElementById("tile-next-btn");
    nextTileBtn.textContent = t.tileNext;
    nextTileBtn.disabled = travelCount <= 1 || state.selectedTile >= travelCount - 1;

    const toggleTileBtn = document.getElementById("tile-toggle-btn");
    toggleTileBtn.disabled = travelCount === 0;
    toggleTileBtn.textContent =
      travelCount > 0 && state.map[state.selectedTile] === "I"
        ? t.tileToggleWater
        : t.tileToggleIsland;

    const addTileBtn = document.getElementById("tile-add-btn");
    addTileBtn.textContent = t.tileAdd;
    addTileBtn.disabled = travelCount >= 8;

    const remTileBtn = document.getElementById("tile-remove-btn");
    remTileBtn.textContent = t.tileRemove;
    remTileBtn.disabled = travelCount <= 0;

    const predBtn = document.getElementById("tile-predict-btn");
    predBtn.textContent = t.tilePredictBtn;
    predBtn.disabled = state.runStartedFromZero;

    const activeFoolGuess =
      state.runStartedFromZero ? state.committedFoolPrediction : state.foolPredictedCell;
    const predWhere =
      activeFoolGuess === null
        ? null
        : activeFoolGuess >= travelCount
          ? t.bellWord
          : spaceLabel(activeFoolGuess, state.lang);
    document.getElementById("fool-predict-notice").textContent =
      state.foolPredictWarning && activeFoolGuess === null
        ? t.foolNeedPredictMsg
        : t.foolPredictNotice(predWhere);
  }

  // Live Caption & Outcome Banner
  const captionEl = document.getElementById("live-caption");
  const outcomeBanner = document.getElementById("outcome-banner");

  if (hideSpoilers) {
    captionEl.textContent =
      state.foolPredictWarning && state.foolPredictedCell === null
        ? t.foolNeedPredictMsg
        : state.stepIndex > 0
          ? describeSnapshot(snap, state.lang)
          : t.foolLockedNotice;
    outcomeBanner.hidden = true;
  } else {
    captionEl.textContent = describeSnapshot(snap, state.lang);
    if (snap.outcome && OUTCOME_COPY[snap.outcome]) {
      const info = OUTCOME_COPY[snap.outcome];
      const loc = info[state.lang] || info.en;
      outcomeBanner.hidden = false;
      outcomeBanner.className = `outcome-banner tone-${info.tone}`;
      if (state.visitId === 6 && state.foolLocked && state.foolRevealed) {
        if (snap.outcome !== "DELIVERED_TO_BELL") {
          const matched =
            state.committedFoolPrediction !== null &&
            state.committedFoolPrediction === snap.faultCell;
          outcomeBanner.className = "outcome-banner tone-win";
          document.getElementById("outcome-title").textContent = t.foolWinBanner(matched);
          document.getElementById("outcome-detail").textContent = `${loc.title} — ${loc.detail}`;
        } else {
          // Check if the locked rule is actually unbreakable across all 511 possible rivers!
          const check511 = sweepAll511Rivers(state.program);
          if (check511.allPassed) {
            outcomeBanner.className = "outcome-banner tone-win";
            document.getElementById("outcome-title").textContent = t.foolUnbreakableBanner;
            document.getElementById("outcome-detail").textContent = loc.detail;
          } else {
            outcomeBanner.className = "outcome-banner tone-funny";
            document.getElementById("outcome-title").textContent = t.foolSurvivedBanner;
            document.getElementById("outcome-detail").textContent = loc.detail;
          }
        }
      } else {
        document.getElementById("outcome-title").textContent = loc.title;
        document.getElementById("outcome-detail").textContent = loc.detail;
      }
    } else {
      outcomeBanner.hidden = true;
    }
  }

  // Playback Controls
  const windBtn = document.getElementById("wind-run-btn");
  windBtn.textContent = state.playing ? t.pauseRun : t.windRun;

  const backBtn = document.getElementById("step-back-btn");
  backBtn.textContent = t.stepBack;
  backBtn.disabled = state.stepIndex <= 0;

  const fwdBtn = document.getElementById("step-fwd-btn");
  fwdBtn.textContent = t.stepFwd;
  fwdBtn.disabled = state.stepIndex >= state.trace.length - 1;

  const rewindMistakeBtn = document.getElementById("rewind-mistake-btn");
  rewindMistakeBtn.textContent = t.rewindMistake;
  const hasMistake = !hideSpoilers && Boolean(snap.outcome && snap.outcome !== "DELIVERED_TO_BELL");
  rewindMistakeBtn.hidden = !hasMistake;

  document.getElementById("reset-run-btn").textContent = t.resetRun;

  // Utility Bar
  document.getElementById("look-inside-btn").textContent = state.lookInsideOpen
    ? t.hideInsideBtn
    : t.lookInsideBtn;
  document.getElementById("calm-toggle-btn").textContent = state.calmMode ? t.calmOn : t.calmOff;
  document.getElementById("sound-toggle-btn").textContent = foley.isEnabled()
    ? t.soundOn
    : t.soundOff;

  const validSweep = activeSweepReport();
  const hasUnaidedPredictionAndCompletedRun =
    state.runStartedFromZero &&
    Boolean(snap.outcome) &&
    state.stepIndex >= state.trace.length - 1 &&
    (state.visitId === 5
      ? state.committedPrediction !== null
      : state.committedFoolPrediction !== null);
  const canUse511Solver =
    (state.visitId === 5 || (state.visitId === 6 && !state.foolLocked)) &&
    (hasUnaidedPredictionAndCompletedRun || Boolean(validSweep));

  const sweepBtn = document.getElementById("sweep-511-btn");
  sweepBtn.textContent = t.sweepBtn;
  sweepBtn.hidden = !canUse511Solver;

  const sweepBox = document.getElementById("sweep-result");
  if (!validSweep || !canUse511Solver || hideSpoilers) {
    sweepBox.hidden = true;
  } else {
    sweepBox.hidden = false;
    const loadCounterBtn = document.getElementById("load-counter-btn");
    if (validSweep.allPassed) {
      document.getElementById("sweep-text").textContent = t.sweepAllPass;
      loadCounterBtn.hidden = true;
    } else {
      const ce = validSweep.firstCounterexample;
      document.getElementById("sweep-text").textContent = t.sweepFail(
        validSweep.passedCount,
        `[${ce.map.join(",")}]`
      );
      loadCounterBtn.textContent = t.loadCounterRiver;
      loadCounterBtn.hidden = false;
    }
  }

  // Instruction Strip & Progressive Card Drawer
  document.getElementById("workshop-heading").textContent = t.workshopTitle;
  const historyRow = document.getElementById("strip-history-btns");
  historyRow.hidden = cardsLocked || (state.undoStack.length === 0 && !state.selectedCardPath);

  const undoBtn = document.getElementById("undo-edit-btn");
  undoBtn.textContent = t.undoEdit;
  undoBtn.disabled = state.undoStack.length === 0 || cardsLocked;

  const resetCardsBtn = document.getElementById("reset-cards-btn");
  resetCardsBtn.textContent = t.resetCards;
  resetCardsBtn.disabled = cardsLocked;

  buildCardStripDOM(t, snap);

  // Selected card action bar
  const toolsBox = document.getElementById("selected-tools");
  const selRef =
    state.selectedCardPath && !cardsLocked
      ? resolveCardParent(state.program, state.selectedCardPath)
      : null;
  if (!selRef) {
    toolsBox.hidden = true;
  } else {
    toolsBox.hidden = false;
    document.getElementById("selected-tools-label").textContent = `${t.selectedCardTools} #${selRef.index + 1}`;
    const upBtn = document.getElementById("card-up-btn");
    upBtn.textContent = t.moveUp;
    upBtn.disabled = selRef.index <= 0;
    const downBtn = document.getElementById("card-down-btn");
    downBtn.textContent = t.moveDown;
    downBtn.disabled = selRef.index >= selRef.list.length - 1;
    const delBtn = document.getElementById("card-del-btn");
    delBtn.textContent = t.deleteCard;
  }

  const paletteToggleRow = document.getElementById("palette-toggle-row");
  paletteToggleRow.hidden = cardsLocked;
  const togglePaletteBtn = document.getElementById("toggle-palette-btn");
  togglePaletteBtn.textContent = state.paletteOpen ? t.closePaletteBtn : t.openPaletteBtn;

  const paletteBox = document.getElementById("palette-box");
  paletteBox.hidden = cardsLocked || !state.paletteOpen;
  document.getElementById("palette-title").textContent = t.paletteTitle;
  document.getElementById("target-slot-badge").textContent = `${t.targetSlotPrefix} ${slotDisplayName(state.targetSlot, t)}`;
  document.getElementById("pal-lay").textContent = t.paletteLay;
  document.getElementById("pal-step").textContent = t.paletteStep;
  document.getElementById("pal-serve").textContent = t.paletteServe;
  document.getElementById("pal-loop").textContent = t.paletteLoop;
  document.getElementById("pal-if").textContent = t.paletteIf;

  const curDepth = slotDepth(state.targetSlot);
  document.getElementById("pal-loop").disabled = curDepth >= 2;
  document.getElementById("pal-if").disabled = curDepth >= 2;

  // Look Inside Drawer
  renderLookInside(t, snap, hideSpoilers);

  // Share Code Drawer
  document.getElementById("share-heading").textContent = t.shareTitle;
  document.getElementById("share-apply-btn").textContent = t.shareApply;
  document.getElementById("share-save-btn").textContent = t.shareSave;
  const loadSavedBtn = document.getElementById("share-load-btn");
  loadSavedBtn.textContent = t.shareLoadSaved;
  loadSavedBtn.disabled = !readSavedBookmark();
  document.getElementById("share-clear-btn").textContent = t.shareClear;
  const codeInput = document.getElementById("share-code-input");
  if (document.activeElement !== codeInput) {
    codeInput.value = encodeShareCode(state.map, state.program) || "";
  }
}

function showShareStatus(msg) {
  const el = document.getElementById("share-status");
  el.textContent = msg;
  el.hidden = false;
}

function bindEvents() {
  for (const btn of document.querySelectorAll(".lang-btn")) {
    btn.addEventListener("click", () => {
      const nextLang = btn.dataset.lang;
      if (LANGS.includes(nextLang)) {
        state.lang = nextLang;
        try {
          if (typeof window !== "undefined" && window.localStorage) {
            window.localStorage.setItem(LANG_STORAGE_KEY, langToWingHash(nextLang));
          }
        } catch (err) {
          if (err) state.lang = nextLang;
        }
        try {
          if (typeof window !== "undefined" && window.history && !window.location.hash.startsWith("#RIVER1-")) {
            window.history.replaceState(null, "", `#${langToWingHash(nextLang)}`);
          }
        } catch (err) {
          if (err) state.lang = nextLang;
        }
        renderAll();
      }
    });
  }

  document.getElementById("wind-run-btn").addEventListener("click", startWindAndRun);
  document.getElementById("step-fwd-btn").addEventListener("click", stepForward);
  document.getElementById("step-back-btn").addEventListener("click", stepBackward);
  document.getElementById("rewind-mistake-btn").addEventListener("click", () => {
    stopPlayback();
    state.stepIndex = findMistakeStepIndex();
    renderAll();
  });
  document.getElementById("reset-run-btn").addEventListener("click", () => {
    stopPlayback();
    if (state.visitId === 6 && state.foolLocked) {
      state.foolRevealed = false;
    }
    rebuildTrace(false);
    renderAll();
  });

  document.getElementById("look-inside-btn").addEventListener("click", () => {
    state.lookInsideOpen = !state.lookInsideOpen;
    renderAll();
  });

  document.getElementById("calm-toggle-btn").addEventListener("click", () => {
    state.calmMode = !state.calmMode;
    renderAll();
  });

  document.getElementById("sound-toggle-btn").addEventListener("click", () => {
    foley.setEnabled(!foley.isEnabled());
    renderAll();
  });

  document.getElementById("predict-clear-btn").addEventListener("click", () => {
    if (state.runStartedFromZero) return;
    state.predictedFinishCell = null;
    renderAll();
  });

  document.getElementById("sweep-511-btn").addEventListener("click", () => {
    const rep = sweepAll511Rivers(state.program);
    state.sweepReport = {
      ...rep,
      programKey: JSON.stringify(state.program),
    };
    if (state.sweepReport.allPassed) foley.bell();
    else foley.bonk();
    renderAll();
  });

  document.getElementById("load-counter-btn").addEventListener("click", () => {
    const validSweep = activeSweepReport();
    if (!validSweep || !validSweep.firstCounterexample) return;
    stopPlayback();
    state.map = [...validSweep.firstCounterexample.map];
    state.predictedFinishCell = null;
    rebuildTrace(false);
    renderAll();
  });

  document.getElementById("toggle-palette-btn").addEventListener("click", () => {
    state.paletteOpen = !state.paletteOpen;
    renderAll();
  });

  // Card tools
  document.getElementById("undo-edit-btn").addEventListener("click", () => {
    if (state.undoStack.length === 0) return;
    stopPlayback();
    state.program = state.undoStack.pop();
    state.selectedCardPath = null;
    state.sweepReport = null;
    ensureValidTargetSlot();
    rebuildTrace(false);
    renderAll();
  });

  document.getElementById("reset-cards-btn").addEventListener("click", () => {
    stopPlayback();
    pushUndo();
    state.program = cloneProgram(currentVisit().starterProgram);
    state.selectedCardPath = null;
    state.sweepReport = null;
    state.targetSlot = defaultTargetSlotForProgram(state.program);
    rebuildTrace(false);
    renderAll();
  });

  document.getElementById("card-up-btn").addEventListener("click", () => moveSelectedCard(-1));
  document.getElementById("card-down-btn").addEventListener("click", () => moveSelectedCard(1));
  document.getElementById("card-del-btn").addEventListener("click", deleteSelectedCard);

  for (const palBtn of document.querySelectorAll(".palette-btn")) {
    palBtn.addEventListener("click", () => {
      addCardToTarget(palBtn.dataset.addOp);
    });
  }

  // Visit 6 Fool the Grown-Up controls
  document.getElementById("fool-lock-btn").addEventListener("click", () => {
    stopPlayback();
    state.foolLocked = !state.foolLocked;
    state.sweepReport = null;
    state.foolPredictWarning = false;
    if (state.foolLocked) {
      state.activeChallengeId = "custom";
      state.foolRevealed = false;
      state.foolPredictedCell = null;
      state.selectedCardPath = null;
    }
    rebuildTrace(false);
    renderAll();
  });

  document.getElementById("tile-prev-btn").addEventListener("click", () => {
    state.selectedTile = Math.max(0, state.selectedTile - 1);
    renderAll();
  });

  document.getElementById("tile-next-btn").addEventListener("click", () => {
    const maxIdx = Math.max(0, state.map.length - 2);
    state.selectedTile = Math.min(maxIdx, state.selectedTile + 1);
    renderAll();
  });

  document.getElementById("tile-toggle-btn").addEventListener("click", () => {
    const travelCount = state.map.length - 1;
    if (travelCount === 0) return;
    stopPlayback();
    const idx = Math.min(state.selectedTile, travelCount - 1);
    state.map[idx] = state.map[idx] === "W" ? "I" : "W";
    if (state.foolLocked) state.foolRevealed = false;
    rebuildTrace(false);
    renderAll();
  });

  document.getElementById("tile-add-btn").addEventListener("click", () => {
    const travelCount = state.map.length - 1;
    if (travelCount >= 8) return;
    stopPlayback();
    state.map.splice(travelCount, 0, "W");
    state.selectedTile = travelCount;
    if (state.foolLocked) state.foolRevealed = false;
    rebuildTrace(false);
    renderAll();
  });

  document.getElementById("tile-remove-btn").addEventListener("click", () => {
    const travelCount = state.map.length - 1;
    if (travelCount <= 0) return;
    stopPlayback();
    state.map.splice(travelCount - 1, 1);
    state.selectedTile = Math.max(0, state.map.length - 2);
    if (state.foolLocked) state.foolRevealed = false;
    rebuildTrace(false);
    renderAll();
  });

  document.getElementById("tile-predict-btn").addEventListener("click", () => {
    if (state.runStartedFromZero) return;
    const travelCount = state.map.length - 1;
    const target = travelCount === 0 ? 0 : state.selectedTile;
    state.foolPredictedCell = state.foolPredictedCell === target ? null : target;
    if (state.foolPredictedCell !== null) state.foolPredictWarning = false;
    renderAll();
  });

  // Share Code & Isolated Local Bookmark
  document.getElementById("share-apply-btn").addEventListener("click", () => {
    const t = UI_TEXT[state.lang] || UI_TEXT.en;
    const raw = document.getElementById("share-code-input").value;
    const parsed = decodeShareCode(raw);
    if (!parsed) {
      showShareStatus(t.shareBadMsg);
      return;
    }
    stopPlayback();
    state.map = parsed.map;
    state.program = parsed.program;
    state.sweepReport = null;
    state.predictedFinishCell = null;
    state.foolPredictedCell = null;
    state.foolPredictWarning = false;
    state.foolRevealed = false;
    state.foolLocked = false;
    state.targetSlot = defaultTargetSlotForProgram(state.program);
    rebuildTrace(false);
    renderAll();
  });

  document.getElementById("share-save-btn").addEventListener("click", () => {
    const t = UI_TEXT[state.lang] || UI_TEXT.en;
    const code = encodeShareCode(state.map, state.program);
    if (code && typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, code);
      showShareStatus(t.shareSavedMsg);
      renderAll();
    }
  });

  document.getElementById("share-load-btn").addEventListener("click", () => {
    const t = UI_TEXT[state.lang] || UI_TEXT.en;
    const saved = readSavedBookmark();
    if (!saved) {
      showShareStatus(t.shareNoSavedMsg);
      return;
    }
    const parsed = decodeShareCode(saved);
    if (!parsed) {
      showShareStatus(t.shareBadMsg);
      return;
    }
    stopPlayback();
    state.map = parsed.map;
    state.program = parsed.program;
    state.sweepReport = null;
    state.predictedFinishCell = null;
    state.foolPredictedCell = null;
    state.foolPredictWarning = false;
    state.foolRevealed = false;
    state.foolLocked = false;
    state.targetSlot = defaultTargetSlotForProgram(state.program);
    rebuildTrace(false);
    showShareStatus(t.shareLoadedSavedMsg);
    renderAll();
  });

  document.getElementById("share-clear-btn").addEventListener("click", () => {
    const t = UI_TEXT[state.lang] || UI_TEXT.en;
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.removeItem(STORAGE_KEY);
    }
    showShareStatus(t.shareClearedMsg);
    renderAll();
  });
}

function applyLocationLanguageAndShare() {
  if (typeof window === "undefined") return false;
  let pickedLang = null;
  let shareToken = null;

  try {
    const params = new URLSearchParams(window.location.search || "");
    pickedLang = normalizeLangToken(params.get("lang"));
  } catch (err) {
    pickedLang = err ? null : null;
  }

  const rawHash = (window.location.hash || "").replace(/^#/, "").trim();
  if (rawHash) {
    for (const part of rawHash.split("&")) {
      if (part.startsWith("RIVER1-")) {
        shareToken = part;
      } else {
        const asLang = normalizeLangToken(part.replace(/^lang=/i, ""));
        if (asLang) pickedLang = asLang;
      }
    }
  }

  if (!pickedLang) {
    try {
      if (window.localStorage) {
        pickedLang = normalizeLangToken(window.localStorage.getItem(LANG_STORAGE_KEY));
      }
    } catch (err) {
      pickedLang = err ? null : null;
    }
  }

  if (pickedLang && LANGS.includes(pickedLang)) {
    state.lang = pickedLang;
  }

  if (shareToken) {
    const decoded = decodeShareCode(shareToken);
    if (decoded) {
      state.map = decoded.map;
      state.program = decoded.program;
      state.sweepReport = null;
      const details = document.getElementById("share-details");
      if (details) details.open = true;
      return true;
    }
  }
  return false;
}

function init() {
  if (
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    state.calmMode = true;
  }

  applyLocationLanguageAndShare();

  if (typeof window !== "undefined") {
    window.addEventListener("hashchange", () => {
      const loadedShare = applyLocationLanguageAndShare();
      if (loadedShare) {
        stopPlayback();
        state.targetSlot = defaultTargetSlotForProgram(state.program);
        rebuildTrace(false);
      }
      renderAll();
    });
  }

  state.targetSlot = defaultTargetSlotForProgram(state.program);
  rebuildTrace(false);
  bindEvents();
  renderAll();
}

init();
