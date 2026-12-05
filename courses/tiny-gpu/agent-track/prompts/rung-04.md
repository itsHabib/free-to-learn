# Rung 4: a tile rasterizer with the top-left rule

**Goal.** Decide exactly which pixels a triangle covers, one 8 by 8 tile at a time, and give each covered pixel its barycentric weights: three numbers that say how close the pixel is to each corner. Two triangles that share an edge must cover every pixel on it exactly once.

## Architect prompt

```text
Create rung-04-raster.mjs in my implementation directory. ESM, Node 22, no
dependencies. Restate the invariants before writing code.

Data layout
- Vertices are { x, y } integers in 1/16 pixel. Pixel (px, py) has its centre at
  (16*px + 8, 16*py + 8). Screen y grows downward.
- Edge function E(a, b, p) = (b.x-a.x)*(p.y-a.y) - (b.y-a.y)*(p.x-a.x).
  Exact integer arithmetic only.

Exports (the tests import exactly these)
- rasterize(tri, { width, height, tileSize = 8 })
    -> { fragments: [{ x, y, w0, w1, w2 }], stats }
  stats = { tilesVisited, tilesRejected, tilesAccepted, tilesPartial }
- rasterizeBrute(tri, { width, height }) -> { fragments }   (every pixel, no tiles)

Invariants
1. Winding: if E(v0, v1, v2) < 0, swap v1 and v2. Both windings cover the same
   pixels. Zero area covers nothing. Report w0, w1, w2 for the ORIGINAL order.
2. After that, inside means E > 0 on all three edges.
3. Top-left rule: E === 0 counts as inside only on a top edge (dy === 0 and
   dx > 0) or a left edge (dy < 0). A bottom edge has dy === 0 and dx < 0.
4. Tiles: walk the bounding box in tiles. Reject a tile if some edge fails at
   all four corner pixel centres; accept it if every edge passes at all four;
   otherwise test each pixel. The result must equal rasterizeBrute.
5. Weights sum to 1 and rebuild the pixel centre: w0*v0 + w1*v1 + w2*v2.
6. Throw on non-integer vertices, a bad viewport or tileSize < 1.

Test contract: node --test courses/tiny-gpu/agent-track/test/rung-04.test.mjs.
Before coding, tell me whether the triangle with corners at the centres of
pixels (8,4), (12,12) and (4,12) covers pixel (8,12), and why.
```

## Trap to watch for

The agent writes the top-edge test as "the edge is horizontal" and forgets the direction: `dy === 0 && dx !== 0`. Then a horizontal edge is owned by BOTH triangles that share it, and every pixel centre on it is drawn twice. With blending, that row shows up as a brighter seam. Diagonal and vertical shared edges still come out right, so a test that only uses diagonals passes. The test `shared-horizontal-edge-exactly-once` catches it, and the quad grid, the fan and `top-left-convention` catch it too. The trap module is `src/traps/rung-04-llm-bug.mjs`.

## Socratic audit gate

1. "For a horizontal edge, which sign of dx makes it a top edge in our winding, and why does the sign matter?"
2. "Two triangles share an edge through pixel centres. Prove that exactly one of them owns those pixels."
3. "Why is testing the four corner pixel centres enough to reject or accept a whole tile?"

## Verify

```sh
AGENT_TRACK_IMPL=/abs/path/to/your/dir node --test courses/tiny-gpu/agent-track/test/rung-04.test.mjs
```

The reference is `src/reference/rung-04-raster.mjs`.
