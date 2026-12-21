// Interactive Cream-Paper Browser Book Controller for Rung 4 — Algorithmic Thinking Lab.
// Connects engine.mjs and chapters.mjs with strict offline CSP safety, trilingual Wing sync,
// mandatory unaided prediction gates, live 1-variable invariant flips, Rung-2 RIVER1 bridge,
// and an accumulating printable 1-Page Algorithmic Field Card.

import {
  RIVER_BRIDGE_PRESETS,
  parseRungBridgeCode,
  traceDijkstraLab,
  traceDpLab,
  traceShrinkLab,
  traceSignatureLab,
  traceStateBfsLab,
  traceWindowLab,
} from "./engine.mjs";
import { CHAPTERS, SYSTEM_MAP_SVG, UI_STRINGS } from "./chapters.mjs";

const LANG_STORAGE_KEY = "ftl.algo.lang.v1";
const RIVER_STORAGE_KEY = "ftl.algo.v1.river";
const CARD_STORAGE_KEY = "ftl.algo.v1.thinking.card";
const PRED_STORAGE_KEY = "ftl.algo.v1.thinking.preds";

export function normalizeLang(raw) {
  if (!raw) return null;
  const cleaned = String(raw).replace(/^#/, "").trim().toLowerCase();
  if (cleaned === "en") return "en";
  if (cleaned === "hi") return "hi";
  if (cleaned === "zh" || cleaned === "zh-hans" || cleaned === "zh-cn") return "zh";
  return null;
}

export function langToHtmlAttr(lang) {
  return lang === "zh" ? "zh-Hans" : lang;
}

function readStorage(key) {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      return window.localStorage.getItem(key);
    }
  } catch (err) {
    return err ? null : null;
  }
  return null;
}

function writeStorage(key, value) {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem(key, value);
      return true;
    }
  } catch (err) {
    return err ? false : false;
  }
  return false;
}

const GUIDE_META = new Map(
  CHAPTERS.flatMap((ch) =>
    ch.guideQuestions.map((gq) => [gq.id, { chNum: ch.num, optCount: gq.options.length }])
  )
);

function loadSavedCardSelections(savedPreds = {}) {
  const raw = readStorage(CARD_STORAGE_KEY);
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const filtered = {};
    let droppedAny = false;
    for (const [k, v] of Object.entries(parsed)) {
      const meta = GUIDE_META.get(k);
      const p = meta ? savedPreds[meta.chNum] : null;
      if (
        meta &&
        (p === "A" || p === "B" || p === "C") &&
        Number.isInteger(v) &&
        v >= 0 &&
        v < meta.optCount
      ) {
        filtered[k] = v;
      } else {
        droppedAny = true;
      }
    }
    if (droppedAny) {
      writeStorage(CARD_STORAGE_KEY, JSON.stringify(filtered));
    }
    return filtered;
  } catch (err) {
    return err ? {} : {};
  }
}

function activePredictedGuideSelections() {
  const out = {};
  for (const ch of CHAPTERS) {
    if (appState.chapters[ch.num]?.predictedChoice !== null) {
      for (const gq of ch.guideQuestions) {
        const v = appState.guideSelections[gq.id];
        if (Number.isInteger(v) && v >= 0 && v < gq.options.length) {
          out[gq.id] = v;
        }
      }
    }
  }
  return out;
}

function loadSavedPredictions() {
  const raw = readStorage(PRED_STORAGE_KEY);
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch (err) {
    return err ? {} : {};
  }
}

function savePredictionsSnapshot() {
  const snap = {};
  for (const ch of CHAPTERS) {
    const choice = appState.chapters[ch.num]?.predictedChoice;
    if (choice === "A" || choice === "B" || choice === "C") {
      snap[ch.num] = choice;
    }
  }
  writeStorage(PRED_STORAGE_KEY, JSON.stringify(snap));
}

const initialSavedPreds = loadSavedPredictions();

const appState = {
  lang: "en",
  chapters: Object.fromEntries(
    CHAPTERS.map((ch) => {
      const savedChoice = initialSavedPreds[ch.num];
      return [
        ch.num,
        {
          predictedChoice:
            savedChoice === "A" || savedChoice === "B" || savedChoice === "C" ? savedChoice : null,
          flipped: false,
          codeLang: "js",
          stepIndex: 0,
        },
      ];
    })
  ),
  guideSelections: loadSavedCardSelections(initialSavedPreds),
  bridgeCode: RIVER_BRIDGE_PRESETS[0].code,
  bridgeReport: parseRungBridgeCode(RIVER_BRIDGE_PRESETS[0].code),
};

