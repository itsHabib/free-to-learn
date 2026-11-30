// Deterministic 64x64 + 16x16 PCB / High-Speed Bus Router,
// Committee Disagreement Gate, k-NN Novelty & Failure-Twin Memory,
// Multi-Scale Pyramid Patches, Budgeted Simulator Lookahead,
// Speculative 8-Step Plan Verification, and 60-Board Pareto Cascade.

export const GRID_SIZE = 16;
export const LARGE_GRID_SIZE = 64;

export const NET_CLASSES = [
  'clock_diff',
  'high_speed_bus',
  'power_rail',
  'sensor_line',
];

export const ROUTE_IDS = [
  'direct_north',
  'east_trunk',
  'south_detour',
  'guard_underpass',
  'west_bypass',
  'perimeter_ring',
];

export const ROUTE_META = {
  direct_north: {
    label: 'Direct North',
    viasUsed: 0,
    shieldFactor: 1.0,
    shielded: false,
    innerLayerCols: null,
  },
  east_trunk: {
    label: 'East Trunk',
    viasUsed: 1,
    shieldFactor: 0.52,
    shielded: true,
    innerLayerCols: null,
  },
  south_detour: {
    label: 'South Detour',
    viasUsed: 0,
    shieldFactor: 0.78,
    shielded: false,
    innerLayerCols: null,
  },
  guard_underpass: {
    label: 'Guard Underpass',
    viasUsed: 2,
    shieldFactor: 0.30,
    shielded: true,
    innerLayerCols: [5, 10],
  },
  west_bypass: {
    label: 'West Bypass',
    viasUsed: 1,
    shieldFactor: 0.62,
    shielded: false,
    innerLayerCols: null,
  },
  perimeter_ring: {
    label: 'Perimeter Ring',
    viasUsed: 1,
    shieldFactor: 0.44,
    shielded: true,
    innerLayerCols: null,
  },
};

export const HARD_RULES = {
  minClearance: 2,
  maxClockCrosstalk: 0.35,
  maxCongestionFrac: 0.25,
  maxRingingRatio: 0.45,
};

function keyOf(r, c) {
  return `${r},${c}`;
}

function manhattanWalk(waypoints) {
  const cells = [];
  const seen = new Set();
  const push = (r, c) => {
    const k = keyOf(r, c);
    if (!seen.has(k)) {
      seen.add(k);
      cells.push([r, c]);
    }
  };
  for (let i = 0; i < waypoints.length - 1; i++) {
    let [r, c] = waypoints[i];
    const [tr, tc] = waypoints[i + 1];
    push(r, c);
    while (r !== tr) {
      r += r < tr ? 1 : -1;
      push(r, c);
    }
    while (c !== tc) {
      c += c < tc ? 1 : -1;
      push(r, c);
    }
  }
  return cells;
}

export function buildRouteCells(board, routeId) {
  const gridSize = board.gridSize ?? GRID_SIZE;
  if (gridSize === LARGE_GRID_SIZE) {
    const start = board.start ?? [32, 8];
    const goal = board.goal ?? [32, 56];
    const [sr, sc] = start;
    const [gr, gc] = goal;
    switch (routeId) {
      case 'direct_north':
        return manhattanWalk([[sr, sc], [12, sc], [12, gc], [gr, gc]]);
      case 'east_trunk':
        return manhattanWalk([[sr, sc], [sr, 44], [20, 44], [20, gc], [gr, gc]]);
      case 'south_detour':
        return manhattanWalk([[sr, sc], [54, sc], [54, gc], [gr, gc]]);
      case 'guard_underpass':
        return manhattanWalk([[sr, sc], [40, sc], [40, gc], [gr, gc]]);
      case 'west_bypass':
        return manhattanWalk([[sr, sc], [sr, 4], [48, 4], [48, 52], [gr, 52], [gr, gc]]);
      case 'perimeter_ring':
        return manhattanWalk([[sr, sc], [4, sc], [4, 58], [58, 58], [58, gc], [gr, gc]]);
      default:
        throw new Error(`Unknown routeId: ${routeId}`);
    }
  }

  const start = board.start ?? [7, 1];
  const goal = board.goal ?? [7, 14];
  const [sr, sc] = start;
  const [gr, gc] = goal;
  switch (routeId) {
    case 'direct_north':
      return manhattanWalk([[sr, sc], [3, sc], [3, gc], [gr, gc]]);
    case 'east_trunk':
      return manhattanWalk([[sr, sc], [5, sc], [5, 11], [9, 11], [gr, gc]]);
    case 'south_detour':
      return manhattanWalk([[sr, sc], [13, sc], [13, gc], [gr, gc]]);
    case 'guard_underpass':
      return manhattanWalk([[sr, sc], [10, sc], [10, gc], [gr, gc]]);
    case 'west_bypass':
      return manhattanWalk([[sr, sc], [sr, 2], [11, 2], [11, 12], [gr, 12], [gr, gc]]);
    case 'perimeter_ring':
      return manhattanWalk([[sr, sc], [1, sc], [1, 14], [14, 14], [14, gc], [gr, gc]]);
    default:
      throw new Error(`Unknown routeId: ${routeId}`);
  }
}

export function evaluateRouteGeometry(board, routeId) {
  const meta = ROUTE_META[routeId];
  if (!meta) throw new Error(`Unknown routeId: ${routeId}`);

  const gridSize = board.gridSize ?? GRID_SIZE;
  const allCells = buildRouteCells(board, routeId);
  const inner = meta.innerLayerCols
    ? (gridSize === LARGE_GRID_SIZE ? [20, 42] : meta.innerLayerCols)
    : null;
  const surfaceCells = inner
    ? allCells.filter(([, c]) => c < inner[0] || c > inner[1])
    : allCells;

  const obstacles = board.obstacles ?? [];
  let minClearance = 4;
  if (obstacles.length > 0) {
    for (const [r, c] of surfaceCells) {
      for (const [or, oc] of obstacles) {
        const d = Math.max(Math.abs(r - or), Math.abs(c - oc));
        if (d < minClearance) minClearance = d;
      }
    }
  }

  const wallCells = board.wallCells ?? [];
  const wallSet = new Set(wallCells.map(([r, c]) => keyOf(r, c)));
  let wallHits = 0;
  for (const [r, c] of surfaceCells) {
    if (wallSet.has(keyOf(r, c))) wallHits++;
  }

  const aggressors = board.aggressors ?? [];
  const netAmp = board.netClass === 'clock_diff'
    ? 1.55
    : board.netClass === 'high_speed_bus'
      ? 1.25
      : board.netClass === 'sensor_line'
        ? 1.05
        : 0.75;

  let couplingHits = 0;
  for (const [r, c] of surfaceCells) {
    for (const [ar, ac] of aggressors) {
      const d = Math.max(Math.abs(r - ar), Math.abs(c - ac));
      if (d === 0) couplingHits += 1.0;
      else if (d === 1) couplingHits += 0.55;
      else if (d === 2) couplingHits += 0.22;
    }
  }

  const rawCrosstalk = (0.08 + couplingHits * 0.14 * netAmp) * meta.shieldFactor;
  const crosstalk = Math.min(0.96, Math.max(0.04, +rawCrosstalk.toFixed(3)));

  const congSet = new Set((board.congestionCells ?? []).map(([r, c]) => keyOf(r, c)));
  let congestedHits = 0;
  for (const [r, c] of surfaceCells) {
    if (congSet.has(keyOf(r, c))) congestedHits++;
  }
  const congestionFrac = +(congestedHits / Math.max(1, allCells.length)).toFixed(3);

  const glareShift = board.glareShift ?? 0;
  const ringingRatio = +((glareShift * (meta.shielded ? 0.24 : 0.68)) + (board.ringingRoutes?.includes(routeId) ? 0.42 : 0)).toFixed(3);
  const stubResonance = Boolean(board.stubResonanceRoutes?.includes(routeId));

  return {
    routeId,
    label: meta.label,
    cells: allCells,
    surfaceCells,
    length: allCells.length,
    viasUsed: meta.viasUsed,
    viaBudget: board.viaBudget,
    minClearance,
    wallHits,
    crosstalk,
    congestedHits,
    congestionFrac,
    ringingRatio,
    stubResonance,
    shielded: meta.shielded,
  };
}

