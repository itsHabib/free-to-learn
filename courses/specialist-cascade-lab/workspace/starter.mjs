// Starter workspace for Specialist Cascade Lab (M1 - M21).
// Run `node check.mjs m1` .. `node check.mjs m21` (or `node workspace/check.mjs all`).
import {
  ACT2_ROUTE_IDS,
  ACT2_ROUTE_META,
  BENCHMARK_60,
  BORDER_SUITE,
  COMMITTEE_SUITE,
  GRID_SIZE,
  HARD_RULES,
  HELD_OUT_BOARDS,
  KNN_ANCHORS,
  KNN_SUITE,
  LARGE_GRID_SIZE,
  PLAN_SUITE,
  PYRAMID_SUITE,
  ROUTE_IDS,
  ROUTE_META,
  SELECTION_MATRIX,
  SPATIAL_ALIAS_SUITE,
  TRAINING_BOARDS,
  buildLargeOccupancy64x64,
  buildOccupancyPatch16x16,
  computeCommitteeVariance,
  createDefaultCascadeIndex,
  createMemoryIndex,
  draftBusPlan,
  embedBoard,
  evaluateCommitteeMembers,
  evaluateRouteGeometry,
  extractBoardSummary,
  extractContactZoom16x16,
  extractContextPool16x16,
  extractFeatures,
  getBoardById,
  getPlanById,
  l2Distance,
  maskLegalRoutes,
  oracleRoute,
  routePhysicalCost,
  scoreCoarseOnly,
  scoreFineOnly,
  sequentialTeacherPlan,
  singleSpecialistPredict,
  teacherSolve,
  verifyBoardRoute,
  verifyPlanParallel,
} from '../model.mjs';
import {
  M12_CASES,
  M12_RANKING_EPISODE,
  M12_RANKING_LOGITS,
  buildGroupCalibration,
  buildShadowLogs,
} from '../model-m12.mjs';
import {
  ACT5_ACTIONS,
  M18_AXES,
  M18_BRANCHES,
  M19_EPISODES,
  M19_STAGES,
  M20_MUTANTS,
  M21_RUNGS,
  buildEquivalenceGrid,
  fisherUpperTailP,
  harvestAxisPoints,
  legacyWebhookPolicy,
  sealTenantCohort,
  sha256Hex,
  verifyPolicyContract,
} from '../model-act5.mjs';

export {
  ACT2_ROUTE_IDS,
  ACT2_ROUTE_META,
  BENCHMARK_60,
  BORDER_SUITE,
  COMMITTEE_SUITE,
  GRID_SIZE,
  HARD_RULES,
  HELD_OUT_BOARDS,
  KNN_ANCHORS,
  KNN_SUITE,
  LARGE_GRID_SIZE,
  PLAN_SUITE,
  PYRAMID_SUITE,
  ROUTE_IDS,
  ROUTE_META,
  SELECTION_MATRIX,
  SPATIAL_ALIAS_SUITE,
  TRAINING_BOARDS,
  buildLargeOccupancy64x64,
  buildOccupancyPatch16x16,
  computeCommitteeVariance,
  createDefaultCascadeIndex,
  createMemoryIndex,
  draftBusPlan,
  embedBoard,
  evaluateCommitteeMembers,
  evaluateRouteGeometry,
  extractBoardSummary,
  extractContactZoom16x16,
  extractContextPool16x16,
  extractFeatures,
  getBoardById,
  getPlanById,
  l2Distance,
  maskLegalRoutes,
  oracleRoute,
  routePhysicalCost,
  scoreCoarseOnly,
  scoreFineOnly,
  sequentialTeacherPlan,
  singleSpecialistPredict,
  teacherSolve,
  verifyBoardRoute,
  verifyPlanParallel,
};

