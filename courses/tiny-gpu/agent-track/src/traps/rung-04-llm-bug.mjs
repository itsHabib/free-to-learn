// TRAP MODULE for rung 4. Same exports as the reference, one plausible bug: every horizontal edge counts as a top edge.
// Used by test/rung-04.test.mjs to prove the suite catches it. See prompts/rung-04.md.
// Rung 4 reference: a half-space tile rasterizer with the top-left fill rule.
//
// Coordinates are integers in 1/16 pixel (SUBPIXEL = 16). Pixel (px, py) has its centre at
// (px * 16 + 8, py * 16 + 8). Screen y grows downward. All edge arithmetic is exact integer math.
//
// Edge function: E(a, b, p) = (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x).
// Winding: a triangle whose area E(v0, v1, v2) is negative is drawn with v1 and v2 swapped, so both
// windings cover the same pixels. Barycentric weights are reported for the ORIGINAL vertex order.
// A zero-area triangle covers nothing.
//
// After normalising, the inside of every edge a->b has E > 0. With y down that means:
//   top edge  = horizontal (dy === 0) with dx > 0  (the inside is below it)
//   left edge = dy < 0                             (the inside is to its right)
// Fill rule: a pixel centre with E > 0 on all three edges is covered. A centre with E === 0 on an
// edge is covered only when that edge is top or left. Then two triangles that share an edge never
// both cover a pixel centre on it, and never both miss it.
//
// Tiles: the bounding box is walked in tileSize x tileSize pixel tiles. E is linear, so its extreme
// values over a tile are at the tile's corner pixel centres. A tile is rejected when some edge fails
// at all four corners, accepted when every edge passes at all four, and tested per pixel otherwise.

export const SUBPIXEL = 16;
export const HALF_PIXEL = 8;

export function edge(a, b, px, py) {
  return (b.x - a.x) * (py - a.y) - (b.y - a.y) * (px - a.x);
}

export function isTopLeft(a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return (dy === 0 && dx !== 0) || dy < 0;
}

export function setupTriangle(tri) {
  checkTriangle(tri);
  const area = edge(tri[0], tri[1], tri[2].x, tri[2].y);
  if (area === 0) return null;
  // order[i] is the original index of normalised vertex i.
  const order = area > 0 ? [0, 1, 2] : [0, 2, 1];
  const v = order.map((i) => tri[i]);
  // Edge i is opposite normalised vertex i, so E_i / area is that vertex's weight.
  const edges = [
    [v[1], v[2]],
    [v[2], v[0]],
    [v[0], v[1]],
  ].map(([a, b]) => ({ a, b, bias: isTopLeft(a, b) ? 0 : 1 }));
  return { order, v, edges, area: Math.abs(area) };
}

export function rasterize(tri, { width, height, tileSize = 8 } = {}) {
  checkViewport(width, height);
  if (!Number.isInteger(tileSize) || tileSize < 1) {
    throw new RangeError(`tileSize must be a positive integer, got ${tileSize}`);
  }
  const stats = { tilesVisited: 0, tilesRejected: 0, tilesAccepted: 0, tilesPartial: 0 };
  const fragments = [];
  const setup = setupTriangle(tri);
  const box = setup && pixelBounds(setup.v, width, height);
  if (!box) return { fragments, stats };
  for (let ty = Math.floor(box.y0 / tileSize); ty * tileSize <= box.y1; ty++) {
    for (let tx = Math.floor(box.x0 / tileSize); tx * tileSize <= box.x1; tx++) {
      const tile = clampTile(tx, ty, tileSize, box);
      stats.tilesVisited += 1;
      rasterTile(setup, tile, stats, fragments);
    }
  }
  return { fragments, stats };
}

// The per-pixel answer with no tiles, for cross-checking the tiled walk.
export function rasterizeBrute(tri, { width, height } = {}) {
  checkViewport(width, height);
  const fragments = [];
  const setup = setupTriangle(tri);
  if (!setup) return { fragments };
  for (let py = 0; py < height; py++) {
    for (let px = 0; px < width; px++) emitIfCovered(setup, px, py, fragments);
  }
  return { fragments };
}

