import {
  ACT2_ROUTE_IDS,
  ACT2_ROUTE_META,
  BENCHMARK_60,
  GRID_SIZE,
  HELD_OUT_BOARDS,
  KNN_ANCHORS,
  LARGE_GRID_SIZE,
  PLAN_SUITE,
  ROUTE_META,
  buildRouteCells,
  committeeGate,
  compileEdgeModule,
  composeCascade,
  createMemoryIndex,
  decideCascade,
  evaluateCascadeRounds,
  evaluateNumbersVsPatch,
  evaluateStackConfig,
  evaluateWalkForwardSplits,
  extractBoardSummary,
  extractContactZoom16x16,
  extractPatchDescriptors,
  extractPyramidPatches,
  getBoardById,
  getPlanById,
  insertFailureTwin,
  knnMemoryGate,
  runAblationMatrix,
  runAttemptTrace,
  runBudgetedLookahead,
  runCounterfactualComparison,
  scoreMultiScaleSpecialist,
  speculativePlanVerify,
  verifyEdgeParity,
} from '../model.mjs';
import {
  M12_CASES,
  M12_RANKING_EPISODE,
  M12_RANKING_LOGITS,
  buildGroupCalibration,
  buildShadowLogs,
  evaluateWorkshop4,
  fitGroupEqualConformal,
  fixedTop2,
  predictConformalSet,
} from '../model-m12.mjs';

const state = {
  activeTab: 'sim',
  // Act I state
  presetId: 'b-104',
  board: cloneBoard(getBoardById('b-104')),
  guard: true,
  mode: 'grpo',
  marginCutoff: 0.35,
  round: 3,
  paintTool: 'obstacle',
  // Act II state
  act2BoardId: 'c-201',
  planId: 'plan-801',
  useGuard: true,
  useMultiScale: true,
  useCommittee: true,
  useKnnMemory: true,
  useSimulatorTier2: true,
  kitchenSinkRedundant: false,
  memoryIndex: createMemoryIndex(KNN_ANCHORS),
  twinLogged: false,
  // Act III state
  m12Case: 'certain',
  m12RankMode: 'tie',
  m12WorkspaceErrors: [],
  // Shared workspace toggle
  source: 'ref',
  wsMod: null,
  wsError: null,
};

function cloneBoard(b) {
  return {
    ...b,
    obstacles: (b.obstacles ?? []).map(([r, c]) => [r, c]),
    aggressors: (b.aggressors ?? []).map(([r, c]) => [r, c]),
    congestionCells: (b.congestionCells ?? []).map(([r, c]) => [r, c]),
    start: [...(b.start ?? [7, 1])],
    goal: [...(b.goal ?? [7, 14])],
  };
}

function toggleCoord(list, r, c) {
  const idx = list.findIndex(([x, y]) => x === r && y === c);
  if (idx >= 0) list.splice(idx, 1);
  else list.push([r, c]);
}

async function loadWorkspaceModule() {
  try {
    state.wsMod = await import(`../workspace/starter.mjs?t=${Date.now()}`);
    state.wsError = null;
  } catch (err) {
    state.wsMod = null;
    state.wsError = err.message;
  }
}

