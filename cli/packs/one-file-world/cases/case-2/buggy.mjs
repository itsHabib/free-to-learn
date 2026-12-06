// waveTile from the harbour renderer. The lattice value depends on its two
// integer coordinates and the seed, so generating another tile never changes it.
function lattice(x, y, seed) {
  let h = Math.imul(x, 0x27d4eb2d) ^ Math.imul(y, 0x165667b1) ^ Math.imul(seed, 0x9e3779b1);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function waveLayer(x, y, n, cells, seed) {
  const gx = x * cells / n;
  const gy = y * cells / n;
  const ix = Math.floor(gx);
  const iy = Math.floor(gy);
  const fx = gx - ix;
  const fy = gy - iy;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const sample = (dx, dy) => lattice((ix + dx) % cells, (iy + dy) % cells, seed);
  const mix = (a, b, t) => a + (b - a) * t;
  return mix(mix(sample(0, 0), sample(1, 0), u), mix(sample(0, 1), sample(1, 1), u), v);
}

// Return a row-major Float32Array with four channels for each of n*n texels:
// x slope, y slope, height, foam. The renderer uses a gain of 4 on each
// opposite-neighbour height difference. n is a positive integer.
export function buildPeriodicWaveSlopes(n, seed) {
  const height = new Float32Array(n * n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      let sum = 0;
      let amplitude = 0.5;
      let cells = 5;
      for (let octave = 0; octave < 4; octave++) {
        const d = 2 * waveLayer(x, y, n, cells, seed + octave) - 1;
        sum += amplitude * (1 - d * d);
        amplitude *= 0.55;
        cells *= 2;
      }
      height[y * n + x] = sum;
    }
  }

  const edge = coordinate => Math.min(n - 1, Math.max(0, coordinate));
  const at = (x, y) => height[edge(y) * n + edge(x)];
  const texels = new Float32Array(n * n * 4);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const i = (y * n + x) * 4;
      texels[i] = (at(x + 1, y) - at(x - 1, y)) * 4;
      texels[i + 1] = (at(x, y + 1) - at(x, y - 1)) * 4;
      texels[i + 2] = at(x, y);
      texels[i + 3] = waveLayer(x, y, n, 24, seed + 9) * 0.6
        + waveLayer(x, y, n, 64, seed + 10) * 0.4;
    }
  }
  return texels;
}

// A cut reaches grid points within 2.4 cells of the drop's current cell.
// Keep the distances independent of grid width. Normalise once for all drops.
const brush = [];
let brushWeight = 0;
for (let dy = -2; dy <= 2; dy++) {
  for (let dx = -2; dx <= 2; dx++) {
    const weight = 2.4 - Math.hypot(dx, dy);
    if (weight > 0) {
      brush.push([dx, dy, weight]);
      brushWeight += weight;
    }
  }
}

// Update the N by N row-major height field H in place and return carried soil.
// ix and iy leave two points of margin. u and v locate the drop in [0,1]
// across and down that cell. fall is old elevation minus next elevation.
// params supplies CARRY (capacity multiplier), CUT and SETTLE (fractions).
export function depositOrCutCell(H, N, u, v, ix, iy, fall, speed, water, soil, params) {
  const room = Math.max(fall, 0.02) * speed * water * params.CARRY;
  const i = iy * N + ix;
  if (fall < 0 || soil > room) {
    const lay = fall < 0 ? -fall : (soil - room) * params.SETTLE;
    H[i] += lay * (1 - u) * (1 - v);
    H[i + 1] += lay * u * (1 - v);
    H[i + N] += lay * (1 - u) * v;
    H[i + N + 1] += lay * u * v;
    return Math.max(0, soil - lay);
  }

  const take = (room - soil) * params.CUT;
  for (const [dx, dy, weight] of brush) {
    H[i + dy * N + dx] -= take * weight / brushWeight;
  }
  return soil + take;
}
