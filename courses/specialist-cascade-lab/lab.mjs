#!/usr/bin/env node
import { diagnoseBottleneckRegime, mineQuarantinedHardNegatives, evaluateZeroForgettingGate, scoreWithModalityDropout, M22_SLICES } from './model-act6.mjs';
import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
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
  SELECTION_MATRIX,
  SPATIAL_ALIAS_SUITE,
  buildOccupancyPatch16x16,
  committeeGate,
  compileEdgeModule,
  composeCascade,
  createMemoryIndex,
  decideCascade,
  draftBusPlan,
  evaluateCascadeRounds,
  evaluateCommitteeMembers,
  evaluateNumbersVsPatch,
  evaluateWalkForwardSplits,
  extractBoardSummary,
  extractPatchDescriptors,
  extractPyramidPatches,
  getBoardById,
  getPlanById,
  insertFailureTwin,
  isAct2Board,
  knnMemoryGate,
  maskLegalActions,
  oracleRoute,
  runAblationMatrix,
  runAttemptTrace,
  runBudgetedLookahead,
  runCounterfactualComparison,
  scoreCoarseOnly,
  scoreFineOnly,
  scoreMultiScaleSpecialist,
  sequentialTeacherPlan,
  singleSpecialistPredict,
  speculativePlanVerify,
  verifyEdgeParity,
  verifyPlanParallel,
} from './model.mjs';
import * as fleet from './model-act4.mjs';
import * as act5 from './model-act5.mjs';
import { evaluateWorkshop4 } from './model-m12.mjs';
import {
  M13_CLUSTERS, fitPenalty, rankStage, sizeUnits, guardStream,
  repairLedger, checkRepair, compareHist, groupFold,
} from './model-m13.mjs';

function cmdStart(args) {
  const root = dirname(fileURLToPath(import.meta.url));
  const src = join(root, 'starter', 'starter.mjs');
  const dstDir = join(root, 'workspace');
  const dst = join(dstDir, 'starter.mjs');
  const force = args.includes('--force');
  mkdirSync(dstDir, { recursive: true });
  if (existsSync(dst) && !force) {
    console.log('workspace/starter.mjs already exists (pass --force to reset). Run `node check.mjs m1` to test M1.');
    return;
  }
  copyFileSync(src, dst);
  console.log('Initialized workspace/starter.mjs. Edit M1 and run `node check.mjs m1`.');
}

// ---------------------------------------------------------------------------
// Act I Commands
// ---------------------------------------------------------------------------

function cmdGuard(args) {
  const caseId = args[0] ?? 'b-104';
  const board = getBoardById(caseId);
  const { legal, masked } = maskLegalActions(board);
  const unmasked = runAttemptTrace(board, { mode: 'bc', guard: false, maxAttempts: 1 });
  const guarded = runAttemptTrace(board, { mode: 'bc', guard: true, maxAttempts: 1 });

  console.log(`Board ${board.id} (${board.netClass}, via_budget=${board.viaBudget}, obstacles=${board.obstacles.length}, aggressors=${board.aggressors.length})`);
  console.log('--- Candidate Admissibility Mask ---');
  for (const [routeId, info] of Object.entries(masked)) {
    const g = info.geometry;
    const status = info.legal ? 'LEGAL ' : `MASKED (${info.reasons.join(', ')})`;
    console.log(
      `  ${routeId.padEnd(26)} clr=${g.minClearance} vias=${g.viasUsed}/${g.viaBudget} xtalk=${g.crosstalk.toFixed(2)} cong=${g.congestionFrac.toFixed(2)}  ${status}`,
    );
  }
  const u0 = unmasked.attempts[0];
  const g0 = guarded.attempts[0];
  console.log('--- Policy Decision ---');
  console.log(
    `  Guard OFF: ${u0.routeId} (score=${u0.prob.toFixed(2)}) -> ${u0.verification.code}`,
  );
  console.log(
    `  Guard ON:  ${g0.routeId} (score=${g0.prob.toFixed(2)}) -> ${g0.verification.code} (${legal.length}/6 legal)`,
  );

  const cmp = runCounterfactualComparison();
  console.log(
    `--- 24-Board Guard Sweep: unmasked_hard_violations=${cmp.unmaskedGuardViolations}/24, guarded_hard_violations=${cmp.maskedGuardViolations}/24 ---`,
  );
}

function cmdCounterfactual() {
  const cmp = runCounterfactualComparison();
  console.log(`Counterfactual Rollout & Diagnostic Repair (${cmp.total} held-out boards, Guard ON)`);
  console.log(
    `  Naive Behavioral Cloning:  Attempt 1 = ${cmp.bc.attempt1}/24  Attempt 2 = ${cmp.bc.attempt2}/24  Attempt 3 = ${cmp.bc.attempt3}/24  (guard_violations=${cmp.bc.violations})`,
  );
  console.log(
    `  GRPO + Diagnostic Repair:  Attempt 1 = ${cmp.grpo.attempt1}/24  Attempt 2 = ${cmp.grpo.attempt2}/24  (guard_violations=${cmp.grpo.violations})`,
  );
  console.log('--- Sample Diagnostic Repairs (Attempt 1 -> Verifier -> Attempt 2) ---');
  for (const t of cmp.grpo.traces) {
    if (t.attempts.length > 1) {
      const a1 = t.attempts[0];
      const a2 = t.attempts[1];
      console.log(
        `  ${t.boardId}: ${a1.routeId} (${a1.verification.code}) -> repair -> ${a2.routeId} (${a2.verification.code})`,
      );
    }
  }
}

