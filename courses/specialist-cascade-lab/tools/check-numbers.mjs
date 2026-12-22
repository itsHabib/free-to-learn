#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildGroupCalibration, buildShadowLogs, evaluateWorkshop4 } from '../model-m12.mjs';

import {
  M13_CLUSTERS, M13_EPISODES, M13_ROWS, M13_STREAM, checkRepair, compareHist,
  fitPenalty, groupFold, guardStream, rankStage, repairLedger, sizeUnits,
} from '../model-m13.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const lesson = readFileSync(join(ROOT, 'lessons', '12.md'), 'utf8');
const report = evaluateWorkshop4();

function check(condition, message) {
  if (!condition) throw new Error(message);
}

const calibrationRows = buildGroupCalibration();
const grouped = Map.groupBy(calibrationRows, row => row.groupId);
const groupCount = grouped.size;
const tau = ((groupCount + 1) * (1 - 0.10)) / groupCount;
const weightedScores = [...grouped.entries()].flatMap(([groupId, rows]) => rows.map(row => ({
  groupId,
  score: Math.min(...row.validTargets.map(target => 1 - row.scores[target])),
  weight: 1 / (groupCount * rows.length),
}))).sort((a, b) => a.score - b.score || a.groupId.localeCompare(b.groupId));
let cumulative = 0;
const manualQHat = weightedScores.find(item => (cumulative += item.weight) >= tau - 1e-12)?.score;
check(groupCount === 30, 'Expected 30 calibration groups.');
check(Math.abs(tau - 0.93) < 1e-12, 'Expected tau=0.93.');
check(Math.abs(manualQHat - 0.70) < 1e-12 && Math.abs(report.calibration.qHat - manualQHat) < 1e-12, 'Expected independently derived qHat=0.70.');
check(report.conformal.certain.setSize === 1 && report.conformal.certain.mode === 'auto_apply', 'Certain case must be singleton.');
check(report.conformal.tie.setSize === 3 && report.conformal.tie.candidateSet.includes('rerun_shard'), 'Tie case must retain all 3 choices.');
check(report.conformal.ood.setSize === 0 && report.conformal.ood.mode === 'ood_abstain', 'OOD case must abstain.');
const rankingLogits = [1.2, 1.1, 1.0];
const lse = values => Math.max(...values) + Math.log(values.reduce((sum, value) => sum + Math.exp(value - Math.max(...values)), 0));
const manualForcedPreference = lse(rankingLogits) - lse([rankingLogits[0]]);
check(report.tieAware.preferenceLoss === 0, 'Tie-aware preference loss must be 0.');
check(Math.abs(report.forcedChoice.preferenceLoss - manualForcedPreference) < 1e-12 && manualForcedPreference > 1, 'Forced preference loss must match an independent log-sum-exp calculation.');

const logs = buildShadowLogs();
check(logs.length === 1000 && logs.filter(row => row.arm === 'no_suggestion_control').length === 100, 'Control arm must hold 100/1000 rows.');
check(logs.every(row => !('qByAction' in row)), 'Logs must expose only the observed reward, never both actions outcomes.');
const suggested = logs.filter(row => row.arm === 'suggested_default');
check(suggested.filter(row => row.loggedAction === 'incumbent').length === 738, 'Suggested arm must contain 738/900 incumbent keeps.');
check(suggested.filter(row => row.loggedAction === 'specialist').length === 162, 'Suggested arm must contain 162/900 overrides.');
check(report.anchoring.keepPct === 82 && report.anchoring.overridePct === 18, 'Anchoring must round to 82/18.');
check(report.anchoring.controlKeepRate === 0.50, 'The randomized control must assign each action to 50/100 rows.');
const control = logs.filter(row => row.arm === 'no_suggestion_control');
const q = Object.fromEntries(['specialist', 'incumbent'].map(action => {
  const rows = control.filter(row => row.loggedAction === action);
  return [action, rows.reduce((sum, row) => sum + row.reward, 0) / rows.length];
}));
const manualDr = action => logs.reduce((sum, row) => {
  const weight = row.loggedAction === action ? Math.min(10, 1 / row.loggedPropensity) : 0;
  return sum + q[action] + weight * (row.reward - q[row.loggedAction]);
}, 0) / logs.length;
check(Math.abs(manualDr('specialist') - 0.78) < 1e-12 && Math.abs(report.dr.specialist - 0.78) < 1e-12, 'Specialist DR must be 0.78.');
check(Math.abs(manualDr('incumbent') - 0.60) < 1e-12 && Math.abs(report.dr.incumbent - 0.60) < 1e-12, 'Incumbent DR must be 0.60.');
check(Math.abs(report.dr.lift - 0.18) < 1e-12, 'DR lift must be +0.18.');

