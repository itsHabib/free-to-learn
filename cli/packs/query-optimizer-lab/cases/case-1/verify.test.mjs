import test from "node:test";
import assert from "node:assert/strict";
import { execute, optimize, reportPlan } from "./solution.mjs";

const accounts = [
  { name: "Ada", key: 101, region: "east" },
  { name: "Bo", key: 102, region: "west" },
  { name: "Cy", key: 103, region: "west" },
  { name: "Dee", key: null, region: "west" }
];
const receipts = [
  { id: 16, buyer: 101, paidAt: "Friday" },
  { id: 17, buyer: 102, paidAt: null },
  { id: 18, buyer: 102, paidAt: null },
  { id: 19, buyer: 102, paidAt: "Friday" },
  { id: 20, buyer: null, paidAt: null }
];
const undated = { side: "receipt", column: "paidAt", op: "isNull" };

function pairs(plan, left = accounts, right = receipts) {
  return execute(plan, left, right)
    .map(({ account, receipt }) => [account.name, receipt?.id ?? null])
    .sort(([a, i], [b, j]) => a.localeCompare(b) || (i ?? -1) - (j ?? -1));
}

test("[INV-1] An inner join pushes the receipt filter down and returns both qualifying receipts", () => {
  const planned = optimize(reportPlan("inner", undated));
  assert.equal(planned.filterAt, "receipt");
  assert.deepEqual(pairs(planned), [["Bo", 17], ["Bo", 18]]);
});

test("[INV-2] The optimized left join preserves all four qualifying account and receipt pairs", () => {
  const original = reportPlan("left", undated);
  const expected = [["Bo", 17], ["Bo", 18], ["Cy", null], ["Dee", null]];
  assert.deepEqual(pairs(original), expected);
  assert.deepEqual(pairs(optimize(original)), expected);
});

test("[INV-3] A missing account key preserves the account and never matches an unassigned receipt", () => {
  const plan = optimize(reportPlan("left", undated));
  assert.deepEqual(pairs(plan, [accounts[3]], [receipts[4]]), [["Dee", null]]);
});

test("[INV-4] Account filters and receipt equality still move to their respective inputs", () => {
  const west = optimize(reportPlan("left", { side: "account", column: "region", op: "eq", value: "west" }));
  assert.equal(west.filterAt, "account");
  assert.equal(west.kind, "left");
  assert.deepEqual(pairs(west), [["Bo", 17], ["Bo", 18], ["Bo", 19], ["Cy", null], ["Dee", null]]);

  const paid = { side: "receipt", column: "paidAt", op: "eq", value: "Friday" };
  const friday = optimize(reportPlan("left", paid));
  assert.equal(friday.filterAt, "receipt");
  assert.equal(friday.kind, "inner");
  assert.deepEqual(pairs(friday), [["Ada", 16], ["Bo", 19]]);
  assert.deepEqual(pairs(optimize(reportPlan("left", { ...paid, value: null }))), []);
});