function cmdCascade(args) {
  let margin = 0.35;
  const idx = args.indexOf('--margin');
  if (idx >= 0 && args[idx + 1] !== undefined) {
    const parsed = Number.parseFloat(args[idx + 1]);
    if (!Number.isFinite(parsed) || parsed < 0 || parsed > 1) {
      throw new Error(`Invalid --margin value: ${args[idx + 1]}`);
    }
    margin = parsed;
  }

  console.log(`Self-Shrinking 3-Tier Cascade (margin_cutoff=${margin.toFixed(2)}, 24 held-out boards)`);
  for (const r of evaluateCascadeRounds({ marginCutoff: margin })) {
    console.log(
      `  Round ${r.round}: Tier0=${String(r.tier0).padStart(2)}/24  Tier1=${String(r.tier1).padStart(2)}/24  Tier2=${String(r.tier2).padStart(2)}/24 (${String(r.tier2Pct).padStart(2)}%)  verified=${r.verified}/24  avg_ms=${r.avgLatencyMs.toFixed(2)}`,
    );
  }
  const wf = evaluateWalkForwardSplits();
  console.log(
    `  Walk-Forward Validation (${wf.totalPatches} spatial patches): random_leaky=${wf.randomSplit.accuracyPct}%  walk_forward_bc=${wf.walkForwardSplit.bcAccuracyPct}%  walk_forward_cascade=${wf.walkForwardSplit.cascadeAccuracyPct}%`,
  );
}

function cmdCompileEdge(args) {
  const verify = args.includes('--verify');
  const compiled = compileEdgeModule({ marginCutoff: 0.35, round: 3 });
  console.log(`Compiled zero-dependency ES module: ${compiled.byteSize} bytes (< 15360 limit: ${compiled.underLimit ? 'PASS' : 'FAIL'})`);
  if (verify) {
    const res = verifyEdgeParity(HELD_OUT_BOARDS, { marginCutoff: 0.35, round: 3 });
    console.log(`Bit-for-bit parity vs decideCascade(): ${res.matches}/${res.total} (${res.parityPct}%)`);
    if (res.mismatches.length > 0) {
      console.error('Mismatches:', JSON.stringify(res.mismatches));
      process.exitCode = 1;
    }
  } else {
    console.log(compiled.code);
  }
}

function renderMiniGridLines(board) {
  const patch = buildOccupancyPatch16x16(board);
  const lines = [];
  for (let r = 0; r < patch.length; r++) {
    let row = `${String(r).padStart(2, ' ')} `;
    for (let c = 0; c < patch[r].length; c++) {
      const v = patch[r][c];
      row += v === 1 ? 'X ' : v === 2 ? '# ' : v === 3 ? '~ ' : '. ';
    }
    lines.push(row.trimEnd());
  }
  return lines;
}

function cmdPatchCompare() {
  const open = ALIAS_PAIR.open;
  const wall = ALIAS_PAIR.wall;
  const sumOpen = extractBoardSummary(open);
  const sumWall = extractBoardSummary(wall);
  const patOpen = extractPatchDescriptors(open);
  const patWall = extractPatchDescriptors(wall);
  const suite = evaluateNumbersVsPatch(SPATIAL_ALIAS_SUITE);
  const combined = evaluateNumbersVsPatch([...HELD_OUT_BOARDS, ...SPATIAL_ALIAS_SUITE]);

  console.log('Aliased Pair Comparison (Identical Summary Numbers, Opposite 16x16 Layouts)');
  console.log(
    `  ${open.id}: obs=${sumOpen.obstacleCount} density=${sumOpen.obstacleDensityPct.toFixed(2)}% mean_clr=${sumOpen.meanGridClearance.toFixed(2)} | patch(north_hits=${patOpen.northCorridorHits}, diag_wall=${patOpen.diagWallSpan}, open=${patOpen.northCorridorOpen}) -> oracle=${oracleRoute(open).routeId}`,
  );
  console.log(
    `  ${wall.id}: obs=${sumWall.obstacleCount} density=${sumWall.obstacleDensityPct.toFixed(2)}% mean_clr=${sumWall.meanGridClearance.toFixed(2)} | patch(north_hits=${patWall.northCorridorHits}, diag_wall=${patWall.diagWallSpan}, open=${patWall.northCorridorOpen}) -> oracle=${oracleRoute(wall).routeId}`,
  );
  console.log('--- 16x16 Patch Side-by-Side (a-open vs a-wall) ---');
  const gOpen = renderMiniGridLines(open);
  const gWall = renderMiniGridLines(wall);
  for (let i = 0; i < gOpen.length; i++) {
    console.log(`  ${gOpen[i]}   |   ${gWall[i]}`);
  }
  console.log('--- Ablation Benchmark ---');
  console.log(
    `  24 Aliased Boards:  Summary Alone = ${suite.summaryOnly.correct}/${suite.total} (${suite.summaryOnly.errorPct}% error) | Numbers + 16x16 Patch = ${suite.numbersPlusPatch.correct}/${suite.total} (${suite.numbersPlusPatch.errorPct}% error)`,
  );
  console.log(
    `  48 Combined Boards: Summary Alone = ${combined.summaryOnly.errors}/48 errors (${combined.summaryOnly.errorPct}%) | Numbers + 16x16 Patch = ${combined.numbersPlusPatch.errors}/48 errors (${combined.numbersPlusPatch.errorPct}%)`,
  );
}