function tryWs(fnName, ...args) {
  if (state.source !== 'ws' || !state.wsMod || typeof state.wsMod[fnName] !== 'function') return null;
  try {
    return { ok: true, value: state.wsMod[fnName](...args) };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

function tryM12Ws(fnName, ...args) {
  const result = tryWs(fnName, ...args);
  if (result && !result.ok) state.m12WorkspaceErrors.push(`${fnName}: ${result.error}`);
  return result;
}

// ---------------------------------------------------------------------------
// Top 4-Tab Switcher
// ---------------------------------------------------------------------------

const tabSim = document.getElementById('tab-sim');
const tabEdge = document.getElementById('tab-edge');
const tabAct2 = document.getElementById('tab-act2');
const tabM12 = document.getElementById('tab-m12');
const panelSim = document.getElementById('panel-sim');
const panelEdge = document.getElementById('panel-edge');
const panelAct2 = document.getElementById('panel-act2');
const panelM12 = document.getElementById('panel-m12');
const topTabs = [tabSim, tabEdge, tabAct2, tabM12];

function setTab(tab) {
  state.activeTab = tab;
  tabSim.setAttribute('aria-selected', String(tab === 'sim'));
  tabEdge.setAttribute('aria-selected', String(tab === 'edge'));
  tabAct2.setAttribute('aria-selected', String(tab === 'act2'));
  tabM12.setAttribute('aria-selected', String(tab === 'm12'));
  for (const button of topTabs) button.tabIndex = button.getAttribute('aria-selected') === 'true' ? 0 : -1;
  panelSim.classList.toggle('hidden', tab !== 'sim');
  panelEdge.classList.toggle('hidden', tab !== 'edge');
  panelAct2.classList.toggle('hidden', tab !== 'act2');
  panelM12.classList.toggle('hidden', tab !== 'm12');
  if (tab === 'edge') renderEdgePanel();
  if (tab === 'act2') renderAct2All();
  if (tab === 'm12') renderM12All();
}

tabSim.addEventListener('click', () => setTab('sim'));
tabEdge.addEventListener('click', () => setTab('edge'));
tabAct2.addEventListener('click', () => setTab('act2'));
tabM12.addEventListener('click', () => setTab('m12'));
for (const [index, button] of topTabs.entries()) {
  button.addEventListener('keydown', event => {
    const nextIndex = event.key === 'ArrowRight' ? (index + 1) % topTabs.length
      : event.key === 'ArrowLeft' ? (index - 1 + topTabs.length) % topTabs.length
        : event.key === 'Home' ? 0 : event.key === 'End' ? topTabs.length - 1 : null;
    if (nextIndex === null) return;
    event.preventDefault();
    topTabs[nextIndex].focus();
    setTab(topTabs[nextIndex].id.replace('tab-', ''));
  });
}

// ---------------------------------------------------------------------------
// Act I: Predict-First Quiz & Simulator Controls
// ---------------------------------------------------------------------------

const predictForm = document.getElementById('predict-form');
const predictFeedback = document.getElementById('predict-feedback');
predictForm.addEventListener('submit', e => {
  e.preventDefault();
  const choice = new FormData(predictForm).get('guess');
  predictFeedback.hidden = false;
  if (!choice) {
    predictFeedback.className = 'feedback bad';
    predictFeedback.textContent = 'Select one choice before locking in your prediction.';
    return;
  }
  if (choice === 'direct_north') {
    predictFeedback.className = 'feedback ok';
    predictFeedback.innerHTML = '<strong>Exact match:</strong> With Guard OFF, <code>b-104</code> scores <code>direct_north</code> at <code>0.84</code> and picks it despite <code>1</code>-cell clearance, tripping <code>ERR_CLEARANCE_SHORT</code>. Toggle <strong>Guard ON</strong> below to watch <code>maskLegalActions</code> block it.';
  } else {
    predictFeedback.className = 'feedback bad';
    predictFeedback.innerHTML = '<strong>Collision check:</strong> Imitation weights lock onto <code>direct_north</code> (score <code>0.84</code>) even though obstacle <code>(4, 7)</code> cuts clearance to <code>1</code> cell, tripping <code>ERR_CLEARANCE_SHORT</code>. Toggle <strong>Guard ON</strong> below to fix it.';
  }
});

for (const btn of document.querySelectorAll('.act1-board-chip[data-board]')) {
  btn.addEventListener('click', () => {
    state.presetId = btn.dataset.board;
    state.board = cloneBoard(getBoardById(state.presetId));
    for (const c of document.querySelectorAll('.act1-board-chip[data-board]')) {
      c.setAttribute('aria-pressed', String(c === btn));
    }
    renderAct1All();
  });
}

document.getElementById('reset-board').addEventListener('click', () => {
  state.board = cloneBoard(getBoardById(state.presetId));
  renderAct1All();
});

const guardOnBtn = document.getElementById('guard-on');
const guardOffBtn = document.getElementById('guard-off');
guardOnBtn.addEventListener('click', () => { state.guard = true; renderAct1All(); });
guardOffBtn.addEventListener('click', () => { state.guard = false; renderAct1All(); });

const modeBcBtn = document.getElementById('mode-bc');
const modeGrpoBtn = document.getElementById('mode-grpo');
modeBcBtn.addEventListener('click', () => { state.mode = 'bc'; renderAct1All(); });
modeGrpoBtn.addEventListener('click', () => { state.mode = 'grpo'; renderAct1All(); });

const marginSlider = document.getElementById('margin-slider');
const marginReadout = document.getElementById('margin-readout');
marginSlider.addEventListener('input', () => {
  state.marginCutoff = Number.parseFloat(marginSlider.value);
  marginReadout.textContent = state.marginCutoff.toFixed(2);
  renderAct1All();
});

for (const btn of document.querySelectorAll('.round-btn')) {
  btn.addEventListener('click', () => {
    state.round = Number.parseInt(btn.dataset.round, 10);
    renderAct1All();
  });
}

const sourceRefBtn = document.getElementById('source-ref');
const sourceWsBtn = document.getElementById('source-ws');
const wsStatusEl = document.getElementById('ws-status');

const act2SourceRefBtn = document.getElementById('act2-source-ref');
const act2SourceWsBtn = document.getElementById('act2-source-ws');
const act2WsStatusEl = document.getElementById('act2-ws-status');
const act2WsBannerEl = document.getElementById('act2-ws-banner');
const m12SourceRefBtn = document.getElementById('m12-source-ref');
const m12SourceWsBtn = document.getElementById('m12-source-ws');
const m12WsBannerEl = document.getElementById('m12-ws-banner');

function selectReferenceSource() {
  state.source = 'ref';
  renderAct1All();
  renderAct2All();
  renderM12All();
}

async function selectWorkspaceSource() {
  state.source = 'ws';
  await loadWorkspaceModule();
  renderAct1All();
  renderAct2All();
  renderM12All();
}

sourceRefBtn.addEventListener('click', selectReferenceSource);
sourceWsBtn.addEventListener('click', selectWorkspaceSource);
act2SourceRefBtn.addEventListener('click', selectReferenceSource);
act2SourceWsBtn.addEventListener('click', selectWorkspaceSource);
m12SourceRefBtn.addEventListener('click', selectReferenceSource);
m12SourceWsBtn.addEventListener('click', selectWorkspaceSource);

for (const btn of document.querySelectorAll('.paint-btn')) {
  btn.addEventListener('click', () => {
    state.paintTool = btn.dataset.tool;
    for (const b of document.querySelectorAll('.paint-btn')) {
      b.setAttribute('aria-pressed', String(b === btn));
    }
  });
}

function renderPcbGrid(trace) {
  const grid = document.getElementById('pcb-grid');
  const obsSet = new Set(state.board.obstacles.map(([r, c]) => `${r},${c}`));
  const congSet = new Set(state.board.congestionCells.map(([r, c]) => `${r},${c}`));
  const aggSet = new Set(state.board.aggressors.map(([r, c]) => `${r},${c}`));
  const finalAttempt = trace.attempts.at(-1);
  const geom = finalAttempt.verification.geometry;
  const routeSet = new Set(geom.cells.map(([r, c]) => `${r},${c}`));
  const innerCols = ROUTE_META[finalAttempt.routeId].innerLayerCols;
  const [sr, sc] = state.board.start;
  const [gr, gc] = state.board.goal;

  document.getElementById('board-meta').textContent = `${state.board.netClass} · via_budget=${state.board.viaBudget} · ${finalAttempt.verification.code}`;
  document.getElementById('board-meta').className = `badge ${finalAttempt.verification.ok ? 'ok' : 'bad'}`;

  grid.innerHTML = '';
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      const k = `${r},${c}`;
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'pcb-cell';
      cell.title = `(${r}, ${c})`;
      cell.setAttribute('aria-label', `Row ${r} Col ${c}`);

      let text = '';
      if (r === sr && c === sc) {
        cell.classList.add('endpoint');
        text = 'S';
      } else if (r === gr && c === gc) {
        cell.classList.add('endpoint');
        text = 'G';
      } else if (obsSet.has(k)) {
        cell.classList.add('obstacle');
        text = 'X';
      } else if (routeSet.has(k)) {
        const isInner = innerCols && c >= innerCols[0] && c <= innerCols[1];
        cell.classList.add(isInner ? 'route-under' : finalAttempt.verification.ok ? 'route-ok' : 'route-bad');
        text = isInner ? 'V' : '•';
      } else if (aggSet.has(k)) {
        cell.classList.add('aggressor');
        text = '~';
      } else if (congSet.has(k)) {
        cell.classList.add('congestion');
        text = '#';
      }
      cell.textContent = text;
      cell.addEventListener('click', () => {
        if ((r === sr && c === sc) || (r === gr && c === gc)) return;
        if (state.paintTool === 'obstacle') toggleCoord(state.board.obstacles, r, c);
        else if (state.paintTool === 'congestion') toggleCoord(state.board.congestionCells, r, c);
        else toggleCoord(state.board.aggressors, r, c);
        renderAct1All();
      });
      grid.appendChild(cell);
    }
  }
}

