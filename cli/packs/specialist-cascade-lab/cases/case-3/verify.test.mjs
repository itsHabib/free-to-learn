import test from "node:test";
import assert from "node:assert/strict";
import { randomInt } from "node:crypto";
import {
  calibrateMargin, preMaskCandidates, routeCascadeDecision, verifyAndBudgetBatch
} from "./solution.mjs";

const lane = (id, free, open = true) => ({ id, free, open });
const parcel = (id, minimum, measured, scores = { red: 50, blue: 50 }) =>
  ({ id, minimum, measured, scores });
const ticket = (id, tier, lane) => ({ id, tier, lane });

test("[INV-1] A decisive score issues one measured ticket and leaves the planner idle", () => {
  const initial = [lane("red", 9), lane("blue", 6)];
  let attempts = 0;
  const out = verifyAndBudgetBatch(initial, [parcel("p1", 2, 4, { red: 83, blue: 25 })],
    20, 2, () => { attempts++; return "blue"; });
  assert.deepEqual(out, {
    tickets: [ticket("p1", "local", "red")], lanes: [lane("red", 5), lane("blue", 6)], calls: 0
  });
  assert.equal(attempts, 0);
  assert.equal(initial[0].free, 9);
});

test("[INV-2] Every mask keeps exactly the open lanes with room for the minimum", () => {
  for (let min = 1; min <= 7; min++) {
    const initial = [lane("oak", min - 1), lane("ash", min, false),
      lane("elm", min), lane("fir", min + 4), lane("bay", 0, false)];
    for (let rotate = 0; rotate < initial.length; rotate++) {
      const input = [...initial.slice(rotate), ...initial.slice(0, rotate)];
      assert.deepEqual(preMaskCandidates(input, min),
        input.map(x => x.id).filter(id => id === "elm" || id === "fir"));
    }
  }
});

test("[INV-3] Calibration maximizes observed coverage under a tied-group error limit", () => {
  for (let shift = 0; shift < 19; shift++) {
    const rows = Array.from({ length: 45 }, (_, i) => ({
      margin: ((i * 11 + shift) % 8) * 10, agreed: (i * 3 + shift) % 11 > 2
    }));
    for (const rate of [0, 20, 25, 33, 100]) {
      for (const floor of [1, 12, 46]) {
        // Enumerate all observed thresholds and directly count the selected rows.
        const gaps = [...new Set(rows.map(x => x.margin))].filter(x => x > 0).sort((a, b) => a - b);
        const widest = gaps.find(gap => {
          const selected = rows.filter(x => x.margin >= gap);
          return selected.length >= floor &&
            100 * selected.filter(x => !x.agreed).length <= rate * selected.length;
        });
        assert.equal(calibrateMargin(rows, rate, floor), widest ?? null);
      }
    }
  }
});

test("[INV-4] The eligible runner-up sets the gap and the cutoff includes equality", () => {
  for (const threshold of [1, 12, 30, 75]) {
    for (const gap of [0, threshold - 1, threshold, threshold + 1]) {
      for (const [first, second] of [["red", "blue"], ["blue", "red"]]) {
        const scores = { closed: 100, [first]: 12 + gap, [second]: 12 };
        const expected = gap >= threshold ? { tier: "local", lane: first } : { tier: "cloud", lane: null };
        assert.deepEqual(routeCascadeDecision(["blue", "red"], scores, threshold), expected);
      }
    }
  }
  assert.deepEqual(routeCascadeDecision(["a", "b"], { a: 99 }, 5), { tier: "cloud", lane: null });
  assert.deepEqual(routeCascadeDecision(["a", "b"], null, 5), { tier: "cloud", lane: null });
  assert.deepEqual(routeCascadeDecision(["x"], {}, null), { tier: "forced", lane: "x" });
  assert.deepEqual(routeCascadeDecision([], {}, null), { tier: "hold", lane: null });
  assert.deepEqual(routeCascadeDecision(["a", "b"], { a: 100, b: 0 }, null), { tier: "cloud", lane: null });
  for (const cutoff of [0, 3.5, 101]) {
    assert.deepEqual(routeCascadeDecision(["a", "b"], { a: 100, b: 0 }, cutoff), { tier: "cloud", lane: null });
  }
  for (const scores of [{ a: -1, b: 100 }, { a: 101, b: 0 }, { a: 98.5, b: 0 },
    Object.assign(Object.create({ a: 100 }), { b: 0 })]) {
    assert.deepEqual(routeCascadeDecision(["a", "b"], scores, 5), { tier: "cloud", lane: null });
  }
});