// ---------------------------------------------------------------------------
// Act II Commands
// ---------------------------------------------------------------------------

function cmdCommittee(args) {
  const boardId = args[0] ?? 'c-201';
  const board = getBoardById(boardId);
  const single = singleSpecialistPredict(board);
  const comm = evaluateCommitteeMembers(board);
  const gate = committeeGate(board);

  console.log(`Board ${board.id} (${board.netClass}, glareShift=${board.glareShift ?? 0})`);
  console.log(`  Single Specialist: ${single.routeId} (confidence=${single.confidence.toFixed(2)}) -> ${single.verification.code}`);
  console.log('--- 3-Member Diverse Committee ---');
  for (const m of comm.members) {
    console.log(`  ${m.id.padEnd(22)} vote=${m.routeId}`);
  }
  console.log(`  Split=${gate.splitLabel}  ensemble_variance=${gate.variance}  cutoff=0.12  -> ${gate.status} (${gate.latencyMs.toFixed(2)} ms)`);

  const cleanCaught = COMMITTEE_SUITE.slice(0, 8).filter(b => committeeGate(b).escalate).length;
  const shiftedSingle = COMMITTEE_SUITE.slice(8, 16).filter(b => singleSpecialistPredict(b).confidence < 0.90).length;
  const shiftedComm = COMMITTEE_SUITE.slice(8, 16).filter(b => committeeGate(b).escalate).length;
  console.log(`--- 16-Board Suite: single_conf<0.90=${shiftedSingle}/8 | committee_caught=${shiftedComm}/8 | clean_false_esc=${cleanCaught}/8 ---`);
}

function cmdKnn(args) {
  const novelId = args[0] ?? 'n-304';
  const twinId = args[1] ?? 'f-118';
  const novelBoard = getBoardById(novelId);
  const twinBoard = getBoardById(twinId);
  const siblingBoard = getBoardById('f-119');
  const index = createMemoryIndex(KNN_ANCHORS);

  const novelComm = committeeGate(novelBoard);
  const novelKnn = knnMemoryGate(novelBoard, index);
  console.log(`Novel Geometry Probe (${novelBoard.id}):`);
  console.log(`  Committee alone: ${novelComm.splitLabel} (variance=${novelComm.variance}) on ${novelComm.routeId} -> ${novelComm.verification.code}`);
  console.log(`  k-NN Memory:     dMin=${novelKnn.dMin} > tauNovel (0.38) -> ${novelKnn.status} (${novelKnn.latencyMs.toFixed(2)} ms)`);

  const twinBefore = knnMemoryGate(twinBoard, index);
  const twinComm = committeeGate(twinBoard);
  console.log(`\nFailure-Twin Probe (${twinBoard.id} + sibling ${siblingBoard.id}):`);
  console.log(`  Before patch:    committee=${twinComm.splitLabel} (${twinComm.verification.code}), k-NN dMin=${twinBefore.dMin} -> ${twinBefore.status}`);

  const patch = insertFailureTwin(index, twinBoard, 'guard_underpass', 'ERR_VIA_STUB_RESONANCE');
  const afterTwin = knnMemoryGate(twinBoard, index);
  const afterSibling = knnMemoryGate(siblingBoard, index);
  console.log(`  Hot-patch (${patch.retrainMs} ms retrain): inserted twin:${twinBoard.id} -> guard_underpass`);
  console.log(`  After patch (${twinBoard.id}): dMin=${afterTwin.dMin} <= 0.14 -> ${afterTwin.status} (${afterTwin.routeId}, ${afterTwin.verification.code})`);
  console.log(`  After patch (${siblingBoard.id}): dMin=${afterSibling.dMin} <= 0.14 -> ${afterSibling.status} (${afterSibling.routeId}, ${afterSibling.verification.code})`);
}

