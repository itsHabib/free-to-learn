import test from "node:test";
import assert from "node:assert/strict";
import { rasterize, SUBPIXEL, HALF_PIXEL } from "./solution.mjs";

const VIEW = { width: 32, height: 32 };
// A vertex placed exactly on the centre of pixel (px, py).
const P = (px, py) => ({ x: px * SUBPIXEL + HALF_PIXEL, y: py * SUBPIXEL + HALF_PIXEL });
const key = (f) => `${f.x},${f.y}`;
const pixelSet = (tri, options = VIEW) => new Set(rasterize(tri, options).fragments.map(key));

// Deterministic PRNG so every run draws the same triangles and meshes.
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// How many times each pixel is shaded when a list of triangles is drawn into one frame.
function overdraw(triangles, options = VIEW) {
  const counts = new Map();
  for (const tri of triangles) {
    for (const f of rasterize(tri, options).fragments) counts.set(key(f), (counts.get(key(f)) ?? 0) + 1);
  }
  return counts;
}

const cross = (a, b, x, y) => (b.x - a.x) * (y - a.y) - (b.y - a.y) * (x - a.x);

test("[INV-1] pixel centres strictly inside a triangle are always shaded, strictly outside never, for every tile size", () => {
  const rand = mulberry32(0x7117e5);
  const coord = () => Math.floor(rand() * 32 * SUBPIXEL);
  let checked = 0;
  for (let round = 0; round < 60; round++) {
    const tri = [0, 1, 2].map(() => ({ x: coord(), y: coord() }));
    const area = cross(tri[0], tri[1], tri[2].x, tri[2].y);
    if (area === 0) continue;
    const sign = Math.sign(area);
    const reference = pixelSet(tri, { ...VIEW, tileSize: 1 });
    for (const tileSize of [1, 4, 8, 16]) {
      const { fragments, stats } = rasterize(tri, { ...VIEW, tileSize });
      const seen = new Set(fragments.map(key));
      assert.equal(seen.size, fragments.length, "a single triangle never emits the same pixel twice");
      assert.deepEqual([...seen].sort(), [...reference].sort(), `tileSize ${tileSize} changes coverage`);
      assert.equal(stats.tilesVisited, stats.tilesRejected + stats.tilesAccepted + stats.tilesPartial);
    }
    for (let py = 0; py < VIEW.height; py++) {
      for (let px = 0; px < VIEW.width; px++) {
        const c = P(px, py);
        const e = [
          sign * cross(tri[0], tri[1], c.x, c.y),
          sign * cross(tri[1], tri[2], c.x, c.y),
          sign * cross(tri[2], tri[0], c.x, c.y),
        ];
        if (e.every((v) => v > 0)) assert.ok(reference.has(`${px},${py}`), `interior pixel ${px},${py} missing`);
        if (e.some((v) => v < 0)) assert.ok(!reference.has(`${px},${py}`), `exterior pixel ${px},${py} shaded`);
        checked += 1;
      }
    }
  }
  assert.ok(checked > 50_000);
});

test("[INV-2] pixel centres in the relative interior of a horizontal edge shared by two triangles are shaded exactly once", () => {
  const A = P(2, 6);
  const B = P(12, 6);
  const above = P(7, 1);
  const below = P(5, 12);
  const orders = [
    [0, 1, 2],
    [1, 2, 0],
    [2, 0, 1],
    [0, 2, 1],
    [2, 1, 0],
    [1, 0, 2],
  ];
  for (const order of orders) {
    const upper = order.map((i) => [A, B, above][i]);
    const lower = order.map((i) => [B, A, below][i]);
    const counts = overdraw([upper, lower]);
    const upperOnly = pixelSet(upper);
    // Columns 3..11 are the relative interior of the seam. The endpoints (2,6) and (12,6) are
    // vertices of both triangles and follow the vertex rule checked in [INV-6].
    for (let px = 3; px <= 11; px++) {
      assert.equal(counts.get(`${px},6`), 1, `seam pixel ${px},6 shaded ${counts.get(`${px},6`) ?? 0} times (vertex order ${order})`);
      assert.ok(!upperOnly.has(`${px},6`), `the triangle lying above the seam must not claim pixel ${px},6`);
    }
    assert.equal(Math.max(...counts.values()), 1, "no pixel anywhere in the two-triangle patch is shaded twice");
  }
});

