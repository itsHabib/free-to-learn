// Workshop 4.0 teaching model for M12.
// The incident and logged outcomes are deterministic synthetic fixtures.

const EPS = 1e-12;

export const M12_CASES = Object.freeze({
  certain: Object.freeze({
    id: 'query-certain',
    title: '99% certain query route',
    scores: Object.freeze({ cache_read: 0.99, shard_fanout: 0.006, serial_scan: 0.004 }),
  }),
  tie: Object.freeze({
    id: 'ci-three-way-tie',
    title: 'Three valid CI triage actions',
    scores: Object.freeze({ retry_flaky: 0.36, quarantine_test: 0.34, rerun_shard: 0.30 }),
  }),
  ood: Object.freeze({
    id: 'novel-query-shape',
    title: 'Low-confidence unseen query',
    scores: Object.freeze({ cache_read: 0.28, shard_fanout: 0.25, serial_scan: 0.24, inspect_query: 0.23 }),
  }),
});

export function buildGroupCalibration() {
  const rows = [];
  for (let g = 0; g < 30; g++) {
    const n = 1 + (g % 5);
    const targetProb = g < 27 ? 0.90 : 0.30;
    for (let i = 0; i < n; i++) {
      rows.push({
        groupId: `family-${String(g + 1).padStart(2, '0')}`,
        scores: { preferred: targetProb, alternate: 1 - targetProb },
        validTargets: ['preferred'],
      });
    }
  }
  return rows;
}

function rowNonconformity(row) {
  const targets = row.validTargets ?? [];
  if (targets.length === 0) throw new Error('Each calibration row needs at least one valid target.');
  return Math.min(...targets.map(target => {
    const score = row.scores?.[target];
    if (!Number.isFinite(score)) throw new Error(`Missing finite score for ${target}.`);
    return 1 - score;
  }));
}

export function fitGroupEqualConformal(records, { alpha = 0.10 } = {}) {
  if (!(alpha > 0 && alpha < 1)) throw new Error('alpha must be in (0, 1).');
  const groups = new Map();
  for (const row of records) {
    if (!row.groupId) throw new Error('Every calibration row needs groupId.');
    if (!groups.has(row.groupId)) groups.set(row.groupId, []);
    groups.get(row.groupId).push(row);
  }
  const G = groups.size;
  const tau = G === 0 ? Infinity : ((G + 1) * (1 - alpha)) / G;
  if (G === 0 || tau > 1 + EPS) return { qHat: Infinity, tau, groupCount: G, weights: [] };
  const weighted = [];
  for (const [groupId, rows] of groups) {
    const weight = 1 / (G * rows.length);
    for (const row of rows) weighted.push({ groupId, score: rowNonconformity(row), weight });
  }
  weighted.sort((a, b) => a.score - b.score || a.groupId.localeCompare(b.groupId));
  let cumulative = 0;
  let qHat = weighted.at(-1).score;
  for (const item of weighted) {
    cumulative += item.weight;
    if (cumulative >= tau - EPS) { qHat = item.score; break; }
  }
  return { qHat, tau, groupCount: G, weights: weighted };
}

export function predictConformalSet(scores, calibration, { minTopConfidence = 0 } = {}) {
  const entries = Object.entries(scores);
  if (entries.length === 0) return { candidateSet: [], setSize: 0, mode: 'no_legal_candidates' };
  if (entries.some(([, value]) => !Number.isFinite(value))) throw new Error('Candidate scores must be finite.');
  const top = Math.max(...entries.map(([, value]) => value));
  const candidateSet = top < minTopConfidence
    ? []
    : entries.filter(([, value]) => 1 - value <= calibration.qHat + EPS)
      .sort((a, b) => b[1] - a[1]).map(([name]) => name);
  const mode = candidateSet.length === 0 ? 'ood_abstain'
    : candidateSet.length === 1 ? 'auto_apply' : 'operator_card';
  return { candidateSet, setSize: candidateSet.length, mode, qHat: calibration.qHat, topConfidence: top };
}

export function fixedTop2(scores) {
  return Object.entries(scores).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([name]) => name);
}

function logSumExp(values) {
  const max = Math.max(...values);
  return max + Math.log(values.reduce((sum, value) => sum + Math.exp(value - max), 0));
}

function softplus(value) {
  return value > 0 ? value + Math.log1p(Math.exp(-value)) : Math.log1p(Math.exp(value));
}

export function twoMarginListwiseLoss(logits, episode, {
  legalityWeight = 3, legalityMargin = 1.5, styleWeight = 1, zeroTieLoss = true,
} = {}) {
  const clean = [...new Set([...episode.verifiedClean, ...episode.chosen])]
    .filter(name => Number.isFinite(logits[name]));
  const cleanSet = new Set(clean);
  const illegal = episode.verifiedIllegal
    .filter(name => !cleanSet.has(name) && Number.isFinite(logits[name]));
  const tieNames = zeroTieLoss
    ? [...new Set([...episode.chosen, ...(episode.objectiveTies ?? [])])]
    : [...episode.chosen];
  const ties = tieNames.filter(name => clean.includes(name));
  const nonTieClean = clean.filter(name => !ties.includes(name));
  const legalLoss = clean.length && illegal.length
    ? legalityWeight * softplus(legalityMargin + logSumExp(illegal.map(x => logits[x])) + logSumExp(clean.map(x => -logits[x])))
    : 0;
  const preferenceLoss = ties.length && nonTieClean.length
    ? styleWeight * Math.max(0, logSumExp(clean.map(x => logits[x])) - logSumExp(ties.map(x => logits[x])))
    : 0;
  return { totalLoss: legalLoss + preferenceLoss, legalLoss, preferenceLoss, tieCount: ties.length };
}

