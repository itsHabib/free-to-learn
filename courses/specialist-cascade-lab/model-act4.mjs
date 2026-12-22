// Synthetic, deterministic incident replays. No cluster or benchmark is contacted.

// M14 — The same incidents, grouped with and without cache misses.
export const M14_RECORDS = Array.from({ length: 150 }, (_, i) => {
  const neededScaleUp = i >= 100;
  const full = i >= 104;
  const quiet = i < 20;
  return {
    incidentBurstId: 'burst-' + Math.floor(i / 2), fold: i === 101 || i >= 140 ? 'test' : 'train',
    neededScaleUp, cooldown: i < 102,
    features: {
      rpsBand: quiet ? 'quiet' : full ? 'full' : 'busy',
      queueBand: quiet ? 'short' : 'long',
      cacheMissBand: i >= 92 ? 'high' : 'low',
      postScaleCpuPct: neededScaleUp ? 43 : 19,
    },
  };
});
export const M14_RULES = { cooldownVeto: row => row.cooldown };

function groupBursts(split) {
  const buckets = {};
  for (const { features, neededScaleUp } of M14_RECORDS) {
    const { rpsBand, queueBand, cacheMissBand } = features;
    const key = [rpsBand, queueBand, ...(split && rpsBand === 'busy' ? [cacheMissBand] : [])].join(',');
    const pair = buckets[key] ??= [0, 0];
    pair[neededScaleUp ? 0 : 1]++;
  }
  return buckets;
}

export const M14_BUCKETS = groupBursts(false);
export const M14_SPLIT = groupBursts(true);

export function auditAutoscalerPreflight(records, rules = M14_RULES) {
  const folds = new Map();
  const leaked = new Set();
  const splits = new Set();
  let needed = 0;
  let vetoed = 0;
  for (const row of records) {
    const { incidentBurstId: id, fold, features } = row;
    for (const key of Object.keys(features)) {
      if (/^(post|after)[_-]?(scal|decision)/i.test(key)) leaked.add(key);
    }
    if (folds.has(id) && folds.get(id) !== fold) splits.add(id);
    folds.set(id, fold);
    if (!row.neededScaleUp) continue;
    needed++;
    if (rules.cooldownVeto(row)) vetoed++;
  }
  const codes = [];
  if (leaked.size) codes.push('POST_SCALE_METRIC_LEAKAGE');
  if (splits.size) codes.push('CORRELATED_BURST_SPLIT');
  if (100 * vetoed > 2 * needed) codes.push('OVER_ZEALOUS_COOLDOWN_VETO');
  return { codes, needed, vetoed, leaked: [...leaked], splitBursts: [...splits] };
}

const count = n => Number.isSafeInteger(n) && n >= 0;

// Keep the largest gain for each reachable loss. Snapshot each round so
// one bucket cannot appear twice, even if its cost is zero.
function wholeBuckets(pairs, budget) {
  const best = new Map([[0, 0]]);
  for (const [cost, gain] of pairs) {
    for (const [lost, blocked] of [...best]) {
      if (lost + cost > budget) continue;
      best.set(lost + cost, Math.max(best.get(lost + cost) ?? 0, blocked + gain));
    }
  }
  let lower = 0;
  for (const gain of best.values()) lower = Math.max(lower, gain);
  return lower;
}

function fractionalBuckets(pairs, remaining) {
  // Zero-cost buckets sort first. Only the last paid bucket can be partial.
  const ranked = pairs.toSorted(([a, x], [b, y]) => Number(BigInt(y) * BigInt(a) - BigInt(x) * BigInt(b)));
  let upper = 0;
  for (const [cost, gain] of ranked) {
    if (cost > remaining) return upper + Number(BigInt(gain) * BigInt(remaining) / BigInt(cost));
    upper += gain;
    remaining -= cost;
  }
  return upper;
}

export function boundAutoscalerFilter(bucketCounts, maxMissedScaleUps, targetBlockedNoiseSpikes) {
  const pairs = bucketCounts instanceof Map ? [...bucketCounts.values()] : Object.values(bucketCounts);
  if (!pairs.length || !count(maxMissedScaleUps) || !count(targetBlockedNoiseSpikes) ||
      pairs.some(p => !Array.isArray(p) || p.length !== 2 || !count(p[0]) || !count(p[1]) || !p.some(Boolean)) ||
      !count(pairs.reduce((sum, [, gain]) => sum + gain, 0))) {
    throw new Error('Supply nonempty buckets with two nonnegative integer counts and integer limits.');
  }
  const lower = wholeBuckets(pairs, maxMissedScaleUps);
  const upper = fractionalBuckets(pairs, maxMissedScaleUps);
  const verdict = targetBlockedNoiseSpikes > upper ? 'impossible'
    : targetBlockedNoiseSpikes <= lower ? 'attainable_in_sample' : 'unresolved';
  return { lower, upper, verdict };
}

