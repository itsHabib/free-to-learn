import * as model from '../model-act4.mjs';

const byId = id => document.getElementById(id);
const source = byId('source');
const stages = ['Boot', 'Warming', 'Steady'];
const buckets = signals => signals === 'split' ? model.M14_SPLIT : model.M14_BUCKETS;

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

function showSignals() {
  const signals = byId('preflight-form').elements.signals.value;
  byId('signals-caption').textContent = signals === 'split'
    ? 'Request rate, queue length and cache miss rate' : 'Request rate and queue length';
  showInputs('buckets', Object.entries(buckets(signals)).map(([name, counts]) =>
    [name.split(',').join(' · '), ...counts]));
}

showSignals();
byId('preflight-form').elements.signals.addEventListener('change', showSignals);
showInputs('snapshots', model.M16_SNAPSHOTS.map(({queue, rolling15mP99Ms, warmCacheRatio}, i) => [
  stages[i], queue, rolling15mP99Ms == null ? 'Unknown' : `${rolling15mP99Ms} ms`,
  warmCacheRatio == null ? 'Unknown' : `${100 * warmCacheRatio}%`,
]));

function preflight(engine, {signals, target}) {
  const audit = engine.auditAutoscalerPreflight(structuredClone(model.M14_RECORDS), {...model.M14_RULES});
  const warnings = {
    POST_SCALE_METRIC_LEAKAGE: 'The input uses CPU measured after scaling.',
    CORRELATED_BURST_SPLIT: 'One burst appears in both training and testing.',
    OVER_ZEALOUS_COOLDOWN_VETO: `The cooldown blocks ${audit.vetoed} of ${audit.needed} needed scale-ups, above the 2% limit.`,
  };
  const {lower, upper, verdict} = engine.boundAutoscalerFilter(structuredClone(buckets(signals)), 1, Number(target));
  const reasons = {
    impossible: `Allow one missed scale-up and you can count at most a quarter of the busy row. Even that generous estimate falls short of ${target}.`,
    unresolved: `Adding a fraction of the busy row clears ${target}, so the report says unresolved. Whole rows top out at ${lower}. To reach ${target}, try adding cache misses.`,
    attainable_in_sample: `The quiet row and the low-miss busy row contain zero needed scale-ups. Together they cover the target of ${target}.`,
  };
  return {
    answer: verdict,
    why: reasons[verdict],
    trace: [
      `Whole rows can block ${lower} harmless spikes. Allowing fractions gives ${upper}.`,
      `Training audit · ${audit.codes.length} warnings. ${audit.codes.toSorted().map(code => warnings[code] ?? code).join(' ')}`,
    ],
  };
}

function dag(engine, {claim}) {
  const plan = engine.claimScalingDag(structuredClone(model.M15_NODES), model.M15_CLAIMERS.map(rule => ({...rule})),
    {releaseOnInfeasible: claim === 'release'});
  const draft = engine.quarantineScalingPlan(structuredClone(model.M15_STEPS));
  const order = model.auditRuleOrder(model.M15_EPISODES, model.reserveBurstHeadroom, model.scaleDownIdle);
  const cards = draft.cards.map(card => `${card.id} → ${card.alternatives[0]?.name ?? 'review'}`);
  return {
    answer: plan.completedBatches ? plan.owners['auth-api'] : 'blocked',
    why: claim === 'keep'
      ? 'The spot pool still owns auth-api with zero slots. That blocks the on-demand pool from starting it.'
      : 'Releasing the claim lets the on-demand pool take auth-api and then each dependent service.',
    trace: [
      `Complete batches · ${plan.completedBatches}/${plan.totalBatches}. Stranded services · ${plan.stranded.join(', ') || 'none'}.`,
      `Rule replay · An idle service needs six copies for a burst. Reserving first leaves ${order.ab.replicas[0]} after the idle rule runs. Reversing the order leaves ${order.ba.replicas[0]}. Use ${order.recommendedOrder.join(' → ')}.`,
      `Draft replay · Keep ${draft.committed.map(step => step.id).join(', ')}. Review the best alternatives (${cards.join(', ')}). Recheck dependencies after choosing. A review costs one unit and a deletion costs four. Edit burden falls from ${draft.before} to ${draft.after} (${draft.reductionPct}%).`,
    ],
  };
}

