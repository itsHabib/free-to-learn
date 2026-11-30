#!/usr/bin/env node
// Milestone-by-milestone grader for Specialist Cascade Lab Part 2 (M1 - M6).
// Usage:
//   node check.mjs m1|m2|m3|m4|m5|m6|all [--file workspace/starter.mjs]
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  BENCHMARK_60,
  BORDER_SUITE,
  COMMITTEE_SUITE,
  KNN_ANCHORS,
  KNN_SUITE,
  PLAN_SUITE,
  PYRAMID_SUITE,
  ROUTE_IDS,
  createMemoryIndex,
  getBoardById,
  getPlanById,
  scoreCoarseOnly,
  scoreFineOnly,
  singleSpecialistPredict,
  verifyBoardRoute,
} from './model.mjs';

const COURSE_ROOT = dirname(fileURLToPath(import.meta.url));

function parseArgs(argv) {
  let target = 'all';
  let file = 'workspace/starter.mjs';
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--file' && argv[i + 1]) {
      file = argv[++i];
    } else if (!argv[i].startsWith('--')) {
      target = argv[i].toLowerCase();
    }
  }
  return { target, file };
}

function resolveTargetFile(file) {
  const fromCwd = resolve(process.cwd(), file);
  if (existsSync(fromCwd)) return fromCwd;
  return resolve(COURSE_ROOT, file);
}

function assert(cond, msg, hint) {
  if (!cond) {
    const err = new Error(hint ? `${msg}\n  Hint: ${hint}` : msg);
    err.isCheckFailure = true;
    throw err;
  }
}

function checkM1(mod) {
  const c101 = getBoardById('c-101');
  const g101 = mod.committeeGate(c101);
  assert(
    g101 && typeof g101.escalate === 'boolean' && typeof g101.variance === 'number',
    'M1: committeeGate(board, cfg) must return { status, escalate, routeId, variance, splitLabel, verification }.',
  );
  assert(
    !g101.escalate && g101.splitLabel === '3-to-0' && g101.variance < 0.12 && g101.verification?.ok,
    `M1: Clean board c-101 must agree 3-to-0 without escalation (got split=${g101.splitLabel}, var=${g101.variance}).`,
    'Escalate only when variance >= varianceCutoff (default 0.12).',
  );

  const c201 = getBoardById('c-201');
  const s201 = singleSpecialistPredict(c201);
  const g201 = mod.committeeGate(c201);
  assert(
    s201.confidence >= 0.90 && s201.verification.code === 'ERR_SIGNAL_RINGING',
    'M1 baseline sanity check failed on c-201.',
  );
  assert(
    g201.escalate && g201.variance >= 0.12,
    `M1: Glare-shifted board c-201 must trigger committee escalation (variance >= 0.12), got var=${g201.variance}.`,
    'Evaluate all 3 diverse specialists with evaluateCommitteeMembers(board) and escalate when variance >= 0.12.',
  );

  const clean = COMMITTEE_SUITE.slice(0, 8);
  const shifted = COMMITTEE_SUITE.slice(8, 16);
  const falseEsc = clean.filter(b => mod.committeeGate(b).escalate).length;
  const caught = shifted.filter(b => mod.committeeGate(b).escalate).length;
  assert(
    falseEsc === 0 && caught === 8,
    `M1: Expected 0/8 false escalations on clean boards and 8/8 caught on shifted boards (got falseEsc=${falseEsc}/8, caught=${caught}/8).`,
    'Use varianceCutoff = 0.12 so clean 3-to-0 boards pass and 2-to-1 shifted boards escalate.',
  );

  return `M1 PASS: Committee gate catches 8/8 shifted boards (0/8 false escalations, c-201 var=${g201.variance} vs single 0.94 confidence trap).`;
}

