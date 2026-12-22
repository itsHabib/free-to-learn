import * as model from '../model-act5.mjs';

const byId = id => document.getElementById(id);
const source = byId('source');

function showInputs(id, rows) {
  byId(id).replaceChildren(...rows.map(values => {
    const row = document.createElement('tr');
    for (const [i, value] of values.entries()) {
      const cell = document.createElement(i ? 'td' : 'th');
      if (!i) cell.scope = 'row';
      cell.textContent = value;
      row.append(cell);
    }
    return row;
  }));
}

function showXraySlice() {
  const load = byId('xray-form').elements.load.value;
  const qVal = load === 'overload' ? 80 : 50;
  const slot = load === 'overload' ? 2 : 1;
  byId('xray-caption').textContent = `Idempotent cells at queueLoad = ${qVal} (priority: asc, queueLoad: desc)`;
  showInputs('xray-cells', [
    [`[0, ${slot}, 1]`, '1 (low)', String(qVal)],
    [`[1, ${slot}, 1]`, '2 (normal)', String(qVal)],
    [`[2, ${slot}, 1]`, '4 (urgent)', String(qVal)],
  ]);
}

showXraySlice();
byId('xray-form').elements.load.addEventListener('change', showXraySlice);
showInputs('rungs-table', model.M21_RUNGS.map(r => [
  r.name, String(r.complexity), `${Math.round(r.accuracy * 100)}%`, String(r.violations),
]));

function xray(engine, { mode, load }) {
  const report = engine.xrayAndRepairPolicy(model.legacyWebhookPolicy);
  const qVal = load === 'overload' ? 80 : 50;
  const slice = report.table.filter(r => r.state.idempotent && r.state.queueLoad === qVal);
  const pick = row => (mode === 'legacy' ? row.originalAction : row.action);
  const p2 = pick(slice.find(r => r.state.priority === 2));
  const p4 = pick(slice.find(r => r.state.priority === 4));
  const answer = p2 === 'QUEUE_BACKOFF' && p4 === 'DROP' ? 'cliff_drop'
    : p2 === 'QUEUE_BACKOFF' && p4 === 'QUEUE_BACKOFF' ? 'steady_backoff' : 'fast_retry';
  const reasons = {
    cliff_drop: 'At queueLoad 80, the legacy overload patch demotes priority 4 to DROP while priority 2 stays at QUEUE_BACKOFF.',
    steady_backoff: 'Monotone repair lifts cell (4, 80, true) from DROP to QUEUE_BACKOFF so urgent requests never rank below normal ones.',
    fast_retry: 'At queueLoad 50, both priority 2 and priority 4 take fast retry paths without hitting the overload branch.',
  };
  return {
    answer,
    why: reasons[answer],
    trace: [
      `Slice at load ${qVal} · ${slice.map(r => `p=${r.state.priority} → ${pick(r)}`).join(', ')}.`,
      `Grid audit · ${report.totalCells} finite cells, dead branches: ${report.deadBranches.join(', ') || 'none'}, cliffs: ${report.cliffs.length} → ${report.repairedCliffs.length} (${report.repairedCells} cell repaired).`,
    ],
  };
}

function ceiling(engine, { stage, schema }) {
  const stages = structuredClone(model.M19_STAGES);
  if (schema === 'rescue') {
    stages[1].fields = ['tier', 'queueBand', 'httpCode'];
  }
  const singletonLimit = schema === 'unquarantined' ? 1.0 : 0.85;
  const report = engine.diagnosePipelineCeiling(structuredClone(model.M19_EPISODES), stages, { singletonLimit, maxDrop: 0.05 });
  const chosen = report.stages.find(s => s.stage === stage);
  const why = chosen.maxCorrect === 24
    ? 'Leaving deliveryId unquarantined puts every row in its own singleton bucket (24/24 memorization with zero generalization).'
    : chosen.maxCorrect === 15
      ? 'Coarsening httpCode into statusFamily merges eight 429 backoff rows with eight 400 drop rows, capping accuracy at 15/24 (62.5%).'
      : 'With deliveryId quarantined and exact httpCode present, 503, 429 and 400 stay separate and reach 23/24 (95.8%).';
  return {
    answer: String(chosen.maxCorrect),
    why,
    trace: [
      `Quarantined IDs · ${report.quarantined.join(', ') || 'none'}. Codes · ${report.codes.join(', ') || 'none'}.`,
      `Stage ceilings · ${report.stages.map(s => `${s.stage} ${s.maxCorrect}/${s.total} (${s.buckets} buckets)`).join(' → ')}.`,
      report.bottleneckStage
        ? `Bottleneck · ${report.bottleneckStage} drops ${(report.largestDrop * 100).toFixed(1)} points; rescue field ${report.rescueField} restores ${report.rescuedCorrect}/24.`
        : 'No stage drops more than the 5% handoff threshold.',
    ],
  };
}