export { M12_CASES, M12_RANKING_EPISODE, M12_RANKING_LOGITS, buildGroupCalibration, buildShadowLogs };
export {
  ACT5_ACTIONS,
  M18_AXES,
  M18_BRANCHES,
  M19_EPISODES,
  M19_STAGES,
  M20_MUTANTS,
  M21_RUNGS,
  buildEquivalenceGrid,
  fisherUpperTailP,
  harvestAxisPoints,
  legacyWebhookPolicy,
  sealTenantCohort,
  sha256Hex,
  verifyPolicyContract,
};

function todo(milestone, hint) {
  throw new Error(`TODO ${milestone}: ${hint}`);
}

// ---------------------------------------------------------------------------
// Act I: Core Cascade Foundations (M1 - M5)
// ---------------------------------------------------------------------------

/**
 * M1: Pre-argmax deterministic admissibility mask.
 * Inspect each route in ROUTE_IDS with evaluateRouteGeometry(board, routeId)
 * and push reason codes for:
 *   - minClearance < HARD_RULES.minClearance  -> 'ERR_CLEARANCE_SHORT'
 *   - viasUsed > board.viaBudget              -> 'ERR_VIA_BUDGET'
 *   - crosstalk > HARD_RULES.maxClockCrosstalk -> 'ERR_CLOCK_CROSSTALK'
 * Return { legal: string[], masked: Record<string, { legal: boolean, reasons: string[], geometry: object }> }.
 */
export function maskLegalActions(board) {
  todo('M1', 'Implement maskLegalActions(board) in workspace/starter.mjs to drop illegal routes before argmax.');
}

/**
 * M1: Post-output deterministic route verifier.
 * Check hard rules (clearance, via budget, crosstalk) plus busy-cell congestion:
 *   - congestionFrac > HARD_RULES.maxCongestionFrac -> 'ERR_CONGESTION_TRAP' (soft diagnostic, hardViolation stays false)
 * Return { ok: boolean, hardViolation: boolean, code: string, diagnostics: string[], geometry: object }.
 */
export function verifyRoute(board, routeId) {
  todo('M1', 'Implement verifyRoute(board, routeId) in workspace/starter.mjs to verify hard limits + ERR_CONGESTION_TRAP.');
}

/**
 * M2: Fast Tier-0 decision tree + probability margin score (top1_prob - top2_prob).
 * Return { routeId: string, margin: number, confidence: number, treePath: string }.
 * High-margin legal boards (e.g. direct_north clear or viaBudget===0 south clear) return margin >= 0.35;
 * ambiguous / heavily congested boards (>= 20 congestion cells) must abstain with margin < 0.35.
 */
export function tier0TreePredict(board, round = 3) {
  todo('M2', 'Implement tier0TreePredict(board, round) in workspace/starter.mjs with fast splits and margin abstention (< 0.35).');
}

/**
 * M3 (Part A): Extract spatial descriptors directly from the 16x16 occupancy matrix.
 * Breaks identical-averages aliasing (a-open vs a-wall).
 * Return { northCorridorHits, guardCorridorHits, southCorridorHits, diagWallSpan, northCorridorOpen }.
 */
export function extractPatchDescriptors(board, patch = buildOccupancyPatch16x16(board)) {
  todo('M3', 'Implement extractPatchDescriptors(board, patch) in workspace/starter.mjs to detect corridor hits and diagonal walls.');
}

/**
 * M3 (Part A): Score a board using Summary Numbers + 16x16 Spatial Patch Descriptors.
 * Return { routeId: string, summary: object, patch: object }.
 */
export function scoreNumbersPlusPatch(board) {
  todo('M3', 'Implement scoreNumbersPlusPatch(board) in workspace/starter.mjs combining summary numbers and 16x16 patch descriptors.');
}

/**
 * M3 (Part B): Train 8-float policy weights with Group-Relative Verifier Advantage:
 *   adv[i] = (reward[i] - mean) / (std + 1e-6)
 * across legal actions on each training board, and run 2-attempt Diagnostic Repair
 * (Attempt 1 -> if !ok, exclude failed route and condition Attempt 2 on verification.code).
 * Return { weights: number[], runRollout(board, { maxAttempts?: number }): object }.
 */
