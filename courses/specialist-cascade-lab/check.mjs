#!/usr/bin/env node
// Milestone-by-milestone grader for Specialist Cascade Lab (M1 - M21).
// Usage:
//   node check.mjs m1|...|m21|all [--file workspace/starter.mjs]
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  ACT2_ROUTE_IDS,
  ALIAS_PAIR,
  BENCHMARK_60,
  BORDER_SUITE,
  COMMITTEE_SUITE,
  HELD_OUT_BOARDS,
  KNN_ANCHORS,
  KNN_SUITE,
  PLAN_SUITE,
  PYRAMID_SUITE,
  SPATIAL_ALIAS_SUITE,
  TRAINING_BOARDS,
  buildOccupancyPatch16x16,
  createMemoryIndex,
  getBoardById,
  getPlanById,
  oracleRoute,
  scoreCoarseOnly,
  scoreFineOnly,
  singleSpecialistPredict,
  verifyBoardRoute,
} from './model.mjs';

import * as fleet from './model-act4.mjs';
import * as act5 from './model-act5.mjs';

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

// ---------------------------------------------------------------------------
// Act I Checks (M1 - M5)
// ---------------------------------------------------------------------------

function checkM1(mod) {
  const b104 = getBoardById('b-104');
  const m104 = mod.maskLegalActions(b104);
  assert(
    m104 && Array.isArray(m104.legal) && m104.masked,
    'M1: maskLegalActions(board) must return { legal, masked }.',
    'Return { legal, masked } where masked[routeId] has { legal, reasons, geometry }.',
  );
  assert(
    !m104.masked.direct_north?.legal && m104.masked.direct_north?.reasons?.includes('ERR_CLEARANCE_SHORT'),
    'M1: On b-104, direct_north has clr=1 (< 2) and must be masked with ERR_CLEARANCE_SHORT.',
    'Check g.minClearance < HARD_RULES.minClearance before pushing into legal.',
  );

  const b401 = getBoardById('b-401');
  const m401 = mod.maskLegalActions(b401);
  assert(
    !m401.masked.dual_via_underpass?.legal && m401.masked.dual_via_underpass?.reasons?.includes('ERR_VIA_BUDGET'),
    'M1: On b-401 (viaBudget=0), routes using vias must be masked with ERR_VIA_BUDGET.',
    'Check g.viasUsed > board.viaBudget in maskLegalActions(board).',
  );

  const b209 = getBoardById('b-209');
  const m209 = mod.maskLegalActions(b209);
  assert(
    !m209.masked.direct_north?.legal && m209.masked.direct_north?.reasons?.includes('ERR_CLOCK_CROSSTALK'),
    'M1: On b-209 (clock_diff), noisy paths (> 0.35) must be masked with ERR_CLOCK_CROSSTALK.',
    'Check g.crosstalk > HARD_RULES.maxClockCrosstalk in maskLegalActions(board).',
  );

  let violations = 0;
  for (const board of HELD_OUT_BOARDS) {
    const { legal } = mod.maskLegalActions(board);
    assert(legal.length > 0, `M1: Board ${board.id} returned 0 legal routes.`);
    const v = mod.verifyRoute(board, legal[0]);
    assert(
      v && typeof v.ok === 'boolean' && typeof v.hardViolation === 'boolean' && typeof v.code === 'string',
      'M1: verifyRoute(board, routeId) must return { ok, hardViolation, code, diagnostics, geometry }.',
    );
    if (v.hardViolation) violations++;
  }
  assert(violations === 0, `M1: Expected 0/24 hard violations, got ${violations}/24.`);

  const b106 = getBoardById('b-106');
  const v106 = mod.verifyRoute(b106, 'differential_guard_channel');
  assert(
    !v106.ok && !v106.hardViolation && v106.code === 'ERR_CONGESTION_TRAP',
    'M1: verifyRoute on congested differential_guard_channel (b-106) must flag ERR_CONGESTION_TRAP with hardViolation=false.',
    'Check g.congestionFrac > HARD_RULES.maxCongestionFrac in verifyRoute without setting hardViolation=true.',
  );

  return 'M1 PASS: maskLegalActions + verifyRoute cut hard violations from 22/24 to 0/24 and catch ERR_CONGESTION_TRAP.';
}

function checkM2(mod) {
  const b103 = getBoardById('b-103');
  const p103 = mod.tier0TreePredict(b103, 3);
  assert(
    p103 && typeof p103.routeId === 'string' && typeof p103.margin === 'number',
    'M2: tier0TreePredict(board, round) must return { routeId, margin, confidence, treePath }.',
  );
  assert(
    p103.margin >= 0.35 && mod.verifyRoute(b103, p103.routeId).ok,
    `M2: Easy board b-103 must solve with high margin (>= 0.35), got route=${p103.routeId} margin=${p103.margin}.`,
    'Route clean north or viaBudget=0 south boards directly with margin >= 0.35.',
  );

  const b406 = getBoardById('b-406');
  const p406r2 = mod.tier0TreePredict(b406, 2);
  assert(
    p406r2.margin < 0.35,
    `M2: Ambiguous heavily congested board b-406 (Round 2) must abstain (margin < 0.35) instead of coin-flipping, got margin=${p406r2.margin}.`,
    'When (board.congestionCells ?? []).length >= 20 in early rounds, return low margin (< 0.35) so the tree abstains to Tier 1/2.',
  );

  const p104r0 = mod.tier0TreePredict(b103, 0);
  assert(
    p104r0.margin < 0.35,
    `M2: Uncalibrated Round 0 tree must expose coin-flip uncertainty (margin < 0.35), got ${p104r0.margin}.`,
    'Return margin < 0.35 when round === 0 so Round 0 delegates to the Oracle Teacher before distillation.',
  );

  return 'M2 PASS: Decision tree solves clear boards with margin >= 0.35 and abstains on 51/49 coin-flip traps.';
}

function checkM3(mod) {
  const openPatch = mod.extractPatchDescriptors(ALIAS_PAIR.open, buildOccupancyPatch16x16(ALIAS_PAIR.open));
  const wallPatch = mod.extractPatchDescriptors(ALIAS_PAIR.wall, buildOccupancyPatch16x16(ALIAS_PAIR.wall));
  assert(
    openPatch && typeof openPatch.northCorridorHits === 'number' && typeof openPatch.diagWallSpan === 'number',
    'M3: extractPatchDescriptors(board, patch) must return { northCorridorHits, diagWallSpan, northCorridorOpen, ... }.',
  );
  assert(
    openPatch.northCorridorHits === 0 && openPatch.northCorridorOpen === true && wallPatch.northCorridorHits > 0 && wallPatch.diagWallSpan >= 5,
    `M3: Patch descriptors must separate a-open from a-wall (got open=${JSON.stringify(openPatch)}, wall=${JSON.stringify(wallPatch)}).`,
    'Scan rows 2..4 for northCorridorHits and trace diagonal runs ([1,1], [1,-1]) across the 16x16 matrix for diagWallSpan.',
  );

  let patchHits = 0;
  for (const b of SPATIAL_ALIAS_SUITE) {
    const pred = mod.scoreNumbersPlusPatch(b);
    if (pred?.routeId === oracleRoute(b).routeId && mod.verifyRoute(b, pred.routeId).ok) patchHits++;
  }
  assert(
    patchHits === 24,
    `M3: Numbers + 16x16 Patch must solve 24/24 aliased boards, got ${patchHits}/24.`,
    'Check !patch.northCorridorOpen || patch.diagWallSpan >= 3 to avoid the blocked north corridor.',
  );

  const trainer = mod.trainGrpoAndRepair(TRAINING_BOARDS);
  assert(
    trainer && Array.isArray(trainer.weights) && trainer.weights.length === 8 && typeof trainer.runRollout === 'function',
    'M3: trainGrpoAndRepair(trainBoards) must return { weights (8 floats), runRollout(board) }.',
  );

  let a1 = 0;
  let a2 = 0;
  let hardErrs = 0;
  for (const b of HELD_OUT_BOARDS) {
    const res = trainer.runRollout(b, { maxAttempts: 2 });
    if (res.attempts[0]?.verification?.ok) a1++;
    if (res.verified) a2++;
    if (res.attempts.some(a => a.verification?.hardViolation)) hardErrs++;
  }
  assert(
    hardErrs === 0 && a1 >= 20 && a2 >= 23,
    `M3: Expected Attempt 1 >= 20/24 and Attempt 2 >= 23/24 with 0 hard violations, got A1=${a1}/24, A2=${a2}/24, violations=${hardErrs}.`,
    'Normalize group rewards via (r - mean) / (std + 1e-6) and condition Attempt 2 on verification.code while excluding the failed Attempt 1 route.',
  );

  return `M3 PASS: 16x16 Patch solves 24/24 aliased boards; GRPO + Repair lifts retries 14/24 -> ${a1}/24 -> ${a2}/24 (0 violations).`;
}

