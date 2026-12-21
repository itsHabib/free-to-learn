// Case 2 Reference Solution: Product-State (room, keysMask) BFS & Weighted Min-Heap Dijkstra.
// Pure self-contained ESM (zero external imports).

function compareNodePaths(a, b) {
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i++) {
    if (a[i] !== b[i]) return a[i] - b[i];
  }
  return a.length - b.length;
}

class RouteMinHeap {
  constructor() {
    this.items = [];
  }

  get size() {
    return this.items.length;
  }

  #less(a, b) {
    if (a.cost !== b.cost) return a.cost < b.cost;
    return compareNodePaths(a.path, b.path) < 0;
  }

  push(entry) {
    this.items.push(entry);
    let i = this.items.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (!this.#less(this.items[i], this.items[p])) break;
      const tmp = this.items[i];
      this.items[i] = this.items[p];
      this.items[p] = tmp;
      i = p;
    }
  }

  pop() {
    if (this.items.length === 0) return null;
    const top = this.items[0];
    const tail = this.items.pop();
    if (this.items.length > 0) {
      this.items[0] = tail;
      let i = 0;
      const n = this.items.length;
      while (true) {
        let best = i;
        const l = 2 * i + 1;
        const r = 2 * i + 2;
        if (l < n && this.#less(this.items[l], this.items[best])) best = l;
        if (r < n && this.#less(this.items[r], this.items[best])) best = r;
        if (best === i) break;
        const tmp = this.items[i];
        this.items[i] = this.items[best];
        this.items[best] = tmp;
        i = best;
      }
    }
    return top;
  }
}

export function shortestVaultEscape(spec) {
  if (!spec || !Number.isInteger(spec.rooms) || spec.rooms < 2) {
    throw new RangeError("spec.rooms must be an integer >= 2");
  }
  if (!Number.isInteger(spec.goal) || spec.goal < 0 || spec.goal >= spec.rooms) {
    throw new RangeError("spec.goal out of bounds");
  }
  if (!Array.isArray(spec.roomKeys) || spec.roomKeys.length !== spec.rooms) {
    throw new RangeError("spec.roomKeys length must match rooms");
  }

  const adj = Array.from({ length: spec.rooms }, () => []);
  for (const [u, v, req] of spec.edges || []) {
    if (u < 0 || u >= spec.rooms || v < 0 || v >= spec.rooms || !Number.isInteger(req) || req < 0) {
      throw new RangeError("invalid vault edge");
    }
    adj[u].push([v, req]);
  }

  const startMask = spec.roomKeys[0];
  const startKey = `0:${startMask}`;
  const seenState = new Set([startKey]);
  const queue = [{ room: 0, mask: startMask, steps: 0, statePath: [startKey] }];

  for (let head = 0; head < queue.length; head++) {
    const cur = queue[head];
    if (cur.room === spec.goal) {
      return { minSteps: cur.steps, statePath: cur.statePath };
    }
    for (const [nextRoom, reqMask] of adj[cur.room]) {
      if ((cur.mask & reqMask) === reqMask) {
        const nextMask = cur.mask | spec.roomKeys[nextRoom];
        const stateKey = `${nextRoom}:${nextMask}`;
        if (!seenState.has(stateKey)) {
          seenState.add(stateKey);
          queue.push({
            room: nextRoom,
            mask: nextMask,
            steps: cur.steps + 1,
            statePath: [...cur.statePath, stateKey],
          });
        }
      }
    }
  }

  return { minSteps: null, statePath: null };
}

export function cheapestFiberRoute(spec) {
  if (!spec || !Number.isInteger(spec.nodes) || spec.nodes < 2) {
    throw new RangeError("spec.nodes must be an integer >= 2");
  }
  if (!Number.isInteger(spec.goal) || spec.goal < 0 || spec.goal >= spec.nodes) {
    throw new RangeError("spec.goal out of bounds");
  }

  const adj = Array.from({ length: spec.nodes }, () => []);
  for (const [u, v, w] of spec.edges || []) {
    if (u < 0 || u >= spec.nodes || v < 0 || v >= spec.nodes || !Number.isFinite(w) || w < 0) {
      throw new RangeError("edges must stay in bounds and carry non-negative weights (w >= 0)");
    }
    adj[u].push([v, w]);
  }
  for (const list of adj) list.sort((a, b) => a[0] - b[0] || a[1] - b[1]);

  const bestCost = Array(spec.nodes).fill(Infinity);
  const bestPath = Array(spec.nodes).fill(null);
  bestCost[0] = 0;
  bestPath[0] = [0];
  let staleSkips = 0;

  const heap = new RouteMinHeap();
  heap.push({ u: 0, cost: 0, path: [0] });

  while (heap.size > 0) {
    const cur = heap.pop();
    if (
      cur.cost > bestCost[cur.u] ||
      (cur.cost === bestCost[cur.u] && bestPath[cur.u] && compareNodePaths(cur.path, bestPath[cur.u]) > 0)
    ) {
      staleSkips++;
      continue;
    }

    for (const [v, w] of adj[cur.u]) {
      const candCost = cur.cost + w;
      const candPath = [...cur.path, v];
      if (
        candCost < bestCost[v] ||
        (candCost === bestCost[v] && bestPath[v] && compareNodePaths(candPath, bestPath[v]) < 0)
      ) {
        bestCost[v] = candCost;
        bestPath[v] = candPath;
        heap.push({ u: v, cost: candCost, path: candPath });
      }
    }
  }

  if (bestCost[spec.goal] === Infinity) {
    return { minCost: null, path: null, staleSkips };
  }
  return {
    minCost: bestCost[spec.goal],
    path: bestPath[spec.goal],
    staleSkips,
  };
}
