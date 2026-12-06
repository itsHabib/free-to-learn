import test from "node:test";
import assert from "node:assert/strict";
import { createHash, randomInt } from "node:crypto";
import { auditPreflightDataset, executeGuardedStep, runGroupedBakeoff } from "./solution.mjs";

function replica(id, hops, queue, requested = 1, staged = requested) {
  return { id, hops, queue, requested, staged, listed: true };
}

function request(id, group_id, candidates, winners = [candidates[0].id]) {
  return { id, group_id, candidates, winners, used: 3, limit: 8 };
}

const nearFirst = hops => -hops;
const labelOf = n => "library-" + n;

// Fold oracle consumes the digest as bytes rather than converting a hex string.
function fold(key, n) {
  const digest = createHash("sha256").update(key).digest();
  return digest.reduce((remainder, byte) => (remainder * 256 + byte) % n, 0);
}

function histories() {
  const rows = [];
  for (let i = 0; i < 30; i++) {
    const group = labelOf(i);
    for (let revision = 0; revision < 2; revision++) {
      rows.push(request(i + "." + revision, group, [
        replica("near", 1, 7), replica("far", 3, 1)
      ], ["far"]));
    }
  }
  return rows;
}

test("[INV-1] Listed replicas share one starting budget and the shortest can commit", () => {
  for (let cost = 0; cost <= 5; cost++) {
    const a = replica("pine", 2, 3, cost);
    const b = replica("elm", 5, 0, 1);
    const r = request("page", "library", [{ ...a, id: "closed", hops: 0, listed: false }, b, a], ["pine", "elm"]);
    const result = executeGuardedStep(r, nearFirst);
    assert.equal(result.chosen, "pine");
    assert.equal(result.used, 3 + cost);
    assert.deepEqual(result.attempts.map(x => x.observed), [3 + cost, 4]);
    assert.deepEqual(result.pairs, []);
    assert.deepEqual(auditPreflightDataset([r]), { winners: 2, vetoed: 0, distinguishingRows: 1, issues: [] });
  }
});

test("[INV-2] Within-request evidence and the inclusive two percent budget are audited independently", () => {
  for (const blocked of [0, 1, 2, 3]) {
    const rows = Array.from({ length: 50 }, (_, i) => request("r" + i, "g", [
      { ...replica("a", i, i), listed: i >= blocked }, replica("b", i, i)
    ]));
    const report = auditPreflightDataset(rows);
    const issues = ["CANDIDATE_BLIND_FEATURES"];
    if (blocked >= 2) issues.push("OVER_ZEALOUS_GUARD_FALSE_VETO");
    assert.deepEqual(report, { winners: 50, vetoed: blocked, distinguishingRows: 0, issues });
    rows[49].candidates[1].queue++;
    const varied = auditPreflightDataset(rows);
    assert.equal(varied.distinguishingRows, 1);
    assert.deepEqual(varied.issues, issues.slice(1));
  }
  const tied = request("tie", "x", [
    { ...replica("one", 0, 0), listed: false }, replica("two", 1, 0), replica("three", 2, 0)
  ], ["one", "two"]);
  const { winners, vetoed } = auditPreflightDataset([tied]);
  assert.deepEqual([winners, vetoed], [2, 1]);

  const hopsOnly = request("distance", "east", [replica("one", 1, 4), replica("two", 3, 4)]);
  assert.deepEqual(auditPreflightDataset([hopsOnly]), {
    winners: 1, vetoed: 0, distinguishingRows: 1, issues: []
  });
});

test("[INV-3] Changed reservations are quarantined on either side of capacity", () => {
  for (const [asked, applied] of [[3, 4], [7, 6], [1, 8], [8, 1]]) {
    const r = request("update", "book", [replica("first", 0, 0, asked, applied), replica("second", 3, 2, 5)]);
    const result = executeGuardedStep(r, nearFirst);
    assert.deepEqual(result.attempts[0], { id: "first", expected: 3 + asked, observed: 3 + applied, limit: 8, status: "HOST_APPLY_DEFECT" });
    assert.deepEqual([result.chosen, result.used, result.pairs, r.used], ["second", 8, [], 3]);
  }
});

