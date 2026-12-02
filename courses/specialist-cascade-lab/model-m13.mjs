// Synthetic cloud replays with measured chain times and per-node queue snapshots.
// The workshop enumerates candidate chains; this replay starts with two measured ones.
const stages = ['ingest', 'cache', 'dispatch', 'merge', 'router'];
export const M13_CLUSTERS = stages.map((stage, i) => {
  const id = 'ABCDE'[i];
  const nodes = residual => [{owner: stage, residual: i === 4 ? 0 : residual}];
  const batch = nodes(4);
  const drained = nodes(0);
  if (i === 4) {
    batch.push({owner: 'storage', residual: 8});
    drained.push({owner: 'storage', residual: 0});
  }
  return {id, stage, capacity: 0, expected: i === 4 ? 'batch' : 'batch+drain', chains: [
    {name: 'batch', steps: 1, latency: 2, nodes: batch},
    {name: 'batch+drain', steps: 2, latency: 6, nodes: drained},
  ]};
});

export function rankStage(cluster, {scoped = true, lambda = 2} = {}) {
  const {stage, capacity, chains} = cluster;
  const evaluated = chains.map(chain => {
    const owned = chain.nodes.filter(node => node.owner === stage);
    const nodes = scoped ? owned : chain.nodes;
    const residual = Math.max(0, ...nodes.map(node => node.residual));
    const score = scoped ? chain.latency : chain.latency + lambda * residual;
    return {...chain, residual, score, ownedCount: owned.length, foreignCount: chain.nodes.length - owned.length};
  });
  if (scoped && evaluated.length && evaluated.every(row => row.ownedCount === 0)) {
    return {chain: null, latency: 0, residual: 0, code: null};
  }
  // The lowest-latency feasible chain is first on the workshop's ordered frontier.
  const feasible = evaluated.filter(row => !scoped || row.residual <= capacity + 1e-9);
  feasible.sort((a, b) => a.score - b.score || a.latency - b.latency || a.residual - b.residual ||
    a.steps - b.steps || a.name.localeCompare(b.name));
  if (!feasible.length) return {chain: null, latency: null, residual: null, code: 'INFEASIBLE_RESIDUAL_CAP'};
  const best = feasible[0];
  const code = !scoped && evaluated.some(row => row.foreignCount) ? 'UNSCOPED_STAGE_OBJECTIVE' : null;
  return {chain: best.name, latency: best.latency, residual: best.residual, code};
}

export function fitPenalty(clusters = M13_CLUSTERS) {
  const fits = [0, 0.5, 1, 2, 4].map(lambda => {
    const failures = clusters.filter(cluster => rankStage(cluster, {scoped: false, lambda}).chain !== cluster.expected).length;
    return {lambda, failures, total: clusters.length};
  });
  return fits.reduce((best, fit) => fit.failures < best.failures ? fit : best);
}

export function sizeUnits({budget = 1000, unitCost = 0.02, costFloor = 1, riskCap = 30,
  worstLoss = 2.5, maxUnits = 200, gain = 2, overhead = 0.2, maxRatio = 0.25} = {}) {
  if (![budget, unitCost, costFloor, riskCap, worstLoss, gain, overhead, maxRatio].every(Number.isFinite) ||
      !Number.isSafeInteger(maxUnits) || maxUnits < 1 || costFloor <= 0 || worstLoss <= 0 ||
      maxRatio <= 0 || maxRatio > 1 || Math.min(budget, unitCost, riskCap, overhead) < 0) {
    throw new Error('Slot counts and time limits must be finite and within range.');
  }
  if (gain <= 0 || overhead / gain > maxRatio) {
    return {units: 0, code: 'FRICTION_DOMINATES_GAIN', budgetBound: null, riskBound: null};
  }
  const budgetBound = Math.floor(budget / Math.max(unitCost, costFloor));
  const riskBound = Math.floor(riskCap / worstLoss);
  return {units: Math.min(maxUnits, budgetBound, riskBound), code: null, budgetBound, riskBound};
}