function computeChapterTrace(ch, chState) {
  const { lab } = ch;
  if (lab.kind === "signature") {
    const tr = traceSignatureLab(lab.rings, { allowReflection: chState.flipped });
    const lines = tr.steps.map((s) => {
      const matchNote = s.matchedIndex !== null ? `hit bucket of #${s.matchedIndex}` : `new bucket #${s.bucketCountSoFar}`;
      const divNote = s.divergedFromCanonical ? " [MISSED MIRROR KEY]" : "";
      return `Ring #${s.ringIndex} [${s.raw.join(",")}] → key "${s.activeKey}" (${matchNote})${divNote}`;
    });
    const summary = `duplicatePair: ${JSON.stringify(tr.duplicatePair)} · distinctBuckets: ${tr.distinctBuckets} · O(N) lookups: ${tr.hashLookups} (vs ${tr.pairwiseComparisons} pair checks)`;
    const divergence =
      tr.firstDivergentStep !== null
        ? `Step ${tr.firstDivergentStep + 1}: Ring #${tr.firstDivergentStep} hashed to "${tr.steps[tr.firstDivergentStep].activeKey}" instead of canonical mirror key "${tr.steps[tr.firstDivergentStep].trueCanonicalKey}".`
        : "0 divergences — full dihedral (rotation + reflection) canonical key active.";
    return { steps: lines, summary, divergence };
  }

  if (lab.kind === "window") {
    const tr = traceWindowLab(lab.nums, lab.target, { allowEqual: chState.flipped });
    const lines = tr.steps.map((s) => {
      if (s.action === "expand_right") {
        return `Step ${s.stepIndex + 1} [expand right=${s.right}]: window [${s.left}..${s.right}] = [${s.windowSlice.join(",")}] sum=${s.windowSum} (moves=${s.pointerMoves})`;
      }
      return `Step ${s.stepIndex + 1} [shrink left=${s.shrunkFromLeft}→${s.left}]: window sum=${s.windowSum} len=${s.candidateLen} → bestLen=${s.bestLen} range=${JSON.stringify(s.bestRange)}`;
    });
    const summary = `Result: minLen=${tr.result.minLen}, range=${JSON.stringify(tr.result.range)} · pointerMoves=${tr.pointerMoves} (<= 2N=${tr.maxLinearBound})`;
    const divergence =
      tr.firstDivergentStep !== null
        ? `Step ${tr.firstDivergentStep + 1}: window sum hit exact threshold ${lab.target}, but strict > skipped shrinking!`
        : "0 divergences — inclusive sum >= target captures exact boundary windows in <= 2N moves.";
    return { steps: lines, summary, divergence };
  }

  if (lab.kind === "dp") {
    const tr = traceDpLab(lab.budget, lab.items, { useMemo: true, lexTieBreak: chState.flipped });
    const lines = tr.steps.map(
      (s) =>
        `Step ${s.stepIndex + 1}: state (${s.key}) [${s.status}] → bestGain=${s.gain}, pick=[${s.pick.join(",")}]`
    );
    const summary = `maxGain: ${tr.maxGain} · chosenIndices: [${tr.chosenIndices.join(", ")}] · naiveCalls: ${tr.naiveCalls} → ${tr.totalMemoCalls} memoized calls (${tr.memoUniqueStates} unique states + ${tr.memoHits} hits, saved ${tr.savedCalls} calls)`;
    const divergence = !chState.flipped
      ? "Root (0:4): under strict >, take [0,2] (gain 10) tied with skip [1,2] (gain 10) and dropped earlier task 0 (after (1:2) dropped [1] for [2])."
      : `First memo cache hit at step ${(tr.firstDivergentStep ?? 0) + 1}: duplicate subtree collapsed + lex-earliest [0, 1] preserved.`;
    return { steps: lines, summary, divergence };
  }

  if (lab.kind === "state_bfs") {
    const tr = traceStateBfsLab(lab.spec, { includeKeysInState: chState.flipped });
    const lines = tr.steps.map((s) => {
      if (s.action === "goal_reached") {
        return `Step ${s.stepIndex + 1}: GOAL reached at (${s.poppedState}) in ${s.distance} steps via rooms [${s.roomsPath.join("→")}]`;
      }
      const edgesDesc = s.transitions.map((t) => `→${t.to}[${t.status}]`).join(", ");
      return `Step ${s.stepIndex + 1}: pop (${s.poppedState}) d=${s.distance} · ${edgesDesc}`;
    });
    const summary = `stepsFound: ${JSON.stringify(tr.stepsFound)} · roomsPath: ${JSON.stringify(tr.roomsPath)} (true optimal: ${tr.trueMinSteps} steps)`;
    const divergence =
      tr.firstDivergentStep !== null
        ? `Step ${tr.firstDivergentStep + 1}: Room 1 holding Key 1 tried returning to Room 0, but room-only visited[0] blocked (0:1)!`
        : "0 false blocks — (room, keysMask) distinguishes (0:0) from (0:1) and (0:3).";
    return { steps: lines, summary, divergence };
  }

  if (lab.kind === "dijkstra") {
    const tr = traceDijkstraLab(lab.spec, { useWeights: chState.flipped });
    const lines = tr.steps.map((s) => {
      if (s.staleSkipped) {
        return `Step ${s.stepIndex + 1}: pop node ${s.node} (d=${s.actualCost} > dist[${s.node}]=${s.bestKnown}) → STALE SKIPPED`;
      }
      const rel = s.updates.map((u) => `${u.to}@${u.newCost}`).join(", ") || "no updates";
      return `Step ${s.stepIndex + 1}: settle node ${s.node} cost=${s.actualCost} path=[${s.path.join("→")}] · push: ${rel}`;
    });
    const summary = `chosenCost: ${tr.chosenCost} · chosenPath: [${(tr.chosenPath || []).join(" → ")}] · staleSkips: ${tr.staleSkips} (hop-BFS cost: ${tr.bfsHopPathCost})`;
    const divergence = !chState.flipped
      ? `Unweighted FIFO settled Goal 4 on 1-hop congested edge [0 → 4] at cost ${tr.chosenCost} instead of optimal cost ${tr.optimalCost}!`
      : `Min-heap settled Goal 4 at optimal cost ${tr.optimalCost} and skipped ${tr.staleSkips} stale heap entries via d > dist[u].`;
    return { steps: lines, summary, divergence };
  }

  // shrink
  const tr = traceShrinkLab(lab.bug, lab.xs, { enableShrink: chState.flipped });
  const lines =
    tr.probes.length === 0
      ? [`Raw failure retained without shrinking: [${tr.original.join(", ")}] (isOneMinimal: ${tr.isOneMinimal})`]
      : tr.probes.map(
          (p) =>
            `Probe ${p.probeIndex + 1}: drop idx ${p.deletedIndex} (val ${p.deletedValue}) → [${p.candidate.join(", ")}] ${
              p.stillFails ? "STILL FAILS ✓ (keep deletion)" : "passes ✗ (restore item!)"
            }`
        );
  const summary = `shrunk: [${(tr.shrunk || []).join(", ")}] · isOneMinimal: ${tr.isOneMinimal} · removed ${tr.removedCount} noise items`;
  const noiseLeft = Math.max(0, tr.original.length - 2);
  const keepProbe = tr.probes.find((p) => p.deletedValue === 2 && !p.stillFails);
  const keepProbeNum = keepProbe ? keepProbe.probeIndex + 1 : 4;
  const divergence = !chState.flipped
    ? `Shrinker disabled: ${noiseLeft} non-essential noise elements remain inside [${tr.original.join(", ")}].`
    : `Probe ${keepProbeNum}: dropping \`2\` tested \`[10, 1]\`, which passed (\`'1' < '10'\`), proving \`2\` is load-bearing for \`[10, 2]\`.`;
  return { steps: lines, summary, divergence };
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatInlineBookText(s) {
  return escapeHtml(s).replace(/`([^`]+)`/g, "<code>$1</code>");
}

function renderFrontDoor() {
  const t = UI_STRINGS[appState.lang];
  document.documentElement.setAttribute("lang", langToHtmlAttr(appState.lang));

  const wingLink = document.getElementById("back-wing-link");
  wingLink.textContent = t.backWing;
  wingLink.setAttribute("href", `../index.html#${langToHtmlAttr(appState.lang)}`);

  for (const btn of document.querySelectorAll(".lang-btn")) {
    const active = btn.getAttribute("data-lang") === appState.lang;
    btn.setAttribute("aria-pressed", active ? "true" : "false");
  }

  document.getElementById("fd-eyebrow").textContent = t.eyebrow;
  document.getElementById("fd-title").textContent = t.bookTitle;
  document.getElementById("fd-subtitle").textContent = t.bookSubtitle;
  document.getElementById("fd-why-heading").textContent = t.whyHeading;
  document.getElementById("fd-why-pitch").innerHTML = t.whyPitch
    .map((p) => `<p>${escapeHtml(p)}</p>`)
    .join("");

  document.getElementById("start-ch1-btn").textContent = t.startCta;
  document.getElementById("jump-card-btn").textContent = t.jumpCardCta;

  const noteEl = document.getElementById("fd-lang-note");
  if (t.englishProseNote) {
    noteEl.textContent = t.englishProseNote;
    noteEl.hidden = false;
  } else {
    noteEl.hidden = true;
  }

  document.getElementById("fd-build-heading").textContent = t.buildHeading;
  document.getElementById("fd-build-list").innerHTML = t.buildItems
    .map((item) => `<li>${formatInlineBookText(item)}</li>`)
    .join("");

  document.getElementById("fd-map-heading").textContent = t.mapHeading;
  document.getElementById("fd-map-figure").innerHTML =
    SYSTEM_MAP_SVG + `<figcaption>${escapeHtml(t.mapCaption)}</figcaption>`;

  const tocEl = document.getElementById("ns-toc-list");
  tocEl.innerHTML = CHAPTERS.map(
    (ch) => `
      <li>
        <a class="toc-link" href="#${ch.id}">
          <span class="toc-top">
            <span class="toc-num">${escapeHtml(ch.codeLabel)}</span>
            <span class="toc-title">${escapeHtml(ch.title[appState.lang])}</span>
          </span>
          <span class="toc-blurb">${escapeHtml(ch.tocBlurb[appState.lang])}</span>
        </a>
      </li>`
  ).join("");

  document.getElementById("cli-foot-title").textContent = t.cliFooterTitle;
  document.getElementById("cli-foot-body").textContent = t.cliFooterBody;
}