export function trainGrpoAndRepair(trainBoards, { epochs = 24, lr = 0.2 } = {}) {
  todo('M3', 'Implement trainGrpoAndRepair(trainBoards) in workspace/starter.mjs using (r - mean) / std and diagnostic repair.');
}

/**
 * M4: Self-Shrinking 3-Tier Cascade.
 * Tier 0 (0.04 ms tree) -> if margin >= marginCutoff && verified, return Tier 0.
 * Tier 1 (1.80 ms GRPO + Diagnostic Repair) -> if verified and within cost slack, return Tier 1.
 * Tier 2 (14.0 ms Exact Oracle) -> fallback.
 * Return { boardId, routeId, tierUsed, tier0Margin, latencyMs, verification }.
 */
export function decideCascade(board, { marginCutoff = 0.35, round = 3 } = {}) {
  todo('M4', 'Implement decideCascade(board, opts) in workspace/starter.mjs wiring Tier 0 -> Tier 1 -> Tier 2.');
}

/**
 * M4: Run Rounds 0..3 distillation schedule across HELD_OUT_BOARDS.
 * Round 0 (uncalibrated) starts at 100% Tier 2 Oracle, shrinking through <= 8% (4%) to 0% by Round 3
 * while maintaining 24/24 verified routing.
 */
export function evaluateDistillationSchedule(boards = HELD_OUT_BOARDS, { marginCutoff = 0.35 } = {}) {
  todo('M4', 'Implement evaluateDistillationSchedule(boards, opts) in workspace/starter.mjs showing Oracle calls shrink 100% -> <=4% -> 0%.');
}

/**
 * M5: Compile calibrated cascade into a < 10 KB (10240 bytes) zero-dependency ES module
 * exporting `decideCascadeEdge(board)` with 100% bit-exact parity against decideCascade().
 * Return { code: string, byteSize: number, underLimit: boolean }.
 */
export function compileEdgeModule({ marginCutoff = 0.35, round = 3 } = {}) {
  todo('M5', 'Implement compileEdgeModule(opts) in workspace/starter.mjs under 10240 bytes with 100% parity.');
}

// ---------------------------------------------------------------------------
// Act II: Deepening the 3 Cascade Questions & Composing Systems (M6 - M11)
// ---------------------------------------------------------------------------

/**
 * M6: Committee Disagreement Gate.
 * Run evaluateCommitteeMembers(board) across 3 diverse specialists and escalate when
 * ensemble variance >= varianceCutoff (default 0.12).
 * Return { boardId, status, escalate, routeId, variance, splitLabel, members, votes, latencyMs: 0.20, verification }.
 */
export function committeeGate(board, cfg = {}) {
  todo('M6', 'Implement committeeGate(board, cfg) in workspace/starter.mjs using evaluateCommitteeMembers(board) and variance >= 0.12.');
}

/**
 * M7: Insert a verified failure-twin hot-patch into the k-NN memory index at runtime (0 ms retrain).
 * Compute embedBoard(board) and push a { id, sourceBoardId, kind: 'failure_twin', routeId, faultCode, embedding } record.
 * Return { inserted: true, retrainMs: 0, record, totalRecords }.
 */
export function insertFailureTwin(index, board, routeId, faultCode = 'ERR_VIA_STUB_RESONANCE') {
  todo('M7', 'Implement insertFailureTwin(index, board, routeId, faultCode) in workspace/starter.mjs to store a failure_twin record in 0 ms.');
}

/**
 * M7: Nearest-Twin k-NN Memory Gate.
 * Compare embedBoard(board) against index.records via l2Distance():
 *   - If nearest failure_twin has dMin <= tauTwin (0.14) -> status: 'FAILURE_TWIN_PATCHED', escalate: false, routeId: twin.routeId
 *   - Else if overall dMin > tauNovel (0.38) -> status: 'NOVEL_ESCALATE', escalate: true, routeId: null
 *   - Else -> status: 'FAMILIAR_ACCEPT', escalate: false
 */