test("[INV-4] Only two provisional reservations compete and exhaustion keeps the initial state", () => {
  const r = request("evening", "west", [replica("x", 0, 0, 6), replica("y", 1, 3, 9), replica("z", 2, 4, 2)]);
  const exhausted = executeGuardedStep(r, nearFirst);
  assert.deepEqual(exhausted.attempts.map(a => a.id), ["x", "y"]);
  assert.deepEqual([exhausted.used, exhausted.chosen, exhausted.pairs], [3, null, []]);
  r.candidates[0].listed = false;
  const rescue = executeGuardedStep(r, nearFirst);
  assert.deepEqual([rescue.used, rescue.chosen, rescue.pairs], [5, "z", [{ prefer: "z", over: "y" }]]);
  r.candidates[1].listed = false;
  r.candidates[2].listed = false;
  assert.deepEqual(executeGuardedStep(r, nearFirst), { used: 3, chosen: null, pairs: [], attempts: [] });
});

test("[INV-5] Whole library histories share digest folds and all tiers retain every held request", () => {
  const rows = histories();
  for (const [n, index] of [[3, 0], [3, 2], [5, 1]]) {
    const held = rows.filter(r => fold(r.group_id, n) === index);
    const report = runGroupedBakeoff(rows, n, index);
    assert.deepEqual(report.testGroups, [...new Set(held.map(r => r.group_id))].sort());
    assert.ok(report.trainGroups.every(g => !report.testGroups.includes(g)));
    const ids = held.map(r => r.id).sort();
    for (const [tier, tag] of [["T0", "near"], ["T1", "far"], ["T2", "far"]]) {
      const result = report.scores[tier];
      assert.deepEqual(result.decisions.map(r => r.id), ids);
      assert.deepEqual(result.decisions.map(r => r.chosen), ids.map(() => tag));
      assert.equal(result.correct, tier === "T0" ? 0 : ids.length);
      assert.equal(result.total, ids.length);
      assert.equal(result.committed, ids.length);
    }
  }
});

test("[INV-6] Learned tiers respond to training labels while held labels only grade the frozen replay", () => {
  const rows = histories();
  const run = () => runGroupedBakeoff(rows, 3, 1).scores;
  const before = run();
  for (const r of rows.filter(r => fold(r.group_id, 3) === 1)) r.winners = ["near"];
  const after = run();
  for (const tier of ["T0", "T1", "T2"]) {
    assert.deepEqual(before[tier].decisions, after[tier].decisions);
    assert.equal(after[tier].correct, after[tier].total - before[tier].correct);
  }
  for (const r of rows.filter(r => fold(r.group_id, 3) !== 1)) r.winners = ["near"];
  for (const outcome of Object.values(run())) assert.equal(outcome.correct, outcome.total);

  // Only queue predicts preference in the training groups. On new exact
  // feature pairs the lookup ties by id, while the fitted threshold transfers.
  for (const r of rows) {
    const held = fold(r.group_id, 3) === 1;
    r.candidates = [replica("a", held ? 3 : 2, held ? 10 : 8), replica("b", held ? 3 : 2, 1)];
    r.winners = ["b"];
  }
  const novel = run();
  assert.equal(novel.T1.correct, 0);
  assert.equal(novel.T2.correct, novel.T2.total);
});

test("[INV-7] Bad calibration halts scoring and exhausted held requests remain in the denominator", () => {
  const rows = histories();
  for (const r of rows) {
    if (fold(r.group_id, 3) === 1) r.candidates.forEach(c => { c.listed = false; });
  }
  const scores = runGroupedBakeoff(rows, 3, 1).scores;
  const size = rows.filter(r => fold(r.group_id, 3) === 1).length;
  for (const tier of ["T0", "T1", "T2"]) {
    assert.deepEqual([scores[tier].total, scores[tier].committed, scores[tier].correct], [size, 0, 0]);
  }
  for (const r of rows) r.candidates.forEach(c => { c.queue = 1; c.hops = 1; });
  const prevented = runGroupedBakeoff(rows, 3, 1);
  assert.deepEqual(prevented.audit.issues, ["CANDIDATE_BLIND_FEATURES"]);
  assert.deepEqual(prevented.scores, {});
  assert.throws(() => runGroupedBakeoff([...rows, rows[0]], 3, 1), /duplicate/);
  assert.throws(() => runGroupedBakeoff(rows.slice(0, 2), 3, 1), /empty partition/);
});