// M15 — A batch finishes only if every dependency can run.
export const M15_NODES = ['auth-api', 'router', 'cache'].map((id, i, ids) => ({
  id, batch: 'west', dependsOn: i ? [ids[i - 1]] : [], spotCapacity: 0, onDemandCapacity: 1,
}));
export const M15_CLAIMERS = [
  { name: 'on_demand_scaler', specificity: 10, feasibilityFn: node => node.onDemandCapacity > 0 },
  { name: 'spot_pool_scaler', specificity: 20, feasibilityFn: node => node.spotCapacity > 0 },
];

function indexById(rows) {
  const index = new Map(rows.map(row => [row.id, row]));
  if (index.size !== rows.length || rows.some(row => typeof row.id !== 'string' || !row.id)) {
    throw new Error('Use unique nonempty string IDs.');
  }
  return index;
}

function chooseClaim(node, ordered, release) {
  for (const claimer of ordered) {
    if (claimer.matches && !claimer.matches(node)) continue;
    const feasible = claimer.feasibilityFn(node) === true;
    if (feasible || !release) return { owner: claimer.name, feasible };
  }
  return { owner: null, feasible: false };
}

export function claimScalingDag(serviceNodes, claimers, { releaseOnInfeasible = true } = {}) {
  const nodes = indexById(serviceNodes);
  const ordered = claimers.toSorted((a, b) => b.specificity - a.specificity || a.name.localeCompare(b.name));
  const owners = new Map();
  const complete = new Map();
  const visiting = new Set();
  function run(id) {
    if (complete.has(id)) return complete.get(id);
    if (!nodes.has(id)) throw new Error('Unknown dependency ' + id);
    if (visiting.has(id)) throw new Error('Dependency cycle at ' + id);
    visiting.add(id);
    const node = nodes.get(id);
    const ready = (node.dependsOn ?? []).map(run).every(Boolean);
    visiting.delete(id);
    const claim = chooseClaim(node, ordered, releaseOnInfeasible);
    owners.set(id, claim.owner);
    complete.set(id, ready && claim.feasible);
    return complete.get(id);
  }
  for (const id of nodes.keys()) run(id);
  const batches = new Set(serviceNodes.map(node => node.batch));
  const stranded = [...nodes.keys()].filter(id => !complete.get(id));
  const blocked = new Set(stranded.map(id => nodes.get(id).batch));
  return {
    owners: Object.fromEntries(owners), stranded,
    completedBatches: batches.size - blocked.size, totalBatches: batches.size,
  };
}

export const M15_EPISODES = [{ replicas: 4, idle: true, burst: true, required: 6 }];
export function scaleDownIdle(state) {
  return state.idle ? { ...state, replicas: 1 } : state;
}
export function reserveBurstHeadroom(state) {
  return state.burst ? { ...state, replicas: Math.max(6, state.replicas) } : state;
}

export function auditRuleOrder(episodes, ruleA, ruleB) {
  function replay(...rules) {
    const replicas = episodes.map(row => rules.reduce((state, rule) => rule(state), { ...row }).replicas);
    const hits = replicas.filter((n, i) => n >= episodes[i].required).length;
    return { replicas, hits };
  }
  const soloA = replay(ruleA);
  const soloB = replay(ruleB);
  const ab = replay(ruleA, ruleB);
  const ba = replay(ruleB, ruleA);
  const codes = [];
  if (ab.hits < soloB.hits || ba.hits < soloA.hits) codes.push('UPSTREAM_RULE_STARVATION');
  if (ab.replicas.some((n, i) => n !== ba.replicas[i])) codes.push('ORDER_ASYMMETRY');
  const recommendedOrder = ba.hits > ab.hits ? [ruleB.name, ruleA.name] : [ruleA.name, ruleB.name];
  return { soloA, soloB, ab, ba, codes, recommendedOrder };
}