export const M13_STREAM = [
  [1, 2, 95, 105, true], [3, 12, 70, 130, true], [4, 14, 98, 102, true],
  [5, 16, 98, 102, false], [6, 18, 98, 102, true], [7, 20, 98, 102, true],
].map(([step, seconds, low, high, corroborated]) => ({step, seconds, low, high, degraded: true, corroborated}));

export function guardStream(stream = M13_STREAM) {
  const window = [];
  return stream.map(({step, seconds, low, high, degraded, corroborated, catastrophic}) => {
    if (!Number.isInteger(step) || ![seconds, low, high].every(Number.isFinite) || low > high) {
      throw new Error('Expected an integer step, a timestamp and an ordered interval.');
    }
    const width = (high - low) / Math.max(Math.abs((low + high) / 2), 1e-6);
    let hits = window.filter(Boolean).length;
    const result = (action, classification) => ({action, classification, hits, filled: window.length});
    if (catastrophic) return result('ABORT', 'CATASTROPHIC_INVARIANT_FAILURE');
    if (step < 3 || seconds < 10) return result('HOLD', 'WARMUP_BLACKOUT');
    if (width > 0.15) return result('HOLD', 'UNRELIABLE_OBSERVATION');
    window.push(Boolean(degraded && corroborated));
    if (window.length > 5) window.shift();
    hits = window.filter(Boolean).length;
    return result(hits >= 3 ? 'ABORT' : 'CONTINUE', 'RELIABLE_OBSERVATION');
  });
}

// label = whether dispatching the planned route succeeded in the recorded run.
// A host error can make label=0 even when the planned route was correct.
export const M13_EPISODES = [
  {id: 'retry-1', hostError: 'SERIALIZATION', applied: null, target: 'dispatch', passed: false, label: 0},
  {id: 'retry-2', hostError: 'SERIALIZATION', applied: null, target: 'dispatch', passed: false, label: 0},
  {id: 'ok-1', applied: 'dispatch', target: 'dispatch', passed: true, label: 1},
  {id: 'ok-2', applied: 'dispatch', target: 'dispatch', passed: true, label: 1},
  {id: 'miss-1', applied: 'dispatch', target: 'skip', passed: false, label: 0},
].map(row => ({stage: 'router', planned: 'dispatch', operations: row.applied ? 1 : 0, ...row}));

export function classifyEpisode(row) {
  const outcome = (category, train, signature = null) => ({category, train, signature});
  if (row.satisfiedUpstream || (row.remaining != null && row.remaining <= 0)) {
    return outcome('UPSTREAM_ALREADY_SATISFIED', false);
  }
  let defect = row.hostError;
  if (!defect && row.truncated) defect = 'ADAPTER_TRUNCATED';
  if (!defect && !row.intentionalRepair && row.applied != null && row.planned != null && row.planned !== row.applied) {
    defect = `APPLY_MISMATCH:${row.planned}->${row.applied}`;
  }
  if (defect) return outcome('HOST_APPLY_DEFECT', false, `${row.stage}:${defect}`);
  const hasTarget = row.planned != null && row.target != null;
  const missedTarget = hasTarget && row.planned !== row.target;
  const passed = row.passed ?? !missedTarget;
  const noEffect = row.coverage != null && (!Number.isFinite(row.coverage) || row.coverage < 1e-6);
  if (passed && (noEffect || (row.operations != null && row.operations <= 0) ||
      (row.targets > 0 && row.affected != null && row.affected <= 0))) {
    return outcome('VACUOUS_VERIFIER_DEFECT', false);
  }
  // Raw replay rows may lack an alternative result. Only explicit verifier evidence trains.
  if (missedTarget || (!passed && row.alternativeSucceeded === true)) return outcome('MODEL_RANKING_MISS', true);
  if (!passed) return outcome('UNRESOLVED_VERIFICATION_FAILURE', false);
  return outcome('CLEAN_VERIFIED_MATCH', true);
}