test("[INV-3] a pixel-aligned 16x12 rectangle built from two triangles shades exactly 192 pixels", () => {
  const TL = P(4, 3);
  const TR = P(20, 3);
  const BR = P(20, 15);
  const BL = P(4, 15);
  for (const split of [
    [[TL, TR, BR], [TL, BR, BL]],
    [[TL, TR, BL], [TR, BR, BL]],
    [[BR, TR, TL], [BL, BR, TL]],
  ]) {
    const counts = overdraw(split);
    const expected = new Set();
    for (let py = 3; py <= 14; py++) for (let px = 4; px <= 19; px++) expected.add(`${px},${py}`);
    assert.deepEqual([...counts.keys()].sort(), [...expected].sort(), "rectangle covers columns 4..19 and rows 3..14 only");
    assert.equal(counts.size, 192);
    assert.ok([...counts.values()].every((n) => n === 1), "the diagonal is shaded once, not twice");
  }
});

test("[INV-4] both windings shade the same pixels and barycentric weights follow the original vertex order", () => {
  const rand = mulberry32(0xbadc0de);
  const cell = () => Math.floor(rand() * 30) + 1;
  for (let round = 0; round < 40; round++) {
    const tri = [P(cell(), cell()), P(cell(), cell()), P(cell(), cell())];
    if (cross(tri[0], tri[1], tri[2].x, tri[2].y) === 0) continue;
    const flipped = [tri[0], tri[2], tri[1]];
    assert.deepEqual([...pixelSet(tri)].sort(), [...pixelSet(flipped)].sort(), "winding must not change coverage");
    for (const f of rasterize(tri, VIEW).fragments) {
      const c = P(f.x, f.y);
      assert.ok(f.w0 >= 0 && f.w1 >= 0 && f.w2 >= 0, "weights of a shaded pixel are never negative");
      assert.ok(Math.abs(f.w0 + f.w1 + f.w2 - 1) < 1e-9, "weights sum to one");
      assert.ok(Math.abs(f.w0 * tri[0].x + f.w1 * tri[1].x + f.w2 * tri[2].x - c.x) < 1e-6);
      assert.ok(Math.abs(f.w0 * tri[0].y + f.w1 * tri[1].y + f.w2 * tri[2].y - c.y) < 1e-6);
    }
  }
  assert.deepEqual(rasterize([P(1, 1), P(5, 5), P(9, 9)], VIEW).fragments, [], "zero-area triangles shade nothing");
});

test("[INV-5] 25 seeded quad meshes with horizontal row seams shade every pixel of the half-open mesh footprint exactly once: no overdraw, no cracks", () => {
  const rand = mulberry32(0x5eed1e55);
  const int = (lo, hi) => lo + Math.floor(rand() * (hi - lo + 1));
  for (let round = 0; round < 25; round++) {
    const rows = [2, 2 + int(3, 6)];
    while (rows.length < 5) rows.push(rows.at(-1) + int(3, 6));
    const colBase = [3, 9, 15, 21, 27];
    // Grid points sit on pixel centres. Rows are level; interior columns wander left and right.
    const grid = rows.map((py) =>
      colBase.map((px, c) => P(c === 0 || c === colBase.length - 1 ? px : px + int(-2, 2), py)),
    );
    const triangles = [];
    for (let r = 0; r + 1 < rows.length; r++) {
      for (let c = 0; c + 1 < colBase.length; c++) {
        const tl = grid[r][c];
        const tr = grid[r][c + 1];
        const bl = grid[r + 1][c];
        const br = grid[r + 1][c + 1];
        if ((r + c + round) % 2 === 0) triangles.push([tl, tr, br], [br, bl, tl]);
        else triangles.push([tr, bl, tl], [bl, tr, br]);
      }
    }
    const counts = overdraw(triangles, { ...VIEW, tileSize: [2, 4, 8][round % 3] });
    const doubled = [...counts].filter(([, n]) => n > 1).map(([k]) => k);
    assert.deepEqual(doubled, [], `round ${round}: ${doubled.length} pixels shaded more than once`);
    const expected = [];
    for (let py = rows[0]; py < rows.at(-1); py++) for (let px = 3; px < 27; px++) expected.push(`${px},${py}`);
    assert.deepEqual([...counts.keys()].sort(), expected.sort(), `round ${round}: mesh footprint is wrong`);
  }
});