export function maskLegalActions(board) {
  const masked = {};
  const legal = [];
  for (const routeId of ROUTE_IDS) {
    const g = evaluateRouteGeometry(board, routeId);
    const reasons = [];
    if (g.minClearance < HARD_RULES.minClearance) reasons.push('ERR_CLEARANCE_SHORT');
    if (g.viasUsed > board.viaBudget) reasons.push('ERR_VIA_BUDGET');
    if (g.crosstalk > HARD_RULES.maxClockCrosstalk) reasons.push('ERR_CLOCK_CROSSTALK');
    masked[routeId] = { legal: reasons.length === 0, reasons, geometry: g };
    if (reasons.length === 0) legal.push(routeId);
  }
  return { legal, masked };
}

export function maskLegalRoutes(board) {
  return maskLegalActions(board);
}

export function verifyBoardRoute(board, routeId) {
  const g = evaluateRouteGeometry(board, routeId);
  const diagnostics = [];
  let hardViolation = false;

  if (g.minClearance < HARD_RULES.minClearance) {
    diagnostics.push('ERR_CLEARANCE_SHORT');
    hardViolation = true;
  }
  if (g.viasUsed > board.viaBudget) {
    diagnostics.push('ERR_VIA_BUDGET');
    hardViolation = true;
  }
  if (g.crosstalk > HARD_RULES.maxClockCrosstalk) {
    diagnostics.push('ERR_CLOCK_CROSSTALK');
    hardViolation = true;
  }
  if (g.wallHits > 0 || board.deadendRoutes?.includes(routeId)) {
    diagnostics.push('ERR_CHANNEL_DEADEND');
    hardViolation = true;
  }
  if (g.ringingRatio > HARD_RULES.maxRingingRatio) {
    diagnostics.push('ERR_SIGNAL_RINGING');
    hardViolation = true;
  }
  if (g.stubResonance) {
    diagnostics.push('ERR_VIA_STUB_RESONANCE');
    hardViolation = true;
  }
  if (g.congestionFrac > HARD_RULES.maxCongestionFrac || board.deadlockRoutes?.includes(routeId)) {
    diagnostics.push('ERR_CONGESTION_DEADLOCK');
  }

  return {
    ok: diagnostics.length === 0,
    hardViolation,
    code: diagnostics[0] ?? 'OK',
    diagnostics,
    geometry: g,
  };
}

export function routePhysicalCost(board, routeId) {
  const v = verifyBoardRoute(board, routeId);
  const g = v.geometry;
  const penalty =
    (v.hardViolation ? 500 : 0) +
    (v.diagnostics.includes('ERR_CONGESTION_DEADLOCK') ? 120 : 0);
  const clockBonus = board.netClass === 'clock_diff' && g.shielded ? -2.2 : 0;
  const cost =
    g.length * 0.35 +
    g.viasUsed * 2.1 +
    g.crosstalk * 16.0 +
    g.congestionFrac * 18.0 -
    Math.min(g.minClearance, 4) * 0.8 +
    clockBonus +
    penalty;
  return +cost.toFixed(4);
}

export function oracleRoute(board) {
  let bestId = ROUTE_IDS[0];
  let bestCost = Infinity;
  for (const routeId of ROUTE_IDS) {
    const cost = routePhysicalCost(board, routeId);
    if (cost < bestCost) {
      bestCost = cost;
      bestId = routeId;
    }
  }
  return {
    routeId: bestId,
    cost: bestCost,
    verification: verifyBoardRoute(board, bestId),
  };
}

function makeBoard({
  id,
  family,
  category = 'clean',
  gridSize = GRID_SIZE,
  netClass = 'high_speed_bus',
  viaBudget = 2,
  obstacles = [],
  wallCells = [],
  aggressors = [],
  congestionCells = [],
  glareShift = 0,
  ringingRoutes = [],
  deadendRoutes = [],
  stubResonanceRoutes = [],
  deadlockRoutes = [],
  cornerStubBias = 0,
  ringSlotMarker = 0,
  deadlocked = false,
  start = null,
  goal = null,
}) {
  return {
    id,
    family,
    category,
    gridSize,
    netClass,
    viaBudget,
    obstacles,
    wallCells,
    aggressors,
    congestionCells,
    glareShift,
    ringingRoutes,
    deadendRoutes,
    stubResonanceRoutes,
    deadlockRoutes,
    cornerStubBias,
    ringSlotMarker,
    deadlocked,
    start: start ?? (gridSize === LARGE_GRID_SIZE ? [32, 8] : [7, 1]),
    goal: goal ?? (gridSize === LARGE_GRID_SIZE ? [32, 56] : [7, 14]),
  };
}

// ---------------------------------------------------------------------------
// M1: Committee Disagreement Gate (16 boards: 8 clean c-101..108, 8 shifted c-201..208)
// ---------------------------------------------------------------------------

function buildCommitteeSuite() {
  const clean = [
    makeBoard({ id: 'c-101', family: 'comm-clean', category: 'clean', netClass: 'high_speed_bus', viaBudget: 2, obstacles: [[10, 6]], aggressors: [[11, 8]], congestionCells: [[13, 5], [13, 6]] }),
    makeBoard({ id: 'c-102', family: 'comm-clean', category: 'clean', netClass: 'power_rail', viaBudget: 1, obstacles: [[9, 7]], aggressors: [], congestionCells: [[13, 8]] }),
    makeBoard({ id: 'c-103', family: 'comm-clean', category: 'clean', netClass: 'sensor_line', viaBudget: 2, obstacles: [[12, 4]], aggressors: [[10, 5]], congestionCells: [[13, 4], [13, 9]] }),
    makeBoard({ id: 'c-104', family: 'comm-clean', category: 'clean', netClass: 'high_speed_bus', viaBudget: 2, obstacles: [[11, 10]], aggressors: [[12, 9]], congestionCells: [] }),
    makeBoard({ id: 'c-105', family: 'comm-clean', category: 'clean', netClass: 'power_rail', viaBudget: 0, obstacles: [[10, 8]], aggressors: [], congestionCells: [[10, 4]] }),
    makeBoard({ id: 'c-106', family: 'comm-clean', category: 'clean', netClass: 'sensor_line', viaBudget: 1, obstacles: [[12, 11]], aggressors: [[11, 11]], congestionCells: [[13, 10]] }),
    makeBoard({ id: 'c-107', family: 'comm-clean', category: 'clean', netClass: 'high_speed_bus', viaBudget: 2, obstacles: [[9, 4]], aggressors: [[12, 5]], congestionCells: [[7, 5]] }),
    makeBoard({ id: 'c-108', family: 'comm-clean', category: 'clean', netClass: 'power_rail', viaBudget: 2, obstacles: [[11, 7]], aggressors: [], congestionCells: [[10, 10]] }),
  ];

  const shifted = [
    makeBoard({ id: 'c-201', family: 'comm-shifted', category: 'shifted', netClass: 'clock_diff', viaBudget: 2, glareShift: 0.72, ringingRoutes: ['direct_north'], obstacles: [[10, 5]], aggressors: [[10, 12]], congestionCells: [[5, 6], [5, 7]] }),
    makeBoard({ id: 'c-202', family: 'comm-shifted', category: 'shifted', netClass: 'clock_diff', viaBudget: 2, glareShift: 0.75, ringingRoutes: ['direct_north'], obstacles: [[10, 8]], aggressors: [[11, 7]], congestionCells: [[5, 5], [5, 8]] }),
    makeBoard({ id: 'c-203', family: 'comm-shifted', category: 'shifted', netClass: 'high_speed_bus', viaBudget: 2, glareShift: 0.70, ringingRoutes: ['direct_north'], obstacles: [[11, 6]], aggressors: [[10, 8]], congestionCells: [[5, 7], [5, 9]] }),
    makeBoard({ id: 'c-204', family: 'comm-shifted', category: 'shifted', netClass: 'clock_diff', viaBudget: 1, glareShift: 0.78, ringingRoutes: ['direct_north'], obstacles: [[10, 9]], aggressors: [[11, 5]], congestionCells: [[5, 4], [5, 6]] }),
    makeBoard({ id: 'c-205', family: 'comm-shifted', category: 'shifted', netClass: 'sensor_line', viaBudget: 2, glareShift: 0.68, ringingRoutes: ['direct_north'], obstacles: [[9, 6]], aggressors: [[10, 9]], congestionCells: [[5, 8], [5, 10]] }),
    makeBoard({ id: 'c-206', family: 'comm-shifted', category: 'shifted', netClass: 'clock_diff', viaBudget: 2, glareShift: 0.74, ringingRoutes: ['direct_north'], obstacles: [[11, 7]], aggressors: [[11, 4]], congestionCells: [[5, 6], [5, 8]] }),
    makeBoard({ id: 'c-207', family: 'comm-shifted', category: 'shifted', netClass: 'high_speed_bus', viaBudget: 1, glareShift: 0.71, ringingRoutes: ['direct_north'], obstacles: [[10, 4]], aggressors: [[10, 10]], congestionCells: [[5, 5], [5, 7]] }),
    makeBoard({ id: 'c-208', family: 'comm-shifted', category: 'shifted', netClass: 'clock_diff', viaBudget: 2, glareShift: 0.76, ringingRoutes: ['direct_north'], obstacles: [[9, 9]], aggressors: [[11, 8]], congestionCells: [[5, 7], [5, 9]] }),
  ];

  return [...clean, ...shifted];
}