export function repairLedger(rows = M13_EPISODES, {trainAll = false, classifier = classifyEpisode} = {}) {
  const defects = Object.create(null);
  let trainingCount = 0;
  let gradient = 0;
  let curvature = 0;
  for (const row of rows) {
    const {train, signature} = classifier(row);
    if (signature) {
      const entry = defects[signature] ??= {count: 0, caseIds: []};
      entry.count++;
      if (row.id && entry.caseIds.length < 5 && !entry.caseIds.includes(row.id)) entry.caseIds.push(row.id);
    }
    if (!trainAll && !train) continue;
    if (row.label !== 0 && row.label !== 1) throw new Error('Leaf fitting requires a binary label.');
    trainingCount++;
    gradient += 0.5 - row.label;
    curvature += 0.25;
  }
  return {trainingCount, defects, leafWeight: -gradient / (curvature + 1)};
}

export function checkRepair(before, after, recomputed = []) {
  const changed = before.workerCount !== after.workerCount;
  const missing = !Object.hasOwn(after, 'timeoutMs') || (after.timeoutMs == null && before.timeoutMs != null);
  const copied = before.timeoutMs === after.timeoutMs && !recomputed.includes('timeoutMs');
  const stale = changed && (missing || copied) ? ['timeoutMs'] : [];
  return {valid: !stale.length, stale, code: stale.length ? 'STALE_COUPLED_PARAMETER' : null};
}

// A split uses a separate feature. Its two children can share bins of this feature.
export const M13_ROWS = [
  [0, -0.5, 'left'], [1, 0.5, 'left'], [0, -0.5, 'right'],
  [1, -0.5, 'right'], [2, 0.5, 'right'], [2, -0.5, 'right'],
].map(([bin, g, side]) => ({bin, g, h: 0.25, side}));

export function buildHist(rows, bins) {
  if (!Number.isSafeInteger(bins) || bins < 1) throw new Error('Histogram width must be a positive integer.');
  const hist = Array.from({length: bins}, () => ({g: 0, h: 0, count: 0}));
  for (const {bin, g, h} of rows) {
    if (!Number.isInteger(bin) || !hist[bin] || !Number.isFinite(g) || !Number.isFinite(h) || h < 0) {
      throw new Error('Invalid histogram row.');
    }
    hist[bin].g += g;
    hist[bin].h += h;
    hist[bin].count++;
  }
  return hist;
}

export function subtractHist(parent, small) {
  if (parent.length !== small.length) throw new Error('Both histograms must use the same bins.');
  return parent.map((bin, i) => ({
    g: bin.g - small[i].g, h: bin.h - small[i].h, count: bin.count - small[i].count,
  }));
}

export function compareHist(rows = M13_ROWS, bins = 3, {subtract = subtractHist} = {}) {
  const leftRows = rows.filter(row => row.side === 'left');
  const rightRows = rows.filter(row => row.side === 'right');
  if (leftRows.length + rightRows.length !== rows.length) throw new Error('Every row must belong to one child.');
  const smallerSide = leftRows.length <= rightRows.length ? 'left' : 'right';
  const [smallRows, largeRows] = smallerSide === 'left' ? [leftRows, rightRows] : [rightRows, leftRows];
  const parent = buildHist(rows, bins);
  const small = buildHist(smallRows, bins);
  const large = subtract(parent, small);
  const direct = buildHist(largeRows, bins); // Verification only.
  const match = large.length === bins && direct.every((bin, i) => bin.count === large[i].count &&
    Math.abs(bin.g - large[i].g) <= 1e-9 && Math.abs(bin.h - large[i].h) <= 1e-9);
  const [left, right] = smallerSide === 'left' ? [small, large] : [large, small];
  return {parent, left, right, direct, smallerSide, rowsSaved: largeRows.length, match};
}

export async function groupFold(groupId, folds = 5, salt = 'workshop-v5') {
  const validId = typeof groupId === 'string' || Number.isSafeInteger(groupId) || typeof groupId === 'bigint';
  if (!validId || !String(groupId).trim() || !Number.isSafeInteger(folds) || folds < 2 || typeof salt !== 'string') {
    throw new Error('Use a group identifier, a string salt and at least two folds.');
  }
  const bytes = new TextEncoder().encode(`${salt}:${groupId}`);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  const prefix = new DataView(digest).getBigUint64(0, false);
  return Number(prefix % BigInt(folds));
}
