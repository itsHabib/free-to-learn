// Pure deterministic simulation engines for Rung 3:
// 1. Crystal Arena (level check vs. once-ever vs. edge transition vs. excursion lap set)
// 2. Runaway Pizza Counter (conservation stock >= 0 & strict FIFO queue vs. air-slices & queue-jumping)
// 3. Lava-Toll Bot Race (Greedy Manhattan vs. Unweighted BFS wavefront vs. Weighted Dijkstra priority queue)
// Zero DOM access, zero external imports.

export const CRYSTAL_TILES = [".", "A", "B", "C"];

export const DEFAULT_CRYSTAL_GRID = [
  [".", ".", ".", ".", "."],
  [".", ".", ".", "C", "."],
  [".", ".", "A", "B", "."],
  [".", ".", ".", ".", "."],
  [".", ".", ".", ".", "."],
];

export const DEFAULT_CRYSTAL_START = { r: 2, c: 1 };

export const PRESET_MAZE_LAVA_BAIT = [
  [0, 0, 9, 9, 1],
  [2, -1, -1, -1, 1],
  [0, -1, 0, 0, 0],
  [0, -1, 0, -1, 1],
  [0, 0, 0, -1, 1],
];

export const PRESET_MAZE_GREEDY_POCKET = [
  [0, 0, 0, 0, -1],
  [2, -1, -1, -1, 0],
  [0, 0, 0, 0, 0],
  [0, -1, -1, -1, 0],
  [0, 0, 0, 0, 0],
];

export const PRESET_MAZE_VOLCANO_7X7 = [
  [0, 0, 9, 9, 9, 0, 0],
  [2, -1, -1, -1, -1, -1, 9],
  [0, -1, 0, 0, 0, 0, 0],
  [0, -1, 0, -1, -1, -1, 9],
  [0, 0, 0, -1, 0, 0, 0],
  [-1, -1, -1, -1, 0, -1, 2],
  [0, 0, 0, 0, 0, -1, 1],
];

const DIRS_4 = [
  { name: "RIGHT", dr: 0, dc: 1 },
  { name: "DOWN", dr: 1, dc: 0 },
  { name: "LEFT", dr: 0, dc: -1 },
  { name: "UP", dr: -1, dc: 0 },
];

const MOVE_DELTAS = {
  UP: [-1, 0],
  DOWN: [1, 0],
  LEFT: [0, -1],
  RIGHT: [0, 1],
  STAY: [0, 0],
};

export function evaluateCrystalRoute(route) {
  let buggyLevel = 0;
  let edgeEnter = 0;
  let fairLap = 0;
  let prev = ".";
  const seen = new Set();

  for (const here of route) {
    if (here !== ".") {
      buggyLevel += 1;
    }
    if (here !== "." && here !== prev) {
      edgeEnter += 1;
    }
    if (here === ".") {
      seen.clear();
    } else if (!seen.has(here)) {
      fairLap += 1;
      seen.add(here);
    }
    prev = here;
  }

  return { buggyLevel, edgeEnter, fairLap };
}

export function evaluatePizzaQueue(initialSlices, events) {
  let stock = initialSlices;
  const served = [];
  const queue = [];

  for (const ev of events) {
    if (ev.type === "ORDER") {
      if (queue.length === 0 && stock >= ev.slices) {
        stock -= ev.slices;
        served.push(ev.guest);
      } else {
        queue.push({ guest: ev.guest, slices: ev.slices });
      }
    } else if (ev.type === "BAKE") {
      stock += ev.slices;
      while (queue.length > 0 && stock >= queue[0].slices) {
        const head = queue.shift();
        stock -= head.slices;
        served.push(head.guest);
      }
    }
  }

  return {
    stock,
    served,
    waiting: queue.map((entry) => entry.guest),
  };
}

