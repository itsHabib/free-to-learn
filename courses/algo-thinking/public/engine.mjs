// Pure deterministic algorithmic engine for Rung 4 — Algorithmic Thinking Lab.
// Zero DOM dependencies, zero external imports, strict offline CSP safe.
// Powers:
//   1. evaluateThinkingSuite(spec) — contract-verified across all 6 modes
//   2. Rich step-by-step trace machines for all 6 interactive browser chapters
//   3. Cross-Rung Counterexample Bridge (parseRungBridgeCode) translating Rung 2
//      Tack's River codes (RIVER1-<map>-<cards>) into formal state traces & 1-minimal shrinks.

export function compareArrays(a, b) {
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i++) {
    if (a[i] !== b[i]) return a[i] - b[i];
  }
  return a.length - b.length;
}

// ============================================================================
// 1. Canonical Signatures vs. O(N^2) Pair Scans
// ============================================================================

export function canonicalRingSignature(ring, { allowReflection = true } = {}) {
  const k = ring.length;
  let best = null;
  let bestMeta = { shift: 0, reflected: false, tuple: [...ring] };

  for (let shift = 0; shift < k; shift++) {
    const fwd = new Array(k);
    for (let i = 0; i < k; i++) fwd[i] = ring[(shift + i) % k];
    if (best === null || compareArrays(fwd, best) < 0) {
      best = fwd;
      bestMeta = { shift, reflected: false, tuple: fwd };
    }

    if (allowReflection) {
      const rev = new Array(k);
      for (let i = 0; i < k; i++) rev[i] = ring[(shift - i + k) % k];
      if (compareArrays(rev, best) < 0) {
        best = rev;
        bestMeta = { shift, reflected: true, tuple: rev };
      }
    }
  }

  return {
    key: best.join(","),
    shift: bestMeta.shift,
    reflected: bestMeta.reflected,
    tuple: bestMeta.tuple,
  };
}

export function traceSignatureLab(rings, { allowReflection = true } = {}) {
  const bucketFirstIndex = new Map();
  const steps = [];
  let duplicatePair = null;

  for (let i = 0; i < rings.length; i++) {
    const fullSig = canonicalRingSignature(rings[i], { allowReflection: true });
    const activeSig = canonicalRingSignature(rings[i], { allowReflection });
    const hit = bucketFirstIndex.has(activeSig.key);
    const matchedIndex = hit ? bucketFirstIndex.get(activeSig.key) : null;

    if (hit) {
      if (duplicatePair === null) duplicatePair = [matchedIndex, i];
    } else {
      bucketFirstIndex.set(activeSig.key, i);
    }

    steps.push({
      ringIndex: i,
      raw: [...rings[i]],
      activeKey: activeSig.key,
      activeTuple: activeSig.tuple,
      reflectedUsed: activeSig.reflected,
      shiftUsed: activeSig.shift,
      trueCanonicalKey: fullSig.key,
      divergedFromCanonical: activeSig.key !== fullSig.key,
      matchedIndex,
      bucketCountSoFar: bucketFirstIndex.size,
    });
  }

  const n = rings.length;
  const firstDivergentStep = steps.findIndex((s) => s.divergedFromCanonical);

  return {
    duplicatePair,
    distinctBuckets: bucketFirstIndex.size,
    hashLookups: n,
    pairwiseComparisons: (n * (n - 1)) / 2,
    allowReflection,
    firstDivergentStep: firstDivergentStep === -1 ? null : firstDivergentStep,
    steps,
  };
}

// ============================================================================
// 2. Monotonic Sliding Windows & Loop Invariants
// ============================================================================

export function shortestWindowTwoPointer(nums, target, { allowEqual = true } = {}) {
  let left = 0;
  let sum = 0;
  let bestLen = Infinity;
  let bestRange = null;

  for (let right = 0; right < nums.length; right++) {
    sum += nums[right];
    while (left <= right && (allowEqual ? sum >= target : sum > target)) {
      const len = right - left + 1;
      if (len < bestLen) {
        bestLen = len;
        bestRange = [left, right];
      }
      sum -= nums[left];
      left++;
    }
  }

  return bestRange ? { minLen: bestLen, range: bestRange } : { minLen: null, range: null };
}