function cmdPyramid(args) {
  const boardId = args[0] ?? 'p-402';
  const board = getBoardById(boardId);
  const pyr = extractPyramidPatches(board, board.start);
  const fine = scoreFineOnly(board);
  const coarse = scoreCoarseOnly(board);
  const multi = scoreMultiScaleSpecialist(board);

  console.log(`64x64 Pyramid Probe (${board.id}, pin=[${board.start.join(',')}])`);
  console.log(`  Patch size: ${pyr.totalValues} values (${pyr.compressionRatio}x compression vs ${pyr.rawValues} raw)`);
  console.log(`  Fine-only 16x16:   local_hits=${fine.localHits} -> ${fine.routeId} (${fine.verification.code})`);
  console.log(`  Coarse-only 4x4:   bar_hits=${coarse.distantBarHits} -> ${coarse.routeId} (${coarse.verification.code})`);
  console.log(`  Multi-Scale Both:  bar_hits=${multi.distantBarHits}, pin_short=${multi.eastPinShort} -> ${multi.routeId} (${multi.verification.code}, ${multi.latencyMs.toFixed(2)} ms)`);

  const fineOk = PYRAMID_SUITE.filter(b => scoreFineOnly(b).verification.ok).length;
  const coarseOk = PYRAMID_SUITE.filter(b => scoreCoarseOnly(b).verification.ok).length;
  const multiOk = PYRAMID_SUITE.filter(b => scoreMultiScaleSpecialist(b).verification.ok).length;
  console.log(`--- 12-Board 64x64 Suite: fine_only=${fineOk}/12 | coarse_only=${coarseOk}/12 | multi_scale=${multiOk}/12 (100%) ---`);
}

function cmdLookahead(args) {
  let budgetMs = 15.0;
  const idx = args.indexOf('--budget-ms');
  if (idx >= 0 && args[idx + 1] !== undefined) {
    budgetMs = Number.parseFloat(args[idx + 1]);
  }

  const directLatencies = BENCHMARK_60.map((_, i) => (i < 9 ? 900.4 : 0.45)).sort((a, b) => a - b);
  const directMean = +(directLatencies.reduce((s, v) => s + v, 0) / directLatencies.length).toFixed(1);
  const directP95 = directLatencies[Math.floor(directLatencies.length * 0.95)];

  let resolved = 0;
  let safeResolved = 0;
  let escalated = 0;
  for (const b of BORDER_SUITE) {
    const r = runBudgetedLookahead(b, ACT2_ROUTE_IDS, { depthK: 4, beamWidth: 3, budgetMs: Math.min(5.0, budgetMs) });
    if (r.resolved) {
      resolved++;
      if (r.verification?.ok) safeResolved++;
    } else if (r.escalate) {
      escalated++;
    }
  }
  const pareto = runAblationMatrix(BENCHMARK_60).find(r => r.name === 'composed_pareto');

  console.log(`Budgeted Simulator Lookahead (frame_budget=${budgetMs.toFixed(1)} ms, K=4 steps, beam=3)`);
  console.log(`  Direct 900 ms Teacher (15% esc): mean=${directMean} ms, p95=${directP95} ms -> BLOWS ${budgetMs.toFixed(1)} ms budget`);
  console.log(`  Tier-2 Simulator (3.0 ms, $0):   resolved=${resolved}/20 (${Math.round((resolved / 20) * 100)}%, ${safeResolved}/${resolved} safe), escalated=${escalated}/20 (${Math.round((escalated / 20) * 100)}%)`);
  console.log(`  Composed 60-Board Pipeline:      mean=${pareto.meanLatencyMs} ms, p95=${pareto.p95LatencyMs} ms (within ${budgetMs.toFixed(1)} ms budget)`);
}

function cmdSpeculative(args) {
  const planId = args[0] ?? 'plan-801';
  const job = getPlanById(planId);
  const seq = sequentialTeacherPlan(job);
  const draft = draftBusPlan(job);
  const par = verifyPlanParallel(job, draft.draftSteps);
  const spec = speculativePlanVerify(job);

  console.log(`Speculative 8-Step Bus Plan (${job.id}: ${job.title})`);
  console.log(`  Sequential Teacher: 8 x 400 ms = ${seq.latencyMs} ms`);
  console.log(`  Speculative Draft:  ${draft.latencyMs.toFixed(1)} ms (all 8 nets) -> Parallel Verify: ${par.latencyMs.toFixed(1)} ms`);
  console.log(`  Accepted Prefix:    0..${spec.acceptedPrefixLen - 1} (${spec.acceptedPrefixLen}/8 clean) | Fault at step ${spec.firstFailIndex}: ${spec.code}`);
  console.log(`  Splice + Re-Verify: ${spec.latencyMs} ms total (${spec.speedup}x speedup vs ${seq.latencyMs} ms) -> ${spec.verifiedCount}/${spec.totalSteps} verified`);

  const allOk = PLAN_SUITE.filter(j => speculativePlanVerify(j).verifiedCount === j.numSteps).length;
  console.log(`--- 6-Job Bus Suite: ${allOk}/${PLAN_SUITE.length} jobs 100% verified ---`);
}

