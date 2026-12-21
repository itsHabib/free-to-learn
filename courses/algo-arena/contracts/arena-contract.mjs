// Read-only contract: Rung 3 Crystal Arena, Pizza FIFO Queue, and Lava-Toll Dijkstra Maze.
export const ENTRY = "evaluateArenaSuite";
export const SEED = 20261222;
export const CASES = 600;
export const MIN_WITNESSES = 400;
export const FIXTURE_FORBIDDEN_LITERALS = ["crystal-stand-vs-lap", "pizza-fifo-no-jump", "lava-detour-wins", "20261222"];

export const EXAMPLES = {
  "crystal-stand-vs-lap": [
    [{ kind: "crystal", route: ["A", "A", "B", "A", "B", ".", "A"] }],
    { buggyLevel: 6, edgeEnter: 5, fairLap: 3 },
  ],
  "pizza-fifo-no-jump": [
    [{ kind: "pizza", initialSlices: 2, events: [
      { type: "ORDER", guest: "Mia", slices: 3 },
      { type: "ORDER", guest: "Leo", slices: 1 },
      { type: "BAKE", slices: 2 },
    ] }],
    { stock: 0, served: ["Mia", "Leo"], waiting: [] },
  ],
  "lava-detour-wins": [
    [{ kind: "maze", grid: [
      [0, 9, 1],
      [1, 1, 1],
    ] }],
    { reachable: true, minSteps: 3, minCost: 3 },
  ],
};

export function requires([spec]) {
  if (!spec || typeof spec !== "object") return false;
  if (spec.kind === "crystal") {
    return Array.isArray(spec.route) && spec.route.length <= 32 &&
      spec.route.every((t) => t === "." || t === "A" || t === "B" || t === "C");
  }
  if (spec.kind === "pizza") {
    return Number.isInteger(spec.initialSlices) && spec.initialSlices >= 0 && spec.initialSlices <= 20 &&
      Array.isArray(spec.events) && spec.events.length <= 24 &&
      spec.events.every((e) => e && ((e.type === "ORDER" && typeof e.guest === "string" && e.guest.length > 0 && Number.isInteger(e.slices) && e.slices >= 1 && e.slices <= 4) ||
        (e.type === "BAKE" && Number.isInteger(e.slices) && e.slices >= 1 && e.slices <= 8)));
  }
  if (spec.kind === "maze") {
    const g = spec.grid;
    if (!Array.isArray(g) || g.length < 2 || g.length > 7) return false;
    const cols = g[0]?.length;
    if (!Number.isInteger(cols) || cols < 2 || cols > 7) return false;
    if (!g.every((row) => Array.isArray(row) && row.length === cols && row.every((v) => Number.isInteger(v) && v >= -1 && v <= 9))) return false;
    return g[0][0] === 0 && g[g.length - 1][cols - 1] >= 0;
  }
  return false;
}

