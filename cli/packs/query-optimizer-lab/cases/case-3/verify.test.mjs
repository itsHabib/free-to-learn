import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { estimateFilterAndJoinRows, planJoinOrderWithSortOrders, executePlan } from "./solution.mjs";

function list(name, keys, overrides = {}) {
  const counts = new Map();
  for (const key of keys) if (key != null) counts.set(key, (counts.get(key) ?? 0) + 1);
  return { name, rowBytes: 16, scanCost: 1, stats: { bands: [], hot: [...counts] }, ...overrides };
}

function records(keys, name) {
  const heap = keys.map((key, i) => ({ key, id: name + i }));
  return { heap, index: [...heap].sort((a, b) => a.key - b.key) };
}

function cartesian(tables, inputs) {
  let result = [{ slips: {} }];
  for (const table of tables) {
    const next = [];
    const [low, high] = table.where ?? [-Infinity, Infinity];
    for (const partial of result) for (const record of inputs[table.name].heap) {
      if (record.key == null || record.key < low || record.key > high) continue;
      if (partial.key !== undefined && record.key !== partial.key) continue;
      next.push({ key: record.key, slips: { ...partial.slips, [table.name]: record.id } });
    }
    result = next;
  }
  return result;
}

function bag(rows, tables) {
  return rows.map(row => JSON.stringify([row.key, ...tables.map(t => row.slips[t.name])])).sort();
}

function scanNames(plan) {
  if (plan.op === "scan") return [plan.name];
  if (plan.op === "sort") return scanNames(plan.child);
  return [...scanNames(plan.left), ...scanNames(plan.right)];
}

test("[INV-1] A pickup list keeps each matching slip and skips unknown members", () => {
  for (const keys of [[2, 1, 1, null], [8, 8, 3], [], [null]]) {
    const table = list("holds", keys);
    const data = { holds: records(keys, "h") };
    const plan = planJoinOrderWithSortOrders([table], { budgetBytes: 128 });
    assert.equal(plan.op, "scan");
    assert.equal(plan.rows, keys.filter(key => key != null).length);
    assert.deepEqual(executePlan(plan, data, 128).rows, cartesian([table], data));
  }
});

test("[INV-2] Residual bands and named hot keys conserve mass under range filters and joins", () => {
  // Keys 10..14 have frequencies [2,H,2,2,2]; the second list has
  // [0,3,3,3,0]. Compute the oracle one integer at a time.
  for (const hot of [0, 1, 6, 21]) for (const range of [[10,14], [11,13], [12,12], [20,25]]) {
    const left = list("holds", [], { where: range, stats: { bands: [[10, 14, 8]], hot: [[11,hot]] } });
    const right = list("cards", [], { stats: { bands: [[11,13,9]], hot: [] } });
    const expected = [2,hot,2,2,2].map((v,i) => 10+i >= range[0] && 10+i <= range[1] ? v : 0);
    assert.equal(estimateFilterAndJoinRows([left]), expected.reduce((a,b) => a+b,0));
    assert.equal(estimateFilterAndJoinRows([left,right]), 3*(expected[1]+expected[2]+expected[3]));
  }
  const large = list("issued", [], {stats: {bands: [[1,1000000000,500000000]], hot: []}});
  assert.equal(estimateFilterAndJoinRows([large,large]), 250000000);
});

test("[INV-3] A slightly dearer ordered scan can remove the final sort", () => {
  for (const n of [4, 8, 12]) {
    const keys = Array(n).fill(3);
    const tables = ["cards","holds"].map(name => list(name, keys, { indexCost: 2 }));
    const data = Object.fromEntries(tables.map(t => [t.name, records(keys, t.name)]));
    const plan = planJoinOrderWithSortOrders(tables, { budgetBytes: 4096, ordered: true });
    const unordered = planJoinOrderWithSortOrders(tables, { budgetBytes: 4096 });
    assert.equal(unordered.op, "hash");
    assert.equal(plan.op, "merge");
    assert.ok(Math.abs(plan.cost - (4 + 2.4*n)) < 0.000001);
    assert.deepEqual(bag(executePlan(plan, data, 4096).rows, tables), bag(cartesian(tables, data), tables));
  }
  const tiny = ["cards", "holds"].map(name => list(name, [7], { indexCost: 2 }));
  const onePair = planJoinOrderWithSortOrders(tiny, { budgetBytes: 128, ordered: true });
  // The two index reads and a merge cost 6.4. Sorting one output row is free.
  assert.equal(onePair.op, "sort");
  assert.equal(onePair.child.op, "hash");
  assert.equal(onePair.cost, 4.1);

  const heaps = ["cards", "holds"].map(name => list(name, [7, 7, 7, 7]));
  const sixteenPairs = planJoinOrderWithSortOrders(heaps, { budgetBytes: 128, ordered: true });
  // Each sorted heap costs 1 + 4*2. Merging the two costs another 1.2*8.
  assert.equal(sixteenPairs.op, "merge");
  assert.equal(sixteenPairs.left.op, "sort");
  assert.equal(sixteenPairs.right.op, "sort");
  assert.equal(sixteenPairs.cost, 27.6);
});