test("[INV-5] A measured veto can hand the untouched parcel to a verified alternate", () => {
  for (let size = 3; size <= 10; size++) {
    const initial = [lane("red", size - 1), lane("blue", size), lane("green", 30, false)];
    const calls = [];
    const out = verifyAndBudgetBatch(initial,
      [parcel("p1", 2, size, { red: 91, blue: 50, green: 100 })], 20, 1, (id, ids) => {
        calls.push([id, [...ids]]);
        return ids[0];
      });
    assert.deepEqual(calls, [["p1", ["blue"]]]);
    assert.deepEqual(out, { tickets: [ticket("p1", "cloud", "blue")],
      lanes: [lane("red", size - 1), lane("blue", 0), lane("green", 30, false)], calls: 1 });
  }
});

test("[INV-6] Unusable replies and failed calls each consume one permit", () => {
  for (let allowance = 0; allowance <= 5; allowance++) {
    const initial = [lane("red", 6), lane("blue", 6)];
    const jobs = Array.from({ length: 7 }, (_, i) => parcel(i, 2, 3));
    let attempts = 0;
    const out = verifyAndBudgetBatch(initial, jobs, 10, allowance, (id, ids) => {
      attempts++;
      ids.push("extra");
      if (id % 2 === 0) throw new Error("planner unavailable");
      return "extra";
    });
    assert.equal(attempts, allowance);
    assert.deepEqual(out, { tickets: jobs.map(job => ticket(job.id, "hold", null)), lanes: initial, calls: allowance });
  }
});

test("[INV-7] Batch replay carries committed loads through forced choices and holds", () => {
  for (let scale = 1; scale <= 6; scale++) {
    const jobs = [parcel("a", scale, 2 * scale), parcel("b", scale, 5 * scale),
      parcel("c", 2 * scale, 2 * scale), parcel("d", scale, scale)];
    const initial = [lane("red", 2 * scale), lane("blue", 2 * scale)];
    const out = verifyAndBudgetBatch(initial, jobs, 20, 1, () => "red");
    assert.deepEqual(out, { tickets: [ticket("a", "cloud", "red"), ticket("b", "hold", null),
      ticket("c", "forced", "blue"), ticket("d", "hold", null)],
      lanes: [lane("red", 0), lane("blue", 0)], calls: 1 });
  }
});

test("[INV-8] Cloud tickets obey the same scale and capacity bounds as local tickets", () => {
  for (const measured of [1, 2.5, 8]) {
    const initial = [lane("red", 7), lane("blue", 6)];
    const out = verifyAndBudgetBatch(initial, [parcel("x", 2, measured)], 10, 1, () => "red");
    assert.deepEqual(out, { tickets: [ticket("x", "hold", null)], lanes: initial, calls: 1 });
  }
});

test("[INV-9] A frozen calibration cutoff governs the next shift's call ledger", () => {
  const history = [
    { margin: 30, agreed: true }, { margin: 30, agreed: true },
    { margin: 12, agreed: false }, { margin: 12, agreed: true }
  ];
  const jobs = [
    parcel("a", 2, 2, { red: 62, blue: 50 }), parcel("b", 2, 2, { red: 20, blue: 50 })
  ];
  for (const limit of [0, 25]) {
    const cutoff = calibrateMargin(history, limit, 2);
    const out = verifyAndBudgetBatch([lane("red", 10), lane("blue", 10)],
      jobs, cutoff, 1, () => "blue");
    const expected = limit === 0
      ? { tickets: [ticket("a", "cloud", "blue"), ticket("b", "local", "blue")],
          lanes: [lane("red", 10), lane("blue", 6)], calls: 1 }
      : { tickets: [ticket("a", "local", "red"), ticket("b", "local", "blue")],
          lanes: [lane("red", 8), lane("blue", 8)], calls: 0 };
    assert.deepEqual(out, expected);
  }
});