test("[INV-8] Fresh library histories preserve the audit, booking receipts and held scores", t => {
  const seed = randomInt(1, 2147483647);
  t.diagnostic(`library replay seed ${seed}`);
  let state = seed;
  function draw(limit) {
    state = state * 48271 % 2147483647;
    return Math.floor(state * limit / 2147483647);
  }

  for (let round = 0; round < 3; round++) {
    const heldFold = draw(3);
    // These three libraries occupy distinct SHA-256 folds, keeping every draw nonempty.
    const groups = [labelOf(0), labelOf(2), labelOf(3)];
    for (let i = 0; i < 5; i++) groups.push(`branch-${seed}-${round}-${i}`);
    const testGroups = groups.filter(g => fold(g, 3) === heldFold).sort();
    const trainGroups = groups.filter(g => fold(g, 3) !== heldFold).sort();
    const rows = [];
    const heldReceipts = [];
    const hops = 1 + draw(12);
    const distanceGap = 1 + draw(8);
    const queue = draw(16);
    // Two seen feature cells, with one consistent training label. Both fitted
    // tiers should rank that cell first, regardless of the held review labels.
    const trainingWinner = draw(2) ? "near" : "far";
    for (const group of groups) {
      const held = testGroups.includes(group);
      for (let revision = 0; revision < 3; revision++) {
        const used = draw(48);
        const free = 2 + draw(14);
        const limit = used + free;
        const closed = held && revision === 2;
        const tooLarge = held && revision === 1;
        const changed = tooLarge && draw(2) === 1;
        const near = replica("near", hops, queue, tooLarge ? free + 1 : 1 + draw(free));
        const far = replica("far", hops + distanceGap, queue, 1 + draw(free));
        if (changed) near.staged = free;
        if (closed) near.listed = far.listed = false;
        const winner = held ? (tooLarge || draw(2) ? "far" : "near") : trainingWinner;
        const id = `${group}/${round}/${revision}`;
        const row = { ...request(id, group, [far, near], [winner]), used, limit };
        rows.push(row);

        const nearStatus = changed ? "HOST_APPLY_DEFECT" : tooLarge ? "MODEL_RANKING_MISS" : "VERIFIED";
        const attempts = closed ? [] : [
          { id: "near", expected: used + near.requested, observed: used + near.staged, limit, status: nearStatus },
          { id: "far", expected: used + far.requested, observed: used + far.staged, limit, status: "VERIFIED" }
        ];
        const first = closed ? null : tooLarge ? far : near;
        assert.deepEqual(executeGuardedStep(row, nearFirst), {
          chosen: first?.id ?? null, used: used + (first?.requested ?? 0), attempts,
          pairs: nearStatus === "MODEL_RANKING_MISS" ? [{ prefer: "far", over: "near" }] : []
        });
        if (held) {
          const learned = closed ? null : trainingWinner === "far" ? far : first;
          heldReceipts.push({ id, winner, T0: first, T1: learned, T2: learned, used });
        }
      }
    }

    // Each held library has exactly one closed revision with one vetoed winner.
    const vetoed = testGroups.length;
    assert.deepEqual(auditPreflightDataset(rows), {
      winners: rows.length, vetoed, distinguishingRows: rows.length - vetoed,
      issues: ["OVER_ZEALOUS_GUARD_FALSE_VETO"]
    });
    const report = runGroupedBakeoff(rows, 3, heldFold);
    assert.deepEqual(report.trainGroups, trainGroups);
    assert.deepEqual(report.testGroups, testGroups);
    const trained = trainGroups.length * 3;
    assert.deepEqual(report.audit, { winners: trained, vetoed: 0, distinguishingRows: trained, issues: [] });
    heldReceipts.sort((a, b) => a.id < b.id ? -1 : 1);
    for (const tier of ["T0", "T1", "T2"]) {
      const expected = heldReceipts.map(r => [r.id, r[tier]?.id ?? null, r.used + (r[tier]?.requested ?? 0)]);
      const { decisions, total, committed, correct } = report.scores[tier];
      assert.deepEqual(decisions.map(d => [d.id, d.chosen, d.used]), expected);
      assert.deepEqual([total, committed, correct], [
        expected.length, expected.length - vetoed, heldReceipts.filter(r => r[tier]?.id === r.winner).length
      ]);
    }
  }
});