export function shortestWindowExactReference(nums, target) {
  let bestLen = Infinity;
  let bestRange = null;
  for (let i = 0; i < nums.length; i++) {
    let s = 0;
    for (let j = i; j < nums.length; j++) {
      s += nums[j];
      if (s >= target) {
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

export function traceWindowLab(nums, target, { allowEqual = true } = {}) {
  let left = 0;
  let sum = 0;
  let bestLen = Infinity;
  let bestRange = null;
  let pointerMoves = 0;
  const steps = [];
  const exact = shortestWindowExactReference(nums, target);
  const hasNonPositive = nums.some((v) => v <= 0);

  for (let right = 0; right < nums.length; right++) {
    sum += nums[right];
    pointerMoves++;
    steps.push({
      stepIndex: steps.length,
      action: "expand_right",
      left,
      right,
      windowSlice: nums.slice(left, right + 1),
      windowSum: sum,
      meetsInvariant: allowEqual ? sum >= target : sum > target,
      exactMeetsTarget: sum >= target,
      bestLen: bestLen === Infinity ? null : bestLen,
      bestRange: bestRange ? [...bestRange] : null,
      pointerMoves,
    });

    while (left <= right && (allowEqual ? sum >= target : sum > target)) {
      const len = right - left + 1;
      let updatedBest = false;
      if (len < bestLen) {
        bestLen = len;
        bestRange = [left, right];
        updatedBest = true;
      }
      const prevLeft = left;
      const prevSum = sum;
      sum -= nums[left];
      left++;
      pointerMoves++;
      steps.push({
        stepIndex: steps.length,
        action: "shrink_left",
        shrunkFromLeft: prevLeft,
        left,
        right,
        windowSlice: prevLeft <= right ? nums.slice(prevLeft, right + 1) : [],
        windowSum: prevSum,
        sumAfterShrink: sum,
        candidateLen: len,
        updatedBest,
        meetsInvariant: true,
        exactMeetsTarget: prevSum >= target,
        bestLen: bestLen === Infinity ? null : bestLen,
        bestRange: bestRange ? [...bestRange] : null,
        pointerMoves,
      });
    }
  }

  const got = bestRange ? { minLen: bestLen, range: bestRange } : { minLen: null, range: null };
  let firstDivergentStep = null;
  if (!allowEqual) {
    const idx = steps.findIndex((s) => s.exactMeetsTarget && !s.meetsInvariant);
    if (idx !== -1) firstDivergentStep = idx;
  } else if (hasNonPositive && JSON.stringify(got) !== JSON.stringify(exact)) {
    firstDivergentStep = steps.findIndex((_, idx) => nums[Math.min(idx, nums.length - 1)] <= 0);
    if (firstDivergentStep === -1) firstDivergentStep = 0;
  }

  return {
    result: got,
    exactResult: exact,
    matchesExact: JSON.stringify(got) === JSON.stringify(exact),
    hasNonPositive,
    pointerMoves,
    maxLinearBound: 2 * nums.length,
    firstDivergentStep,
    steps,
  };
}

// ============================================================================
// 3. Recursion Trees Collapsing into Memoization & DP
// ============================================================================

export function solveBudgetDp(budget, items, { lexTieBreak = true } = {}) {
  const n = items.length;
  let naiveCalls = 0;

  function countNaive(idx, rem) {
    naiveCalls++;
    if (idx === n) return 0;
    let best = countNaive(idx + 1, rem);
    if (items[idx].cost <= rem) {
      const take = items[idx].gain + countNaive(idx + 1, rem - items[idx].cost);
      if (take > best) best = take;
    }
    return best;
  }
  countNaive(0, budget);

  const memo = new Map();
  function solveMemo(idx, rem) {
    const key = `${idx}:${rem}`;
    if (memo.has(key)) return memo.get(key);
    if (idx === n) {
      const base = { gain: 0, pick: [] };
      memo.set(key, base);
      return base;
    }

    const skipBranch = solveMemo(idx + 1, rem);
    let best = { gain: skipBranch.gain, pick: skipBranch.pick };

    if (items[idx].cost <= rem) {
      const takeSub = solveMemo(idx + 1, rem - items[idx].cost);
      const takeCand = {
        gain: items[idx].gain + takeSub.gain,
        pick: [idx, ...takeSub.pick],
      };
      const wins = lexTieBreak
        ? takeCand.gain > best.gain ||
          (takeCand.gain === best.gain && compareArrays(takeCand.pick, best.pick) < 0)
        : takeCand.gain > best.gain;
      if (wins) best = takeCand;
    }

    memo.set(key, best);
    return best;
  }

  const ans = solveMemo(0, budget);
  return {
    maxGain: ans.gain,
    chosenIndices: ans.pick,
    naiveCalls,
    memoUniqueStates: memo.size,
  };
}

export function traceDpLab(budget, items, { useMemo = true, lexTieBreak = true } = {}) {
  const n = items.length;
  const events = [];
  const memo = new Map();
  const visitCounts = new Map();

  function explore(idx, rem, depth) {
    const key = `${idx}:${rem}`;
    const seenCount = (visitCounts.get(key) || 0) + 1;
    visitCounts.set(key, seenCount);

    if (useMemo && memo.has(key)) {
      const cached = memo.get(key);
      events.push({
        stepIndex: events.length,
        key,
        idx,
        rem,
        depth,
        status: "memo_hit",
        visitNumber: seenCount,
        gain: cached.gain,
        pick: [...cached.pick],
      });
      return cached;
    }

    if (idx === n) {
      const base = { gain: 0, pick: [] };
      memo.set(key, base);
      events.push({
        stepIndex: events.length,
        key,
        idx,
        rem,
        depth,
        status: seenCount > 1 ? "recomputed_base" : "base",
        visitNumber: seenCount,
        gain: 0,
        pick: [],
      });
      return base;
    }

    const skipRes = explore(idx + 1, rem, depth + 1);
    let best = { gain: skipRes.gain, pick: [...skipRes.pick] };

    if (items[idx].cost <= rem) {
      const takeSub = explore(idx + 1, rem - items[idx].cost, depth + 1);
      const takeCand = {
        gain: items[idx].gain + takeSub.gain,
        pick: [idx, ...takeSub.pick],
      };
      const wins = lexTieBreak
        ? takeCand.gain > best.gain ||
          (takeCand.gain === best.gain && compareArrays(takeCand.pick, best.pick) < 0)
        : takeCand.gain > best.gain;
      if (wins) best = takeCand;
    }

    memo.set(key, best);
    events.push({
      stepIndex: events.length,
      key,
      idx,
      rem,
      depth,
      status: seenCount > 1 ? "duplicate_work" : "computed",
      visitNumber: seenCount,
      gain: best.gain,
      pick: [...best.pick],
    });
    return best;
  }

  const root = explore(0, budget, 0);
  const summary = solveBudgetDp(budget, items, { lexTieBreak });
  const firstCollisionIdx = events.findIndex(
    (e) => e.status === "memo_hit" || e.status === "duplicate_work" || e.status === "recomputed_base"
  );

  const totalMemoCalls = events.length;
  const memoHits = events.filter((e) => e.status === "memo_hit").length;

  return {
    maxGain: root.gain,
    chosenIndices: root.pick,
    naiveCalls: summary.naiveCalls,
    memoUniqueStates: summary.memoUniqueStates,
    totalMemoCalls,
    memoHits,
    savedCalls: summary.naiveCalls - totalMemoCalls,
    useMemo,
    lexTieBreak,
    firstDivergentStep: firstCollisionIdx === -1 ? null : firstCollisionIdx,
    steps: events,
  };
}

// ============================================================================
// 4. State-Space BFS Where visited[node] Lies
// ============================================================================

export function solveStateBfs(spec) {
  const adj = Array.from({ length: spec.rooms }, () => []);
  for (const [u, v, req] of spec.edges) adj[u].push([v, req]);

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

export function traceStateBfsLab(spec, { includeKeysInState = true } = {}) {
  const adj = Array.from({ length: spec.rooms }, () => []);
  for (const [u, v, req] of spec.edges) adj[u].push([v, req]);

  const startMask = spec.roomKeys[0];
  const startKey = includeKeysInState ? `0:${startMask}` : "0";
  const seen = new Set([startKey]);
  const q = [{ room: 0, mask: startMask, steps: 0, path: [`0:${startMask}`], roomsPath: [0] }];
  const traceSteps = [];
  let reached = null;
  let firstDivergentStep = null;

  for (let h = 0; h < q.length; h++) {
    const cur = q[h];
    const transitions = [];

    if (cur.room === spec.goal) {
      reached = cur;
      traceSteps.push({
        stepIndex: traceSteps.length,
        poppedState: `${cur.room}:${cur.mask}`,
        room: cur.room,
        mask: cur.mask,
        distance: cur.steps,
        action: "goal_reached",
        transitions,
        roomsPath: [...cur.roomsPath],
      });
      break;
    }

    for (const [v, req] of adj[cur.room]) {
      const hasKey = (cur.mask & req) === req;
      const nextMask = cur.mask | spec.roomKeys[v];
      const stateKey = includeKeysInState ? `${v}:${nextMask}` : `${v}`;
      const productKey = `${v}:${nextMask}`;

      if (!hasKey) {
        transitions.push({ to: v, req, nextMask, status: "locked_door", stateKey });
        continue;
      }

      if (seen.has(stateKey)) {
        const falseBlock = !includeKeysInState && nextMask !== cur.mask;
        const wouldUnlockNewProductState = !includeKeysInState && !cur.path.includes(productKey);
        if ((falseBlock || wouldUnlockNewProductState) && firstDivergentStep === null) {
          firstDivergentStep = traceSteps.length;
        }
        transitions.push({
          to: v,
          req,
          nextMask,
          status: wouldUnlockNewProductState ? "blocked_by_room_visited_lie" : "already_visited",
          stateKey,
        });
        continue;
      }

      seen.add(stateKey);
      q.push({
        room: v,
        mask: nextMask,
        steps: cur.steps + 1,
        path: [...cur.path, productKey],
        roomsPath: [...cur.roomsPath, v],
      });
      transitions.push({ to: v, req, nextMask, status: "enqueued", stateKey });
    }

    traceSteps.push({
      stepIndex: traceSteps.length,
      poppedState: `${cur.room}:${cur.mask}`,
      room: cur.room,
      mask: cur.mask,
      distance: cur.steps,
      action: "expand",
      transitions,
      roomsPath: [...cur.roomsPath],
    });
  }

  const truth = solveStateBfs(spec);
  return {
    includeKeysInState,
    stepsFound: reached ? reached.steps : null,
    roomsPath: reached ? reached.roomsPath : null,
    statePath: reached ? reached.path : null,
    trueMinSteps: truth.minSteps,
    naiveRoomVisitedSteps: truth.naiveRoomVisitedSteps,
    firstDivergentStep,
    steps: traceSteps,
  };
}

// ============================================================================
// 5. Binary Heaps & Weighted Dijkstra (When Fewest Hops Loses)
// ============================================================================

export class MinHeap {
  constructor(compareFn) {
    this.data = [];
    this.compare = compareFn;
  }

  get size() {
    return this.data.length;
  }

  push(item) {
    this.data.push(item);
    this.#bubbleUp(this.data.length - 1);
  }

  pop() {
    if (this.data.length === 0) return null;
    const top = this.data[0];
    const last = this.data.pop();
    if (this.data.length > 0) {
      this.data[0] = last;
      this.#sinkDown(0);
    }
    return top;
  }

  #bubbleUp(idx) {
    let i = idx;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (this.compare(this.data[i], this.data[parent]) >= 0) break;
      const tmp = this.data[i];
      this.data[i] = this.data[parent];
      this.data[parent] = tmp;
      i = parent;
    }
  }

  #sinkDown(idx) {
    let i = idx;
    const n = this.data.length;
    while (true) {
      let best = i;
      const left = 2 * i + 1;
      const right = 2 * i + 2;
      if (left < n && this.compare(this.data[left], this.data[best]) < 0) best = left;
      if (right < n && this.compare(this.data[right], this.data[best]) < 0) best = right;
      if (best === i) break;
      const tmp = this.data[i];
      this.data[i] = this.data[best];
      this.data[best] = tmp;
      i = best;
    }
  }
}

export function solveWeightedDijkstra(spec) {
  const adj = Array.from({ length: spec.nodes }, () => []);
  for (const [u, v, w] of spec.edges) adj[u].push([v, w]);
  for (const list of adj) list.sort((a, b) => a[0] - b[0] || a[1] - b[1]);

  let bfsHopPathCost = null;
  let bfsHopPath = null;
  {
    const seen = Array(spec.nodes).fill(false);
    seen[0] = true;
    const q = [[0, 0, [0]]];
    for (let h = 0; h < q.length; h++) {
      const [u, costSoFar, pathSoFar] = q[h];
      if (u === spec.goal) {
        bfsHopPathCost = costSoFar;
        bfsHopPath = pathSoFar;
        break;
      }
      for (const [v, w] of adj[u]) {
        if (!seen[v]) {
          seen[v] = true;
          q.push([v, costSoFar + w, [...pathSoFar, v]]);
        }
      }
    }
  }

  const bestCost = Array(spec.nodes).fill(Infinity);
  const bestPath = Array(spec.nodes).fill(null);
  bestCost[0] = 0;
  bestPath[0] = [0];

  const heap = new MinHeap((a, b) => a.cost - b.cost || compareArrays(a.path, b.path));
  heap.push({ u: 0, cost: 0, path: [0] });

  while (heap.size > 0) {
    const cur = heap.pop();
    if (
      cur.cost > bestCost[cur.u] ||
      (cur.cost === bestCost[cur.u] && bestPath[cur.u] && compareArrays(cur.path, bestPath[cur.u]) > 0)
    ) {
      continue;
    }

    for (const [v, w] of adj[cur.u]) {
      const candCost = cur.cost + w;
      const candPath = [...cur.path, v];
      if (
        candCost < bestCost[v] ||
        (candCost === bestCost[v] && bestPath[v] && compareArrays(candPath, bestPath[v]) < 0)
      ) {
        bestCost[v] = candCost;
        bestPath[v] = candPath;
        heap.push({ u: v, cost: candCost, path: candPath });
      }
    }
  }

  if (bestCost[spec.goal] === Infinity) {
    return { minCost: null, path: null, bfsHopPathCost: null, bfsHopPath: null };
  }
  return {
    minCost: bestCost[spec.goal],
    path: bestPath[spec.goal],
    bfsHopPathCost,
    bfsHopPath,
  };
}

export function traceDijkstraLab(spec, { useWeights = true } = {}) {
  const adj = Array.from({ length: spec.nodes }, () => []);
  for (const [u, v, w] of spec.edges) adj[u].push([v, w]);
  for (const list of adj) list.sort((a, b) => a[0] - b[0] || a[1] - b[1]);

  const truth = solveWeightedDijkstra(spec);
  const steps = [];

  if (!useWeights) {
    const seen = Array(spec.nodes).fill(false);
    seen[0] = true;
    const q = [{ u: 0, hops: 0, actualCost: 0, path: [0] }];
    let found = null;
    for (let h = 0; h < q.length; h++) {
      const cur = q[h];
      const updates = [];
      if (cur.u === spec.goal) {
        found = cur;
        steps.push({
          stepIndex: steps.length,
          mode: "unweighted_bfs",
          node: cur.u,
          priorityValue: cur.hops,
          actualCost: cur.actualCost,
          path: [...cur.path],
          staleSkipped: false,
          updates,
          settledGoal: true,
        });
        break;
      }
      for (const [v, w] of adj[cur.u]) {
        if (!seen[v]) {
          seen[v] = true;
          const next = { u: v, hops: cur.hops + 1, actualCost: cur.actualCost + w, path: [...cur.path, v] };
          q.push(next);
          updates.push({ to: v, edgeWeight: w, newCost: next.actualCost, action: "fifo_push" });
        }
      }
      steps.push({
        stepIndex: steps.length,
        mode: "unweighted_bfs",
        node: cur.u,
        priorityValue: cur.hops,
        actualCost: cur.actualCost,
        path: [...cur.path],
        staleSkipped: false,
        updates,
        settledGoal: false,
      });
    }

    const firstDivergentStep = steps.findIndex(
      (s) => s.settledGoal && truth.minCost !== null && s.actualCost > truth.minCost
    );
    return {
      useWeights: false,
      chosenCost: found ? found.actualCost : null,
      chosenPath: found ? found.path : null,
      optimalCost: truth.minCost,
      optimalPath: truth.path,
      bfsHopPathCost: truth.bfsHopPathCost,
      staleSkips: 0,
      firstDivergentStep: firstDivergentStep === -1 ? (steps.length > 0 ? 0 : null) : firstDivergentStep,
      steps,
    };
  }

  const bestCost = Array(spec.nodes).fill(Infinity);
  const bestPath = Array(spec.nodes).fill(null);
  bestCost[0] = 0;
  bestPath[0] = [0];
  let staleSkips = 0;

  const heap = new MinHeap((a, b) => a.cost - b.cost || compareArrays(a.path, b.path));
  heap.push({ u: 0, cost: 0, path: [0] });

  while (heap.size > 0) {
    const cur = heap.pop();
    const isStale =
      cur.cost > bestCost[cur.u] ||
      (cur.cost === bestCost[cur.u] && bestPath[cur.u] && compareArrays(cur.path, bestPath[cur.u]) > 0);

    if (isStale) {
      staleSkips++;
      steps.push({
        stepIndex: steps.length,
        mode: "min_heap_dijkstra",
        node: cur.u,
        priorityValue: cur.cost,
        actualCost: cur.cost,
        bestKnown: bestCost[cur.u],
        path: [...cur.path],
        staleSkipped: true,
        updates: [],
        settledGoal: false,
      });
      continue;
    }

    const updates = [];
    for (const [v, w] of adj[cur.u]) {
      const candCost = cur.cost + w;
      const candPath = [...cur.path, v];
      if (
        candCost < bestCost[v] ||
        (candCost === bestCost[v] && bestPath[v] && compareArrays(candPath, bestPath[v]) < 0)
      ) {
        const prev = bestCost[v];
        bestCost[v] = candCost;
        bestPath[v] = candPath;
        heap.push({ u: v, cost: candCost, path: candPath });
        updates.push({
          to: v,
          edgeWeight: w,
          previousCost: prev === Infinity ? null : prev,
          newCost: candCost,
          action: "heap_relax",
        });
      }
    }

    steps.push({
      stepIndex: steps.length,
      mode: "min_heap_dijkstra",
      node: cur.u,
      priorityValue: cur.cost,
      actualCost: cur.cost,
      path: [...cur.path],
      staleSkipped: false,
      updates,
      settledGoal: cur.u === spec.goal,
    });
  }

  return {
    useWeights: true,
    chosenCost: truth.minCost,
    chosenPath: truth.path,
    optimalCost: truth.minCost,
    optimalPath: truth.path,
    bfsHopPathCost: truth.bfsHopPathCost,
    staleSkips,
    firstDivergentStep: steps.findIndex((s) => s.staleSkipped),
    steps,
  };
}

// ============================================================================
// 6. Property Testing & 1-Minimal Shrinking Counterexamples
// ============================================================================

export function triggersShrinkBug(bug, xs) {
  if (bug === "lex_sort") {
    const lex = [...xs].sort();
    const num = [...xs].sort((a, b) => a - b);
    return JSON.stringify(lex) !== JSON.stringify(num);
  }
  if (bug === "greedy_coins_1_3_4") {
    const coins = [4, 3, 1];
    for (const amt of xs) {
      let rem = amt;
      let greedy = 0;
      for (const c of coins) {
        const take = Math.floor(rem / c);
        greedy += take;
        rem -= take * c;
      }
      const dp = Array(amt + 1).fill(Infinity);
      dp[0] = 0;
      for (let v = 1; v <= amt; v++) {
        for (const c of coins) {
          if (v >= c && dp[v - c] + 1 < dp[v]) dp[v] = dp[v - c] + 1;
        }
      }
      if (greedy > dp[amt]) return true;
    }
    return false;
  }
  return false;
}

export function shrinkOneMinimal(xs, predicate, { enableShrink = true } = {}) {
  const orig = predicate(xs);
  if (!orig) {
    return { triggersOriginal: false, shrunk: null, isOneMinimal: false, probes: [] };
  }

  let cur = [...xs];
  const probes = [];

  if (enableShrink) {
    let changed = true;
    while (changed) {
      changed = false;
      for (let i = 0; i < cur.length; i++) {
        if (cur.length <= 1) break;
        const candidate = cur.filter((_, idx) => idx !== i);
        const stillFails = predicate(candidate);
        probes.push({
          probeIndex: probes.length,
          deletedIndex: i,
          deletedValue: cur[i],
          before: [...cur],
          candidate,
          stillFails,
          accepted: stillFails,
        });
        if (stillFails) {
          cur = candidate;
          changed = true;
          break;
        }
      }
    }
  }

  const isOneMinimal =
    cur.length === 1 ||
    cur.every((_, idx) => !predicate(cur.filter((__, j) => j !== idx)));

  return {
    triggersOriginal: true,
    shrunk: cur,
    isOneMinimal,
    probes,
  };
}

export function traceShrinkLab(bug, xs, { enableShrink = true } = {}) {
  const res = shrinkOneMinimal(xs, (cand) => triggersShrinkBug(bug, cand), { enableShrink });
  return {
    bug,
    original: [...xs],
    triggersOriginal: res.triggersOriginal,
    shrunk: res.shrunk,
    isOneMinimal: res.isOneMinimal,
    removedCount: res.shrunk ? xs.length - res.shrunk.length : 0,
    probes: res.probes,
  };
}

// ============================================================================
// Contract Entry Point: evaluateThinkingSuite(spec)
// ============================================================================

export function evaluateThinkingSuite(spec) {
  if (!spec || typeof spec !== "object") {
    throw new TypeError("spec object required");
  }

  if (spec.kind === "signature") {
    const traced = traceSignatureLab(spec.rings, { allowReflection: true });
    return {
      duplicatePair: traced.duplicatePair,
      distinctBuckets: traced.distinctBuckets,
    };
  }

  if (spec.kind === "window") {
    return shortestWindowTwoPointer(spec.nums, spec.target, { allowEqual: true });
  }

  if (spec.kind === "dp") {
    return solveBudgetDp(spec.budget, spec.items, { lexTieBreak: true });
  }

  if (spec.kind === "state_bfs") {
    return solveStateBfs(spec);
  }

  if (spec.kind === "dijkstra") {
    const ans = solveWeightedDijkstra(spec);
    return {
      minCost: ans.minCost,
      path: ans.path,
      bfsHopPathCost: ans.bfsHopPathCost,
    };
  }

  if (spec.kind === "shrink") {
    const res = shrinkOneMinimal(spec.xs, (cand) => triggersShrinkBug(spec.bug, cand), {
      enableShrink: true,
    });
    return {
      triggersOriginal: res.triggersOriginal,
      shrunk: res.shrunk,
      isOneMinimal: res.isOneMinimal,
    };
  }

  throw new RangeError(`Unsupported spec kind: ${String(spec.kind)}`);
}

// ============================================================================
// Cross-Rung Counterexample Bridge (Rung 2 Tack's River RIVER1-<map>-<cards>)
// ============================================================================

export const RIVER_BRIDGE_PRESETS = Object.freeze([
  {
    id: "frog-island",
    label: "Tack's Dry-Land Frog Trap (Rung 2 Visit 4)",
    code: "RIVER1-WWIB-UdoLScV",
  },
  {
    id: "swelling-river",
    label: "Fixed Repeat-5 on High Water (Rung 2 Visit 2)",
    code: "RIVER1-WWWWWWWWB-R5oLScV",
  },
  {
    id: "water-planker",
    label: "Unconditional Lay on Island (Grown-Up Rule C)",
    code: "RIVER1-WWIB-UboLScV",
  },
]);

function encodeRiverCards(cards) {
  let out = "";
  for (const c of cards) {
    if (c.op === "LAY") out += "L";
    else if (c.op === "STEP") out += "S";
    else if (c.op === "SERVE") out += "V";
    else if (c.op === "REPEAT") out += `R${c.count}o${encodeRiverCards(c.body)}c`;
    else if (c.op === "UNTIL") out += `U${c.cond === "BELL_AHEAD" ? "b" : "d"}o${encodeRiverCards(c.body)}c`;
    else if (c.op === "IF") {
      out += `F${c.cond === "WATER_AHEAD" ? "w" : "i"}o${encodeRiverCards(c.yes)}e${encodeRiverCards(c.no)}c`;
    }
  }
  return out;
}

function validateRiverProgram(cards, depth = 0) {
  if (!Array.isArray(cards) || cards.length > 8 || depth > 2) return false;
  for (const c of cards) {
    if (!c || typeof c !== "object") return false;
    if (c.op === "LAY" || c.op === "STEP" || c.op === "SERVE") continue;
    if (c.op === "REPEAT") {
      if (!Number.isInteger(c.count) || c.count < 0 || c.count > 8) return false;
      if (!validateRiverProgram(c.body, depth + 1)) return false;
      continue;
    }
    if (c.op === "UNTIL") {
      if (c.cond !== "DRY_AHEAD" && c.cond !== "BELL_AHEAD") return false;
      if (!validateRiverProgram(c.body, depth + 1)) return false;
      continue;
    }
    if (c.op === "IF") {
      if (c.cond !== "WATER_AHEAD" && c.cond !== "ISLAND_AHEAD") return false;
      if (!validateRiverProgram(c.yes, depth + 1) || !validateRiverProgram(c.no, depth + 1)) return false;
      continue;
    }
    return false;
  }
  return true;
}

function checkRiverCond(cond, cells, pos) {
  const ahead = cells[pos + 1];
  if (cond === "BELL_AHEAD") return ahead === "B";
  if (cond === "DRY_AHEAD") return ahead === "I" || ahead === "B";
  if (cond === "WATER_AHEAD") return ahead === "W";
  if (cond === "ISLAND_AHEAD") return ahead === "I";
  return false;
}

function runRiverStateMachine(map, program) {
  const cells = [...map];
  let pos = -1;
  let outcome = null;
  let passes = 0;
  const trace = [];
  const maxPasses = 32;

  const execList = (list) => {
    for (const c of list) {
      if (outcome) return;
      const ahead = cells[pos + 1] ?? null;
      if (c.op === "LAY") {
        if (ahead === "W") cells[pos + 1] = "P";
        else if (ahead === "P") outcome = "BLOCKED_LAY_ON_PLANK";
        else outcome = "BLOCKED_LAY_ON_LAND";
        trace.push({ step: trace.length + 1, op: "LAY", pos, ahead, cells: [...cells], outcome });
      } else if (c.op === "STEP") {
        if (ahead === "P" || ahead === "I") pos++;
        else if (ahead === "W") {
          pos++;
          outcome = "STEPPED_IN_WATER";
        } else {
          outcome = "BUMPED_BELL_DOCK";
        }
        trace.push({ step: trace.length + 1, op: "STEP", pos, ahead, cells: [...cells], outcome });
      } else if (c.op === "SERVE") {
        const target = cells[pos + 1] ?? null;
        if (target === "B") outcome = "DELIVERED_TO_BELL";
        else if (target === "I") outcome = "SERVED_TO_FROG";
        else outcome = "CAUGHT_BY_RESCUE_BOAT";
        trace.push({ step: trace.length + 1, op: "SERVE", pos, ahead: target, cells: [...cells], outcome });
      } else if (c.op === "REPEAT") {
        for (let k = 0; k < c.count && !outcome; k++) {
          passes++;
          execList(c.body);
        }
      } else if (c.op === "UNTIL") {
        let guard = 0;
        while (!outcome) {
          const done = checkRiverCond(c.cond, cells, pos);
          trace.push({
            step: trace.length + 1,
            op: `CHECK_${c.cond}`,
            pos,
            ahead: cells[pos + 1] ?? null,
            condMet: done,
            cells: [...cells],
            outcome,
          });
          if (done) break;
          if (++guard > maxPasses) {
            outcome = "LOOP_LIMIT";
            break;
          }
          passes++;
          execList(c.body);
        }
      } else if (c.op === "IF") {
        const branch = checkRiverCond(c.cond, cells, pos);
        trace.push({
          step: trace.length + 1,
          op: `IF_${c.cond}`,
          pos,
          ahead: cells[pos + 1] ?? null,
          condMet: branch,
          cells: [...cells],
          outcome,
        });
        execList(branch ? c.yes : c.no);
      }
    }
  };

  execList(program);
  if (!outcome) outcome = "STOPPED_WITHOUT_SERVING";
  const delivered = outcome === "DELIVERED_TO_BELL" && pos === map.length - 2;
  return { outcome, delivered, finalPos: pos, finalCells: cells, passes, trace };
}

export function parseRungBridgeCode(rawCode) {
  if (typeof rawCode !== "string") return { valid: false, error: "Enter a RIVER1-<map>-<cards> code." };
  const trimmed = rawCode.trim();
  if (!trimmed.startsWith("RIVER1-")) {
    return { valid: false, error: "Code must start with RIVER1- (from Rung 2 Tack's River)." };
  }
  const parts = trimmed.split("-");
  if (parts.length !== 3) {
    return { valid: false, error: "Expected three parts: RIVER1-<map>-<cards>." };
  }
  const [prefix, mapStr, progStr] = parts;
  if (prefix !== "RIVER1" || !/^[WI]{0,8}B$/.test(mapStr)) {
    return { valid: false, error: "Map token must be 0–8 W/I cells ending in B (e.g. WWIB)." };
  }

  const map = mapStr.split("");
  let program = [];
  if (progStr !== "x") {
    let cursor = 0;
    const parseList = (stopChars, depth) => {
      if (depth > 2) return null;
      const list = [];
      while (cursor < progStr.length) {
        const ch = progStr[cursor];
        if (stopChars.includes(ch)) return list;
        if (list.length >= 8) return null;
        if (ch === "L") {
          cursor++;
          list.push({ op: "LAY" });
        } else if (ch === "S") {
          cursor++;
          list.push({ op: "STEP" });
        } else if (ch === "V") {
          cursor++;
          list.push({ op: "SERVE" });
        } else if (ch === "R") {
          const digit = progStr[cursor + 1];
          const open = progStr[cursor + 2];
          if (!digit || digit < "0" || digit > "8" || open !== "o") return null;
          cursor += 3;
          const body = parseList(["c"], depth + 1);
          if (!body || progStr[cursor] !== "c") return null;
          cursor++;
          list.push({ op: "REPEAT", count: Number(digit), body });
        } else if (ch === "U") {
          const kind = progStr[cursor + 1];
          const open = progStr[cursor + 2];
          if ((kind !== "b" && kind !== "d") || open !== "o") return null;
          cursor += 3;
          const body = parseList(["c"], depth + 1);
          if (!body || progStr[cursor] !== "c") return null;
          cursor++;
          list.push({ op: "UNTIL", cond: kind === "b" ? "BELL_AHEAD" : "DRY_AHEAD", body });
        } else if (ch === "F") {
          const kind = progStr[cursor + 1];
          const open = progStr[cursor + 2];
          if ((kind !== "w" && kind !== "i") || open !== "o") return null;
          cursor += 3;
          const yes = parseList(["e"], depth + 1);
          if (!yes || progStr[cursor] !== "e") return null;
          cursor++;
          const no = parseList(["c"], depth + 1);
          if (!no || progStr[cursor] !== "c") return null;
          cursor++;
          list.push({
            op: "IF",
            cond: kind === "w" ? "WATER_AHEAD" : "ISLAND_AHEAD",
            yes,
            no,
          });
        } else {
          return null;
        }
      }
      if (stopChars.length > 0) return null;
      return list;
    };
    const parsed = parseList([], 0);
    if (!parsed || cursor !== progStr.length || !validateRiverProgram(parsed)) {
      return { valid: false, error: "Invalid card program token in RIVER1 code." };
    }
    program = parsed;
  }

  const initialRun = runRiverStateMachine(map, program);
  const travelCells = map.slice(0, -1);

  if (initialRun.delivered) {
    return {
      valid: true,
      code: trimmed,
      map,
      program,
      isCounterexample: false,
      outcome: initialRun.outcome,
      trace: initialRun.trace,
      shrunkMap: null,
      shrunkCode: null,
      shrunkTrace: null,
      shrinkProbes: [],
    };
  }

  // Shrink travel cells (preserving terminal Bell 'B') down to a 0- or 1-minimal counterexample river!
  let curTravel = [...travelCells];
  const shrinkProbes = [];
  let changed = true;
  while (changed && curTravel.length > 0) {
    changed = false;
    for (let i = 0; i < curTravel.length; i++) {
      const candTravel = curTravel.filter((_, idx) => idx !== i);
      const candMap = [...candTravel, "B"];
      const run = runRiverStateMachine(candMap, program);
      const stillFails = !run.delivered && run.outcome === initialRun.outcome;
      shrinkProbes.push({
        deletedIndex: i,
        deletedCell: curTravel[i],
        candidateMap: candMap.join(""),
        outcome: run.outcome,
        stillFails,
      });
      if (stillFails) {
        curTravel = candTravel;
        changed = true;
        break;
      }
    }
  }

  const shrunkMap = [...curTravel, "B"];
  const shrunkRun = runRiverStateMachine(shrunkMap, program);
  const encodedCards = encodeRiverCards(program) || "x";
  const shrunkCode = `RIVER1-${shrunkMap.join("")}-${encodedCards}`;

  return {
    valid: true,
    code: trimmed,
    map,
    program,
    isCounterexample: true,
    outcome: initialRun.outcome,
    trace: initialRun.trace,
    shrunkMap,
    shrunkCode,
    shrunkOutcome: shrunkRun.outcome,
    shrunkTrace: shrunkRun.trace,
    shrinkProbes,
  };
}