export function knnMemoryGate(board, index, cfg = {}) {
  todo('M7', 'Implement knnMemoryGate(board, index, cfg) in workspace/starter.mjs checking tauTwin (0.14) and tauNovel (0.38).');
}

/**
 * M8: Multi-Scale Pyramid Patch Extractor (64x64 -> 512 values, 8x compression).
 * Combine extractContextPool16x16(board) (4x4 max-pool) with extractContactZoom16x16(board, pin).
 * Return { coarse16x16, fine16x16, totalValues: 512, rawValues: 4096, compressionRatio: 8 }.
 */
export function extractPyramidPatches(board, pin = board.start ?? [32, 8]) {
  todo('M8', 'Implement extractPyramidPatches(board, pin) in workspace/starter.mjs combining coarse16x16 and fine16x16.');
}

/**
 * M8: Multi-Scale 64x64 Specialist.
 * Inspect coarse16x16 (distant vertical power bar at pooled col 11) and fine16x16 (1-cell pin shorts near [8, 8]).
 * Route around distant walls or local shorts using south_detour; otherwise east_trunk.
 * Return { boardId, routeId, distantBarHits, eastPinShort, pyramid, latencyMs: 0.15, verification }.
 */
export function scoreMultiScaleSpecialist(board) {
  todo('M8', 'Implement scoreMultiScaleSpecialist(board) in workspace/starter.mjs using extractPyramidPatches(board) to solve 12/12 boards.');
}

/**
 * M9: Budgeted Tier-2 Simulator Lookahead.
 * Roll out up to beamWidth (3) legal Act II candidates (ACT2_ROUTE_IDS) for depthK (4) steps within budgetMs (5.0) at $0 API cost.
 * Return { boardId, resolved, escalate, routeId, depthUsed, beamEvaluated, latencyMs, costUsd: 0, rolloutTraces, verification }.
 */
export function runBudgetedLookahead(board, candidates = ACT2_ROUTE_IDS, cfg = {}) {
  todo('M9', 'Implement runBudgetedLookahead(board, candidates, cfg) in workspace/starter.mjs with depthK=4, beamWidth=3, budgetMs=5.0.');
}

/**
 * M10: Speculative Draft-and-Verify for 8-Net Bus Plans.
 * Run draftBusPlan(busJob) (2.0 ms) + verifyPlanParallel(busJob, draftSteps) (1.5 ms).
 * Keep the clean prefix 0..(firstFailIndex - 1), splice one 400 ms targeted repair at firstFailIndex,
 * and re-verify the tail (41.5 ms overhead -> 445.0 ms total vs 3200 ms sequential).
 */
export function speculativePlanVerify(busJob) {
  todo('M10', 'Implement speculativePlanVerify(busJob) in workspace/starter.mjs keeping the verified prefix and splicing one targeted repair.');
}

/**
 * M11: Composed Pareto Cascade.
 * Wire Multi-Scale Pyramid -> k-NN / Failure-Twin Guard -> Committee Disagreement Gate ->
 * Budgeted Tier-2 Simulator Lookahead -> Tier-3 Teacher fallback (using maskLegalRoutes(board) + ACT2_ROUTE_IDS).
 * Support ablation flags: { useGuard, useMultiScale, useCommittee, useKnnMemory, useSimulatorTier2, kitchenSinkRedundant, memoryIndex }.
 */
export function composeCascade(board, cfg = {}) {
  todo('M11', 'Implement composeCascade(board, cfg) in workspace/starter.mjs wiring all 5 gates with configurable ablation flags.');
}

/**
 * M11: Run the 7-configuration ablation benchmark across BENCHMARK_60:
 * single_patch_only, composed_pareto, no_committee, no_knn_memory,
 * no_multiscale, no_simulator_tier2, kitchen_sink_redundant.
 */
