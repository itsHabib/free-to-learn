// Starter workspace for Specialist Cascade Lab Part 2 (M1 - M6).
// Run `node check.mjs m1` .. `node check.mjs m6` (or `node workspace/check.mjs all`).
import {
  BENCHMARK_60,
  BORDER_SUITE,
  COMMITTEE_SUITE,
  GRID_SIZE,
  HARD_RULES,
  KNN_ANCHORS,
  KNN_SUITE,
  LARGE_GRID_SIZE,
  PLAN_SUITE,
  PYRAMID_SUITE,
  ROUTE_IDS,
  ROUTE_META,
  SELECTION_MATRIX,
  buildLargeOccupancy64x64,
  computeCommitteeVariance,
  createDefaultCascadeIndex,
  createMemoryIndex,
  draftBusPlan,
  embedBoard,
  evaluateCommitteeMembers,
  extractContactZoom16x16,
  extractContextPool16x16,
  getBoardById,
  getPlanById,
  l2Distance,
  maskLegalActions,
  maskLegalRoutes,
  oracleRoute,
  routePhysicalCost,
  sequentialTeacherPlan,
  singleSpecialistPredict,
  teacherSolve,
  verifyBoardRoute,
  verifyPlanParallel,
} from '../model.mjs';

export {
  BENCHMARK_60,
  BORDER_SUITE,
  COMMITTEE_SUITE,
  GRID_SIZE,
  HARD_RULES,
  KNN_ANCHORS,
  KNN_SUITE,
  LARGE_GRID_SIZE,
  PLAN_SUITE,
  PYRAMID_SUITE,
  ROUTE_IDS,
  ROUTE_META,
  SELECTION_MATRIX,
  buildLargeOccupancy64x64,
  computeCommitteeVariance,
  createDefaultCascadeIndex,
  createMemoryIndex,
  draftBusPlan,
  embedBoard,
  evaluateCommitteeMembers,
  extractContactZoom16x16,
  extractContextPool16x16,
  getBoardById,
  getPlanById,
  l2Distance,
  maskLegalActions,
  maskLegalRoutes,
  oracleRoute,
  routePhysicalCost,
  sequentialTeacherPlan,
  singleSpecialistPredict,
  teacherSolve,
  verifyBoardRoute,
  verifyPlanParallel,
};

function todo(milestone, hint) {
  throw new Error(`TODO ${milestone}: ${hint}`);
}

/**
 * M1: Committee Disagreement Gate.
 * Run evaluateCommitteeMembers(board) across 3 diverse specialists and escalate when
 * ensemble variance >= varianceCutoff (default 0.12).
 * Return { boardId, status, escalate, routeId, variance, splitLabel, members, votes, latencyMs: 0.20, verification }.
 */
export function committeeGate(board, cfg = {}) {
  todo('M1', 'Implement committeeGate(board, cfg) using evaluateCommitteeMembers(board) and variance >= 0.12.');
}

/**
 * M2: Insert a verified failure-twin hot-patch into the k-NN memory index at runtime (0 ms retrain).
 * Compute embedBoard(board) and push a { id, sourceBoardId, kind: 'failure_twin', routeId, faultCode, embedding } record.
 * Return { inserted: true, retrainMs: 0, record, totalRecords }.
 */
export function insertFailureTwin(index, board, routeId, faultCode = 'ERR_VIA_STUB_RESONANCE') {
  todo('M2', 'Implement insertFailureTwin(index, board, routeId, faultCode) to store a failure_twin record in 0 ms.');
}

/**
 * M2: Nearest-Twin k-NN Memory Gate.
 * Compare embedBoard(board) against index.records via l2Distance():
 *   - If nearest failure_twin has dMin <= tauTwin (0.14) -> status: 'FAILURE_TWIN_PATCHED', escalate: false, routeId: twin.routeId
 *   - Else if overall dMin > tauNovel (0.38) -> status: 'NOVEL_ESCALATE', escalate: true, routeId: null
 *   - Else -> status: 'FAMILIAR_ACCEPT', escalate: false
 */