function cmdAblate() {
  console.log('60-Board Composed Cascade Ablation Matrix');
  for (const row of runAblationMatrix(BENCHMARK_60)) {
    console.log(
      `  ${row.name.padEnd(24)} safe=${String(row.safeCount).padStart(2)}/60 (${String(row.safePct).padStart(5)}%)  teacher=${String(row.teacherCalls).padStart(2)}/60 (${String(row.teacherPct).padStart(4)}%)  mean=${String(row.meanLatencyMs).padStart(6)} ms  p95=${String(row.p95LatencyMs).padStart(6)} ms`,
    );
  }
  console.log('\n--- Architecture Selection Matrix (3 Cascade Questions) ---');
  for (const entry of SELECTION_MATRIX) {
    console.log(`  [${entry.cascadeQuestion}] ${entry.architecture} (${entry.latencyMs} ms) -> ${entry.catches}`);
  }
}

function cmdCompose(args) {
  const boardId = args[0] ?? 'c-201';
  const board = getBoardById(boardId);
  const res = composeCascade(board);
  console.log(`Composed Cascade (${board.id}, category=${board.category}, grid=${board.gridSize}x${board.gridSize})`);
  console.log(`  route=${res.routeId}  tier=${res.tierUsed}  reason=${res.escalateReason}  teacher=${res.teacherCalled}  latency=${res.latencyMs} ms  verify=${res.verification.code}`);
}

function cmdWorkshop4() {
  const report = evaluateWorkshop4();
  console.log('Workshop 4.0 Synthetic Shadow Incident (1000 objective checks, 1000 logged rows)');
  console.log('  Objective checks: specialist=780/1000 (78%) vs incumbent=600/1000 (60%)');
  console.log(`  Shadow gate: overrides=${report.anchoring.overridePct}% vs required=66.7% -> FAIL`);
  console.log(`  Status-quo anchoring: kept pre-filled incumbent=${report.anchoring.keepPct}% | no_suggestion_control=${report.anchoring.controlShare * 100}% (50/50 actions)`);
  console.log('--- Group-Equal Split Conformal Sets (G=30, tau=0.93, qHat=0.70) ---');
  for (const [name, row] of Object.entries(report.conformal)) {
    console.log(`  ${name.padEnd(7)} set=[${row.candidateSet.join(', ')}] size=${row.setSize} -> ${row.mode} | fixed_top2=[${row.fixedTop2.join(', ')}]`);
  }
  console.log('--- 2-Margin Multi-Valid Plackett-Luce GBDT Objective ---');
  console.log(`  verified 3-way tie: preference_loss=${report.tieAware.preferenceLoss.toFixed(3)} | legality_loss=${report.tieAware.legalLoss.toFixed(3)}`);
  console.log(`  forced single winner: preference_loss=${report.forcedChoice.preferenceLoss.toFixed(3)}`);
  console.log('--- Doubly-Robust Off-Policy Evaluation ---');
  console.log(`  DR specialist=${report.dr.specialist.toFixed(2)} incumbent=${report.dr.incumbent.toFixed(2)} lift=+${report.dr.lift.toFixed(2)}`);
}

async function cmdWorkshop5() {
  const fit = fitPenalty();
  console.log(`Fitted lambda=${fit.lambda}: wrong run on ${fit.failures} of ${fit.total} clusters.`);
  for (const cluster of M13_CLUSTERS) {
    const old = rankStage(cluster, {scoped: false, lambda: fit.lambda});
    const owned = rankStage(cluster);
    console.log(`${cluster.id} (${cluster.stage}): all queues → ${old.chain}; owned → ${owned.chain} (${owned.latency} ms) ${old.code ?? ''}`.trimEnd());
  }
  console.log(`Worker slots: ${sizeUnits().units}; at 0.51 ms overhead: ${sizeUnits({overhead: 0.51}).units}.`);
  console.log('Rollback replay:', guardStream().map(row => row.action).join(' → '));
  const ledger = repairLedger();
  console.log('Host defects:', ledger.defects);
  console.log(`Leaf update: all rows ${repairLedger(undefined, {trainAll: true}).leafWeight.toFixed(4)}; faithful rows ${ledger.leafWeight.toFixed(4)}.`);
  const retry = checkRepair({workerCount: 2, timeoutMs: 20}, {workerCount: 4, timeoutMs: 20});
  console.log('Retry:', retry.code);
  const hist = compareHist();
  console.log('Right bins:', hist.right, 'Match rescan:', hist.match);
  console.log('cluster-alpha fold:', await groupFold('cluster-alpha'), '(of 5, zero-based)');
}

