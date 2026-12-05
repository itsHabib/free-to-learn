// Rung 4: half-space tile rasterizer with the top-left fill rule.
// Module under test: rung-04-raster.mjs.
// Exports used: rasterize(tri, { width, height, tileSize }), rasterizeBrute(tri, { width, height }).
// Vertices are integers in 1/16 pixel; pixel (px, py) has its centre at (16px + 8, 16py + 8).

import assert from 'node:assert/strict';
import { defineRungSuite, makeRng } from './helpers.mjs';

const W = 64;
const H = 64;
const C = (px) => px * 16 + 8; // pixel index to the subpixel coordinate of its centre
const P = (px, py) => ({ x: C(px), y: C(py) });
const E = (a, b, x, y) => (b.x - a.x) * (y - a.y) - (b.y - a.y) * (x - a.x);

// The test's own statement of the rule, written from the spec, not copied from the module.
function oracleCovered(tri, x, y) {
  const area = E(tri[0], tri[1], tri[2].x, tri[2].y);
  if (area === 0) return false;
  const v = area > 0 ? tri : [tri[0], tri[2], tri[1]];
  for (let i = 0; i < 3; i++) {
    const a = v[i];
    const b = v[(i + 1) % 3];
    const e = E(a, b, x, y);
    const topLeft = (b.y === a.y && b.x > a.x) || b.y < a.y;
    if (e < 0 || (e === 0 && !topLeft)) return false;
  }
  return true;
}

function coverage(impl, tris, opts = {}) {
  const counts = new Uint8Array(W * H);
  for (const tri of tris) {
    for (const f of impl.rasterize(tri, { width: W, height: H, ...opts }).fragments) counts[f.y * W + f.x] += 1;
  }
  return counts;
}

const keyed = (fragments) => new Set(fragments.map((f) => f.y * W + f.x));
const maybeFlip = (rng, tri) => (rng.bool() ? tri : [tri[0], tri[2], tri[1]]);

function assertExactlyOnce(counts, inside, label) {
  for (let py = 0; py < H; py++) {
    for (let px = 0; px < W; px++) {
      const want = inside(C(px), C(py));
      const got = counts[py * W + px];
      if (want === null) {
        if (got > 1) assert.fail(`${label}: pixel (${px},${py}) covered ${got} times`);
        continue;
      }
      if (got !== (want ? 1 : 0)) assert.fail(`${label}: pixel (${px},${py}) covered ${got} times, expected ${want ? 1 : 0}`);
    }
  }
}

function quadGrid(rng, jitter) {
  const n = rng.int(2, 6);
  const cell = rng.int(3, Math.floor(56 / n));
  const ox = rng.int(0, 3);
  const oy = rng.int(0, 3);
  const grid = [];
  for (let i = 0; i <= n; i++) {
    grid.push([]);
    for (let j = 0; j <= n; j++) {
      const interior = i > 0 && j > 0 && i < n && j < n;
      const d = () => (jitter && interior ? rng.int(-6, 6) : 0);
      grid[i].push({ x: C(ox + j * cell) + d(), y: C(oy + i * cell) + d() });
    }
  }
  const tris = [];
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const [a, b, c, d] = [grid[i][j], grid[i][j + 1], grid[i + 1][j + 1], grid[i + 1][j]];
      const pair = rng.bool() ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]];
      for (const tri of pair) tris.push(maybeFlip(rng, tri));
    }
  }
  const box = { x0: C(ox), y0: C(oy), x1: C(ox + n * cell), y1: C(oy + n * cell) };
  return { tris, inside: (x, y) => x >= box.x0 && x < box.x1 && y >= box.y0 && y < box.y1 };
}

function fan(rng) {
  const centre = P(32, 32);
  const radius = rng.int(10, 28) * 16;
  const angles = [0, 90, 180, 270];
  for (let k = rng.int(0, 8); k > 0; k--) angles.push(rng.int(1, 359));
  const rim = [...new Set(angles)].sort((a, b) => a - b).map((deg) => ({
    x: centre.x + Math.round(radius * Math.cos((deg * Math.PI) / 180)),
    y: centre.y + Math.round(radius * Math.sin((deg * Math.PI) / 180)),
  }));
  const tris = rim.map((p, k) => maybeFlip(rng, [centre, p, rim[(k + 1) % rim.length]]));
  // Strictly inside every rim edge: exactly once. On or outside the rim: at most once.
  const inside = (x, y) => (rim.every((p, k) => E(p, rim[(k + 1) % rim.length], x, y) > 0) ? true : null);
  return { tris, inside };
}