for (const text of ['`78%`', '`60%`', '`82%`', '`18%`', '`10%`', '`0.78`', '`0.60`', '`+0.18`', '`qHat=0.70`']) {
  check(lesson.includes(text), `Lesson 12 is missing recomputed claim ${text}.`);
}

console.log('PASS M12 numeric claims re-derived: 30 groups, 1/3/0 sets, 82/18 anchoring, 100/1000 control rows, DR 0.78 vs 0.60 (+0.18).');

// Refit the scalar baseline from the two measured plans in each replay.
const penalties = [0, 0.5, 1, 2, 4];
const errors = penalties.map(lambda => M13_CLUSTERS.filter(({ chains, expected }) => {
  const scored = chains.map(chain => ({
    name: chain.name,
    latency: chain.latency,
    score: chain.latency + lambda * Math.max(...chain.nodes.map(node => node.residual)),
  }));
  scored.sort((a, b) => a.score - b.score || a.latency - b.latency);
  return scored[0].name !== expected;
}).length);
assert.deepEqual(errors, [4, 4, 5, 1, 1]);
const best = Math.min(...errors);
assert.deepEqual(fitPenalty(), { lambda: penalties[errors.indexOf(best)], failures: best, total: 5 });
assert.deepEqual(M13_CLUSTERS.filter(cluster => rankStage(cluster).chain !== cluster.expected), []);
const fifth = M13_CLUSTERS.at(-1);
assert.equal(rankStage(fifth, { scoped: false, lambda: 2 }).residual, 0);
assert.equal(rankStage(fifth).latency, 2);
assert.equal(rankStage(fifth, { scoped: false, lambda: 2 }).latency, 6);
assert.equal(sizeUnits().units, Math.min(1000 / 1, Math.floor(30 / 2.5), 200));
assert.equal(sizeUnits({ budget: 4 }).units, 4);
assert.equal(sizeUnits({ overhead: 0.6 }).units, 0);
assert.equal(sizeUnits({ overhead: 0.5 }).units, 12);
assert.deepEqual(guardStream().map(tick => tick.hits), [0, 0, 1, 1, 2, 3]);
assert.equal(guardStream().findIndex(tick => tick.action === 'ABORT'), 5);
assert.equal(M13_STREAM.findIndex(tick => tick.degraded), 0);

// A leaf starts at probability 1/2. Independent counts give its regularized update.
const leaf = labels => (labels.reduce((sum, label) => sum + label, 0) - labels.length / 2) / (1 + labels.length / 4);
const eligible = M13_EPISODES.filter(row => !row.hostError);
const cleanLedger = repairLedger();
const brokenLedger = repairLedger(M13_EPISODES, { trainAll: true });
assert.equal(cleanLedger.trainingCount, 3);
assert.equal(cleanLedger.leafWeight, leaf(eligible.map(row => row.label)));
assert.deepEqual(cleanLedger.defects['router:SERIALIZATION'], {count: 2, caseIds: ['retry-1', 'retry-2']});
assert.equal(brokenLedger.trainingCount, 5);
assert.equal(brokenLedger.leafWeight, leaf(M13_EPISODES.map(row => row.label)));
assert.ok(cleanLedger.leafWeight > 0 && brokenLedger.leafWeight < 0);
const before = { workerCount: 4, timeoutMs: 100 };
const after = { ...before, workerCount: 8 };
assert.equal(checkRepair(before, after).code, 'STALE_COUPLED_PARAMETER');
assert.equal(checkRepair(before, after, ['timeoutMs']).valid, true);
assert.equal(checkRepair(before, { workerCount: 8 }, ['timeoutMs']).valid, false);

const hist = compareHist();
assert.deepEqual(hist.parent.map(bin => bin.count), [2, 2, 2]);
assert.deepEqual(hist.left.map(bin => bin.count), [1, 1, 0]);
assert.deepEqual(hist.right.map(bin => bin.count), [1, 1, 2]);
assert.deepEqual(hist.right, hist.direct);
assert.ok(hist.match && hist.rowsSaved === 4 && hist.smallerSide === 'left');
const flipped = M13_ROWS.map(row => ({ ...row, side: row.side === 'left' ? 'right' : 'left' }));
const swapped = compareHist(flipped);
assert.equal(swapped.smallerSide, 'right');
assert.deepEqual(swapped.left, hist.right);
assert.deepEqual(swapped.left, swapped.direct);

