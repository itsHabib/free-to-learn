import test from "node:test";
import assert from "node:assert/strict";
import { frustumPlanes, boxHidden, visibleTileCoords } from "./solution.mjs";

// 90-degree view with square pixels in clip space, near = 1, far = 9.
// For a point straight ahead, clip w = -z.
const projection = [
  1, 0, 0, 0,  0, 1, 0, 0,
  0, 0, -1.25, -1,  0, 0, -2.25, 0,
];

// Eye at (3,2,4) looking along +x. Its right points along +z.
// Horizontal zoom is 2, vertical zoom is 1. The depth window stays 1..9.
const harbourView = [
  0, 0, 1.25, 1,  0, 1, 0, 0,
  2, 0, 0, 0,  -8, -2, -6, -3,
];

function margins(matrix, x, y, z) {
  const clip = [0, 1, 2, 3].map(i =>
    x * matrix[i] + y * matrix[4 + i] + z * matrix[8 + i] + matrix[12 + i]);
  const [cx, cy, cz, w] = clip;
  return [w + cx, w - cx, w + cy, w - cy, w + cz, w - cz];
}

// Slow check used by the survey crew: project all eight corners.
function hiddenByCorners(matrix, box) {
  const corners = [];
  for (const x of [box[0], box[3]]) {
    for (const y of [box[1], box[4]]) {
      for (const z of [box[2], box[5]]) corners.push(margins(matrix, x, y, z));
    }
  }
  return [0, 1, 2, 3, 4, 5].some(side => corners.every(p => p[side] < 0));
}

test("[INV-1] A buoy straight ahead stays visible and a tile behind the eye is culled", () => {
  const planes = frustumPlanes(projection);
  assert.equal(boxHidden(planes, [-0.25, -0.25, -5, 0.25, 0.25, -4]), false);
  assert.equal(boxHidden(planes, [-1, -1, 3, 1, 1, 4]), true);
});

test("[INV-2] Six world-space plane readings equal the six clip-space margins", () => {
  const planes = frustumPlanes(harbourView);
  assert.equal(planes.length, 24);
  for (const [x, y, z] of [[0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1], [8, 1, -6]]) {
    const readings = Array.from({ length: 6 }, (_, side) => {
      const p = 4 * side;
      return planes[p] * x + planes[p + 1] * y + planes[p + 2] * z + planes[p + 3];
    });
    assert.deepEqual(readings, margins(harbourView, x, y, z));
  }
});

test("[INV-3] A headland touching or crossing either side of the picture survives", () => {
  const planes = frustumPlanes(projection);
  for (const [lo, hi, hidden] of [[4, 10, false], [-10, -4, false], [5, 10, false],
    [-10, -5, false], [5.001, 10, true], [-10, -5.001, true]]) {
    assert.equal(boxHidden(planes, [lo, -1, -5, hi, 1, -4]), hidden, 'x extent ' + [lo, hi]);
    assert.equal(boxHidden(planes, [-1, lo, -5, 1, hi, -4]), hidden, 'y extent ' + [lo, hi]);
  }
});

test("[INV-4] Near and far cuts keep the last point of contact at either depth limit", () => {
  const planes = frustumPlanes(projection);
  for (const [lo, hi, hidden] of [[-10, -9, false], [-10, -9.01, true], [-1, -0.2, false],
    [-0.99, -0.1, true], [-40, -8, false], [-8, -2, false]]) {
    assert.equal(boxHidden(planes, [-0.2, -0.1, lo, 0.2, 0.1, hi]), hidden, 'z extent ' + [lo, hi]);
  }
});

test("[INV-5] Only one plane with all corners outside can discard a box", () => {
  const planes = frustumPlanes(harbourView);
  // This slab covers the entire picture. None of its corners projects inside.
  assert.equal(boxHidden(planes, [7, -40, -40, 8, 40, 40]), false);
  for (let i = 0; i < 90; i++) {
    const x = (17 * i % 41) / 3 - 2;
    const y = (11 * i % 29) / 2 - 4;
    const z = (7 * i % 23) / 2 - 2;
    const box = [x, y, z, x + 1 + i % 4, y + 2, z + 3];
    assert.equal(boxHidden(planes, box), hiddenByCorners(harbourView, box), 'box ' + i);
  }
});

test("[INV-6] The shoreline survey retains the same tile coordinates as the corner survey", () => {
  const heights = [[0, 1], [7, 12], [1, 2], [-20, 1], [0, 3], [1, 2],
    [0, 3], [0, 2], [4, 15], [8, 15], [-3, -2], [0, 4]];
  const grid = { originX: 1, originZ: -1, cols: 4, rows: 3, size: 3, heights };
  const wanted = [];
  for (let row = 0; row < grid.rows; row++) {
    for (let col = 0; col < grid.cols; col++) {
      const [low, high] = heights[row * grid.cols + col];
      const x = 1 + col * 3;
      const z = -1 + row * 3;
      if (!hiddenByCorners(harbourView, [x, low, z, x + 3, high, z + 3])) wanted.push([col, row]);
    }
  }
  assert.ok(wanted.length > 0 && wanted.length < heights.length, 'fixture spans the picture edge');
  assert.deepEqual(visibleTileCoords(harbourView, grid), wanted);
});