function renderCandidates(trace) {
  const list = document.getElementById('candidate-list');
  const attempt = trace.attempts.at(-1);
  list.innerHTML = '';
  for (const cand of attempt.candidates) {
    const isChosen = cand.routeId === attempt.routeId;
    const row = document.createElement('div');
    row.className = 'cand-row';
    if (isChosen) {
      row.classList.add(attempt.verification.ok ? 'chosen-ok' : 'chosen-bad');
    }
    const pct = Math.round(cand.prob * 100);
    const maskBadge = !cand.legal
      ? `<span class="badge bad">MASKED: ${cand.maskReasons.join(', ')}</span>`
      : cand.excluded
        ? `<span class="badge warn">EXCLUDED ON RETRY</span>`
        : isChosen
          ? `<span class="badge ${attempt.verification.ok ? 'ok' : 'bad'}">CHOSEN (${attempt.verification.code})</span>`
          : `<span class="badge cool">LEGAL</span>`;

    const fillClass = !cand.legal ? 'bad' : isChosen && attempt.verification.ok ? 'ok' : isChosen ? 'bad' : '';
    const g = cand.geometry;
    row.innerHTML = `
      <div class="cand-top">
        <span class="cand-name">${cand.routeId} (${pct}%)</span>
        ${maskBadge}
      </div>
      <div class="bar-track"><div class="bar-fill ${fillClass}" style="width:${Math.max(2, pct)}%"></div></div>
      <div class="cand-meta">clr=${g.minClearance} · vias=${g.viasUsed}/${g.viaBudget} · xtalk=${g.crosstalk.toFixed(2)} · cong=${g.congestionFrac.toFixed(2)} · len=${g.length}</div>
    `;
    list.appendChild(row);
  }
}

function renderRepairAndBench(trace) {
  const repairEl = document.getElementById('repair-trace');
  repairEl.innerHTML = '';
  for (const a of trace.attempts) {
    const div = document.createElement('div');
    div.className = `trace-step ${a.verification.ok ? 'ok' : 'bad'}`;
    const prefix = a.repairDiagnostic ? `Diagnostic Repair (from <code>${a.repairDiagnostic}</code>)` : 'Attempt 1';
    div.innerHTML = `<strong>${prefix}:</strong> <code>${a.routeId}</code> (prob <code>${a.prob.toFixed(2)}</code>) -&gt; Verifier: <code>${a.verification.code}</code>`;
    repairEl.appendChild(div);
  }
  if (state.mode === 'bc' && !trace.verified) {
    const note = document.createElement('div');
    note.className = 'trace-step bad';
    note.innerHTML = '<strong>Retry Stall:</strong> Naive Behavioral Cloning repeats the same guess on Attempts 2 and 3 without diagnostic repair.';
    repairEl.appendChild(note);
  }

  const cmp = runCounterfactualComparison();
  document.getElementById('bench-kpis').innerHTML = `
    <div class="kv bad"><div class="k">Guard OFF violations</div><div class="v">${cmp.unmaskedGuardViolations}/24</div></div>
    <div class="kv ok"><div class="k">Guard ON violations</div><div class="v">${cmp.maskedGuardViolations}/24</div></div>
    <div class="kv"><div class="k">Naive BC (A1 -&gt; A3)</div><div class="v">${cmp.bc.attempt1}/24 -&gt; ${cmp.bc.attempt3}/24</div></div>
    <div class="kv ok"><div class="k">GRPO + Repair (A1 -&gt; A2)</div><div class="v">${cmp.grpo.attempt1}/24 -&gt; ${cmp.grpo.attempt2}/24</div></div>
  `;
}

function renderCascade() {
  const wsCas = tryWs('decideCascade', state.board, { marginCutoff: state.marginCutoff, round: state.round });
  const cas = wsCas?.ok
    ? { ...wsCas.value, escalations: [`Workspace Tier ${wsCas.value.tierUsed} -> ${wsCas.value.routeId} (${wsCas.value.verification.code})`], treePath: 'workspace/starter.mjs' }
    : decideCascade(state.board, {
      marginCutoff: state.marginCutoff,
      round: state.round,
      guard: state.guard,
    });
  const traceEl = document.getElementById('cascade-trace');
  traceEl.innerHTML = '';
  if (wsCas && !wsCas.ok) {
    const todoDiv = document.createElement('div');
    todoDiv.className = 'trace-step bad';
    todoDiv.textContent = `Workspace M4 pending (${wsCas.error}) — showing reference cascade below.`;
    traceEl.appendChild(todoDiv);
  }
  cas.escalations.forEach(line => {
    const div = document.createElement('div');
    div.className = 'trace-step';
    div.textContent = line;
    traceEl.appendChild(div);
  });
  const summary = document.createElement('div');
  summary.className = `trace-step ${cas.verification.ok ? 'ok' : 'bad'}`;
  summary.innerHTML = `<strong>Cascade Output:</strong> <code>${cas.routeId}</code> via <strong>Tier ${cas.tierUsed}</strong> (<code>${cas.latencyMs.toFixed(2)} ms</code>, Tier-0 margin <code>${cas.tier0Margin.toFixed(2)}</code>, tree: <code>${cas.treePath}</code>)`;
  traceEl.appendChild(summary);

  document.getElementById('chart-margin').textContent = state.marginCutoff.toFixed(2);
  const rounds = evaluateCascadeRounds({ marginCutoff: state.marginCutoff });
  const chart = document.getElementById('shrink-chart');
  chart.innerHTML = '';
  for (const r of rounds) {
    const w0 = (r.tier0 / r.total) * 100;
    const w1 = (r.tier1 / r.total) * 100;
    const w2 = (r.tier2 / r.total) * 100;
    const row = document.createElement('div');
    row.className = 'shrink-row';
    row.innerHTML = `
      <strong>Round ${r.round}</strong>
      <div class="shrink-bar" title="T0: ${r.tier0}, T1: ${r.tier1}, T2: ${r.tier2}">
        ${r.tier0 > 0 ? `<div class="seg-t0" style="width:${w0}%">${r.tier0}</div>` : ''}
        ${r.tier1 > 0 ? `<div class="seg-t1" style="width:${w1}%">${r.tier1}</div>` : ''}
        ${r.tier2 > 0 ? `<div class="seg-t2" style="width:${w2}%">${r.tier2}</div>` : ''}
      </div>
      <span>T2: <strong>${r.tier2Pct}%</strong></span>
      <span class="shrink-ms">${r.avgLatencyMs.toFixed(2)} ms</span>
    `;
    chart.appendChild(row);
  }
}

