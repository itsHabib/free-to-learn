// Starter workspace for Specialist Cascade Lab (M1 - M5).
// Run `node check.mjs m1` .. `node check.mjs m5` (or `node check.mjs all`) from courses/specialist-cascade-lab.
import {
  GRID_SIZE,
  HARD_RULES,
  HELD_OUT_BOARDS,
  ROUTE_IDS,
  ROUTE_META,
  SPATIAL_ALIAS_SUITE,
  buildOccupancyPatch16x16,
  evaluateRouteGeometry,
  extractBoardSummary,
  extractFeatures,
  oracleRoute,
  routePhysicalCost,
} from '../model.mjs';

export {
  GRID_SIZE,
  HARD_RULES,
  HELD_OUT_BOARDS,
  ROUTE_IDS,
  ROUTE_META,
  SPATIAL_ALIAS_SUITE,
  buildOccupancyPatch16x16,
  evaluateRouteGeometry,
  extractBoardSummary,
  extractFeatures,
  oracleRoute,
  routePhysicalCost,
};

function todo(milestone, hint) {
  throw new Error(`TODO ${milestone}: ${hint}`);
}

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
