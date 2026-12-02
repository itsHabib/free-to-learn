import * as model from '../model-m13.mjs';

const byId = id => document.getElementById(id);
const { M13_CLUSTERS, M13_STREAM, M13_EPISODES, M13_ROWS } = model;
const fit = model.fitPenalty(M13_CLUSTERS);
const clusterSelect = byId('cluster');
for (const cluster of M13_CLUSTERS) clusterSelect.add(new Option(cluster.id, cluster.id));
clusterSelect.selectedIndex = M13_CLUSTERS.length - 1;

for (const [index, row] of M13_STREAM.entries()) {
  const label = `Step ${row.step} · ${row.seconds} s`;
  byId('guard-end').add(new Option(label, String(index + 1)));
}

for (let count = 1; count < M13_ROWS.length; count++) {
  byId('left-count').add(new Option(`${count} of ${M13_ROWS.length}`, String(count)));
}
byId('left-count').value = String(M13_ROWS.filter(row => row.side === 'left').length);

const question = byId('predict-form').querySelector('label').textContent;
const storageKey = 'specialist-cascade-m13:cloud-replay:predictions:v2';

function readAttempts() {
  const raw = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
  if (!Array.isArray(raw)) throw new Error('Prediction history could not be read.');
  return raw;
}

function showAttempts(attempts) {
  const items = attempts.map(attempt => {
    const item = document.createElement('li');
    item.textContent = `${attempt.question} Your choice: ${attempt.answer}. All queues: ${attempt.result}. Owned queues: ${attempt.ownedChoice}.`;
    return item;
  });
  byId('history').replaceChildren(...items);
  byId('past').hidden = !items.length;
}

try {
  showAttempts(readAttempts());
} catch {
  // On submit the learner receives an explicit message if the record cannot be saved.
}

async function activeFunctions() {
  if (byId('source').value === 'workspace') return import('../workspace/starter.mjs');
  return model;
}

function experiment(id, run) {
  const form = byId(id);
  const feedback = form.querySelector('[role="status"]') ?? byId('predict-result');
  let revision = 0;
  const reset = () => {
    revision++;
    feedback.hidden = true;
  };
  form.addEventListener('input', reset);
  byId('source').addEventListener('change', reset);
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const current = ++revision;
    let result;
    try {
      result = await run();
    } catch (error) {
      result = `Could not run this check. ${error.message}`;
    }
    if (current !== revision) return;
    feedback.textContent = result;
    feedback.hidden = false;
  });
}

byId('source').addEventListener('change', () => {
  byId('source-status').textContent = byId('source').value === 'workspace'
    ? 'Run a stage decision, sensor replay, leaf fit or split to test your saved workspace. Other experiments still use the reference.'
    : 'Reference functions are active.';
});

experiment('predict-form', () => {
  const unscoped = M13_CLUSTERS.map(cluster => model.rankStage(cluster, { scoped: false, lambda: fit.lambda }));
  const misses = unscoped.filter((result, i) => result.chain !== M13_CLUSTERS[i].expected).length;
  const result = unscoped.at(-1);
  const input = byId('prediction');
  const owned = model.rankStage(M13_CLUSTERS.at(-1));
  const correct = input.value === owned.chain;
  const reply = `${correct ? 'Your choice clears the router’s queue in time.' : 'The extra pass makes the router wait for storage’s queue.'} With lambda = ${fit.lambda}, the old score selects ${result.chain} on E. It misses the owned-queue target on ${misses} of ${M13_CLUSTERS.length} clusters. Checking ownership gives ${owned.chain} at ${owned.latency} ms. Inspect E under each rule below.`;
  try {
    const attempts = readAttempts();
    attempts.push({
      question, answer: input.selectedOptions[0].textContent, result: result.chain, ownedChoice: owned.chain,
      sawPriorFeedback: attempts.length > 0, at: new Date().toISOString(),
    });
    localStorage.setItem(storageKey, JSON.stringify(attempts));
    showAttempts(attempts);
  } catch {
    return 'Your browser could not save this prediction. Check local storage, then submit your choice again.';
  }
  return reply;
});

experiment('rank-form', async () => {
  const engine = await activeFunctions();
  const cluster = M13_CLUSTERS.find(row => row.id === clusterSelect.value);
  const scoped = byId('scope-mode').value === 'owned';
  const result = engine.rankStage(cluster, { scoped, lambda: fit.lambda });
  const batch = cluster.chains.find(chain => chain.name === 'batch');
  const queues = batch.nodes.map(node => `${node.owner}: ${node.residual}`).join(' · ');
  return `Jobs left after batch by owner — ${queues}.
Selected ${result.chain ?? 'no feasible chain'} · ${result.latency} ms. The verified choice for this stage is ${cluster.expected}.${result.code ? '\n' + result.code : ''}`;
});