function renderEdgePanel() {
  const wsEdge = tryWs('compileEdgeModule', { marginCutoff: state.marginCutoff, round: state.round });
  const compiled = wsEdge?.ok ? wsEdge.value : compileEdgeModule({ marginCutoff: state.marginCutoff, round: state.round });
  document.getElementById('edge-round-label').textContent = String(state.round);
  document.getElementById('edge-margin-label').textContent = state.marginCutoff.toFixed(2);
  document.getElementById('edge-code').textContent = wsEdge && !wsEdge.ok
    ? `// Workspace M5 pending: ${wsEdge.error}\n// Showing reference compiled module below:\n\n${compiled.code}`
    : compiled.code;
  document.getElementById('edge-kpis').innerHTML = `
    <div class="kv ${compiled.underLimit ? 'ok' : 'bad'}"><div class="k">Compiled Size</div><div class="v">${compiled.byteSize} B</div></div>
    <div class="kv ok"><div class="k">15 KB Edge Limit</div><div class="v">${compiled.underLimit ? 'PASS' : 'FAIL'}</div></div>
    <div class="kv"><div class="k">Dependencies</div><div class="v">0 packages</div></div>
    <div class="kv"><div class="k">Target Round</div><div class="v">Round ${state.round}</div></div>
  `;

  const wf = evaluateWalkForwardSplits();
  document.getElementById('wf-kpis').innerHTML = `
    <div class="kv"><div class="k">Total Spatial Patches</div><div class="v">${wf.totalPatches}</div></div>
    <div class="kv bad"><div class="k">Random Shuffle (Leaky)</div><div class="v">${wf.randomSplit.accuracyPct}%</div></div>
    <div class="kv"><div class="k">Walk-Forward BC</div><div class="v">${wf.walkForwardSplit.bcAccuracyPct}%</div></div>
    <div class="kv ok"><div class="k">Walk-Forward Cascade</div><div class="v">${wf.walkForwardSplit.cascadeAccuracyPct}%</div></div>
  `;
}

document.getElementById('verify-parity-btn').addEventListener('click', () => {
  const res = verifyEdgeParity(HELD_OUT_BOARDS, { marginCutoff: state.marginCutoff, round: state.round });
  const fb = document.getElementById('parity-feedback');
  fb.hidden = false;
  fb.className = `feedback ${res.parityPct === 100 ? 'ok' : 'bad'}`;
  fb.innerHTML = `<strong>Parity Verification:</strong> ${res.matches}/${res.total} boards match <code>decideCascade()</code> bit-for-bit (<strong>${res.parityPct}%</strong> parity, <code>${res.byteSize}</code> bytes).`;
});

document.getElementById('copy-edge-btn').addEventListener('click', async () => {
  const btn = document.getElementById('copy-edge-btn');
  const text = document.getElementById('edge-code').textContent;
  try {
    await navigator.clipboard.writeText(text);
    btn.textContent = 'Copied';
    setTimeout(() => { btn.textContent = 'Copy Edge Module'; }, 1400);
  } catch {
    btn.textContent = 'Select code below';
  }
});

function renderPatchAblation() {
  const sum = extractBoardSummary(state.board);
  const wsPat = tryWs('extractPatchDescriptors', state.board);
  const pat = wsPat?.ok ? wsPat.value : extractPatchDescriptors(state.board);
  const suite = evaluateNumbersVsPatch();
  document.getElementById('patch-kpis').innerHTML = `
    <div class="kv"><div class="k">Board Summary (obs / dens / clr)</div><div class="v">${sum.obstacleCount} / ${sum.obstacleDensityPct.toFixed(2)}% / ${sum.meanGridClearance.toFixed(2)}</div></div>
    <div class="kv ${pat.northCorridorOpen ? 'ok' : 'bad'}"><div class="k">16x16 Patch (north_hits / diag_wall)</div><div class="v">${pat.northCorridorHits} / ${pat.diagWallSpan}</div></div>
    <div class="kv bad"><div class="k">Summary Alone (24 Aliased)</div><div class="v">${suite.summaryOnly.correct}/24 (${suite.summaryOnly.errorPct}% err)</div></div>
    <div class="kv ok"><div class="k">Numbers + 16x16 Patch</div><div class="v">${suite.numbersPlusPatch.correct}/24 (${suite.numbersPlusPatch.errorPct}% err)</div></div>
  `;
}

function renderAct1All() {
  guardOnBtn.setAttribute('aria-pressed', String(state.guard));
  guardOffBtn.setAttribute('aria-pressed', String(!state.guard));
  modeBcBtn.setAttribute('aria-pressed', String(state.mode === 'bc'));
  modeGrpoBtn.setAttribute('aria-pressed', String(state.mode === 'grpo'));
  sourceRefBtn.setAttribute('aria-pressed', String(state.source === 'ref'));
  sourceWsBtn.setAttribute('aria-pressed', String(state.source === 'ws'));
  if (state.source === 'ws') {
    const m1 = tryWs('maskLegalActions', state.board);
    wsStatusEl.textContent = state.wsError ? 'Load Error' : m1?.ok ? 'Workspace Active' : 'Workspace (TODOs pending)';
  } else {
    wsStatusEl.textContent = 'Reference Engine';
  }
  for (const b of document.querySelectorAll('.round-btn')) {
    b.setAttribute('aria-pressed', String(Number.parseInt(b.dataset.round, 10) === state.round));
  }

  const maxAttempts = state.mode === 'grpo' ? 2 : 3;
  const trace = runAttemptTrace(state.board, { mode: state.mode, guard: state.guard, maxAttempts });
  if (state.source === 'ws') {
    const wsMask = tryWs('maskLegalActions', state.board);
    if (wsMask?.ok && state.guard) {
      const last = trace.attempts.at(-1);
      for (const c of last.candidates) {
        if (wsMask.value.masked?.[c.routeId]) {
          c.legal = wsMask.value.masked[c.routeId].legal;
          c.maskReasons = wsMask.value.masked[c.routeId].reasons;
        }
      }
    }
    const wsVerify = tryWs('verifyRoute', state.board, trace.finalRoute);
    if (wsVerify?.ok) {
      trace.attempts.at(-1).verification = wsVerify.value;
    }
  }
  renderPcbGrid(trace);
  renderCandidates(trace);
  renderRepairAndBench(trace);
  renderCascade();
  renderPatchAblation();
  if (state.activeTab === 'edge') renderEdgePanel();
}

// ---------------------------------------------------------------------------
// Act II: Topologies, 64x64 Pyramid, 60-Board Ablation & Speculative Bus Plan
// ---------------------------------------------------------------------------

