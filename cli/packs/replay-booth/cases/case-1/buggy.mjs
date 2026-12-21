// Each update has tick <= received <= drawn. All times are integer ticks.
// "early" means the source tick is still ahead. "update" means waiting for
// receipt. "frame" means received but not yet drawn. At drawn it is "shown".
export function waiting({ tick, received, drawn }, now) {
  if (now < tick) return "early";
  if (now < drawn) return "update";
  return "shown";
}

// Return the greatest source tick drawn by now, or 0 if nothing was
// visible yet. The input rows can be out of order. Do not change them.
export function shownAt(rows, now) {
  let shown = 0;
  for (const row of rows) {
    if (row.received <= now) shown = row.tick;
  }
  return shown;
}