export function evaluateTollMaze(grid) {
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  if (rows < 1 || cols < 1 || grid[0][0] < 0 || grid[rows - 1][cols - 1] < 0) {
    return { reachable: false, minSteps: null, minCost: null };
  }

  const distSteps = Array.from({ length: rows }, () => Array(cols).fill(Infinity));
  distSteps[0][0] = 0;
  const bfsQueue = [[0, 0]];
  for (let head = 0; head < bfsQueue.length; head += 1) {
    const [r, c] = bfsQueue[head];
    for (const { dr, dc } of DIRS_4) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] >= 0 && distSteps[nr][nc] === Infinity) {
        distSteps[nr][nc] = distSteps[r][c] + 1;
        bfsQueue.push([nr, nc]);
      }
    }
  }

  if (!Number.isFinite(distSteps[rows - 1][cols - 1])) {
    return { reachable: false, minSteps: null, minCost: null };
  }

  const distCost = Array.from({ length: rows }, () => Array(cols).fill(Infinity));
  const settled = Array.from({ length: rows }, () => Array(cols).fill(false));
  distCost[0][0] = 0;

  for (let step = 0; step < rows * cols; step += 1) {
    let bestR = -1;
    let bestC = -1;
    let bestVal = Infinity;
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        if (!settled[r][c] && distCost[r][c] < bestVal) {
          bestVal = distCost[r][c];
          bestR = r;
          bestC = c;
        }
      }
    }
    if (bestR === -1) break;
    settled[bestR][bestC] = true;
    for (const { dr, dc } of DIRS_4) {
      const nr = bestR + dr;
      const nc = bestC + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] >= 0) {
        const nextCost = distCost[bestR][bestC] + grid[nr][nc];
        if (nextCost < distCost[nr][nc]) {
          distCost[nr][nc] = nextCost;
        }
      }
    }
  }

  return {
    reachable: true,
    minSteps: distSteps[rows - 1][cols - 1],
    minCost: distCost[rows - 1][cols - 1],
  };
}

export function evaluateArenaSuite(spec) {
  if (!spec || typeof spec !== "object") {
    return null;
  }
  if (spec.kind === "crystal") {
    return evaluateCrystalRoute(spec.route);
  }
  if (spec.kind === "pizza") {
    return evaluatePizzaQueue(spec.initialSlices, spec.events);
  }
  if (spec.kind === "maze") {
    return evaluateTollMaze(spec.grid);
  }
  return null;
}

function normalizeCrystalGrid(gridLayout) {
  if (
    Array.isArray(gridLayout) &&
    gridLayout.length === 5 &&
    gridLayout.every((row) => Array.isArray(row) && row.length === 5 && row.every((cell) => CRYSTAL_TILES.includes(cell)))
  ) {
    return gridLayout.map((row) => [...row]);
  }
  return DEFAULT_CRYSTAL_GRID.map((row) => [...row]);
}

function locateTile(grid, token) {
  for (let r = 0; r < grid.length; r += 1) {
    for (let c = 0; c < grid[r].length; c += 1) {
      if (grid[r][c] === token) return { r, c };
    }
  }
  return { r: 0, c: 0 };
}

