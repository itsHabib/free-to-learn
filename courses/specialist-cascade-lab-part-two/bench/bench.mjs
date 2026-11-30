import {
  BENCHMARK_60,
  GRID_SIZE,
  KNN_ANCHORS,
  LARGE_GRID_SIZE,
  PLAN_SUITE,
  ROUTE_IDS,
  ROUTE_META,
  buildRouteCells,
  committeeGate,
  composeCascade,
  createMemoryIndex,
  evaluateStackConfig,
  extractContactZoom16x16,
  extractContextPool16x16,
  extractPyramidPatches,
  getBoardById,
  getPlanById,
  insertFailureTwin,
  knnMemoryGate,
  runAblationMatrix,
  runBudgetedLookahead,
  scoreMultiScaleSpecialist,
  speculativePlanVerify,
} from '../model.mjs';

const state = {
  boardId: 'c-201',
  planId: 'plan-801',
  useGuard: true,
  useMultiScale: true,
  useCommittee: true,
  useKnnMemory: true,
  useSimulatorTier2: true,
  kitchenSinkRedundant: false,
  memoryIndex: createMemoryIndex(KNN_ANCHORS),
  twinLogged: false,
  source: 'ref',
  wsMod: null,
  wsError: null,
};

// Predict-first quiz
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
  if (choice === 'trap') {
    predictFeedback.className = 'feedback ok';
    predictFeedback.innerHTML = '<strong>Exact match:</strong> Single specialist scores <code>direct_north</code> at <code>0.94</code> and trips <code>ERR_SIGNAL_RINGING</code>. The <code>3</code>-view committee splits <code>2-to-1</code> (<code>variance = 0.224 &gt;= 0.12</code>) and escalates in <code>0.20 ms</code>.';
  } else {
    predictFeedback.className = 'feedback bad';
    predictFeedback.innerHTML = '<strong>Overconfidence trap:</strong> Under <code>glareShift = 0.72</code>, row-col features score <code>direct_north</code> at <code>0.94</code> (<code>ERR_SIGNAL_RINGING</code>). Only <code>corridor_sym_view</code> catches the hazard and triggers a <code>2-to-1</code> split (<code>var = 0.224</code>).';
  }
});

// Workspace module loader
const sourceRefBtn = document.getElementById('source-ref');
const sourceWsBtn = document.getElementById('source-ws');
const wsStatusEl = document.getElementById('ws-status');
const wsBannerEl = document.getElementById('ws-banner');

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

sourceRefBtn.addEventListener('click', () => {
  state.source = 'ref';
  renderAll();
});

sourceWsBtn.addEventListener('click', async () => {
  state.source = 'ws';
  await loadWorkspaceModule();
  renderAll();
});

