// Read-only contract: Rung 4 Algorithmic Thinking Lab (6-Chapter Core Engine).
// Covers:
//   1. signature  — Canonical rotation/reflection ring signatures (O(N) vs O(N^2) equivalence)
//   2. window     — Monotonic two-pointer shortest window with sum >= target
//   3. dp         — 0/1 budgeted task selection (naive recursion call count vs memoized DAG + exact lex-first schedule)
//   4. state_bfs  — Product-state BFS (room, keysMask) vs naive visited[room] trap
//   5. dijkstra   — Non-negative weighted shortest path (lex-first path tie-break) vs unweighted BFS hop path cost
//   6. shrink     — Deterministic 1-minimal counterexample shrinker across real algorithmic bugs

export const ENTRY = "evaluateThinkingSuite";
export const SEED = 20261223;
export const CASES = 720;
export const MIN_WITNESSES = 500;
export const FIXTURE_FORBIDDEN_LITERALS = [
  "ring-signature-collision",
  "state-bfs-key-backtrack",
  "shrink-greedy-coins",
  "20261223",
];

export const EXAMPLES = {
  "ring-signature-collision": [
    [{
      kind: "signature",
      rings: [
        [1, 2, 3, 4],
        [1, 3, 2, 4],
        [3, 2, 1, 4],
      ],
    }],
    { duplicatePair: [0, 2], distinctBuckets: 2 },
  ],
  "state-bfs-key-backtrack": [
    [{
      kind: "state_bfs",
      rooms: 4,
      roomKeys: [0, 1, 0, 0],
      edges: [
        [0, 1, 0],
        [1, 0, 0],
        [0, 2, 1],
        [2, 3, 0],
      ],
      goal: 3,
    }],
    { minSteps: 4, naiveRoomVisitedSteps: null },
  ],
  "shrink-greedy-coins": [
    [{
      kind: "shrink",
      bug: "greedy_coins_1_3_4",
      xs: [4, 2, 6, 1, 8],
    }],
    { triggersOriginal: true, shrunk: [6], isOneMinimal: true },
  ],
};

export function requires([spec]) {
  if (!spec || typeof spec !== "object") return false;
  switch (spec.kind) {
    case "signature": {
      if (!Array.isArray(spec.rings) || spec.rings.length < 1 || spec.rings.length > 16) return false;
      const k = spec.rings[0]?.length;
      if (!Number.isInteger(k) || k < 1 || k > 6) return false;
      return spec.rings.every(
        (r) => Array.isArray(r) && r.length === k && r.every((v) => Number.isInteger(v) && v >= 0 && v <= 9)
      );
    }
    case "window": {
      return (
        Number.isInteger(spec.target) &&
        spec.target >= 1 &&
        spec.target <= 200 &&
        Array.isArray(spec.nums) &&
        spec.nums.length <= 24 &&
        spec.nums.every((v) => Number.isInteger(v) && v >= 1 && v <= 30)
      );
    }
    case "dp": {
      return (
        Number.isInteger(spec.budget) &&
        spec.budget >= 0 &&
        spec.budget <= 18 &&
        Array.isArray(spec.items) &&
        spec.items.length <= 9 &&
        spec.items.every(
          (it) =>
            it &&
            Number.isInteger(it.cost) &&
            it.cost >= 1 &&
            it.cost <= 9 &&
            Number.isInteger(it.gain) &&
            it.gain >= 1 &&
            it.gain <= 30
        )
      );
    }
    case "state_bfs": {
      const n = spec.rooms;
      if (!Number.isInteger(n) || n < 2 || n > 6) return false;
      if (!Number.isInteger(spec.goal) || spec.goal < 1 || spec.goal >= n) return false;
      if (!Array.isArray(spec.roomKeys) || spec.roomKeys.length !== n) return false;
      if (!spec.roomKeys.every((m) => Number.isInteger(m) && m >= 0 && m <= 7)) return false;
      if (!Array.isArray(spec.edges) || spec.edges.length > 24) return false;
      return spec.edges.every(
        (e) =>
          Array.isArray(e) &&
          e.length === 3 &&
          Number.isInteger(e[0]) && e[0] >= 0 && e[0] < n &&
          Number.isInteger(e[1]) && e[1] >= 0 && e[1] < n &&
          Number.isInteger(e[2]) && e[2] >= 0 && e[2] <= 7
      );
    }
    case "dijkstra": {
      const n = spec.nodes;
      if (!Number.isInteger(n) || n < 2 || n > 7) return false;
      if (!Number.isInteger(spec.goal) || spec.goal < 1 || spec.goal >= n) return false;
      if (!Array.isArray(spec.edges) || spec.edges.length > 28) return false;
      return spec.edges.every(
        (e) =>
          Array.isArray(e) &&
          e.length === 3 &&
          Number.isInteger(e[0]) && e[0] >= 0 && e[0] < n &&
          Number.isInteger(e[1]) && e[1] >= 0 && e[1] < n &&
          Number.isInteger(e[2]) && e[2] >= 0 && e[2] <= 20
      );
    }
    case "shrink": {
      if (spec.bug !== "lex_sort" && spec.bug !== "greedy_coins_1_3_4") return false;
      return (
        Array.isArray(spec.xs) &&
        spec.xs.length >= 1 &&
        spec.xs.length <= 16 &&
        spec.xs.every((v) => Number.isInteger(v) && v >= 1 && v <= 30)
      );
    }
    default:
      return false;
  }
}