export function runAblationMatrix(boards = BENCHMARK_60) {
  todo('M11', 'Implement runAblationMatrix(boards) in workspace/starter.mjs returning safeCount, teacherCalls, meanLatencyMs for all 7 stacks.');
}

// ---------------------------------------------------------------------------
// Act III: Calibrated Decision Sets and Unbiased Evaluation (M12)
// ---------------------------------------------------------------------------

export function calibratePredictionSets(records = buildGroupCalibration(), cfg = {}) {
  todo('M12', 'Give each group total weight 1/G, then take the finite-group weighted quantile.');
}

export function buildDecisionSet(scores, calibration, cfg = {}) {
  todo('M12', 'Include candidates with 1 - score <= qHat; map set size to apply, card, or abstain.');
}

export function scoreMultiValidEpisode(logits = M12_RANKING_LOGITS, episode = M12_RANKING_EPISODE, cfg = {}) {
  todo('M12', 'Add the legality margin and tie-aware preference terms without penalizing objective ties.');
}

export function evaluateShadowPolicy(records = buildShadowLogs()) {
  todo('M12', 'Compute anchoring rates and specialist-vs-incumbent doubly-robust lift from logged propensities.');
}

// M13 — Stage ownership and training evidence
// Each cluster has {stage, capacity, chains}. A chain has {name, steps, latency, nodes}.
// Each node has {owner, residual}. The broken mode scores latency + lambda * max residual.
// Set code to UNSCOPED_STAGE_OBJECTIVE for foreign nodes, INFEASIBLE_RESIDUAL_CAP
// for an impossible owned limit, or null. Return chain: null if infeasible.
export function rankStage(cluster, { scoped = true, lambda = 2 } = {}) {
  todo('M13', 'Compare each chain using its worst residual. In scoped mode apply the capacity limit to owned nodes, then minimize latency. Return {chain, latency, residual, code}.');
}

// Rows have {step, seconds, low, high, degraded, corroborated, catastrophic?}.
// Return one {action, classification, hits, filled} per input, in time order.
// Start a fresh window for each call. Actions are HOLD, CONTINUE and ABORT.
export function guardStream(stream) {
  todo('M13', 'Check catastrophic failure first. Hold warmup and wide intervals outside the window. Count only corroborated reliable hits.');
}

// Rows carry {stage, planned, applied, target, passed, operations}. Optional evidence
// includes hostError, remaining and alternativeSucceeded. Return {category, train, signature}.
// For a host error the signature is stage + ':' + hostError. For a faithful row it is null.
export function classifyEpisode(row) {
  todo('M13', 'Check remaining work, host apply fidelity and visible effects before assigning a model label.');
}

// Each bin has {g, h, count}. Return the unseen sibling in the same shape.
export function subtractHist(parent, small) {
  todo('M13', 'Subtract the smaller child from the parent separately for each sum and count in every bin.');
}

// Act IV — Inside Specialist Workshop. Inspect the inputs in model-act4.mjs.

// Each row has {features, incidentBurstId, fold, neededScaleUp, cooldown}.
// Look for postScale / postDecision feature names, bursts crossing folds
// and rules.cooldownVeto(row) blocking strictly more than 2% of needed rows.
// Return {codes: string[], needed, vetoed}. Use each code once.
export function auditAutoscalerPreflight(records, rules) {
  todo('M14', 'Audit when inputs became visible, where each burst went and which needed requests were vetoed.');
}

// Object values are [neededScaleUps, harmlessCronSpikes]. Use each bucket
// at most once. For upper, allow part of one bucket and round down.
// Return {lower, upper, verdict} using the three verdicts from Lesson 14.
export function boundAutoscalerFilter(bucketCounts, maxMissedScaleUps, targetBlockedNoiseSpikes) {
  todo('M14', 'Maximize whole-bucket rejections, then relax the last bucket and compare the target with both bounds.');
}