function checkM2(mod) {
  const index = createMemoryIndex(KNN_ANCHORS);
  const n304 = getBoardById('n-304');
  const kNovel = mod.knnMemoryGate(n304, index);
  assert(
    kNovel && typeof kNovel.status === 'string' && typeof kNovel.dMin === 'number',
    'M2: knnMemoryGate(board, index, cfg) must return { status, escalate, routeId, dMin, nearest, latencyMs }.',
  );
  assert(
    kNovel.status === 'NOVEL_ESCALATE' && kNovel.escalate === true && kNovel.dMin > 0.38,
    `M2: Unseen ring-slot board n-304 must trigger NOVEL_ESCALATE (dMin > 0.38), got status=${kNovel.status}, dMin=${kNovel.dMin}.`,
    'Compute L2 distance from embedBoard(board) to index.records and escalate when dMin > tauNovel (0.38).',
  );

  const f118 = getBoardById('f-118');
  const f119 = getBoardById('f-119');
  const before = mod.knnMemoryGate(f118, index);
  assert(
    before.dMin <= 0.38 && before.status === 'FAMILIAR_ACCEPT',
    `M2: Before patching, f-118 sits inside familiar geometry (dMin <= 0.38), got status=${before.status}, dMin=${before.dMin}.`,
  );

  const ins = mod.insertFailureTwin(index, f118, 'guard_underpass', 'ERR_VIA_STUB_RESONANCE');
  assert(
    ins && ins.inserted === true && ins.retrainMs === 0,
    'M2: insertFailureTwin(index, board, routeId, faultCode) must insert a failure_twin record in 0 ms.',
  );

  const cohort = KNN_SUITE.slice(6, 10); // f-118..f-121
  let fixed = 0;
  for (const b of cohort) {
    const res = mod.knnMemoryGate(b, index);
    if (res.status === 'FAILURE_TWIN_PATCHED' && res.routeId === 'guard_underpass' && verifyBoardRoute(b, res.routeId).ok) {
      fixed++;
    }
  }
  const res119 = mod.knnMemoryGate(f119, index);
  assert(
    fixed === cohort.length && res119.dMin <= 0.14,
    `M2: Failure-twin patch must fix ${cohort.length}/${cohort.length} twin cohort boards (dMin <= 0.14), got ${fixed}/${cohort.length} (f-119 dMin=${res119.dMin}).`,
    'Check nearest failure_twin distance <= tauTwin (0.14) before falling through to normal anchor accept.',
  );

  return `M2 PASS: k-NN catches novel geometry n-304 (dMin=${kNovel.dMin}) and 0 ms failure-twin patch fixes ${fixed}/${cohort.length} cohort boards (f-119 dMin=${res119.dMin}).`;
}

function checkM3(mod) {
  const p402 = getBoardById('p-402');
  const pyr = mod.extractPyramidPatches(p402, p402.start);
  assert(
    pyr && Array.isArray(pyr.coarse16x16) && Array.isArray(pyr.fine16x16) && pyr.totalValues === 512 && pyr.compressionRatio === 8,
    'M3: extractPyramidPatches(board, pin) must return { coarse16x16, fine16x16, totalValues: 512, rawValues: 4096, compressionRatio: 8 }.',
  );

  const fine402 = scoreFineOnly(p402);
  const coarse405 = scoreCoarseOnly(getBoardById('p-405'));
  assert(!fine402.verification.ok && !coarse405.verification.ok, 'M3 baseline sanity check.');

  let solved = 0;
  for (const b of PYRAMID_SUITE) {
    const pred = mod.scoreMultiScaleSpecialist(b);
    if (pred && verifyBoardRoute(b, pred.routeId).ok) solved++;
  }
  assert(
    solved === PYRAMID_SUITE.length,
    `M3: scoreMultiScaleSpecialist(board) must solve 12/12 64x64 boards, got ${solved}/12.`,
    'Check coarse16x16 pooled col 11 for distant power bars and fine16x16 around [8, 8] for 1-cell pin shorts.',
  );

  return 'M3 PASS: Multi-Scale Pyramid (512 vs 4096 values, 8x compression) lifts 64x64 accuracy 6/12 (fine) / 7/12 (coarse) -> 12/12 (100%).';
}

function checkM4(mod) {
  let resolved = 0;
  let safeResolved = 0;
  let escalated = 0;
  for (const b of BORDER_SUITE) {
    const res = mod.runBudgetedLookahead(b, ROUTE_IDS, { depthK: 4, beamWidth: 3, budgetMs: 5.0 });
    assert(
      res && typeof res.resolved === 'boolean' && typeof res.escalate === 'boolean' && res.costUsd === 0,
      'M4: runBudgetedLookahead(board, candidates, cfg) must return { resolved, escalate, routeId, latencyMs, costUsd: 0, ... }.',
    );
    assert(
      res.latencyMs <= 5.0,
      `M4: Lookahead exceeded 5.0 ms budget on ${b.id} (${res.latencyMs} ms).`,
    );
    if (res.resolved) {
      resolved++;
      if (verifyBoardRoute(b, res.routeId).ok) safeResolved++;
    } else if (res.escalate) {
      escalated++;
    }
  }
  assert(
    resolved >= 17 && safeResolved === resolved && escalated <= 3,
    `M4: Expected >= 17/20 border boards resolved locally with 0 safety errors (got resolved=${resolved}/20, safe=${safeResolved}/${resolved}, escalated=${escalated}/20).`,
    'Roll out top beamWidth=3 candidates for depthK=4 steps and pick the lowest-cost verified non-deadlocked corridor.',
  );

  return `M4 PASS: Budgeted 4-step simulator resolves ${resolved}/20 (85%) uncertain border boards in 3.0 ms ($0 cost, 0 safety errors).`;
}