test("[INV-4] The affordable hash build can have more rows and fewer bytes", () => {
  for (const width of [80, 144, 320]) {
    const keys = {holds: [1,2,1], cards: [2,3,2,1,1]};
    const tables = [list("holds", keys.holds, {rowBytes: width}), list("cards", keys.cards, {rowBytes: 8})];
    const data = Object.fromEntries(tables.map(t => [t.name, records(keys[t.name], t.name)]));
    const plan = planJoinOrderWithSortOrders(tables, {budgetBytes: 120});
    assert.equal(plan.op, "hash");
    assert.equal(plan[plan.build].name, "cards");
    const result = executePlan(plan, data, 120);
    assert.equal(result.metrics.peakHashBytes, 120);
    assert.equal(result.metrics.reoriented, 0);
    assert.deepEqual(bag(result.rows, tables), bag(cartesian(tables, data), tables));
  }
  const tables = ["cards", "holds"].map(name => list(name, [1, 2], { indexCost: 2 }));
  const noHashSpace = planJoinOrderWithSortOrders(tables, { budgetBytes: 0, ordered: false });
  assert.equal(noHashSpace.op, "merge");
});

test("[INV-5] A stale estimate never forces a hash index over its byte limit", () => {
  const tables = [list("small", [1,2]), list("other", [2,2,3])];
  const plan = planJoinOrderWithSortOrders(tables, {budgetBytes: 96});
  assert.equal(plan[plan.build].name, "small");
  for (const size of [3,4,5]) {
    const inputs = {small: records([1,2,2,2,3,4], "s"), other: records(Array(size).fill(2), "o")};
    const actual = executePlan(plan, inputs, 96);
    assert.equal(actual.metrics.peakHashBytes, size === 3 ? 96 : 0);
    assert.equal(actual.metrics.reoriented, size === 3 ? 1 : 0);
    assert.equal(actual.metrics.fallbackLoops, size === 3 ? 0 : 1);
    assert.deepEqual(bag(actual.rows, tables), bag(cartesian(tables, inputs), tables));
  }
});

test("[INV-6] Three lists keep ordered intermediates and every qualifying slip combination", () => {
  for (let seed = 1; seed <= 7; seed++) {
    const data = {};
    const tables = ["holds","cards","slots"].map((name, j) => {
      const keys = Array.from({length: 12+j}, (_, i) => i%5 === 0 ? null : (i*seed+j)%4);
      data[name] = records(keys, name);
      return list(name, keys, { where: [1,3], indexCost: 1.5 });
    });
    const expected = cartesian(tables, data);
    const plan = planJoinOrderWithSortOrders(tables, {budgetBytes: 0, ordered: true});
    if (expected.length > 0) {
      assert.equal(plan.op, "merge");
      assert.equal(plan.left.op, "merge");
    }
    assert.equal(plan.rows, expected.length);
    const actual = executePlan(plan, data, 0);
    assert.deepEqual(actual.rows.map(row => row.key), expected.map(row => row.key).sort((a,b) => a-b));
    assert.deepEqual(bag(actual.rows, tables), bag(expected, tables));
  }
  const tables = [
    list("holds", [1, 1, 1, 1, 1]),
    list("cards", [1, 1, 1, 1, 1]),
    list("slots", [1, 2, 3, 4, 5])
  ];
  const plan = planJoinOrderWithSortOrders(tables, { budgetBytes: 4096, ordered: false });
  assert.deepEqual(scanNames(plan).sort(), ["cards", "holds", "slots"]);
  // Joining slots first leaves five pairs. Three scans + two (10 + 0.5) joins.
  assert.equal(plan.cost, 24);
});