test("[INV-10] Invalid calibration, manifest, lane and budget inputs raise RangeError", () => {
  const unsafe = Number.MAX_SAFE_INTEGER + 1;
  for (const rate of [-1, 101, 0.5]) {
    assert.throws(() => calibrateMargin([], rate, 1), RangeError);
  }
  for (const minimum of [0, 1.5, unsafe]) {
    assert.throws(() => calibrateMargin([], 0, minimum), RangeError);
    assert.throws(() => preMaskCandidates([], minimum), RangeError);
  }
  for (const margin of [-1, 101, 0.5]) {
    assert.throws(() => calibrateMargin([{ margin, agreed: true }], 0, 1), RangeError);
  }
  assert.throws(() => calibrateMargin([{ margin: 10, agreed: 1 }], 0, 1), RangeError);

  for (const allowance of [-1, 1.5, unsafe]) {
    assert.throws(() => verifyAndBudgetBatch([], [], 10, allowance, () => null), RangeError);
  }
  for (const initial of [
    [lane("a", 2), lane("a", 3)], [lane("", 2)], [lane(4, 2)], [lane("a", 2, 1)],
    [lane("a", -1)], [lane("a", 1.5)], [lane("a", unsafe)]
  ]) {
    assert.throws(() => verifyAndBudgetBatch(initial, [], 10, 0, () => null), RangeError);
  }
});

test("[INV-11] A fresh batch spends its call allowance and verifies each alternate against the scale", t => {
  const seed = randomInt(2 ** 32);
  t.diagnostic(`Random batch seed: ${seed}`);
  let state = seed;
  function below(limit) {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return Math.floor((state / 2 ** 32) * limit);
  }

  for (let batch = 0; batch < 8; batch++) {
    const [small, large] = below(2) ? ["blue", "red"] : ["red", "blue"];
    const smallFree = 1 + below(12);
    const localLoad = 1 + below(9);
    const alternateLoad = smallFree + 1 + below(10);
    const allowance = 2 + below(4);
    const cutoff = 1 + below(40);
    const lowScore = 10 + below(40);
    const decisive = { [small]: lowScore + cutoff, [large]: lowScore, closed: 100 };
    let largeFree = (allowance + 1) * smallFree + 1;
    const initial = [lane(small, smallFree + localLoad), lane(large, largeFree + alternateLoad)];
    if (below(2)) initial.reverse();
    const openIds = initial.map(l => l.id);
    initial.push(lane("closed", 200, false));

    // The first ticket leaves too little room on its lane for the second parcel.
    const jobs = [parcel("local", 1, localLoad, decisive), parcel("veto", 1, alternateLoad, decisive)];
    const tickets = [ticket("local", "local", small), ticket("veto", "cloud", large)];
    const replies = new Map([["veto", large]]);
    const expectedTrace = [["veto", [large]]];
    for (let i = 0; i < allowance + 1; i++) {
      const id = `tie-${i}`;
      const weight = 1 + below(smallFree);
      jobs.push(parcel(id, 1, weight));
      const reply = [large, "closed", "timeout"][below(3)];
      replies.set(id, reply);
      // The veto spent the first permit. Each later request spends one, even on failure.
      if (i < allowance - 1) {
        expectedTrace.push([id, openIds]);
        if (reply === large) {
          largeFree -= weight;
          tickets.push(ticket(id, "cloud", large));
          continue;
        }
      }
      tickets.push(ticket(id, "hold", null));
    }

    // Only the large lane can take this minimum. Use every remaining pound there.
    jobs.push(parcel("last", smallFree + 1, largeFree), parcel("over", smallFree + 1, smallFree + 1));
    tickets.push(ticket("last", "forced", large), ticket("over", "hold", null));
    const lanes = openIds.map(id => lane(id, id === small ? smallFree : 0)).concat(lane("closed", 200, false));
    const trace = [];
    const result = verifyAndBudgetBatch(initial, jobs, cutoff, allowance, (id, ids) => {
      trace.push([id, [...ids]]);
      const reply = replies.get(id);
      if (reply === "timeout") throw new Error("planner timed out");
      return reply;
    });
    assert.deepEqual(trace, expectedTrace);
    assert.deepEqual(result, { tickets, lanes, calls: allowance });
  }
});
