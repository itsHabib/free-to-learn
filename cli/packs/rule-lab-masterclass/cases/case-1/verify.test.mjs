import test from "node:test";
import assert from "node:assert/strict";
import { chooseReservation } from "./solution.mjs";

const pool = { used: 6, limit: 10, region: "east", stepIndex: 14 };
const offer = (id, slots, score, region = "east") => ({ id, slots, score, region });

test("[INV-1] A faithful over-cap request yields one repair pair after a verified rescue", () => {
  const board = [offer("small", 2, 70), offer("large", 7, 90), offer("remote", 1, 99, "west")];
  const visited = [];
  const result = chooseReservation(pool, board, candidate => {
    visited.push(candidate.id);
    return candidate.slots;
  });
  assert.deepEqual(visited, ["large", "small"]);
  assert.deepEqual(result, {
    selected: "small", used: 8,
    rejections: [{ id: "large", origin: "MODEL_RANKING_MISS",
      diff: { constraint_id: "POOL_CAPACITY", observed: 13, limit: 10, step_index: 14 } }],
    trainingPairs: [{ rejected: "large", preferred: "small" }]
  });
});

test("[INV-2] Two different totals above capacity preserve the host discrepancy in the ledger", () => {
  const result = chooseReservation(pool, [offer("bulk", 6, 95), offer("small", 2, 80)],
    candidate => candidate.id === "bulk" ? 8 : candidate.slots);
  assert.equal(result.selected, "small");
  assert.deepEqual(result.rejections, [{ id: "bulk", origin: "HOST_APPLY_DEFECT",
    diff: { constraint_id: "STAGED_TOTAL_EQUALS_REQUEST", observed: 14, limit: 12, step_index: 14 } }]);
  assert.deepEqual(result.trainingPairs, []);
});

test("[INV-3] A changed request that still fits cannot consume slots", () => {
  const board = [offer("exact", 4, 75), offer("trimmed", 3, 80)];
  const result = chooseReservation(pool, board, c => c.id === "trimmed" ? 1 : c.slots);
  assert.equal(result.selected, "exact");
  assert.equal(result.used, 10);
  assert.deepEqual(result.rejections[0].diff,
    { constraint_id: "STAGED_TOTAL_EQUALS_REQUEST", observed: 7, limit: 9, step_index: 14 });
  assert.deepEqual(result.trainingPairs, []);
});

test("[INV-4] A mixed failure chain pairs the verified winner only with faithful ranking misses", () => {
  const board = [offer("A", 2, 4), offer("B", 5, 3), offer("C", 8, 2), offer("D", 1, 1)];
  const result = chooseReservation(pool, board, c => ({ A: 6, C: 9 }[c.id] ?? c.slots));
  assert.equal(result.selected, "D");
  assert.equal(result.used, 7);
  assert.deepEqual(result.rejections.map(r => r.origin),
    ["HOST_APPLY_DEFECT", "MODEL_RANKING_MISS", "HOST_APPLY_DEFECT"]);
  assert.deepEqual(result.trainingPairs, [{ rejected: "B", preferred: "D" }]);
});

test("[INV-5] An exhausted shortlist keeps the starting reservation and emits no preference", () => {
  const result = chooseReservation(pool, [offer("bad", 8, 90), offer("also-bad", 6, 70)]);
  assert.equal(result.selected, null);
  assert.equal(result.used, pool.used);
  assert.deepEqual(result.rejections, [
    { id: "bad", origin: "MODEL_RANKING_MISS",
      diff: { constraint_id: "POOL_CAPACITY", observed: 14, limit: 10, step_index: 14 } },
    { id: "also-bad", origin: "MODEL_RANKING_MISS",
      diff: { constraint_id: "POOL_CAPACITY", observed: 12, limit: 10, step_index: 14 } }
  ]);
  assert.deepEqual(result.trainingPairs, []);
});

test("[INV-6] Invalid pool state, eligible offers and staged counts are rejected", () => {
  const valid = offer("small", 2, 70);
  for (const change of [{ used: -1 }, { used: 11 }, { limit: 10.5 }, { stepIndex: -1 }]) {
    assert.throws(() => chooseReservation({ ...pool, ...change }, [valid]), RangeError);
  }
  for (const offers of [[valid, { ...valid }], [{ ...valid, id: "" }], [{ ...valid, score: NaN }]]) {
    assert.throws(() => chooseReservation(pool, offers), TypeError);
  }
  for (const invalidCount of [-1, 2.5, Number.MAX_SAFE_INTEGER]) {
    assert.throws(() => chooseReservation(pool, [{ ...valid, slots: invalidCount }]), RangeError);
    assert.throws(() => chooseReservation(pool, [valid], () => invalidCount), RangeError);
  }
});