// Nodes have {id, batch, dependsOn: id[], spotCapacity, onDemandCapacity}.
// Try matching claimers by decreasing specificity. matches(node) is optional.
// If release is off, keep even the first infeasible claim. Stranded IDs
// include dependents. Return {owners: {id: name or null}, stranded,
// completedBatches, totalBatches}. Reject cycles and missing dependencies.
export function claimScalingDag(serviceNodes, claimers, { releaseOnInfeasible = true } = {}) {
  todo('M15', 'Check feasibilityFn(node) before committing a claim. A batch needs every service and its dependencies.');
}

// Only explicit true clears readbackOk, handoffOk, capacityOk and dryRunOk.
// Return {committed: steps, cards, before, after, reductionPct}. Each card
// has {type: 'QuarantinedChoiceCard', id, failedGates, alternatives}.
// Keep feasible alternatives by descending score, breaking ties by name.
export function quarantineScalingPlan(steps, { deletionCost = 4, cardCost = 1 } = {}) {
  todo('M15', 'Isolate each failed step. Compare the cost of deleting those steps with reviewing their cards. Use 0% for zero initial cost.');
}

// Each row has {incidentId, stage, neededScaleUp, ...metrics}. Give only
// metrics to policyFn. Return {decisions: boolean[], code}. Use null unless
// the same incident missed a needed boot scale-up and scaled in the archive.
export function replayColdStartDropout(policyFn, incidentSnapshots) {
  todo('M16', 'Pair t0_region_boot with t2_steady_archive by incident, keeping input order for the decisions.');
}

// Each service has {id, owner, lastAppliedHash, liveHash, desiredHash}.
// owner is 'fleet', another lineage, or null. Null liveHash means absent.
// Abort all writes on foreign ownership. Ignore unowned live services or
// absent targets. For changed safe targets simulate applying desiredHash.
// Optional readbackHash models the actual response, even a stale one.
// Return {states: {id: code}, writes: id[], dirtyReads, indexReads,
// aborted, converged}. Aborted runs have zero reads and never converge.
export function reconcileFleetState(services) {
  todo('M16', 'Classify before writing. Read one index plus only changed services and compare each response with its intended hash.');
}

// Every SKU has {id, cpuArch, vcpu, ramGb, maxConcurrency}. The Boolean
// oracle is monotone only within one architecture. Return {results: {id:
// boolean}, oracleCalls}, including aliases. Count actual calls. Aim for
// at most 10 on the supplied catalog, with exact answers on changed inputs.
export function screenSkuCatalog(catalog, runLoadTestOracle) {
  todo('M17', 'Group equal tuples, probe the extremes, then bisect remaining groups. A pass covers larger choices, a failure covers smaller ones.');
}

// Read {rules: string[], devDelta, holdoutDelta} in order until maxReads.
// Divide totalAlpha evenly, cap at remaining alpha. Echo devDelta within
// tolerance. A composite releaseBundle needs a joint read of that exact ordered sequence.
// Return {receipts: [{allocatedAlpha, reportedDelta, thresholdoutMasked}],
// spentAlpha, status, bundleCode}. Use ACTIVE and null until a limit or
// missing joint check applies. Never expose the hidden delta on a masked read.
export function evaluateHoldoutWear(reads, config) {
  todo('M17', 'Spend alpha only on accepted reads. Check retirement and coverage of the requested bundle independently.');
}

// Act V — Policy X-Ray, pipeline ceilings and proof-carrying evaporation. Inspect model-act5.mjs.

// Partition axes with buildEquivalenceGrid(axes). Evaluate policyFn(cell.state),
// which returns an action string or {action, branch}. Reject unknown actions.
// Report branches absent from every cell in deadBranches, adjacent monotone
// violations in cliffs ({axis, direction, from, fromAction, toAction}), and run
// fixed-point monotone repair (asc: kn rises to k; desc: k rises to kn).
// Return {totalCells, domains, deadBranches, cliffs, repairedCliffs, repairedCells, table}.
export function xrayAndRepairPolicy(
  policyFn = legacyWebhookPolicy,
  {
    axes = M18_AXES,
    actions = ACT5_ACTIONS,
    branches = M18_BRANCHES,
    monotone = { priority: 'asc', queueLoad: 'desc' },
  } = {},
) {
  todo('M18', 'Enumerate the finite equivalence grid, detect dead branches and monotone cliffs, then project ranks to zero cliffs.');
}