for (const [id, folds, salt] of [['cluster-alpha', 5, 'workshop-v5'], ['node-π-east', 7, 'workshop-v5'], [42, 3, 'test']]) {
  const digest = createHash('sha256').update(`${salt}:${id}`, 'utf8').digest();
  const expected = Number(digest.readBigUInt64BE(0) % BigInt(folds));
  assert.equal(await groupFold(id, folds, salt), expected);
}
const lesson13 = readFileSync(join(ROOT, 'lessons', '13.md'), 'utf8');
check(/1 of 5|1\/5/i.test(lesson13), 'Lesson 13 needs its verified five-cluster result.');
console.log('PASS M13 numeric claims re-derived: 1 of 5 scalar failures, 12 slots, three corroborated hits, opposite leaf signs, three sibling bins and reproducible SHA-256 folds.');

// Act IV — check each headline against independent arithmetic or a full replay.
import * as cloud from '../model-act4.mjs';

const needed = cloud.M14_RECORDS.filter(row => row.neededScaleUp);
assert.equal(needed.length, 50);
assert.equal(needed.filter(row => row.cooldown).length / needed.length, 0.04);
const audit = cloud.auditAutoscalerPreflight(cloud.M14_RECORDS, cloud.M14_RULES);
assert.deepEqual(audit.splitBursts, ['burst-50']);
assert.deepEqual(audit.leaked, ['postScaleCpuPct']);
assert.deepEqual(cloud.M14_BUCKETS, { 'quiet,short': [0, 20], 'busy,long': [4, 80], 'full,long': [46, 0] });
assert.deepEqual(cloud.M14_SPLIT, {
  'quiet,short': [0, 20], 'busy,long,low': [0, 72], 'busy,long,high': [4, 8], 'full,long': [46, 0],
});

// Exhaust subsets and try each remaining bucket as the one fractional choice.
function exhaustiveBounds(buckets, budget) {
  const pairs = Object.values(buckets);
  let lower = 0;
  let upper = 0;
  for (let mask = 0; mask < 2 ** pairs.length; mask++) {
    const chosen = (_, i) => mask & (1 << i);
    const taken = pairs.filter(chosen);
    const left = budget - taken.reduce((n, [loss]) => n + loss, 0);
    if (left < 0) continue;
    const whole = taken.reduce((n, [, gain]) => n + gain, 0);
    const extra = pairs.map(([loss, gain], i) =>
      chosen(null, i) || loss <= left ? 0 : Math.floor(gain * left / loss));
    lower = Math.max(lower, whole);
    upper = Math.max(upper, whole + Math.max(...extra));
  }
  return { lower, upper };
}
for (const buckets of [cloud.M14_BUCKETS, cloud.M14_SPLIT, { A: [3, 12], B: [2, 7], C: [2, 7] }]) {
  for (const budget of [0, 1, 2, 3, 4, 7, 50]) {
    const { lower, upper } = cloud.boundAutoscalerFilter(buckets, budget, 90);
    assert.deepEqual({ lower, upper }, exhaustiveBounds(buckets, budget));
  }
}
assert.deepEqual(exhaustiveBounds(cloud.M14_BUCKETS, 1), { lower: 20, upper: 40 });
assert.deepEqual(exhaustiveBounds(cloud.M14_SPLIT, 1), { lower: 92, upper: 94 });
assert.throws(() => cloud.boundAutoscalerFilter({ x: [-1, 4] }, 2, 0));
console.log('PASS M14: 2/50 vetoes, exhaustive bounds 20/40 and 92/94 with one miss.');