export function knnMemoryGate(board, index, cfg = {}) {
  todo('M2', 'Implement knnMemoryGate(board, index, cfg) checking tauTwin (0.14) and tauNovel (0.38).');
}

/**
 * M3: Multi-Scale Pyramid Patch Extractor (64x64 -> 512 values, 8x compression).
 * Combine extractContextPool16x16(board) (4x4 max-pool) with extractContactZoom16x16(board, pin).
 * Return { coarse16x16, fine16x16, totalValues: 512, rawValues: 4096, compressionRatio: 8 }.
 */
export function extractPyramidPatches(board, pin = board.start ?? [32, 8]) {
  todo('M3', 'Implement extractPyramidPatches(board, pin) combining coarse16x16 and fine16x16.');
}

/**
 * M3: Multi-Scale 64x64 Specialist.
 * Inspect coarse16x16 (distant vertical power bar at pooled col 11) and fine16x16 (1-cell pin shorts near [8, 8]).
 * Route around distant walls or local shorts using south_detour; otherwise east_trunk.
 * Return { boardId, routeId, distantBarHits, eastPinShort, pyramid, latencyMs: 0.15, verification }.
 */
export function scoreMultiScaleSpecialist(board) {
  todo('M3', 'Implement scoreMultiScaleSpecialist(board) using extractPyramidPatches(board) to solve 12/12 boards.');
}

/**
 * M4: Budgeted Tier-2 Simulator Lookahead.
 * Roll out up to beamWidth (3) legal candidates for depthK (4) steps within budgetMs (5.0) at $0 API cost.
 * Return { boardId, resolved, escalate, routeId, depthUsed, beamEvaluated, latencyMs, costUsd: 0, rolloutTraces, verification }.
 */
export function runBudgetedLookahead(board, candidates = ROUTE_IDS, cfg = {}) {
  todo('M4', 'Implement runBudgetedLookahead(board, candidates, cfg) with depthK=4, beamWidth=3, budgetMs=5.0.');
}

/**
 * M5: Speculative Draft-and-Verify for 8-Net Bus Plans.
 * Run draftBusPlan(busJob) (2.0 ms) + verifyPlanParallel(busJob, draftSteps) (1.5 ms).
 * Keep the clean prefix 0..(firstFailIndex - 1), splice one 400 ms targeted repair at firstFailIndex,
 * and re-verify the tail (41.5 ms overhead -> 445.0 ms total vs 3200 ms sequential).
 */
export function speculativePlanVerify(busJob) {
  todo('M5', 'Implement speculativePlanVerify(busJob) keeping the verified prefix and splicing one targeted repair.');
}

/**
 * M6: Composed Pareto Cascade.
 * Wire Multi-Scale Pyramid -> k-NN / Failure-Twin Guard -> Committee Disagreement Gate ->
 * Budgeted Tier-2 Simulator Lookahead -> Tier-3 Teacher fallback.
 * Support ablation flags: { useGuard, useMultiScale, useCommittee, useKnnMemory, useSimulatorTier2, kitchenSinkRedundant, memoryIndex }.
 */
export function composeCascade(board, cfg = {}) {
  todo('M6', 'Implement composeCascade(board, cfg) wiring all 5 gates with configurable ablation flags.');
}

/**
 * M6: Run the 7-configuration ablation benchmark across BENCHMARK_60:
 * single_patch_only, composed_pareto, no_committee, no_knn_memory,
 * no_multiscale, no_simulator_tier2, kitchen_sink_redundant.
 */
export function runAblationMatrix(boards = BENCHMARK_60) {
  todo('M6', 'Implement runAblationMatrix(boards) returning safeCount, teacherCalls, meanLatencyMs for all 7 stacks.');
}
