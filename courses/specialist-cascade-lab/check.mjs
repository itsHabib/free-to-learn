#!/usr/bin/env node
// Milestone-by-milestone grader for Specialist Cascade Lab (M1 - M5).
// Usage:
//   node check.mjs m1|m2|m3|m4|m5|all [--file workspace/starter.mjs]
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  ALIAS_PAIR,
  HELD_OUT_BOARDS,
  SPATIAL_ALIAS_SUITE,
  TRAINING_BOARDS,
  buildOccupancyPatch16x16,
  getBoardById,
  oracleRoute,
  routePhysicalCost,
  runAttemptTrace,
} from './model.mjs';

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

function assert(cond, msg, hint) {
  if (!cond) {
    const err = new Error(hint ? `${msg}\n  Hint: ${hint}` : msg);
    err.isCheckFailure = true;
    throw err;
  }
}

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

  // Verify 0/24 hard rule violations when selecting among masked legal routes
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

  // Verify ERR_CONGESTION_TRAP is flagged by verifyRoute as soft diagnostic (not hardViolation)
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
  const b103 = getBoardById('b-103'); // easy board (viaBudget=0, clear north)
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

  const b406 = getBoardById('b-406'); // heavily congested board (>= 20 cells)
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
  // Part A: 16x16 Spatial Patch Descriptors break identical-averages aliasing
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

  // Part B: Group-Relative Verifier Advantage + Diagnostic Repair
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

const CHECKS = { m1: checkM1, m2: checkM2, m3: checkM3, m4: checkM4, m5: checkM5 };

async function main() {
  const { target, file } = parseArgs(process.argv.slice(2));
  const mod = await import(pathToFileURL(resolve(file)).href);
  const runList = target === 'all' ? ['m1', 'm2', 'm3', 'm4', 'm5'] : [target];
  for (const m of runList) {
    if (!CHECKS[m]) {
      console.error(`Unknown milestone "${m}". Use m1, m2, m3, m4, m5, or all.`);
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

main();