test("[INV-7] A costlier two-list order pays for itself at the third list", () => {
  for (const count of [3, 4, 6]) {
    const tables = ["holds","cards","slots"].map(name =>
      list(name, Array(count).fill(7), { indexCost: 2 }));
    const budgetBytes = 10000;
    const cheapPrefix = planJoinOrderWithSortOrders(tables.slice(0, 2), {budgetBytes});
    const complete = planJoinOrderWithSortOrders(tables, {budgetBytes, ordered: true});
    assert.equal(cheapPrefix.op, "hash");
    assert.equal(complete.op, "merge");
    assert.equal(complete.left.op, "merge");
    assert.ok(complete.left.cost > cheapPrefix.cost);
    // Three ordered scans; merge the first two lists, then read their
    // cross-product and the third list. The final merge supplies export order.
    const expected = 6 + 1.2 * (2*count + count*count + count);
    assert.ok(Math.abs(complete.cost - expected) < 0.000001);
  }
});

// Price all left-deep join orders from the last input back to the first.
// Count rows directly from the slips. Costs are in tenths of a work unit.
function optimalCosts(tables, inputs, budgetBytes) {
  const memo = new Map();
  function price(subset) {
    const key = subset.map(table => table.name).join(",");
    if (memo.has(key)) return memo.get(key);
    const rows = cartesian(subset, inputs).length;
    const width = subset.reduce((total, table) => total + table.rowBytes, 0);
    let unordered = Infinity;
    let ordered = Infinity;
    if (subset.length === 1) {
      unordered = 10 * subset[0].scanCost;
      ordered = 10 * (subset[0].indexCost ?? Infinity);
    } else {
      for (const last of subset) {
        const left = price(subset.filter(table => table !== last));
        const right = price([last]);
        const reads = left.rows + right.rows;
        ordered = Math.min(ordered, left.ordered + right.ordered + 12 * reads);
        for (const build of [left, right]) {
          if (build.bytes <= budgetBytes) {
            unordered = Math.min(unordered, left.any + right.any + 10 * reads + build.rows);
          }
        }
      }
    }
    const sort = 10 * rows * Math.ceil(Math.log2(Math.max(1, rows)));
    ordered = Math.min(ordered, unordered + sort);
    const result = { rows, bytes: rows * (width + 16), any: Math.min(ordered, unordered), ordered };
    memo.set(key, result);
    return result;
  }
  return price(tables);
}

test("[INV-8] Every reported cost matches the least cost for the requested order and budget", t => {
  const seed = crypto.randomInt(1, 0x7fffffff);
  let state = seed;
  function draw(limit) {
    state = state * 48271 % 0x7fffffff;
    return state % limit;
  }
  try {
    for (let query = 0; query < 9; query++) {
      const inputs = {};
      const names = ["holds", "cards", "slots", "tickets"].slice(0, 2 + query % 3);
      const tables = names.map(name => {
        const keys = [1, ...Array.from({ length: 1 + draw(5) }, () => draw(5))];
        inputs[name] = records(keys, name);
        const table = list(name, keys, { rowBytes: 1 + draw(64), scanCost: 1 + draw(7),
          where: [draw(2), 2 + draw(3)] });
        if (draw(2)) table.indexCost = 1 + draw(10);
        return table;
      });
      const expectedRows = cartesian(tables, inputs);
      for (const budgetBytes of [0, 32 + draw(200), 4096]) {
        const optimum = optimalCosts(tables, inputs, budgetBytes);
        for (const ordered of [false, true]) {
          const plan = planJoinOrderWithSortOrders(tables, { budgetBytes, ordered });
          const expectedCost = (ordered ? optimum.ordered : optimum.any) / 10;
          assert.ok(Math.abs(plan.cost - expectedCost) < 1e-9,
            `query=${query} budget=${budgetBytes} ordered=${ordered}: got ${plan.cost}, expected ${expectedCost}`);
          assert.deepEqual(scanNames(plan).sort(), [...names].sort());
          assert.equal(plan.rows, expectedRows.length);
          const actual = executePlan(plan, inputs, budgetBytes);
          assert.equal(actual.metrics.reoriented, 0);
          assert.equal(actual.metrics.fallbackLoops, 0);
          assert.deepEqual(bag(actual.rows, tables), bag(expectedRows, tables));
          if (ordered) assert.deepEqual(actual.rows.map(row => row.key),
            expectedRows.map(row => row.key).sort((a, b) => a - b));
        }
      }
    }
  } catch (error) {
    t.diagnostic(`seed=${seed}`);
    throw error;
  }
});