function renderBridgeMarkup() {
  const t = UI_STRINGS[appState.lang];
  const savedRiver = readStorage(RIVER_STORAGE_KEY);
  const rep = appState.bridgeReport;

  let reportHtml = "";
  if (!rep.valid) {
    reportHtml = `<div class="divergence-banner">${escapeHtml(rep.error)}</div>`;
  } else if (!rep.isCounterexample) {
    reportHtml = `<div class="trace-readout"><strong>${escapeHtml(rep.code)}</strong> → <code>${escapeHtml(
      rep.outcome
    )}</code> (${rep.trace.length} state transitions). This river delivered cleanly to the Bell without triggering a failure!</div>`;
  } else {
    const origTracePreview = rep.trace
      .slice(0, 6)
      .map((s) => `#${s.step} ${s.op}(pos=${s.pos}, ahead=${s.ahead ?? "end"})${s.outcome ? " → " + s.outcome : ""}`)
      .join(" · ");
    const shrunkTracePreview = rep.shrunkTrace
      .map((s) => `#${s.step} ${s.op}(pos=${s.pos}, ahead=${s.ahead ?? "end"})${s.outcome ? " → " + s.outcome : ""}`)
      .join(" · ");
    reportHtml = `
      <div class="trace-readout" id="bridge-result-box">
        <div><strong>Original Rung-2 Code:</strong> <code>${escapeHtml(rep.code)}</code> → <code>${escapeHtml(rep.outcome)}</code> (${rep.map.length} cells)</div>
        <div><strong>1-Minimal Shrunk Proof:</strong> <code id="bridge-shrunk-code">${escapeHtml(rep.shrunkCode)}</code> → <code>${escapeHtml(rep.shrunkOutcome)}</code> (${rep.shrunkMap.length} cells, ${rep.shrinkProbes.length} deletion probes)</div>
        <hr />
        <div><strong>Original Trace:</strong> ${escapeHtml(origTracePreview)}</div>
        <div><strong>1-Minimal Trace:</strong> ${escapeHtml(shrunkTracePreview)}</div>
      </div>`;
  }

  return `
    <div class="rung-bridge" id="cross-rung-bridge">
      <h3>${escapeHtml(t.bridgeHeading)}</h3>
      <p>${escapeHtml(t.bridgeIntro)}</p>
      <div class="bridge-controls">
        <label for="bridge-preset-select" class="eyebrow">Rung-2 Preset Scenarios</label>
        <select id="bridge-preset-select" class="bridge-select">
          ${RIVER_BRIDGE_PRESETS.map(
            (p) =>
              `<option value="${escapeHtml(p.code)}" ${
                p.code === appState.bridgeCode ? "selected" : ""
              }>${escapeHtml(p.label)} (${escapeHtml(p.code)})</option>`
          ).join("")}
        </select>
        <input
          id="bridge-code-input"
          class="bridge-input"
          type="text"
          aria-label="Rung 2 RIVER1 share code"
          value="${escapeHtml(appState.bridgeCode)}"
        />
        <div class="bridge-btn-row">
          <button type="button" class="btn-action" id="bridge-run-btn">${escapeHtml(t.bridgeRunBtn)}</button>
          <button type="button" class="btn-action" id="bridge-load-saved-btn" ${savedRiver ? "" : "disabled"}>
            ${escapeHtml(t.bridgeLoadSaved)}${savedRiver ? ` (${escapeHtml(savedRiver)})` : ""}
          </button>
        </div>
      </div>
      ${reportHtml}
    </div>`;
}