// Presets and gate toggles
for (const btn of document.querySelectorAll('.chip[data-board]')) {
  btn.addEventListener('click', () => {
    state.boardId = btn.dataset.board;
    renderAll();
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
  renderAll();
}

for (const btn of document.querySelectorAll('.arch-btn')) {
  btn.addEventListener('click', () => applyArchPreset(btn.dataset.arch));
}

const toggleWire = [
  ['gate-committee', 'useCommittee'],
  ['gate-knn', 'useKnnMemory'],
  ['gate-multiscale', 'useMultiScale'],
  ['gate-guard', 'useGuard'],
  ['gate-sim', 'useSimulatorTier2'],
  ['gate-sink', 'kitchenSinkRedundant'],
];

for (const [id, key] of toggleWire) {
  document.getElementById(id).addEventListener('click', () => {
    state[key] = !state[key];
    renderAll();
  });
}

document.getElementById('log-twin-btn').addEventListener('click', () => {
  if (!state.twinLogged) {
    const f118 = getBoardById('f-118');
    const wsIns = tryWs('insertFailureTwin', state.memoryIndex, f118, 'guard_underpass', 'ERR_VIA_STUB_RESONANCE');
    if (!wsIns?.ok) {
      insertFailureTwin(state.memoryIndex, f118, 'guard_underpass', 'ERR_VIA_STUB_RESONANCE');
    }
    state.twinLogged = true;
  }
  renderAll();
});

document.getElementById('reset-memory-btn').addEventListener('click', () => {
  state.memoryIndex = createMemoryIndex(KNN_ANCHORS);
  state.twinLogged = false;
  renderAll();
});

for (const btn of document.querySelectorAll('.plan-btn')) {
  btn.addEventListener('click', () => {
    state.planId = btn.dataset.plan;
    renderSpeculative();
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

function renderSpatialAndTrace(board) {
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

  const metaEl = document.getElementById('board-meta');
  metaEl.textContent = `${board.id} · ${board.netClass} · ${cas.verification.code}`;
  metaEl.className = `badge ${cas.verification.ok ? 'ok' : 'bad'}`;

  const leftGrid = document.getElementById('left-grid');
  const rightGrid = document.getElementById('right-grid');
  const leftTitle = document.getElementById('left-grid-title');
  const rightTitle = document.getElementById('right-grid-title');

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
    const innerCols = ROUTE_META[cas.routeId]?.innerLayerCols;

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

  // Step trace
  const wsComm = state.useCommittee ? tryWs('committeeGate', board) : null;
  const comm = state.useCommittee ? (wsComm?.ok ? wsComm.value : committeeGate(board)) : null;

  const wsKnn = state.useKnnMemory ? tryWs('knnMemoryGate', board, state.memoryIndex) : null;
  const knn = state.useKnnMemory ? (wsKnn?.ok ? wsKnn.value : knnMemoryGate(board, state.memoryIndex)) : null;

  const wsSim = state.useSimulatorTier2 ? tryWs('runBudgetedLookahead', board, ROUTE_IDS, { depthK: 4, beamWidth: 3, budgetMs: 5.0 }) : null;
  const sim = state.useSimulatorTier2 ? (wsSim?.ok ? wsSim.value : runBudgetedLookahead(board, ROUTE_IDS, { depthK: 4, beamWidth: 3, budgetMs: 5.0 })) : null;

  document.getElementById('trace-kpis').innerHTML = `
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
        ? `<strong>Q2 Multi-Scale Pyramid:</strong> <code>bar_hits=${ms.distantBarHits}</code>, <code>pin_short=${ms.eastPinShort}</code> -> <code>${cas.routeId}</code> (${cas.verification.code})`
        : `<strong>Q2 Fine-Only Fallback:</strong> Blindsided outside 16x16 crop -> <code>${cas.routeId}</code> (${cas.verification.code})`,
    });
  } else {
    if (knn) {
      const cls = knn.status === 'FAILURE_TWIN_PATCHED' ? 'ok' : knn.escalate ? 'warn' : 'ok';
      steps.push({
        cls,
        text: `<strong>Q1 k-NN + Twin Memory:</strong> <code>dMin=${knn.dMin}</code> -> <code>${knn.status}</code>${knn.routeId ? ` (<code>${knn.routeId}</code>)` : ''}`,
      });
    } else {
      steps.push({ cls: 'warn', text: '<strong>Q1 k-NN Memory:</strong> Disabled (blind to 3-to-0 novelty and failure twins).' });
    }

    if (comm) {
      const voteStr = comm.members.map(m => `${m.id.replace('_view', '')}=${m.routeId}`).join(', ');
      steps.push({
        cls: comm.escalate ? 'warn' : 'ok',
        text: `<strong>Q1 Committee Votes:</strong> ${comm.splitLabel} (<code>var=${comm.variance}</code>) [${voteStr}] -> <code>${comm.status}</code>`,
      });
    } else {
      steps.push({ cls: 'warn', text: '<strong>Q1 Committee Gate:</strong> Disabled (single specialist confidence used).' });
    }

    if (sim && (cas.tierUsed >= 2 || board.category === 'border')) {
      steps.push({
        cls: sim.resolved ? 'ok' : 'warn',
        text: `<strong>Q3 Tier-2 Simulator (K=4, beam=3):</strong> ${sim.resolved ? `Resolved locally -> <code>${sim.routeId}</code> (${sim.latencyMs} ms, $0)` : 'Deadlock localized -> escalated to Tier-3 Teacher'}`,
      });
    }
  }

  const traceEl = document.getElementById('cascade-trace');
  traceEl.innerHTML = steps.map(s => `<div class="trace-step ${s.cls}">${s.text}</div>`).join('');
}

function renderAblation() {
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

  const warnEl = document.getElementById('redundancy-warning');
  if (state.kitchenSinkRedundant) {
    const pareto = matrix.find(r => r.name === 'composed_pareto');
    const diff = +(customRow.meanLatencyMs - pareto.meanLatencyMs).toFixed(2);
    warnEl.hidden = false;
    warnEl.textContent = `Redundancy Warning: Kitchen-Sink Over-Stack adds +${diff} ms mean latency (${customRow.meanLatencyMs} ms vs ${pareto.meanLatencyMs} ms) for +0 additional safe boards (${customRow.safeCount}/60 vs ${pareto.safeCount}/60).`;
  } else {
    warnEl.hidden = true;
  }

  const allRows = [customRow, ...matrix];
  const container = document.getElementById('ablation-rows');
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

function renderSpeculative() {
  for (const btn of document.querySelectorAll('.plan-btn')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.plan === state.planId));
  }
  const job = getPlanById(state.planId);
  const wsSpec = tryWs('speculativePlanVerify', job);
  const res = wsSpec?.ok ? wsSpec.value : speculativePlanVerify(job);
  const allCount = PLAN_SUITE.filter(j => speculativePlanVerify(j).verifiedCount === j.numSteps).length;

  document.getElementById('spec-kpis').innerHTML = `
    <div class="kv"><div class="k">Sequential Teacher</div><div class="v">${res.sequentialMs} ms</div></div>
    <div class="kv ok"><div class="k">Speculative Total</div><div class="v">${res.latencyMs} ms (${res.speedup}x)</div></div>
    <div class="kv"><div class="k">Accepted Prefix</div><div class="v">${res.acceptedPrefixLen}/${res.totalSteps} nets</div></div>
    <div class="kv ok"><div class="k">Suite Verified</div><div class="v">${allCount}/${PLAN_SUITE.length} jobs (100%)</div></div>
  `;

  const tl = document.getElementById('spec-timeline');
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

function renderAll() {
  for (const btn of document.querySelectorAll('.chip[data-board]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.board === state.boardId));
  }
  const isSingle = !state.useGuard && !state.useMultiScale && !state.useCommittee && !state.useKnnMemory && !state.useSimulatorTier2 && !state.kitchenSinkRedundant;
  const isPareto = state.useGuard && state.useMultiScale && state.useCommittee && state.useKnnMemory && state.useSimulatorTier2 && !state.kitchenSinkRedundant;
  const isSink = state.useGuard && state.useMultiScale && state.useCommittee && state.useKnnMemory && state.useSimulatorTier2 && state.kitchenSinkRedundant;

  for (const btn of document.querySelectorAll('.arch-btn')) {
    const a = btn.dataset.arch;
    btn.setAttribute('aria-pressed', String((a === 'single' && isSingle) || (a === 'pareto' && isPareto) || (a === 'sink' && isSink)));
  }

  for (const [id, key] of toggleWire) {
    document.getElementById(id).setAttribute('aria-pressed', String(state[key]));
  }

  document.getElementById('twin-status').textContent = state.twinLogged
    ? `Memory index: 36 solved anchors + 1 failure twin (twin:f-118 -> guard_underpass, 0 ms retrain)`
    : `Memory index: 36 solved anchors + 0 failure twins`;

  sourceRefBtn.setAttribute('aria-pressed', String(state.source === 'ref'));
  sourceWsBtn.setAttribute('aria-pressed', String(state.source === 'ws'));
  if (state.source === 'ws') {
    const probe = tryWs('composeCascade', getBoardById(state.boardId));
    wsStatusEl.textContent = state.wsError ? 'Load Error' : probe?.ok ? 'Workspace Active' : 'Workspace (TODOs pending)';
    wsBannerEl.textContent = state.wsError
      ? `Could not import workspace/starter.mjs (${state.wsError}) — showing reference engine.`
      : probe && !probe.ok
        ? `Pending milestone (${probe.error}) — falling back to reference engine for unimplemented gates.`
        : 'All workspace gates active in browser.';
  } else {
    wsStatusEl.textContent = 'Reference Engine';
    wsBannerEl.textContent = '';
  }

  const board = getBoardById(state.boardId);
  renderSpatialAndTrace(board);
  renderAblation();
  renderSpeculative();
}

renderAll();
