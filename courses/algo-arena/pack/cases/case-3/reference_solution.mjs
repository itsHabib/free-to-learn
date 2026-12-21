const DIRS = [
  [0, 1],
  [1, 0],
  [0, -1],
  [-1, 0],
];

export function shortestStepsBfs(grid) {
  const rows = grid.length;
  const cols = grid[0].length;
  if (grid[0][0] < 0 || grid[rows - 1][cols - 1] < 0) return null;

  const dist = Array.from({ length: rows }, () => Array(cols).fill(Infinity));
  dist[0][0] = 0;
  const queue = [[0, 0]];

  for (let head = 0; head < queue.length; head += 1) {
    const [r, c] = queue[head];
    if (r === rows - 1 && c === cols - 1) return dist[r][c];
    for (const [dr, dc] of DIRS) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] >= 0 && dist[nr][nc] === Infinity) {
        dist[nr][nc] = dist[r][c] + 1;
        queue.push([nr, nc]);
      }
    }
  }
  return null;
}

export function cheapestTollDijkstra(grid) {
  const minSteps = shortestStepsBfs(grid);
  if (minSteps === null) {
    return { reachable: false, minSteps: null, minCost: null };
  }

  const rows = grid.length;
  const cols = grid[0].length;
  const bestCost = Array.from({ length: rows }, () => Array(cols).fill(Infinity));
  const settled = Array.from({ length: rows }, () => Array(cols).fill(false));
  bestCost[0][0] = 0;

  const pq = [{ cost: 0, r: 0, c: 0 }];
  while (pq.length > 0) {
    pq.sort((a, b) => a.cost - b.cost || a.r - b.r || a.c - b.c);
    const cur = pq.shift();
    if (settled[cur.r][cur.c]) continue;
    settled[cur.r][cur.c] = true;
    if (cur.r === rows - 1 && cur.c === cols - 1) break;

    for (const [dr, dc] of DIRS) {
      const nr = cur.r + dr;
      const nc = cur.c + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] >= 0 && !settled[nr][nc]) {
        const nextCost = cur.cost + grid[nr][nc];
        if (nextCost < bestCost[nr][nc]) {
          bestCost[nr][nc] = nextCost;
          pq.push({ cost: nextCost, r: nr, c: nc });
        }
      }
    }
  }

  return {
    reachable: true,
    minSteps,
    minCost: bestCost[rows - 1][cols - 1],
  };
}
