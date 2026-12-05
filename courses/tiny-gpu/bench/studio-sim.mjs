// The five Watch & Poke rungs as plain functions, so Node can check the numbers the page shows.
export const LANES = 32;
export const lanes = Array.from({ length: LANES }, (_, i) => i);

// Rung 1: one conductor, one program, every lane on the same line.
export const PROGRAM = ['read x', 'x = x * 2', 'x = x + 1', 'write x'];
export function lockstep(step) {
  const line = Math.max(0, Math.min(PROGRAM.length - 1, step));
  const values = lanes.map(lane => {
    const loaded = lane + 1;
    if (line === 0) return loaded;
    if (line === 1) return loaded * 2;
    return loaded * 2 + 1;
  });
  return { line, perLane: lanes.map(() => line), distinct: 1, values };
}

// Rung 2: which lanes take detour A. The others take detour B.
export const DETOUR = 4; // steps in each detour
export function takes(rule, n) {
  if (rule === 'below') return lanes.filter(x => x < n);
  if (rule === 'even') return lanes.filter(x => x % 2 === 0);
  if (rule === 'all') return lanes.slice();
  return [];
}
export function detours(taken) {
  const a = taken.length, b = LANES - a;
  const passes = [a > 0 && { name: 'A', run: taken }, b > 0 && { name: 'B', run: lanes.filter(x => !taken.includes(x)) }].filter(Boolean);
  const steps = passes.length * DETOUR;
  const idle = passes.reduce((sum, p) => sum + (LANES - p.run.length) * DETOUR, 0);
  return { passes, steps, idle, busy: LANES * DETOUR };
}

// Rung 3: lane x reads word x * stride (stride 0: every lane reads word 0). 32 banks, word w in bank w % 32.
// A bank sends one word per trip, to every lane that asked for it, so the warp needs as many trips as the
// busiest bank has distinct words.
export function doors(stride, active = lanes) {
  const queues = Array.from({ length: LANES }, () => new Set());
  for (const x of active) {
    const word = x * stride;
    queues[word % LANES].add(word);
  }
  const sizes = queues.map(q => q.size);
  return { sizes, trips: Math.max(0, ...sizes), words: queues.map(q => [...q]) };
}

// Rung 4: an 8 by 8 square, y down, cut along the diagonal from (0, 0) to (8, 8). The diagonal passes
// through 8 pixel centres. Rules for a centre exactly on an edge: 'both' (w >= 0), 'neither' (w > 0),
// 'topleft' (keep it only on a top edge or a left edge).
export const SEAM = 8;
export const TRIANGLES = { blue: [[0, 0], [0, 8], [8, 8]], orange: [[0, 0], [8, 0], [8, 8]] };

function inwardEdges(tri) {
  return tri.map((a, i) => {
    const b = tri[(i + 1) % 3], c = tri[(i + 2) % 3];
    let nx = -(b[1] - a[1]), ny = b[0] - a[0];
    if (nx * (c[0] - a[0]) + ny * (c[1] - a[1]) < 0) { nx = -nx; ny = -ny; }
    // y down: a top edge is flat with the inside below it; a left edge has the inside to its right.
    return { a, nx, ny, topLeft: nx > 0 || (nx === 0 && ny > 0) };
  });
}
export function covers(tri, rule, px, py) {
  return inwardEdges(tri).every(({ a, nx, ny, topLeft }) => {
    const w = nx * (px - a[0]) + ny * (py - a[1]);
    if (w !== 0) return w > 0;
    return rule === 'both' || (rule === 'topleft' && topLeft);
  });
}
export function seam(rule) {
  const cells = [];
  let drawn = 0, twice = 0, missed = 0;
  for (let y = 0; y < SEAM; y++) {
    for (let x = 0; x < SEAM; x++) {
      const blue = covers(TRIANGLES.blue, rule, x + 0.5, y + 0.5);
      const orange = covers(TRIANGLES.orange, rule, x + 0.5, y + 0.5);
      const n = blue + orange;
      drawn += n;
      if (n === 2) twice++;
      if (n === 0) missed++;
      cells.push({ x, y, blue, orange, onSeam: x === y });
    }
  }
  return { cells, drawn, twice, missed };
}

// Rung 5: rows (warps) take turns on one core. Each row runs PROGRAM5; a 'load' parks the row for LATENCY
// cycles before its next step. Each cycle the scheduler issues one step from the next ready row after the
// last one it chose, taking turns round the rows.
export const PROGRAM5 = ['add', 'add', 'load', 'add', 'add'];
export const LATENCY = 10;
export function schedule(rows) {
  const at = Array(rows).fill(0), next = Array(rows).fill(0), grid = Array.from({ length: rows }, () => []);
  const core = [];
  let last = rows - 1;
  for (let t = 0; next.some(i => i < PROGRAM5.length); t++) {
    const order = Array.from({ length: rows }, (_, k) => (last + 1 + k) % rows);
    const pick = order.find(r => next[r] < PROGRAM5.length && at[r] <= t) ?? -1;
    for (let r = 0; r < rows; r++) {
      if (next[r] >= PROGRAM5.length) grid[r].push('done');
      else if (r === pick) grid[r].push(PROGRAM5[next[r]] === 'load' ? 'load' : 'run');
      else grid[r].push(at[r] > t ? 'parked' : 'ready');
    }
    core.push(pick >= 0);
    if (pick < 0) continue;
    last = pick;
    at[pick] = t + (PROGRAM5[next[pick]] === 'load' ? LATENCY : 1);
    next[pick]++;
  }
  const busy = core.filter(Boolean).length;
  return { grid, core, cycles: core.length, busy, idle: core.length - busy };
}