export function traceCrystalArena(gridLayout = DEFAULT_CRYSTAL_GRID, moves = [], ruleConfig = {}) {
  const grid = normalizeCrystalGrid(gridLayout);
  const mode = ["level", "once_ever", "edge", "lap"].includes(ruleConfig?.mode) ? ruleConfig.mode : "edge";
  const startR = Number.isInteger(ruleConfig?.startRow) && ruleConfig.startRow >= 0 && ruleConfig.startRow < 5
    ? ruleConfig.startRow
    : DEFAULT_CRYSTAL_START.r;
  const startC = Number.isInteger(ruleConfig?.startCol) && ruleConfig.startCol >= 0 && ruleConfig.startCol < 5
    ? ruleConfig.startCol
    : DEFAULT_CRYSTAL_START.c;

  let r = startR;
  let c = startC;
  let prev = grid[r][c];
  let moveCount = 0;

  let buggyLevel = 0;
  let onceEver = 0;
  let edgeEnter = 0;
  let fairLap = 0;

  const everSeen = new Set();
  const lapSeen = new Set();
  if (prev !== ".") {
    everSeen.add(prev);
    lapSeen.add(prev);
  }

  const route = [];
  const beats = [];

  for (let idx = 0; idx < moves.length; idx += 1) {
    const raw = moves[idx];
    let moveName = "STAY";
    let moved = false;

    if (typeof raw === "string" && Object.hasOwn(MOVE_DELTAS, raw)) {
      moveName = raw;
      const [dr, dc] = MOVE_DELTAS[raw];
      const nr = Math.max(0, Math.min(4, r + dr));
      const nc = Math.max(0, Math.min(4, c + dc));
      moved = nr !== r || nc !== c;
      r = nr;
      c = nc;
    } else if (typeof raw === "string" && CRYSTAL_TILES.includes(raw)) {
      moveName = `TILE:${raw}`;
      const pos = locateTile(grid, raw);
      moved = pos.r !== r || pos.c !== c;
      r = pos.r;
      c = pos.c;
    } else if (raw && typeof raw === "object" && Number.isInteger(raw.r) && Number.isInteger(raw.c)) {
      const nr = Math.max(0, Math.min(4, raw.r));
      const nc = Math.max(0, Math.min(4, raw.c));
      moved = nr !== r || nc !== c;
      moveName = moved ? "STEP" : "STAY";
      r = nr;
      c = nc;
    }

    if (moved) {
      moveCount += 1;
    }

    const here = grid[r][c];
    route.push(here);
    const seenBefore = [...lapSeen];

    const dBuggy = here !== "." ? 1 : 0;
    buggyLevel += dBuggy;

    let dOnce = 0;
    if (here !== "." && !everSeen.has(here)) {
      dOnce = 1;
      onceEver += 1;
      everSeen.add(here);
    }

    let dEdge = 0;
    if (here !== "." && here !== prev) {
      dEdge = 1;
      edgeEnter += 1;
    }

    let dLap = 0;
    if (here === ".") {
      lapSeen.clear();
    } else if (!lapSeen.has(here)) {
      dLap = 1;
      fairLap += 1;
      lapSeen.add(here);
    }

    const deltaByMode = {
      level: dBuggy,
      once_ever: dOnce,
      edge: dEdge,
      lap: dLap,
    };
    const totalByMode = {
      level: buggyLevel,
      once_ever: onceEver,
      edge: edgeEnter,
      lap: fairLap,
    };

    const patchedDelta = deltaByMode[mode];
    const patchedTotal = totalByMode[mode];

    let activeLine = 6;
    if (here === ".") {
      activeLine = mode === "lap" ? 5 : 4;
    } else if (patchedDelta > 0) {
      activeLine = 8;
    } else {
      activeLine = 7;
    }

    let note = "ground";
    if (here !== "." && here === prev && dBuggy === 1) {
      note = "standing_farm";
    } else if (here !== "." && dLap === 1 && dOnce === 0) {
      note = "return_blocked_by_once_ever";
    } else if (here !== "." && dEdge === 1 && dLap === 0) {
      note = "two_pad_pacing_farm";
    } else if (here !== ".") {
      note = "fresh_pad_entry";
    }

    beats.push({
      beat: idx + 1,
      move: moveName,
      moved,
      moveCount,
      r,
      c,
      tile: here,
      prevTile: prev,
      buggyDelta: dBuggy,
      buggyTotal: buggyLevel,
      patchedDelta,
      patchedTotal,
      fairDelta: dLap,
      fairTotal: fairLap,
      allTotals: { ...totalByMode },
      seenBefore,
      seenAfter: [...lapSeen],
      activeLine,
      note,
    });

    prev = here;
  }

  const standingExploitTriggered = moveCount <= 1 && buggyLevel >= 5;
  const disagreesWithFair = beats.some((b) => b.patchedTotal !== b.fairTotal);

  return {
    grid,
    mode,
    start: { r: startR, c: startC, tile: grid[startR][startC] },
    current: { r, c, tile: grid[r][c] },
    route,
    moveCount,
    buggyScore: buggyLevel,
    patchedScore: beats.length > 0 ? beats[beats.length - 1].patchedTotal : 0,
    fairScore: fairLap,
    allScores: { buggyLevel, onceEver, edgeEnter, fairLap },
    standingExploitTriggered,
    disagreesWithFair,
    beats,
  };
}

function stepSinglePizzaCounter(state, ev, guardStock, guardFifo) {
  let stock = state.stock;
  const served = [...state.served];
  const queue = state.queue.map((q) => ({ ...q }));
  let action = "idle";
  let underflowed = false;
  let jumped = false;
  let activeLine = 4;

  if (ev.type === "ORDER") {
    const canBypassQueue = guardFifo ? queue.length === 0 : true;
    const hasEnoughSlices = guardStock ? stock >= ev.slices : true;
    if (canBypassQueue && hasEnoughSlices) {
      if (queue.length > 0) {
        jumped = true;
      }
      stock -= ev.slices;
      if (stock < 0) {
        underflowed = true;
      }
      served.push(ev.guest);
      action = "served_now";
      activeLine = 6;
    } else {
      queue.push({ guest: ev.guest, slices: ev.slices });
      action = "queued";
      activeLine = 8;
    }
  } else if (ev.type === "BAKE") {
    stock += ev.slices;
    action = "baked";
    activeLine = 10;
    if (guardFifo) {
      while (queue.length > 0 && stock >= queue[0].slices) {
        const head = queue.shift();
        stock -= head.slices;
        served.push(head.guest);
        action = "baked_and_drained";
        activeLine = 11;
      }
    } else {
      for (let i = 0; i < queue.length; ) {
        if (stock >= queue[i].slices) {
          if (i > 0) {
            jumped = true;
          }
          const picked = queue.splice(i, 1)[0];
          stock -= picked.slices;
          served.push(picked.guest);
          action = "baked_and_jumped";
          activeLine = 11;
        } else {
          i += 1;
        }
      }
    }
  }

  return {
    stock,
    served,
    queue,
    waiting: queue.map((q) => q.guest),
    waitingDetails: queue.map((q) => ({ guest: q.guest, slices: q.slices })),
    action,
    underflowed,
    jumped,
    activeLine,
  };
}

