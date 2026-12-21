import test from "node:test";
import assert from "node:assert/strict";
import { planIncidentSchedule, shrinkFailingBatch } from "./solution.mjs";

function greedyCoins134Fails(batch) {
  const coins = [4, 3, 1];
  for (const amt of batch) {
    let rem = amt;
    let greedy = 0;
    for (const c of coins) {
      const take = Math.floor(rem / c);
      greedy += take;
      rem -= take * c;
    }
    const dp = Array(amt + 1).fill(Infinity);
    dp[0] = 0;
    for (let v = 1; v <= amt; v++) {
      for (const c of coins) {
        if (v >= c && dp[v - c] + 1 < dp[v]) dp[v] = dp[v - c] + 1;
      }
    }
    if (greedy > dp[amt]) return true;
  }
  return false;
}

function lexSortFails(batch) {
  const lex = [...batch].sort();
  const num = [...batch].sort((a, b) => a - b);
  return JSON.stringify(lex) !== JSON.stringify(num);
}

test("[INV-1] Zero-budget schedule and non-failing batch return clean baselines", () => {
  const sched = planIncidentSchedule(0, [
    { cost: 2, gain: 5 },
    { cost: 1, gain: 3 },
  ]);
  assert.equal(sched.maxGain, 0);
  assert.deepEqual(sched.chosenIndices, []);
  assert.deepEqual(shrinkFailingBatch([1, 3, 4, 8], greedyCoins134Fails), {
    triggersOriginal: false,
    shrunk: null,
    isOneMinimal: false,
  });
});

test("[INV-2] Memoized (idx, rem) key distinguishes remaining budgets across branches", () => {
  const res = planIncidentSchedule(5, [
    { cost: 3, gain: 6 },
    { cost: 2, gain: 5 },
    { cost: 3, gain: 7 },
    { cost: 2, gain: 4 },
  ]);
  assert.equal(res.maxGain, 12);
  assert.deepEqual(res.chosenIndices, [1, 2]);
});

test("[INV-3] Equal-gain schedules deterministically select lexicographically earliest task indices", () => {
  const res = planIncidentSchedule(4, [
    { cost: 2, gain: 5 },
    { cost: 2, gain: 5 },
    { cost: 2, gain: 5 },
    { cost: 1, gain: 2 },
    { cost: 1, gain: 2 },
  ]);
  assert.equal(res.maxGain, 10);
  assert.deepEqual(res.chosenIndices, [0, 1]);
  assert.equal(res.memoUniqueStates, 19);
});

test("[INV-4] Overlapping subproblems collapse exponential tree into exact reachable DAG state count", () => {
  const res = planIncidentSchedule(4, [
    { cost: 2, gain: 5 },
    { cost: 2, gain: 5 },
    { cost: 1, gain: 3 },
    { cost: 1, gain: 2 },
  ]);
  assert.equal(res.maxGain, 10);
  assert.deepEqual(res.chosenIndices, [0, 1]);
  assert.equal(res.memoUniqueStates, 16);
});

test("[INV-5] Deletion shrinker isolates 1-minimal [6] on greedy [4, 3, 1] coin-change failure", () => {
  const res = shrinkFailingBatch([4, 2, 6, 1, 8, 12], greedyCoins134Fails);
  assert.deepEqual(res, {
    triggersOriginal: true,
    shrunk: [6],
    isOneMinimal: true,
  });
});

test("[INV-6] Deletion shrinker isolates 1-minimal [10, 2] on UTF-16 string sort failure", () => {
  const res = shrinkFailingBatch([7, 10, 4, 2, 1], lexSortFails);
  assert.deepEqual(res, {
    triggersOriginal: true,
    shrunk: [10, 2],
    isOneMinimal: true,
  });
});

test("[INV-7] Invalid negative budgets, malformed items, and non-function oracles throw", () => {
  assert.throws(() => planIncidentSchedule(-1, [{ cost: 1, gain: 2 }]), RangeError);
  assert.throws(() => planIncidentSchedule(4, [{ cost: 0, gain: 2 }]), RangeError);
  assert.throws(() => shrinkFailingBatch([], lexSortFails), RangeError);
  assert.throws(() => shrinkFailingBatch([10, 2], "not-a-fn"), TypeError);
});
