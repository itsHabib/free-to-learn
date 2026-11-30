import {
  GRID_SIZE,
  HELD_OUT_BOARDS,
  ROUTE_META,
  compileEdgeModule,
  decideCascade,
  evaluateCascadeRounds,
  evaluateNumbersVsPatch,
  evaluateWalkForwardSplits,
  extractBoardSummary,
  extractPatchDescriptors,
  getBoardById,
  runAttemptTrace,
  runCounterfactualComparison,
  verifyEdgeParity,
} from '../model.mjs';

const state = {
  presetId: 'b-104',
  board: cloneBoard(getBoardById('b-104')),
  guard: true,
  mode: 'grpo',
  marginCutoff: 0.35,
  round: 3,
  paintTool: 'obstacle',
  activeTab: 'sim',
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

const predictForm = document.getElementById('predict-form');
const predictFeedback = document.getElementById('predict-feedback');
predictForm.addEventListener('submit', e => {
  e.preventDefault();
  const choice = new FormData(predictForm).get('guess');
  predictFeedback.hidden = false;
  if (!choice) {
    predictFeedback.className = 'feedback bad';
    predictFeedback.textContent = 'Select one option before locking in your prediction.';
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

const tabSim = document.getElementById('tab-sim');
const tabEdge = document.getElementById('tab-edge');
const panelSim = document.getElementById('panel-sim');
const panelEdge = document.getElementById('panel-edge');

function setTab(tab) {
  state.activeTab = tab;
  tabSim.setAttribute('aria-selected', String(tab === 'sim'));
  tabEdge.setAttribute('aria-selected', String(tab === 'edge'));
  panelSim.classList.toggle('hidden', tab !== 'sim');
  panelEdge.classList.toggle('hidden', tab !== 'edge');
  if (tab === 'edge') renderEdgePanel();
}
tabSim.addEventListener('click', () => setTab('sim'));
tabEdge.addEventListener('click', () => setTab('edge'));

for (const btn of document.querySelectorAll('.chip[data-board]')) {
  btn.addEventListener('click', () => {
    state.presetId = btn.dataset.board;
    state.board = cloneBoard(getBoardById(state.presetId));
    for (const c of document.querySelectorAll('.chip[data-board]')) {
      c.setAttribute('aria-pressed', String(c === btn));
    }
    renderAll();
  });
}

document.getElementById('reset-board').addEventListener('click', () => {
  state.board = cloneBoard(getBoardById(state.presetId));
  renderAll();
});

const guardOnBtn = document.getElementById('guard-on');
const guardOffBtn = document.getElementById('guard-off');
guardOnBtn.addEventListener('click', () => { state.guard = true; renderAll(); });
guardOffBtn.addEventListener('click', () => { state.guard = false; renderAll(); });

const modeBcBtn = document.getElementById('mode-bc');
const modeGrpoBtn = document.getElementById('mode-grpo');
modeBcBtn.addEventListener('click', () => { state.mode = 'bc'; renderAll(); });
modeGrpoBtn.addEventListener('click', () => { state.mode = 'grpo'; renderAll(); });

const marginSlider = document.getElementById('margin-slider');
const marginReadout = document.getElementById('margin-readout');
marginSlider.addEventListener('input', () => {
  state.marginCutoff = Number.parseFloat(marginSlider.value);
  marginReadout.textContent = state.marginCutoff.toFixed(2);
  renderAll();
});

for (const btn of document.querySelectorAll('.round-btn')) {
  btn.addEventListener('click', () => {
    state.round = Number.parseInt(btn.dataset.round, 10);
    renderAll();
  });
}

const sourceRefBtn = document.getElementById('source-ref');
const sourceWsBtn = document.getElementById('source-ws');
const wsStatusEl = document.getElementById('ws-status');

async function loadWorkspaceModule() {
  try {
    state.wsMod = await import(`../workspace/starter.mjs?t=${Date.now()}`);
    state.wsError = null;
  } catch (err) {
    state.wsMod = null;
    state.wsError = err.message;
  }
}

sourceRefBtn.addEventListener('click', () => {
  state.source = 'ref';
  wsStatusEl.textContent = 'Reference Engine';
  renderAll();
});
sourceWsBtn.addEventListener('click', async () => {
  state.source = 'ws';
  await loadWorkspaceModule();
  renderAll();
});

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
        renderAll();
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
    <div class="kv"><div class="k">Naive BC (A1 -> A3)</div><div class="v">${cmp.bc.attempt1}/24 -> ${cmp.bc.attempt3}/24</div></div>
    <div class="kv ok"><div class="k">GRPO + Repair (A1 -> A2)</div><div class="v">${cmp.grpo.attempt1}/24 -> ${cmp.grpo.attempt2}/24</div></div>
  `;
}

function tryWs(fnName, ...args) {
  if (state.source !== 'ws' || !state.wsMod || typeof state.wsMod[fnName] !== 'function') return null;
  try {
    return { ok: true, value: state.wsMod[fnName](...args) };
  } catch (err) {
    return { ok: false, error: err.message };
  }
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

function renderAll() {
  guardOnBtn.setAttribute('aria-pressed', String(state.guard));
  guardOffBtn.setAttribute('aria-pressed', String(!state.guard));
  modeBcBtn.setAttribute('aria-pressed', String(state.mode === 'bc'));
  modeGrpoBtn.setAttribute('aria-pressed', String(state.mode === 'grpo'));
  sourceRefBtn.setAttribute('aria-pressed', String(state.source === 'ref'));
  sourceWsBtn.setAttribute('aria-pressed', String(state.source === 'ws'));
  if (state.source === 'ws') {
    const m1 = tryWs('maskLegalActions', state.board);
    wsStatusEl.textContent = state.wsError ? `Load Error` : m1?.ok ? 'Workspace Active' : 'Workspace (TODOs pending)';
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

renderAll();
