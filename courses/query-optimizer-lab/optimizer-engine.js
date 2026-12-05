// optimizer-engine.js — a small, honest cost-based query optimizer model.
// Pure functions, no DOM. Costs are in "page units": one sequential page read = 1.
export const COST = { seqPage: 1, randomPage: 4, cpuRow: 0.01, rowsPerPage: 20, hashRow: 0.02, sortRowLog: 0.005, probeReads: 5 };
// probeReads: random page reads per index probe (four B+tree levels plus one heap page; nothing cached).
export const pagesOf = (rows, rowsPerPage = COST.rowsPerPage) => Math.max(1, Math.ceil(rows / rowsPerPage));

// ---------- Lesson 1: independence vs correlation ----------
// preds: [{ col, sel }]. Independence multiplies. Correlated stats (a functional dependency
// col_a -> col_b, or a multi-column MCV list) make the narrowest predicate carry the row count.
export function estimateRows(rows, preds, mode = 'independent') {
  if (preds.length === 0) return rows;
  const sels = preds.map((p) => p.sel);
  const sel = mode === 'correlated' ? Math.min(...sels) : sels.reduce((a, b) => a * b, 1);
  return Math.round(rows * sel);
}
export const actualRowsCorrelated = (rows, preds) => Math.round(rows * Math.min(...preds.map((p) => p.sel)));
export const cardinalityError = (actual, estimated) => actual / Math.max(1, estimated);

// ---------- Lesson 2: seq scan vs index scan ----------
export function seqScanCost(rows) { return pagesOf(rows) * COST.seqPage + rows * COST.cpuRow; }
// B+tree index scan: descend the tree, read the leaf pages, then fetch one heap page per matching row.
// `correlation` (0..1) is how well index order matches physical order: 1 = neighbours share a page.
export function indexScanCost(rows, selectivity, { correlation = 0 } = {}) {
  const match = Math.max(1, Math.round(rows * selectivity));
  const leafPages = pagesOf(match, COST.rowsPerPage * 10);
  const heapRandom = match * (1 - correlation) * COST.randomPage;
  const heapSeq = pagesOf(match) * correlation * COST.seqPage;
  return 3 * COST.randomPage + leafPages * COST.seqPage + heapRandom + heapSeq + match * COST.cpuRow;
}
export function chooseScan(rows, selectivity, opts) {
  const seq = seqScanCost(rows), idx = indexScanCost(rows, selectivity, opts);
  return { seq, idx, choice: idx < seq ? 'Index Scan' : 'Seq Scan' };
}
// The selectivity where an index scan stops paying off (binary search, 1e-5 resolution).
export function crossoverSelectivity(rows, opts) {
  let lo = 0, hi = 1;
  for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (indexScanCost(rows, mid, opts) < seqScanCost(rows)) lo = mid; else hi = mid; }
  return hi;
}

// ---------- Lesson 3: histograms and MCV lists ----------
export function uniformSelectivity(nDistinct) { return 1 / nDistinct; }
export function equiDepthHistogram(values, buckets) {
  const v = [...values].sort((a, b) => a - b);
  const bounds = [];
  for (let i = 0; i <= buckets; i++) bounds.push(v[Math.min(v.length - 1, Math.floor((i * (v.length - 1)) / buckets))]);
  return { bounds, buckets, n: v.length };
}
// Fraction of rows with value < x, by walking the equi-depth bounds.
export function histSelectivityLT(hist, x) {
  const { bounds, buckets } = hist;
  if (x <= bounds[0]) return 0;
  if (x > bounds[bounds.length - 1]) return 1;
  for (let i = 0; i < buckets; i++) {
    const lo = bounds[i], hi = bounds[i + 1];
    if (x <= hi) { const frac = hi === lo ? 1 : (x - lo) / (hi - lo); return (i + frac) / buckets; }
  }
  return 1;
}
export function buildMCV(values, k) {
  const counts = new Map();
  for (const v of values) counts.set(v, (counts.get(v) || 0) + 1);
  const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, k);
  const mcv = sorted.map(([value, c]) => ({ value, freq: c / values.length }));
  const covered = mcv.reduce((s, e) => s + e.freq, 0);
  return { mcv, nDistinct: counts.size, restFreq: 1 - covered, restDistinct: counts.size - mcv.length };
}
export function mcvSelectivity(stats, value) {
  const hit = stats.mcv.find((e) => e.value === value);
  if (hit) return hit.freq;
  return stats.restDistinct > 0 ? stats.restFreq / stats.restDistinct : 0;
}
export function actualSelectivity(values, value) { return values.filter((v) => v === value).length / values.length; }
export function skewedValues(n, hot, hotShare, nDistinct) {
  const out = [];
  for (let i = 0; i < n; i++) out.push(i < n * hotShare ? hot : 1 + ((i * 7919) % (nDistinct - 1)) + (hot === 1 ? 1 : 0) + (hot > 1 && 1 + ((i * 7919) % (nDistinct - 1)) >= hot ? 1 : 0));
  return out;
}