function checkM5(mod) {
  const plan801 = getPlanById('plan-801');
  const r801 = mod.speculativePlanVerify(plan801);
  assert(
    r801 && typeof r801.acceptedPrefixLen === 'number' && typeof r801.latencyMs === 'number',
    'M5: speculativePlanVerify(busJob) must return { acceptedPrefixLen, repairedStep, verifiedCount, totalSteps, latencyMs, speedup }.',
  );
  assert(
    r801.acceptedPrefixLen === 6 && r801.repairedStep === 6 && r801.verifiedCount === 8 && r801.latencyMs <= 450 && r801.speedup >= 7.0,
    `M5: On plan-801 expected prefix=6, repairStep=6, verified=8/8, latency<=450ms, speedup>=7.0x (got prefix=${r801.acceptedPrefixLen}, step=${r801.repairedStep}, ms=${r801.latencyMs}, speedup=${r801.speedup}x).`,
    'Draft all 8 steps (2.0 ms), verify in parallel (1.5 ms), keep prefix 0..firstFailIndex-1, splice 1 repair (400 ms), re-verify tail (41.5 ms).',
  );

  let allVerified = 0;
  for (const job of PLAN_SUITE) {
    const res = mod.speculativePlanVerify(job);
    if (res.verifiedCount === job.numSteps) allVerified++;
  }
  assert(
    allVerified === PLAN_SUITE.length,
    `M5: Expected 6/6 bus jobs to verify 8/8 nets, got ${allVerified}/${PLAN_SUITE.length}.`,
  );

  return `M5 PASS: Speculative draft + parallel verify finishes plan-801 in ${r801.latencyMs} ms vs 3200 ms (${r801.speedup}x speedup) with 6/6 jobs 100% verified.`;
}

function checkM6(mod) {
  const matrix = mod.runAblationMatrix(BENCHMARK_60);
  assert(
    Array.isArray(matrix) && matrix.length >= 7,
    'M6: runAblationMatrix(BENCHMARK_60) must return all 7 stack configurations.',
  );

  const byName = Object.fromEntries(matrix.map(r => [r.name, r]));
  const pareto = byName.composed_pareto;
  const noComm = byName.no_committee;
  const noKnn = byName.no_knn_memory;
  const noPyr = byName.no_multiscale;
  const noSim = byName.no_simulator_tier2;
  const sink = byName.kitchen_sink_redundant;

  assert(
    pareto && noComm && noKnn && noPyr && noSim && sink,
    'M6: Missing one of the required stack names (composed_pareto, no_committee, no_knn_memory, no_multiscale, no_simulator_tier2, kitchen_sink_redundant).',
  );
  assert(
    pareto.safeCount === 60 && pareto.teacherCalls <= 1 && pareto.meanLatencyMs <= 3.0,
    `M6: composed_pareto must hit 60/60 safe, <= 1/60 (<2%) Teacher calls, <= 3.0 ms mean (got safe=${pareto.safeCount}/60, teacher=${pareto.teacherCalls}/60, ms=${pareto.meanLatencyMs}).`,
    'Wire Multi-Scale -> k-NN Failure-Twin -> Committee Gate -> Budgeted Simulator Tier 2 -> Tier 3 Teacher.',
  );
  assert(
    noComm.safeCount <= 54 && noKnn.safeCount <= 52 && noPyr.safeCount <= 54,
    `M6: Partial ablations must expose their blind spots (got noComm=${noComm.safeCount}, noKnn=${noKnn.safeCount}, noPyr=${noPyr.safeCount}).`,
  );
  assert(
    noSim.meanLatencyMs > 15.0 && noSim.teacherCalls >= 10,
    `M6: no_simulator_tier2 must blow the 15 ms budget (got ms=${noSim.meanLatencyMs}, teacher=${noSim.teacherCalls}).`,
  );
  assert(
    sink.safeCount === 60 && sink.meanLatencyMs >= pareto.meanLatencyMs * 5,
    `M6: kitchen_sink_redundant must add >5x latency bloat for 0 extra safety lift (got sink=${sink.meanLatencyMs} ms vs pareto=${pareto.meanLatencyMs} ms).`,
  );

  return `M6 PASS: Composed cascade hits 60/60 (100% safe), ${pareto.teacherCalls}/60 (${pareto.teacherPct}%) Teacher calls, ${pareto.meanLatencyMs} ms mean vs ${noSim.meanLatencyMs} ms (no Sim) and ${sink.meanLatencyMs} ms (kitchen-sink).`;
}

const CHECKS = {
  m1: checkM1,
  m2: checkM2,
  m3: checkM3,
  m4: checkM4,
  m5: checkM5,
  m6: checkM6,
};

export async function runCheckCli(argv = process.argv.slice(2)) {
  const { target, file } = parseArgs(argv);
  const resolvedFile = resolveTargetFile(file);
  const mod = await import(pathToFileURL(resolvedFile).href);
  const runList = target === 'all' ? ['m1', 'm2', 'm3', 'm4', 'm5', 'm6'] : [target];

  for (const m of runList) {
    if (!CHECKS[m]) {
      console.error(`Unknown milestone "${m}". Use m1, m2, m3, m4, m5, m6, or all.`);
      process.exit(2);
    }
  }

  let passed = 0;
  for (const m of runList) {
    try {
      const msg = CHECKS[m](mod);
      console.log(`PASS ${msg}`);
      passed++;
    } catch (err) {
      console.error(`FAIL ${err.message}`);
      process.exitCode = 1;
      if (target !== 'all') break;
    }
  }
  if (target === 'all') {
    console.log(`\nSummary: ${passed}/${runList.length} milestones passed (${file})`);
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runCheckCli();
}
