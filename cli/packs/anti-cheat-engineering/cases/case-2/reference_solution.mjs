const reviewBoundary = Math.log(10000);
const closeBoundary = Math.log(0.10);
const markedEvidence = Math.log(0.40 / 0.10);
const ordinaryEvidence = Math.log(0.60 / 0.90);

// Each boolean describes one independent shot window in a labelled ordinary match.
function matchDecision(marks) {
  if (!Array.isArray(marks) || marks.length === 0) throw new RangeError("empty match");
  let evidence = 0;
  let decision = "wait";
  for (const marked of marks) {
    if (typeof marked !== "boolean") throw new TypeError("expected boolean marks");
    if (decision !== "wait") continue;
    evidence += marked ? markedEvidence : ordinaryEvidence;
    if (evidence >= reviewBoundary) decision = "review";
    if (evidence <= closeBoundary) decision = "close";
  }
  return decision;
}

// One-sided 95% upper bound. The zero-event case inverts P(zero) directly.
// For mixed outcomes, invert the conservative binomial Chernoff bound.
function upper95(reviewed, trials) {
  if (reviewed === trials) return 1;
  if (reviewed === 0) return -Math.expm1(Math.log(0.05) / trials);

  const observed = reviewed / trials;
  let low = observed;
  let high = 1;
  for (let i = 0; i < 54; i++) {
    const p = (low + high) / 2;
    const divergence = observed * Math.log(observed / p)
      + (1 - observed) * Math.log((1 - observed) / (1 - p));
    if (trials * divergence < -Math.log(0.05)) low = p;
    else high = p;
  }
  return high;
}

// One row per independently sampled player, with exactly one match each.
export function auditOrdinaryPlayers(rows) {
  const playerIds = new Set();
  let reviewed = 0;
  let windows = 0;
  for (const { player, marks } of rows) {
    if (typeof player !== "string" || !player || playerIds.has(player)) {
      throw new RangeError("expected one match per distinct player");
    }
    playerIds.add(player);
    if (matchDecision(marks) === "review") reviewed++;
    windows += marks.length;
  }

  const players = playerIds.size;
  if (players === 0) throw new RangeError("empty cohort");
  const upper = upper95(reviewed, players);
  return { players, windows, reviewed, upper95: upper, meetsBudget: upper <= 0.0001 };
}