export const M12_RANKING_EPISODE = Object.freeze({
  chosen: Object.freeze(['retry_flaky']),
  verifiedClean: Object.freeze(['retry_flaky', 'quarantine_test', 'rerun_shard']),
  verifiedIllegal: Object.freeze(['merge_anyway']),
  objectiveTies: Object.freeze(['retry_flaky', 'quarantine_test', 'rerun_shard']),
});

export const M12_RANKING_LOGITS = Object.freeze({
  retry_flaky: 1.2, quarantine_test: 1.1, rerun_shard: 1.0, merge_anyway: -1.8,
});

function seededShuffle(length, seed) {
  const values = Array.from({ length }, (_, index) => index);
  let state = seed | 0;
  const random = () => {
    state = (state + 0x6D2B79F5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}

export function buildShadowLogs({ seed = 25810, total = 1000 } = {}) {
  if (total !== 1000) throw new Error('The teaching fixture uses exactly 1000 rows.');
  const specialistWins = new Set(seededShuffle(total, seed + 1).slice(0, 780));
  const incumbentWins = new Set(seededShuffle(total, seed + 2).slice(0, 600));
  const controlIds = seededShuffle(total, seed + 3).slice(0, 100);
  const controlSet = new Set(controlIds);
  const controlSpecialist = new Set(seededShuffle(100, seed + 4).slice(0, 50).map(i => controlIds[i]));
  const suggestedIds = Array.from({ length: total }, (_, i) => i).filter(i => !controlSet.has(i));
  const suggestedSpecialist = new Set(seededShuffle(900, seed + 5).slice(0, 162).map(i => suggestedIds[i]));

  return Array.from({ length: total }, (_, i) => {
    const control = controlSet.has(i);
    const loggedAction = control
      ? (controlSpecialist.has(i) ? 'specialist' : 'incumbent')
      : (suggestedSpecialist.has(i) ? 'specialist' : 'incumbent');
    const reward = loggedAction === 'specialist' ? Number(specialistWins.has(i)) : Number(incumbentWins.has(i));
    return {
      groupId: `query-family-${Math.floor(i / 10)}`,
      arm: control ? 'no_suggestion_control' : 'suggested_default',
      incumbentAction: 'incumbent',
      loggedAction,
      loggedPropensity: control ? 0.5 : (loggedAction === 'incumbent' ? 0.82 : 0.18),
      reward,
    };
  });
}

export function measureAnchoring(records) {
  const suggested = records.filter(row => row.arm === 'suggested_default');
  const control = records.filter(row => row.arm === 'no_suggestion_control');
  const kept = suggested.filter(row => row.loggedAction === row.incumbentAction).length;
  const controlKept = control.filter(row => row.loggedAction === row.incumbentAction).length;
  const keepRate = kept / suggested.length;
  return {
    controlShare: control.length / records.length,
    keepRate,
    controlKeepRate: control.length ? controlKept / control.length : null,
    anchoringDelta: control.length ? keepRate - (controlKept / control.length) : null,
    overrideRate: 1 - keepRate,
    keepPct: Math.round(keepRate * 100),
    overridePct: Math.round((1 - keepRate) * 100),
  };
}

export function fitControlRewardModel(records) {
  const controls = records.filter(row => row.arm === 'no_suggestion_control');
  const qByAction = {};
  for (const action of ['specialist', 'incumbent']) {
    const matching = controls.filter(row => row.loggedAction === action);
    if (matching.length === 0) throw new Error(`Control arm has no logged rows for ${action}.`);
    qByAction[action] = matching.reduce((sum, row) => sum + row.reward, 0) / matching.length;
  }
  return qByAction;
}

export function doublyRobustEstimate(records, targetAction, { clipMax = 10, qByAction = fitControlRewardModel(records) } = {}) {
  const terms = records.map(row => {
    if (!(row.loggedPropensity > 0 && row.loggedPropensity <= 1)) {
      throw new Error('loggedPropensity must be in (0, 1].');
    }
    const qExpected = qByAction[targetAction];
    const policyProb = row.loggedAction === targetAction ? 1 : 0;
    const weight = Math.min(clipMax, policyProb / row.loggedPropensity);
    return qExpected + weight * (row.reward - qByAction[row.loggedAction]);
  });
  return terms.reduce((sum, value) => sum + value, 0) / terms.length;
}

export function evaluateWorkshop4() {
  const calibration = fitGroupEqualConformal(buildGroupCalibration());
  const conformal = Object.fromEntries(Object.entries(M12_CASES).map(([key, value]) => [
    key, { ...predictConformalSet(value.scores, calibration, { minTopConfidence: 0.30 }), fixedTop2: fixedTop2(value.scores) },
  ]));
  const tieAware = twoMarginListwiseLoss(M12_RANKING_LOGITS, M12_RANKING_EPISODE);
  const forcedChoice = twoMarginListwiseLoss(M12_RANKING_LOGITS, M12_RANKING_EPISODE, { zeroTieLoss: false });
  const logs = buildShadowLogs();
  const specialist = doublyRobustEstimate(logs, 'specialist');
  const incumbent = doublyRobustEstimate(logs, 'incumbent');
  return {
    calibration, conformal, tieAware, forcedChoice,
    anchoring: measureAnchoring(logs),
    dr: { specialist, incumbent, lift: specialist - incumbent },
    objective: { specialist: 0.78, incumbent: 0.60 },
    shadowGate: { requiredRate: 2 / 3, observedRate: measureAnchoring(logs).overrideRate, passed: false },
  };
}