const act2PredictForm = document.getElementById('act2-predict-form');
const act2PredictFeedback = document.getElementById('act2-predict-feedback');
act2PredictForm.addEventListener('submit', e => {
  e.preventDefault();
  const choice = new FormData(act2PredictForm).get('guess');
  act2PredictFeedback.hidden = false;
  if (!choice) {
    act2PredictFeedback.className = 'feedback bad';
    act2PredictFeedback.textContent = 'Select one choice before locking in your prediction.';
    return;
  }
  if (choice === 'trap') {
    act2PredictFeedback.className = 'feedback ok';
    act2PredictFeedback.innerHTML = '<strong>Exact match:</strong> Single specialist scores <code>direct_north</code> at <code>0.94</code> and trips <code>ERR_SIGNAL_RINGING</code>. The <code>3</code>-view committee splits <code>2-to-1</code> (<code>variance = 0.224 &gt;= 0.12</code>) and escalates in <code>0.20 ms</code>.';
  } else {
    act2PredictFeedback.className = 'feedback bad';
    act2PredictFeedback.innerHTML = '<strong>Overconfidence trap:</strong> Under <code>glareShift = 0.72</code>, row-col features score <code>direct_north</code> at <code>0.94</code> (<code>ERR_SIGNAL_RINGING</code>). Only <code>corridor_sym_view</code> catches the hazard and triggers a <code>2-to-1</code> split (<code>var = 0.224</code>).';
  }
});

for (const btn of document.querySelectorAll('.act2-board-chip[data-board]')) {
  btn.addEventListener('click', () => {
    state.act2BoardId = btn.dataset.board;
    renderAct2All();
  });
}

function applyArchPreset(arch) {
  if (arch === 'single') {
    state.useGuard = false;
    state.useMultiScale = false;
    state.useCommittee = false;
    state.useKnnMemory = false;
    state.useSimulatorTier2 = false;
    state.kitchenSinkRedundant = false;
  } else if (arch === 'pareto') {
    state.useGuard = true;
    state.useMultiScale = true;
    state.useCommittee = true;
    state.useKnnMemory = true;
    state.useSimulatorTier2 = true;
    state.kitchenSinkRedundant = false;
  } else if (arch === 'sink') {
    state.useGuard = true;
    state.useMultiScale = true;
    state.useCommittee = true;
    state.useKnnMemory = true;
    state.useSimulatorTier2 = true;
    state.kitchenSinkRedundant = true;
  }
  renderAct2All();
}

for (const btn of document.querySelectorAll('.arch-btn')) {
  btn.addEventListener('click', () => applyArchPreset(btn.dataset.arch));
}

const act2ToggleWire = [
  ['act2-gate-committee', 'useCommittee'],
  ['act2-gate-knn', 'useKnnMemory'],
  ['act2-gate-multiscale', 'useMultiScale'],
  ['act2-gate-guard', 'useGuard'],
  ['act2-gate-sim', 'useSimulatorTier2'],
  ['act2-gate-sink', 'kitchenSinkRedundant'],
];

for (const [id, key] of act2ToggleWire) {
  document.getElementById(id).addEventListener('click', () => {
    state[key] = !state[key];
    renderAct2All();
  });
}

document.getElementById('act2-log-twin-btn').addEventListener('click', () => {
  if (!state.twinLogged) {
    const f118 = getBoardById('f-118');
    const wsIns = tryWs('insertFailureTwin', state.memoryIndex, f118, 'guard_underpass', 'ERR_VIA_STUB_RESONANCE');
    if (!wsIns?.ok) {
      insertFailureTwin(state.memoryIndex, f118, 'guard_underpass', 'ERR_VIA_STUB_RESONANCE');
    }
    state.twinLogged = true;
  }
  renderAct2All();
});

document.getElementById('act2-reset-memory-btn').addEventListener('click', () => {
  state.memoryIndex = createMemoryIndex(KNN_ANCHORS);
  state.twinLogged = false;
  renderAct2All();
});

for (const btn of document.querySelectorAll('.plan-btn')) {
  btn.addEventListener('click', () => {
    state.planId = btn.dataset.plan;
    renderAct2Speculative();
  });
}

function renderGridCells(container, matrix, opts = {}) {
  const { routeSet, innerCols, start, goal, obsSet, wallSet, aggSet, congSet, highlightFn, routeOk, isCoarse } = opts;
  container.innerHTML = '';
  for (let r = 0; r < 16; r++) {
    for (let c = 0; c < 16; c++) {
      const cell = document.createElement('div');
      cell.className = 'grid-cell';
      const k = `${r},${c}`;
      let text = '';

      if (start && r === start[0] && c === start[1]) {
        cell.classList.add('endpoint');
        text = 'S';
      } else if (goal && r === goal[0] && c === goal[1]) {
        cell.classList.add('endpoint');
        text = 'G';
      } else if (matrix) {
        const hl = highlightFn ? highlightFn(r, c) : null;
        if (hl) cell.classList.add(hl);
        if (matrix[r][c] === 1) {
          cell.classList.add('obstacle');
          text = isCoarse ? '■' : 'X';
        }
      } else if (wallSet?.has(k) || obsSet?.has(k)) {
        cell.classList.add('obstacle');
        text = wallSet?.has(k) ? 'W' : 'X';
      } else if (routeSet?.has(k)) {
        const isInner = innerCols && c >= innerCols[0] && c <= innerCols[1];
        cell.classList.add(isInner ? 'route-under' : routeOk ? 'route-ok' : 'route-bad');
        text = isInner ? 'V' : '•';
      } else if (aggSet?.has(k)) {
        cell.classList.add('aggressor');
        text = '~';
      } else if (congSet?.has(k)) {
        cell.classList.add('congestion');
        text = '#';
      }
      cell.textContent = text;
      container.appendChild(cell);
    }
  }
}

