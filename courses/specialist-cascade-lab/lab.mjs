#!/usr/bin/env node
import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ALIAS_PAIR,
  HELD_OUT_BOARDS,
  SPATIAL_ALIAS_SUITE,
  buildOccupancyPatch16x16,
  compileEdgeModule,
  decideCascade,
  evaluateCascadeRounds,
  evaluateNumbersVsPatch,
  evaluateWalkForwardSplits,
  extractBoardSummary,
  extractPatchDescriptors,
  getBoardById,
  maskLegalActions,
  oracleRoute,
  runAttemptTrace,
  runCounterfactualComparison,
  verifyEdgeParity,
} from './model.mjs';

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
  case 'transfer-check':
    cmdTransferCheck(rest);
    break;
  default:
    console.log('Usage: node lab.mjs <start [--force] | guard [caseId] | counterfactual | cascade [--margin 0.35] | patch-compare | compile-edge [--verify] | transfer-check <json-or-preset>>');
    process.exitCode = cmd ? 2 : 0;
}