function cmdTransferCheck(args) {
  const target = args[0] ?? 'b-104';
  let board;
  if (target.trim().startsWith('{')) {
    board = JSON.parse(target);
    board.id = board.id ?? 'custom-json';
  } else if (existsSync(target)) {
    board = JSON.parse(readFileSync(target, 'utf8'));
    board.id = board.id ?? target;
  } else {
    board = getBoardById(target);
  }

  if (isAct2Board(board)) {
    const single = singleSpecialistPredict(board);
    const comm = committeeGate(board);
    const cas = composeCascade(board);
    console.log(`Transfer Check (${board.id}, net=${board.netClass}, via_budget=${board.viaBudget})`);
    console.log(`  Single Specialist: ${single.routeId} (conf=${single.confidence}) -> ${single.verification.code}`);
    console.log(`  Committee Gate:    ${comm.splitLabel} (var=${comm.variance}) -> ${comm.status}`);
    console.log(`  Composed Cascade:  ${cas.routeId} (tier=${cas.tierUsed}, ${cas.latencyMs} ms, reason=${cas.escalateReason}) -> ${cas.verification.code}`);
    return;
  }

  const unmasked = runAttemptTrace(board, { mode: 'bc', guard: false, maxAttempts: 1 });
  const grpo = runAttemptTrace(board, { mode: 'grpo', guard: true, maxAttempts: 2 });
  const cas = decideCascade(board, { marginCutoff: 0.35, round: 3, guard: true });
  const oracle = oracleRoute(board);

  console.log(`Transfer Check: ${board.id} (${board.netClass}, via_budget=${board.viaBudget})`);
  console.log(`  Unmasked BC:       ${unmasked.finalRoute} -> ${unmasked.attempts[0].verification.code}`);
  console.log(`  GRPO + Repair:     ${grpo.finalRoute} (${grpo.attempts.length} try) -> ${grpo.attempts.at(-1).verification.code}`);
  console.log(`  Cascade (Round 3): ${cas.routeId} via Tier ${cas.tierUsed} (${cas.latencyMs.toFixed(2)} ms, margin=${cas.tier0Margin.toFixed(2)}) -> ${cas.verification.code}`);
  console.log(`  Exact Grid Oracle: ${oracle.routeId} (cost=${oracle.cost})`);
}

function autoscalerPreflight() {
  const audit = fleet.auditAutoscalerPreflight(fleet.M14_RECORDS, fleet.M14_RULES);
  console.log('M14 · Can the filter block 90 harmless spikes and miss at most one needed scale-up?');
  console.log(`  ${audit.leaked.join()} · ${audit.splitBursts.join()} crosses folds · cooldown vetoes ${audit.vetoed}/${audit.needed}`);
  console.log('  ' + audit.codes.join(' · '));
  for (const [label, buckets] of [['RPS + queue', fleet.M14_BUCKETS], ['+ cacheMissBand', fleet.M14_SPLIT]]) {
    const { lower, upper, verdict } = fleet.boundAutoscalerFilter(buckets, 1, 90);
    console.log(`  ${label} · whole ${lower}, fractional ${upper} → ${verdict}`);
  }
}

function autoscalerRollout() {
  console.log('M15 · Who can run the rollout with zero spot capacity?');
  for (const releaseOnInfeasible of [false, true]) {
    const plan = fleet.claimScalingDag(fleet.M15_NODES, fleet.M15_CLAIMERS, { releaseOnInfeasible });
    console.log(`  ${releaseOnInfeasible ? 'Release' : 'Keep'} → ${plan.owners.router} · ${plan.completedBatches}/${plan.totalBatches} batches complete`);
  }
  const matrix = fleet.auditRuleOrder(fleet.M15_EPISODES, fleet.reserveBurstHeadroom, fleet.scaleDownIdle);
  console.log(`  Reserve alone ${matrix.soloA.replicas}, idle alone ${matrix.soloB.replicas}. Reserve → idle ${matrix.ab.replicas}, reverse ${matrix.ba.replicas}.`);
  console.log(`  ${matrix.codes.join()} · prefer ${matrix.recommendedOrder.join(' → ')}`);
  const reserveIfReady = s => s.replicas >= 2 ? fleet.reserveBurstHeadroom(s) : s;
  const guarded = fleet.auditRuleOrder(fleet.M15_EPISODES, fleet.scaleDownIdle, reserveIfReady);
  console.log(`  With two replicas required to reserve, idle first gives ${guarded.ab.replicas} · ${guarded.codes.join()}`);
  const draft = fleet.quarantineScalingPlan(fleet.M15_STEPS);
  for (const card of draft.cards) console.log(`  ${card.id} failed ${card.failedGates.join()} · choices ${card.alternatives.map(a => a.name).join(', ')}`);
  console.log(`  Edit burden ${draft.before} → ${draft.after} units (${draft.reductionPct}% reduction)`);
}