function bundle(engine, { candidate, telemetry }) {
  const base = model.xrayAndRepairPolicy();
  if (candidate !== 'repaired') {
    const mutant = model.M20_MUTANTS.find(m => m.id === candidate);
    const broken = { ...base, table: mutant.mutate(base.table) };
    let rejected = false;
    let reason = '';
    try {
      engine.compileProofBundle(broken);
    } catch (err) {
      rejected = true;
      reason = err.message;
    }
    return {
      answer: rejected ? 'rejected_mutant' : 'compiled_clean',
      why: rejected
        ? `verifyPolicyContract blocked compilation of ${candidate} before any target code could be emitted.`
        : 'The broken table slipped past compilation without throwing.',
      trace: [
        `Mutant check · ${candidate} (${reason || 'unexpectedly accepted'}).`,
      ],
    };
  }

  const out = engine.compileProofBundle(structuredClone(base));
  const env = out.certificate.envelope;
  const sample = telemetry === 'ood'
    ? { priority: 4, queueLoad: 135, idempotent: true }
    : { priority: 4, queueLoad: 80, idempotent: true };
  const ood = sample.priority < env.priority[0] || sample.priority > env.priority[1] ||
    sample.queueLoad < env.queueLoad[0] || sample.queueLoad > env.queueLoad[1];
  return {
    answer: ood ? 'compiled_ood' : 'compiled_clean',
    why: ood
      ? 'queueLoad 135 exceeds the [0, 100] envelope, so every target raises its OOD alert while still returning QUEUE_BACKOFF.'
      : 'All 18 cells pass, 3/3 planted mutants are killed, and (4, 80) sits inside the verified envelope.',
    trace: [
      `Targets · mjs ${out.byteSizes.mjs} B, py ${out.byteSizes.py} B, go ${out.byteSizes.go} B, c ${out.byteSizes.c} B (under15Kb=${out.under15Kb}, c99TrigraphSafe=${out.c99TrigraphSafe}).`,
      `Certificate · ${out.certificate.mutantsKilled}/${out.certificate.mutantsTested} mutants killed, contract SHA-256 ${out.certificate.contractHash.slice(0, 16)}….`,
    ],
  };
}

function evaporate(engine, { minAcc, liveBad }) {
  const out = engine.runEvaporateLifecycle({
    rungs: structuredClone(model.M21_RUNGS),
    minAccuracy: Number(minAcc),
    alpha: 0.01,
    baselineWindow: { n: 40, bad: 1 },
    liveWindow: { n: 20, bad: Number(liveBad) },
  });
  const reasons = {
    LOCAL_EVAPORATED: `Occam selection promotes ${out.promotedRung} (0 violations, 96% accuracy). With 1/20 live mismatches vs 1/40 baseline, Fisher p = ${out.pValue.toFixed(5)} stays well above 0.01.`,
    DRIFT_REVERT_TO_TEACHER: `Occam selection promotes ${out.promotedRung}, then 7/20 live mismatches vs 1/40 baseline pushes Fisher p = ${out.pValue.toFixed(5)} below 0.01 and reverts to the 180 ms teacher.`,
    TEACHER_ONLY: 'unguarded_mlp has 2 hard violations and no zero-violation rung reaches 99% accuracy, so live traffic stays on the teacher.',
  };
  return {
    answer: out.activeMode,
    why: reasons[out.activeMode],
    trace: [
      `Promoted rung · ${out.promotedRung ?? 'none'} (local share ${Math.round(out.localShareBeforeDrift * 100)}%, latency ${out.latencyMs} ms).`,
      `Canary Fisher upper-tail · p = ${out.pValue.toFixed(5)} vs alpha 0.01 (drifted=${out.drifted}).`,
    ],
  };
}

source.addEventListener('change', () => {
  byId('source-status').textContent = source.value === 'workspace'
    ? 'Your workspace functions run alongside the reference. Reload after editing workspace/starter.mjs.'
    : 'Reference functions are active. This browser keeps your predictions and revisions.';
});