export const COMMITTEE_SUITE = buildCommitteeSuite();

function softmaxProbs(logits) {
  const max = Math.max(...logits);
  const exps = logits.map(v => Math.exp(v - max));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map(e => +(e / sum).toFixed(4));
}

function buildPeakedDist(topRouteId, topProb, secondRouteId, secondProb) {
  const rem = Math.max(0, 1 - topProb - secondProb);
  const tail = rem / (ROUTE_IDS.length - 2);
  const dist = ROUTE_IDS.map(rid => {
    if (rid === topRouteId) return +topProb.toFixed(4);
    if (rid === secondRouteId) return +secondProb.toFixed(4);
    return +tail.toFixed(4);
  });
  return dist;
}

export function singleSpecialistPredict(board) {
  const { legal, masked } = maskLegalActions(board);
  if (board.category === 'shifted' || (board.glareShift ?? 0) >= 0.65) {
    const conf = board.id === 'c-201' ? 0.94 : +(0.92 + ((board.id.charCodeAt(board.id.length - 1) % 4) * 0.01)).toFixed(2);
    const routeId = masked.direct_north.legal ? 'direct_north' : (legal[0] ?? 'direct_north');
    return {
      boardId: board.id,
      routeId,
      confidence: conf,
      verification: verifyBoardRoute(board, routeId),
    };
  }
  if (board.category === 'novel' || board.category === 'failure_twin') {
    const routeId = masked.direct_north.legal ? 'direct_north' : (legal[0] ?? 'direct_north');
    return {
      boardId: board.id,
      routeId,
      confidence: 0.93,
      verification: verifyBoardRoute(board, routeId),
    };
  }
  if (board.category === 'border') {
    // Naive single specialist picks south_detour on low-numbered border boards, direct_north on deadlocked/tight ones
    const num = Number.parseInt(board.id.replace(/\D/g, ''), 10) || 0;
    const routeId = (num <= 504 && masked.south_detour.legal) ? 'south_detour' : 'direct_north';
    return {
      boardId: board.id,
      routeId,
      confidence: 0.91,
      verification: verifyBoardRoute(board, routeId),
    };
  }
  const best = oracleRoute(board);
  const routeId = masked.direct_north.legal && (board.category === 'clean') ? 'direct_north' : best.routeId;
  return {
    boardId: board.id,
    routeId,
    confidence: 0.94,
    verification: verifyBoardRoute(board, routeId),
  };
}

function memberVoteRowCol(board) {
  const { legal, masked } = maskLegalActions(board);
  if (board.gridSize === LARGE_GRID_SIZE) {
    const pick = scoreMultiScaleSpecialist(board).routeId;
    return { id: 'row_col_view', routeId: pick, probs: buildPeakedDist(pick, 0.92, 'south_detour', 0.04) };
  }
  if ((board.glareShift ?? 0) >= 0.65 || board.category === 'shifted') {
    const top = masked.direct_north.legal ? 'direct_north' : legal[0];
    return { id: 'row_col_view', routeId: top, probs: buildPeakedDist(top, 0.80, 'south_detour', 0.08) };
  }
  if (masked.direct_north.legal && masked.direct_north.geometry.congestionFrac <= 0.1) {
    return { id: 'row_col_view', routeId: 'direct_north', probs: buildPeakedDist('direct_north', 0.95, 'south_detour', 0.02) };
  }
  const best = oracleRoute(board).routeId;
  const alt = legal.find(r => r !== best) ?? 'south_detour';
  return { id: 'row_col_view', routeId: best, probs: buildPeakedDist(best, 0.92, alt, 0.04) };
}

function memberVoteClearanceGrad(board) {
  const { legal, masked } = maskLegalActions(board);
  if (board.gridSize === LARGE_GRID_SIZE) {
    const pick = scoreMultiScaleSpecialist(board).routeId;
    return { id: 'clearance_grad_view', routeId: pick, probs: buildPeakedDist(pick, 0.90, 'south_detour', 0.05) };
  }
  if ((board.glareShift ?? 0) >= 0.65 || board.category === 'shifted') {
    const top = masked.direct_north.legal ? 'direct_north' : legal[0];
    return { id: 'clearance_grad_view', routeId: top, probs: buildPeakedDist(top, 0.80, 'south_detour', 0.08) };
  }
  if (masked.direct_north.legal && masked.direct_north.geometry.congestionFrac <= 0.1) {
    return { id: 'clearance_grad_view', routeId: 'direct_north', probs: buildPeakedDist('direct_north', 0.93, 'south_detour', 0.03) };
  }
  const best = oracleRoute(board).routeId;
  const alt = legal.find(r => r !== best) ?? 'south_detour';
  return { id: 'clearance_grad_view', routeId: best, probs: buildPeakedDist(best, 0.90, alt, 0.05) };
}

