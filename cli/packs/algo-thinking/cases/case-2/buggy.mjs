// Case 2 Starter (Buggy): Product-State (room, keysMask) BFS & Weighted Min-Heap Dijkstra.
// Pure self-contained ESM (zero external imports).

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
    if (u < 0 || u >= spec.rooms || v < 0 || v >= spec.rooms || req < 0) {
      throw new RangeError("invalid vault edge");
    }
    adj[u].push([v, req]);
  }

  const startMask = spec.roomKeys[0];
  const seenRoom = new Set([0]);
  const queue = [{ room: 0, mask: startMask, steps: 0, statePath: [`0:${startMask}`] }];

  for (let head = 0; head < queue.length; head++) {
    const cur = queue[head];
    if (cur.room === spec.goal) {
      return { minSteps: cur.steps, statePath: cur.statePath };
    }
    for (const [nextRoom, reqMask] of adj[cur.room]) {
      if ((cur.mask & reqMask) === reqMask && !seenRoom.has(nextRoom)) {
        seenRoom.add(nextRoom);
        const nextMask = cur.mask | spec.roomKeys[nextRoom];
        queue.push({
          room: nextRoom,
          mask: nextMask,
          steps: cur.steps + 1,
          statePath: [...cur.statePath, `${nextRoom}:${nextMask}`],
        });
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
    if (u < 0 || u >= spec.nodes || v < 0 || v >= spec.nodes) {
      throw new RangeError("edge endpoint out of bounds");
    }
    adj[u].push([v, w]);
  }

  const seen = Array(spec.nodes).fill(false);
  seen[0] = true;
  const q = [{ u: 0, cost: 0, path: [0] }];
  for (let h = 0; h < q.length; h++) {
    const cur = q[h];
    if (cur.u === spec.goal) {
      return { minCost: cur.cost, path: cur.path, staleSkips: 0 };
    }
    for (const [v, w] of adj[cur.u]) {
      if (!seen[v]) {
        seen[v] = true;
        q.push({ u: v, cost: cur.cost + w, path: [...cur.path, v] });
      }
    }
  }

  return { minCost: null, path: null, staleSkips: 0 };
}
