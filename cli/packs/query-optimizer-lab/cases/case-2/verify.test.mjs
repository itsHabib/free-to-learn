import test from "node:test";
import assert from "node:assert/strict";
import { optimize } from "./solution.mjs";

const extracts = {
  tables: [
    { name: "receipts", rows: 16, seqCost: 2 },
    { name: "visits", rows: 16, seqCost: 2 }
  ],
  edges: [{ left: "receipts", right: "visits", key: "account", distinct: 1 }]
};

function assertIndexMerge(plan, key, names) {
  assert.equal(plan.op, "MergeJoin");
  assert.equal(plan.key, key);
  assert.equal(plan.order, key);
  const inputs = [plan.left, plan.right];
  for (const input of inputs) {
    assert.equal(input.op, "IndexScan");
    assert.equal(input.order, key);
  }
  assert.deepEqual(inputs.map(input => input.table).sort(), [...names].sort());
}

// The base input may appear on either side of a three-table join.
function splitTopJoin(plan) {
  assert.ok(plan.left && plan.right, "the last join must have two inputs");
  const inputs = [plan.left, plan.right];
  const base = inputs.find(input => input.table !== undefined);
  assert.ok(base, "the last join must include a base scan");
  return [base, inputs.find(input => input !== base)];
}

test("[INV-1] The unordered extracts use a 68-unit hash join and produce 256 estimated rows", () => {
  const best = optimize(extracts);
  assert.equal(best.op, "HashJoin");
  assert.equal(best.cost, 2 + 2 + 2 * (16 + 16));
  assert.equal(best.rows, 256);
  assert.equal(best.order, null);
});

test("[INV-2] The cheapest plan that delivers account order fits the export budget", () => {
  const best = optimize({ ...extracts, orderBy: "account" });
  assert.equal(best.cost, 2 + 2 + 2 * (16 * 4) + 32);
  assert.equal(best.rows, 256);
  assert.equal(best.order, "account");
  assert.equal(best.op, "MergeJoin");
  for (const child of [best.left, best.right]) {
    assert.equal(child.op, "Sort");
    assert.equal(child.key, "account");
  }

  // Here a hash join followed by a result sort beats sorting both large inputs.
  const tables = extracts.tables.map(table => ({ ...table, rows: 1024 }));
  const edges = [{ ...extracts.edges[0], distinct: 1024 }];
  for (const orderBy of ["account", "postedAt"]) {
    const sorted = optimize({ tables, edges, orderBy });
    assert.equal(sorted.op, "Sort");
    assert.equal(sorted.key, orderBy);
    assert.equal(sorted.order, orderBy);
    assert.equal(sorted.rows, 1024);
    assert.equal(sorted.cost, 2 + 2 + 2 * (1024 + 1024) + 1024 * 10);
    const join = sorted.input;
    assert.equal(join.op, "HashJoin");
    assert.equal(join.left.op, "SeqScan");
    assert.equal(join.right.op, "SeqScan");
    assert.deepEqual([join.left.table, join.right.table].sort(), ["receipts", "visits"]);
  }
});

test("[INV-3] Ordered index inputs can win even when the report requests no final order", () => {
  const tables = ["receipts", "visits"].map(name => ({
    name, rows: 32, seqCost: 5, indexes: { account: 6 }
  }));
  const best = optimize({ tables, edges: [{ ...extracts.edges[0], distinct: 32 }] });
  assert.equal(best.cost, 6 + 6 + 32 + 32);
  assert.equal(best.op, "MergeJoin");
  assert.equal(best.left.op, "IndexScan");
  assert.equal(best.right.op, "IndexScan");
  assert.equal(best.order, "account");
});

test("[INV-4] Three-table plans price each requested key independently of table declaration order", () => {
  const tables = [
    { name: "accounts", rows: 32, seqCost: 5, indexes: { account: 6 } },
    { name: "receipts", rows: 32, seqCost: 5, indexes: { account: 6, receipt: 6 } },
    { name: "lines", rows: 32, seqCost: 5, indexes: { receipt: 6 } }
  ];
  const edges = [
    { left: "accounts", right: "receipts", key: "account", distinct: 32 },
    { left: "receipts", right: "lines", key: "receipt", distinct: 32 }
  ];
  for (const layout of [tables, [...tables].reverse()]) {
    // Each join returns 32 rows. For an ordered report one intermediate changes key.
    // An unordered report can finish with a hash join after the first index merge.
    for (const [orderBy, cost] of [["account", 306], ["receipt", 306], [null, 209]]) {
      const best = optimize({ tables: layout, edges, orderBy });
      assert.equal(best.rows, 32);
      assert.equal(best.cost, cost);
      assert.equal(best.order, orderBy);
      const [base, intermediate] = splitTopJoin(best);
      assert.ok(["accounts", "lines"].includes(base.table));
      const remaining = tables.filter(table => table.name !== base.table).map(table => table.name);
      const innerKey = base.table === "accounts" ? "receipt" : "account";
      if (orderBy === null) {
        assert.equal(best.op, "HashJoin");
        assert.equal(base.op, "SeqScan");
        assertIndexMerge(intermediate, innerKey, remaining);
      } else {
        assert.equal(best.op, "MergeJoin");
        assert.equal(best.key, orderBy);
        assert.equal(base.op, "IndexScan");
        assert.equal(base.order, orderBy);
        assert.equal(base.table, orderBy === "account" ? "accounts" : "lines");
        assert.equal(intermediate.op, "Sort");
        assert.equal(intermediate.key, orderBy);
        assertIndexMerge(intermediate.input, innerKey, remaining);
      }
    }
  }
});

test("[INV-5] The cheapest completed three-way join can use a costlier ordered intermediate", () => {
  const tables = [
    { name: "accounts", rows: 64, seqCost: 1, indexes: { account: 200 } },
    { name: "receipts", rows: 64, seqCost: 1, indexes: { account: 200 } },
    { name: "visits", rows: 64, seqCost: 1, indexes: { account: 1 } },
  ];
  const edges = [
    { left: "accounts", right: "receipts", key: "account", distinct: 64 },
    { left: "receipts", right: "visits", key: "account", distinct: 64 },
  ];
  for (const layout of [tables, [...tables].reverse()]) {
    const best = optimize({ tables: layout, edges, orderBy: "account" });
    assert.equal(best.cost, 200 + 200 + 1 + 2 * (64 + 64));
    assert.equal(best.rows, 64);
    assert.equal(best.op, "MergeJoin");
    assert.equal(best.key, "account");
    assert.equal(best.order, "account");
    const [base, inner] = splitTopJoin(best);
    assert.equal(base.op, "IndexScan");
    assert.equal(base.order, "account");
    assert.ok(["accounts", "visits"].includes(base.table));
    const names = tables.filter(table => table.name !== base.table).map(table => table.name);
    assertIndexMerge(inner, "account", names);
  }
});