function predictionHistory(section) {
  const key = `specialist-cascade-m18:${section.id}:predictions:v1`;
  const past = document.createElement('details');
  const summary = document.createElement('summary');
  const list = document.createElement('ol');
  const download = document.createElement('a');
  download.download = `${section.id}-predictions.json`;
  download.textContent = 'Download these predictions';
  past.append(summary, list, download);
  section.append(past);

  function read() {
    const entries = JSON.parse(localStorage.getItem(key) ?? '[]');
    if (!Array.isArray(entries)) throw new Error('Cannot read prediction history.');
    return entries;
  }

  function render(entries) {
    past.hidden = !entries.length;
    summary.textContent = `My predictions on this browser (${entries.length})`;
    list.replaceChildren(...entries.map(entry => {
      const item = document.createElement('li');
      item.textContent = [entry.source, entry.settings, entry.question, entry.answer, entry.result].join('\n');
      return item;
    }));
    if (download.href) URL.revokeObjectURL(download.href);
    const data = new Blob([JSON.stringify(entries, null, 2)], { type: 'application/json' });
    download.href = URL.createObjectURL(data);
  }

  try {
    render(read());
  } catch {
    past.hidden = true;
  }

  return entry => {
    const entries = read();
    entries.push({ ...entry, sawPriorFeedback: entries.some(item => !item.error) });
    localStorage.setItem(key, JSON.stringify(entries));
    render(entries);
  };
}

function compare(replay, settings, engine, prediction, milestone) {
  const expected = replay(model, settings);
  const verdict = [...prediction.options].find(option => option.value === expected.answer).textContent;
  const match = expected.answer === settings.prediction;
  const first = match ? `The replay agrees · ${verdict}` : `You chose “${prediction.selectedOptions[0].textContent}”. The replay gives “${verdict}”.`;
  const lines = [first, expected.why, ...expected.trace];
  if (engine === model) return lines;

  const workspace = replay(engine, settings);
  const diff = workspace.trace.findIndex((line, i) => line !== expected.trace[i]);
  if (workspace.answer === expected.answer && diff === -1) {
    return ['Your workspace matches the displayed reference results.', ...lines];
  }
  const observed = workspace.answer !== expected.answer
    ? [...prediction.options].find(option => option.value === workspace.answer)?.textContent ?? String(workspace.answer)
    : workspace.trace[diff];
  return [`Your workspace returned “${observed}”`, `Run node check.mjs ${milestone} to inspect your functions. The reference gives this result.`, ...lines];
}

function experiment(id, replay, milestone) {
  const section = byId(id);
  const form = section.querySelector('form');
  const prediction = form.elements.prediction;
  const feedback = form.querySelector('.feedback');
  const save = predictionHistory(section);
  let revision = 0;

  function clear() {
    revision++;
    feedback.replaceChildren();
    feedback.removeAttribute('data-error');
  }
  form.addEventListener('input', event => {
    clear();
    if (event.target !== prediction) prediction.value = '';
  });
  source.addEventListener('change', clear);

  form.addEventListener('submit', async event => {
    event.preventDefault();
    const current = ++revision;
    const settings = Object.fromEntries(new FormData(form));
    const attempt = {
      at: new Date().toISOString(),
      source: source.selectedOptions[0].textContent,
      context: [...section.querySelectorAll('.case, .hint, table, .chain')].map(el => el.innerText).join(' '),
      settings: [...form.querySelectorAll('.controls select')].map(select =>
        `${select.labels[0].firstChild.textContent.trim()} · ${select.selectedOptions[0].textContent}`).join(' / '),
      question: form.querySelector('.predict-row span').textContent,
      answer: prediction.selectedOptions[0].textContent,
    };
    let lines;
    try {
      const engine = source.value === 'workspace' ? await import('../workspace/starter.mjs') : model;
      if (current !== revision) return;
      lines = compare(replay, settings, engine, prediction, milestone);
    } catch (error) {
      if (current !== revision) return;
      lines = [`Could not run ${attempt.source}. ${error.message}`];
      attempt.error = true;
    }
    try {
      save({ ...attempt, result: lines.join('\n') });
    } catch {
      lines = [...lines, 'Your browser could not save this prediction to local storage.'];
    }
    const title = document.createElement('strong');
    title.textContent = lines[0];
    feedback.toggleAttribute('data-error', Boolean(attempt.error));
    feedback.replaceChildren(title, lines.slice(1).join('\n\n'));
  });
}

experiment('xray', xray, 'm18');
experiment('ceiling', ceiling, 'm19');
experiment('bundle', bundle, 'm20');
experiment('evaporate', evaporate, 'm21');

if (window.parent !== window) {
  document.body.classList.add('embedded');
  const all = document.querySelector('.toolbar a');
  all.href = 'm18.html';
  all.target = '_parent';
  all.textContent = 'All replays ↗';
  all.setAttribute('aria-label', 'Open all replays');
  function selectExperiment() {
    const selected = byId(location.hash.slice(1));
    for (const section of document.querySelectorAll('section')) {
      section.hidden = selected?.tagName === 'SECTION' && section !== selected;
    }
  }
  selectExperiment();
  window.addEventListener('hashchange', selectExperiment);
}