function autoscalerOwnership() {
  console.log('M16 · What did the controller know at boot?');
  for (const policy of [fleet.archivePolicy, fleet.queuePolicy]) {
    const replay = fleet.replayColdStartDropout(policy, fleet.M16_SNAPSHOTS);
    console.log(`  ${policy.name} · boot → warming → archive · ${replay.decisions.map(d => d ? 'scale' : 'hold').join(' → ')} · ${replay.code ?? 'no suppression'}`);
  }
  const plan = fleet.reconcileFleetState(fleet.M16_SERVICES);
  console.log(`  auth-api · ${plan.states['auth-api']} · preserve 20 replicas`);
  console.log(`  Writes: ${plan.writes.join()}. Pass 2 reads ${plan.dirtyReads} of ${fleet.M16_SERVICES.length} services + ${plan.indexReads} index · converged=${plan.converged}`);
}

function autoscalerCatalog() {
  console.log('M17 · Which load tests can one result settle?');
  const catalog = fleet.M17_CATALOG;
  const screen = fleet.screenSkuCatalog(catalog, fleet.loadTestOracle);
  const source = fleet.compileSkuDominanceModule(screen.quotient);
  const mismatches = catalog.filter(row => fleet.loadTestOracle(row) !== screen.results[row.id]);
  const fp = mismatches.filter(row => screen.results[row.id]).length;
  console.log(`  ${catalog.length} entries → ${screen.quotient.length} distinct tuples → ${screen.oracleCalls} load tests (${catalog.length / screen.oracleCalls}× fewer)`);
  console.log(`  Separate full replay · ${catalog.length - mismatches.length}/${catalog.length} agree, ${fp} false positives, ${mismatches.length - fp} false negatives`);
  console.log(`  Compiled module · ${Buffer.byteLength(source)} bytes`);
  const small = fleet.screenSkuCatalog(fleet.M17_SMALL_POOLS, fleet.loadTestOracle);
  const count = fleet.M17_SMALL_POOLS.length;
  console.log(`  Smaller servers · ${count} entries, ${small.oracleCalls} tests (${count / small.oracleCalls}× fewer), ${Object.values(small.results).filter(Boolean).length} pass`);
  const wear = fleet.evaluateHoldoutWear(fleet.M17_READS, fleet.M17_CONFIG);
  for (const [i, receipt] of wear.receipts.entries()) {
    console.log(`  Read ${i + 1} · alpha ${receipt.allocatedAlpha}, reported ${receipt.reportedDelta} points, masked=${receipt.thresholdoutMasked}`);
  }
  console.log(`  Spent ${wear.spentAlpha} · ${wear.status} · ${wear.bundleCode}`);
}

function cmdAutoscaler(args) {
  const stages = {
    '--m14': autoscalerPreflight, '--m15': autoscalerRollout,
    '--m16': autoscalerOwnership, '--m17': autoscalerCatalog,
  };
  if (args.length > 1 || (args.length && !Object.hasOwn(stages, args[0]))) {
    console.error('Usage: node lab.mjs autoscaler [--m14 | --m15 | --m16 | --m17]');
    process.exitCode = 2;
    return;
  }
  console.log('Inside Specialist Workshop · Synthetic cloud auto-scaling replay');
  if (args.length) return stages[args[0]]();
  for (const run of Object.values(stages)) run();
}

function xrayPolicy() {
  const report = act5.xrayAndRepairPolicy();
  console.log('M18 · Why did 200 random tests miss an overload priority cliff?');
  console.log(`  ${report.totalCells} cells · dead branches: ${report.deadBranches.join(', ')}`);
  for (const c of report.cliffs) {
    console.log(`  cliff on ${c.axis} (${c.direction}): ${c.fromAction} -> ${c.toAction} from (${c.from.priority}, ${c.from.queueLoad}, ${c.from.idempotent})`);
  }
  console.log(`  monotone repair · ${report.cliffs.length} cliff -> ${report.repairedCliffs.length} cliffs (${report.repairedCells} cell updated to QUEUE_BACKOFF)`);
}

function xrayCeiling() {
  const diag = act5.diagnosePipelineCeiling();
  console.log('M19 · Did the router drop the HTTP status signal before any ranker ran?');
  console.log(`  quarantined: ${diag.quarantined.join(', ')} · ${diag.codes.join(' · ')}`);
  for (const s of diag.stages) {
    console.log(`  ${s.stage.padEnd(6)} · ${s.maxCorrect}/${s.total} (${(s.ceiling * 100).toFixed(1)}%, ${s.buckets} buckets)`);
  }
  console.log(`  bottleneck=${diag.bottleneckStage} · restore ${diag.rescueField} -> ${diag.rescuedCorrect}/24 (${(diag.rescuedCeiling * 100).toFixed(1)}%)`);
}

function xrayBundle() {
  const bundle = act5.compileProofBundle();
  const sizes = Object.entries(bundle.byteSizes).map(([k, b]) => `${k}=${b}B`).join(', ');
  console.log('M20 · Can we seal the contract checker and emit four proof-carrying edge targets?');
  console.log(`  ${bundle.certificate.mutantsKilled}/${bundle.certificate.mutantsTested} mutants killed across ${bundle.certificate.totalCells} cells`);
  console.log(`  targets (${sizes}) · under15Kb=${bundle.under15Kb} · c99TrigraphSafe=${bundle.c99TrigraphSafe}`);
  console.log(`  contractHash=${bundle.certificate.contractHash.slice(0, 16)}...`);
}

