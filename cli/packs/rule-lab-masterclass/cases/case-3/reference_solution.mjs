import { createHash } from "node:crypto";

// A replay row represents one catalog request. Each replica offers to reserve
// slots. "requested" and "staged" are increments from the same initial used
// count. A staged increment is observable only during verification. The
// reviewer supplies all equally good replica ids in winners, after the event.
const featureNames = ["hops", "queue"];
const tiers = ["T0", "T1", "T2"];
const nonnegative = n => Number.isSafeInteger(n) && n >= 0;
const identifier = s => typeof s === "string" && s.length > 0;
const compareId = (a, b) => a < b ? -1 : Number(a > b);

function inspectRow(row) {
  if (!row || !identifier(row.id) || !identifier(row.group_id) ||
      !nonnegative(row.used) || !nonnegative(row.limit) || row.used > row.limit ||
      !Array.isArray(row.candidates) || !row.candidates.length) {
    throw new TypeError("invalid request");
  }
  const ids = new Set();
  for (const c of row.candidates) {
    if (!c || !identifier(c.id) || ids.has(c.id) || typeof c.listed !== "boolean" ||
        ![c.hops, c.queue, c.requested, c.staged].every(nonnegative) ||
        !Number.isSafeInteger(row.used + Math.max(c.staged, c.requested))) {
      throw new TypeError("invalid replica");
    }
    ids.add(c.id);
  }
}

function inspectLabels(row) {
  if (!Array.isArray(row.winners) || !row.winners.length ||
      new Set(row.winners).size !== row.winners.length ||
      !row.winners.every(id => row.candidates.some(c => c.id === id))) {
    throw new TypeError("invalid verified winners");
  }
}

export function auditPreflightDataset(rows) {
  if (!Array.isArray(rows) || !rows.length) throw new TypeError("no calibration rows");
  let winners = 0;
  let vetoed = 0;
  let distinguishingRows = 0;
  for (const row of rows) {
    inspectRow(row);
    inspectLabels(row);
    const visible = row.candidates.filter(c => c.listed);
    const observed = new Set(visible.map(c => JSON.stringify([c.hops, c.queue])));
    if (observed.size > 1) distinguishingRows++;
    const accepted = new Set(visible.map(c => c.id));
    winners += row.winners.length;
    vetoed += row.winners.filter(id => !accepted.has(id)).length;
  }
  const issues = [];
  if (!distinguishingRows) issues.push("CANDIDATE_BLIND_FEATURES");
  if (100 * vetoed > 2 * winners) issues.push("OVER_ZEALOUS_GUARD_FALSE_VETO");
  return { winners, vetoed, distinguishingRows, issues };
}

// ExecutionFidelityClassifier compares the request and the actual staged
// increment even when both would lead to the same pass/fail capacity verdict.
function classify(row, c) {
  const expected = row.used + c.requested;
  const observed = row.used + c.staged;
  let status = "VERIFIED";
  if (observed !== expected) status = "HOST_APPLY_DEFECT";
  else if (observed > row.limit) status = "MODEL_RANKING_MISS";
  return { id: c.id, expected, observed, limit: row.limit, status };
}

export function executeGuardedStep(row, score) {
  inspectRow(row);
  const ranked = row.candidates.filter(c => c.listed).map(c => {
    const value = score(c.hops, c.queue);
    if (!Number.isFinite(value)) throw new TypeError("invalid ranking score");
    return { candidate: c, value };
  });
  ranked.sort((a, b) => b.value - a.value || compareId(a.candidate.id, b.candidate.id));

  // Top2BatchVerifier stages both offers from one unchanged snapshot.
  const attempts = ranked.slice(0, 2).map(item => classify(row, item.candidate));
  const chosen = attempts.find(a => a.status === "VERIFIED");
  const pairs = [];
  for (const attempt of attempts) {
    if (attempt === chosen) break;
    if (chosen && attempt.status === "MODEL_RANKING_MISS") {
      pairs.push({ prefer: chosen.id, over: attempt.id });
    }
  }
  return { chosen: chosen?.id ?? null, used: chosen?.observed ?? row.used, attempts, pairs };
}