function sameRing(a, b, ignoreReflection = false) {
  const k = a.length;
  for (let shift = 0; shift < k; shift++) {
    let fwd = true;
    let rev = true;
    for (let i = 0; i < k; i++) {
      if (a[(shift + i) % k] !== b[i]) fwd = false;
      if (a[(shift - i + k) % k] !== b[i]) rev = false;
    }
    if (fwd || (!ignoreReflection && rev)) return true;
  }
  return false;
}

function triggersBug(bug, xs) {
  if (bug === "lex_sort") {
    const lex = [...xs].sort();
    const num = [...xs].sort((a, b) => a - b);
    return JSON.stringify(lex) !== JSON.stringify(num);
  }
  if (bug === "greedy_coins_1_3_4") {
    const coins = [4, 3, 1];
    for (const amt of xs) {
      let rem = amt, greedy = 0;
      for (const c of coins) {
        const take = Math.floor(rem / c);
        greedy += take;
        rem -= take * c;
      }
      const dp = Array(amt + 1).fill(Infinity);
      dp[0] = 0;
      for (let v = 1; v <= amt; v++) {
        for (const c of coins) if (v >= c && dp[v - c] + 1 < dp[v]) dp[v] = dp[v - c] + 1;
      }
      if (greedy > dp[amt]) return true;
    }
    return false;
  }
  return false;
}

function compareArrays(a, b) {
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i++) {
    if (a[i] !== b[i]) return a[i] - b[i];
  }
  return a.length - b.length;
}