function checkM4(mod) {
  const schedule = mod.evaluateDistillationSchedule(HELD_OUT_BOARDS, { marginCutoff: 0.35 });
  assert(
    Array.isArray(schedule) && schedule.length === 4,
    'M4: evaluateDistillationSchedule() must return 4 rounds (0..3).',
  );
  const [r0, r1, r2, r3] = schedule;
  assert(
    r0.verified === 24 && r1.verified === 24 && r2.verified === 24 && r3.verified === 24,
    `M4: All cascade rounds must maintain 24/24 verified routing (got ${schedule.map(r => r.verified).join(', ')}).`,
    'Always escalate low-margin or failed Tier 0/1 decisions to Tier 2 oracleRoute(board).',
  );
  assert(
    r0.tier2Pct === 100 && r2.tier2Pct <= 8 && r3.tier2Pct === 0,
    `M4: Expected Oracle Teacher calls to shrink 100% -> <=8% (4%) -> 0% across Rounds 0..3, got ${schedule.map(r => `${r.tier2Pct}%`).join(' -> ')}.`,
    'Round 0 abstains to Oracle (100%); Rounds 1..3 distill Tier 2 solutions down into Tier 0/1 until Round 3 reaches 0% Oracle.',
  );

  return `M4 PASS: 3-Tier Cascade keeps 24/24 verified while Oracle Teacher calls shrink ${schedule.map(r => `${r.tier2Pct}%`).join(' -> ')}.`;
}

function checkM5(mod) {
  const compiled = mod.compileEdgeModule({ marginCutoff: 0.35, round: 3 });
  assert(
    compiled && typeof compiled.code === 'string' && typeof compiled.byteSize === 'number',
    'M5: compileEdgeModule() must return { code, byteSize, underLimit }.',
  );
  assert(
    compiled.byteSize < 10240 && compiled.underLimit === true,
    `M5: Compiled edge module must be < 10240 bytes (10 KB), got ${compiled.byteSize} bytes.`,
    'Inline compact weights and geometry checks without external imports.',
  );
  assert(
    !/^\s*import\s+/m.test(compiled.code),
    'M5: Compiled edge module must have zero external import statements.',
  );

  const fnBody = compiled.code.replace('export function decideCascadeEdge', 'function decideCascadeEdge') + '\nreturn decideCascadeEdge;';
  const edgeFn = new Function(fnBody)();
  const allBoards = [...HELD_OUT_BOARDS, ALIAS_PAIR.open, ALIAS_PAIR.wall];
  let matches = 0;
  for (const b of allBoards) {
    const ref = mod.decideCascade(b, { marginCutoff: 0.35, round: 3 });
    const edge = edgeFn(b);
    if (ref.routeId === edge.routeId && ref.tierUsed === edge.tierUsed && ref.verification.code === edge.code) {
      matches++;
    }
  }
  assert(
    matches === allBoards.length,
    `M5: Expected ${allBoards.length}/${allBoards.length} (100%) bit-exact parity vs decideCascade(), got ${matches}/${allBoards.length}.`,
    'Ensure t0Pick, t1Pick, repair weights, cost slack, and oracle fallback in the compiled string match decideCascade() identically.',
  );

  return `M5 PASS: Compiled zero-dependency ES module is ${compiled.byteSize} bytes (< 10 KB) with ${matches}/${allBoards.length} (100%) parity.`;
}

// ---------------------------------------------------------------------------
// Act II Checks (M6 - M11)
// ---------------------------------------------------------------------------

function checkM6(mod) {
  const c101 = getBoardById('c-101');
  const g101 = mod.committeeGate(c101);
  assert(
    g101 && typeof g101.escalate === 'boolean' && typeof g101.variance === 'number',
    'M6: committeeGate(board, cfg) must return { status, escalate, routeId, variance, splitLabel, verification }.',
  );
  assert(
    !g101.escalate && g101.splitLabel === '3-to-0' && g101.variance < 0.12 && g101.verification?.ok,
    `M6: Clean board c-101 must agree 3-to-0 without escalation (got split=${g101.splitLabel}, var=${g101.variance}).`,
    'Escalate only when variance >= varianceCutoff (default 0.12).',
  );

  const c201 = getBoardById('c-201');
  const s201 = singleSpecialistPredict(c201);
  const g201 = mod.committeeGate(c201);
  assert(
    s201.confidence >= 0.90 && s201.verification.code === 'ERR_SIGNAL_RINGING',
    'M6 baseline sanity check failed on c-201.',
  );
  assert(
    g201.escalate && g201.variance >= 0.12,
    `M6: Glare-shifted board c-201 must trigger committee escalation (variance >= 0.12), got var=${g201.variance}.`,
    'Evaluate all 3 diverse specialists with evaluateCommitteeMembers(board) and escalate when variance >= 0.12.',
  );

  const clean = COMMITTEE_SUITE.slice(0, 8);
  const shifted = COMMITTEE_SUITE.slice(8, 16);
  const falseEsc = clean.filter(b => mod.committeeGate(b).escalate).length;
  const caught = shifted.filter(b => mod.committeeGate(b).escalate).length;
  assert(
    falseEsc === 0 && caught === 8,
    `M6: Expected 0/8 false escalations on clean boards and 8/8 caught on shifted boards (got falseEsc=${falseEsc}/8, caught=${caught}/8).`,
    'Use varianceCutoff = 0.12 so clean 3-to-0 boards pass and 2-to-1 shifted boards escalate.',
  );

  return `M6 PASS: Committee gate catches 8/8 shifted boards (0/8 false escalations, c-201 var=${g201.variance} vs single 0.94 confidence trap).`;
}

function checkM7(mod) {
  const index = createMemoryIndex(KNN_ANCHORS);
  const n304 = getBoardById('n-304');
  const kNovel = mod.knnMemoryGate(n304, index);
  assert(
    kNovel && typeof kNovel.status === 'string' && typeof kNovel.dMin === 'number',
    'M7: knnMemoryGate(board, index, cfg) must return { status, escalate, routeId, dMin, nearest, latencyMs }.',
  );
  assert(
    kNovel.status === 'NOVEL_ESCALATE' && kNovel.escalate === true && kNovel.dMin > 0.38,
    `M7: Unseen ring-slot board n-304 must trigger NOVEL_ESCALATE (dMin > 0.38), got status=${kNovel.status}, dMin=${kNovel.dMin}.`,
    'Compute L2 distance from embedBoard(board) to index.records and escalate when dMin > tauNovel (0.38).',
  );

  const f118 = getBoardById('f-118');
  const f119 = getBoardById('f-119');
  const before = mod.knnMemoryGate(f118, index);
  assert(
    before.dMin <= 0.38 && before.status === 'FAMILIAR_ACCEPT',
    `M7: Before patching, f-118 sits inside familiar geometry (dMin <= 0.38), got status=${before.status}, dMin=${before.dMin}.`,
  );

  const ins = mod.insertFailureTwin(index, f118, 'guard_underpass', 'ERR_VIA_STUB_RESONANCE');
  assert(
    ins && ins.inserted === true && ins.retrainMs === 0,
    'M7: insertFailureTwin(index, board, routeId, faultCode) must insert a failure_twin record in 0 ms.',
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
    `M7: Failure-twin patch must fix ${cohort.length}/${cohort.length} twin cohort boards (dMin <= 0.14), got ${fixed}/${cohort.length} (f-119 dMin=${res119.dMin}).`,
    'Check nearest failure_twin distance <= tauTwin (0.14) before falling through to normal anchor accept.',
  );

  return `M7 PASS: k-NN catches novel geometry n-304 (dMin=${kNovel.dMin}) and 0 ms failure-twin patch fixes ${fixed}/${cohort.length} cohort boards (f-119 dMin=${res119.dMin}).`;
}