// T1 records the training win fraction for each exact (hops, queue) cell.
// An unseen cell gets the neutral score. T2 fits three small residual trees
// with one split each. This lets an unseen queue size share a learned band.
function fitScorers(rows) {
  const samples = [];
  const grid = new Map();
  for (const row of rows) {
    for (const c of row.candidates.filter(c => c.listed)) {
      const label = Number(row.winners.includes(c.id));
      samples.push({ hops: c.hops, queue: c.queue, label, prediction: 0.5 });
      const key = c.hops + "/" + c.queue;
      const cell = grid.get(key) ?? { sum: 0, count: 0 };
      cell.sum += label;
      cell.count++;
      grid.set(key, cell);
    }
  }
  const trees = [];
  for (let round = 0; round < 3; round++) {
    let best;
    for (const feature of featureNames) {
      const cuts = [...new Set(samples.map(s => s[feature]))].sort((a, b) => a - b);
      for (const cut of cuts.slice(0, -1)) {
        const sums = [0, 0];
        const counts = [0, 0];
        for (const sample of samples) {
          const side = Number(sample[feature] > cut);
          sums[side] += sample.label - sample.prediction;
          counts[side]++;
        }
        // Reduction in squared error from fitting each side's mean residual.
        const gain = sums[0] ** 2 / counts[0] + sums[1] ** 2 / counts[1];
        if (!best || gain > best.gain) {
          best = { feature, cut, gain, leaves: sums.map((sum, side) => 0.5 * sum / counts[side]) };
        }
      }
    }
    if (!best || best.gain === 0) break;
    trees.push(best);
    for (const s of samples) s.prediction += best.leaves[Number(s[best.feature] > best.cut)];
  }
  return {
    T0: hops => -hops,
    T1: (hops, queue) => {
      const cell = grid.get(hops + "/" + queue);
      return cell ? cell.sum / cell.count : 0.5;
    },
    T2: (hops, queue) => {
      const point = { hops, queue };
      return trees.reduce((p, tree) => p + tree.leaves[Number(point[tree.feature] > tree.cut)], 0.5);
    }
  };
}

function foldOf(groupId, folds) {
  const hex = createHash("sha256").update(groupId, "utf8").digest("hex");
  return Number(BigInt("0x" + hex) % BigInt(folds));
}

export function runGroupedBakeoff(rows, folds, testFold) {
  if (!Array.isArray(rows) || !Number.isSafeInteger(folds) || folds < 2 ||
      !nonnegative(testFold) || testFold >= folds) throw new TypeError("invalid fold");
  const ids = new Set();
  const training = [];
  const held = [];
  for (const row of rows) {
    inspectRow(row);
    inspectLabels(row);
    if (ids.has(row.id)) throw new TypeError("duplicate request id");
    ids.add(row.id);
    const partition = foldOf(row.group_id, folds) === testFold ? held : training;
    partition.push(row);
  }
  if (!training.length || !held.length) throw new RangeError("empty partition");
  training.sort((a, b) => compareId(a.id, b.id));
  held.sort((a, b) => compareId(a.id, b.id));
  const audit = auditPreflightDataset(training);
  const groups = part => [...new Set(part.map(r => r.group_id))].sort(compareId);
  const report = { audit, trainGroups: groups(training), testGroups: groups(held), scores: {} };
  if (audit.issues.length) return report;
  const scorers = fitScorers(training);
  for (const tier of tiers) {
    let correct = 0;
    let committed = 0;
    const decisions = held.map(row => {
      const step = executeGuardedStep(row, scorers[tier]);
      if (row.winners.includes(step.chosen)) correct++;
      if (step.chosen !== null) committed++;
      return { id: row.id, ...step };
    });
    report.scores[tier] = { correct, committed, total: held.length, decisions };
  }
  return report;
}