// Ownership oracle that never looks at edge directions. Sample each triangle at the pixel centre
// moved by (EPS, EPS * EPS) subpixel units and ask whether that point is STRICTLY inside. The
// moved point lies on no edge, so there is no tie to break. Every term is an integer times a
// power of two well inside 53 bits, so the arithmetic is exact.
const EPS = 2 ** -12;
function ownsSample(tri, px, py) {
  const c = P(px, py);
  const sx = c.x + EPS;
  const sy = c.y + EPS * EPS;
  const sign = Math.sign(cross(tri[0], tri[1], tri[2].x, tri[2].y));
  return [
    [0, 1],
    [1, 2],
    [2, 0],
  ].every(([i, j]) => sign * cross(tri[i], tri[j], sx, sy) > 0);
}

function assertMatchesOracle(triangles, options, context) {
  const counts = overdraw(triangles, options);
  for (let py = 0; py < VIEW.height; py++) {
    for (let px = 0; px < VIEW.width; px++) {
      const want = triangles.filter((tri) => ownsSample(tri, px, py)).length;
      assert.ok(want <= 1, `${context}: the mesh itself overlaps at ${px},${py}`);
      assert.equal(counts.get(`${px},${py}`) ?? 0, want, `${context}: pixel ${px},${py}`);
    }
  }
  return counts;
}

test("[INV-6] a pixel centre on a shared vertex is shaded at most once: exactly once inside a closed fan, zero or one on the mesh boundary", () => {
  // Open boundary: the two endpoints of the [INV-2] seam are vertices of both triangles.
  const A = P(2, 6);
  const B = P(12, 6);
  const patch = [
    [A, B, P(7, 1)],
    [B, A, P(5, 12)],
  ];
  const open = assertMatchesOracle(patch, VIEW, "two-triangle patch");
  assert.equal(open.get("2,6") ?? 0, 1, "the left endpoint is shaded once, by the lower triangle");
  assert.equal(open.get("12,6") ?? 0, 0, "the right endpoint sits on the patch boundary and is shaded by nobody");
  assert.ok(!pixelSet(patch[0]).has("2,6"), "the triangle lying above the seam does not own its left endpoint either");

  // Closed fans: the hub is a pixel centre surrounded by triangles on every side.
  const rand = mulberry32(0xfa57fa11);
  const int = (lo, hi) => lo + Math.floor(rand() * (hi - lo + 1));
  let levelSpokes = 0;
  for (let round = 0; round < 40; round++) {
    const hx = int(11, 20);
    const hy = int(11, 20);
    // Ring points in clockwise screen order. Axis spokes are optional; the four quadrant points
    // are always present, so every wedge spans less than half a turn.
    const ring = [];
    const axis = (dx, dy) => {
      if (round < 4 || rand() < 0.7) {
        const r = int(2, 10);
        ring.push([hx + dx * r, hy + dy * r]);
        if (dy === 0) levelSpokes += 1;
      }
    };
    const quadrant = (sx, sy) => ring.push([hx + sx * int(1, 10), hy + sy * int(1, 10)]);
    axis(1, 0);
    quadrant(1, 1);
    axis(0, 1);
    quadrant(-1, 1);
    axis(-1, 0);
    quadrant(-1, -1);
    axis(0, -1);
    quadrant(1, -1);
    const hub = P(hx, hy);
    const fan = ring.map((p, i) => {
      const q = ring[(i + 1) % ring.length];
      const tri = [hub, P(p[0], p[1]), P(q[0], q[1])];
      // Alternate the vertex order so the rule cannot depend on the submitted winding.
      return (i + round) % 2 === 0 ? tri : [tri[2], tri[1], tri[0]];
    });
    const context = `round ${round}, hub ${hx},${hy}, ring ${JSON.stringify(ring)}`;
    const counts = assertMatchesOracle(fan, { ...VIEW, tileSize: [1, 4, 8][round % 3] }, context);
    assert.equal(counts.get(`${hx},${hy}`) ?? 0, 1, `${context}: hub shaded ${counts.get(`${hx},${hy}`) ?? 0} times`);
    assert.ok(Math.max(...counts.values()) <= 1, `${context}: a pixel in the fan is shaded more than once`);
  }
  assert.ok(levelSpokes >= 20, "the fans must include level spokes through the hub");
});