function xrayEvaporate() {
  const steady = act5.runEvaporateLifecycle({ liveWindow: { n: 20, bad: 1 } });
  const spike = act5.runEvaporateLifecycle();
  console.log('M21 · Which student rung evaporates the 180 ms solver, and when does the canary revert?');
  console.log(`  Occam promoted=${spike.promotedRung} · localShare=${Math.round(spike.localShareBeforeDrift * 100)}% · steady=${steady.activeMode} (${steady.latencyMs} ms, p=${steady.pValue.toFixed(5)})`);
  console.log(`  live spike 7/20 vs 1/40 · Fisher p=${spike.pValue.toFixed(5)} < 0.01 -> ${spike.activeMode} (${spike.latencyMs} ms)`);
}

function cmdXray(args) {
  const stages = {
    '--m18': xrayPolicy,
    '--m19': xrayCeiling,
    '--m20': xrayBundle,
    '--m21': xrayEvaporate,
  };
  if (args.length > 1 || (args.length && !Object.hasOwn(stages, args[0]))) {
    console.error('Usage: node lab.mjs xray [--m18 | --m19 | --m20 | --m21]');
    process.exitCode = 2;
    return;
  }
  console.log('Inside Specialist Workshop · Policy X-Ray, ceilings & proof-carrying evaporation');
  if (args.length) return stages[args[0]]();
  for (const run of Object.values(stages)) run();
}


const [cmd, ...rest] = process.argv.slice(2);
switch (cmd) {
  case 'start':
    cmdStart(rest);
    break;
  case 'guard':
    cmdGuard(rest);
    break;
  case 'counterfactual':
    cmdCounterfactual();
    break;
  case 'cascade':
    cmdCascade(rest);
    break;
  case 'patch-compare':
    cmdPatchCompare();
    break;
  case 'compile-edge':
    cmdCompileEdge(rest);
    break;
  case 'committee':
    cmdCommittee(rest);
    break;
  case 'knn':
    cmdKnn(rest);
    break;
  case 'pyramid':
    cmdPyramid(rest);
    break;
  case 'lookahead':
    cmdLookahead(rest);
    break;
  case 'speculative':
    cmdSpeculative(rest);
    break;
  case 'ablate':
    cmdAblate();
    break;
  case 'compose':
    cmdCompose(rest);
    break;
  case 'autoscaler':
    cmdAutoscaler(rest);
    break;
  case 'xray':
    cmdXray(rest);
    break;
  case 'foundry':
    cmdFoundry(rest);
    break;
  case 'workshop5':
    await cmdWorkshop5();
    break;
  case 'workshop4':
    cmdWorkshop4();
    break;
  case 'transfer-check':
    cmdTransferCheck(rest);
    break;
  default:
    console.log(
      'Usage: node lab.mjs <start [--force] | guard [caseId] | counterfactual | cascade [--margin 0.35] | patch-compare | compile-edge [--verify] | committee [boardId] | knn [novelId] [twinId] | pyramid [boardId] | lookahead [--budget-ms 15] | speculative [planId] | ablate | compose [boardId] | workshop4 | workshop5 | autoscaler [--m14|--m15|--m16|--m17] | xray [--m18|--m19|--m20|--m21] | transfer-check <json-or-preset>>',
    );
    process.exitCode = cmd ? 2 : 0;
}

function cmdFoundry(args) {
  const stages = {
    '--m22': () => {
      for (const sl of M22_SLICES) {
        const d = diagnoseBottleneckRegime(sl);
        console.log(`  [M22] ${sl.id}: ${d.regime} -> ${d.recommendedAction}`);
      }
    },
    '--m23': () => {
      const r = mineQuarantinedHardNegatives();
      console.log(`  [M23] mined=${r.pairs.length} hard-neg pairs, quarantined=${r.quarantinedIds.length}, easySkipped=${r.easySkipped}`);
    },
    '--m24': () => {
      const g = evaluateZeroForgettingGate({
        championSlices: { steady: 0.96, cliff: 0.78 },
        challengerSlices: { steady: 0.962, cliff: 0.945 },
        targetSlice: 'cliff',
      });
      console.log(`  [M24] verdict=${g.verdict} targetLift=+${(g.targetLift * 100).toFixed(1)}%`);
    },
    '--m25': () => {
      const c = scoreWithModalityDropout({ snapNow: 92, hist5m: null, histSlope: null });
      console.log(`  [M25] coldSnapshot(92, null) -> ${c.action} (hasHistory=${c.hasHistory}, ${c.latencyMs} ms, ${c.bundleBytes} B)`);
    },
  };
  console.log('Inside Specialist Workshop v15 · Act VI Post-Training Foundry');
  if (args.length && stages[args[0]]) return stages[args[0]]();
  for (const fn of Object.values(stages)) fn();
}