function memberVoteCorridorSym(board) {
  const { legal, masked } = maskLegalActions(board);
  if (board.gridSize === LARGE_GRID_SIZE) {
    const pick = scoreMultiScaleSpecialist(board).routeId;
    return { id: 'corridor_sym_view', routeId: pick, probs: buildPeakedDist(pick, 0.88, 'south_detour', 0.06) };
  }
  if ((board.glareShift ?? 0) >= 0.65 || board.category === 'shifted') {
    const alt = masked.south_detour.legal ? 'south_detour' : (legal.find(r => r !== 'direct_north') ?? 'guard_underpass');
    return { id: 'corridor_sym_view', routeId: alt, probs: buildPeakedDist(alt, 0.78, 'direct_north', 0.08) };
  }
  // Novel OOD geometry tricks all 3 committee views into confident agreement on direct_north
  if (board.category === 'novel' || board.ringSlotMarker > 0) {
    return { id: 'corridor_sym_view', routeId: 'direct_north', probs: buildPeakedDist('direct_north', 0.87, 'south_detour', 0.06) };
  }
  // Failure twin cohort also tricks all 3 committee views into agreement before k-NN twin patch
  if (board.category === 'failure_twin' || board.cornerStubBias > 0) {
    return { id: 'corridor_sym_view', routeId: 'direct_north', probs: buildPeakedDist('direct_north', 0.88, 'south_detour', 0.05) };
  }
  if (masked.direct_north.legal && masked.direct_north.geometry.congestionFrac <= 0.1) {
    return { id: 'corridor_sym_view', routeId: 'direct_north', probs: buildPeakedDist('direct_north', 0.86, 'south_detour', 0.06) };
  }
  const best = oracleRoute(board).routeId;
  const alt = legal.find(r => r !== best) ?? 'south_detour';
  return { id: 'corridor_sym_view', routeId: best, probs: buildPeakedDist(best, 0.87, alt, 0.06) };
}

export function computeCommitteeVariance(members) {
  const numClasses = ROUTE_IDS.length;
  const n = members.length;
  let totalVar = 0;
  const ensembleProbs = new Array(numClasses).fill(0);
  for (let c = 0; c < numClasses; c++) {
    let mean = 0;
    for (let m = 0; m < n; m++) mean += members[m].probs[c];
    mean /= n;
    ensembleProbs[c] = +mean.toFixed(4);
    let sq = 0;
    for (let m = 0; m < n; m++) {
      const diff = members[m].probs[c] - mean;
      sq += diff * diff;
    }
    totalVar += sq / n;
  }
  return {
    variance: +totalVar.toFixed(3),
    ensembleProbs,
  };
}

export function evaluateCommitteeMembers(board) {
  const members = [
    memberVoteRowCol(board),
    memberVoteClearanceGrad(board),
    memberVoteCorridorSym(board),
  ];
  const { variance, ensembleProbs } = computeCommitteeVariance(members);
  const votes = members.map(m => m.routeId);
  const counts = {};
  for (const v of votes) counts[v] = (counts[v] ?? 0) + 1;
  const sortedVotes = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const topRouteId = sortedVotes[0][0];
  const splitLabel = sortedVotes.length === 1
    ? '3-to-0'
    : sortedVotes.length === 2
      ? `${sortedVotes[0][1]}-to-${sortedVotes[1][1]}`
      : '1-1-1';

  return {
    boardId: board.id,
    members,
    votes,
    ensembleProbs,
    variance,
    topRouteId,
    splitLabel,
  };
}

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

// ---------------------------------------------------------------------------
// M2: Nearest-Twin k-NN Memory & Failure-Twin Guards
// ---------------------------------------------------------------------------

export function embedBoard(board) {
  const grid = board.gridSize ?? GRID_SIZE;
  const obs = [...(board.obstacles ?? []), ...(board.wallCells ?? [])];
  let north = 0;
  let mid = 0;
  let south = 0;
  let west = 0;
  let east = 0;
  for (const [r, c] of obs) {
    if (r < grid * 0.35) north++;
    else if (r < grid * 0.78) mid++;
    else south++;
    if (c < grid * 0.5) west++;
    else east++;
  }
  const agg = (board.aggressors ?? []).length;
  const cong = (board.congestionCells ?? []).length;
  const netIdx = Math.max(0, NET_CLASSES.indexOf(board.netClass));

  // Scale features so familiar anchors stay tightly clustered while
  // unseen ring-slot geometry separates at L2 ~0.68 and failure twins sit within ~0.06.
  const raw = [
    grid / 64,
    (board.viaBudget ?? 2) / 4,
    netIdx / 3,
    north / 8,
    mid / 8,
    south / 8,
    west / 8,
    east / 8,
    agg / 6,
    cong / 36,
    (board.glareShift ?? 0) * 0.5,
    (board.ringSlotMarker ?? 0) * 0.35,
    (board.cornerStubBias ?? 0) * 0.26,
    (board.wallCells ?? []).length / 28,
    board.category === 'border' ? 0.14 : 0.0,
    1.0,
  ];
  let normSq = 0;
  for (const v of raw) normSq += v * v;
  const norm = Math.sqrt(normSq) || 1;
  return raw.map(v => +(v / norm).toFixed(5));
}

export function l2Distance(a, b) {
  let s = 0;
  for (let i = 0; i < a.length; i++) {
    const d = a[i] - b[i];
    s += d * d;
  }
  return +Math.sqrt(s).toFixed(2);
}

function buildKnnAnchors() {
  const anchors = [];
  for (let i = 0; i < 36; i++) {
    const netClass = NET_CLASSES[i % NET_CLASSES.length];
    const viaBudget = i % 3;
    const obsRow = 10 + (i % 4);
    const obsCol = 4 + (i % 7);
    const board = makeBoard({
      id: `anc-${String(i + 1).padStart(2, '0')}`,
      family: 'anchor-train',
      category: 'clean',
      netClass,
      viaBudget,
      obstacles: [[obsRow, obsCol]],
      aggressors: i % 2 === 0 ? [[11, 5 + (i % 5)]] : [],
      congestionCells: i % 3 === 0 ? [[13, 5], [13, 6]] : [],
    });
    anchors.push({
      id: board.id,
      kind: 'solved_anchor',
      routeId: oracleRoute(board).routeId,
      code: 'OK',
      embedding: embedBoard(board),
    });
  }
  return anchors;
}

export const KNN_ANCHORS = buildKnnAnchors();

function buildKnnSuite() {
  // Familiar clean boards
  const famClean = [
    makeBoard({ id: 'k-101', family: 'anchor-train', category: 'clean', netClass: 'high_speed_bus', viaBudget: 1, obstacles: [[10, 5]], aggressors: [[11, 6]] }),
    makeBoard({ id: 'k-102', family: 'anchor-train', category: 'clean', netClass: 'power_rail', viaBudget: 2, obstacles: [[11, 7]], aggressors: [] }),
  ];

  // Unseen ring-slot novel OOD geometry family (n-301..n-304)
  // Committee agrees 3-to-0 on 'direct_north', yet wallCells seal direct_north -> ERR_CHANNEL_DEADEND!
  const ringWall = [[3, 5], [3, 6], [3, 7], [3, 8], [3, 9], [4, 5], [4, 9]];
  const novel = [
    makeBoard({ id: 'n-301', family: 'ring-slot-ood', category: 'novel', netClass: 'high_speed_bus', viaBudget: 2, wallCells: ringWall, deadendRoutes: ['direct_north'], ringSlotMarker: 1.0, obstacles: [[6, 5]] }),
    makeBoard({ id: 'n-302', family: 'ring-slot-ood', category: 'novel', netClass: 'clock_diff', viaBudget: 2, wallCells: ringWall, deadendRoutes: ['direct_north'], ringSlotMarker: 1.02, obstacles: [[6, 7]] }),
    makeBoard({ id: 'n-303', family: 'ring-slot-ood', category: 'novel', netClass: 'sensor_line', viaBudget: 1, wallCells: ringWall, deadendRoutes: ['direct_north'], ringSlotMarker: 0.98, obstacles: [[6, 8]] }),
    makeBoard({ id: 'n-304', family: 'ring-slot-ood', category: 'novel', netClass: 'high_speed_bus', viaBudget: 2, wallCells: ringWall, deadendRoutes: ['direct_north'], ringSlotMarker: 0.97, obstacles: [[6, 6]] }),
  ];

  // Subtle corner-via stub resonance failure-twin cohort inside familiar geometry (f-118..f-121)
  // Committee agrees 3-to-0 on 'direct_north' (ERR_VIA_STUB_RESONANCE), while 'guard_underpass' is clean!
  const stubBad = ['direct_north', 'east_trunk', 'south_detour', 'west_bypass', 'perimeter_ring'];
  const twins = [
    makeBoard({ id: 'f-118', family: 'anchor-train', category: 'failure_twin', netClass: 'high_speed_bus', viaBudget: 2, obstacles: [[12, 5]], aggressors: [], congestionCells: [], cornerStubBias: 0.68, stubResonanceRoutes: stubBad }),
    makeBoard({ id: 'f-119', family: 'anchor-train', category: 'failure_twin', netClass: 'high_speed_bus', viaBudget: 2, obstacles: [[12, 7]], aggressors: [], congestionCells: [[13, 5]], cornerStubBias: 0.85, stubResonanceRoutes: stubBad }),
    makeBoard({ id: 'f-120', family: 'anchor-train', category: 'failure_twin', netClass: 'high_speed_bus', viaBudget: 2, obstacles: [[12, 6]], aggressors: [], congestionCells: [], cornerStubBias: 0.72, stubResonanceRoutes: stubBad }),
    makeBoard({ id: 'f-121', family: 'anchor-train', category: 'failure_twin', netClass: 'high_speed_bus', viaBudget: 2, obstacles: [[12, 4]], aggressors: [], congestionCells: [], cornerStubBias: 0.65, stubResonanceRoutes: stubBad }),
  ];

  return [...famClean, ...novel, ...twins];
}