function renderAct2SpatialAndTrace(board) {
  const cfg = {
    useGuard: state.useGuard,
    useMultiScale: state.useMultiScale,
    useCommittee: state.useCommittee,
    useKnnMemory: state.useKnnMemory,
    useSimulatorTier2: state.useSimulatorTier2,
    kitchenSinkRedundant: state.kitchenSinkRedundant,
    memoryIndex: state.memoryIndex,
  };

  const wsCas = tryWs('composeCascade', board, cfg);
  const cas = wsCas?.ok ? wsCas.value : composeCascade(board, cfg);

  const metaEl = document.getElementById('act2-board-meta');
  metaEl.textContent = `${board.id} · ${board.netClass} · ${cas.verification.code}`;
  metaEl.className = `badge ${cas.verification.ok ? 'ok' : 'bad'}`;

  const leftGrid = document.getElementById('act2-left-grid');
  const rightGrid = document.getElementById('act2-right-grid');
  const leftTitle = document.getElementById('act2-left-grid-title');
  const rightTitle = document.getElementById('act2-right-grid-title');

  if (board.gridSize === LARGE_GRID_SIZE) {
    leftTitle.textContent = '64x64 Pooled Context (16x16 blocks, 4x4 max-pool)';
    rightTitle.textContent = `16x16 Pin Contact Zoom around [${board.start.join(', ')}]`;
    const wsPyr = tryWs('extractPyramidPatches', board, board.start);
    const pyr = wsPyr?.ok ? wsPyr.value : extractPyramidPatches(board, board.start);
    renderGridCells(leftGrid, pyr.coarse16x16, {
      isCoarse: true,
      highlightFn: (r, c) => (c === 11 && r >= 2 && r <= 11 ? 'band' : null),
    });
    renderGridCells(rightGrid, pyr.fine16x16, {
      start: [8, 8],
      highlightFn: (r, c) => (r >= 7 && r <= 9 && c >= 9 && c <= 13 ? 'short-zone' : null),
    });
  } else {
    leftTitle.textContent = `16x16 Board & Active Route (${cas.routeId})`;
    rightTitle.textContent = '16x16 Pin Contact Neighborhood (start zoom)';
    const cells = buildRouteCells(board, cas.routeId);
    const routeSet = new Set(cells.map(([r, c]) => `${r},${c}`));
    const obsSet = new Set((board.obstacles ?? []).map(([r, c]) => `${r},${c}`));
    const wallSet = new Set((board.wallCells ?? []).map(([r, c]) => `${r},${c}`));
    const aggSet = new Set((board.aggressors ?? []).map(([r, c]) => `${r},${c}`));
    const congSet = new Set((board.congestionCells ?? []).map(([r, c]) => `${r},${c}`));
    const innerCols = ACT2_ROUTE_META[cas.routeId]?.innerLayerCols;

    renderGridCells(leftGrid, null, {
      routeSet,
      innerCols,
      start: board.start,
      goal: board.goal,
      obsSet,
      wallSet,
      aggSet,
      congSet,
      routeOk: cas.verification.ok,
    });
    const zoom = extractContactZoom16x16(board, [8, 8]);
    renderGridCells(rightGrid, zoom, {
      start: board.start,
      goal: board.goal,
      highlightFn: (r, c) => (aggSet.has(`${r},${c}`) ? 'short-zone' : congSet.has(`${r},${c}`) ? 'band' : null),
    });
  }

  const wsComm = state.useCommittee ? tryWs('committeeGate', board) : null;
  const comm = state.useCommittee ? (wsComm?.ok ? wsComm.value : committeeGate(board)) : null;

  const wsKnn = state.useKnnMemory ? tryWs('knnMemoryGate', board, state.memoryIndex) : null;
  const knn = state.useKnnMemory ? (wsKnn?.ok ? wsKnn.value : knnMemoryGate(board, state.memoryIndex)) : null;

  const wsSim = state.useSimulatorTier2 ? tryWs('runBudgetedLookahead', board, ACT2_ROUTE_IDS, { depthK: 4, beamWidth: 3, budgetMs: 5.0 }) : null;
  const sim = state.useSimulatorTier2 ? (wsSim?.ok ? wsSim.value : runBudgetedLookahead(board, ACT2_ROUTE_IDS, { depthK: 4, beamWidth: 3, budgetMs: 5.0 })) : null;

  document.getElementById('act2-trace-kpis').innerHTML = `
    <div class="kv ${cas.verification.ok ? 'ok' : 'bad'}"><div class="k">Final Route</div><div class="v">${cas.routeId}</div></div>
    <div class="kv"><div class="k">Verifier Code</div><div class="v">${cas.verification.code}</div></div>
    <div class="kv"><div class="k">Tier / Teacher</div><div class="v">Tier ${cas.tierUsed} · ${cas.teacherCalled ? 'YES' : 'NO'}</div></div>
    <div class="kv ${cas.latencyMs <= 15 ? 'ok' : 'warn'}"><div class="k">Total Latency</div><div class="v">${cas.latencyMs.toFixed(2)} ms</div></div>
  `;

  const steps = [];
  if (board.gridSize === LARGE_GRID_SIZE) {
    const ms = scoreMultiScaleSpecialist(board);
    steps.push({
      cls: state.useMultiScale ? 'ok' : 'bad',
      text: state.useMultiScale
        ? `<strong>Q2 Multi-Scale Pyramid:</strong> <code>bar_hits=${ms.distantBarHits}</code>, <code>pin_short=${ms.eastPinShort}</code> -&gt; <code>${cas.routeId}</code> (${cas.verification.code})`
        : `<strong>Q2 Fine-Only Fallback:</strong> Blindsided outside 16x16 crop -&gt; <code>${cas.routeId}</code> (${cas.verification.code})`,
    });
  } else {
    if (knn) {
      const cls = knn.status === 'FAILURE_TWIN_PATCHED' ? 'ok' : knn.escalate ? 'warn' : 'ok';
      steps.push({
        cls,
        text: `<strong>Q1 k-NN + Twin Memory:</strong> <code>dMin=${knn.dMin}</code> -&gt; <code>${knn.status}</code>${knn.routeId ? ` (<code>${knn.routeId}</code>)` : ''}`,
      });
    } else {
      steps.push({ cls: 'warn', text: '<strong>Q1 k-NN Memory:</strong> Disabled (blind to 3-to-0 novelty and failure twins).' });
    }

    if (comm) {
      const voteStr = comm.members.map(m => `${m.id.replace('_view', '')}=${m.routeId}`).join(', ');
      steps.push({
        cls: comm.escalate ? 'warn' : 'ok',
        text: `<strong>Q1 Committee Votes:</strong> ${comm.splitLabel} (<code>var=${comm.variance}</code>) [${voteStr}] -&gt; <code>${comm.status}</code>`,
      });
    } else {
      steps.push({ cls: 'warn', text: '<strong>Q1 Committee Gate:</strong> Disabled (single specialist confidence used).' });
    }

    if (sim && (cas.tierUsed >= 2 || board.category === 'border')) {
      steps.push({
        cls: sim.resolved ? 'ok' : 'warn',
        text: `<strong>Q3 Tier-2 Simulator (K=4, beam=3):</strong> ${sim.resolved ? `Resolved locally -&gt; <code>${sim.routeId}</code> (${sim.latencyMs} ms, $0)` : 'Deadlock localized -&gt; escalated to Tier-3 Teacher'}`,
      });
    }
  }

  document.getElementById('act2-cascade-trace').innerHTML = steps
    .map(s => `<div class="trace-step ${s.cls}">${s.text}</div>`)
    .join('');
}