// ---------- Lesson 4: join algorithms ----------
export function joinRows(outerRows, innerRows, innerDistinctKeys) { return Math.round((outerRows * innerRows) / Math.max(1, innerDistinctKeys)); }
export function nestedLoopCost(outerRows, innerRows, { innerIndexed = false } = {}) {
  if (innerIndexed) return pagesOf(outerRows) + outerRows * COST.probeReads * COST.randomPage + outerRows * COST.cpuRow;
  return pagesOf(outerRows) + outerRows * pagesOf(innerRows) + outerRows * innerRows * COST.cpuRow;
}
// Grace hash join: build side fits in work_mem (pages) -> one pass. Otherwise partition both
// sides to disk and read them back: each extra pass re-writes and re-reads every page.
export function hashJoinCost(buildRows, probeRows, workMemPages) {
  const bp = pagesOf(buildRows), pp = pagesOf(probeRows);
  let passes = 1;
  if (bp > workMemPages) passes = 1 + Math.ceil(Math.log(bp / workMemPages) / Math.log(Math.max(2, workMemPages - 1)));
  const io = (bp + pp) * (1 + 2 * (passes - 1));
  return { cost: io + (buildRows + probeRows) * COST.hashRow, passes, spilled: passes > 1 };
}
export function sortCost(rows, workMemPages) {
  const p = pagesOf(rows);
  if (p <= workMemPages) return rows * COST.sortRowLog * Math.log2(Math.max(2, rows));
  const mergePasses = Math.ceil(Math.log(p / workMemPages) / Math.log(Math.max(2, workMemPages - 1)));
  return 2 * p * (1 + mergePasses) + rows * COST.sortRowLog * Math.log2(Math.max(2, rows));
}
export function sortMergeCost(leftRows, rightRows, workMemPages, { leftSorted = false, rightSorted = false } = {}) {
  const sl = leftSorted ? 0 : sortCost(leftRows, workMemPages), sr = rightSorted ? 0 : sortCost(rightRows, workMemPages);
  return { cost: sl + sr + pagesOf(leftRows) + pagesOf(rightRows) + (leftRows + rightRows) * COST.cpuRow, sortLeft: sl, sortRight: sr };
}
export function bestJoin(outerRows, innerRows, workMemPages, opts = {}) {
  const nl = nestedLoopCost(outerRows, innerRows, opts), hj = hashJoinCost(Math.min(outerRows, innerRows), Math.max(outerRows, innerRows), workMemPages).cost, sm = sortMergeCost(outerRows, innerRows, workMemPages, opts).cost;
  const all = [['Nested Loop', nl], ['Hash Join', hj], ['Sort-Merge', sm]].sort((a, b) => a[1] - b[1]);
  return { choice: all[0][0], costs: { nl, hj, sm } };
}

// ---------- Lesson 5: join order explosion ----------
export const factorial = (n) => (n <= 1 ? 1 : n * factorial(n - 1));
export const bushyTreeCount = (n) => factorial(2 * n - 2) / factorial(n - 1); // (2n-2)!/(n-1)!
export const leftDeepCount = (n) => factorial(n);
export const catalan = (n) => factorial(2 * n) / (factorial(n + 1) * factorial(n));