for (const releaseOnInfeasible of [false, true]) {
  const claim = cloud.claimScalingDag(cloud.M15_NODES, cloud.M15_CLAIMERS, { releaseOnInfeasible });
  assert.equal(claim.completedBatches / claim.totalBatches, Number(releaseOnInfeasible));
}
const { M15_EPISODES, scaleDownIdle, reserveBurstHeadroom, auditRuleOrder } = cloud;
const pair = auditRuleOrder(M15_EPISODES, reserveBurstHeadroom, scaleDownIdle);
assert.deepEqual([pair.soloA, pair.soloB, pair.ab, pair.ba].map(r => r.replicas[0]), [6, 1, 1, 6]);
assert.deepEqual(pair.codes, ['ORDER_ASYMMETRY']);
assert.deepEqual(pair.recommendedOrder, ['scaleDownIdle', 'reserveBurstHeadroom']);
const conditional = s => s.replicas >= 2 ? reserveBurstHeadroom(s) : s;
assert.ok(auditRuleOrder(M15_EPISODES, scaleDownIdle, conditional).codes.includes('UPSTREAM_RULE_STARVATION'));
const draft = cloud.quarantineScalingPlan(cloud.M15_STEPS);
assert.deepEqual(draft.cards.map(c => c.failedGates), [['capacityOk'], ['dryRunOk']]);
assert.equal(draft.reductionPct, 100 * (2 * 4 - 2) / (2 * 4));
assert.equal(cloud.quarantineScalingPlan(cloud.M15_STEPS, { cardCost: 4 }).reductionPct, 0);
console.log('PASS M15: 0/1 to 1/1 batches, order and starvation replays, 75% lower edit burden.');

const { M16_SNAPSHOTS, replayColdStartDropout, queuePolicy, M16_SERVICES, reconcileFleetState } = cloud;
const alternate = M16_SNAPSHOTS.map((s, i) => i ? s : { ...s, queue: 49 });
assert.equal(replayColdStartDropout(queuePolicy, alternate).code, 'SILENT_COLD_START_SUPPRESSION');
const touched = [];
const snapshot = M16_SERVICES.map(row => ({
  ...row, get readbackHash() { touched.push(row.id); return row.desiredHash; },
}));
const plan = reconcileFleetState(snapshot);
assert.equal(snapshot.length, 64);
assert.deepEqual(touched, ['router']);
assert.deepEqual(plan.writes, touched);
assert.equal(plan.dirtyReads, touched.length);
assert.equal(plan.indexReads, 1);
assert.equal(M16_SERVICES[0].liveHash, 'r20');
assert.ok(plan.converged);
const second = reconcileFleetState(M16_SERVICES.map(row => plan.writes.includes(row.id)
  ? { ...row, lastAppliedHash: row.desiredHash, liveHash: row.desiredHash } : row));
assert.deepEqual(second.writes, []);
assert.equal(second.dirtyReads, 0);
console.log('PASS M16: suppression at 49, one of 64 services read back, zero further writes.');

// Count oracle invocations outside the algorithm. Compare every ID with a
// separate full run, then import and execute the emitted module without a file.
for (const [catalog, calls, passing] of [[cloud.M17_CATALOG, 10, 112], [cloud.M17_SMALL_POOLS, 5, 0]]) {
  const visited = [];
  const screen = cloud.screenSkuCatalog(catalog, row => {
    visited.push(row.id);
    return cloud.loadTestOracle(row);
  });
  assert.equal(visited.length, calls);
  assert.equal(screen.oracleCalls, calls);
  if (catalog === cloud.M17_CATALOG) {
    assert.equal(screen.quotient.length, 30);
    assert.deepEqual(visited.map(id => Number(id.split('-')[1])), [14, 0, 7, 10, 8, 14, 0, 7, 10, 8]);
  }
  const code = cloud.compileSkuDominanceModule(screen.quotient);
  const bytes = Buffer.byteLength(code);
  assert.ok(bytes < 15360);
  const { acceptsSku } = await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));
  assert.equal(acceptsSku({ ...catalog[0], cpuArch: 'unseen' }), null);
  for (const row of catalog) {
    const expected = cloud.loadTestOracle(row);
    assert.equal(screen.results[row.id], expected);
    assert.equal(acceptsSku(row), expected);
  }
  assert.equal(catalog.filter(cloud.loadTestOracle).length, passing);
  console.log(`PASS M17: ${catalog.length}/${catalog.length} match full replay and compiled module, ${calls} probes, ${passing} pass, ${bytes} bytes.`);
}