function renderAct2Ablation() {
  const wsMatrix = tryWs('runAblationMatrix', BENCHMARK_60);
  const matrix = wsMatrix?.ok ? wsMatrix.value : runAblationMatrix(BENCHMARK_60);

  const customCfg = {
    useGuard: state.useGuard,
    useMultiScale: state.useMultiScale,
    useCommittee: state.useCommittee,
    useKnnMemory: state.useKnnMemory,
    useSimulatorTier2: state.useSimulatorTier2,
    kitchenSinkRedundant: state.kitchenSinkRedundant,
    memoryIndex: state.memoryIndex,
  };
  const customRow = evaluateStackConfig('your_active_composer', BENCHMARK_60, customCfg);

  const warnEl = document.getElementById('act2-redundancy-warning');
  if (state.kitchenSinkRedundant) {
    const pareto = matrix.find(r => r.name === 'composed_pareto');
    const diff = +(customRow.meanLatencyMs - pareto.meanLatencyMs).toFixed(2);
    warnEl.hidden = false;
    warnEl.textContent = `Redundancy Warning: Kitchen-Sink Over-Stack adds +${diff} ms mean latency (${customRow.meanLatencyMs} ms vs ${pareto.meanLatencyMs} ms) for +0 additional safe boards (${customRow.safeCount}/60 vs ${pareto.safeCount}/60).`;
  } else {
    warnEl.hidden = true;
  }

  const allRows = [customRow, ...matrix];
  const container = document.getElementById('act2-ablation-rows');
  container.innerHTML = allRows
    .map((r, idx) => {
      const isWinner = r.name === 'composed_pareto';
      const isCurrent = idx === 0;
      const isSlow = r.meanLatencyMs > 15;
      const rowCls = `${isWinner ? 'winner' : isSlow ? 'slow' : ''} ${isCurrent ? 'current' : ''}`.trim();
      const fillCls = r.safeCount < 60 ? 'bad' : isSlow ? 'warn' : 'ok';
      const pctW = Math.min(100, Math.max(4, Math.round((Math.log10(r.meanLatencyMs + 1) / Math.log10(180)) * 100)));
      return `
        <div class="ablation-row ${rowCls}">
          <code>${r.name}</code>
          <strong>${r.safeCount}/60 (${r.safePct}%)</strong>
          <span>Teacher: ${r.teacherCalls}/60</span>
          <div class="bar-track" title="${r.meanLatencyMs} ms mean"><div class="bar-fill ${fillCls}" style="width:${pctW}%"></div></div>
          <code>${r.meanLatencyMs} ms</code>
        </div>`;
    })
    .join('');
}

function renderAct2Speculative() {
  for (const btn of document.querySelectorAll('.plan-btn')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.plan === state.planId));
  }
  const job = getPlanById(state.planId);
  const wsSpec = tryWs('speculativePlanVerify', job);
  const res = wsSpec?.ok ? wsSpec.value : speculativePlanVerify(job);
  const allCount = PLAN_SUITE.filter(j => speculativePlanVerify(j).verifiedCount === j.numSteps).length;

  document.getElementById('act2-spec-kpis').innerHTML = `
    <div class="kv"><div class="k">Sequential Teacher</div><div class="v">${res.sequentialMs} ms</div></div>
    <div class="kv ok"><div class="k">Speculative Total</div><div class="v">${res.latencyMs} ms (${res.speedup}x)</div></div>
    <div class="kv"><div class="k">Accepted Prefix</div><div class="v">${res.acceptedPrefixLen}/${res.totalSteps} nets</div></div>
    <div class="kv ok"><div class="k">Suite Verified</div><div class="v">${allCount}/${PLAN_SUITE.length} jobs (100%)</div></div>
  `;

  const tl = document.getElementById('act2-spec-timeline');
  tl.innerHTML = res.finalSteps
    .map((st, i) => {
      const isPrefix = res.firstFailIndex === -1 || i < res.firstFailIndex;
      const isFault = i === res.firstFailIndex;
      const cls = isPrefix ? 'prefix' : isFault ? 'spliced' : 'recheck';
      const tag = isPrefix ? 'PREFIX KEPT' : isFault ? `SPLICE (${res.code})` : 'TAIL VERIFY';
      return `
        <div class="spec-step ${cls}">
          <div><strong>Step ${i}</strong> · <code>${st.netId}</code></div>
          <div><code>${st.route}</code></div>
          <div class="step-tag">${tag}</div>
        </div>`;
    })
    .join('');
}