// ---------- Lesson 6: Selinger dynamic programming ----------
// tables: [{ name, rows, sorted?: col }], preds: [{ a, b, nd }] meaning a.key = b.key with nd distinct keys.
// Returns { best, plans: Map<bitmask, plan>, considered }.
export function selinger(tables, preds, { workMemPages = 16384, leftDeepOnly = true, interestingOrders = true, cardOverride } = {}) {
  const n = tables.length, full = (1 << n) - 1;
  const rowsOf = (i) => (cardOverride && cardOverride[tables[i].name] != null ? cardOverride[tables[i].name] : tables[i].rows);
  const plans = new Map(); let considered = 0;
  const key = (mask, order) => mask + ':' + (order || '');
  const put = (mask, plan) => { const k = key(mask, plan.order); const old = plans.get(k); if (!old || plan.cost < old.cost) plans.set(k, plan); };
  for (let i = 0; i < n; i++) put(1 << i, { op: 'Seq Scan', mask: 1 << i, table: tables[i].name, rows: rowsOf(i), cost: seqScanCost(rowsOf(i)), order: null, children: [] });
  const joinPred = (ma, mb) => preds.find((p) => { const ia = tables.findIndex((t) => t.name === p.a), ib = tables.findIndex((t) => t.name === p.b); return ((ma >> ia) & 1 && (mb >> ib) & 1) || ((mb >> ia) & 1 && (ma >> ib) & 1); });
  const entries = () => [...plans.values()];
  for (let size = 2; size <= n; size++) {
    for (const left of entries()) {
      for (const right of entries()) {
        if (left.mask & right.mask) continue;
        if (left.mask === right.mask) continue;
        const bits = (m) => m.toString(2).split('1').length - 1;
        if (bits(left.mask | right.mask) !== size) continue;
        if (leftDeepOnly && bits(right.mask) !== 1) continue;
        const p = joinPred(left.mask, right.mask); if (!p) continue;
        considered++;
        const rows = joinRows(left.rows, right.rows, p.nd);
        const nl = nestedLoopCost(left.rows, right.rows);
        const hj = hashJoinCost(Math.min(left.rows, right.rows), Math.max(left.rows, right.rows), workMemPages).cost;
        const sm = sortMergeCost(left.rows, right.rows, workMemPages, { leftSorted: left.order === p.a + '.' + 'key' || left.order === p.b + '.key', rightSorted: right.order === p.a + '.key' || right.order === p.b + '.key' }).cost;
        const cands = [['Nested Loop', nl, null], ['Hash Join', hj, null], ['Sort-Merge', sm, p.a + '.key']];
        if (right.table) cands.push(['Nested Loop (index)', nestedLoopCost(left.rows, right.rows, { innerIndexed: true }) - right.cost, null]);
        for (const [op, c, order] of cands) {
          const plan = { op, mask: left.mask | right.mask, rows, cost: left.cost + right.cost + c, order: interestingOrders ? order : null, children: [left, right], joinOn: p };
          put(plan.mask, plan);
        }
      }
    }
  }
  const finals = entries().filter((p) => p.mask === full).sort((a, b) => a.cost - b.cost);
  return { best: finals[0], finals, considered, plans };
}
// Join the tables strictly in the order written, choosing the cheapest algorithm at each step.
export function naiveLeftToRight(tables, preds, { workMemPages = 16384, cardOverride } = {}) {
  const rowsOf = (t) => (cardOverride && cardOverride[t.name] != null ? cardOverride[t.name] : t.rows);
  let plan = { op: 'Seq Scan', table: tables[0].name, rows: rowsOf(tables[0]), cost: seqScanCost(rowsOf(tables[0])), children: [], mask: 1 };
  for (let i = 1; i < tables.length; i++) {
    const t = tables[i]; const right = { op: 'Seq Scan', table: t.name, rows: rowsOf(t), cost: seqScanCost(rowsOf(t)), children: [], mask: 1 << i };
    const p = preds.find((q) => (q.b === t.name || q.a === t.name) && (plan.mask & (1 << tables.findIndex((x) => x.name === (q.a === t.name ? q.b : q.a)))));
    const nd = p ? p.nd : 1;
    const rows = joinRows(plan.rows, right.rows, nd);
    const b = bestJoin(plan.rows, right.rows, workMemPages);
    const c = b.costs[b.choice === 'Nested Loop' ? 'nl' : b.choice === 'Hash Join' ? 'hj' : 'sm'];
    plan = { op: p ? b.choice : 'Nested Loop (cross)', rows: p ? rows : plan.rows * right.rows, cost: plan.cost + right.cost + (p ? c : nestedLoopCost(plan.rows, right.rows)), children: [plan, right], mask: plan.mask | right.mask, joinOn: p };
  }
  return plan;
}
export const planTables = (plan, out = []) => { if (plan.table) out.push(plan.table); plan.children.forEach((c) => planTables(c, out)); return out; };

// ---------- Lesson 7: pushdown, filter ordering, late materialization ----------
export function pushdownCost(rows, otherRows, sel, workMemPages, { pushed }) {
  // Filter on `rows` side. Pushed: filter before join. Not pushed: join everything, then filter.
  const filtered = Math.round(rows * sel);
  if (pushed) { const hj = hashJoinCost(Math.min(filtered, otherRows), Math.max(filtered, otherRows), workMemPages); return { cost: seqScanCost(rows) + seqScanCost(otherRows) + hj.cost, joinInput: filtered, spilled: hj.spilled }; }
  const hj = hashJoinCost(Math.min(rows, otherRows), Math.max(rows, otherRows), workMemPages);
  return { cost: seqScanCost(rows) + seqScanCost(otherRows) + hj.cost + joinRows(rows, otherRows, otherRows) * COST.cpuRow, joinInput: rows, spilled: hj.spilled };
}
// Filters: { name, cost (cpu per row), sel }. Cheap-and-selective first. Rank = cost / (1 - sel).
export function orderFilters(filters) { return [...filters].sort((a, b) => a.cost / (1 - a.sel) - b.cost / (1 - b.sel)); }
export function filterChainCost(filters, rows) {
  let live = rows, total = 0;
  for (const f of filters) { total += live * f.cost; live = live * f.sel; }
  return { total, survivors: live };
}
// Late materialization: fetch wide columns only for rows that survive, instead of for every row.
export function materializationBytes(rows, sel, keyBytes, wideBytes, { late }) {
  return late ? rows * keyBytes + Math.round(rows * sel) * wideBytes : rows * (keyBytes + wideBytes);
}