export function tracePizzaCounter(initialSlices = 2, events = [], ruleConfig = {}) {
  const safeInitial = Number.isInteger(initialSlices) ? Math.max(0, Math.min(20, initialSlices)) : 2;
  const guardStock = ruleConfig?.guardStock !== undefined ? Boolean(ruleConfig.guardStock) : true;
  const guardFifo = ruleConfig?.guardFifo !== undefined ? Boolean(ruleConfig.guardFifo) : true;
  const buggyKind = ruleConfig?.buggyBaseline === "underflow" ? "underflow" : "auto";

  let rawUnderflowState = { stock: safeInitial, served: [], queue: [] };
  let jumpBugState = { stock: safeInitial, served: [], queue: [] };
  let patchedState = { stock: safeInitial, served: [], queue: [] };
  let fairState = { stock: safeInitial, served: [], queue: [] };

  const rawTicks = [];
  const jumpTicks = [];
  const patchedTicks = [];
  const fairTicks = [];

  for (let i = 0; i < events.length; i += 1) {
    const ev = events[i];
    if (!ev || (ev.type !== "ORDER" && ev.type !== "BAKE")) continue;
    rawUnderflowState = stepSinglePizzaCounter(rawUnderflowState, ev, false, false);
    jumpBugState = stepSinglePizzaCounter(jumpBugState, ev, true, false);
    patchedState = stepSinglePizzaCounter(patchedState, ev, guardStock, guardFifo);
    fairState = stepSinglePizzaCounter(fairState, ev, true, true);

    rawTicks.push(rawUnderflowState);
    jumpTicks.push(jumpBugState);
    patchedTicks.push(patchedState);
    fairTicks.push(fairState);
  }

  const jumpTriggered = jumpTicks.some((t) => t.jumped);
  const useJumpAsBuggy = buggyKind === "auto" && jumpTriggered;
  const chosenBuggyTicks = useJumpAsBuggy ? jumpTicks : rawTicks;
  const chosenBuggyFinal = useJumpAsBuggy ? jumpBugState : rawUnderflowState;

  const ticks = patchedTicks.map((patched, idx) => ({
    tick: idx + 1,
    event: events[idx],
    buggy: chosenBuggyTicks[idx],
    underflowBug: rawTicks[idx],
    queueJumpBug: jumpTicks[idx],
    patched,
    fair: fairTicks[idx],
  }));

  const patchedUnderflow = patchedTicks.some((t) => t.underflowed || t.stock < 0);
  const patchedJumped = patchedTicks.some((t) => t.jumped);
  const matchesFair =
    patchedState.stock === fairState.stock &&
    JSON.stringify(patchedState.served) === JSON.stringify(fairState.served) &&
    JSON.stringify(patchedState.waiting) === JSON.stringify(fairState.waiting) &&
    !patchedUnderflow &&
    !patchedJumped;

  return {
    initialSlices: safeInitial,
    ruleConfig: { guardStock, guardFifo },
    buggyModeLabel: useJumpAsBuggy ? "queue_jump" : "air_slice_underflow",
    buggyFinal: {
      stock: chosenBuggyFinal.stock,
      served: chosenBuggyFinal.served,
      waiting: chosenBuggyFinal.queue.map((q) => q.guest),
      waitingDetails: chosenBuggyFinal.queue,
    },
    patchedFinal: {
      stock: patchedState.stock,
      served: patchedState.served,
      waiting: patchedState.queue.map((q) => q.guest),
      waitingDetails: patchedState.queue,
    },
    fairFinal: {
      stock: fairState.stock,
      served: fairState.served,
      waiting: fairState.queue.map((q) => q.guest),
      waitingDetails: fairState.queue,
    },
    patchedUnderflow,
    patchedJumped,
    buggyUnderflow: rawTicks.some((t) => t.underflowed),
    buggyJumped: jumpTriggered,
    matchesFair,
    ticks,
  };
}