function captureFocusedControl(root) {
  if (typeof document === "undefined" || !root) return null;
  const active = document.activeElement;
  if (!active || !root.contains(active)) return null;
  if (active.id) return `#${active.id}`;
  const action = active.getAttribute("data-action");
  if (!action) return null;
  let sel = `[data-action="${action}"]`;
  for (const attr of ["data-chapter", "data-choice", "data-codelang", "data-guide", "data-opt-index"]) {
    const val = active.getAttribute(attr);
    if (val !== null) sel += `[${attr}="${val}"]`;
  }
  return sel;
}

function renderChapters() {
  const t = UI_STRINGS[appState.lang];
  const root = document.getElementById("chapters-root");
  const restoreSel = captureFocusedControl(root);

  root.innerHTML = CHAPTERS.map((ch) => {
    const st = appState.chapters[ch.num];
    const hasPredicted = st.predictedChoice !== null;
    const tr = computeChapterTrace(ch, st);
    const clampedIdx = Math.max(0, Math.min(st.stepIndex, tr.steps.length - 1));
    st.stepIndex = clampedIdx;

    const codeBlock =
      st.codeLang === "js"
        ? st.flipped
          ? ch.lab.jsOn
          : ch.lab.jsOff
        : st.flipped
          ? ch.lab.pyOn
          : ch.lab.pyOff;

    return `
      <article class="book-chapter" id="${ch.id}" data-chapter-num="${ch.num}">
        <p class="chapter-kicker">${escapeHtml(ch.codeLabel)} · Rung 4</p>
        <h2>${escapeHtml(ch.title[appState.lang])}</h2>
        <p class="chapter-anchor">${escapeHtml(ch.bookAnchor)}</p>

        <div class="chapter-prose chapter-opening">
          ${ch.openingParagraphs.map((p) => `<p>${formatInlineBookText(p)}</p>`).join("")}
        </div>

        <figure class="ns-figure">
          ${ch.workedFigureSvg}
          <figcaption>${formatInlineBookText(ch.workedCaption)}</figcaption>
        </figure>

        <section class="invariant-lab" data-lab-chapter="${ch.num}" aria-label="Chapter ${ch.num} Interactive Lab">
          <p class="lab-kicker">${escapeHtml(t.labBadge)} · ${escapeHtml(ch.codeLabel)}</p>
          <p class="lab-scenario">${escapeHtml(ch.lab.scenarioSummary)}</p>

          <h3 class="lab-step-title">${escapeHtml(t.step1Heading)}</h3>
          <p class="predict-prompt">${formatInlineBookText(ch.lab.predictionPrompt)}</p>
          <div class="predict-choices" role="group" aria-label="Unaided prediction choices">
            ${ch.lab.choices
              .map((c) => {
                const chosen = st.predictedChoice === c.id;
                let cls = "predict-btn";
                if (hasPredicted && c.id === ch.lab.correctChoice) cls += " is-correct";
                else if (chosen && c.id !== ch.lab.correctChoice) cls += " is-wrong";
                return `
                  <button
                    type="button"
                    class="${cls}"
                    data-action="predict"
                    data-chapter="${ch.num}"
                    data-choice="${c.id}"
                    aria-pressed="${chosen ? "true" : "false"}"
                    ${hasPredicted ? "disabled" : ""}
                  >
                    <span><strong>${escapeHtml(c.id)}.</strong> ${escapeHtml(c.text)}</span>
                  </button>`;
              })
              .join("")}
          </div>

          <p class="locked-notice" data-locked-notice="${ch.num}" ${hasPredicted ? "hidden" : ""}>
            ${escapeHtml(t.lockedTraceNotice)}
          </p>

          <div class="unlocked-trace" data-trace-panel="${ch.num}" ${hasPredicted ? "" : "hidden"}>
            <div class="predict-feedback">
              <strong>${
                st.predictedChoice === ch.lab.correctChoice
                  ? "Exact prediction ✓ — "
                  : `Productive prediction check (expected ${ch.lab.correctChoice}) — `
              }</strong>${formatInlineBookText(ch.lab.predictionWhy)}
            </div>

            <h3 class="lab-step-title">${escapeHtml(t.step2Heading)}</h3>

            <div class="divergence-banner" data-divergence="${ch.num}">
              <strong>${escapeHtml(t.firstDivergenceLabel)}</strong> ${formatInlineBookText(tr.divergence)}
            </div>

            <div class="trace-controls">
              <button
                type="button"
                class="btn-action"
                data-action="step-prev"
                data-chapter="${ch.num}"
                ${clampedIdx === 0 ? "disabled" : ""}
              >${escapeHtml(t.stepPrev)}</button>
              <button
                type="button"
                class="btn-action"
                data-action="step-next"
                data-chapter="${ch.num}"
                ${clampedIdx >= tr.steps.length - 1 ? "disabled" : ""}
              >${escapeHtml(t.stepNext)}</button>
              <button
                type="button"
                class="btn-action"
                data-action="step-reset"
                data-chapter="${ch.num}"
              >${escapeHtml(t.stepReset)}</button>
              <span class="eyebrow">Step ${clampedIdx + 1} / ${tr.steps.length}</span>
            </div>

            <div class="trace-readout" data-trace-readout="${ch.num}">
              <div><strong>${escapeHtml(tr.summary)}</strong></div>
              <div>${escapeHtml(tr.steps[clampedIdx] || "")}</div>
            </div>

            <div class="flip-bar">
              <button
                type="button"
                class="flip-toggle-btn ${st.flipped ? "is-fixed" : ""}"
                data-action="flip-invariant"
                data-chapter="${ch.num}"
                aria-pressed="${st.flipped ? "true" : "false"}"
              >
                ${escapeHtml(t.flipPrefix)} ${escapeHtml(st.flipped ? ch.lab.flipOnLabel : ch.lab.flipOffLabel)}
              </button>
            </div>

            <div class="code-lang-bar" role="group" aria-label="Code language view">
              <button
                type="button"
                class="btn-action"
                data-action="code-lang"
                data-chapter="${ch.num}"
                data-codelang="js"
                aria-pressed="${st.codeLang === "js" ? "true" : "false"}"
              >${escapeHtml(t.codeLangJs)}</button>
              <button
                type="button"
                class="btn-action"
                data-action="code-lang"
                data-chapter="${ch.num}"
                data-codelang="py"
                aria-pressed="${st.codeLang === "py" ? "true" : "false"}"
              >${escapeHtml(t.codeLangPy)}</button>
            </div>
            <pre class="code-snippet"><code>${escapeHtml(codeBlock)}</code></pre>
          </div>
        </section>

        <div class="chapter-prose chapter-deepdive">
          ${ch.deepDiveParagraphs.map((p) => `<p>${formatInlineBookText(p)}</p>`).join("")}
        </div>

        <aside class="margin-aside">${formatInlineBookText(ch.fourRungAside)}</aside>

        ${ch.num === 6 ? renderBridgeMarkup() : ""}

        <section class="guide-section" aria-label="Chapter ${ch.num} Guiding Questions">
          <h3>${escapeHtml(t.guideHeading)}</h3>
          <p class="guide-sub">${escapeHtml(t.guideSub)}</p>
          ${ch.guideQuestions
            .map((gq) => {
              const rawSel = hasPredicted ? appState.guideSelections[gq.id] : undefined;
              const hasSel =
                hasPredicted && Number.isInteger(rawSel) && rawSel >= 0 && rawSel < gq.options.length;
              const selIdx = hasSel ? rawSel : undefined;
              return `
                <div class="guide-item" data-guide-id="${gq.id}">
                  <p class="guide-prompt">${formatInlineBookText(gq.prompt)}</p>
                  <div class="guide-options">
                    ${gq.options
                      .map((opt, oIdx) => {
                        let cls = "guide-opt-btn";
                        if (selIdx === oIdx) {
                          cls += oIdx === gq.bestIndex ? " is-best" : " is-selected";
                        }
                        return `
                          <button
                            type="button"
                            class="${cls}"
                            data-action="guide-pick"
                            data-chapter="${ch.num}"
                            data-guide="${gq.id}"
                            data-opt-index="${oIdx}"
                            aria-pressed="${selIdx === oIdx ? "true" : "false"}"
                            ${hasPredicted ? "" : "disabled"}
                          >
                            <span>${formatInlineBookText(opt.label)}</span>
                          </button>`;
                      })
                      .join("")}
                  </div>
                  <p class="guide-synthesis" ${hasSel ? "" : "hidden"}>
                    <strong>${
                      selIdx === gq.bestIndex
                        ? escapeHtml(t.savedBadge)
                        : "Rethink & pick the sound invariant"
                    } — </strong>${formatInlineBookText(gq.synthesis)}
                  </p>
                </div>`;
            })
            .join("")}
        </section>
      </article>`;
  }).join("");

  if (restoreSel) {
    const nextEl = root.querySelector(restoreSel);
    if (nextEl && !nextEl.disabled && typeof nextEl.focus === "function") {
      nextEl.focus({ preventScroll: true });
    } else if (nextEl && nextEl.disabled && nextEl.getAttribute("data-action") === "predict") {
      const chNum = nextEl.getAttribute("data-chapter");
      const flipBtn = root.querySelector(`[data-action="flip-invariant"][data-chapter="${chNum}"]`);
      if (flipBtn && !flipBtn.disabled && typeof flipBtn.focus === "function") {
        flipBtn.focus({ preventScroll: true });
      }
    }
  }
}

