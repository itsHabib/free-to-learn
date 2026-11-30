#!/usr/bin/env node
import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  BENCHMARK_60,
  BORDER_SUITE,
  COMMITTEE_SUITE,
  KNN_ANCHORS,
  KNN_SUITE,
  PLAN_SUITE,
  PYRAMID_SUITE,
  ROUTE_IDS,
  SELECTION_MATRIX,
  committeeGate,
  composeCascade,
  createMemoryIndex,
  draftBusPlan,
  evaluateCommitteeMembers,
  extractPyramidPatches,
  getBoardById,
  getPlanById,
  insertFailureTwin,
  knnMemoryGate,
  runAblationMatrix,
  runBudgetedLookahead,
  scoreCoarseOnly,
  scoreFineOnly,
  scoreMultiScaleSpecialist,
  sequentialTeacherPlan,
  singleSpecialistPredict,
  speculativePlanVerify,
  teacherSolve,
  verifyBoardRoute,
  verifyPlanParallel,
} from './model.mjs';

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

  // Direct 900 ms Teacher baseline at 15% (9/60) uncertain escalations
  const directLatencies = BENCHMARK_60.map((_, i) => (i < 9 ? 900.4 : 0.45)).sort((a, b) => a - b);
  const directMean = +(directLatencies.reduce((s, v) => s + v, 0) / directLatencies.length).toFixed(1);
  const directP95 = directLatencies[Math.floor(directLatencies.length * 0.95)];

  let resolved = 0;
  let safeResolved = 0;
  let escalated = 0;
  for (const b of BORDER_SUITE) {
    const r = runBudgetedLookahead(b, ROUTE_IDS, { depthK: 4, beamWidth: 3, budgetMs: Math.min(5.0, budgetMs) });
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

function cmdTransferCheck(args) {
  const target = args[0] ?? 'c-201';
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
  const single = singleSpecialistPredict(board);
  const comm = committeeGate(board);
  const cas = composeCascade(board);
  console.log(`Transfer Check (${board.id}, net=${board.netClass}, via_budget=${board.viaBudget})`);
  console.log(`  Single Specialist: ${single.routeId} (conf=${single.confidence}) -> ${single.verification.code}`);
  console.log(`  Committee Gate:    ${comm.splitLabel} (var=${comm.variance}) -> ${comm.status}`);
  console.log(`  Composed Cascade:  ${cas.routeId} (tier=${cas.tierUsed}, ${cas.latencyMs} ms, reason=${cas.escalateReason}) -> ${cas.verification.code}`);
}

const [cmd, ...rest] = process.argv.slice(2);
switch (cmd) {
  case 'start':
    cmdStart(rest);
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
  case 'transfer-check':
    cmdTransferCheck(rest);
    break;
  default:
    console.log('Usage: node lab.mjs <start [--force] | committee [boardId] | knn [novelId] [twinId] | pyramid [boardId] | lookahead [--budget-ms 15] | speculative [planId] | ablate | compose [boardId] | transfer-check [jsonOrId]>');
    process.exitCode = cmd ? 2 : 0;
}