for (const maxReads of [1, 2, 3, 7, 11]) {
  const reads = Array.from({ length: maxReads + 1 }, (_, i) => cloud.M17_READS[i % 2]);
  const wear = cloud.evaluateHoldoutWear(reads, { ...cloud.M17_CONFIG, maxReads });
  const sum = wear.receipts.reduce((s, item) => s + item.allocatedAlpha, 0);
  assert.equal(wear.receipts.length, maxReads);
  assert.ok(sum <= 0.05 && Math.abs(sum - 0.05) < 1e-12);
  assert.equal(wear.spentAlpha, sum);
}
const wear = cloud.evaluateHoldoutWear(cloud.M17_READS, cloud.M17_CONFIG);
assert.deepEqual(wear.receipts.map(r => [r.allocatedAlpha, r.reportedDelta, r.thresholdoutMasked]),
  [[0.025, 5, true], [0.025, 1, false]]);
assert.equal(wear.status, 'WORN_OUT_ROTATE_COHORT');
assert.equal(wear.bundleCode, 'UNVERIFIED_COMPOSITE_BUNDLE');
console.log('PASS M17: masked 5 and revealed 1, alpha capped at 0.05, joint release blocked.');

// No fetch after retirement, including lazy sources. A decimal boundary
// still masks, while a genuine excess reveals the outage result.
const guarded = [...cloud.M17_READS];
Object.defineProperty(guarded, 2, { get() { throw new Error('A retired cohort was read.'); } });
assert.deepEqual(cloud.evaluateHoldoutWear(guarded, cloud.M17_CONFIG), wear);
const decimals = cloud.evaluateHoldoutWear([0.4, 0.4001].map(holdoutDelta =>
  ({ rules: ['idle'], devDelta: 0.3, holdoutDelta })), { ...cloud.M17_CONFIG, tolerance: 0.1 });
assert.deepEqual(decimals.receipts.map(r => r.reportedDelta), [0.3, 0.4001]);

// Act V — independently re-derive finite-cell X-Ray, pipeline ceilings, 4-target proof bundle, and BigInt Fisher tail.
import * as act5 from '../model-act5.mjs';

const xray = act5.xrayAndRepairPolicy();
assert.equal(xray.totalCells, 18);
assert.deepEqual(xray.domains, [[1, 2, 4], [49, 50, 80], [false, true]]);
assert.deepEqual(xray.deadBranches, ['b_dead_shadow']);
assert.equal(xray.cliffs.length, 1);
assert.equal(xray.repairedCliffs.length, 0);
assert.equal(xray.repairedCells, 1);

// Exhaustively sweep 1,818 raw integer inputs (priority 0..8 x queueLoad 0..100 x boolean)
// and confirm every raw input matches its canonical equivalence cell and never hits b_dead_shadow.
const seenRawBranches = new Set();
for (let p = 0; p <= 8; p++) {
  const b0 = (p >= 2 ? 1 : 0) + (p >= 4 ? 1 : 0);
  for (let q = 0; q <= 100; q++) {
    const b1 = (q >= 50 ? 1 : 0) + (q >= 80 ? 1 : 0);
    for (const idemp of [false, true]) {
      const b2 = idemp ? 1 : 0;
      const rawOut = act5.legacyWebhookPolicy({ priority: p, queueLoad: q, idempotent: idemp });
      seenRawBranches.add(rawOut.branch);
      const cellRow = xray.table.find(r => r.coords[0] === b0 && r.coords[1] === b1 && r.coords[2] === b2);
      assert.equal(rawOut.action, cellRow.originalAction);
    }
  }
}
assert.equal(seenRawBranches.has('b_dead_shadow'), false);
console.log('PASS M18: 1,818 raw inputs match 18 equivalence cells, b_dead_shadow unreachable, 1 cliff repaired to 0.');

// Independent bucket-plurality re-derivation for M19.
function manualPlurality(rows, fields) {
  const groupedRows = Map.groupBy(rows, r => JSON.stringify(fields.map(f => r[f])));
  let sum = 0;
  for (const bucket of groupedRows.values()) {
    const counts = Map.groupBy(bucket, r => r.outcome);
    sum += Math.max(...[...counts.values()].map(arr => arr.length));
  }
  return { buckets: groupedRows.size, maxCorrect: sum };
}
assert.deepEqual(manualPlurality(act5.M19_EPISODES, ['deliveryId', 'tier', 'queueBand', 'httpCode']), { buckets: 24, maxCorrect: 24 });
assert.deepEqual(manualPlurality(act5.M19_EPISODES, ['tier', 'queueBand', 'httpCode']), { buckets: 12, maxCorrect: 23 });
assert.deepEqual(manualPlurality(act5.M19_EPISODES, ['tier', 'queueBand', 'statusFamily']), { buckets: 8, maxCorrect: 15 });
assert.deepEqual(manualPlurality(act5.M19_EPISODES, ['queueBand', 'statusFamily']), { buckets: 4, maxCorrect: 15 });
const ceiling = act5.diagnosePipelineCeiling();
assert.deepEqual(ceiling.quarantined, ['deliveryId']);
assert.equal(ceiling.bottleneckStage, 'router');
assert.equal(ceiling.rescueField, 'httpCode');
assert.equal(ceiling.rescuedCorrect, 23);
console.log('PASS M19: deliveryId quarantined (24/24 singletons), 23/24 -> 15/24 (62.5%) router drop and 23/24 httpCode rescue verified.');