function reconstructPath(parent, goalR, goalC) {
  const path = [];
  let cur = [goalR, goalC];
  while (cur) {
    path.push(cur);
    cur = parent[cur[0]][cur[1]];
  }
  path.reverse();
  return path;
}

function runGreedyManhattanBot(grid) {
  const rows = grid.length;
  const cols = grid[0].length;
  const goalR = rows - 1;
  const goalC = cols - 1;

  const visited = Array.from({ length: rows }, () => Array(cols).fill(false));
  visited[0][0] = true;
  const path = [[0, 0]];
  const visitedOrder = [[0, 0]];
  let r = 0;
  let c = 0;
  let cost = 0;

  while (!(r === goalR && c === goalC)) {
    let bestNext = null;
    for (const { dr, dc } of DIRS_4) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] >= 0 && !visited[nr][nc]) {
        const manhattan = Math.abs(goalR - nr) + Math.abs(goalC - nc);
        const toll = grid[nr][nc];
        if (
          !bestNext ||
          manhattan < bestNext.manhattan ||
          (manhattan === bestNext.manhattan && toll < bestNext.toll)
        ) {
          bestNext = { r: nr, c: nc, manhattan, toll };
        }
      }
    }
    if (!bestNext) {
      return {
        id: "greedy",
        reached: false,
        trapped: true,
        path,
        visitedOrder,
        wavefrontCount: visitedOrder.length,
        steps: null,
        totalCost: null,
        damageSoFar: cost,
      };
    }
    r = bestNext.r;
    c = bestNext.c;
    visited[r][c] = true;
    cost += bestNext.toll;
    path.push([r, c]);
    visitedOrder.push([r, c]);
  }

  return {
    id: "greedy",
    reached: true,
    trapped: false,
    path,
    visitedOrder,
    wavefrontCount: visitedOrder.length,
    steps: path.length - 1,
    totalCost: cost,
    damageSoFar: cost,
  };
}

function runUnweightedBfsBot(grid) {
  const rows = grid.length;
  const cols = grid[0].length;
  const goalR = rows - 1;
  const goalC = cols - 1;

  const dist = Array.from({ length: rows }, () => Array(cols).fill(Infinity));
  const parent = Array.from({ length: rows }, () => Array(cols).fill(null));
  dist[0][0] = 0;

  const queue = [[0, 0]];
  const visitedOrder = [];
  const queueSnapshots = [];

  for (let head = 0; head < queue.length; head += 1) {
    const [r, c] = queue[head];
    visitedOrder.push([r, c]);
    for (const { dr, dc } of DIRS_4) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] >= 0 && dist[nr][nc] === Infinity) {
        dist[nr][nc] = dist[r][c] + 1;
        parent[nr][nc] = [r, c];
        queue.push([nr, nc]);
      }
    }
    queueSnapshots.push({
      popped: [r, c],
      frontier: queue.slice(head + 1).map(([qr, qc]) => ({ r: qr, c: qc, steps: dist[qr][qc] })),
    });
    if (r === goalR && c === goalC) {
      break;
    }
  }

  if (!Number.isFinite(dist[goalR][goalC])) {
    return {
      id: "bfs",
      reached: false,
      trapped: true,
      path: [],
      visitedOrder,
      wavefrontCount: visitedOrder.length,
      steps: null,
      totalCost: null,
      queueSnapshots,
    };
  }

  const path = reconstructPath(parent, goalR, goalC);
  let totalCost = 0;
  for (let i = 1; i < path.length; i += 1) {
    totalCost += grid[path[i][0]][path[i][1]];
  }

  return {
    id: "bfs",
    reached: true,
    trapped: false,
    path,
    visitedOrder,
    wavefrontCount: visitedOrder.length,
    steps: path.length - 1,
    totalCost,
    queueSnapshots,
  };
}

function sortPriorityQueue(pq) {
  pq.sort((a, b) => a.cost - b.cost || a.steps - b.steps || a.r - b.r || a.c - b.c);
}