export function buildFieldCardRows(guideSelections = {}, lang = "en") {
  return CHAPTERS.map((ch) => {
    const q1 = ch.guideQuestions[0];
    const q2 = ch.guideQuestions[1];
    const s1 = guideSelections[q1.id];
    const s2 = guideSelections[q2.id];
    const q1Ok = Number.isInteger(s1) && s1 === q1.bestIndex && Boolean(q1.options[s1]);
    const q2Ok = Number.isInteger(s2) && s2 === q2.bestIndex && Boolean(q2.options[s2]);
    const rules = [];
    if (q1Ok) rules.push(q1.options[s1].cardRule);
    if (q2Ok) rules.push(q2.options[s2].cardRule);
    const locked = q1Ok && q2Ok;
    return {
      num: ch.num,
      aspect: ch.fieldCardRow.aspect[lang] || ch.fieldCardRow.aspect.en,
      naiveTrap: ch.fieldCardRow.naiveTrap,
      invariantRule: locked ? rules.join(" ") : ch.fieldCardRow.defaultInvariant,
      locked,
    };
  });
}

export function exportFieldCardMarkdown(guideSelections = {}, lang = "en") {
  const rows = buildFieldCardRows(guideSelections, lang);
  const lines = [
    "# 1-Page Algorithmic Field Card (Free to Learn · Rung 4)",
    "",
    "| Mechanism | Naive Trap | Verified Invariant Rule |",
    "| --- | --- | --- |",
  ];
  for (const r of rows) {
    lines.push(`| ${r.aspect} | ${r.naiveTrap} | ${r.invariantRule} |`);
  }
  return lines.join("\n") + "\n";
}