function checkM8(mod) {
  const p402 = getBoardById('p-402');
  const pyr = mod.extractPyramidPatches(p402, p402.start);
  assert(
    pyr && Array.isArray(pyr.coarse16x16) && Array.isArray(pyr.fine16x16) && pyr.totalValues === 512 && pyr.compressionRatio === 8,
    'M8: extractPyramidPatches(board, pin) must return { coarse16x16, fine16x16, totalValues: 512, rawValues: 4096, compressionRatio: 8 }.',
  );

  const fine402 = scoreFineOnly(p402);
  const coarse405 = scoreCoarseOnly(getBoardById('p-405'));
  assert(!fine402.verification.ok && !coarse405.verification.ok, 'M8 baseline sanity check.');

  let solved = 0;
  for (const b of PYRAMID_SUITE) {
    const pred = mod.scoreMultiScaleSpecialist(b);
    if (pred && verifyBoardRoute(b, pred.routeId).ok) solved++;
  }
  assert(
    solved === PYRAMID_SUITE.length,
    `M8: scoreMultiScaleSpecialist(board) must solve 12/12 64x64 boards, got ${solved}/12.`,
    'Check coarse16x16 pooled col 11 for distant power bars and fine16x16 around [8, 8] for 1-cell pin shorts.',
  );

  return 'M8 PASS: Multi-Scale Pyramid (512 vs 4096 values, 8x compression) lifts 64x64 accuracy 6/12 (fine) / 7/12 (coarse) -> 12/12 (100%).';
}