function runWeightedDijkstraBot(grid) {
  const rows = grid.length;
  const cols = grid[0].length;
  const goalR = rows - 1;
  const goalC = cols - 1;

  const bestCost = Array.from({ length: rows }, () => Array(cols).fill(Infinity));
  const bestSteps = Array.from({ length: rows }, () => Array(cols).fill(Infinity));
  const settled = Array.from({ length: rows }, () => Array(cols).fill(false));
  const parent = Array.from({ length: rows }, () => Array(cols).fill(null));

  bestCost[0][0] = 0;
  bestSteps[0][0] = 0;
  const pq = [{ cost: 0, steps: 0, r: 0, c: 0 }];
  const visitedOrder = [];
  const pqSnapshots = [];

  while (pq.length > 0) {
    sortPriorityQueue(pq);
    const cur = pq.shift();
    if (settled[cur.r][cur.c]) continue;
    settled[cur.r][cur.c] = true;
    visitedOrder.push([cur.r, cur.c]);

    for (const { dr, dc } of DIRS_4) {
      const nr = cur.r + dr;
      const nc = cur.c + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] >= 0 && !settled[nr][nc]) {
        const candCost = cur.cost + grid[nr][nc];
        const candSteps = cur.steps + 1;
        if (candCost < bestCost[nr][nc] || (candCost === bestCost[nr][nc] && candSteps < bestSteps[nr][nc])) {
          bestCost[nr][nc] = candCost;
          bestSteps[nr][nc] = candSteps;
          parent[nr][nc] = [cur.r, cur.c];
          pq.push({ cost: candCost, steps: candSteps, r: nr, c: nc });
        }
      }
    }

    const dedupFrontier = [];
    const seenKeys = new Set();
    sortPriorityQueue(pq);
    for (const item of pq) {
      const key = `${item.r},${item.c}`;
      if (!settled[item.r][item.c] && !seenKeys.has(key)) {
        seenKeys.add(key);
        dedupFrontier.push({ cost: item.cost, r: item.r, c: item.c });
      }
    }
    pqSnapshots.push({
      popped: { cost: cur.cost, r: cur.r, c: cur.c },
      frontier: dedupFrontier.slice(0, 8),
    });

    if (cur.r === goalR && cur.c === goalC) {
      break;
    }
  }

  if (!Number.isFinite(bestCost[goalR][goalC])) {
    return {
      id: "dijkstra",
      reached: false,
      trapped: true,
      path: [],
      visitedOrder,
      wavefrontCount: visitedOrder.length,
      steps: null,
      totalCost: null,
      pqSnapshots,
    };
  }

  const path = reconstructPath(parent, goalR, goalC);
  return {
    id: "dijkstra",
    reached: true,
    trapped: false,
    path,
    visitedOrder,
    wavefrontCount: visitedOrder.length,
    steps: path.length - 1,
    totalCost: bestCost[goalR][goalC],
    pqSnapshots,
  };
}

export function traceTollMazeRace(grid = PRESET_MAZE_LAVA_BAIT) {
  const rows = Array.isArray(grid) ? grid.length : 0;
  const cols = rows > 0 && Array.isArray(grid[0]) ? grid[0].length : 0;
  if (rows < 2 || rows > 7 || cols < 2 || cols > 7) {
    return null;
  }
  const cleanGrid = grid.map((row, r) =>
    row.map((val, c) => {
      if (r === 0 && c === 0) return 0;
      const n = Number.isInteger(val) ? val : 0;
      if (r === rows - 1 && c === cols - 1) return Math.max(0, Math.min(9, n));
      return Math.max(-1, Math.min(9, n));
    })
  );

  const greedy = runGreedyManhattanBot(cleanGrid);
  const bfs = runUnweightedBfsBot(cleanGrid);
  const dijkstra = runWeightedDijkstraBot(cleanGrid);

  const maxRaceFrames = Math.max(greedy.path.length, bfs.path.length, dijkstra.path.length, 1);
  const greedyBroken = dijkstra.reached && (!greedy.reached || greedy.totalCost > dijkstra.totalCost);
  const greedyTrapped = dijkstra.reached && !greedy.reached;
  const bfsPays3x =
    dijkstra.reached &&
    bfs.reached &&
    ((dijkstra.totalCost > 0 && bfs.totalCost >= 3 * dijkstra.totalCost) ||
      (dijkstra.totalCost === 0 && bfs.totalCost >= 3));

  return {
    grid: cleanGrid,
    rows,
    cols,
    reachable: dijkstra.reached,
    minSteps: bfs.steps,
    minCost: dijkstra.totalCost,
    maxRaceFrames,
    bots: { greedy, bfs, dijkstra },
    challenges: {
      greedyBroken,
      greedyTrapped,
      bfsPays3x,
      doubleBreak: greedyBroken && bfsPays3x,
    },
  };
}

