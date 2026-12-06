// Every input record supplies its named columns. A missing SQL value is null.
// The report joins accounts.key = receipts.buyer and returns { account, receipt }.
// A null receipt in the output represents the join's missing right-hand row.
export function reportPlan(kind, predicate) {
  if (kind !== "left" && kind !== "inner") throw new Error("Unknown join kind");
  if (!["account", "receipt"].includes(predicate.side)) throw new Error("Unknown input");
  if (!["eq", "isNull"].includes(predicate.op)) throw new Error("Unknown predicate");
  return { kind, predicate, filterAt: "output" };
}

function accepts(record, predicate) {
  const value = record === null ? null : record[predicate.column];
  if (predicate.op === "isNull") return value === null;
  return value !== null && predicate.value !== null && value === predicate.value;
}

// For one WHERE predicate, place the filter at the earliest legal input.
export function optimize(plan) {
  if (plan.filterAt !== "output") return plan;
  const { kind, predicate } = plan;
  if (predicate.side === "account") {
    return { ...plan, filterAt: "account" };
  }
  if (kind === "inner" || !accepts(null, predicate)) {
    return { ...plan, kind: "inner", filterAt: "receipt" };
  }
  return plan;
}

function indexByBuyer(receipts) {
  const buyers = new Map();
  for (const receipt of receipts) {
    if (receipt.buyer === null) continue;
    if (!buyers.has(receipt.buyer)) buyers.set(receipt.buyer, []);
    buyers.get(receipt.buyer).push(receipt);
  }
  return buyers;
}

export function execute(plan, accounts, receipts) {
  const { predicate, filterAt, kind } = plan;
  const build = filterAt === "receipt" ? receipts.filter(row => accepts(row, predicate)) : receipts;
  const buyers = indexByBuyer(build);
  const result = [];
  for (const account of accounts) {
    if (filterAt === "account" && !accepts(account, predicate)) continue;
    const matches = buyers.get(account.key);
    const partners = matches ?? (kind === "left" ? [null] : []);
    for (const receipt of partners) {
      const row = { account, receipt };
      if (filterAt === "output" && !accepts(row[predicate.side], predicate)) continue;
      result.push(row);
    }
  }
  return result;
}
