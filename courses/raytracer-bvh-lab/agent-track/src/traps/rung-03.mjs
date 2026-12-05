import { entries, bounds, bestSplit } from '../bins.mjs';

function buildNode(items) {
  const box = bounds(items);
  const split = bestSplit(items, box);
  if (!split) return { box, items };
  const left = [], right = [];
  for (const item of items) (split.goesLeft(item) ? left : right).push(item);
  return { box, left: buildNode(left), right: buildNode(right) };
}

export function build(triangles) {
  return triangles.length ? buildNode(entries(triangles)) : null;
}
