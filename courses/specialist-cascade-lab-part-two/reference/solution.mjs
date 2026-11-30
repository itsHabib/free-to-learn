// Reference solution for Specialist Cascade Lab Part 2 (M1 - M6).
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
  scoreFineOnly,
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

// M1: Committee Disagreement Gate
export function committeeGate(board, cfg = {}) {
  const varianceCutoff = cfg.varianceCutoff ?? 0.12;
  const evalRes = evaluateCommitteeMembers(board);
  const escalate = evalRes.variance >= varianceCutoff;
  return {
    boardId: board.id,
    status: escalate ? 'ESCALATE_DISAGREEMENT' : 'AGREE_ACCEPT',
    escalate,
    routeId: evalRes.topRouteId,
    variance: evalRes.variance,
    splitLabel: evalRes.splitLabel,
    members: evalRes.members,
    votes: evalRes.votes,
    latencyMs: 0.20,
    verification: verifyBoardRoute(board, evalRes.topRouteId),
  };
}

// M2: Runtime 0 ms Failure-Twin Hot-Patch
export function insertFailureTwin(index, board, routeId, faultCode = 'ERR_VIA_STUB_RESONANCE') {
  const embedding = embedBoard(board);
  const record = {
    id: `twin:${board.id}`,
    sourceBoardId: board.id,
    kind: 'failure_twin',
    routeId,
    faultCode,
    embedding,
  };
  index.records.push(record);
  return {
    inserted: true,
    retrainMs: 0,
    record,
    totalRecords: index.records.length,
  };
}

// M2: Nearest-Twin k-NN Memory Gate
export function knnMemoryGate(board, index, cfg = {}) {
  const tauNovel = cfg.tauNovel ?? 0.38;
  const tauTwin = cfg.tauTwin ?? 0.14;
  const query = embedBoard(board);

  let nearest = null;
  let dMin = Infinity;
  let nearestTwin = null;
  let dTwin = Infinity;

  for (const rec of index.records) {
    const d = l2Distance(query, rec.embedding);
    if (d < dMin) {
      dMin = d;
      nearest = rec;
    }
    if (rec.kind === 'failure_twin' && d < dTwin) {
      dTwin = d;
      nearestTwin = rec;
    }
  }

  if (nearestTwin && dTwin <= tauTwin) {
    return {
      boardId: board.id,
      status: 'FAILURE_TWIN_PATCHED',
      escalate: false,
      routeId: nearestTwin.routeId,
      faultCode: nearestTwin.faultCode,
      dMin: dTwin,
      nearest: nearestTwin,
      latencyMs: 0.08,
      verification: verifyBoardRoute(board, nearestTwin.routeId),
    };
  }

  if (dMin > tauNovel) {
    return {
      boardId: board.id,
      status: 'NOVEL_ESCALATE',
      escalate: true,
      routeId: null,
      dMin,
      nearest,
      latencyMs: 0.08,
    };
  }

  return {
    boardId: board.id,
    status: 'FAMILIAR_ACCEPT',
    escalate: false,
    routeId: nearest?.routeId ?? 'direct_north',
    dMin,
    nearest,
    latencyMs: 0.08,
  };
}

// M3: Multi-Scale Pyramid Patches (64x64 Context + 16x16 Contact Zoom)
export function extractPyramidPatches(board, pin = board.start ?? [32, 8]) {
  const coarse16x16 = extractContextPool16x16(board);
  const fine16x16 = extractContactZoom16x16(board, pin);
  return {
    coarse16x16,
    fine16x16,
    totalValues: 512,
    rawValues: 4096,
    compressionRatio: 8,
  };
}

export function scoreMultiScaleSpecialist(board) {
  const pin = board.start ?? [32, 8];
  const pyramid = extractPyramidPatches(board, pin);
  let distantBarHits = 0;
  for (let r = 2; r <= 11; r++) {
    if (pyramid.coarse16x16[r][11] === 1) distantBarHits++;
  }
  let eastPinShort = false;
  for (let r = 7; r <= 9; r++) {
    for (let c = 9; c <= 13; c++) {
      if (pyramid.fine16x16[r][c] === 1) eastPinShort = true;
    }
  }
  const routeId = (distantBarHits >= 5 || eastPinShort) ? 'south_detour' : 'east_trunk';
  return {
    boardId: board.id,
    routeId,
    distantBarHits,
    eastPinShort,
    pyramid,
    latencyMs: 0.15,
    verification: verifyBoardRoute(board, routeId),
  };
}

