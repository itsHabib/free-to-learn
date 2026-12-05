import { boxCentroid, boxSurfaceArea, triangleBox, unionBox } from '../../bvh.js';

const binCount = 12;
export function entries(triangles) {
  return triangles.map((tri, index) => {
    const box = triangleBox(tri);
    return { tri, index, box, center: boxCentroid(box) };
  });
}

function appendBox(a, b) {
  if (!a) return b;
  return b ? unionBox(a, b) : a;
}
export const bounds = items => items.reduce((box, item) => appendBox(box, item.box), null);

function candidates(items, axis, parentArea) {
  let lo = Infinity, hi = -Infinity;
  for (const item of items) {
    lo = Math.min(lo, item.center[axis]);
    hi = Math.max(hi, item.center[axis]);
  }
  if (hi === lo) return null;
  const binOf = item => Math.min(binCount - 1, Math.floor((item.center[axis] - lo) / (hi - lo) * binCount));
  const bins = Array.from({ length: binCount }, () => ({ count: 0, box: null }));
  for (const item of items) {
    const bin = bins[binOf(item)];
    bin.count++;
    bin.box = appendBox(bin.box, item.box);
  }

  // right[i] covers bin i and every bin to its right, including the empty gaps.
  const right = Array(binCount);
  let count = 0, box = null;
  for (let i = binCount - 1; i >= 0; i--) {
    count += bins[i].count;
    box = appendBox(box, bins[i].box);
    right[i] = { count, box };
  }
  let leftCount = 0, leftBox = null, best = null;
  for (let i = 0; i < binCount - 1; i++) {
    leftCount += bins[i].count;
    leftBox = appendBox(leftBox, bins[i].box);
    const other = right[i + 1];
    if (!leftCount || !other.count) continue;
    const work = boxSurfaceArea(leftBox) * leftCount + boxSurfaceArea(other.box) * other.count;
    const cost = 1 + work / parentArea;
    if (!best || cost < best.cost) best = { cost, goesLeft: item => binOf(item) <= i };
  }
  return best;
}

export function bestSplit(items, parentBox) {
  const area = boxSurfaceArea(parentBox);
  if (!(area > 0)) return null;
  let best = null;
  for (const axis of ['x', 'y', 'z']) {
    const split = candidates(items, axis, area);
    if (split && (!best || split.cost < best.cost)) best = split;
  }
  return best;
}