// Quarantine fields whose distinct ratio across episodes exceeds singletonLimit
// (HIGH_CARDINALITY_MEMORIZATION). Compute clean bucket plurality ceilings per stage
// ({stage, fields, buckets, maxCorrect, total, ceiling}). If prev.ceiling - cur.ceiling > maxDrop,
// flag STAGE_CEILING_DROP, track the largest drop in bottleneckStage / largestDrop,
// and test each missing clean field from the previous stage to pick rescueField / rescuedCorrect / rescuedCeiling.
export function diagnosePipelineCeiling(
  episodes = M19_EPISODES,
  stages = M19_STAGES,
  { singletonLimit = 0.85, maxDrop = 0.05 } = {},
) {
  todo('M19', 'Quarantine near-singleton IDs before measuring stage plurality ceilings and testing missing upstream fields.');
}

// Verify repaired.table with verifyPolicyContract(repaired.table, axes), then run
// every planted mutant in mutants and throw if the base fails or any mutant survives.
// Emit zero-dependency {mjs, py, go, c} targets with OOD envelope priority [0, 10]
// and queueLoad [0, 100], escape '?' in C strings so '??/' trigraphs cannot appear,
// check every UTF-8 byte size < 15360, and sign hashes with sha256Hex.
export function compileProofBundle(
  repaired,
  { axes = M18_AXES, actions = ACT5_ACTIONS, mutants = M20_MUTANTS, note = 'guard??/v12' } = {},
) {
  todo('M20', 'Verify the contract, kill every planted mutant, emit trigraph-safe 4-language targets under 15 KB and attach SHA-256 hashes.');
}

// Filter rungs to violations === 0 and accuracy >= minAccuracy, then pick lowest
// complexity (ties: higher accuracy, then smaller bytes). Compute pValue with
// fisherUpperTailP(baselineWindow.n, baselineWindow.bad, liveWindow.n, liveWindow.bad).
// Set activeMode to 'TEACHER_ONLY' (no eligible rung), 'DRIFT_REVERT_TO_TEACHER'
// (promoted and pValue < alpha) or 'LOCAL_EVAPORATED' (latencyMs: 0.05 vs 180).
export function runEvaporateLifecycle({
  rungs = M21_RUNGS,
  minAccuracy = 0.95,
  alpha = 0.01,
  baselineWindow = { n: 40, bad: 1 },
  liveWindow = { n: 20, bad: 7 },
} = {}) {
  todo('M21', 'Promote the simplest eligible zero-violation rung and revert to the 180 ms teacher when Fisher upper-tail p < alpha.');
}

// Act VI — Specialist Workshop v15 Post-Training Foundry (M22–M25)
export function diagnoseBottleneckRegime(slice) {
  todo('M22', 'Classify replay failure slice into GUARD_STARVED, FEATURE_ALIASED, CALIBRATION_DRIFTED, TAIL_UNCOVERED or CAPACITY_POST_TRAIN.');
}
export function mineQuarantinedHardNegatives(groups, marginTol = 0.0) {
  todo('M23', 'Quarantine envNoise rollouts and pair verified winners against deceptive high-score near-misses.');
}
export function evaluateZeroForgettingGate(opts) {
  todo('M24', 'Block invariant breaches and golden-anchor slice regressions before promoting a challenger.');
}
export function scoreWithModalityDropout(obs, threshold = 60) {
  todo('M25', 'Route cold single-snapshot observations safely with presence bits and Tier-0 minimum-evidence fallback.');
}