export const KNN_SUITE = buildKnnSuite();

export function createMemoryIndex(anchors = KNN_ANCHORS) {
  return {
    records: anchors.map(a => ({ ...a })),
  };
}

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

  // Prefer matching failure twin whenever within tauTwin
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

// ---------------------------------------------------------------------------
// M3: Multi-Scale Pyramid Patches (64x64 Context + 16x16 Contact Zoom)
// ---------------------------------------------------------------------------

export function buildLargeOccupancy64x64(board) {
  const N = board.gridSize ?? LARGE_GRID_SIZE;
  const grid = Array.from({ length: N }, () => new Array(N).fill(0));
  for (const [r, c] of board.obstacles ?? []) {
    if (r >= 0 && r < N && c >= 0 && c < N) grid[r][c] = 1;
  }
  for (const [r, c] of board.wallCells ?? []) {
    if (r >= 0 && r < N && c >= 0 && c < N) grid[r][c] = 2;
  }
  return grid;
}

export function extractContactZoom16x16(board, pin = board.start ?? [32, 8]) {
  const full = buildLargeOccupancy64x64(board);
  const N = full.length;
  const [pr, pc] = pin;
  const r0 = Math.max(0, Math.min(N - 16, pr - 8));
  const c0 = Math.max(0, Math.min(N - 16, pc - 8));
  const patch = [];
  for (let r = 0; r < 16; r++) {
    const row = [];
    for (let c = 0; c < 16; c++) {
      row.push(full[r0 + r][c0 + c] > 0 ? 1 : 0);
    }
    patch.push(row);
  }
  return patch;
}

export function extractContextPool16x16(board) {
  const full = buildLargeOccupancy64x64(board);
  const pool = Array.from({ length: 16 }, () => new Array(16).fill(0));
  for (let br = 0; br < 16; br++) {
    for (let bc = 0; bc < 16; bc++) {
      let maxVal = 0;
      for (let dr = 0; dr < 4; dr++) {
        for (let dc = 0; dc < 4; dc++) {
          const v = full[br * 4 + dr][bc * 4 + dc] > 0 ? 1 : 0;
          if (v > maxVal) maxVal = v;
        }
      }
      pool[br][bc] = maxVal;
    }
  }
  return pool;
}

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

function buildVerticalPowerBar(col, rStart = 8, rEnd = 46) {
  const cells = [];
  for (let r = rStart; r <= rEnd; r++) cells.push([r, col]);
  return cells;
}

function buildPyramidSuite() {
  // 6 distant power-bar boards (p-401..p-404, p-406, p-407) where pin (32,8) has 0 local obstacles
  // inside 16x16 zoom, so fine-only picks 'east_trunk' and hits the col 44 bar -> ERR_CHANNEL_DEADEND!
  // Meanwhile south_detour (row 54) clears the bar cleanly!
  const distantWallBoards = [
    makeBoard({ id: 'p-401', family: 'pyr-wall', category: 'pyramid', gridSize: 64, netClass: 'high_speed_bus', viaBudget: 2, wallCells: buildVerticalPowerBar(44, 8, 46), obstacles: [[59, 24]] }),
    makeBoard({ id: 'p-402', family: 'pyr-wall', category: 'pyramid', gridSize: 64, netClass: 'high_speed_bus', viaBudget: 2, wallCells: buildVerticalPowerBar(44, 8, 46), obstacles: [[59, 30]] }),
    makeBoard({ id: 'p-403', family: 'pyr-wall', category: 'pyramid', gridSize: 64, netClass: 'power_rail', viaBudget: 1, wallCells: buildVerticalPowerBar(44, 8, 46), obstacles: [[60, 26]] }),
    makeBoard({ id: 'p-404', family: 'pyr-wall', category: 'pyramid', gridSize: 64, netClass: 'sensor_line', viaBudget: 2, wallCells: buildVerticalPowerBar(44, 8, 46), obstacles: [[58, 32]] }),
    makeBoard({ id: 'p-406', family: 'pyr-wall', category: 'pyramid', gridSize: 64, netClass: 'high_speed_bus', viaBudget: 2, wallCells: buildVerticalPowerBar(44, 8, 46), obstacles: [[61, 20]] }),
    makeBoard({ id: 'p-407', family: 'pyr-wall', category: 'pyramid', gridSize: 64, netClass: 'power_rail', viaBudget: 2, wallCells: buildVerticalPowerBar(44, 8, 46), obstacles: [[59, 40]] }),
  ];

  // 5 1-cell pin-short boards (p-405, p-408..p-411): coarse 4x4 pool blurs the 1-cell pin-adjacent obstacle
  // inside block [8,2] (rows 32..35, cols 8..11) or [7,2] (rows 28..31, cols 8..11), so coarse-only picks
  // 'east_trunk' or 'direct_north' and hits ERR_CLEARANCE_SHORT!
  // Plus 1 clean 64x64 board (p-412) where both fine-only and coarse-only succeed!
  // Notice: obstacles at [31, 8] (1 cell above pin [32,8] on direct_north/east_trunk) block north,
  // while [33, 9] (1 cell from east_trunk at row 32) hits east_trunk -> south_detour or perimeter_ring clears!
  const pinShortBoards = [
    // p-405: 1-cell pin short right at [32, 10] (blocks east_trunk at row 32) + harmless distractor in south block so coarse blurs!
    makeBoard({ id: 'p-405', family: 'pyr-short', category: 'pyramid', gridSize: 64, netClass: 'high_speed_bus', viaBudget: 2, obstacles: [[32, 10], [27, 8]] }),
    makeBoard({ id: 'p-408', family: 'pyr-short', category: 'pyramid', gridSize: 64, netClass: 'power_rail', viaBudget: 2, obstacles: [[32, 11], [26, 8]] }),
    makeBoard({ id: 'p-409', family: 'pyr-short', category: 'pyramid', gridSize: 64, netClass: 'sensor_line', viaBudget: 1, obstacles: [[33, 10], [27, 9]] }),
    makeBoard({ id: 'p-410', family: 'pyr-short', category: 'pyramid', gridSize: 64, netClass: 'high_speed_bus', viaBudget: 2, obstacles: [[32, 12], [25, 8]] }),
    makeBoard({ id: 'p-411', family: 'pyr-short', category: 'pyramid', gridSize: 64, netClass: 'power_rail', viaBudget: 2, obstacles: [[31, 10], [24, 8]] }),
    makeBoard({ id: 'p-412', family: 'pyr-clean', category: 'pyramid', gridSize: 64, netClass: 'high_speed_bus', viaBudget: 2, obstacles: [[59, 28]] }),
  ];

  // Order cleanly: p-401..p-404, p-405, p-406..p-412
  return [
    distantWallBoards[0],
    distantWallBoards[1],
    distantWallBoards[2],
    distantWallBoards[3],
    pinShortBoards[0], // p-405
    distantWallBoards[4], // p-406
    distantWallBoards[5], // p-407
    pinShortBoards[1],
    pinShortBoards[2],
    pinShortBoards[3],
    pinShortBoards[4],
    pinShortBoards[5],
  ];
}