function refEngine(
  spec,
  {
    noReflection = false,
    windowOffByOne = false,
    dpIgnoreTie = false,
    stateCollapseRooms = false,
    dijkstraAsUnitHop = false,
    shrinkSkipDelete = false,
  } = {}
) {
  if (spec.kind === "signature") {
    let duplicatePair = null;
    const reps = [];
    for (let i = 0; i < spec.rings.length; i++) {
      let matched = -1;
      for (let j = 0; j < i; j++) {
        if (sameRing(spec.rings[j], spec.rings[i], noReflection)) {
          matched = j;
          break;
        }
      }
      if (matched !== -1) {
        if (!duplicatePair) duplicatePair = [matched, i];
      } else {
        reps.push(spec.rings[i]);
      }
    }
    return { duplicatePair, distinctBuckets: reps.length };
  }

  if (spec.kind === "window") {
    let bestLen = Infinity;
    let bestRange = null;
    for (let i = 0; i < spec.nums.length; i++) {
      let s = 0;
      for (let j = i; j < spec.nums.length; j++) {
        s += spec.nums[j];
        const ok = windowOffByOne ? s > spec.target : s >= spec.target;
        if (ok) {
          const len = j - i + 1;
          if (len < bestLen) {
            bestLen = len;
            bestRange = [i, j];
          }
          break;
        }
      }
    }
    return bestRange ? { minLen: bestLen, range: bestRange } : { minLen: null, range: null };
  }

  if (spec.kind === "dp") {
    const n = spec.items.length;
    let naiveCalls = 0;
    function countRec(idx, rem) {
      naiveCalls++;
      if (idx === n) return 0;
      let best = countRec(idx + 1, rem);
      if (spec.items[idx].cost <= rem) {
        const take = spec.items[idx].gain + countRec(idx + 1, rem - spec.items[idx].cost);
        if (take > best) best = take;
      }
      return best;
    }
    countRec(0, spec.budget);

    const seenStates = new Set();
    function countMemo(idx, rem) {
      const key = `${idx}:${rem}`;
      if (seenStates.has(key)) return;
      seenStates.add(key);
      if (idx === n) return;
      countMemo(idx + 1, rem);
      if (spec.items[idx].cost <= rem) countMemo(idx + 1, rem - spec.items[idx].cost);
    }
    countMemo(0, spec.budget);

    let bestGain = -1;
    let bestPick = [];
    const totalMasks = 1 << n;
    for (let mask = 0; mask < totalMasks; mask++) {
      let cost = 0, gain = 0;
      const pick = [];
      for (let i = 0; i < n; i++) {
        if ((mask >> i) & 1) {
          cost += spec.items[i].cost;
          gain += spec.items[i].gain;
          pick.push(i);
        }
      }
      if (cost <= spec.budget) {
        if (gain > bestGain || (!dpIgnoreTie && gain === bestGain && compareArrays(pick, bestPick) < 0)) {
          bestGain = gain;
          bestPick = pick;
        }
      }
    }
    return {
      maxGain: bestGain,
      chosenIndices: bestPick,
      naiveCalls,
      memoUniqueStates: seenStates.size,
    };
  }

  if (spec.kind === "state_bfs") {
    const adj = Array.from({ length: spec.rooms }, () => []);
    for (const [u, v, req] of spec.edges) adj[u].push([v, req]);

    // Naive room-only visited[room] BFS
    let naiveRoomVisitedSteps = null;
    {
      const seenRoom = Array(spec.rooms).fill(false);
      seenRoom[0] = true;
      const q = [[0, spec.roomKeys[0], 0]];
      for (let h = 0; h < q.length; h++) {
        const [u, mask, d] = q[h];
        if (u === spec.goal) {
          naiveRoomVisitedSteps = d;
          break;
        }
        for (const [v, req] of adj[u]) {
          if ((mask & req) === req && !seenRoom[v]) {
            seenRoom[v] = true;
            q.push([v, mask | spec.roomKeys[v], d + 1]);
          }
        }
      }
    }

    if (stateCollapseRooms) {
      return { minSteps: naiveRoomVisitedSteps, naiveRoomVisitedSteps };
    }

    // True product-state BFS (room, keysMask)
    let minSteps = null;
    const startMask = spec.roomKeys[0];
    const seen = new Set([`0:${startMask}`]);
    const q = [[0, startMask, 0]];
    for (let h = 0; h < q.length; h++) {
      const [u, mask, d] = q[h];
      if (u === spec.goal) {
        minSteps = d;
        break;
      }
      for (const [v, req] of adj[u]) {
        if ((mask & req) === req) {
          const nextMask = mask | spec.roomKeys[v];
          const key = `${v}:${nextMask}`;
          if (!seen.has(key)) {
            seen.add(key);
            q.push([v, nextMask, d + 1]);
          }
        }
      }
    }
    return { minSteps, naiveRoomVisitedSteps };
  }

  if (spec.kind === "dijkstra") {
    const adj = Array.from({ length: spec.nodes }, () => []);
    for (const [u, v, w] of spec.edges) adj[u].push([v, w]);
    for (const list of adj) list.sort((a, b) => a[0] - b[0] || a[1] - b[1]);

    // Unweighted BFS fewest-hops path cost (choosing smallest neighbor index first, min edge weight on parallel edges)
    let bfsHopPathCost = null;
    {
      const seen = Array(spec.nodes).fill(false);
      seen[0] = true;
      const q = [[0, 0]];
      for (let h = 0; h < q.length; h++) {
        const [u, costSoFar] = q[h];
        if (u === spec.goal) {
          bfsHopPathCost = costSoFar;
          break;
        }
        for (const [v, w] of adj[u]) {
          if (!seen[v]) {
            seen[v] = true;
            q.push([v, costSoFar + w]);
          }
        }
      }
    }

    // Weighted Dijkstra with lexicographically smallest node-sequence path tie-break
    const bestCost = Array(spec.nodes).fill(Infinity);
    const bestPath = Array(spec.nodes).fill(null);
    const used = Array(spec.nodes).fill(false);
    bestCost[0] = 0;
    bestPath[0] = [0];

    for (let step = 0; step < spec.nodes; step++) {
      let u = -1;
      for (let i = 0; i < spec.nodes; i++) {
        if (!used[i] && bestCost[i] < Infinity) {
          if (
            u === -1 ||
            bestCost[i] < bestCost[u] ||
            (bestCost[i] === bestCost[u] && compareArrays(bestPath[i], bestPath[u]) < 0)
          ) {
            u = i;
          }
        }
      }
      if (u === -1) break;
      used[u] = true;
      for (const [v, rawW] of adj[u]) {
        const w = dijkstraAsUnitHop ? 1 : rawW;
        const candCost = bestCost[u] + w;
        const candPath = [...bestPath[u], v];
        if (
          candCost < bestCost[v] ||
          (candCost === bestCost[v] && bestPath[v] && compareArrays(candPath, bestPath[v]) < 0)
        ) {
          bestCost[v] = candCost;
          bestPath[v] = candPath;
        }
      }
    }
    if (bestCost[spec.goal] === Infinity) {
      return { minCost: null, path: null, bfsHopPathCost: null };
    }
    return {
      minCost: bestCost[spec.goal],
      path: bestPath[spec.goal],
      bfsHopPathCost,
    };
  }

  // kind === "shrink"
  const orig = triggersBug(spec.bug, spec.xs);
  if (!orig) return { triggersOriginal: false, shrunk: null, isOneMinimal: false };
  let cur = [...spec.xs];
  if (!shrinkSkipDelete) {
    let changed = true;
    while (changed) {
      changed = false;
      for (let i = 0; i < cur.length; i++) {
        if (cur.length <= 1) break;
        const next = cur.filter((_, idx) => idx !== i);
        if (triggersBug(spec.bug, next)) {
          cur = next;
          changed = true;
          break;
        }
      }
    }
  }
  const oneMin =
    cur.length === 1 ||
    cur.every((_, idx) => !triggersBug(spec.bug, cur.filter((__, j) => j !== idx)));
  return { triggersOriginal: true, shrunk: cur, isOneMinimal: oneMin };
}

