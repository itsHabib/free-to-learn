// Starter: Lava-Toll Maze Solver (Unweighted BFS vs. Weighted Dijkstra).
// Grid cells are -1 (impassable wall) or 0..9 (toll paid on entering that cell).
// Start is (0, 0) with starting cost 0; goal is (R - 1, C - 1). Leave grid unchanged.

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
  const visited = Array.from({ length: rows }, () => Array(cols).fill(false));
  const costGrid = Array.from({ length: rows }, () => Array(cols).fill(Infinity));
  visited[0][0] = true;
  costGrid[0][0] = 0;

  const queue = [[0, 0]];
  for (let head = 0; head < queue.length; head += 1) {
    const [r, c] = queue[head];
    for (const [dr, dc] of DIRS) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && grid[nr][nc] >= 0 && !visited[nr][nc]) {
        visited[nr][nc] = true;
        const stepToll = grid[nr][nc] || 1;
        costGrid[nr][nc] = costGrid[r][c] + stepToll;
        queue.push([nr, nc]);
      }
    }
  }

  return {
    reachable: true,
    minSteps,
    minCost: costGrid[rows - 1][cols - 1],
  };
}
