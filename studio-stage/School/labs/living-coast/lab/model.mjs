// The school is a plane of 960 × 540 units. IDs are one-based.
// Positions and velocities are multiples of 1/64. Exact integer sums at this
// scale keep a different order of visiting the same neighbours harmless.
export const W = 960,
  H = 540,
  HZ = 30;
export const defaults = Object.freeze({
  count: 168,
  seed: 823,
  radius: 48,
  cell: 48,
  push: 1,
  layout: 'lagoon',
});
export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const snap = (v) => Math.round(v * 64) / 64 || 0;
export const round = (v) => Math.round(v * 1000) / 1000 || 0;

export function randomFrom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function empty(n, step) {
  return {
    step,
    count: n,
    x: new Float64Array(n),
    y: new Float64Array(n),
    vx: new Float64Array(n),
    vy: new Float64Array(n),
  };
}

function spaceAvailable(s, i, x, y) {
  if (Math.hypot(x - 480, y - 262) < 69) return false;
  for (let j = 0; j < i; j++) {
    if ((x - s.x[j]) ** 2 + (y - s.y[j]) ** 2 < 21 ** 2) return false;
  }
  return true;
}

export function makeSchool({ count, seed, layout } = defaults) {
  const school = empty(count, 0);
  const rnd = randomFrom(seed);
  // Three schools follow different arcs. Reserve space around the opening
  // fish so its neighbours are countable without changing the search rule.
  const arc = (i) => {
    const t = rnd();
    const width = rnd() + rnd() + rnd() - 1.5;
    if (layout === 'channel') return [305 + 350 * t, 267 + width * 48, i % 2 ? 1 : -1, 0.2 * width];
    if (i % 5 < 3)
      return [
        155 + 635 * t + width * 47,
        120 + 295 * t + width * 75 + 51 * Math.sin(t * 6.1),
        1.6,
        0.5 + 0.76 * Math.cos(t * 6.1),
      ];
    if (i % 5 === 3) return [365 + t * 462, 52 + 162 * t + width * 44, -1.8, -0.7];
    return [92 + t * 445, 351 + 91 * t + width * 55, 1.64, 0.5 - 0.68 * t];
  };
  for (let i = 0; i < count; i++) {
    let [x, y, vx, vy] = arc(i);
    if (layout === 'lagoon' && count <= 256) {
      for (let attempt = 0; attempt < 9; attempt++) {
        if (spaceAvailable(school, i, x, y)) break;
        [x, y, vx, vy] = arc(i);
      }
    }
    if (layout === 'lagoon' && count <= 256) {
      const d = Math.hypot(x - 480, y - 262);
      if (d < 64) {
        const a = rnd() * Math.PI * 2,
          r = 64 + rnd() * 40;
        x = 480 + r * Math.cos(a);
        y = 262 + r * Math.sin(a);
      }
    }
    school.x[i] = snap(clamp(x, 5, W - 5));
    school.y[i] = snap(clamp(y, 5, H - 5));
    school.vx[i] = snap(vx * (0.75 + rnd() * 0.5));
    school.vy[i] = snap(vy + (rnd() - 0.5) * 0.56);
  }
  if (layout === 'lagoon' && count >= 24 && count <= 256) {
    const positions = [
      [17, 480, 262],
      [6, 528, 262],
      [9, 472, 276],
      [20, 451, 277],
      [14, 498, 229],
      [23, 520, 302],
    ];
    for (const [id, x, y] of positions) {
      school.x[id - 1] = x;
      school.y[id - 1] = y;
      school.vx[id - 1] = 1.5;
      school.vy[id - 1] = -0.25;
    }
    school.vy[16] = 0.3125;
  }
  return school;
}

export function inRange(dx, dy, radius) {
  return dx * dx + dy * dy <= radius * radius;
}

export function reach(radius, cell) {
  return Math.ceil(radius / cell);
}

// Each bin stores the head of a linked list. A single bin makes the
// exhaustive baseline visit every other ID, using the same distance test.
function bins(state, config, method) {
  const side = method === 'all' ? W + 1 : config.cell;
  const k = method === 'all' ? 0 : reach(config.radius, side);
  const cols = Math.floor(W / side) + 1;
  const rows = Math.floor(H / side) + 1;
  const head = new Int32Array(cols * rows).fill(-1);
  const link = new Int32Array(state.count);
  for (let i = state.count - 1; i >= 0; i--) {
    const x = Math.floor(state.x[i] / side),
      y = Math.floor(state.y[i] / side);
    const b = y * cols + x;
    link[i] = head[b];
    head[b] = i;
  }
  return { side, k, cols, rows, head, link };
}