function rasterTile(setup, tile, stats, fragments) {
  const corners = [
    [tile.x0, tile.y0],
    [tile.x1, tile.y0],
    [tile.x0, tile.y1],
    [tile.x1, tile.y1],
  ].map(([px, py]) => [px * SUBPIXEL + HALF_PIXEL, py * SUBPIXEL + HALF_PIXEL]);
  const margins = setup.edges.map((e) => corners.map(([cx, cy]) => edge(e.a, e.b, cx, cy) - e.bias));
  if (margins.some((m) => Math.max(...m) < 0)) {
    stats.tilesRejected += 1;
    return;
  }
  const accepted = margins.every((m) => Math.min(...m) >= 0);
  stats[accepted ? 'tilesAccepted' : 'tilesPartial'] += 1;
  for (let py = tile.y0; py <= tile.y1; py++) {
    for (let px = tile.x0; px <= tile.x1; px++) {
      if (accepted) fragments.push(fragment(setup, px, py));
      else emitIfCovered(setup, px, py, fragments);
    }
  }
}

function emitIfCovered(setup, px, py, fragments) {
  const cx = px * SUBPIXEL + HALF_PIXEL;
  const cy = py * SUBPIXEL + HALF_PIXEL;
  for (const e of setup.edges) {
    if (edge(e.a, e.b, cx, cy) - e.bias < 0) return;
  }
  fragments.push(fragment(setup, px, py));
}

function fragment(setup, px, py) {
  const cx = px * SUBPIXEL + HALF_PIXEL;
  const cy = py * SUBPIXEL + HALF_PIXEL;
  const w = [0, 0, 0];
  setup.edges.forEach((e, i) => {
    w[setup.order[i]] = edge(e.a, e.b, cx, cy) / setup.area;
  });
  return { x: px, y: py, w0: w[0], w1: w[1], w2: w[2] };
}

// Smallest pixel range whose centres can lie inside the triangle, clipped to the viewport.
function pixelBounds(v, width, height) {
  const xs = v.map((p) => p.x);
  const ys = v.map((p) => p.y);
  const x0 = Math.max(0, Math.ceil((Math.min(...xs) - HALF_PIXEL) / SUBPIXEL));
  const y0 = Math.max(0, Math.ceil((Math.min(...ys) - HALF_PIXEL) / SUBPIXEL));
  const x1 = Math.min(width - 1, Math.floor((Math.max(...xs) - HALF_PIXEL) / SUBPIXEL));
  const y1 = Math.min(height - 1, Math.floor((Math.max(...ys) - HALF_PIXEL) / SUBPIXEL));
  if (x0 > x1 || y0 > y1) return null;
  return { x0, y0, x1, y1 };
}

function clampTile(tx, ty, tileSize, box) {
  return {
    x0: Math.max(box.x0, tx * tileSize),
    y0: Math.max(box.y0, ty * tileSize),
    x1: Math.min(box.x1, tx * tileSize + tileSize - 1),
    y1: Math.min(box.y1, ty * tileSize + tileSize - 1),
  };
}

function checkTriangle(tri) {
  if (!Array.isArray(tri) || tri.length !== 3) throw new TypeError('a triangle is three vertices');
  for (const p of tri) {
    if (!Number.isSafeInteger(p?.x) || !Number.isSafeInteger(p?.y)) {
      throw new TypeError(`vertex coordinates must be integers in 1/16 pixel, got ${JSON.stringify(p)}`);
    }
    if (Math.abs(p.x) > 1 << 24 || Math.abs(p.y) > 1 << 24) {
      throw new RangeError('vertex coordinates must stay within 2^24 so edge products stay exact');
    }
  }
}

function checkViewport(width, height) {
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1) {
    throw new RangeError(`width and height must be positive integers, got ${width} x ${height}`);
  }
}