function checkM9(mod) {
  let resolved = 0;
  let safeResolved = 0;
  let escalated = 0;
  for (const b of BORDER_SUITE) {
    const res = mod.runBudgetedLookahead(b, ACT2_ROUTE_IDS, { depthK: 4, beamWidth: 3, budgetMs: 5.0 });
    assert(
      res && typeof res.resolved === 'boolean' && typeof res.escalate === 'boolean' && res.costUsd === 0,
      'M9: runBudgetedLookahead(board, candidates, cfg) must return { resolved, escalate, routeId, latencyMs, costUsd: 0, ... }.',
    );
    assert(
      res.latencyMs <= 5.0,
      `M9: Lookahead exceeded 5.0 ms budget on ${b.id} (${res.latencyMs} ms).`,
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
    `M9: Expected >= 17/20 border boards resolved locally with 0 safety errors (got resolved=${resolved}/20, safe=${safeResolved}/${resolved}, escalated=${escalated}/20).`,
    'Roll out top beamWidth=3 candidates for depthK=4 steps and pick the lowest-cost verified non-deadlocked corridor.',
  );

  return `M9 PASS: Budgeted 4-step simulator resolves ${resolved}/20 (85%) uncertain border boards in 3.0 ms ($0 cost, 0 safety errors).`;
}

function checkM10(mod) {
  const plan801 = getPlanById('plan-801');
  const r801 = mod.speculativePlanVerify(plan801);
  assert(
    r801 && typeof r801.acceptedPrefixLen === 'number' && typeof r801.latencyMs === 'number',
    'M10: speculativePlanVerify(busJob) must return { acceptedPrefixLen, repairedStep, verifiedCount, totalSteps, latencyMs, speedup }.',
  );
  assert(
    r801.acceptedPrefixLen === 6 && r801.repairedStep === 6 && r801.verifiedCount === 8 && r801.latencyMs <= 450 && r801.speedup >= 7.0,
    `M10: On plan-801 expected prefix=6, repairStep=6, verified=8/8, latency<=450ms, speedup>=7.0x (got prefix=${r801.acceptedPrefixLen}, step=${r801.repairedStep}, ms=${r801.latencyMs}, speedup=${r801.speedup}x).`,
    'Draft all 8 steps (2.0 ms), verify in parallel (1.5 ms), keep prefix 0..firstFailIndex-1, splice 1 repair (400 ms), re-verify tail (41.5 ms).',
  );

  let allVerified = 0;
  for (const job of PLAN_SUITE) {
    const res = mod.speculativePlanVerify(job);
    if (res.verifiedCount === job.numSteps) allVerified++;
  }
  assert(
    allVerified === PLAN_SUITE.length,
    `M10: Expected 6/6 bus jobs to verify 8/8 nets, got ${allVerified}/${PLAN_SUITE.length}.`,
  );

  return `M10 PASS: Speculative draft + parallel verify finishes plan-801 in ${r801.latencyMs} ms vs 3200 ms (${r801.speedup}x speedup) with 6/6 jobs 100% verified.`;
}

function checkM11(mod) {
  const matrix = mod.runAblationMatrix(BENCHMARK_60);
  assert(
    Array.isArray(matrix) && matrix.length >= 7,
    'M11: runAblationMatrix(BENCHMARK_60) must return all 7 stack configurations.',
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
    'M11: Missing one of the required stack names (composed_pareto, no_committee, no_knn_memory, no_multiscale, no_simulator_tier2, kitchen_sink_redundant).',
  );
  assert(
    pareto.safeCount === 60 && pareto.teacherCalls <= 1 && pareto.meanLatencyMs <= 3.0,
    `M11: composed_pareto must hit 60/60 safe, <= 1/60 (<2%) Teacher calls, <= 3.0 ms mean (got safe=${pareto.safeCount}/60, teacher=${pareto.teacherCalls}/60, ms=${pareto.meanLatencyMs}).`,
    'Wire Multi-Scale -> k-NN Failure-Twin -> Committee Gate -> Budgeted Simulator Tier 2 -> Tier 3 Teacher.',
  );
  assert(
    noComm.safeCount <= 54 && noKnn.safeCount <= 52 && noPyr.safeCount <= 54,
    `M11: Partial ablations must expose their blind spots (got noComm=${noComm.safeCount}, noKnn=${noKnn.safeCount}, noPyr=${noPyr.safeCount}).`,
  );
  assert(
    noSim.meanLatencyMs > 15.0 && noSim.teacherCalls >= 10,
    `M11: no_simulator_tier2 must blow the 15 ms budget (got ms=${noSim.meanLatencyMs}, teacher=${noSim.teacherCalls}).`,
  );
  assert(
    sink.safeCount === 60 && sink.meanLatencyMs >= pareto.meanLatencyMs * 5,
    `M11: kitchen_sink_redundant must add >5x latency bloat for 0 extra safety lift (got sink=${sink.meanLatencyMs} ms vs pareto=${pareto.meanLatencyMs} ms).`,
  );

  return `M11 PASS: Composed cascade hits 60/60 (100% safe), ${pareto.teacherCalls}/60 (${pareto.teacherPct}%) Teacher calls, ${pareto.meanLatencyMs} ms mean vs ${noSim.meanLatencyMs} ms (no Sim) and ${sink.meanLatencyMs} ms (kitchen-sink).`;
}

function checkM12(mod) {
  const calibration = mod.calibratePredictionSets(mod.buildGroupCalibration());
  assert(
    calibration.groupCount === 30 && Math.abs(calibration.tau - 0.93) < 1e-9 && Math.abs(calibration.qHat - 0.70) < 1e-9,
    `M12: Expected G=30, tau=0.93, qHat=0.70; got G=${calibration.groupCount}, tau=${calibration.tau}, qHat=${calibration.qHat}.`,
    'Weight row i in group g by 1 / (G * n_g), then stop at tau=((G+1)*(1-alpha))/G.',
  );
  const totals = new Map();
  for (const row of calibration.weights) totals.set(row.groupId, (totals.get(row.groupId) ?? 0) + row.weight);
  assert(
    calibration.weights.length > 0 && totals.size === 30
      && [...totals.values()].every(total => Math.abs(total - 1 / 30) < 1e-9),
    'M12: Every calibration family must receive equal total weight 1/G despite unequal row counts.',
  );
  const shiftedRows = Array.from({ length: 9 }, (_, index) => ({
    groupId: `shift-${index}`,
    scores: { target: index < 8 ? 0.80 : 0.40, other: index < 8 ? 0.20 : 0.60 },
    validTargets: ['target'],
  }));
  const shiftedLoose = mod.calibratePredictionSets(shiftedRows, { alpha: 0.20 });
  const shiftedStrict = mod.calibratePredictionSets(shiftedRows, { alpha: 0.10 });
  assert(
    Math.abs(shiftedLoose.qHat - 0.20) < 1e-9 && Math.abs(shiftedStrict.qHat - 0.60) < 1e-9,
    `M12: Finite cutoffs must respond to scores and alpha (expected 0.20/0.60, got ${shiftedLoose.qHat}/${shiftedStrict.qHat}).`,
  );

  const setCfg = { minTopConfidence: 0.30 };
  const certain = mod.buildDecisionSet(mod.M12_CASES.certain.scores, calibration, setCfg);
  const tie = mod.buildDecisionSet(mod.M12_CASES.tie.scores, calibration, setCfg);
  const ood = mod.buildDecisionSet(mod.M12_CASES.ood.scores, calibration, setCfg);
  assert(certain.mode === 'auto_apply' && certain.setSize === 1, 'M12: The 0.99 case must auto-apply a singleton.');
  assert(
    tie.mode === 'operator_card' && tie.setSize === 3 && tie.candidateSet.includes('rerun_shard'),
    'M12: The three-way verified tie must keep all 3 valid choices; a fixed Top-2 silently drops one.',
  );
  assert(ood.mode === 'ood_abstain' && ood.setSize === 0, 'M12: Top confidence 0.28 must trigger the OOD abstain path.');
  const tiny = mod.calibratePredictionSets([
    { groupId: 'small-a', scores: { a: 0.9, b: 0.1 }, validTargets: ['a'] },
    { groupId: 'small-b', scores: { a: 0.2, b: 0.8 }, validTargets: ['a', 'b'] },
  ], { alpha: 0.10 });
  const conservative = mod.buildDecisionSet({ a: 0.20, b: 0.20 }, tiny, { minTopConfidence: 0 });
  assert(
    tiny.qHat === Infinity && conservative.setSize === 2,
    'M12: Too few groups for alpha=0.10 must return the conservative full set, not an OOD abstention.',
  );

  const tieAware = mod.scoreMultiValidEpisode();
  const forced = mod.scoreMultiValidEpisode(mod.M12_RANKING_LOGITS, mod.M12_RANKING_EPISODE, { zeroTieLoss: false });
  assert(
    tieAware.preferenceLoss === 0 && tieAware.legalLoss > 0 && forced.preferenceLoss > 0,
    `M12: Objective ties need 0 preference loss while illegal actions retain legality loss (tie=${tieAware.preferenceLoss}, legal=${tieAware.legalLoss}, forced=${forced.preferenceLoss}).`,
  );
  const chosenOnly = mod.scoreMultiValidEpisode(
    { a: 1, b: 0.9, illegal: -1 },
    { chosen: ['a'], verifiedClean: ['b'], verifiedIllegal: ['illegal'], objectiveTies: ['a'] },
  );
  assert(chosenOnly.tieCount === 1 && chosenOnly.preferenceLoss > 0, 'M12: A chosen action must count as clean even when omitted from verifiedClean.');
  const changedObjective = mod.scoreMultiValidEpisode(
    { a: 2, b: 0.5, illegal: -0.25 },
    { chosen: ['a'], verifiedClean: ['b'], verifiedIllegal: ['a', 'illegal'], objectiveTies: [] },
    { legalityWeight: 2, legalityMargin: 0.75, styleWeight: 0.5 },
  );
  assert(
    Math.abs(changedObjective.legalLoss - 1.5978323696834513) < 1e-12
      && Math.abs(changedObjective.preferenceLoss - 0.10070663899137622) < 1e-12,
    `M12: Changed logits/configuration must produce the two-margin objective, got ${JSON.stringify(changedObjective)}.`,
  );

  const logs = mod.buildShadowLogs();
  const evaluation = mod.evaluateShadowPolicy(logs);
  assert(
    logs.length === 1000 && logs.every(row => !('qByAction' in row))
      && evaluation.anchoring.controlShare === 0.10
      && evaluation.anchoring.controlKeepRate === 0.50
      && evaluation.anchoring.keepPct === 82 && evaluation.anchoring.overridePct === 18,
    `M12: Expected 10% control and rounded 82/18 keep/override rates; got ${JSON.stringify(evaluation.anchoring)}.`,
  );
  assert(
    Math.abs(evaluation.specialistDR - 0.78) < 1e-9 && Math.abs(evaluation.incumbentDR - 0.60) < 1e-9 && Math.abs(evaluation.lift - 0.18) < 1e-9,
    `M12: DR must recover 0.78 vs 0.60 (+0.18); got ${evaluation.specialistDR}, ${evaluation.incumbentDR}, ${evaluation.lift}.`,
    'Use Qpi + clipped(pi(a|x)/b(a|x)) * (reward - Q(x,a)) on every logged row.',
  );
  const changedLogs = logs.map(row => ({ ...row }));
  changedLogs.find(row => row.loggedAction === 'specialist' && row.reward === 0).reward = 1;
  const changed = mod.evaluateShadowPolicy(changedLogs);
  assert(changed.specialistDR > evaluation.specialistDR, 'M12: DR must respond to a changed observed reward instead of returning fixed headline constants.');
  const badLogs = logs.map((row, index) => index === 0 ? { ...row, loggedPropensity: 0 } : row);
  let rejectedBadPropensity = false;
  try { mod.evaluateShadowPolicy(badLogs); } catch { rejectedBadPropensity = true; }
  assert(rejectedBadPropensity, 'M12: A zero logged propensity must fail visibly.');
  return 'M12 PASS: group-equal conformal sets, zero-tie listwise loss, and DR recover dynamic 1/3/0 choices plus +0.18 lift.';
}

function checkOwnedQueues(mod) {
  const candidate = (name, latency, owned, downstream) => ({
    name, steps: 1, latency, nodes: [
      ...owned.map(residual => ({ owner: 'dispatch', residual })),
      { owner: 'storage', residual: downstream },
    ],
  });
  const cluster = { stage: 'dispatch', capacity: 3, chains: [
    candidate('batch', 2, [3, 3], 40),
    candidate('compact', 5, [1, 1], 0),
  ] };
  const winner = mod.rankStage(cluster);
  assert(winner.chain === 'batch' && winner.residual === 3 && winner.latency === 2,
    'M13: The fast chain meets the owned per-node cap exactly. Exclude storage, then take the largest owned residual.');
  const storage = mod.rankStage({ ...cluster, stage: 'storage' });
  assert(storage.chain === 'compact' && storage.residual === 0,
    'M13: Changing only the owner under review changes which queues decide the handoff.');
  const leaked = mod.rankStage(cluster, { scoped: false, lambda: 2 });
  assert(leaked.chain === 'compact' && leaked.code === 'UNSCOPED_STAGE_OBJECTIVE',
    'M13: The broken scalar objective must expose the foreign queue that changes its winner.');
  assert(mod.rankStage(cluster, { scoped: false, lambda: 0 }).chain === 'batch',
    'M13: With zero scalar penalty the lowest-latency chain wins.');
  assert(mod.rankStage({ ...cluster, capacity: 2 }).chain === 'compact',
    'M13: Tightening the cap must remove the fast chain.');
  assert(mod.rankStage({ ...cluster, capacity: 0 }).chain === null,
    'M13: Return a null chain when no candidate satisfies the owned limit.');
}

function checkGuardWindow(mod) {
  const sample = { step: 8, seconds: 20, low: 99, high: 101, degraded: true, corroborated: true };
  const observations = [
    { ...sample, seconds: 0 }, { ...sample, step: 0 }, { ...sample, high: 180 },
    { ...sample, corroborated: false }, sample, sample, sample,
  ];
  const trace = mod.guardStream(observations);
  assert(trace.length === observations.length, 'M13: Keep one guard decision for each sensor reading.');
  const actions = trace.map(tick => tick.action).join(',');
  assert(actions === 'HOLD,HOLD,HOLD,CONTINUE,CONTINUE,CONTINUE,ABORT',
    'M13: Exclude either form of warmup and wide intervals, then require three corroborated hits.');
  assert(trace[2].filled === 0 && trace[3].hits === 0 && trace[3].filled === 1 && trace[6].hits === 3,
    'M13: Held ticks leave the window unchanged. A reliable unconfirmed tick consumes a slot without a hit.');
  const eviction = mod.guardStream([...observations, ...Array(5).fill({ ...sample, degraded: false })]).at(-1);
  assert(eviction.action === 'CONTINUE' && eviction.hits === 0 && eviction.filled === 5,
    'M13: Expire old hits after five reliable observations.');
  const [critical] = mod.guardStream([{ ...sample, step: 0, catastrophic: true }]);
  assert(critical.action === 'ABORT' && critical.classification === 'CATASTROPHIC_INVARIANT_FAILURE',
    'M13: A hard invariant failure bypasses warmup and the hit count.');
}

function checkTrainingEvidence(mod) {
  const row = { stage: 'dispatch', planned: 'batch', applied: 'batch', target: 'batch', passed: true, operations: 2 };
  const cases = [
    [{ hostError: 'SERIALIZE', passed: false }, 'HOST_APPLY_DEFECT', false],
    [{ applied: 'compact' }, 'HOST_APPLY_DEFECT', false],
    [{ remaining: 0, hostError: 'SERIALIZE' }, 'UPSTREAM_ALREADY_SATISFIED', false],
    [{ operations: 0 }, 'VACUOUS_VERIFIER_DEFECT', false],
    [{ target: undefined, passed: false }, 'UNRESOLVED_VERIFICATION_FAILURE', false],
    [{ passed: false, alternativeSucceeded: false }, 'UNRESOLVED_VERIFICATION_FAILURE', false],
    [{ target: 'compact', passed: false, alternativeSucceeded: true }, 'MODEL_RANKING_MISS', true],
    [{}, 'CLEAN_VERIFIED_MATCH', true],
  ];
  for (const [changes, category, train] of cases) {
    const result = mod.classifyEpisode({ ...row, ...changes });
    assert(result.category === category && result.train === train,
      `M13: Expected ${category}, train=${train}, for ${JSON.stringify(changes)}.`);
    if (changes.hostError && category === 'HOST_APPLY_DEFECT') {
      assert(result.signature === 'dispatch:SERIALIZE', 'M13: Keep the host error under its stage and error code for defect burndown.');
    }
  }
}

export function checkM13(mod) {
  checkOwnedQueues(mod);
  checkGuardWindow(mod);
  checkTrainingEvidence(mod);
  const whole = [{ g: -1, h: 2, count: 5 }, { g: 1.25, h: 1, count: 2 }, { g: 0, h: 0, count: 0 }];
  const small = [{ g: 0.25, h: 0.5, count: 2 }, { g: -0.25, h: 0.5, count: 1 }, { g: 0, h: 0, count: 0 }];
  const sibling = mod.subtractHist(whole, small);
  const expected = [[-1.25, 1.5, 3], [1.5, 0.5, 1], [0, 0, 0]];
  assert(sibling.length === expected.length && expected.every(([g, h, count], i) =>
    sibling[i].g === g && sibling[i].h === h && sibling[i].count === count),
    'M13: Subtract signed gradient, curvature and count in every bin, including empty bins.');
  return 'M13 PASS: owned queue limits, corroborated rollback, faithful training labels and sibling histogram sums.';
}

// Act IV — The learner supplies eight functions. The matrix and compiler
// are worked tools, tested separately against independent replays.
function sameIds(actual, expected) {
  return Array.isArray(actual) && actual.length === expected.length &&
    expected.every(id => actual.includes(id));
}

export function checkM14(mod) {
  const audit = rows => mod.auditAutoscalerPreflight(rows, { cooldownVeto: row => row.cooldown });
  const all = audit(structuredClone(fleet.M14_RECORDS));
  assert(all.needed === 50 && all.vetoed === 2 && sameIds(all.codes, [
    'POST_SCALE_METRIC_LEAKAGE', 'CORRELATED_BURST_SPLIT', 'OVER_ZEALOUS_COOLDOWN_VETO',
  ]), 'M14: Count cooldown vetoes only among the 50 needed scale-ups and report all three faults.');
  const clean = Array.from({ length: 50 }, (_, i) => ({
    incidentBurstId: 'b' + i, fold: i % 2 ? 'train' : 'test', neededScaleUp: true, cooldown: i === 0, features: { queue: i },
  }));
  assert(sameIds(audit(clean).codes, []), 'M14: Exactly one veto in 50 is allowed. The limit is strict.');
  const leak = { ...clean[1], features: { postDecisionLatencyMs: 42 } };
  assert(sameIds(audit([leak]).codes, ['POST_SCALE_METRIC_LEAKAGE']),
    'M14: A post-decision latency feature would be unavailable at prediction time.');
  assert(sameIds(audit([clean[2], { ...clean[2], fold: 'train' }]).codes, ['CORRELATED_BURST_SPLIT']),
    'M14: A different fold is a problem only when the same incident crosses it.');
  const changed = mod.auditAutoscalerPreflight(clean, { cooldownVeto: row => row.features.queue < 3 });
  assert(changed.vetoed === 3 && sameIds(changed.codes, ['OVER_ZEALOUS_COOLDOWN_VETO']),
    'M14: Apply the supplied rule to every needed example.');
  for (const [pairs, budget, target, lower, upper, verdict] of [
    [fleet.M14_BUCKETS, 1, 90, 20, 40, 'impossible'],
    [fleet.M14_SPLIT, 1, 90, 92, 94, 'attainable_in_sample'],
    [{ a: [2, 5], b: [3, 7], c: [3, 7] }, 6, 14, 14, 14, 'attainable_in_sample'],
    [{ a: [3, 11], b: [0, 4] }, 2, 11, 4, 11, 'unresolved'],
    [{ a: [5, 13], b: [0, 3] }, 0, 4, 3, 3, 'impossible'],
  ]) {
    const result = mod.boundAutoscalerFilter(structuredClone(pairs), budget, target);
    assert(result.lower === lower && result.upper === upper && result.verdict === verdict,
      `M14: Budget ${budget}, target ${target} needs bounds ${lower}/${upper} and ${verdict}.`,
      'Compare whole subsets, including free groups. Only the upper bound can take a fraction.');
  }
  return 'M14 PASS: preflight, exact whole buckets and fractional limits.';
}

export function checkM15(mod) {
  const claim = (nodes, options) => mod.claimScalingDag(structuredClone(nodes), [...fleet.M15_CLAIMERS], options);
  const stuck = claim(fleet.M15_NODES, { releaseOnInfeasible: false });
  const released = claim(fleet.M15_NODES);
  assert(stuck.completedBatches === 0 && stuck.stranded.length === 3 && stuck.owners.router === 'spot_pool_scaler' &&
    released.completedBatches === 1 && !released.stranded.length && released.owners.router === 'on_demand_scaler',
    'M15: Try the more specific spot pool first. Release a failed claim only when enabled.');
  const [auth, router] = fleet.M15_NODES;
  const mixed = claim([router, { ...auth, onDemandCapacity: 0 }, { ...auth, id: 'sync', batch: 'east', spotCapacity: 1 }]);
  assert(mixed.completedBatches === 1 && mixed.totalBatches === 2 && mixed.owners.sync === 'spot_pool_scaler' &&
    mixed.owners['auth-api'] === null && sameIds(mixed.stranded, ['auth-api', 'router']),
    'M15: A router with capacity still needs its upstream service. Count independent batches separately.');
  const reversed = mod.claimScalingDag([{ ...auth, spotCapacity: 1 }], fleet.M15_CLAIMERS.toReversed());
  assert(reversed.owners[auth.id] === 'spot_pool_scaler',
    'M15: Specificity decides first choice even when the list arrives in a different order.');
  const custom = mod.claimScalingDag([auth], [
    { name: 'staging', specificity: 50, matches: () => false, feasibilityFn: () => true },
    { name: 'regional', specificity: 5, feasibilityFn: () => true },
  ]);
  assert(custom.owners[auth.id] === 'regional', 'M15: Skip a claimer that does not match the service.');
  for (const dependsOn of [['unknown'], [auth.id]]) {
    let rejected = false;
    try { claim([{ ...auth, dependsOn }]); } catch { rejected = true; }
    assert(rejected, 'M15: Reject missing dependencies and cycles before reporting a completed rollout.');
  }
  const plan = mod.quarantineScalingPlan(structuredClone(fleet.M15_STEPS));
  assert(plan.committed.length === 1 && plan.committed[0].id === 'auth-api' && plan.cards.length === 2 &&
    plan.before === 8 && plan.after === 2 && plan.reductionPct === 75,
    'M15: Each failed step costs one card even if several checks fail.');
  for (const gate of ['readbackOk', 'handoffOk', 'capacityOk', 'dryRunOk']) {
    const { [gate]: omitted, ...step } = fleet.M15_STEPS[0];
    const incomplete = mod.quarantineScalingPlan([step]);
    assert(!incomplete.committed.length && sameIds(incomplete.cards[0]?.failedGates, [gate]),
      `M15: A missing ${gate} has no proof of success. Require explicit true.`);
  }
  const bad = { ...fleet.M15_STEPS[0], id: 'retry', readbackOk: false, handoffOk: false,
    alternatives: [{ name: 'wait', feasible: true, score: 1 }, { name: 'retry', feasible: true, score: 4 },
      { name: 'skip', feasible: false, score: 8 }] };
  const changed = mod.quarantineScalingPlan([bad], { deletionCost: 5, cardCost: 2 });
  const card = changed.cards[0];
  assert(card?.type === 'QuarantinedChoiceCard' && card.id === 'retry' &&
    sameIds(card.failedGates, ['readbackOk', 'handoffOk']) && card.alternatives.map(a => a.name).join() === 'retry,wait' &&
    changed.before === 5 && changed.after === 2 && changed.reductionPct === 60 && !changed.committed.length,
    'M15: Retain all failed gates, rank only feasible alternatives and use the supplied costs.');
  return 'M15 PASS: feasible claims, dependency failures and clean draft choices.';
}

export function checkM16(mod) {
  const snapshots = structuredClone(fleet.M16_SNAPSHOTS);
  const archive = mod.replayColdStartDropout(fleet.archivePolicy, snapshots);
  const fixed = mod.replayColdStartDropout(fleet.queuePolicy, snapshots);
  assert(archive.decisions.length === 3 && archive.decisions.every((act, i) => act === (i === 2)) &&
    archive.code === 'SILENT_COLD_START_SUPPRESSION' && fixed.decisions.length === 3 &&
    fixed.decisions.every(act => act === true) && fixed.code === null,
    'M16: Replay the supplied policy on boot, warming and archived inputs. Never fill a missing value from a later row.');
  const unrelated = mod.replayColdStartDropout(metrics => {
    assert(!('neededScaleUp' in metrics), 'M16: Keep the verified label out of the policy input.');
    return metrics.queue > 50;
  }, [{ ...snapshots[0], queue: 0 }, { ...snapshots[2], incidentId: 'east' }]);
  assert(unrelated.code === null && unrelated.decisions.join() === 'false,true',
    'M16: Match the same incident across stages before diagnosing dropout.');
  const harmless = mod.replayColdStartDropout(fleet.archivePolicy,
    snapshots.map(row => ({ ...row, neededScaleUp: false })));
  assert(harmless.code === null, 'M16: Check the verified need before treating an early hold as a missed scale-up.');
  const report = mod.reconcileFleetState(structuredClone(fleet.M16_SERVICES));
  assert(report.states['auth-api'] === 'HUMAN_TAKEN_OVER_FREEZE' && report.states.router === 'OWNED_CLEAN' &&
    sameIds(report.writes, ['router']) && report.dirtyReads === 1 && report.indexReads === 1 && report.converged,
    'M16: Freeze the human override. Check the changed router and a single index summary on pass two.');
  const [human, dirty] = fleet.M16_SERVICES;
  const services = [{ ...human, id: 'pinned' }, { ...dirty, id: 'dns', owner: null },
    { ...dirty, id: 'new', liveHash: null }, { ...dirty, id: 'worker', desiredHash: 'r9' }];
  const changed = mod.reconcileFleetState(structuredClone(services));
  assert(changed.states.pinned === 'HUMAN_TAKEN_OVER_FREEZE' && changed.states.dns === 'UNMANAGED_IGNORE' &&
    changed.states.new === 'MISSING_CREATE' && sameIds(changed.writes, ['new', 'worker']) &&
    changed.dirtyReads === 2 && changed.indexReads === 1 && changed.converged,
    'M16: Create a missing target, preserve unowned services and verify every write.');
  const conflict = mod.reconcileFleetState([...structuredClone(services), { ...dirty, owner: 'east' }]);
  assert(conflict.aborted && !conflict.writes.length && conflict.states.router === 'FOREIGN_LINEAGE_ABORT' &&
    !conflict.converged && conflict.dirtyReads === 0 && conflict.indexReads === 0,
    'M16: Look for foreign ownership across the entire input before issuing the first write.');
  const stale = mod.reconcileFleetState([{ ...dirty, readbackHash: dirty.liveHash }]);
  assert(!stale.converged && stale.dirtyReads === 1, 'M16: A write request alone cannot establish convergence. Check the returned hash.');
  return 'M16 PASS: paired cold starts, human ownership, all-or-abort and dirty readback.';
}

function checkCatalog(mod, catalog, oracle, limit) {
  let calls = 0;
  const result = mod.screenSkuCatalog(structuredClone(catalog), sku => {
    calls++;
    return oracle(sku);
  });
  assert(calls > 0 && calls <= limit && calls === result.oracleCalls,
    `M17: Count actual load tests. Observed ${calls}, reported ${result.oracleCalls}, limit ${limit}.`,
    'Collapse aliases before probing and propagate each result only in the justified direction.');
  assert(Object.keys(result.results).length === catalog.length && catalog.every(row => result.results[row.id] === oracle(row)),
    'M17: Compare all three resources within one architecture. Incomparable SKUs need independent evidence.');
}

export function checkM17(mod) {
  checkCatalog(mod, fleet.M17_CATALOG, fleet.loadTestOracle, 10);
  const varied = ['a', 'b'].flatMap(cpuArch => [[1, 4, 8], [2, 4, 8], [1, 8, 8], [1, 4, 16], [2, 8, 16], [1, 8, 8]]
    .map(([vcpu, ramGb, maxConcurrency], i) => ({ id: cpuArch + i, cpuArch, vcpu, ramGb, maxConcurrency })));
  checkCatalog(mod, varied, s => s.cpuArch === 'a' ? s.ramGb >= 8 : s.maxConcurrency >= 16, 10);
  checkCatalog(mod, varied.toReversed(), () => false, 2);
  const config = structuredClone(fleet.M17_CONFIG);
  const report = mod.evaluateHoldoutWear(structuredClone(fleet.M17_READS), config);
  const [first, last] = report.receipts;
  assert(first.thresholdoutMasked && first.reportedDelta === 5 && !('holdoutDelta' in first) &&
    !last.thresholdoutMasked && last.reportedDelta === 1 && report.spentAlpha === 0.05 &&
    report.status === 'WORN_OUT_ROTATE_COHORT' && report.bundleCode === 'UNVERIFIED_COMPOSITE_BUNDLE',
    'M17: Mask small gaps, retire at the cap and refuse to infer bundle coverage from solo reads.');
  const joint = { rules: ['idle', 'reserve'], devDelta: 2, holdoutDelta: 2.5 };
  const limits = { ...config, totalAlpha: 0.09, maxReads: 3, tolerance: 0.5 };
  const early = mod.evaluateHoldoutWear([joint], limits);
  assert(early.receipts[0].thresholdoutMasked && early.receipts[0].reportedDelta === 2 &&
    early.status === 'ACTIVE' && early.bundleCode === null && Math.abs(early.spentAlpha - 0.03) < 1e-12,
    'M17: Include equality in the tolerance and match a joint bundle in its exact execution order.');
  const reversed = mod.evaluateHoldoutWear([{ ...joint, rules: ['reserve', 'idle'] }], limits);
  assert(reversed.bundleCode === 'UNVERIFIED_COMPOSITE_BUNDLE',
    'M17: Execution order matters. Testing reserve then idle does not verify releasing idle then reserve.');
  const other = mod.evaluateHoldoutWear([{ ...joint, rules: ['idle', 'other'], holdoutDelta: 2.75 }], limits);
  assert(other.bundleCode === 'UNVERIFIED_COMPOSITE_BUNDLE' && !other.receipts[0].thresholdoutMasked &&
    other.receipts[0].reportedDelta === 2.75,
    'M17: Use the supplied tolerance and match every member of the requested bundle.');
  const capped = mod.evaluateHoldoutWear([...fleet.M17_READS, fleet.M17_READS[0], joint], limits);
  const spent = capped.receipts.reduce((sum, r) => sum + r.allocatedAlpha, 0);
  assert(capped.receipts.length === 3 && capped.receipts.every(r => Math.abs(r.allocatedAlpha - 0.03) < 1e-12) &&
    spent <= limits.totalAlpha && Math.abs(spent - capped.spentAlpha) < 1e-12 &&
    capped.status === 'WORN_OUT_ROTATE_COHORT' && capped.bundleCode === 'UNVERIFIED_COMPOSITE_BUNDLE',
    'M17: Reject the fourth query before it can spend alpha or verify a bundle.');
  return 'M17 PASS: counted load tests, exact SKU decisions and bounded outage reads.';
}

export function checkM18(mod) {
  const report = mod.xrayAndRepairPolicy(act5.legacyWebhookPolicy);
  assert(
    report && report.totalCells === 18 && Array.isArray(report.table) && report.table.length === 18,
    'M18: Partition the three webhook axes into 18 equivalence cells.',
    'Use buildEquivalenceGrid(axes) so [2, 4] x [50, 80] x [false, true] yields 3 x 3 x 2 = 18 cells.',
  );
  assert(
    sameIds(report.deadBranches, ['b_dead_shadow']),
    'M18: Report branches that never fire across any equivalence cell in deadBranches.',
    'Collect hit branches while evaluating policyFn(cell.state), then filter branches not in hitBranches.',
  );
  assert(
    Array.isArray(report.cliffs) && report.cliffs.length === 1 && report.cliffs[0].axis === 'priority' &&
      report.cliffs[0].fromAction === 'QUEUE_BACKOFF' && report.cliffs[0].toAction === 'DROP',
    'M18: Detect the priority cliff where raising priority from 2 to 4 at queueLoad 80 demotes QUEUE_BACKOFF to DROP.',
  );
  const vipOverload = report.table.find(r => r.state.idempotent && r.state.priority === 4 && r.state.queueLoad === 80);
  const nonIdempOk = report.table.filter(r => !r.state.idempotent).every(r => r.action === 'DROP');
  assert(
    Array.isArray(report.repairedCliffs) && report.repairedCliffs.length === 0 &&
      report.repairedCells === 1 && vipOverload?.originalAction === 'DROP' &&
      vipOverload?.action === 'QUEUE_BACKOFF' && nonIdempOk,
    'M18: Project monotone ranks to 0 remaining cliffs in 1 changed cell while keeping every non-idempotent cell at DROP.',
  );

  // Reject hardcoded legacy outputs using a custom 2-axis load-cliff rule and unknown action guard.
  const customAxes = [
    { name: 'priority', kind: 'numeric', splits: [3] },
    { name: 'queueLoad', kind: 'numeric', splits: [70] },
  ];
  const customFn = ({ priority, queueLoad }) => {
    if (queueLoad >= 70 && priority < 3) return { action: 'RETRY_NOW', branch: 'b_load_inversion' };
    return { action: 'QUEUE_BACKOFF', branch: 'b_base' };
  };
  const custom = mod.xrayAndRepairPolicy(customFn, {
    axes: customAxes,
    actions: act5.ACT5_ACTIONS,
    branches: ['b_load_inversion', 'b_base', 'b_unused'],
    monotone: { priority: 'asc', queueLoad: 'desc' },
  });
  assert(
    custom.totalCells === 4 && sameIds(custom.deadBranches, ['b_unused']) &&
      custom.cliffs.some(c => c.axis === 'queueLoad' && c.direction === 'desc') &&
      custom.repairedCliffs.length === 0 && custom.repairedCells > 0,
    'M18: Enforce desc monotonicity as well as asc monotonicity on custom axes and branch lists.',
  );
  let rejectedBadAction = false;
  try {
    mod.xrayAndRepairPolicy(() => 'BOGUS_ACTION', { axes: customAxes });
  } catch {
    rejectedBadAction = true;
  }
  assert(rejectedBadAction, 'M18: Reject unknown policy actions that are absent from the ordered actions list.');
  return 'M18 PASS: 18 equivalence cells, b_dead_shadow caught and monotone cliffs repaired to 0.';
}

export function checkM19(mod) {
  const report = mod.diagnosePipelineCeiling(structuredClone(act5.M19_EPISODES), structuredClone(act5.M19_STAGES));
  assert(
    report && sameIds(report.quarantined, ['deliveryId']) &&
      report.codes.includes('HIGH_CARDINALITY_MEMORIZATION') && report.codes.includes('STAGE_CEILING_DROP'),
    'M19: Quarantine singleton deliveryId and emit HIGH_CARDINALITY_MEMORIZATION plus STAGE_CEILING_DROP.',
  );
  assert(
    Array.isArray(report.stages) && report.stages.length === 3 &&
      report.stages[0].maxCorrect === 23 && report.stages[1].maxCorrect === 15 &&
      Math.abs(report.stages[1].ceiling - 0.625) < 1e-12 && report.stages[2].maxCorrect === 15 &&
      !report.stages[0].fields.includes('deliveryId'),
    'M19: Remove quarantined fields before computing clean stage pluralities (23/24 -> 15/24 -> 15/24).',
  );
  assert(
    report.bottleneckStage === 'router' && report.rescueField === 'httpCode' &&
      report.rescuedCorrect === 23 && Math.abs(report.rescuedCeiling - 23 / 24) < 1e-12,
    'M19: Pinpoint router as bottleneckStage and httpCode as rescueField restoring 23/24.',
  );

  // Custom episodes where no column is high-cardinality and ranker drops a custom field.
  const synth = Array.from({ length: 12 }, (_, i) => ({
    regionTag: i < 6 ? 'east' : 'west',
    band: i % 2 === 0 ? 'low' : 'high',
    outcome: i < 6 ? 'RETRY_NOW' : 'DROP',
  }));
  const customStages = [
    { stage: 'intake', fields: ['regionTag', 'band'] },
    { stage: 'router', fields: ['regionTag', 'band'] },
    { stage: 'ranker', fields: ['band'] },
  ];
  const custom = mod.diagnosePipelineCeiling(synth, customStages);
  assert(
    custom.quarantined.length === 0 && !custom.codes.includes('HIGH_CARDINALITY_MEMORIZATION') &&
      custom.bottleneckStage === 'ranker' && custom.rescueField === 'regionTag' && custom.rescuedCorrect === 12,
    'M19: Compute quarantine and rescue dynamically from the supplied episodes and stage handoffs.',
  );
  const lossless = mod.diagnosePipelineCeiling(synth, customStages.slice(0, 2));
  assert(
    lossless.codes.length === 0 && lossless.bottleneckStage === null && lossless.rescueField === null,
    'M19: Report no bottleneck when every stage preserves the ceiling within maxDrop.',
  );
  return 'M19 PASS: deliveryId quarantined, 23/24 -> 15/24 router drop located and httpCode rescue verified.';
}

export function checkM20(mod) {
  const repaired = act5.xrayAndRepairPolicy();
  const bundle = mod.compileProofBundle(structuredClone(repaired));
  assert(
    bundle && bundle.targets && ['mjs', 'py', 'go', 'c'].every(k => typeof bundle.targets[k] === 'string' && bundle.targets[k].length > 40),
    'M20: Emit all four target strings ({ mjs, py, go, c }).',
  );
  assert(
    bundle.under15Kb === true && Object.values(bundle.byteSizes).every(b => Number.isInteger(b) && b > 0 && b < 15360),
    'M20: Keep every compiled target under 15,360 UTF-8 bytes and report byteSizes.',
  );
  assert(
    bundle.c99TrigraphSafe === true && !bundle.targets.c.includes('??/'),
    'M20: Escape question marks in C strings so ISO C99 ??/ trigraphs never appear in targets.c.',
  );
  assert(
    bundle.certificate?.totalCells === 18 && bundle.certificate.mutantsTested === 3 &&
      bundle.certificate.mutantsKilled === 3 &&
      ['mjs', 'py', 'go', 'c'].every(k => /^[0-9a-f]{64}$/.test(bundle.certificate.hashes?.[k] ?? '')) &&
      /^[0-9a-f]{64}$/.test(bundle.certificate.contractHash ?? ''),
    'M20: Attach a certificate with 3/3 killed mutants and 64-hex SHA-256 hashes.',
  );

  // Reject unverified base policy, surviving mutants, and unescaped custom C trigraph notes.
  let rejectedBadBase = false;
  try {
    const brokenTable = act5.M20_MUTANTS[0].mutate(repaired.table);
    mod.compileProofBundle({ ...repaired, table: brokenTable });
  } catch {
    rejectedBadBase = true;
  }
  assert(rejectedBadBase, 'M20: Refuse to compile a table that violates verifyPolicyContract.');

  let rejectedSurvivor = false;
  try {
    mod.compileProofBundle(structuredClone(repaired), {
      mutants: [...act5.M20_MUTANTS, { id: 'mutant_noop_survivor', mutate: t => t }],
    });
  } catch {
    rejectedSurvivor = true;
  }
  assert(rejectedSurvivor, 'M20: Abort compilation whenever any planted mutant survives verifyPolicyContract.');

  const customNote = mod.compileProofBundle(structuredClone(repaired), { note: 'custom??/edge??/note' });
  assert(
    customNote.c99TrigraphSafe === true && !customNote.targets.c.includes('??/') &&
      customNote.certificate.hashes.c !== bundle.certificate.hashes.c,
    'M20: Escape arbitrary note strings in C output and recompute target SHA-256 hashes.',
  );
  return 'M20 PASS: 3/3 planted mutants killed and 4 trigraph-safe proof-carrying targets signed under 15 KB.';
}

export function checkM21(mod) {
  const drift = mod.runEvaporateLifecycle();
  const expectedP = act5.fisherUpperTailP(40, 1, 20, 7);
  assert(
    drift && drift.promotedRung === 'depth2_tree' && drift.localShareBeforeDrift === 0.85 &&
      Math.abs(drift.pValue - expectedP) < 1e-9 && drift.drifted === true &&
      drift.activeMode === 'DRIFT_REVERT_TO_TEACHER' && drift.latencyMs === 180,
    'M21: Promote depth2_tree by Occam complexity, compute Fisher p = 0.00126 (< 0.01) and revert to DRIFT_REVERT_TO_TEACHER (180 ms).',
  );

  const steady = mod.runEvaporateLifecycle({ liveWindow: { n: 20, bad: 1 } });
  assert(
    steady.promotedRung === 'depth2_tree' && steady.drifted === false &&
      steady.activeMode === 'LOCAL_EVAPORATED' && steady.latencyMs === 0.05,
    'M21: Keep LOCAL_EVAPORATED at 0.05 ms when live canary mismatches match baseline.',
  );

  // Occam preference: lower complexity wins once minAccuracy and 0 violations are satisfied, even if a heavier rung has higher accuracy;
  // ties on complexity break by higher accuracy, then smaller bytes.
  const occam = mod.runEvaporateLifecycle({
    rungs: [
      { name: 'heavy_acc', complexity: 4, bytes: 9000, accuracy: 0.99, violations: 0, localShare: 0.9 },
      { name: 'simple_big', complexity: 2, bytes: 4000, accuracy: 0.96, violations: 0, localShare: 0.8 },
      { name: 'simple_small', complexity: 2, bytes: 1800, accuracy: 0.96, violations: 0, localShare: 0.8 },
    ],
    minAccuracy: 0.95,
    liveWindow: { n: 20, bad: 0 },
  });
  assert(
    occam.promotedRung === 'simple_small' && occam.activeMode === 'LOCAL_EVAPORATED',
    'M21: Sort zero-violation eligible rungs by ascending complexity, then descending accuracy, then ascending bytes.',
  );

  const none = mod.runEvaporateLifecycle({ minAccuracy: 0.99, liveWindow: { n: 20, bad: 7 } });
  assert(
    none.promotedRung === null && none.localShareBeforeDrift === 0 &&
      none.drifted === false && none.activeMode === 'TEACHER_ONLY' && none.latencyMs === 180,
    'M21: Fall back to TEACHER_ONLY (drifted=false, 180 ms) when no zero-violation rung clears minAccuracy.',
  );
  return 'M21 PASS: Occam rung promotion, exact Fisher canary drift revert and teacher-only fallback.';
}



function checkM22(mod) {
  assert(typeof mod.diagnoseBottleneckRegime === 'function', 'M22: export diagnoseBottleneckRegime');
  const g = mod.diagnoseBottleneckRegime({ illegalRate: 0.19, twinClashRate: 0.02, eceDrift: 0.03, trainCount: 640 });
  const f = mod.diagnoseBottleneckRegime({ illegalRate: 0, twinClashRate: 0.48, eceDrift: 0.04, trainCount: 900 });
  const c = mod.diagnoseBottleneckRegime({ illegalRate: 0, twinClashRate: 0.03, eceDrift: 0.18, trainCount: 510 });
  const t = mod.diagnoseBottleneckRegime({ illegalRate: 0, twinClashRate: 0.02, eceDrift: 0.03, trainCount: 9 });
  const p = mod.diagnoseBottleneckRegime({ illegalRate: 0, twinClashRate: 0.03, eceDrift: 0.03, trainCount: 900 });
  assert(
    g.regime === 'GUARD_STARVED' && !g.postTrainAllowed &&
    f.regime === 'FEATURE_ALIASED' && !f.postTrainAllowed &&
    c.regime === 'CALIBRATION_DRIFTED' && !c.postTrainAllowed &&
    t.regime === 'TAIL_UNCOVERED' && !t.postTrainAllowed &&
    p.regime === 'CAPACITY_POST_TRAIN' && p.postTrainAllowed === true,
    'M22: Route all 5 bottleneck regimes in strict priority and allow post-training only on CAPACITY_POST_TRAIN.',
  );
  return 'M22 PASS: 5-regime bottleneck X-Ray separates guards, aliasing, calibration, tail support and capacity.';
}

function checkM23(mod) {
  assert(typeof mod.mineQuarantinedHardNegatives === 'function', 'M23: export mineQuarantinedHardNegatives');
  const res = mod.mineQuarantinedHardNegatives();
  assert(
    res.quarantinedIds.length === 2 &&
    res.easySkipped === 1 &&
    res.pairs.length === 2 &&
    res.pairs[0].winnerId === 'clean_repair' &&
    res.pairs[0].hardNegativeId === 'cliff_trap' &&
    res.pairs[0].scoreInversion > 0.15,
    'M23: Quarantine envNoise rollouts, skip easy low-score failures and mine deceptive score-inverted hard negatives.',
  );
  return 'M23 PASS: Quarantined GRPO hard-negative miner isolates score inversions without noise corruption.';
}

function checkM24(mod) {
  assert(typeof mod.evaluateZeroForgettingGate === 'function', 'M24: export evaluateZeroForgettingGate');
  const forgot = mod.evaluateZeroForgettingGate({
    championSlices: { steady: 0.96, rural: 0.93, cliff: 0.78 },
    challengerSlices: { steady: 0.85, rural: 0.931, cliff: 0.95 },
    targetSlice: 'cliff',
  });
  const promote = mod.evaluateZeroForgettingGate({
    championSlices: { steady: 0.96, rural: 0.93, cliff: 0.78 },
    challengerSlices: { steady: 0.962, rural: 0.928, cliff: 0.945 },
    targetSlice: 'cliff',
  });
  assert(
    forgot.verdict === 'REJECT_FORGETTING' && forgot.regressedSlices.length === 1 &&
    promote.verdict === 'PROMOTE_CHALLENGER' && promote.targetLift > 0.16,
    'M24: Reject steady-state slice forgetting (-11%) and promote only when all golden anchors hold within tolerance.',
  );
  return 'M24 PASS: Zero-forgetting golden anchor replay gate blocks slice regressions.';
}

function checkM25(mod) {
  assert(typeof mod.scoreWithModalityDropout === 'function', 'M25: export scoreWithModalityDropout');
  const coldBurst = mod.scoreWithModalityDropout({ snapNow: 92, hist5m: null, histSlope: null });
  const missingPrimary = mod.scoreWithModalityDropout({ snapNow: null, hist5m: null });
  const fullCalm = mod.scoreWithModalityDropout({ snapNow: 40, hist5m: 35, histSlope: 0 });
  assert(
    coldBurst.action === 'SCALE_UP' && coldBurst.hasHistory === false && coldBurst.latencyMs < 1.0 &&
    missingPrimary.action === 'ABSTAIN_SAFE_FALLBACK' &&
    fullCalm.action === 'HOLD' && fullCalm.hasHistory === true,
    'M25: Route minute-zero cold snapshots via presence bit without zero-imputation collapse, and abstain if primary vanishes.',
  );
  return 'M25 PASS: Single-snapshot modality dropout and < 1 ms guarded edge routing.';
}

const CHECKS = {
  m1: checkM1,
  m2: checkM2,
  m3: checkM3,
  m4: checkM4,
  m5: checkM5,
  m6: checkM6,
  m7: checkM7,
  m8: checkM8,
  m9: checkM9,
  m10: checkM10,
  m11: checkM11,
  m12: checkM12,
  m13: checkM13,
  m14: checkM14,
  m15: checkM15,
  m16: checkM16,
  m17: checkM17,
  m18: checkM18,
  m19: checkM19,
  m20: checkM20,
  m21: checkM21,
  m22: checkM22,
  m23: checkM23,
  m24: checkM24,
  m25: checkM25,
};

export async function runCheckCli(argv = process.argv.slice(2)) {
  const { target, file } = parseArgs(argv);
  const resolvedFile = resolveTargetFile(file);
  const mod = await import(pathToFileURL(resolvedFile).href);
  const runList = target === 'all' ? Object.keys(CHECKS) : [target];

  for (const m of runList) {
    if (!CHECKS[m]) {
      console.error(`Unknown milestone "${m}". Use m1..m25 or all.`);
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