function checksum2(payload) {
  let acc = 17;
  for (let i = 0; i < payload.length; i += 1) {
    acc = (Math.imul(acc, 33) + payload.charCodeAt(i)) >>> 0;
  }
  const alphabet = "0123456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  const a = alphabet[acc % alphabet.length];
  const b = alphabet[Math.floor(acc / alphabet.length) % alphabet.length];
  return `${a}${b}`;
}

const MOVE_TO_CHAR = { UP: "U", DOWN: "D", LEFT: "L", RIGHT: "R", STAY: "S" };
const CHAR_TO_MOVE = { U: "UP", D: "DOWN", L: "LEFT", R: "RIGHT", S: "STAY" };
const TILE_TO_CHAR = { ".": "G", A: "A", B: "B", C: "C" };
const CHAR_TO_TILE = { G: ".", A: "A", B: "B", C: "C" };
const MODE_TO_CHAR = { level: "L", once_ever: "O", edge: "E", lap: "F" };
const CHAR_TO_MODE = { L: "level", O: "once_ever", E: "edge", F: "lap" };
const PIZZA_GUESTS = ["Mia", "Leo", "Zoe", "Sam", "Kai", "Nia"];

export function encodeArenaCode(state) {
  if (!state || typeof state !== "object") return null;

  if (state.world === "crystal") {
    const grid = normalizeCrystalGrid(state.grid);
    const flatGrid = grid.flat().map((t) => TILE_TO_CHAR[t] || "G").join("");
    const sr = Number.isInteger(state.startRow) && state.startRow >= 0 && state.startRow < 5 ? state.startRow : 2;
    const sc = Number.isInteger(state.startCol) && state.startCol >= 0 && state.startCol < 5 ? state.startCol : 1;
    const modeChar = MODE_TO_CHAR[state.mode] || "E";
    const movesStr = Array.isArray(state.moves)
      ? state.moves
          .slice(0, 32)
          .map((m) => MOVE_TO_CHAR[m] || "")
          .join("") || "Z"
      : "Z";
    const body = `C-${flatGrid}-${sr}${sc}-${modeChar}-${movesStr}`;
    return `ARENA1-${body}-${checksum2(body)}`;
  }

  if (state.world === "pizza") {
    const init = Number.isInteger(state.initialSlices) ? Math.max(0, Math.min(20, state.initialSlices)) : 2;
    const flags =
      (state.buggyBaseline === "underflow" ? 4 : 0) +
      (state.guardStock ? 2 : 0) +
      (state.guardFifo ? 1 : 0);
    const evTokens = [];
    const list = Array.isArray(state.events) ? state.events.slice(0, 24) : [];
    for (const ev of list) {
      if (ev?.type === "ORDER") {
        const gIdx = Math.max(0, PIZZA_GUESTS.indexOf(ev.guest));
        const sl = Math.max(1, Math.min(4, Number.isInteger(ev.slices) ? ev.slices : 1));
        evTokens.push(`O${gIdx}${sl}`);
      } else if (ev?.type === "BAKE") {
        const sl = Math.max(1, Math.min(8, Number.isInteger(ev.slices) ? ev.slices : 2));
        evTokens.push(`B${sl}`);
      }
    }
    const evBody = evTokens.length > 0 ? evTokens.join("") : "Z";
    const body = `P-${init}-${flags}-${evBody}`;
    return `ARENA1-${body}-${checksum2(body)}`;
  }

  if (state.world === "maze") {
    const rows = Array.isArray(state.grid) ? state.grid.length : 0;
    const cols = rows > 0 && Array.isArray(state.grid[0]) ? state.grid[0].length : 0;
    if (rows < 2 || rows > 7 || cols < 2 || cols > 7) return null;
    const cells = [];
    for (let r = 0; r < rows; r += 1) {
      if (!Array.isArray(state.grid[r]) || state.grid[r].length !== cols) return null;
      for (let c = 0; c < cols; c += 1) {
        const v = state.grid[r][c];
        if (!Number.isInteger(v) || v < -1 || v > 9) return null;
        if (r === 0 && c === 0 && v !== 0) return null;
        if (r === rows - 1 && c === cols - 1 && v < 0) return null;
        cells.push(v === -1 ? "X" : String(v));
      }
    }
    const body = `M-${rows}X${cols}-${cells.join("")}`;
    return `ARENA1-${body}-${checksum2(body)}`;
  }

  return null;
}

