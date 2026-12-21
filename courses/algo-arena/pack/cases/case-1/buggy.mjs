// Starter: Crystal Arena & Outage Deduplicator.
// Route tokens are "." (ordinary ground) or glowing pads "A", "B", "C".
// Player starts on ordinary ground "." before beat 0. Leave input arrays unchanged.

export function scoreEdge(route) {
  let score = 0;
  for (const here of route) {
    if (here !== ".") {
      score += 1;
    }
  }
  return score;
}

export function scoreExcursion(route) {
  let score = 0;
  const seen = new Set();
  for (const here of route) {
    if (here !== "." && !seen.has(here)) {
      seen.add(here);
      score += 1;
    }
  }
  return score;
}

// Status tokens are "OK" (healthy) or a fault string like "PAPER_OUT" or "JAM".
// Emit { beat, code } once per distinct fault during an outage; reset on "OK".
export function deduplicateAlerts(statuses) {
  const alerts = [];
  const activeFaults = new Set();
  for (let beat = 0; beat < statuses.length; beat += 1) {
    const code = statuses[beat];
    if (code !== "OK" && !activeFaults.has(code)) {
      activeFaults.add(code);
      alerts.push({ beat, code });
    }
  }
  return alerts;
}
