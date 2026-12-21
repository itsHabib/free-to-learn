// Coordinates and radius use the same units. Cell is the side length of
// a square. Return the number of cell offsets to scan along EACH axis.
export function reach({ radius, cell }) {
  return 1;
}

// Points have unique numeric ids. The watcher exists in points. No wrapping.
// Return { ids, tested }. Sort neighbour IDs numerically. Count each other
// fish in the scanned cells once, before the final inclusive circle check.
// Work on copies if needed. Leave the caller's points unchanged.
export function nearby({ points, self, radius, cell }) {
  const buckets = new Map();
  for (const point of points) {
    const key = [Math.floor(point.x / cell), Math.floor(point.y / cell)].join(",");
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(point);
  }
  const watch = points.find(p => p.id === self);
  const x = Math.floor(watch.x / cell);
  const y = Math.floor(watch.y / cell);
  const k = reach({ radius, cell });
  const ids = [];
  let tested = 0;
  for (let a = x - k; a <= x + k; a++) {
    for (let b = y - k; b <= y + k; b++) {
      for (const p of buckets.get(a + "," + b) ?? []) {
        if (p.id === self) continue;
        tested++;
        ids.push(p.id);
      }
    }
  }
  return { ids: ids.sort((a, b) => a - b), tested };
}