function refSuite(spec, { noLapReset = false, queueJump = false, allowUnderflow = false, bfsAsCost = false } = {}) {
  if (spec.kind === "crystal") {
    let buggyLevel = 0, edgeEnter = 0, fairLap = 0, prev = ".";
    const seen = new Set();
    for (const here of spec.route) {
      if (here !== ".") buggyLevel++;
      if (here !== "." && here !== prev) edgeEnter++;
      if (here === ".") {
        if (!noLapReset) seen.clear();
      } else if (!seen.has(here)) {
        fairLap++;
        seen.add(here);
      }
      prev = here;
    }
    return { buggyLevel, edgeEnter, fairLap };
  }
  if (spec.kind === "pizza") {
    let stock = spec.initialSlices;
    const served = [], q = [];
    for (const ev of spec.events) {
      if (ev.type === "ORDER") {
        if ((q.length === 0 || queueJump) && (allowUnderflow || stock >= ev.slices)) {
          stock -= ev.slices;
          served.push(ev.guest);
        } else {
          q.push({ guest: ev.guest, slices: ev.slices });
        }
      } else {
        stock += ev.slices;
        while (q.length > 0 && stock >= q[0].slices) {
          const head = q.shift();
          stock -= head.slices;
          served.push(head.guest);
        }
      }
    }
    return { stock, served, waiting: q.map((x) => x.guest) };
  }
  const g = spec.grid, R = g.length, C = g[0].length;
  const distSteps = Array.from({ length: R }, () => Array(C).fill(Infinity));
  distSteps[0][0] = 0;
  const bq = [[0, 0]];
  for (let h = 0; h < bq.length; h++) {
    const [r, c] = bq[h];
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nr = r + dr, nc = c + dc;
      if (nr >= 0 && nr < R && nc >= 0 && nc < C && g[nr][nc] >= 0 && distSteps[nr][nc] === Infinity) {
        distSteps[nr][nc] = distSteps[r][c] + 1;
        bq.push([nr, nc]);
      }
    }
  }
  if (distSteps[R - 1][C - 1] === Infinity) return { reachable: false, minSteps: null, minCost: null };
  const distCost = Array.from({ length: R }, () => Array(C).fill(Infinity));
  const used = Array.from({ length: R }, () => Array(C).fill(false));
  distCost[0][0] = 0;
  for (let step = 0; step < R * C; step++) {
    let br = -1, bc = -1, best = Infinity;
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (!used[r][c] && distCost[r][c] < best) { best = distCost[r][c]; br = r; bc = c; }
    if (br === -1) break;
    used[br][bc] = true;
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nr = br + dr, nc = bc + dc;
      if (nr >= 0 && nr < R && nc >= 0 && nc < C && g[nr][nc] >= 0) {
        const w = bfsAsCost ? 1 : g[nr][nc];
        if (distCost[br][bc] + w < distCost[nr][nc]) distCost[nr][nc] = distCost[br][bc] + w;
      }
    }
  }
  return { reachable: true, minSteps: distSteps[R - 1][C - 1], minCost: distCost[R - 1][C - 1] };
}

export function ensures([spec], y) {
  return Boolean(y) && typeof y === "object" && JSON.stringify(y) === JSON.stringify(refSuite(spec));
}

const TOKENS = [".", "A", "B", "C"];
export function generate_case(rng, i) {
  if (i % 15 === 0) return [{ kind: "pizza", initialSlices: -1, events: [] }]; // intentionally illegal
  const mode = i % 3;
  if (mode === 0) {
    const len = rng.below(18);
    return [{ kind: "crystal", route: Array.from({ length: len }, () => TOKENS[rng.below(4)]) }];
  }
  if (mode === 1) {
    const n = 1 + rng.below(12);
    const events = Array.from({ length: n }, (_, k) =>
      rng.below(3) < 2
        ? { type: "ORDER", guest: `G${k}`, slices: 1 + rng.below(4) }
        : { type: "BAKE", slices: 1 + rng.below(6) });
    return [{ kind: "pizza", initialSlices: rng.below(6), events }];
  }
  const R = 2 + rng.below(5), C = 2 + rng.below(5);
  const grid = Array.from({ length: R }, (_, r) =>
    Array.from({ length: C }, (_, c) => {
      if (r === 0 && c === 0) return 0;
      if (r === R - 1 && c === C - 1) return 1 + rng.below(4);
      return rng.below(5) === 0 ? -1 : rng.below(10);
    }));
  return [{ kind: "maze", grid }];
}

export const MUTANTS = {
  crystal_never_resets_on_ground: (s) => refSuite(s, { noLapReset: true }),
  pizza_queue_jumping_allowed: (s) => refSuite(s, { queueJump: true }),
  pizza_negative_stock_underflow: (s) => refSuite(s, { allowUnderflow: true }),
  maze_treats_edge_weights_as_unit_bfs: (s) => refSuite(s, { bfsAsCost: true }),
};