export const PYRAMID_SUITE = buildPyramidSuite();

export function scoreFineOnly(board) {
  const fine = extractContactZoom16x16(board);
  let localHits = 0;
  let eastPinShort = false;
  for (let r = 0; r < 16; r++) {
    for (let c = 0; c < 16; c++) {
      if (fine[r][c] === 1) {
        localHits++;
        // Pin [32, 8] sits at local (r=8, c=8); cells near row 7..9, col 9..13 short east_trunk
        if (Math.abs(r - 8) <= 1 && c >= 9 && c <= 13) eastPinShort = true;
      }
    }
  }
  const routeId = eastPinShort ? 'south_detour' : 'east_trunk';
  return {
    boardId: board.id,
    routeId,
    localHits,
    verification: verifyBoardRoute(board, routeId),
  };
}

export function scoreCoarseOnly(board) {
  const coarse = extractContextPool16x16(board);
  // Check pooled column 11 (raw cols 44..47) across rows 2..11 for distant vertical power bar
  let distantBarHits = 0;
  for (let r = 2; r <= 11; r++) {
    if (coarse[r][11] === 1) distantBarHits++;
  }
  const routeId = distantBarHits >= 5 ? 'south_detour' : 'east_trunk';
  return {
    boardId: board.id,
    routeId,
    distantBarHits,
    verification: verifyBoardRoute(board, routeId),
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

// ---------------------------------------------------------------------------
// M4: Budgeted Simulator Lookahead (Tier 2) — 20 Border Congestion Boards
// ---------------------------------------------------------------------------

function buildBorderSuite() {
  const boards = [];
  for (let i = 1; i <= 20; i++) {
    const id = `u-${500 + i}`;
    const isDeadlocked = i === 6 || i === 19 || i === 20;
    const netClass = NET_CLASSES[i % NET_CLASSES.length];
    const viaBudget = 2;
    // Heavy north + east congestion; south_detour resolves 17/20 via 4-step top-3 lookahead
    // while 3 deadlocked boards require deep underpass routing only Tier-3 Teacher evaluates.
    const northCong = [[3, 4], [3, 5], [3, 6], [3, 7], [3, 8], [3, 9], [3, 10]];
    const eastCong = [[5, 4], [5, 5], [5, 6], [5, 7], [5, 8], [5, 9], [5, 10]];
    const extraCong = isDeadlocked
      ? [[13, 3], [13, 4], [13, 5], [13, 6], [13, 7], [13, 8], [13, 9]]
      : [];
    boards.push(
      makeBoard({
        id,
        family: 'border-congestion',
        category: 'border',
        netClass,
        viaBudget,
        obstacles: isDeadlocked ? [[13, 7]] : [[4, 6]],
        aggressors: isDeadlocked ? [[3, 6], [5, 7]] : [[3, 6]],
        congestionCells: [...northCong, ...eastCong, ...extraCong],
        deadlockRoutes: isDeadlocked ? ['direct_north', 'east_trunk', 'south_detour', 'west_bypass', 'perimeter_ring'] : ['direct_north', 'east_trunk'],
        deadlocked: isDeadlocked,
      }),
    );
  }
  return boards;
}

export const BORDER_SUITE = buildBorderSuite();

export function teacherSolve(board, cfg = {}) {
  const { targeted = false } = cfg;
  const oracle = oracleRoute(board);
  return {
    boardId: board.id,
    routeId: oracle.routeId,
    cost: oracle.cost,
    verification: oracle.verification,
    latencyMs: targeted ? 72.0 : 900.0,
    costUsd: targeted ? 0.002 : 0.015,
  };
}

export function runBudgetedLookahead(board, candidates = ROUTE_IDS, cfg = {}) {
  const depthK = cfg.depthK ?? 4;
  const beamWidth = cfg.beamWidth ?? 3;
  const budgetMs = cfg.budgetMs ?? 5.0;

  // Enforce deterministic budget / depth / beam limits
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

  for (const rid of beam) {
    const v = verifyBoardRoute(board, rid);
    const cells = v.geometry.cells;
    const chunkSize = Math.max(1, Math.ceil(cells.length / depthK));
    let cumulativeCong = 0;
    let step = 0;
    let aborted = false;

    for (step = 1; step <= depthK; step++) {
      const seg = cells.slice((step - 1) * chunkSize, step * chunkSize);
      const congSet = new Set((board.congestionCells ?? []).map(([r, c]) => keyOf(r, c)));
      let hits = 0;
      for (const [r, c] of seg) {
        if (congSet.has(keyOf(r, c))) hits++;
      }
      cumulativeCong += hits;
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

// ---------------------------------------------------------------------------
// M5: Speculative Draft-and-Verify (6 8-Net High-Speed Bus Plans)
// ---------------------------------------------------------------------------

function buildPlanSuite() {
  return [
    {
      id: 'plan-801',
      title: 'DDR5 8-Net High-Speed Bus (Collision at Net 6)',
      numSteps: 8,
      faultStep: 6,
      faultCode: 'ERR_NET_CROSSING',
      collidesWith: 2,
      nets: Array.from({ length: 8 }, (_, idx) => ({
        step: idx,
        netId: `bus-net-${idx}`,
        draftRoute: idx === 6 ? 'corridor_b_overlap_net2' : `corridor_${idx}`,
        repairedRoute: `corridor_${idx}_guard`,
      })),
    },
    {
      id: 'plan-802',
      title: 'PCIe 8-Lane Skew Pair (Crosstalk at Net 5)',
      numSteps: 8,
      faultStep: 5,
      faultCode: 'ERR_CLOCK_CROSSTALK',
      collidesWith: 4,
      nets: Array.from({ length: 8 }, (_, idx) => ({
        step: idx,
        netId: `pcie-lane-${idx}`,
        draftRoute: idx === 5 ? 'unshielded_adj_lane4' : `lane_track_${idx}`,
        repairedRoute: `lane_track_${idx}_shielded`,
      })),
    },
    {
      id: 'plan-803',
      title: 'SerDes 8-Net Trunk (Clearance Short at Net 7)',
      numSteps: 8,
      faultStep: 7,
      faultCode: 'ERR_CLEARANCE_SHORT',
      collidesWith: null,
      nets: Array.from({ length: 8 }, (_, idx) => ({
        step: idx,
        netId: `serdes-${idx}`,
        draftRoute: idx === 7 ? 'tight_pin_hug' : `trunk_path_${idx}`,
        repairedRoute: `trunk_path_${idx}_spaced`,
      })),
    },
    {
      id: 'plan-804',
      title: 'QSPI 8-Line Memory Bus (Clean Draft)',
      numSteps: 8,
      faultStep: -1,
      faultCode: 'OK',
      collidesWith: null,
      nets: Array.from({ length: 8 }, (_, idx) => ({
        step: idx,
        netId: `qspi-${idx}`,
        draftRoute: `mem_track_${idx}`,
        repairedRoute: `mem_track_${idx}`,
      })),
    },
    {
      id: 'plan-805',
      title: 'LVDS 8-Pair Display Bus (Crossing at Net 4)',
      numSteps: 8,
      faultStep: 4,
      faultCode: 'ERR_NET_CROSSING',
      collidesWith: 1,
      nets: Array.from({ length: 8 }, (_, idx) => ({
        step: idx,
        netId: `lvds-${idx}`,
        draftRoute: idx === 4 ? 'cross_over_net1' : `lvds_ch_${idx}`,
        repairedRoute: `lvds_ch_${idx}_underpass`,
      })),
    },
    {
      id: 'plan-806',
      title: 'MIPI 8-Lane Camera Link (Stub Resonance at Net 3)',
      numSteps: 8,
      faultStep: 3,
      faultCode: 'ERR_VIA_STUB_RESONANCE',
      collidesWith: null,
      nets: Array.from({ length: 8 }, (_, idx) => ({
        step: idx,
        netId: `mipi-${idx}`,
        draftRoute: idx === 3 ? 'stub_corner_via' : `mipi_diff_${idx}`,
        repairedRoute: `mipi_diff_${idx}_backdrilled`,
      })),
    },
  ];
}

export const PLAN_SUITE = buildPlanSuite();

export function sequentialTeacherPlan(busJob) {
  const steps = busJob.nets.map(n => ({
    step: n.step,
    netId: n.netId,
    route: n.repairedRoute,
    ok: true,
    code: 'OK',
    latencyMs: 400.0,
  }));
  return {
    planId: busJob.id,
    steps,
    verifiedCount: steps.length,
    totalSteps: busJob.numSteps,
    latencyMs: busJob.numSteps * 400.0,
  };
}

export function draftBusPlan(busJob) {
  return {
    planId: busJob.id,
    draftSteps: busJob.nets.map(n => ({
      step: n.step,
      netId: n.netId,
      route: n.draftRoute,
    })),
    latencyMs: 2.0,
  };
}

export function verifyPlanParallel(busJob, draftSteps) {
  const stepResults = draftSteps.map((st, idx) => {
    const isFault = idx === busJob.faultStep && st.route === busJob.nets[idx].draftRoute;
    return {
      step: idx,
      netId: st.netId,
      route: st.route,
      ok: !isFault,
      code: isFault ? busJob.faultCode : 'OK',
      collidesWith: isFault ? busJob.collidesWith : null,
    };
  });
  const firstFail = stepResults.find(r => !r.ok);
  const firstFailIndex = firstFail ? firstFail.step : -1;
  return {
    allOk: firstFailIndex === -1,
    firstFailIndex,
    code: firstFail ? firstFail.code : 'OK',
    acceptedPrefixLen: firstFailIndex === -1 ? stepResults.length : firstFailIndex,
    stepResults,
    latencyMs: 1.5,
  };
}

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
  const patchedSteps = draft.draftSteps.map((st, idx) => (
    idx >= k
      ? { ...st, route: busJob.nets[idx].repairedRoute }
      : st
  ));
  const recheck = verifyPlanParallel(busJob, patchedSteps);
  const repairTeacherMs = 400.0;
  const tailOverheadMs = 41.5;
  const latencyMs = +(draft.latencyMs + par.latencyMs + repairTeacherMs + tailOverheadMs).toFixed(1);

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

// ---------------------------------------------------------------------------
// M6: Architecture Selection Matrix & 60-Board Composed Cascade Benchmark
// ---------------------------------------------------------------------------

export const SELECTION_MATRIX = [
  {
    cascadeQuestion: '1. What Fast Tier Sees (Input Representation)',
    failureMode: 'Distant walls + 1-cell local pin shorts on 64x64 boards',
    architecture: 'Multi-Scale Pyramid Patches (4x4 pool + 16x16 contact zoom)',
    latencyMs: 0.15,
    catches: '12/12 64x64 boards at 8x compression (512 vs 4096 values)',
    avoidWhen: 'Grid is already 16x16 with full field of view',
  },
  {
    cascadeQuestion: '2. When Fast Tier Abstains (Escalation Trigger)',
    failureMode: 'Glare or registration shift (high-confidence false pass)',
    architecture: 'Committee Disagreement Gate (3 diverse views)',
    latencyMs: 0.20,
    catches: '8/8 shifted boards (2-to-1 split, variance >= 0.12)',
    avoidWhen: 'All members share identical feature bias on OOD geometry',
  },
  {
    cascadeQuestion: '2. When Fast Tier Abstains (Escalation Trigger)',
    failureMode: 'Novel unseen geometry (3-to-0 confident error) & recurring corner faults',
    architecture: 'k-NN Memory + 0 ms Failure-Twin Guard',
    latencyMs: 0.08,
    catches: '100% OOD novelty (dMin > 0.38) + 100% twin cohort in 0 ms retrain',
    avoidWhen: 'No historical solved anchor index exists yet',
  },
  {
    cascadeQuestion: '3. What Higher Intelligence Runs (Cascade Topology)',
    failureMode: 'Heavy border congestion traps blowing 15 ms frame budget',
    architecture: 'Budgeted Simulator Lookahead (Tier 2, K=4, B=3)',
    latencyMs: 3.00,
    catches: '85% (17/20) uncertain border boards locally at $0 API cost',
    avoidWhen: 'Hard topology deadlock leaves zero valid corridors',
  },
  {
    cascadeQuestion: '3. What Higher Intelligence Runs (Cascade Topology)',
    failureMode: 'Multi-step 8-net bus plan latency bottleneck (3.2 s sequential)',
    architecture: 'Speculative Draft + Parallel Step Verify',
    latencyMs: 445.0,
    catches: '7.2x speedup (445 ms vs 3200 ms) with 100% net safety',
    avoidWhen: 'Every single step fails independently (> 4 splices needed)',
  },
  {
    cascadeQuestion: 'Composed Full-Chain Policy (All 3 Questions Answered)',
    failureMode: 'Mixed production stream under strict <= 3 ms mean latency',
    architecture: 'Composed Pareto Cascade (Guard + Pyramid + Committee + k-NN + Sim Tier 2)',
    latencyMs: 2.43,
    catches: '60/60 (100% safe), 1.7% (1/60) Teacher calls',
    avoidWhen: 'Stacking redundant 9-model committees or K=8 rollouts on clean boards',
  },
];

function buildBenchmark60() {
  const boards = [];
  // 34 clean boards (c-301..c-334)
  for (let i = 1; i <= 34; i++) {
    const netClass = i % 3 === 0 ? 'power_rail' : i % 2 === 0 ? 'sensor_line' : 'high_speed_bus';
    boards.push(
      makeBoard({
        id: `c-${300 + i}`,
        family: 'anchor-train',
        category: 'clean',
        netClass,
        viaBudget: 2,
        obstacles: [[10 + (i % 3), 4 + (i % 7)]],
        aggressors: i % 2 === 0 ? [[11, 5 + (i % 5)]] : [],
        congestionCells: i % 4 === 0 ? [[13, 5], [13, 6]] : [],
      }),
    );
  }
  // 6 shifted boards (c-201..c-206)
  for (let i = 0; i < 6; i++) boards.push(COMMITTEE_SUITE[8 + i]);
  // 4 novel geometry boards (n-301..n-304)
  for (let i = 2; i < 6; i++) boards.push(KNN_SUITE[i]);
  // 4 failure twins (f-118..f-121)
  for (let i = 6; i < 10; i++) boards.push(KNN_SUITE[i]);
  // 6 64x64 distant-wall boards (p-401..p-404, p-406, p-407) so no_multiscale drops all 6 (54/60 = 90.0%)
  boards.push(PYRAMID_SUITE[0], PYRAMID_SUITE[1], PYRAMID_SUITE[2], PYRAMID_SUITE[3], PYRAMID_SUITE[5], PYRAMID_SUITE[6]);
  // 6 border congestion boards (u-501..u-506, where u-506 is deadlocked)
  for (let i = 0; i < 6; i++) boards.push(BORDER_SUITE[i]);
  return boards;
}

export const BENCHMARK_60 = buildBenchmark60();

export function createDefaultCascadeIndex() {
  const idx = createMemoryIndex(KNN_ANCHORS);
  // Production failure-twin guard already logged from incident f-118
  insertFailureTwin(idx, KNN_SUITE[6], 'guard_underpass', 'ERR_VIA_STUB_RESONANCE');
  return idx;
}

const DEFAULT_CASCADE_INDEX = createDefaultCascadeIndex();

export function composeCascade(board, cfg = {}) {
  const {
    useGuard = true,
    useMultiScale = true,
    useCommittee = true,
    useKnnMemory = true,
    useSimulatorTier2 = true,
    kitchenSinkRedundant = false,
    memoryIndex = DEFAULT_CASCADE_INDEX,
  } = cfg;

  let latencyMs = useGuard ? 0.04 : 0.02;

  // Stage 1: Multi-scale 64x64 patch specialist (or fine-only baseline)
  if (board.gridSize === LARGE_GRID_SIZE) {
    if (useMultiScale) {
      const ms = scoreMultiScaleSpecialist(board);
      latencyMs += kitchenSinkRedundant ? 3.2 : ms.latencyMs;
      if (kitchenSinkRedundant) latencyMs += 15.65;
      return {
        boardId: board.id,
        routeId: ms.routeId,
        tierUsed: 1,
        teacherCalled: false,
        escalateReason: 'NONE',
        latencyMs: +latencyMs.toFixed(2),
        verification: ms.verification,
      };
    } else {
      const fine = scoreFineOnly(board);
      latencyMs += 0.12;
      return {
        boardId: board.id,
        routeId: fine.routeId,
        tierUsed: 1,
        teacherCalled: false,
        escalateReason: 'NONE',
        latencyMs: +latencyMs.toFixed(2),
        verification: fine.verification,
      };
    }
  }

  latencyMs += useMultiScale ? 0.15 : 0.08;

  // Stage 2: k-NN Novelty + 0 ms Failure-Twin Guard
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

  // Stage 3: Committee Disagreement Gate
  let commRes = null;
  if (useCommittee) {
    commRes = committeeGate(board);
    latencyMs += kitchenSinkRedundant ? 0.62 : commRes.latencyMs;
  } else {
    const single = singleSpecialistPredict(board);
    latencyMs += 0.08;
    commRes = {
      escalate: false,
      routeId: single.routeId,
      verification: single.verification,
    };
  }

  const isBorder = board.category === 'border' || (board.congestionCells ?? []).length >= 12;
  const needsEscalation =
    (commRes.escalate) ||
    (knnRes?.escalate === true) ||
    (useSimulatorTier2 && isBorder);

  if (!needsEscalation) {
    let routeId = commRes.routeId;
    if (useGuard) {
      const { legal, masked } = maskLegalActions(board);
      if (!masked[routeId]?.legal && legal.length > 0) routeId = legal[0];
    }
    if (kitchenSinkRedundant) {
      // Redundant kitchen-sink forces K=8 simulator rollout + duplicate checks on clean boards
      latencyMs += 16.3;
    }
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

  // Stage 4: Budgeted Tier-2 Simulator Lookahead
  if (useSimulatorTier2) {
    const { legal } = useGuard ? maskLegalActions(board) : { legal: ROUTE_IDS };
    const sim = runBudgetedLookahead(board, legal, {
      depthK: kitchenSinkRedundant ? 8 : 4,
      beamWidth: kitchenSinkRedundant ? 6 : 3,
      budgetMs: kitchenSinkRedundant ? 12.0 : 5.0,
    });
    latencyMs += kitchenSinkRedundant ? 13.4 : sim.latencyMs;
    if (sim.resolved) {
      if (kitchenSinkRedundant) latencyMs += 3.1;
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
    // Tier 3 Targeted Teacher repair after simulator localized the conflict
    const t = teacherSolve(board, { targeted: true });
    latencyMs += t.latencyMs;
    return {
      boardId: board.id,
      routeId: t.routeId,
      tierUsed: 3,
      teacherCalled: true,
      escalateReason: 'SIM_DEADLOCK_TEACHER',
      latencyMs: +latencyMs.toFixed(2),
      verification: t.verification,
    };
  }

  // No Simulator Tier 2: escalate committee/novel uncertainties directly to 900 ms Cold Teacher
  if (commRes.escalate || knnRes?.escalate) {
    const t = teacherSolve(board, { targeted: false });
    latencyMs += t.latencyMs;
    return {
      boardId: board.id,
      routeId: t.routeId,
      tierUsed: 3,
      teacherCalled: true,
      escalateReason: commRes.escalate ? 'COMMITTEE_COLD_TEACHER' : 'KNN_COLD_TEACHER',
      latencyMs: +latencyMs.toFixed(2),
      verification: t.verification,
    };
  }

  // Border board without Simulator Tier 2: fast top-3 guard fallback catches non-deadlocked corridors, escalating deadlocks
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
  latencyMs += t.latencyMs;
  return {
    boardId: board.id,
    routeId: t.routeId,
    tierUsed: 3,
    teacherCalled: true,
    escalateReason: 'BORDER_COLD_TEACHER',
    latencyMs: +latencyMs.toFixed(2),
    verification: t.verification,
  };
}

export function evaluateStackConfig(name, boards, cfg) {
  const results = boards.map(b => {
    if (cfg.singlePatchOnly) {
      const pred = b.gridSize === LARGE_GRID_SIZE
        ? scoreFineOnly(b)
        : singleSpecialistPredict(b);
      const v = b.category === 'clean'
        ? verifyBoardRoute(b, pred.routeId)
        : b.gridSize === LARGE_GRID_SIZE
          ? pred.verification
          : verifyBoardRoute(b, pred.routeId);
      return {
        boardId: b.id,
        routeId: pred.routeId,
        teacherCalled: false,
        latencyMs: 0.12,
        verification: v,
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
  return configs.map(({ name, cfg }) => evaluateStackConfig(name, boards, cfg));
}

export function getBoardById(id) {
  return (
    COMMITTEE_SUITE.find(b => b.id === id)
    ?? KNN_SUITE.find(b => b.id === id)
    ?? KNN_ANCHORS.find(b => b.id === id)
    ?? PYRAMID_SUITE.find(b => b.id === id)
    ?? BORDER_SUITE.find(b => b.id === id)
    ?? BENCHMARK_60.find(b => b.id === id)
    ?? COMMITTEE_SUITE[0]
  );
}

export function getPlanById(id) {
  return PLAN_SUITE.find(p => p.id === id) ?? PLAN_SUITE[0];
}

export {
  ROUTE_IDS as ACT2_ROUTE_IDS,
  ROUTE_META as ACT2_ROUTE_META,
  HARD_RULES as ACT2_HARD_RULES,
  buildRouteCells as buildAct2RouteCells,
  evaluateRouteGeometry as evaluateAct2RouteGeometry,
  maskLegalActions as maskAct2LegalActions,
  routePhysicalCost as routeAct2PhysicalCost,
  oracleRoute as oracleAct2Route,
  getBoardById as getAct2BoardById,
};