experiment('size-form', () => {
  const overhead = byId('overhead').valueAsNumber;
  const result = model.sizeUnits({ overhead });
  const fraction = (100 * overhead / 2).toFixed(1);
  if (result.code) return `${result.units} workers. Messaging uses ${fraction}% of the 2 ms gain. ${result.code}.`;
  return `${result.units} workers. Messaging uses ${fraction}% of the gain. The time allowance permits ${result.budgetBound} workers and the risk allowance permits ${result.riskBound}.`;
});

experiment('guard-form', async () => {
  const engine = await activeFunctions();
  const prefix = M13_STREAM.slice(0, Number(byId('guard-end').value)).map(row => ({ ...row }));
  prefix[0].catastrophic = byId('guard-first').value === 'fatal';
  const trace = engine.guardStream(prefix);
  const naive = prefix.find(row => row.degraded || row.catastrophic);
  const firstAbort = trace.findIndex(row => row.action === 'ABORT');
  const steps = trace.slice(0, firstAbort < 0 ? trace.length : firstAbort + 1).map((result, i) => {
    const obs = prefix[i];
    return `Step ${obs.step} · ${obs.low}–${obs.high} · ${result.classification} → ${result.action} (${result.hits} hits / ${result.filled} eligible readings).`;
  });
  return `Naive rollback: ${naive ? 'step ' + naive.step : 'none'}. Guarded rollback: ${firstAbort < 0 ? 'none yet' : 'step ' + prefix[firstAbort].step}.\n${steps.join('\n')}`;
});

experiment('ledger-form', async () => {
  const engine = await activeFunctions();
  const report = model.repairLedger(M13_EPISODES, {
    trainAll: byId('replay-rule').value === 'all',
    classifier: row => engine.classifyEpisode(row),
  });
  const counts = Object.entries(report.defects).map(([key, entry]) => `${key} × ${entry.count} (${entry.caseIds.join(', ')})`);
  return `${report.trainingCount} of ${M13_EPISODES.length} rows trained the leaf. Its update is ${report.leafWeight.toFixed(4)}.
Host defect log — ${counts.join(', ') || 'empty'}. Change the row rule and compare the sign of the update.`;
});

experiment('repair-form', () => {
  const mode = byId('timeout').value;
  const before = { workerCount: 2, timeoutMs: 20 };
  const after = { workerCount: 4, timeoutMs: mode === 'new' ? 40 : 20 };
  const result = model.checkRepair(before, after, mode === 'checked' ? ['timeoutMs'] : []);
  if (result.valid) return `Valid retry. The timeout was recalculated to ${after.timeoutMs} ms.`;
  return `${result.code} · ${result.stale.join(', ')}. Copying the value left no evidence it was checked for the new worker count.`;
});

experiment('hist-form', async () => {
  const engine = await activeFunctions();
  const nLeft = Number(byId('left-count').value);
  const rows = M13_ROWS.map((row, i) => ({ ...row, side: i < nLeft ? 'left' : 'right' }));
  const result = model.compareHist(rows, 3, { subtract: (parent, small) => engine.subtractHist(parent, small) });
  const recovered = result.smallerSide === 'left' ? 'right' : 'left';
  const bins = result[recovered].map((bin, i) => {
    const direct = result.direct[i];
    return `Bin ${i}: (${bin.g}, ${bin.h}, ${bin.count}) · scan (${direct.g}, ${direct.h}, ${direct.count})`;
  });
  return `Scanned the ${result.smallerSide} child. Recovered the ${recovered} child in ${bins.length} bins, saving ${result.rowsSaved} row visits. Direct scan ${result.match ? 'matches' : 'differs'}.
Each triple gives the gradient sum, curvature sum and row count.\n${bins.join('\n')}`;
});

experiment('fold-form', async () => {
  if (!globalThis.crypto?.subtle) {
    throw new Error('Open the simulator on localhost or HTTPS to enable SHA-256 in this browser.');
  }
  const group = byId('group').value;
  const salt = byId('salt').value;
  const fold = await model.groupFold(group, 5, salt);
  return `Fold ${fold} (numbered 0–4). Every row with group ID “${group}” uses this fold under salt “${salt}”.`;
});
