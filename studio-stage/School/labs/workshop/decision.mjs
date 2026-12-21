// Inspect a small set of cases where equal observations must get the same action.
// Each case has a visible string and a list of acceptable actions, all equally valid.
// The best count on these lines uses a fixed menu of actions.
export function inspect(cases) {
  if (!Array.isArray(cases) || !cases.length) throw new Error("Supply at least one case.");
  const buckets = new Map();
  for (const [i, row] of cases.entries()) {
    if (typeof row?.view !== "string" || !row.view.trim()) throw new Error("Case " + (i+1) + " needs a visible description.");
    if (!Array.isArray(row.accept) || !row.accept.length || row.accept.some(a => typeof a !== "string" || !a.trim())) {
      throw new Error("Case " + (i+1) + " needs a list of acceptable actions.");
    }
    if (!buckets.has(row.view)) buckets.set(row.view, []);
    buckets.get(row.view).push(i);
  }
  const groups = [];
  let solved = 0;
  for (const [view, rows] of buckets) {
    const actions = [...new Set(rows.flatMap(i => cases[i].accept))].sort();
    const counts = actions.map(a => rows.filter(i => cases[i].accept.includes(a)).length);
    const best = Math.max(...counts);
    const winners = actions.filter((_, i) => counts[i] === best);
    const misses = rows.filter(i => !cases[i].accept.includes(winners[0]));
    groups.push({ view, rows, action: winners[0], winners, misses });
    solved += best;
  }
  return { solved, total: cases.length, groups };
}

// One case per line: visible description | acceptable action, another acceptable action
export function parseCases(input) {
  const lines = input.trim().split(/\r?\n/);
  if (!input.trim()) throw new Error("Add a case. Use a description, a vertical bar and an action.");
  if (lines.length > 64) throw new Error("Use at most 64 lines in this example.");
  return lines.map((line,i) => {
    const parts = line.split("|").map(p=>p.trim());
    const actions = (parts[1] || "").split(",").map(a=>a.trim());
    if (line.length > 160) throw new Error("Line " + (i+1) + " is over 160 characters.");
    if (parts.length !== 2 || !parts[0] || actions.some(a=>!a)) {
      throw new Error("Line " + (i+1) + " needs one visible description and at least one action. Example: blue | A, B");
    }
    return { view:parts[0], accept:actions };
  });
}