// ---------- Lesson 8: the stale-stats capstone ----------
export const CAPSTONE = {
  tables: [{ name: 'orders', rows: 1000000 }, { name: 'customers', rows: 200000 }, { name: 'products', rows: 20000 }, { name: 'regions', rows: 50 }],
  preds: [{ a: 'orders', b: 'customers', nd: 200000 }, { a: 'customers', b: 'regions', nd: 50 }, { a: 'orders', b: 'products', nd: 20000 }],
};
// Stats say `orders` has staleRows (from the last ANALYZE); the table actually has actualRows.
export function staleStatsScenario({ staleRows = 200, actualRows = 1000000, workMemPages = 16384, after = {} } = {}) {
  const tables = CAPSTONE.tables.map((t) => ({ ...t, rows: after[t.name] ?? t.rows }));
  const chosen = selinger(tables, CAPSTONE.preds, { workMemPages, cardOverride: { orders: staleRows } }).best;
  const truth = selinger(tables, CAPSTONE.preds, { workMemPages, cardOverride: { orders: actualRows } }).best;
  const executed = replan(chosen, { orders: actualRows }, workMemPages);
  return { chosen, truth, executed, slowdown: executed.cost / truth.cost };
}
// Re-cost a chosen plan shape with the real row counts (what actually happens at run time).
export function replan(plan, actualRows, workMemPages) {
  if (plan.table) { const rows = actualRows[plan.table] ?? plan.rows; return { ...plan, est: plan.rows, rows, cost: seqScanCost(rows) }; }
  const [l, r] = plan.children.map((c) => replan(c, actualRows, workMemPages));
  const rows = joinRows(l.rows, r.rows, plan.joinOn.nd);
  let c;
  if (plan.op === 'Nested Loop') c = nestedLoopCost(l.rows, r.rows);
  else if (plan.op === 'Nested Loop (index)') c = nestedLoopCost(l.rows, r.rows, { innerIndexed: true }) - r.cost;
  else if (plan.op === 'Hash Join') c = hashJoinCost(Math.min(l.rows, r.rows), Math.max(l.rows, r.rows), workMemPages).cost;
  else c = sortMergeCost(l.rows, r.rows, workMemPages).cost;
  return { ...plan, est: plan.rows, rows, cost: l.cost + r.cost + c, children: [l, r] };
}

// ---------- Lesson 1 plan picker (the hook) ----------
// Compare the two complete plans on the same count of matching orders.
export function priceHookPlans(matches, rows = 1000000, customers = 1000000, workMemPages = 16384) {
  const loop = nestedLoopCost(matches, customers, { innerIndexed: true });
  const hash = hashJoinCost(Math.min(matches, customers), Math.max(matches, customers), workMemPages).cost;
  const index = indexScanCost(rows, matches / rows);
  const seq = seqScanCost(rows);
  return { loop, hash, index, seq, indexLoop: index + loop, seqHash: seq + hash };
}

export function hookPlans({ rows = 1000000, stateSel = 0.1, citySel = 0.02, customers = 1000000, mode = 'independent', workMemPages = 16384 } = {}) {
  const preds = [{ col: 'state', sel: stateSel }, { col: 'city', sel: citySel }];
  const est = estimateRows(rows, preds, mode);
  const actual = actualRowsCorrelated(rows, preds);
  const sel = est / rows;
  const scan = chooseScan(rows, sel);
  const join = bestJoin(est, customers, workMemPages, { innerIndexed: true });
  const actualPrices = priceHookPlans(actual, rows, customers, workMemPages);
  const actualScan = scan.choice === 'Seq Scan' ? actualPrices.seq : actualPrices.index;
  const actualJoin = join.choice === 'Sort-Merge' ? sortMergeCost(actual, customers, workMemPages).cost
    : join.choice === 'Nested Loop' ? actualPrices.loop : actualPrices.hash;
  const randomIOs = actual * COST.probeReads; // random page reads if the Nested Loop runs on the real rows
  return { est, actual, scan: scan.choice, join: join.choice, estCost: Math.round(scan[scan.choice === 'Seq Scan' ? 'seq' : 'idx'] + Math.min(...Object.values(join.costs))), actualCostIfNL: Math.round(actualPrices.loop), actualCostIfHJ: Math.round(actualPrices.hash), actualJoinCost: Math.round(actualJoin), actualCost: Math.round(actualScan + actualJoin), randomIOs, error: cardinalityError(actual, est) };
}