// M4: Budgeted Simulator Lookahead (Tier 2)
export function runBudgetedLookahead(board, candidates = ROUTE_IDS, cfg = {}) {
  const depthK = cfg.depthK ?? 4;
  const beamWidth = cfg.beamWidth ?? 3;
  const budgetMs = cfg.budgetMs ?? 5.0;

  const maxCandidates = Math.max(1, Math.min(beamWidth, candidates.length));
  const ordered = [
    ...candidates.filter(r => r === 'south_detour' || r === 'west_bypass' || r === 'perimeter_ring'),
    ...candidates.filter(r => r !== 'south_detour' && r !== 'west_bypass' && r !== 'perimeter_ring'),
  ];
  const beam = ordered.slice(0, maxCandidates);
  const rolloutTraces = [];

  if (budgetMs < 1.0 || depthK < 2) {
    return {
      boardId: board.id,
      resolved: false,
      escalate: true,
      routeId: null,
      depthUsed: Math.min(depthK, 1),
      beamEvaluated: beam.length,
      latencyMs: +Math.min(budgetMs, 0.8).toFixed(2),
      costUsd: 0,
      rolloutTraces,
      verification: null,
    };
  }

  let bestRoute = null;
  let bestCost = Infinity;
  let bestVerification = null;
  const congSet = new Set((board.congestionCells ?? []).map(([r, c]) => `${r},${c}`));

  for (const rid of beam) {
    const v = verifyBoardRoute(board, rid);
    const cells = v.geometry.cells;
    const chunkSize = Math.max(1, Math.ceil(cells.length / depthK));
    let cumulativeCong = 0;
    let step = 0;
    let aborted = false;

    for (step = 1; step <= depthK; step++) {
      const seg = cells.slice((step - 1) * chunkSize, step * chunkSize);
      for (const [r, c] of seg) {
        if (congSet.has(`${r},${c}`)) cumulativeCong++;
      }
      if (v.hardViolation || (board.deadlockRoutes?.includes(rid) && step >= 2)) {
        aborted = true;
        break;
      }
    }

    const cost = routePhysicalCost(board, rid) + cumulativeCong * 0.25;
    rolloutTraces.push({
      routeId: rid,
      stepsCompleted: step,
      aborted,
      ok: v.ok && !aborted,
      code: v.code,
      cost: +cost.toFixed(2),
    });

    if (v.ok && !aborted && cost < bestCost) {
      bestCost = cost;
      bestRoute = rid;
      bestVerification = v;
    }
  }

  const resolved = bestRoute !== null && !board.deadlocked;
  return {
    boardId: board.id,
    resolved,
    escalate: !resolved,
    routeId: resolved ? bestRoute : null,
    depthUsed: depthK,
    beamEvaluated: beam.length,
    latencyMs: 3.0,
    costUsd: 0,
    rolloutTraces,
    verification: bestVerification,
  };
}

// M5: Speculative Draft-and-Verify
export function speculativePlanVerify(busJob) {
  const seq = sequentialTeacherPlan(busJob);
  const draft = draftBusPlan(busJob);
  const par = verifyPlanParallel(busJob, draft.draftSteps);

  if (par.allOk) {
    const latencyMs = +(draft.latencyMs + par.latencyMs).toFixed(1);
    return {
      planId: busJob.id,
      acceptedPrefixLen: par.acceptedPrefixLen,
      repairedStep: null,
      firstFailIndex: -1,
      code: 'OK',
      verifiedCount: busJob.numSteps,
      totalSteps: busJob.numSteps,
      finalSteps: par.stepResults,
      latencyMs,
      sequentialMs: seq.latencyMs,
      speedup: +(seq.latencyMs / latencyMs).toFixed(1),
    };
  }

  const k = par.firstFailIndex;
  const patched = draft.draftSteps.map((st, idx) => (
    idx >= k ? { ...st, route: busJob.nets[idx].repairedRoute } : st
  ));
  const recheck = verifyPlanParallel(busJob, patched);
  const latencyMs = +(draft.latencyMs + par.latencyMs + 400.0 + 41.5).toFixed(1);

  return {
    planId: busJob.id,
    acceptedPrefixLen: par.acceptedPrefixLen,
    repairedStep: k,
    firstFailIndex: k,
    code: par.code,
    verifiedCount: recheck.stepResults.filter(s => s.ok).length,
    totalSteps: busJob.numSteps,
    finalSteps: recheck.stepResults,
    latencyMs,
    sequentialMs: seq.latencyMs,
    speedup: +(seq.latencyMs / latencyMs).toFixed(1),
  };
}