const gates = ['readbackOk', 'handoffOk', 'capacityOk', 'dryRunOk'];
export const M15_STEPS = M15_NODES.map(({ id }) => ({
  id, readbackOk: true, handoffOk: true, capacityOk: id !== 'router', dryRunOk: id !== 'cache',
  alternatives: [
    { name: 'defer', feasible: true, score: 1 },
    { name: 'spot', feasible: false, score: 9 },
    { name: 'on-demand', feasible: true, score: 3 },
  ],
}));

export function quarantineScalingPlan(steps, { deletionCost = 4, cardCost = 1 } = {}) {
  if (![deletionCost, cardCost].every(n => Number.isFinite(n) && n >= 0)) throw new Error('Use nonnegative edit costs.');
  const committed = [];
  const cards = [];
  for (const step of steps) {
    const failedGates = gates.filter(key => step[key] !== true);
    if (!failedGates.length) {
      committed.push(step);
      continue;
    }
    const alternatives = (step.alternatives ?? []).filter(item => item.feasible === true)
      .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
    cards.push({ type: 'QuarantinedChoiceCard', id: step.id, failedGates, alternatives });
  }
  const before = cards.length * deletionCost;
  const after = cards.length * cardCost;
  return { committed, cards, before, after, reductionPct: before ? (before - after) * 100 / before : 0 };
}

// M16 — Compare matched observations of the same incident.
export const M16_SNAPSHOTS = [
  ['t0_region_boot', null, null],
  ['t1_warming', 160, 0.5],
  ['t2_steady_archive', 180, 0.9],
].map(([stage, rolling15mP99Ms, warmCacheRatio]) => ({
  incidentId: 'west', stage, queue: 80, rolling15mP99Ms, warmCacheRatio, neededScaleUp: true,
}));

export const archivePolicy = row => row.rolling15mP99Ms > 120 && row.warmCacheRatio >= 0.8;
export const queuePolicy = row => row.queue >= 50 || archivePolicy(row);

export function replayColdStartDropout(policyFn, incidentSnapshots) {
  const missed = new Set();
  const detected = new Set();
  const decisions = incidentSnapshots.map(({ incidentId, stage, neededScaleUp, ...metrics }) => {
    const scale = policyFn(metrics);
    if (typeof scale !== 'boolean') throw new Error('Return a Boolean for each scaling decision.');
    if (stage === 't0_region_boot' && neededScaleUp && !scale) missed.add(incidentId);
    if (stage === 't2_steady_archive' && scale) detected.add(incidentId);
    return scale;
  });
  const suppressed = [...missed].filter(id => detected.has(id));
  return { decisions, suppressed, code: suppressed.length ? 'SILENT_COLD_START_SUPPRESSION' : null };
}

// The replay uses readable fingerprints. r20 represents the payload {replicas: 20}.
export const M16_SERVICES = Array.from({ length: 64 }, (_, i) => ({
  id: ['auth-api', 'router'][i] ?? 'worker-' + i, owner: 'fleet',
  lastAppliedHash: 'r4', liveHash: i === 0 ? 'r20' : 'r4', desiredHash: i === 1 ? 'r8' : 'r4',
}));

function ownership({ owner, liveHash, lastAppliedHash, desiredHash }) {
  if (liveHash == null) return desiredHash == null ? 'UNMANAGED_IGNORE' : 'MISSING_CREATE';
  if (owner != null && owner !== 'fleet') return 'FOREIGN_LINEAGE_ABORT';
  if (owner == null || desiredHash == null) return 'UNMANAGED_IGNORE';
  if (lastAppliedHash !== liveHash) return 'HUMAN_TAKEN_OVER_FREEZE';
  return 'OWNED_CLEAN';
}