function renderFieldCard() {
  const t = UI_STRINGS[appState.lang];
  document.getElementById("fc-eyebrow").textContent = t.fieldCardEyebrow;
  document.getElementById("fc-title").textContent = t.fieldCardTitle;
  document.getElementById("fc-lead").textContent = t.fieldCardLead;
  document.getElementById("fc-print-btn").textContent = t.printCardBtn;
  document.getElementById("fc-copy-btn").textContent = t.copyCardBtn;

  const rows = buildFieldCardRows(activePredictedGuideSelections(), appState.lang);
  document.getElementById("fc-rows").innerHTML = rows
    .map(
      (r) => `
      <div class="field-row" data-field-row="${r.num}">
        <div class="field-row-head">
          <span>${escapeHtml(r.aspect)}</span>
          <span class="field-status ${r.locked ? "is-locked" : ""}">${escapeHtml(
            r.locked ? t.statusLocked : t.statusPending
          )}</span>
        </div>
        <p class="field-trap"><strong>${escapeHtml(t.fieldColTrap)}:</strong> ${formatInlineBookText(r.naiveTrap)}</p>
        <p class="field-rule"><strong>${escapeHtml(t.fieldColInvariant)}:</strong> ${formatInlineBookText(r.invariantRule)}</p>
      </div>`
    )
    .join("");
}

