// Replay Booth · edit these six rules, then run node starter/check.mjs 1
export function position(previous, burst) {
  const next = previous + burst;
  return next;
}

export function waiting(row, now) {
  if (now < row.tick) return "early";
  if (now < row.drawn) return "update";
  if (now < row.received) return "frame";
  return "shown";
}

export function winner(a, b) {
  if (a === b) return "A";
  return a > b ? "A" : "B";
}

export function checkpoint(ticks, bad) {
  const clean = ticks.filter(t => t <= bad);
  return clean.at(0) ?? null;
}

export function bells(events) {
  const ids = [];
  for (const event of events) {
    ids.push(event.id);
  }
  return [...ids];
}

export function shownAt(rows, now) {
  let source = 0;
  for (const row of rows) {
    if (row.received <= now) {
      source = row.tick;
    }
  }
  return source;
}