export function reconcileFleetState(services) {
  const live = indexById(services);
  const states = Object.fromEntries(services.map(row => [row.id, ownership(row)]));
  const aborted = Object.values(states).includes('FOREIGN_LINEAGE_ABORT');
  const writes = [];
  if (aborted) return { states, writes, dirtyReads: 0, indexReads: 0, converged: false, aborted };

  // Pass 1 plans from a full snapshot. Write to a private replica of the fleet.
  for (const row of services) {
    const state = states[row.id];
    if (state !== 'MISSING_CREATE' && state !== 'OWNED_CLEAN') continue;
    if (row.liveHash === row.desiredHash) continue;
    writes.push(row.id);
    live.set(row.id, {
      id: row.id, owner: 'fleet', desiredHash: row.desiredHash, lastAppliedHash: row.desiredHash,
      liveHash: row.desiredHash, source: row,
    });
  }

  // Pass 2 reads one index summary, then only the K written keys. A stale
  // readback must fail even if a new plan would freeze that service.
  const indexedSize = live.size;
  const readback = writes.map(id => {
    const saved = live.get(id);
    if (!Object.hasOwn(saved.source, 'readbackHash')) return saved;
    return { ...saved, liveHash: saved.source.readbackHash };
  });
  const converged = indexedSize === services.length && readback.every(row =>
    ownership(row) === 'OWNED_CLEAN' && row.liveHash === row.desiredHash);
  return { states, writes, dirtyReads: readback.length, indexReads: 1, converged, aborted };
}

// M17 — Equal resources within one architecture share a load test.
// The regions below are aliases. Real measurements may violate either assumption.
const tiers = Array.from({ length: 15 }, (_, i) => {
  const vcpu = i < 2 ? 1 : i < 4 ? 2 : i < 8 ? 4 : i < 12 ? 8 : 16;
  return { vcpu, ramGb: vcpu * 2, maxConcurrency: i < 8 ? (i + 1) * 8 : i * 16 };
});
export const M17_CATALOG = ['arm64', 'x86'].flatMap(cpuArch =>
  tiers.flatMap((tier, i) => Array.from({ length: 8 }, (_, region) => ({
    id: [cpuArch, i, region].join('-'), cpuArch, ...tier,
  }))));

// An overloaded fleet has a different best case. Each family offers
// 2 processor counts × 5 memory limits × 5 request limits, all too slow.
export const M17_SMALL_POOLS = ['arm64', 'x86', 'ppc64', 's390x', 'riscv64'].flatMap(cpuArch =>
  Array.from({ length: 50 }, (_, i) => ({
    id: cpuArch + '-' + i, cpuArch, vcpu: i < 25 ? 2 : 4,
    ramGb: 4 * (1 + Math.floor(i / 5) % 5), maxConcurrency: 32 * (1 + i % 5),
  })));

export function loadTestOracle({ vcpu, ramGb, maxConcurrency }) {
  const p99Ms = 960 / vcpu;
  return p99Ms <= 120 && ramGb >= 16 && maxConcurrency >= 128;
}

function skuKey({ cpuArch, vcpu, ramGb, maxConcurrency }) {
  return JSON.stringify([cpuArch, vcpu, ramGb, maxConcurrency]);
}

function covers(a, b) {
  return a.vcpu >= b.vcpu && a.ramGb >= b.ramGb && a.maxConcurrency >= b.maxConcurrency;
}

function buildClasses(catalog) {
  indexById(catalog);
  const classes = new Map();
  for (const row of catalog) {
    if (typeof row.cpuArch !== 'string' || !row.cpuArch ||
        ![row.vcpu, row.ramGb, row.maxConcurrency].every(n => Number.isFinite(n) && n > 0)) {
      throw new Error('Each SKU needs an architecture and three positive resources.');
    }
    const key = skuKey(row);
    if (!classes.has(key)) classes.set(key, { key, row, ids: [] });
    classes.get(key).ids.push(row.id);
  }
  return [...classes.values()].sort((a, b) =>
    a.row.cpuArch.localeCompare(b.row.cpuArch) || a.row.vcpu - b.row.vcpu ||
    a.row.ramGb - b.row.ramGb || a.row.maxConcurrency - b.row.maxConcurrency);
}

// Pick the largest guaranteed reduction of the unknown set. Include the
// pivot itself in both counts. The smaller tuple wins a tie on a chain.
function bisect(unknown) {
  let best;
  let bestScore = 0;
  const remaining = cone => cone.reduce((n, item) => n + Number(unknown.has(item)), 0);
  for (const item of unknown) {
    const score = Math.min(remaining(item.up), remaining(item.down));
    if (score <= bestScore) continue;
    bestScore = score;
    best = item;
  }
  return best;
}