function renderAct2All() {
  for (const btn of document.querySelectorAll('.act2-board-chip[data-board]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.board === state.act2BoardId));
  }
  const isSingle = !state.useGuard && !state.useMultiScale && !state.useCommittee && !state.useKnnMemory && !state.useSimulatorTier2 && !state.kitchenSinkRedundant;
  const isPareto = state.useGuard && state.useMultiScale && state.useCommittee && state.useKnnMemory && state.useSimulatorTier2 && !state.kitchenSinkRedundant;
  const isSink = state.useGuard && state.useMultiScale && state.useCommittee && state.useKnnMemory && state.useSimulatorTier2 && state.kitchenSinkRedundant;

  for (const btn of document.querySelectorAll('.arch-btn')) {
    const a = btn.dataset.arch;
    btn.setAttribute('aria-pressed', String((a === 'single' && isSingle) || (a === 'pareto' && isPareto) || (a === 'sink' && isSink)));
  }

  for (const [id, key] of act2ToggleWire) {
    document.getElementById(id).setAttribute('aria-pressed', String(state[key]));
  }

  document.getElementById('act2-twin-status').textContent = state.twinLogged
    ? 'Memory index: 36 solved anchors + 1 failure twin (twin:f-118 -> guard_underpass, 0 ms retrain)'
    : 'Memory index: 36 solved anchors + 0 failure twins';

  act2SourceRefBtn.setAttribute('aria-pressed', String(state.source === 'ref'));
  act2SourceWsBtn.setAttribute('aria-pressed', String(state.source === 'ws'));
  if (state.source === 'ws') {
    const probe = tryWs('composeCascade', getBoardById(state.act2BoardId));
    act2WsStatusEl.textContent = state.wsError ? 'Load Error' : probe?.ok ? 'Workspace Active' : 'Workspace (TODOs pending)';
    act2WsBannerEl.textContent = state.wsError
      ? `Could not import workspace/starter.mjs (${state.wsError}) — showing reference engine.`
      : probe && !probe.ok
        ? `Pending milestone (${probe.error}) — falling back to reference engine for unimplemented gates.`
        : 'All workspace gates active in browser.';
  } else {
    act2WsStatusEl.textContent = 'Reference Engine';
    act2WsBannerEl.textContent = '';
  }

  const board = getBoardById(state.act2BoardId);
  renderAct2SpatialAndTrace(board);
  renderAct2Ablation();
  renderAct2Speculative();
}

// ---------------------------------------------------------------------------
// Act III: Conformal Sets, Multi-Valid Ranking, and DR Evaluation
// ---------------------------------------------------------------------------

const m12Report = evaluateWorkshop4();
const m12Calibration = fitGroupEqualConformal(buildGroupCalibration());
const m12PredictForm = document.getElementById('m12-predict-form');
const m12PredictFeedback = document.getElementById('m12-predict-feedback');

m12PredictForm.addEventListener('submit', event => {
  event.preventDefault();
  const choice = new FormData(m12PredictForm).get('guess');
  m12PredictFeedback.hidden = false;
  if (!choice) {
    m12PredictFeedback.className = 'feedback bad';
    m12PredictFeedback.textContent = 'Choose one diagnosis before revealing the control-arm result.';
    return;
  }
  const correct = choice === 'interface';
  m12PredictFeedback.className = `feedback ${correct ? 'ok' : 'bad'}`;
  m12PredictFeedback.innerHTML = correct
    ? '<strong>Matched:</strong> the pre-filled incumbent stayed in place <code>82%</code> of the time. The <code>10%</code> no-suggestion control and DR estimate recover <code>0.78</code> vs <code>0.60</code>.'
    : '<strong>Check the measurement:</strong> default acceptance mixes policy quality with interface anchoring. Logged propensities plus the no-suggestion control let DR estimate the two policies.';
});

for (const button of document.querySelectorAll('.m12-case')) {
  button.addEventListener('click', () => {
    state.m12Case = button.dataset.case;
    renderM12Conformal();
  });
}

for (const button of document.querySelectorAll('.m12-rank')) {
  button.addEventListener('click', () => {
    state.m12RankMode = button.dataset.mode;
    renderM12Ranking();
  });
}

function renderChoiceList(element, names, emptyText) {
  element.innerHTML = names.length
    ? names.map(name => `<span class="choice-pill"><code>${name}</code></span>`).join('')
    : `<span class="choice-empty">${emptyText}</span>`;
}

function renderM12Conformal() {
  for (const button of document.querySelectorAll('.m12-case')) {
    button.setAttribute('aria-pressed', String(button.dataset.case === state.m12Case));
  }
  const testCase = M12_CASES[state.m12Case];
  const top2 = fixedTop2(testCase.scores);
  const wsCalibration = tryM12Ws('calibratePredictionSets', buildGroupCalibration(), {});
  const calibration = wsCalibration?.ok ? wsCalibration.value : m12Calibration;
  const wsSet = tryM12Ws('buildDecisionSet', testCase.scores, calibration, { minTopConfidence: 0.30 });
  const set = wsSet?.ok
    ? wsSet.value
    : predictConformalSet(testCase.scores, m12Calibration, { minTopConfidence: 0.30 });
  renderChoiceList(document.getElementById('m12-top2'), top2, 'No fixed choices');
  renderChoiceList(document.getElementById('m12-set'), set.candidateSet, 'No candidate: abstain');
  document.getElementById('m12-conformal-kpis').innerHTML = `
    <div class="kv"><div class="k">Case</div><div class="v">${testCase.title}</div></div>
    <div class="kv"><div class="k">Top confidence</div><div class="v">${Math.round(set.topConfidence * 100)}%</div></div>
    <div class="kv ok"><div class="k">Set size</div><div class="v">${set.setSize}</div></div>
    <div class="kv ok"><div class="k">Decision mode</div><div class="v">${set.mode}</div></div>`;
  const notes = {
    certain: 'Fixed Top-2 asks for a needless click. The calibrated singleton can auto-apply.',
    tie: 'Fixed Top-2 drops rerun_shard even though all three actions pass objective checks.',
    ood: 'A 28% top score is below the 30% floor. The empty set routes to abstention.',
  };
  document.getElementById('m12-conformal-note').textContent = notes[state.m12Case];
}

function renderM12Ranking() {
  for (const button of document.querySelectorAll('.m12-rank')) {
    button.setAttribute('aria-pressed', String(button.dataset.mode === state.m12RankMode));
  }
  const zeroTieLoss = state.m12RankMode === 'tie';
  const wsResult = tryM12Ws('scoreMultiValidEpisode', M12_RANKING_LOGITS, M12_RANKING_EPISODE, { zeroTieLoss });
  const result = wsResult?.ok
    ? wsResult.value
    : (zeroTieLoss ? m12Report.tieAware : m12Report.forcedChoice);
  document.getElementById('m12-ranking-kpis').innerHTML = `
    <div class="kv"><div class="k">Verified clean</div><div class="v">3 actions</div></div>
    <div class="kv bad"><div class="k">Verified illegal</div><div class="v">merge_anyway</div></div>
    <div class="kv ok"><div class="k">Preference loss</div><div class="v">${result.preferenceLoss.toFixed(3)}</div></div>
    <div class="kv"><div class="k">Legality loss</div><div class="v">${result.legalLoss.toFixed(3)}</div></div>`;
  document.getElementById('m12-ranking-note').textContent = state.m12RankMode === 'tie'
    ? 'All three clean actions are objective ties, so preference loss is exactly zero. The legality margin still pushes the illegal action down.'
    : 'Forcing retry_flaky above two equally valid actions adds loss without adding verifier evidence.';
}

function renderM12Dr() {
  const wsEvaluation = tryM12Ws('evaluateShadowPolicy', buildShadowLogs());
  const a = wsEvaluation?.ok ? wsEvaluation.value.anchoring : m12Report.anchoring;
  const dr = wsEvaluation?.ok
    ? { specialist: wsEvaluation.value.specialistDR, incumbent: wsEvaluation.value.incumbentDR, lift: wsEvaluation.value.lift }
    : m12Report.dr;
  document.getElementById('m12-dr-kpis').innerHTML = `
    <div class="kv"><div class="k">No-suggestion control</div><div class="v">${Math.round(a.controlShare * 100)}%</div></div>
    <div class="kv bad"><div class="k">Default keep / override</div><div class="v">${a.keepPct}% / ${a.overridePct}%</div></div>
    <div class="kv ok"><div class="k">Specialist / incumbent DR</div><div class="v">${dr.specialist.toFixed(2)} / ${dr.incumbent.toFixed(2)}</div></div>
    <div class="kv ok"><div class="k">Estimated lift</div><div class="v">+${dr.lift.toFixed(2)}</div></div>`;
}

function renderM12All() {
  const usingWorkspace = state.source === 'ws';
  state.m12WorkspaceErrors = [];
  m12SourceRefBtn.setAttribute('aria-pressed', String(!usingWorkspace));
  m12SourceWsBtn.setAttribute('aria-pressed', String(usingWorkspace));
  m12SourceRefBtn.classList.toggle('ok', !usingWorkspace);
  m12SourceWsBtn.classList.toggle('ok', usingWorkspace);
  renderM12Conformal();
  renderM12Ranking();
  renderM12Dr();
  m12WsBannerEl.textContent = usingWorkspace
    ? (state.wsError
      ? `Workspace unavailable: ${state.wsError}`
      : state.m12WorkspaceErrors.length
        ? `Workspace incomplete; reference fallback used. ${state.m12WorkspaceErrors.join(' | ')}`
        : 'All M12 workspace functions are active.')
    : 'Reference functions are active.';
}

renderAct1All();
renderAct2All();
renderM12All();