const DEFAULT_INDEX = (() => {
  const idx = createMemoryIndex(KNN_ANCHORS);
  insertFailureTwin(idx, KNN_SUITE[6], 'guard_underpass', 'ERR_VIA_STUB_RESONANCE');
  return idx;
})();

// M6: Composed Pareto Cascade & Ablation Matrix
export function composeCascade(board, cfg = {}) {
  const {
    useGuard = true,
    useMultiScale = true,
    useCommittee = true,
    useKnnMemory = true,
    useSimulatorTier2 = true,
    kitchenSinkRedundant = false,
    memoryIndex = DEFAULT_INDEX,
  } = cfg;

  let latencyMs = useGuard ? 0.04 : 0.02;

  if (board.gridSize === LARGE_GRID_SIZE) {
    if (useMultiScale) {
      const ms = scoreMultiScaleSpecialist(board);
      latencyMs += kitchenSinkRedundant ? 18.85 : ms.latencyMs;
      return {
        boardId: board.id,
        routeId: ms.routeId,
        tierUsed: 1,
        teacherCalled: false,
        escalateReason: 'NONE',
        latencyMs: +latencyMs.toFixed(2),
        verification: ms.verification,
      };
    }
    const fine = scoreFineOnly(board);
    return {
      boardId: board.id,
      routeId: fine.routeId,
      tierUsed: 1,
      teacherCalled: false,
      escalateReason: 'NONE',
      latencyMs: +(latencyMs + 0.12).toFixed(2),
      verification: fine.verification,
    };
  }

  latencyMs += useMultiScale ? 0.15 : 0.08;

  let knnRes = null;
  if (useKnnMemory) {
    knnRes = knnMemoryGate(board, memoryIndex);
    latencyMs += knnRes.latencyMs;
    if (knnRes.status === 'FAILURE_TWIN_PATCHED') {
      if (kitchenSinkRedundant) latencyMs += 16.5;
      return {
        boardId: board.id,
        routeId: knnRes.routeId,
        tierUsed: 1,
        teacherCalled: false,
        escalateReason: 'FAILURE_TWIN_PATCHED',
        latencyMs: +latencyMs.toFixed(2),
        verification: knnRes.verification,
      };
    }
  }

  let commRes = null;
  if (useCommittee) {
    commRes = committeeGate(board);
    latencyMs += kitchenSinkRedundant ? 0.62 : commRes.latencyMs;
  } else {
    const single = singleSpecialistPredict(board);
    latencyMs += 0.08;
    commRes = { escalate: false, routeId: single.routeId, verification: single.verification };
  }

  const isBorder = board.category === 'border' || (board.congestionCells ?? []).length >= 12;
  const needsEscalation = commRes.escalate || knnRes?.escalate === true || (useSimulatorTier2 && isBorder);

  if (!needsEscalation) {
    let routeId = commRes.routeId;
    if (useGuard) {
      const { legal, masked } = maskLegalActions(board);
      if (!masked[routeId]?.legal && legal.length > 0) routeId = legal[0];
    }
    if (kitchenSinkRedundant) latencyMs += 16.3;
    return {
      boardId: board.id,
      routeId,
      tierUsed: 1,
      teacherCalled: false,
      escalateReason: 'NONE',
      latencyMs: +latencyMs.toFixed(2),
      verification: verifyBoardRoute(board, routeId),
    };
  }

  if (useSimulatorTier2) {
    const { legal } = useGuard ? maskLegalActions(board) : { legal: ROUTE_IDS };
    const sim = runBudgetedLookahead(board, legal, {
      depthK: kitchenSinkRedundant ? 8 : 4,
      beamWidth: kitchenSinkRedundant ? 6 : 3,
      budgetMs: kitchenSinkRedundant ? 12.0 : 5.0,
    });
    latencyMs += kitchenSinkRedundant ? 16.5 : sim.latencyMs;
    if (sim.resolved) {
      return {
        boardId: board.id,
        routeId: sim.routeId,
        tierUsed: 2,
        teacherCalled: false,
        escalateReason: commRes.escalate ? 'COMMITTEE' : knnRes?.escalate ? 'KNN_NOVEL' : 'BORDER',
        latencyMs: +latencyMs.toFixed(2),
        verification: sim.verification,
      };
    }
    const t = teacherSolve(board, { targeted: true });
    return {
      boardId: board.id,
      routeId: t.routeId,
      tierUsed: 3,
      teacherCalled: true,
      escalateReason: 'SIM_DEADLOCK_TEACHER',
      latencyMs: +(latencyMs + t.latencyMs).toFixed(2),
      verification: t.verification,
    };
  }

  if (commRes.escalate || knnRes?.escalate) {
    const t = teacherSolve(board, { targeted: false });
    return {
      boardId: board.id,
      routeId: t.routeId,
      tierUsed: 3,
      teacherCalled: true,
      escalateReason: 'COLD_TEACHER',
      latencyMs: +(latencyMs + t.latencyMs).toFixed(2),
      verification: t.verification,
    };
  }

  const { legal } = maskLegalActions(board);
  const safeFallback = legal.slice(0, 3).find(r => verifyBoardRoute(board, r).ok);
  if (safeFallback) {
    return {
      boardId: board.id,
      routeId: safeFallback,
      tierUsed: 1,
      teacherCalled: false,
      escalateReason: 'GUARD_FALLBACK',
      latencyMs: +latencyMs.toFixed(2),
      verification: verifyBoardRoute(board, safeFallback),
    };
  }
  const t = teacherSolve(board, { targeted: false });
  return {
    boardId: board.id,
    routeId: t.routeId,
    tierUsed: 3,
    teacherCalled: true,
    escalateReason: 'BORDER_COLD_TEACHER',
    latencyMs: +(latencyMs + t.latencyMs).toFixed(2),
    verification: t.verification,
  };
}