function screenPartition(group, oracle, probes) {
  for (const item of group) {
    item.up = group.filter(other => covers(other.row, item.row));
    item.down = group.filter(other => covers(item.row, other.row));
  }
  const unknown = new Set(group);
  function test(item) {
    if (!unknown.has(item)) return;
    const pass = oracle(item.row);
    if (typeof pass !== 'boolean') throw new Error('The load test must return a Boolean.');
    probes.push(item.row.id);
    for (const inferred of pass ? item.up : item.down) {
      inferred.pass = pass;
      unknown.delete(inferred);
    }
  }
  for (const item of group) if (item.up.length === 1) test(item);
  for (const item of group) if (item.down.length === 1) test(item);
  while (unknown.size) test(bisect(unknown));
}

export function screenSkuCatalog(catalog, runLoadTestOracle) {
  const classes = buildClasses(catalog);
  const probes = [];
  const partitions = Map.groupBy(classes, item => item.row.cpuArch);
  for (const group of partitions.values()) screenPartition(group, runLoadTestOracle, probes);
  const results = Object.fromEntries(classes.flatMap(item => item.ids.map(id => [id, item.pass])));
  const quotient = classes.map(({ key, pass }) => [key, pass]);
  return { results, oracleCalls: probes.length, probes, quotient };
}

// Compile exactly the screened tuples. Never guess a verdict outside the catalog.
export function compileSkuDominanceModule(quotient) {
  const source = [
    'const table = new Map(' + JSON.stringify(quotient) + ');',
    skuKey.toString(),
    'export function acceptsSku(sku) { return table.get(skuKey(sku)) ?? null; }',
    'export default acceptsSku;',
  ].join('\n');
  if (new TextEncoder().encode(source).length >= 15360) throw new Error('The compiled SKU table exceeds its byte budget.');
  return source;
}

export const M17_READS = [
  { rules: ['idle'], devDelta: 5, holdoutDelta: 5.5 },
  { rules: ['reserve'], devDelta: 4, holdoutDelta: 1 },
];
export const M17_CONFIG = { totalAlpha: 0.05, maxReads: 2, tolerance: 1, releaseBundle: ['idle', 'reserve'] };

function bundleKey(rules) {
  if (!Array.isArray(rules) || rules.some(name => typeof name !== 'string' || !name.trim()) ||
      new Set(rules).size !== rules.length) throw new Error('Use distinct rule names.');
  return JSON.stringify(rules);
}

// A fixed schedule and a deterministic Thresholdout-style echo. This is
// an exposure ledger, not a private query mechanism or a test of significance.
export function evaluateHoldoutWear(reads, { totalAlpha, maxReads, tolerance, releaseBundle = [] }) {
  if (!count(maxReads) || !maxReads || !Number.isFinite(totalAlpha) || totalAlpha <= 0 || totalAlpha >= 1 ||
      !Number.isFinite(tolerance) || tolerance < 0) throw new Error('Check the read limit, total alpha and tolerance.');
  const target = bundleKey(releaseBundle);
  const tested = new Set();
  const receipts = [];
  let spentAlpha = 0;
  for (const read of reads) {
    const { rules, devDelta, holdoutDelta } = read;
    if (!rules?.length || ![devDelta, holdoutDelta].every(Number.isFinite)) throw new Error('Use named rules and finite deltas.');
    tested.add(bundleKey(rules));
    const allocatedAlpha = Math.min(totalAlpha / maxReads, totalAlpha - spentAlpha);
    spentAlpha += allocatedAlpha;
    // Subtracting decimal inputs like 0.4 and 0.3 can put equality just
    // above the threshold. Keep an exact comparison for zero tolerance.
    const scale = Math.max(Math.abs(devDelta), Math.abs(holdoutDelta));
    const rounding = tolerance > 0 ? Number.EPSILON * scale : 0;
    const thresholdoutMasked = Math.abs(holdoutDelta - devDelta) <= tolerance + rounding;
    const reportedDelta = thresholdoutMasked ? devDelta : holdoutDelta;
    receipts.push({ allocatedAlpha, reportedDelta, thresholdoutMasked });
    // Stop here, before an iterator can fetch another sealed result.
    if (receipts.length === maxReads || spentAlpha >= totalAlpha) break;
  }
  const worn = receipts.length >= maxReads || spentAlpha >= totalAlpha;
  const bundleCode = releaseBundle.length > 1 && !tested.has(target) ? 'UNVERIFIED_COMPOSITE_BUNDLE' : null;
  return { receipts, spentAlpha, status: worn ? 'WORN_OUT_ROTATE_COHORT' : 'ACTIVE', bundleCode };
}
