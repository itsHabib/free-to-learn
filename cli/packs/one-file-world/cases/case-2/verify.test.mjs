import test from "node:test";
import assert from "node:assert/strict";
import { buildPeriodicWaveSlopes, depositOrCutCell } from "./solution.mjs";

function near(got, want, label, tolerance = 1e-9) {
  assert.ok(Math.abs(got - want) <= tolerance, label + ': got ' + got + ', wanted ' + want);
}

const params = { CARRY: 2.6, CUT: 0.3, SETTLE: 0.25 };
const total = values => values.reduce((acc, x) => acc + x, 0);

test("[INV-1] Replaying a seed reproduces the interior wave heights of the harbour tile", () => {
  // Single-precision height samples from the harbour scene before the incident.
  for (const [n, seed, x, y, h] of [
    [23, 17, 5, 12, 0.9135392308235168], [23, 18, 5, 12, 0.8468500375747681],
    [31, 1920, 12, 4, 0.9583415389060974],
  ]) {
    const texels = buildPeriodicWaveSlopes(n, seed);
    assert.ok(texels instanceof Float32Array);
    assert.equal(texels.length, n * n * 4);
    near(texels[4 * (y * n + x) + 2], h, 'interior height', 1e-6);
    assert.deepEqual(texels, buildPeriodicWaveSlopes(n, seed));
  }
});

test("[INV-2] Slope on either side of a join uses the two adjacent heights in the tiled sea", () => {
  for (const n of [13, 32, 2, 1]) {
    const tile = buildPeriodicWaveSlopes(n, 97);
    // Lay the height channel into nine adjacent tiles. The middle copy has real
    // neighbours on every side, even for its four corner texels.
    const width = 3 * n;
    const repeat = Float32Array.from({ length: width * width }, (_, i) => {
      const x = (i % width) % n;
      const y = Math.floor(i / width) % n;
      return tile[4 * (y * n + x) + 2];
    });
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const p = (y + n) * width + x + n;
        const i = 4 * (y * n + x);
        near(tile[i], 4 * (repeat[p + 1] - repeat[p - 1]), 'x slope at ' + [x, y], 1e-6);
        near(tile[i + 1], 4 * (repeat[p + width] - repeat[p - width]), 'y slope at ' + [x, y], 1e-6);
      }
    }
  }
});

test("[INV-3] The last wave cells return to the seeded lattice at full slope precision", () => {
  for (const [n, seed, x, y, height, foam] of [
    [23, 17, 22, 21, 0.9118455648422241, 0.36106330156326294],
    [31, 1920, 30, 30, 0.6202452182769775, 0.39473897218704224],
  ]) {
    const tile = buildPeriodicWaveSlopes(n, seed);
    const i = (y * n + x) * 4;
    near(tile[i + 2], height, 'height at last lattice cell', 1e-6);
    near(tile[i + 3], foam, 'foam at last lattice cell', 1e-6);
    const slopes = new Set();
    for (let j = 0; j < tile.length; j += 4) slopes.add(tile[j]);
    assert.ok(slopes.size > 256, 'fixture resolves more than 256 distinct x slopes');
  }
});

test("[INV-4] A climbing or overloaded drop deposits its available share among four corners", () => {
  // At u=1/4 and v=3/4 the corner shares are 3/16, 1/16, 9/16, 3/16.
  for (const [fall, soil, lay, settings = params] of [[-0.6, 0.2, 0.2], [-0.1, 0.4, 0.1],
    [-0.5, 0, 0], [0.1, 0.66, 0.1], [0.01, 0.452, 0.1],
    [0.2, 1.2, 0.3, { CARRY: 3, CUT: 0.3, SETTLE: 0.5 }]]) {
    const H = new Float64Array(49).fill(2);
    const after = depositOrCutCell(H, 7, 0.25, 0.75, 3, 2, fall, 1, 1, soil, settings);
    near(after, soil - lay, 'remaining soil');
    const shares = new Map([[17, 3/16], [18, 1/16], [24, 9/16], [25, 3/16]]);
    for (let i = 0; i < H.length; i++) near(H[i], 2 + (shares.get(i) || 0) * lay, 'height ' + i);
  }
});

test("[INV-5] A cut respects the available fall and draws from the weighted 2.4-cell brush", () => {
  for (const [fall, speed, water, soil, take, settings = params] of [
    [0.125, 10, 1, 0, 0.125], [0.5, 2, 0.5, 0.3, 0.3], [0, 6, 1, 0, 0], [0.01, 1, 1, 0.04, 0.0036],
    [1, 2, 0.5, 0.5, 0.45, { CARRY: 2, CUT: 0.3, SETTLE: 0.1 }],
    [1, 2, 0.5, 0.5, 0.15, { CARRY: 2, CUT: 0.1, SETTLE: 0.1 }],
  ]) {
    const H = new Float64Array(81).fill(3);
    const after = depositOrCutCell(H, 9, 0.1, 0.8, 3, 5, fall, speed, water, soil, settings);
    near(after, soil + take, 'soil after descent');
    const weights = H.map((_, i) => Math.max(0, 2.4 - Math.hypot(i % 9 - 3, Math.floor(i / 9) - 5)));
    const sum = total(weights);
    for (let i = 0; i < H.length; i++) near(H[i], 3 - take * weights[i] / sum, 'brush height ' + i);
  }
});

test("[INV-6] Ground and carried soil balance after every step of a wet and drying track", () => {
  const H = Float64Array.from({ length: 100 }, (_, i) => 1 + i / 100);
  let soil = 0.04;
  const initialMass = total(H) + soil;
  for (let step = 0; step < 48; step++) {
    const fall = [-0.4, 0.1, 0.45, 0.02, -0.12, 0][step % 6];
    const oldGround = total(H);
    const next = depositOrCutCell(H, 10, (step % 5) / 4, (step % 7) / 6,
      2 + (step % 6), 2 + (step % 5), fall, 3, 1 - step / 50, soil, params);
    assert.ok(next >= 0 && Number.isFinite(next), 'carried soil at step ' + step);
    near(total(H) - oldGround, soil - next, 'ground exchange at step ' + step);
    near(total(H) + next, initialMass, 'mass of whole scene');
    soil = next;
  }
});