// Independent SHA-256 parity, 3/3 mutant kills, C99 trigraph absence, and dynamic ESM execution of compiled .mjs target.
for (const probe of ['', 'guard??/v12', 'tenant-π-42']) {
  assert.equal(act5.sha256Hex(probe), createHash('sha256').update(probe, 'utf8').digest('hex'));
}
const bundle = act5.compileProofBundle(xray);
assert.equal(bundle.under15Kb, true);
assert.equal(bundle.c99TrigraphSafe, true);
assert.equal(bundle.targets.c.includes('??/'), false);
assert.equal(bundle.certificate.mutantsKilled, 3);
for (const [k, src] of Object.entries(bundle.targets)) {
  const bytes = Buffer.byteLength(src, 'utf8');
  assert.equal(bundle.byteSizes[k], bytes);
  assert.ok(bytes < 15360);
  assert.equal(bundle.certificate.hashes[k], createHash('sha256').update(src, 'utf8').digest('hex'));
}
const { decideEdge } = await import('data:text/javascript;base64,' + Buffer.from(bundle.targets.mjs).toString('base64'));
for (const cell of xray.table) {
  assert.deepEqual(decideEdge(cell.state), { action: cell.action, oodAlert: false });
}
assert.equal(decideEdge({ priority: 4, queueLoad: 135, idempotent: true }).oodAlert, true);
assert.equal(decideEdge({ priority: -1, queueLoad: 50, idempotent: false }).oodAlert, true);
console.log(`PASS M20: 3/3 mutants killed, 4 targets < 15 KB, ??/ absent, compiled .mjs matches all 18 cells + OOD alerts.`);

// Exact BigInt combinatorial hypergeometric check for Fisher upper-tail p(40, 1, 20, 7) and SHA-256 cohort sealing.
function chooseBig(n, k) {
  if (k < 0 || k > n) return 0n;
  let res = 1n;
  const m = Math.min(k, n - k);
  for (let i = 1; i <= m; i++) {
    res = (res * BigInt(n - m + i)) / BigInt(i);
  }
  return res;
}
const totalBad = 1 + 7;
const totalGood = (40 + 20) - totalBad;
const denomBig = chooseBig(60, 20);
let numerBig = 0n;
for (let k = 7; k <= 8; k++) {
  numerBig += chooseBig(totalBad, k) * chooseBig(totalGood, 20 - k);
}
const exactFisherP = Number((numerBig * 10n ** 15n) / denomBig) / 1e15;
const modelFisherP = act5.fisherUpperTailP(40, 1, 20, 7);
assert.ok(Math.abs(modelFisherP - exactFisherP) < 1e-12);
assert.ok(modelFisherP < 0.01 && Math.abs(modelFisherP - 0.001261136446) < 1e-9);

for (const tenantId of ['tenant-acme', 'tenant-bravo', 'tenant-charlie', 'tenant-delta']) {
  const digest = createHash('sha256').update(`evaporate-v12:${tenantId}`, 'utf8').digest();
  const expectedCohort = digest.readUInt32BE(0) % 4 === 0 ? 'sealed_holdout' : 'open_train';
  assert.equal(act5.sealTenantCohort(tenantId), expectedCohort);
}
const evap = act5.runEvaporateLifecycle();
assert.equal(evap.promotedRung, 'depth2_tree');
assert.equal(evap.localShareBeforeDrift, 0.85);
assert.equal(evap.activeMode, 'DRIFT_REVERT_TO_TEACHER');
console.log(`PASS M21: exact BigInt hypergeometric p=${exactFisherP.toFixed(6)} matches lgamma (${modelFisherP.toFixed(6)}), depth2_tree reverts on drift.`);