function randomTriangle(rng) {
  const span = rng.pick([4, 20, 70, 300]);
  const at = () => rng.bool(0.3) ? C(rng.int(-4, 68)) : rng.int(-span * 16, (W + span) * 16) % (90 * 16);
  const tri = [{ x: at(), y: at() }, { x: at(), y: at() }, { x: at(), y: at() }];
  if (rng.bool(0.3)) tri[1].y = tri[0].y; // force a horizontal edge
  if (rng.bool(0.2)) tri[2].x = tri[0].x; // force a vertical edge
  return tri;
}

const sharedEdge = (a, b, c, d) => [[a, b, c], [b, a, d]];

const checks = {
  'top-left-convention'(impl) {
    const cov = (tri, px, py) => keyed(impl.rasterize(tri, { width: W, height: H }).fragments).has(py * W + px);
    const right = [P(4, 4), P(12, 4), P(4, 12)];
    assert.ok(cov(right, 4, 4), 'corner on top and left edges is covered');
    assert.ok(cov(right, 8, 4), 'top edge is covered');
    assert.ok(cov(right, 4, 8), 'left edge is covered');
    assert.ok(!cov(right, 8, 8), 'right (diagonal) edge is not covered');
    const flatBottom = [P(8, 4), P(12, 12), P(4, 12)];
    assert.ok(!cov(flatBottom, 8, 12), 'bottom edge is not covered');
    assert.ok(cov(flatBottom, 8, 11), 'row above the bottom edge is covered');
  },
  'shared-horizontal-edge-exactly-once'(impl) {
    const rng = makeRng(4);
    for (let i = 0; i < 40; i++) {
      const y = rng.int(10, 50);
      const [x0, x1] = [rng.int(2, 25), rng.int(35, 60)];
      const tris = sharedEdge(P(x0, y), P(x1, y), P(rng.int(0, 63), rng.int(0, y - 3)), P(rng.int(0, 63), rng.int(y + 3, 63)));
      const counts = coverage(impl, tris.map((t) => maybeFlip(rng, t)));
      for (let px = x0 + 1; px < x1; px++) assert.equal(counts[y * W + px], 1, `case ${i} pixel (${px},${y}) on the shared edge`);
      assert.ok(counts.every((c) => c <= 1), `case ${i}: a pixel was covered twice`);
    }
  },
  'shared-vertical-and-diagonal-edges-exactly-once'(impl) {
    const rng = makeRng(5);
    for (let i = 0; i < 40; i++) {
      const vertical = i % 2 === 0;
      const a = P(rng.int(20, 44), rng.int(2, 20));
      const b = vertical ? P(a.x / 16 | 0, rng.int(40, 60)) : P(rng.int(20, 44), rng.int(40, 60));
      const tris = sharedEdge(a, b, P(rng.int(0, 10), rng.int(0, 63)), P(rng.int(54, 63), rng.int(0, 63)));
      const counts = coverage(impl, tris.map((t) => maybeFlip(rng, t)));
      assert.ok(counts.every((c) => c <= 1), `case ${i}: a pixel was covered twice`);
    }
  },
  'quad-grid-covers-every-pixel-once'(impl) {
    for (let seed = 1; seed <= 30; seed++) {
      const rng = makeRng(400 + seed);
      const { tris, inside } = quadGrid(rng, seed % 2 === 0);
      assertExactlyOnce(coverage(impl, tris, { tileSize: rng.pick([4, 8, 16]) }), inside, `grid seed ${seed}`);
    }
  },
  'triangle-fan-covers-every-pixel-once'(impl) {
    for (let seed = 1; seed <= 30; seed++) {
      const rng = makeRng(500 + seed);
      const { tris, inside } = fan(rng);
      assertExactlyOnce(coverage(impl, tris), inside, `fan seed ${seed}`);
    }
  },
  'barycentrics-reconstruct-pixel-centre'(impl) {
    const rng = makeRng(6);
    for (let i = 0; i < 60; i++) {
      const tri = randomTriangle(rng);
      for (const f of impl.rasterize(tri, { width: W, height: H }).fragments) {
        const ws = [f.w0, f.w1, f.w2];
        assert.ok(Math.abs(ws[0] + ws[1] + ws[2] - 1) < 1e-9, 'weights sum to 1');
        assert.ok(ws.every((w) => w >= -1e-12 && w <= 1 + 1e-12), 'weights inside [0, 1]');
        const x = ws.reduce((s, w, k) => s + w * tri[k].x, 0);
        const y = ws.reduce((s, w, k) => s + w * tri[k].y, 0);
        assert.ok(Math.abs(x - C(f.x)) < 1e-6 && Math.abs(y - C(f.y)) < 1e-6, `weights rebuild pixel (${f.x},${f.y})`);
      }
    }
  },
  'winding-does-not-change-coverage'(impl) {
    const rng = makeRng(8);
    for (let i = 0; i < 60; i++) {
      const tri = randomTriangle(rng);
      const a = impl.rasterize(tri, { width: W, height: H }).fragments;
      const b = impl.rasterize([tri[0], tri[2], tri[1]], { width: W, height: H }).fragments;
      assert.deepEqual([...keyed(b)].sort(), [...keyed(a)].sort(), `case ${i}`);
    }
  },
  'tile-walk-matches-brute-force'(impl) {
    const rng = makeRng(9);
    for (let i = 0; i < 120; i++) {
      const tri = randomTriangle(rng);
      const tiled = keyed(impl.rasterize(tri, { width: W, height: H, tileSize: rng.pick([1, 4, 8, 16, 64]) }).fragments);
      const brute = keyed(impl.rasterizeBrute(tri, { width: W, height: H }).fragments);
      const want = new Set();
      for (let k = 0; k < W * H; k++) if (oracleCovered(tri, C(k % W), C((k / W) | 0))) want.add(k);
      assert.deepEqual([...tiled].sort(), [...want].sort(), `case ${i}: tiled walk vs spec`);
      assert.deepEqual([...brute].sort(), [...want].sort(), `case ${i}: brute force vs spec`);
    }
  },
  'tile-stats-account-for-every-tile'(impl) {
    const { stats } = impl.rasterize([P(0, 0), P(63, 0), P(0, 63)], { width: W, height: H, tileSize: 8 });
    assert.equal(stats.tilesVisited, stats.tilesRejected + stats.tilesAccepted + stats.tilesPartial);
    assert.ok(stats.tilesAccepted > 0 && stats.tilesRejected > 0 && stats.tilesPartial > 0, JSON.stringify(stats));
  },
  'degenerate-triangle-draws-nothing'(impl) {
    assert.equal(impl.rasterize([P(1, 1), P(9, 9), P(20, 20)], { width: W, height: H }).fragments.length, 0);
    assert.equal(impl.rasterize([P(5, 5), P(5, 5), P(5, 5)], { width: W, height: H }).fragments.length, 0);
  },
  'rejects-malformed-input'(impl) {
    assert.throws(() => impl.rasterize([P(0, 0), P(1, 1)], { width: W, height: H }), 'two vertices');
    assert.throws(() => impl.rasterize([{ x: 0.5, y: 0 }, P(1, 1), P(2, 0)], { width: W, height: H }), 'fractional');
    assert.throws(() => impl.rasterize([P(0, 0), P(9, 1), P(2, 9)], { width: 0, height: H }), 'zero width');
    assert.throws(() => impl.rasterize([P(0, 0), P(9, 1), P(2, 9)], { width: W, height: H, tileSize: 0 }), 'tileSize 0');
  },
};

defineRungSuite({
  rung: '04',
  moduleFile: 'rung-04-raster.mjs',
  checks,
  trapCaughtBy: 'shared-horizontal-edge-exactly-once',
});