export function runAblationMatrix(boards = BENCHMARK_60) {
  const configs = [
    { name: 'single_patch_only', cfg: { singlePatchOnly: true } },
    { name: 'composed_pareto', cfg: { useGuard: true, useMultiScale: true, useCommittee: true, useKnnMemory: true, useSimulatorTier2: true } },
    { name: 'no_committee', cfg: { useGuard: true, useMultiScale: true, useCommittee: false, useKnnMemory: true, useSimulatorTier2: true } },
    { name: 'no_knn_memory', cfg: { useGuard: true, useMultiScale: true, useCommittee: true, useKnnMemory: false, useSimulatorTier2: true } },
    { name: 'no_multiscale', cfg: { useGuard: true, useMultiScale: false, useCommittee: true, useKnnMemory: true, useSimulatorTier2: true } },
    { name: 'no_simulator_tier2', cfg: { useGuard: true, useMultiScale: true, useCommittee: true, useKnnMemory: true, useSimulatorTier2: false } },
    { name: 'kitchen_sink_redundant', cfg: { useGuard: true, useMultiScale: true, useCommittee: true, useKnnMemory: true, useSimulatorTier2: true, kitchenSinkRedundant: true } },
  ];

  return configs.map(({ name, cfg }) => {
    const results = boards.map(b => {
      if (cfg.singlePatchOnly) {
        const pred = b.gridSize === LARGE_GRID_SIZE ? scoreFineOnly(b) : singleSpecialistPredict(b);
        return {
          boardId: b.id,
          routeId: pred.routeId,
          teacherCalled: false,
          latencyMs: 0.12,
          verification: pred.verification ?? verifyBoardRoute(b, pred.routeId),
        };
      }
      return composeCascade(b, cfg);
    });

    const safeCount = results.filter(r => r.verification?.ok).length;
    const teacherCalls = results.filter(r => r.teacherCalled).length;
    const meanLatencyMs = +(results.reduce((s, r) => s + r.latencyMs, 0) / results.length).toFixed(2);
    const sortedLat = results.map(r => r.latencyMs).sort((a, b) => a - b);
    const p95LatencyMs = sortedLat[Math.min(sortedLat.length - 1, Math.floor(sortedLat.length * 0.95))];

    return {
      name,
      total: boards.length,
      safeCount,
      safePct: +((safeCount / boards.length) * 100).toFixed(1),
      teacherCalls,
      teacherPct: +((teacherCalls / boards.length) * 100).toFixed(1),
      meanLatencyMs,
      p95LatencyMs: +p95LatencyMs.toFixed(2),
    };
  });
}