function reconcile(engine, {policy, pin}) {
  const run = policy === 'archive' ? model.archivePolicy : model.queuePolicy;
  const boot = engine.replayColdStartDropout(run, structuredClone(model.M16_SNAPSHOTS));
  const services = structuredClone(model.M16_SERVICES);
  const auth = services.find(service => service.id === 'auth-api');
  if (pin === 'normal') auth.liveHash = auth.lastAppliedHash;
  const fleet = engine.reconcileFleetState(services);
  const owner = pin === 'human'
    ? 'The 20 live copies differ from the four last applied. Leave the on-call change intact.'
    : 'All four copies match the last change. This service needs no update.';
  return {
    answer: String(boot.decisions.indexOf(true)),
    why: policy === 'archive'
      ? 'At boot both readings are missing. During warmup 160 ms clears the time threshold but 50% warm is still too low.'
      : 'The queue already holds 80 requests at boot. It clears the fallback threshold of 50 before either reading exists.',
    trace: [
      boot.decisions.map((act, i) => `${stages[i]} · ${act ? 'scale' : 'hold'}`).join(' → '),
      `auth-api · ${fleet.states['auth-api']}. ${owner}`,
      `Updated · ${fleet.writes.join(', ') || 'none'}. Second pass · ${fleet.dirtyReads} of ${services.length} services plus ${fleet.indexReads} index read. ${fleet.converged ? 'No further writes needed.' : 'Changes remain.'}`,
    ],
  };
}

function dominance(engine, {arch, reads}) {
  const catalog = model.M17_CATALOG.filter(sku => arch === 'all' || sku.cpuArch === arch);
  const screen = engine.screenSkuCatalog(structuredClone(catalog), model.loadTestOracle);
  const passing = Object.values(screen.results).filter(Boolean).length;
  const cases = structuredClone(model.M17_READS.slice(0, Number(reads)));
  const wear = engine.evaluateHoldoutWear(cases, structuredClone(model.M17_CONFIG));
  const reports = wear.receipts.map(({reportedDelta, thresholdoutMasked}, i) => {
    const note = thresholdoutMasked ? 'development result echoed within one point' : 'outage result shown';
    return `${cases[i].rules.join(' + ')} +${reportedDelta} (${note})`;
  });
  return {
    answer: wear.bundleCode ? wear.status : 'release',
    why: `${wear.status === 'ACTIVE' ? 'One read remains.' : 'Both reads are spent.'} Separate tests cannot tell you how the two rules interact. Test them together before release.`,
    trace: [
      `Outage checks · spent ${wear.spentAlpha} of ${model.M17_CONFIG.totalAlpha}. Gain in pass rate, in percentage points · ${reports.join(', ')}.`,
      `Server checks · ${screen.oracleCalls} load tests for ${catalog.length} options. ${passing} pass. Each pass covers options in the same family with at least as much CPU, memory and request capacity.`,
    ],
  };
}

source.addEventListener('change', () => {
  byId('source-status').textContent = source.value === 'workspace'
    ? 'Your workspace functions run alongside the reference. The rule order replay always uses the reference. Reload after editing workspace/starter.mjs.'
    : 'Reference functions are active. This browser keeps your predictions and revisions.';
});

function predictionHistory(section) {
  const key = `specialist-cascade-m14:${section.id}:predictions:v1`;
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
    const data = new Blob([JSON.stringify(entries, null, 2)], {type: 'application/json'});
    download.href = URL.createObjectURL(data);
  }

  try {
    render(read());
  } catch {
    past.hidden = true;
  }

  return entry => {
    const entries = read();
    entries.push({...entry, sawPriorFeedback: entries.some(item => !item.error)});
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
      save({...attempt, result: lines.join('\n')});
    } catch {
      lines = [...lines, 'Your browser could not save this prediction to local storage.'];
    }
    const title = document.createElement('strong');
    title.textContent = lines[0];
    feedback.toggleAttribute('data-error', Boolean(attempt.error));
    feedback.replaceChildren(title, lines.slice(1).join('\n\n'));
  });
}

experiment('preflight', preflight, 'm14');
experiment('dag', dag, 'm15');
experiment('reconcile', reconcile, 'm16');
experiment('dominance', dominance, 'm17');

// The reader owns navigation inside its frame. A fragment change can reuse
// this same document, including its source selection and existing predictions.
if (window.parent !== window) {
  document.body.classList.add('embedded');
  const all = document.querySelector('.toolbar a');
  all.href = 'm14.html';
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