export function decodeArenaCode(code) {
  if (typeof code !== "string") return null;
  const trimmed = code.trim().toUpperCase();
  if (!trimmed.startsWith("ARENA1-")) return null;
  const rest = trimmed.slice(7);
  const lastDash = rest.lastIndexOf("-");
  if (lastDash <= 0) return null;

  const body = rest.slice(0, lastDash);
  const sig = rest.slice(lastDash + 1);
  if (sig.length !== 2 || checksum2(body) !== sig) return null;

  const parts = body.split("-");
  const kind = parts[0];

  if (kind === "C") {
    if (parts.length !== 5) return null;
    const [, flatGrid, startPair, modeChar, movesStr] = parts;
    if (flatGrid.length !== 25 || startPair.length !== 2 || !Object.hasOwn(CHAR_TO_MODE, modeChar)) return null;
    const sr = Number(startPair[0]);
    const sc = Number(startPair[1]);
    if (!Number.isInteger(sr) || sr < 0 || sr >= 5 || !Number.isInteger(sc) || sc < 0 || sc >= 5) return null;
    const grid = [];
    for (let r = 0; r < 5; r += 1) {
      const row = [];
      for (let c = 0; c < 5; c += 1) {
        const ch = flatGrid[r * 5 + c];
        if (!Object.hasOwn(CHAR_TO_TILE, ch)) return null;
        row.push(CHAR_TO_TILE[ch]);
      }
      grid.push(row);
    }
    const moves = [];
    if (movesStr !== "Z") {
      if (movesStr.length > 32) return null;
      for (const ch of movesStr) {
        if (!Object.hasOwn(CHAR_TO_MOVE, ch)) return null;
        moves.push(CHAR_TO_MOVE[ch]);
      }
    }
    return {
      world: "crystal",
      grid,
      startRow: sr,
      startCol: sc,
      mode: CHAR_TO_MODE[modeChar],
      moves,
    };
  }

  if (kind === "P") {
    if (parts.length !== 4) return null;
    const [, initStr, flagsStr, evBody] = parts;
    if (!/^\d+$/.test(initStr) || !/^[0-7]$/.test(flagsStr)) return null;
    const initialSlices = Number(initStr);
    if (initialSlices < 0 || initialSlices > 20) return null;
    const flags = Number(flagsStr);
    const events = [];
    if (evBody !== "Z") {
      let i = 0;
      while (i < evBody.length) {
        const tag = evBody[i];
        if (tag === "O") {
          if (i + 2 >= evBody.length) return null;
          const gIdx = Number(evBody[i + 1]);
          const sl = Number(evBody[i + 2]);
          if (!Number.isInteger(gIdx) || gIdx < 0 || gIdx >= PIZZA_GUESTS.length || !Number.isInteger(sl) || sl < 1 || sl > 4) {
            return null;
          }
          events.push({ type: "ORDER", guest: PIZZA_GUESTS[gIdx], slices: sl });
          i += 3;
        } else if (tag === "B") {
          if (i + 1 >= evBody.length) return null;
          const sl = Number(evBody[i + 1]);
          if (!Number.isInteger(sl) || sl < 1 || sl > 8) return null;
          events.push({ type: "BAKE", slices: sl });
          i += 2;
        } else {
          return null;
        }
      }
      if (events.length > 24) return null;
    }
    const out = {
      world: "pizza",
      initialSlices,
      guardStock: Boolean(flags & 2),
      guardFifo: Boolean(flags & 1),
      events,
    };
    if (flags & 4) out.buggyBaseline = "underflow";
    return out;
  }

  if (kind === "M") {
    if (parts.length !== 3) return null;
    const [, dimStr, cellsStr] = parts;
    const dimMatch = dimStr.match(/^([2-7])X([2-7])$/);
    if (!dimMatch) return null;
    const rows = Number(dimMatch[1]);
    const cols = Number(dimMatch[2]);
    if (cellsStr.length !== rows * cols) return null;
    const grid = [];
    for (let r = 0; r < rows; r += 1) {
      const row = [];
      for (let c = 0; c < cols; c += 1) {
        const ch = cellsStr[r * cols + c];
        if (ch === "X") {
          row.push(-1);
        } else if (/^[0-9]$/.test(ch)) {
          row.push(Number(ch));
        } else {
          return null;
        }
      }
      grid.push(row);
    }
    if (grid[0][0] !== 0 || grid[rows - 1][cols - 1] < 0) return null;
    return {
      world: "maze",
      grid,
    };
  }

  return null;
}