export function ensures([spec], y) {
  if (!y || typeof y !== "object") return false;
  if (spec.kind === "shrink") {
    const orig = triggersBug(spec.bug, spec.xs);
    if (!orig) return y.triggersOriginal === false && y.shrunk === null && y.isOneMinimal === false;
    if (y.triggersOriginal !== true || y.isOneMinimal !== true || !Array.isArray(y.shrunk)) return false;
    if (y.shrunk.length < 1 || y.shrunk.length > spec.xs.length) return false;
    if (!triggersBug(spec.bug, y.shrunk)) return false;
    // Every element in shrunk must come from xs as a subsequence and be 1-minimal under deletion
    let pos = 0;
    for (const v of y.shrunk) {
      while (pos < spec.xs.length && spec.xs[pos] !== v) pos++;
      if (pos >= spec.xs.length) return false;
      pos++;
    }
    if (y.shrunk.length > 1) {
      for (let i = 0; i < y.shrunk.length; i++) {
        if (triggersBug(spec.bug, y.shrunk.filter((_, j) => j !== i))) return false;
      }
    }
    return true;
  }
  return JSON.stringify(y) === JSON.stringify(refEngine(spec));
}

export function generate_case(rng, i) {
  if (i % 18 === 0) return [{ kind: "window", target: 0, nums: [] }]; // intentionally illegal witness filter check
  const mode = i % 6;
  if (mode === 0) {
    const k = 3 + rng.below(3);
    const count = 2 + rng.below(6);
    const rings = Array.from({ length: count }, () =>
      Array.from({ length: k }, () => rng.below(5))
    );
    if (rng.below(2) === 0 && count >= 2) {
      const base = [...rings[0]].reverse();
      const sh = rng.below(k);
      rings[count - 1] = Array.from({ length: k }, (_, idx) => base[(idx + sh) % k]);
    }
    return [{ kind: "signature", rings }];
  }
  if (mode === 1) {
    const len = 1 + rng.below(12);
    const nums = Array.from({ length: len }, () => 1 + rng.below(12));
    return [{ kind: "window", target: 5 + rng.below(35), nums }];
  }
  if (mode === 2) {
    const len = 2 + rng.below(6);
    const items = Array.from({ length: len }, () => ({
      cost: 1 + rng.below(5),
      gain: 1 + rng.below(10),
    }));
    return [{ kind: "dp", budget: 3 + rng.below(10), items }];
  }
  if (mode === 3) {
    const rooms = 3 + rng.below(3);
    const roomKeys = Array.from({ length: rooms }, (_, idx) => (idx === 0 ? 0 : rng.below(4)));
    const edges = [];
    for (let e = 0; e < 5 + rng.below(6); e++) {
      const u = rng.below(rooms);
      let v = rng.below(rooms);
      if (v === u) v = (u + 1) % rooms;
      const req = rng.below(3) === 0 ? 1 << rng.below(2) : 0;
      edges.push([u, v, req]);
    }
    return [{ kind: "state_bfs", rooms, roomKeys, edges, goal: rooms - 1 }];
  }
  if (mode === 4) {
    const nodes = 3 + rng.below(4);
    const edges = [];
    for (let e = 0; e < 5 + rng.below(7); e++) {
      const u = rng.below(nodes);
      let v = rng.below(nodes);
      if (v === u) v = (u + 1) % nodes;
      edges.push([u, v, rng.below(12)]);
    }
    return [{ kind: "dijkstra", nodes, edges, goal: nodes - 1 }];
  }
  const bug = rng.below(2) === 0 ? "lex_sort" : "greedy_coins_1_3_4";
  const len = 2 + rng.below(8);
  const xs = Array.from({ length: len }, () => 1 + rng.below(20));
  if (rng.below(2) === 0) xs[rng.below(len)] = bug === "lex_sort" ? 10 : 6;
  return [{ kind: "shrink", bug, xs }];
}

export const MUTANTS = {
  signature_forgets_reflection: (s) => refEngine(s, { noReflection: true }),
  window_strict_greater_off_by_one: (s) => refEngine(s, { windowOffByOne: true }),
  bfs_collapses_keys_into_room_visited: (s) => refEngine(s, { stateCollapseRooms: true }),
  dijkstra_treats_weights_as_unit_hops: (s) => refEngine(s, { dijkstraAsUnitHop: true }),
  shrink_returns_unminimized_input: (s) => refEngine(s, { shrinkSkipDelete: true }),
};
