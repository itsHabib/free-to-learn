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
