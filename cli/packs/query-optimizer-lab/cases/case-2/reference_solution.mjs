// Plan a connected inner equijoin. An edge key names the same ordering at both ends.
// Each table gives a row estimate, a sequential read price and optional index read
// prices keyed by the ordering they deliver. Prices use the same work units.
function ordered(plan, key) {
  if (key === null || plan.order === key) return plan;
  const levels = Math.ceil(Math.log2(Math.max(1, plan.rows)));
  return { op: "Sort", key, input: plan, order: key, rows: plan.rows, cost: plan.cost + plan.rows * levels };
}

function outputRows(mask, tables, links) {
  let rows = 1;
  for (const [i, table] of tables.entries()) {
    if (mask & (1 << i)) rows *= table.rows;
  }
  for (const link of links) {
    if ((mask & link.ends) === link.ends) rows /= link.distinct;
  }
  return Math.ceil(rows);
}

function hashJoin(left, right, rows) {
  const work = 2 * (left.rows + right.rows);
  return { op: "HashJoin", left, right, rows, order: null, cost: left.cost + right.cost + work };
}

function mergeJoin(left, right, key, rows) {
  const a = ordered(left, key);
  const b = ordered(right, key);
  const cost = a.cost + b.cost + a.rows + b.rows;
  return { op: "MergeJoin", left: a, right: b, key, order: key, rows, cost };
}

// Grow connected subsets by one base table (left-deep plans).
export function optimize({ tables, edges, orderBy = null }) {
  if (!tables.length || tables.length > 8) throw new Error("Expected one to eight tables");
  const bits = new Map(tables.map((table, i) => [table.name, 1 << i]));
  if (bits.size !== tables.length) throw new Error("Duplicate table name");
  const links = edges.map(({ left, right, key, distinct }) => {
    if (!bits.has(left) || !bits.has(right) || left === right || !(distinct >= 1)) {
      throw new Error("Invalid join edge");
    }
    return { ends: bits.get(left) | bits.get(right), key, distinct };
  });

  const full = (1 << tables.length) - 1;
  const frontier = Array.from({ length: full + 1 }, () => new Map());
  const rowsByMask = frontier.map((_, mask) => outputRows(mask, tables, links));
  function offer(mask, plan) {
    const alternatives = frontier[mask];
    const key = plan.order;
    if (!alternatives.has(key) || alternatives.get(key).cost > plan.cost) {
      alternatives.set(key, plan);
    }
  }

  for (const { name, rows, seqCost, indexes = {} } of tables) {
    const bit = bits.get(name);
    offer(bit, { op: "SeqScan", table: name, order: null, rows, cost: seqCost });
    for (const [order, cost] of Object.entries(indexes)) {
      offer(bit, { op: "IndexScan", table: name, order, rows, cost });
    }
  }
  for (let mask = 1; mask < full; mask++) {
    for (const bit of bits.values()) {
      if (mask & bit) continue;
      const crossing = links.filter(link => (link.ends & mask) && (link.ends & bit));
      if (crossing.length === 0) continue;
      const nextMask = mask | bit;
      const rows = rowsByMask[nextMask];
      for (const left of frontier[mask].values()) {
        for (const right of frontier[bit].values()) {
          offer(nextMask, hashJoin(left, right, rows));
          for (const { key } of crossing) offer(nextMask, mergeJoin(left, right, key, rows));
        }
      }
    }
  }
  let best = null;
  for (const plan of frontier[full].values()) {
    const final = ordered(plan, orderBy);
    if (best === null || final.cost < best.cost) best = final;
  }
  if (best === null) throw new Error("Disconnected join graph");
  return best;
}