function gather(state, grid, i, radius, watch, ignore = -1) {
  const { x, y, vx, vy } = state;
  const { side, k, cols, rows, head, link } = grid;
  const cx = Math.floor(x[i] / side),
    cy = Math.floor(y[i] / side);
  const left = Math.max(cx - k, 0),
    right = Math.min(cx + k, cols - 1);
  const top = Math.max(cy - k, 0),
    bottom = Math.min(cy + k, rows - 1);
  let dx = 0,
    dy = 0,
    dvx = 0,
    dvy = 0,
    nearX = 0,
    nearY = 0,
    close = 0,
    n = 0,
    checks = 0;
  const neighbours = watch ? [] : null;
  for (let row = top; row <= bottom; row++) {
    for (let col = left; col <= right; col++) {
      for (let j = head[row * cols + col]; j !== -1; j = link[j]) {
        if (i === j || j === ignore) continue;
        checks++;
        const a = x[j] - x[i],
          b = y[j] - y[i];
        if (!inRange(a, b, radius)) continue;
        n++;
        dx += a;
        dy += b;
        dvx += vx[j] - vx[i];
        dvy += vy[j] - vy[i];
        const crowded = a * a + b * b < 18 * 18;
        if (crowded) {
          nearX += a;
          nearY += b;
          close++;
        }
        if (watch) neighbours.push({ id: j + 1, dx: a, dy: b, crowded });
      }
    }
  }
  if (watch) neighbours.sort((a, b) => a.id - b.id);
  return { dx, dy, dvx, dvy, nearX, nearY, close, n, checks, neighbours };
}

export function riderPush(x, y, rx, ry, power) {
  const dx = x - rx,
    dy = y - ry;
  const d2 = dx * dx + dy * dy;
  if (d2 >= 112 * 112) return [0, 0];
  const gain = 0.011 * power * (1 - d2 / (112 * 112));
  return [snap(dx * gain), snap(dy * gain)];
}

function steer(state, i, group, frame, power) {
  const x = state.x[i],
    y = state.y[i];
  const n = group.n || 1,
    c = group.close || 1;
  const match = [snap((0.09 * group.dvx) / n), snap((0.09 * group.dvy) / n)];
  const gather = [snap((0.003 * group.dx) / n), snap((0.003 * group.dy) / n)];
  const space = [snap((-0.015 * group.nearX) / c), snap((-0.015 * group.nearY) / c)];
  const a = frame ? riderPush(x, y, frame[0] * W, frame[1] * H, power) : [0, 0];
  const b = frame ? riderPush(x, y, frame[2] * W, frame[3] * H, power) : [0, 0];
  // A slow circulating current and a soft return from the four shores.
  const current = [
    snap((y - H / 2) * 0.00013 + 0.005 * (Math.max(48 - x, 0) - Math.max(48 + x - W, 0))),
    snap((W / 2 - x) * 0.00009 + 0.005 * (Math.max(48 - y, 0) - Math.max(48 + y - H, 0))),
  ];
  return { match, gather, space, a, b, current };
}

function nextAxis(pos, v, push, limit) {
  const speed = clamp(v + push, -3, 3);
  const end = pos + speed;
  if (end < 0 || end > limit) return [clamp(end, 0, limit), -speed];
  return [end, speed];
}

function motion(state, i, group, frame, power) {
  const force = steer(state, i, group, frame, power);
  const { match, gather: pull, space, a, b, current } = force;
  const dx = match[0] + pull[0] + space[0] + a[0] + b[0] + current[0];
  const dy = match[1] + pull[1] + space[1] + a[1] + b[1] + current[1];
  const [x, vx] = nextAxis(state.x[i], state.vx[i], dx, W);
  const [y, vy] = nextAxis(state.y[i], state.vy[i], dy, H);
  return { x, y, vx, vy, dx, dy, force };
}

// Repeat just one observer's calculation from the same state. Omitting
// a neighbour changes the group averages as well as the pressure to move.
export function omitNeighbour(state, frame, config, fish, id) {
  const group = gather(state, bins(state, config, 'grid'), fish - 1, config.radius, false, id - 1);
  return { id, ...motion(state, fish - 1, group, frame, config.push) };
}

// Read all neighbours from one state and write every result to another.
// The optional watch object traces precisely one calculation, never a second model.
export function advance(state, frame, config = defaults, method = 'grid', watched = 0) {
  const next = empty(state.count, state.step + 1);
  const grid = bins(state, config, method);
  let checks = 0,
    pairs = 0,
    watch = null;
  for (let i = 0; i < state.count; i++) {
    const aim = watched === i + 1;
    const group = gather(state, grid, i, config.radius, aim);
    const { x, y, vx, vy, dx, dy, force } = motion(state, i, group, frame, config.push);
    next.x[i] = x;
    next.y[i] = y;
    next.vx[i] = vx;
    next.vy[i] = vy;
    checks += group.checks;
    pairs += group.n;
    if (aim)
      watch = {
        id: watched,
        neighbours: group.neighbours,
        checks: group.checks,
        force,
        old: [state.vx[i], state.vy[i]],
        delta: [dx, dy],
        now: [next.vx[i], next.vy[i]],
      };
  }
  return { next, checks, pairs, watch };
}

export const fields = ['x', 'y', 'vx', 'vy'];
export function difference(a, b) {
  if (a.step !== b.step || a.count !== b.count)
    throw new RangeError('Compare the same state number and school size.');
  for (let i = 0; i < a.count; i++) {
    for (const key of fields) {
      if (a[key][i] !== b[key][i])
        return { step: a.step, id: i + 1, key, left: a[key][i], right: b[key][i] };
    }
  }
  return null;
}
