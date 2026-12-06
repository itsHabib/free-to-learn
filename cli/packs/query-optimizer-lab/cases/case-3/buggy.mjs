// Pickup report: one to eight lists share an integer member key. Each input
// requires a known key, optionally within the inclusive interval "where".
// A row in the completed report identifies one matching slip from every list.
// Histograms contain disjoint inclusive integer bands. Each band's rows count
// excludes listed hot keys. Unlisted keys divide this residual mass evenly.
function bandsFor(table) {
  const hot = new Map(table.stats.hot);
  const [low, high] = table.where ?? [-Infinity, Infinity];
  const bands = [];
  for (const [first, last, rows] of table.stats.bands) {
    const exceptions = [...hot.keys()].filter(key => key >= first && key <= last);
    const slots = last - first + 1;
    if (slots === 0 && rows > 0) throw new RangeError("residual count has no keys");
    const cuts = [first, ...exceptions.flatMap(key => [key, key + 1]), last + 1];
    const edges = [...new Set(cuts)].sort((a, b) => a - b);
    for (let i = 1; i < edges.length; i++) {
      const start = edges[i - 1];
      if (hot.has(start)) continue;
      const lo = Math.max(start, low);
      const hi = Math.min(edges[i] - 1, high);
      if (lo <= hi) bands.push({ lo, hi, frequency: rows / slots });
    }
  }
  for (const [key, rows] of hot) {
    if (key >= low && key <= high) bands.push({ lo: key, hi: key, frequency: rows });
  }
  return bands;
}

export function estimateFilterAndJoinRows(tables) {
  if (tables.length === 0) throw new RangeError("a report needs at least one list");
  const profiles = tables.map(bandsFor);
  const cuts = profiles.flat().flatMap(band => [band.lo, band.hi + 1]);
  const edges = [...new Set(cuts)].sort((a, b) => a - b);
  let rows = 0;
  for (let i = 1; i < edges.length; i++) {
    const key = edges[i - 1];
    let combinations = 1;
    for (const profile of profiles) {
      const band = profile.find(item => item.lo <= key && key <= item.hi);
      combinations *= band?.frequency ?? 0;
    }
    rows += (edges[i] - key) * combinations;
  }
  return rows;
}

// Work units price a scan directly. Sorting n rows costs n * ceil(log2(n)).
// Joining reads each input once. Hashing adds 0.1 per build row, merging adds
// 0.2 per input row. Each live hash entry uses payload width plus 16 bytes.
// Scratch for a hash index is separate from materialized input/output storage.
function sortPlan(child) {
  const sortCost = child.rows * Math.ceil(Math.log2(Math.max(1, child.rows)));
  return { op: "sort", child, cost: child.cost + sortCost, rows: child.rows,
    width: child.width, ordered: true };
}

export function planJoinOrderWithSortOrders(tables, { budgetBytes, ordered = false }) {
  if (tables.length < 1 || tables.length > 8) throw new RangeError("use one to eight lists");
  const limit = 1 << tables.length;
  const memo = new Map();
  function offer(mask, candidate) {
    const byOrder = memo.get(mask);
    const previous = [...byOrder.values()][0];
    if (!previous || candidate.cost < previous.cost) {
      byOrder.clear();
      byOrder.set(candidate.ordered, candidate);
    }
  }
  for (let mask = 1; mask < limit; mask++) {
    memo.set(mask, new Map());
    const subset = tables.filter((_, i) => mask & (1 << i));
    const rows = estimateFilterAndJoinRows(subset);
    const width = subset.reduce((sum, table) => sum + table.rowBytes, 0);
    if (subset.length === 1) {
      const table = subset[0];
      const scan = { op: "scan", name: table.name, where: table.where, rows, width };
      offer(mask, { ...scan, ordered: false, cost: table.scanCost });
      if (table.indexCost != null) offer(mask, { ...scan, ordered: true, cost: table.indexCost });
    } else {
      // Extend each smaller subset by one list. Extra properties share a subset
      // only if its consumers can use them for the same price.
      for (let i = 0; i < tables.length; i++) {
        const bit = 1 << i;
        if (!(mask & bit)) continue;
        for (const left of memo.get(mask ^ bit).values()) {
          for (const right of memo.get(bit).values()) {
            const reads = left.rows + right.rows;
            const base = left.cost + right.cost;
            const join = { left, right, rows, width };
            if (left.ordered && right.ordered) offer(mask, { ...join, op: "merge",
              cost: base + 1.2 * reads, ordered: true });
            for (const build of ["left", "right"]) {
              const side = join[build];
              if (side.rows * 16 > budgetBytes) continue;
              offer(mask, { ...join, op: "hash", build, ordered: false,
                cost: base + reads + 0.1 * side.rows });
            }
          }
        }
      }
    }
    const unordered = memo.get(mask).get(false);
    if (unordered && mask === limit - 1 && ordered) {
      memo.get(mask).set(true, sortPlan(unordered));
    }
    if (!memo.get(mask).size) throw new Error("no affordable join");
  }
  const choices = [...memo.get(limit - 1).values()].filter(plan => !ordered || plan.ordered);
  return choices.reduce((best, next) => next.cost < best.cost ? next : best);
}

function pair(left, right) {
  return { key: left.key, slips: { ...left.slips, ...right.slips } };
}

function mergeRows(left, right) {
  const output = [];
  let i = 0;
  let j = 0;
  while (i < left.length && j < right.length) {
    if (left[i].key < right[j].key) { i++; continue; }
    if (left[i].key > right[j].key) { j++; continue; }
    const key = left[i].key;
    let end = j;
    while (end < right.length && right[end].key === key) end++;
    do {
      for (let k = j; k < end; k++) output.push(pair(left[i], right[k]));
      i++;
    } while (i < left.length && left[i].key === key);
    j = end;
  }
  return output;
}

export function executePlan(plan, inputs, budgetBytes) {
  const metrics = { peakHashBytes: 0, reoriented: 0, fallbackLoops: 0 };
  function read(node) {
    if (node.op === "scan") {
      const source = inputs[node.name];
      // The caller supplies a covering index as ascending row references.
      const data = node.ordered ? source.index : source.heap;
      const [low, high] = node.where ?? [-Infinity, Infinity];
      return data.filter(row => row.key != null && row.key >= low && row.key <= high)
        .map(row => ({ key: row.key, slips: { [node.name]: row.id } }));
    }
    if (node.op === "sort") return read(node.child).sort((a, b) => a.key - b.key);
    const left = read(node.left);
    const right = read(node.right);
    if (node.op === "merge") return mergeRows(left, right);
    const sides = { left, right };
    let build = node.build;
    let probe = build === "left" ? "right" : "left";
    const footprint = side => sides[side].length * (node[side].width + 16);
    if (footprint(build) > budgetBytes) {
      if (footprint(probe) > budgetBytes) {
        metrics.fallbackLoops++;
        const output = [];
        for (const a of left) for (const b of right) if (a.key === b.key) output.push(pair(a, b));
        return output;
      }
      [build, probe] = [probe, build];
      metrics.reoriented++;
    }
    metrics.peakHashBytes = Math.max(metrics.peakHashBytes, footprint(build));
    const index = new Map();
    for (const row of sides[build]) {
      if (!index.has(row.key)) index.set(row.key, []);
      index.get(row.key).push(row);
    }
    const output = [];
    for (const row of sides[probe]) {
      for (const match of index.get(row.key) ?? []) output.push(pair(row, match));
    }
    return output;
  }
  return { rows: read(plan), metrics };
}
