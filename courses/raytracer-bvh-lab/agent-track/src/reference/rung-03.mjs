import { entries, bounds, bestSplit } from '../bins.mjs';

function buildNode(items, depth) {
  const box = bounds(items);
  if (items.length === 1 || depth === 48) return { box, items };
  const split = bestSplit(items, box);
  // With unit intersection cost, a leaf costs one test per triangle.
  if (!split || split.cost >= items.length) return { box, items };
  const left = [], right = [];
  for (const item of items) (split.goesLeft(item) ? left : right).push(item);
  return { box, left: buildNode(left, depth + 1), right: buildNode(right, depth + 1) };
}

export function build(triangles) {
  return triangles.length ? buildNode(entries(triangles), 0) : null;
}