function renderAll() {
  renderFrontDoor();
  renderChapters();
  renderFieldCard();
}

function setLanguage(lang, updateHash = false) {
  const norm = normalizeLang(lang) || "en";
  appState.lang = norm;
  writeStorage(LANG_STORAGE_KEY, langToHtmlAttr(norm));
  if (updateHash && typeof window !== "undefined" && window.history) {
    window.history.replaceState(null, "", `#${langToHtmlAttr(norm)}`);
  }
  renderAll();
}

function initBrowserApp() {
  const fromHash = normalizeLang(window.location.hash);
  const fromStore = normalizeLang(readStorage(LANG_STORAGE_KEY));
  appState.lang = fromHash || fromStore || "en";
  const savedPreds = loadSavedPredictions();
  for (const ch of CHAPTERS) {
    const savedChoice = savedPreds[ch.num];
    appState.chapters[ch.num].predictedChoice =
      savedChoice === "A" || savedChoice === "B" || savedChoice === "C" ? savedChoice : null;
  }
  appState.guideSelections = loadSavedCardSelections(savedPreds);

  const savedRiver = readStorage(RIVER_STORAGE_KEY);
  if (savedRiver) {
    const parsed = parseRungBridgeCode(savedRiver);
    if (parsed.valid) {
      appState.bridgeCode = savedRiver;
      appState.bridgeReport = parsed;
    }
  }

  renderAll();

  window.addEventListener("hashchange", () => {
    const next = normalizeLang(window.location.hash);
    if (next && next !== appState.lang) {
      appState.lang = next;
      writeStorage(LANG_STORAGE_KEY, langToHtmlAttr(next));
      renderAll();
    }
  });

  document.addEventListener("click", async (ev) => {
    const langBtn = ev.target.closest(".lang-btn");
    if (langBtn) {
      setLanguage(langBtn.getAttribute("data-lang"), true);
      return;
    }

    const actionEl = ev.target.closest("[data-action]");
    if (actionEl) {
      const action = actionEl.getAttribute("data-action");
      const chNum = Number(actionEl.getAttribute("data-chapter"));
      const st = appState.chapters[chNum];

      if (action === "predict" && st) {
        if (st.predictedChoice !== null) return;
        st.predictedChoice = actionEl.getAttribute("data-choice");
        savePredictionsSnapshot();
        renderChapters();
        return;
      }
      if (action === "step-prev" && st && st.predictedChoice !== null) {
        st.stepIndex = Math.max(0, st.stepIndex - 1);
        renderChapters();
        return;
      }
      if (action === "step-next" && st && st.predictedChoice !== null) {
        st.stepIndex += 1;
        renderChapters();
        return;
      }
      if (action === "step-reset" && st && st.predictedChoice !== null) {
        st.stepIndex = 0;
        renderChapters();
        return;
      }
      if (action === "flip-invariant" && st && st.predictedChoice !== null) {
        st.flipped = !st.flipped;
        st.stepIndex = 0;
        renderChapters();
        return;
      }
      if (action === "code-lang" && st) {
        st.codeLang = actionEl.getAttribute("data-codelang") || "js";
        renderChapters();
        return;
      }
      if (action === "guide-pick") {
        if (!st || st.predictedChoice === null) return;
        const gId = actionEl.getAttribute("data-guide");
        const oIdx = Number(actionEl.getAttribute("data-opt-index"));
        const meta = GUIDE_META.get(gId);
        if (!meta || meta.chNum !== chNum || !Number.isInteger(oIdx) || oIdx < 0 || oIdx >= meta.optCount) {
          return;
        }
        appState.guideSelections[gId] = oIdx;
        writeStorage(CARD_STORAGE_KEY, JSON.stringify(appState.guideSelections));
        renderChapters();
        renderFieldCard();
        return;
      }
    }

    if (ev.target.closest("#bridge-run-btn")) {
      const input = document.getElementById("bridge-code-input");
      const code = input ? input.value.trim() : appState.bridgeCode;
      appState.bridgeCode = code;
      appState.bridgeReport = parseRungBridgeCode(code);
      renderChapters();
      return;
    }

    if (ev.target.closest("#bridge-load-saved-btn")) {
      const saved = readStorage(RIVER_STORAGE_KEY);
      if (saved) {
        appState.bridgeCode = saved;
        appState.bridgeReport = parseRungBridgeCode(saved);
        renderChapters();
      }
      return;
    }

    if (ev.target.closest("#fc-print-btn")) {
      window.print();
      return;
    }

    if (ev.target.closest("#fc-copy-btn")) {
      const md = exportFieldCardMarkdown(activePredictedGuideSelections(), appState.lang);
      const statusEl = document.getElementById("fc-copy-status");
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(md);
        }
      } catch (err) {
        if (err) statusEl.hidden = false;
      }
      statusEl.textContent = UI_STRINGS[appState.lang].copiedCardMsg;
      statusEl.hidden = false;
    }
  });

  document.addEventListener("change", (ev) => {
    if (ev.target && ev.target.id === "bridge-preset-select") {
      const code = ev.target.value;
      appState.bridgeCode = code;
      appState.bridgeReport = parseRungBridgeCode(code);
      renderChapters();
    }
  });
}

if (typeof document !== "undefined" && typeof window !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initBrowserApp);
  } else {
    initBrowserApp();
  }
}
