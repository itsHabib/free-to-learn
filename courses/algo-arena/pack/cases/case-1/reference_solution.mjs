export function scoreEdge(route) {
  let score = 0;
  let prev = ".";
  for (const here of route) {
    if (here !== "." && here !== prev) {
      score += 1;
    }
    prev = here;
  }
  return score;
}

export function scoreExcursion(route) {
  let score = 0;
  const seen = new Set();
  for (const here of route) {
    if (here === ".") {
      seen.clear();
    } else if (!seen.has(here)) {
      seen.add(here);
      score += 1;
    }
  }
  return score;
}

export function deduplicateAlerts(statuses) {
  const alerts = [];
  const activeFaults = new Set();
  for (let beat = 0; beat < statuses.length; beat += 1) {
    const code = statuses[beat];
    if (code === "OK") {
      activeFaults.clear();
    } else if (!activeFaults.has(code)) {
      activeFaults.add(code);
      alerts.push({ beat, code });
    }
  }
  return alerts;
}
