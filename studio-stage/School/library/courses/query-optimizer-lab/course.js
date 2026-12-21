(() => {
  // optimizer-engine.js
  var COST = { seqPage: 1, randomPage: 4, cpuRow: 0.01, rowsPerPage: 20, hashRow: 0.02, sortRowLog: 5e-3, probeReads: 5 }, pagesOf = (rows, rowsPerPage = COST.rowsPerPage) => Math.max(1, Math.ceil(rows / rowsPerPage));
  function estimateRows(rows, preds, mode = "independent") {
    if (preds.length === 0) return rows;
    let sels = preds.map((p) => p.sel), sel = mode === "correlated" ? Math.min(...sels) : sels.reduce((a, b) => a * b, 1);
    return Math.round(rows * sel);
  }
  var actualRowsCorrelated = (rows, preds) => Math.round(rows * Math.min(...preds.map((p) => p.sel))), cardinalityError = (actual, estimated) => actual / Math.max(1, estimated);
  function seqScanCost(rows) {
    return pagesOf(rows) * COST.seqPage + rows * COST.cpuRow;
  }
  function indexScanCost(rows, selectivity, { correlation = 0 } = {}) {
    let match = Math.max(1, Math.round(rows * selectivity)), leafPages = pagesOf(match, COST.rowsPerPage * 10), heapRandom = match * (1 - correlation) * COST.randomPage, heapSeq = pagesOf(match) * correlation * COST.seqPage;
    return 3 * COST.randomPage + leafPages * COST.seqPage + heapRandom + heapSeq + match * COST.cpuRow;
  }
  function chooseScan(rows, selectivity, opts) {
    let seq = seqScanCost(rows), idx = indexScanCost(rows, selectivity, opts);
    return { seq, idx, choice: idx < seq ? "Index Scan" : "Seq Scan" };
  }
  function crossoverSelectivity(rows, opts) {
    let lo = 0, hi = 1;
    for (let i = 0; i < 40; i++) {
      let mid = (lo + hi) / 2;
      indexScanCost(rows, mid, opts) < seqScanCost(rows) ? lo = mid : hi = mid;
    }
    return hi;
  }
  function uniformSelectivity(nDistinct) {
    return 1 / nDistinct;
  }
  function equiDepthHistogram(values, buckets) {
    let v = [...values].sort((a, b) => a - b), bounds = [];
    for (let i = 0; i <= buckets; i++) bounds.push(v[Math.min(v.length - 1, Math.floor(i * (v.length - 1) / buckets))]);
    return { bounds, buckets, n: v.length };
  }
  function histSelectivityLT(hist, x) {
    let { bounds, buckets } = hist;
    if (x <= bounds[0]) return 0;
    if (x > bounds[bounds.length - 1]) return 1;
    for (let i = 0; i < buckets; i++) {
      let lo = bounds[i], hi = bounds[i + 1];
      if (x <= hi) {
        let frac = hi === lo ? 1 : (x - lo) / (hi - lo);
        return (i + frac) / buckets;
      }
    }
    return 1;
  }
  function buildMCV(values, k) {
    let counts = /* @__PURE__ */ new Map();
    for (let v of values) counts.set(v, (counts.get(v) || 0) + 1);
    let mcv = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, k).map(([value, c]) => ({ value, freq: c / values.length })), covered = mcv.reduce((s, e) => s + e.freq, 0);
    return { mcv, nDistinct: counts.size, restFreq: 1 - covered, restDistinct: counts.size - mcv.length };
  }
  function mcvSelectivity(stats, value) {
    let hit = stats.mcv.find((e) => e.value === value);
    return hit ? hit.freq : stats.restDistinct > 0 ? stats.restFreq / stats.restDistinct : 0;
  }
  function actualSelectivity(values, value) {
    return values.filter((v) => v === value).length / values.length;
  }
  function skewedValues(n, hot, hotShare, nDistinct) {
    let out = [];
    for (let i = 0; i < n; i++) out.push(i < n * hotShare ? hot : 1 + i * 7919 % (nDistinct - 1) + (hot === 1 ? 1 : 0) + (hot > 1 && 1 + i * 7919 % (nDistinct - 1) >= hot ? 1 : 0));
    return out;
  }
  function joinRows(outerRows, innerRows, innerDistinctKeys) {
    return Math.round(outerRows * innerRows / Math.max(1, innerDistinctKeys));
  }
  function nestedLoopCost(outerRows, innerRows, { innerIndexed = !1 } = {}) {
    return innerIndexed ? pagesOf(outerRows) + outerRows * COST.probeReads * COST.randomPage + outerRows * COST.cpuRow : pagesOf(outerRows) + outerRows * pagesOf(innerRows) + outerRows * innerRows * COST.cpuRow;
  }
  function hashJoinCost(buildRows, probeRows, workMemPages) {
    let bp = pagesOf(buildRows), pp = pagesOf(probeRows), passes = 1;
    return bp > workMemPages && (passes = 1 + Math.ceil(Math.log(bp / workMemPages) / Math.log(Math.max(2, workMemPages - 1)))), { cost: (bp + pp) * (1 + 2 * (passes - 1)) + (buildRows + probeRows) * COST.hashRow, passes, spilled: passes > 1 };
  }
  function sortCost(rows, workMemPages) {
    let p = pagesOf(rows);
    if (p <= workMemPages) return rows * COST.sortRowLog * Math.log2(Math.max(2, rows));
    let mergePasses = Math.ceil(Math.log(p / workMemPages) / Math.log(Math.max(2, workMemPages - 1)));
    return 2 * p * (1 + mergePasses) + rows * COST.sortRowLog * Math.log2(Math.max(2, rows));
  }
  function sortMergeCost(leftRows, rightRows, workMemPages, { leftSorted = !1, rightSorted = !1 } = {}) {
    let sl = leftSorted ? 0 : sortCost(leftRows, workMemPages), sr = rightSorted ? 0 : sortCost(rightRows, workMemPages);
    return { cost: sl + sr + pagesOf(leftRows) + pagesOf(rightRows) + (leftRows + rightRows) * COST.cpuRow, sortLeft: sl, sortRight: sr };
  }
  function bestJoin(outerRows, innerRows, workMemPages, opts = {}) {
    let nl = nestedLoopCost(outerRows, innerRows, opts), hj = hashJoinCost(Math.min(outerRows, innerRows), Math.max(outerRows, innerRows), workMemPages).cost, sm = sortMergeCost(outerRows, innerRows, workMemPages, opts).cost;
    return { choice: [["Nested Loop", nl], ["Hash Join", hj], ["Sort-Merge", sm]].sort((a, b) => a[1] - b[1])[0][0], costs: { nl, hj, sm } };
  }
  var factorial = (n) => n <= 1 ? 1 : n * factorial(n - 1), bushyTreeCount = (n) => factorial(2 * n - 2) / factorial(n - 1), leftDeepCount = (n) => factorial(n), catalan = (n) => factorial(2 * n) / (factorial(n + 1) * factorial(n));
  function selinger(tables, preds, { workMemPages = 16384, leftDeepOnly = !0, interestingOrders = !0, cardOverride } = {}) {
    let n = tables.length, full = (1 << n) - 1, rowsOf = (i) => cardOverride && cardOverride[tables[i].name] != null ? cardOverride[tables[i].name] : tables[i].rows, plans = /* @__PURE__ */ new Map(), considered = 0, key = (mask, order) => mask + ":" + (order || ""), put = (mask, plan) => {
      let k = key(mask, plan.order), old = plans.get(k);
      (!old || plan.cost < old.cost) && plans.set(k, plan);
    };
    for (let i = 0; i < n; i++) put(1 << i, { op: "Seq Scan", mask: 1 << i, table: tables[i].name, rows: rowsOf(i), cost: seqScanCost(rowsOf(i)), order: null, children: [] });
    let joinPred = (ma, mb) => preds.find((p) => {
      let ia = tables.findIndex((t) => t.name === p.a), ib = tables.findIndex((t) => t.name === p.b);
      return ma >> ia & 1 && mb >> ib & 1 || mb >> ia & 1 && ma >> ib & 1;
    }), entries = () => [...plans.values()];
    for (let size = 2; size <= n; size++)
      for (let left of entries())
        for (let right of entries()) {
          if (left.mask & right.mask || left.mask === right.mask) continue;
          let bits = (m) => m.toString(2).split("1").length - 1;
          if (bits(left.mask | right.mask) !== size || leftDeepOnly && bits(right.mask) !== 1) continue;
          let p = joinPred(left.mask, right.mask);
          if (!p) continue;
          considered++;
          let rows = joinRows(left.rows, right.rows, p.nd), nl = nestedLoopCost(left.rows, right.rows), hj = hashJoinCost(Math.min(left.rows, right.rows), Math.max(left.rows, right.rows), workMemPages).cost, sm = sortMergeCost(left.rows, right.rows, workMemPages, { leftSorted: left.order === p.a + ".key" || left.order === p.b + ".key", rightSorted: right.order === p.a + ".key" || right.order === p.b + ".key" }).cost, cands = [["Nested Loop", nl, null], ["Hash Join", hj, null], ["Sort-Merge", sm, p.a + ".key"]];
          right.table && cands.push(["Nested Loop (index)", nestedLoopCost(left.rows, right.rows, { innerIndexed: !0 }) - right.cost, null]);
          for (let [op, c, order] of cands) {
            let plan = { op, mask: left.mask | right.mask, rows, cost: left.cost + right.cost + c, order: interestingOrders ? order : null, children: [left, right], joinOn: p };
            put(plan.mask, plan);
          }
        }
    let finals = entries().filter((p) => p.mask === full).sort((a, b) => a.cost - b.cost);
    return { best: finals[0], finals, considered, plans };
  }
  function naiveLeftToRight(tables, preds, { workMemPages = 16384, cardOverride } = {}) {
    let rowsOf = (t) => cardOverride && cardOverride[t.name] != null ? cardOverride[t.name] : t.rows, plan = { op: "Seq Scan", table: tables[0].name, rows: rowsOf(tables[0]), cost: seqScanCost(rowsOf(tables[0])), children: [], mask: 1 };
    for (let i = 1; i < tables.length; i++) {
      let t = tables[i], right = { op: "Seq Scan", table: t.name, rows: rowsOf(t), cost: seqScanCost(rowsOf(t)), children: [], mask: 1 << i }, p = preds.find((q) => (q.b === t.name || q.a === t.name) && plan.mask & 1 << tables.findIndex((x) => x.name === (q.a === t.name ? q.b : q.a))), nd = p ? p.nd : 1, rows = joinRows(plan.rows, right.rows, nd), b = bestJoin(plan.rows, right.rows, workMemPages), c = b.costs[b.choice === "Nested Loop" ? "nl" : b.choice === "Hash Join" ? "hj" : "sm"];
      plan = { op: p ? b.choice : "Nested Loop (cross)", rows: p ? rows : plan.rows * right.rows, cost: plan.cost + right.cost + (p ? c : nestedLoopCost(plan.rows, right.rows)), children: [plan, right], mask: plan.mask | right.mask, joinOn: p };
    }
    return plan;
  }
  var planTables = (plan, out = []) => (plan.table && out.push(plan.table), plan.children.forEach((c) => planTables(c, out)), out);
  function pushdownCost(rows, otherRows, sel, workMemPages, { pushed }) {
    let filtered = Math.round(rows * sel);
    if (pushed) {
      let hj2 = hashJoinCost(Math.min(filtered, otherRows), Math.max(filtered, otherRows), workMemPages);
      return { cost: seqScanCost(rows) + seqScanCost(otherRows) + hj2.cost, joinInput: filtered, spilled: hj2.spilled };
    }
    let hj = hashJoinCost(Math.min(rows, otherRows), Math.max(rows, otherRows), workMemPages);
    return { cost: seqScanCost(rows) + seqScanCost(otherRows) + hj.cost + joinRows(rows, otherRows, otherRows) * COST.cpuRow, joinInput: rows, spilled: hj.spilled };
  }
  function orderFilters(filters) {
    return [...filters].sort((a, b) => a.cost / (1 - a.sel) - b.cost / (1 - b.sel));
  }
  function filterChainCost(filters, rows) {
    let live = rows, total = 0;
    for (let f of filters)
      total += live * f.cost, live = live * f.sel;
    return { total, survivors: live };
  }
  function materializationBytes(rows, sel, keyBytes, wideBytes, { late }) {
    return late ? rows * keyBytes + Math.round(rows * sel) * wideBytes : rows * (keyBytes + wideBytes);
  }
  var CAPSTONE = {
    tables: [{ name: "orders", rows: 1e6 }, { name: "customers", rows: 2e5 }, { name: "products", rows: 2e4 }, { name: "regions", rows: 50 }],
    preds: [{ a: "orders", b: "customers", nd: 2e5 }, { a: "customers", b: "regions", nd: 50 }, { a: "orders", b: "products", nd: 2e4 }]
  };
  function staleStatsScenario({ staleRows = 200, actualRows = 1e6, workMemPages = 16384, after = {} } = {}) {
    let tables = CAPSTONE.tables.map((t) => ({ ...t, rows: after[t.name] ?? t.rows })), chosen = selinger(tables, CAPSTONE.preds, { workMemPages, cardOverride: { orders: staleRows } }).best, truth = selinger(tables, CAPSTONE.preds, { workMemPages, cardOverride: { orders: actualRows } }).best, executed = replan(chosen, { orders: actualRows }, workMemPages);
    return { chosen, truth, executed, slowdown: executed.cost / truth.cost };
  }
  function replan(plan, actualRows, workMemPages) {
    if (plan.table) {
      let rows2 = actualRows[plan.table] ?? plan.rows;
      return { ...plan, est: plan.rows, rows: rows2, cost: seqScanCost(rows2) };
    }
    let [l, r] = plan.children.map((c2) => replan(c2, actualRows, workMemPages)), rows = joinRows(l.rows, r.rows, plan.joinOn.nd), c;
    return plan.op === "Nested Loop" ? c = nestedLoopCost(l.rows, r.rows) : plan.op === "Nested Loop (index)" ? c = nestedLoopCost(l.rows, r.rows, { innerIndexed: !0 }) - r.cost : plan.op === "Hash Join" ? c = hashJoinCost(Math.min(l.rows, r.rows), Math.max(l.rows, r.rows), workMemPages).cost : c = sortMergeCost(l.rows, r.rows, workMemPages).cost, { ...plan, est: plan.rows, rows, cost: l.cost + r.cost + c, children: [l, r] };
  }
  function priceHookPlans(matches, rows = 1e6, customers = 1e6, workMemPages = 16384) {
    let loop = nestedLoopCost(matches, customers, { innerIndexed: !0 }), hash = hashJoinCost(Math.min(matches, customers), Math.max(matches, customers), workMemPages).cost, index = indexScanCost(rows, matches / rows), seq = seqScanCost(rows);
    return { loop, hash, index, seq, indexLoop: index + loop, seqHash: seq + hash };
  }
  function hookPlans({ rows = 1e6, stateSel = 0.1, citySel = 0.02, customers = 1e6, mode = "independent", workMemPages = 16384 } = {}) {
    let preds = [{ col: "state", sel: stateSel }, { col: "city", sel: citySel }], est = estimateRows(rows, preds, mode), actual = actualRowsCorrelated(rows, preds), sel = est / rows, scan = chooseScan(rows, sel), join = bestJoin(est, customers, workMemPages, { innerIndexed: !0 }), actualPrices = priceHookPlans(actual, rows, customers, workMemPages), actualScan = scan.choice === "Seq Scan" ? actualPrices.seq : actualPrices.index, actualJoin = join.choice === "Sort-Merge" ? sortMergeCost(actual, customers, workMemPages).cost : join.choice === "Nested Loop" ? actualPrices.loop : actualPrices.hash, randomIOs = actual * COST.probeReads;
    return { est, actual, scan: scan.choice, join: join.choice, estCost: Math.round(scan[scan.choice === "Seq Scan" ? "seq" : "idx"] + Math.min(...Object.values(join.costs))), actualCostIfNL: Math.round(actualPrices.loop), actualCostIfHJ: Math.round(actualPrices.hash), actualJoinCost: Math.round(actualJoin), actualCost: Math.round(actualScan + actualJoin), randomIOs, error: cardinalityError(actual, est) };
  }

  // lessons.js
  var startHere = {
    id: "start-here",
    navLabel: "0 · Start Here: What & Why",
    title: "What Is a SQL Query Optimizer, and Why Does One Bad Guess Slow a Query 100x?",
    subtitle: "A 3-minute, zero-jargon guide to how Postgres, DuckDB, and MySQL turn declarative SQL into fast execution plans.",
    glossary: [
      {
        title: "1. Cardinality & Selectivity",
        cls: "info",
        desc: 'Before touching disk, the planner guesses how many rows pass each WHERE filter. Assuming unrelated columns ("state" and "city") shrinks estimates 10x–500x too small.'
      },
      {
        title: "2. Index vs. Sequential Scan",
        cls: "info",
        desc: "Jumping to 1% of scattered rows through a B+Tree index beats reading the whole table. A page is a fixed-size disk block. Above ~1.5% scattered matches, sweeping the pages in order wins by 4x."
      },
      {
        title: "3. Joins & work_mem Cliffs",
        cls: "danger",
        desc: "Nested Loop (row-by-row lookups) is fast for 500 outer rows, while Hash Join (one-pass in-memory hash table match) streams millions fast—until the smaller build table exceeds work_mem (the query RAM budget) and spills partitions to disk."
      },
      {
        title: "4. Join Order & ANALYZE",
        cls: "safe",
        desc: "Selinger dynamic programming (DP) finds optimal join trees without brute-forcing millions of orders, while running ANALYZE (refreshing table statistics) keeps row guesses accurate so plans stay fast."
      }
    ],
    acts: [
      {
        kicker: "Act I · Lessons 1–3",
        title: "How Bad Row Guesses Break Plans",
        desc: "See why multiplying correlated filters (TX + Austin) fools planners, find the 1.5% vs. 92% index crossover, and beat data skew with most-common-values (MCV) lists & histograms."
      },
      {
        kicker: "Act II · Lessons 4–6",
        title: "Join Algorithms & Ordering Trees",
        desc: "Compare Nested Loop, Sort-Merge, and Grace Hash spill cliffs (splitting oversized hash joins to disk), count the Catalan (rapidly growing tree combinations) explosion, and watch Selinger DP track interesting sort orders (reusable sorted outputs)."
      },
      {
        kicker: "Act III · Lessons 7–8",
        title: "Pushdown & Stale-Stats Rescue",
        desc: "Push filters below joins, rank cheap/selective filters first, defer wide column reads, and rescue a ~100x stale-stats slowdown using ANALYZE (refreshing table statistics)."
      }
    ]
  }, lessons = [
    {
      id: "correlation",
      act: "Act I · Lesson 1 of 8",
      navLabel: "1 · Independence Trap",
      title: "1. Why independence assumptions pick the slowest plan",
      subtitle: "See why multiplying two filter percentages assumes columns are unrelated—causing 10x–500x estimate errors and slow Nested Loops.",
      primer: "A database has milliseconds to choose how to find Austin orders before it reads a table of a million orders. Compare two estimates of the number of matches to see when reading the whole table costs less than looking up each order.",
      hook: `<p>A database table <b>orders</b> holds 1,000,000 rows. Before running a query, the database's <b>optimizer</b> (the part that picks how to run it) guesses how many rows will match. That guess is a <b>cardinality estimate</b>: cardinality just means row count.</p>
<p>It keeps one number per column, called <b>selectivity</b>: the fraction of rows that pass a filter. Here <code>state = 'TX'</code> passes 10% of rows and <code>city = 'Austin'</code> passes 2%.</p>
<p>The query asks for both filters at once. The optimizer has no statistic that covers two columns together, so it multiplies: 0.10 × 0.02 = 0.002, about 2,000 rows.</p>`,
      teach: `<p>Because SQL never tells the database <em>which</em> index or join algorithm to use, the planner has to estimate row counts ahead of time. To stay fast, databases usually summarize each column separately: "<code>10%</code> of orders are in Texas" and "<code>2%</code> of orders are in Austin."</p>
<p>When your query asks for <code>WHERE state = 'TX' AND city = 'Austin'</code>, a planner without multi-column statistics assumes the two columns are <strong>independent</strong> (like coin flips) and multiplies <code>0.10 × 0.02 = 0.002</code> (<code>2,000</code> rows).</p>
<p>The database reads a fixed-size disk block called a <strong>page</strong>. To read matching rows, the planner picks between an <strong>Index Scan</strong> (jumping to each matching row via an index, where random disk jumps cost <strong>4 cost units</strong> each) and a <strong>Seq Scan</strong> (sweeping the entire table in order at <strong>1 cost unit</strong> per page). And to combine tables, it picks between a <strong>Nested Loop</strong> (probing the second table's index once per matching row) and a <strong>Hash Join</strong> (scanning each table once into an in-memory hash table). Every Austin order is already in Texas, so <code>20,000</code> orders match. Finding one customer takes five disk reads in this model: four to follow the index and one to read the customer’s row. The Nested Loop makes <code>20,000 × 5 = 100,000</code> random disk reads. A <strong>most-common-values (MCV) list</strong> of frequent state and city pairs lets the planner count those Austin orders correctly.</p>`,
      worked: {
        title: "Worked Example: state = 'TX' (10%) AND city = 'Austin' (2%) on 1M Rows",
        steps: [
          "<strong>Independent assumption:</strong> Multiply separate column stats: <code>1,000,000 × 0.10 × 0.02 = 2,000</code> estimated rows.",
          "Planner prices <code>2,000</code> index probes × 5 random page reads × 4 cost units = cheap! So it chooses <strong>Index Scan + Nested Loop</strong>.",
          "<strong>Actual execution:</strong> Every Austin order is in TX, so <code>20,000</code> real rows match—firing <code>20,000 × 5 = 100,000</code> slow random page reads.",
          "<strong>With correlated stats:</strong> Planner knows city determines state, estimates <code>20,000</code> rows accurately, and switches to <strong>Seq Scan + Hash Join</strong>."
        ],
        result: "One missing multi-column correlation causes a 10x row error and flips the plan from a fast Hash Join to 100,000 random reads."
      },
      predict: {
        q: "Every Austin order is also a Texas order. How many rows really match both filters?",
        options: ["About 2,000 rows, the multiplication is right", "About 20,000 rows: every Austin row is already a TX row", "About 100,000 rows: the TX filter wins"],
        answer: 1,
        reveal: "Austin is inside Texas, so the second filter removes nothing. The real count is 2% of 1,000,000 = 20,000 rows. The estimate is 10x too small. Multiplying selectivities assumes the two columns are unrelated. That assumption is called <b>independence</b>, and these two columns are not independent."
      },
      lab: "hook",
      labIntro: "Switch the statistics mode and watch the plan tree. Independence gives 2,000 rows and a Nested Loop that probes an index 2,000 times (the course model charges each probe 5 random page reads: walk down the index, then fetch the row). The real 20,000 rows turn that into 20,000 × 5 = 100,000 random page reads.",
      labSteps: [
        "Start on <strong>Independence</strong>: tap the red root node in the plan tree and compare <code>est 2k</code> vs. <code>act 20k</code> (off by 10x, <code>100,000</code> random page reads).",
        "Toggle <strong>Statistics</strong> to <strong>Correlated Stats (Exact)</strong>: watch the estimate jump to <code>20,000</code> and the plan flip green to <code>Seq Scan + Hash Join</code>.",
        "Drag the <strong>city = Austin selectivity</strong> slider upward under Independence to watch the real random-read penalty climb."
      ],
      code: [
        "sel = 1.0",
        "for f in filters:",
        "  sel *= stats[f.col].selectivity",
        "# 0.10 * 0.02 = 0.002 -> 2,000 rows"
      ],
      codeNote: "That loop is the independence assumption written down. Each filter shrinks the estimate, whether or not the real rows shrink.",
      codeWalkthrough: [
        { line: "sel *= stats[f.col].selectivity", note: "Multiplies single-column percentages blindly, assuming columns never overlap." },
        { line: "# 0.10 * 0.02 = 0.002 -> 2,000 rows", note: "Produces a 10x underestimate whenever one filter implies the other." }
      ],
      flip: "Switch to <b>Correlated stats</b>. The database now stores a joint statistic: a list of the most common (state, city) pairs, called an <b>MCV list</b>, or a rule that city determines state, called a <b>functional dependency</b>. The estimate becomes 20,000, the scan flips to reading the whole table in order (a <b>Seq Scan</b>) and the join flips to a <b>Hash Join</b>, which reads each table once.",
      transfer: {
        q: "Held-out case: zip_code = 78701 passes 0.1% of rows and city = 'Austin' passes 2%. Zip 78701 is in Austin. With independence, what is the estimate versus the truth?",
        options: ["Estimate 20 rows, truth 1,000 rows: 50x too small", "Estimate 1,000 rows, truth 1,000 rows: no error", "Estimate 20,000 rows, truth 1,000 rows: 20x too big"],
        answer: 0,
        why: "Independence multiplies 0.001 × 0.02 = 0.00002, so 0.00002 × 1,000,000 = 20 rows. The zip filter already implies the city, so the truth is the narrower filter alone: 0.1% of 1,000,000 = 1,000 rows. The tighter the implied filter, the bigger the blowup."
      },
      takeaway: {
        summary: "Multiplying single-column selectivities assumes independence; correlated columns require multi-column stats to avoid 10x–500x plan blunders.",
        next: "Why did 20,000 rows favor a Sequential Scan over an Index Scan? Lesson 2 calculates the exact crossover math."
      }
    },
    {
      id: "scan-crossover",
      act: "Act I · Lesson 2 of 8",
      navLabel: "2 · Scan Crossover",
      title: "2. Table scans versus B+tree index scans",
      subtitle: "Find out why reading every single page in order beats using an index as soon as ~1.5% of scattered rows match.",
      hook: `<p>Rows live in fixed-size disk <b>pages</b>. A <b>Seq Scan</b> reads every page of the table in order. Reading pages in order is cheap: here it costs 1 unit per page.</p>
<p>A <b>B+tree index</b> is a sorted tree of (value, row location) pairs. An <b>Index Scan</b> walks the tree to the matching values, then jumps to each row's page. Each jump is a <b>random read</b>: the disk head or SSD lookup goes somewhere new. It costs 4 units per page here.</p>
<p>The table has 1,000,000 rows, 20 rows per page, so 50,000 pages. A filter matches 5% of rows: 50,000 rows.</p>`,
      teach: `<p>Most developers assume "having an index makes every query faster." In reality, reading a table straight through from page 1 to page 50,000 (a <strong>Seq Scan</strong>) lets the disk pre-fetch huge sequential chunks cheaply (<code>1</code> unit per page).</p>
<p>An <strong>Index Scan</strong> walks a sorted <strong>B+tree index</strong> and then jumps to whatever disk page holds each matching row. Because rows are usually scattered across the table, each match triggers an expensive <strong>random read</strong> (<code>4</code> units per page). At 20 rows per page, touching just 1 scattered row on each page means reading the whole table costs less as soon as selectivity crosses <code>1 ÷ (20 × 4) ≈ 1.25%</code> (about <code>1.5%</code> including tree descent)!</p>
<p>Wait—what if the table rows on disk happen to be physically sorted in the exact same order as the index (<code>correlation = 1.0</code>)? Then neighboring matches share pages sequentially, and the index stays faster all the way past 90%!</p>`,
      worked: {
        title: "Worked Example: 5% Filter (50,000 Matches) on a 1,000,000-Row Table",
        steps: [
          "Table holds <code>1,000,000</code> rows at <code>20</code> rows per page = <code>50,000</code> pages total.",
          "<strong>Seq Scan cost:</strong> Read all <code>50,000</code> pages sequentially × <code>1</code> unit = <code>50,000</code> units.",
          "<strong>Scattered Index Scan cost (5% = 50,000 matches):</strong> Jump to <code>50,000</code> random pages × <code>4</code> units = <code>200,000</code> units (+ tree descent).",
          "<code>50,000</code> beats <code>200,000</code> by 4×—even though the Seq Scan reads 95% non-matching rows!"
        ],
        result: "When matches are scattered across disk, Seq Scan beats Index Scan once selectivity passes ~1.5%."
      },
      predict: {
        q: "Index Scan or Seq Scan for the 5% filter, when matching rows are scattered across random pages?",
        options: ["Index Scan: it touches only 5% of the rows", "Seq Scan: 50,000 random reads cost 200,000, the whole table costs 50,000", "Both cost the same"],
        answer: 1,
        reveal: "Each of the 50,000 matching rows sits on its own page, so the index does 50,000 random reads at 4 units each: 200,000. Reading all 50,000 pages in order costs 50,000. The index loses by 4x even though it skips 95% of the rows."
      },
      lab: "crossover",
      labIntro: "Drag selectivity and watch the two cost lines cross. Then raise correlation: when the index order matches the physical order on disk, neighbours share pages and the <b>crossover</b> (the selectivity where the index stops being cheaper than the full read) moves from about 1.5% to above 90%.",
      labSteps: [
        "Keep <strong>Correlation</strong> at <code>0.00</code> and drag <strong>Selectivity</strong> from <code>0.5%</code> to <code>5.0%</code>: watch the red Index Scan line shoot above the blue Seq Scan line right around <code>1.5%</code>.",
        "Leave <strong>Selectivity</strong> at <code>5.0%</code> and drag <strong>Correlation</strong> toward <code>1.00</code>.",
        "Watch the Index Scan line drop flat and the crossover jump past <code>90%</code> because matching rows now sit side-by-side on disk."
      ],
      code: [
        "seq  = pages * 1",
        "idx  = 3*4 + leaf_pages  // descend",
        "idx += match * (1-corr) * 4",
        "idx += pages_of(match) * corr",
        "plan = Index if idx < seq else Seq"
      ],
      codeNote: "<code>3*4</code> is three random reads (4 units each) to walk down the index tree; <code>leaf_pages</code> are the index pages that list the matches; <code>match</code> is the matching row count and <code>pages_of(match)</code> the pages those rows fill at 20 rows per page. <code>corr</code> is the <b>correlation</b> between index order and physical row order, from 0 (scattered) to 1 (sorted on disk). Row counts come from lesson 1. A wrong row count moves the plan across the crossover.",
      codeWalkthrough: [
        { line: "idx += match * (1-corr) * 4", note: "Uncorrelated matches each trigger an expensive random page read (4 units)." },
        { line: "idx += pages_of(match) * corr", note: "Correlated matches pack 20-per-page and read sequentially (1 unit per page)." }
      ],
      flip: "Set correlation to 1. Matching rows now sit next to each other, so the index reads pages in order, and the crossover jumps past 90%. The same index, the same filter, the opposite decision, because of where the rows sit on disk.",
      transfer: {
        q: "Held-out case: 2,000,000 rows, 20 per page, a 3% filter, correlation 0. Which plan is cheaper?",
        options: ["Index Scan: 60,000 matches × 4 = 240,000 is less than 100,000 pages", "Seq Scan: 100,000 pages in order beats 240,000 random reads", "Index Scan, because 3% is under 5%"],
        answer: 1,
        why: "Index: 60,000 random reads × 4 = 240,000. Seq: 100,000 pages × 1 = 100,000. With scattered rows the crossover is about 1.25% (1 ÷ (20 × 4)); the lab, which also counts the tree descent and per-row CPU, shows about 1.5%. 3% is above both."
      },
      takeaway: {
        summary: "Random page I/O costs 4x sequential reads; scattered indexes lose to full-table Seq Scans above ~1.5% selectivity unless physical disk order matches index order.",
        next: "Lesson 3 asks: how does the optimizer know whether city = 7 matches 1% or 60% of rows in the first place?"
      }
    },
    {
      id: "histograms",
      act: "Act I · Lesson 3 of 8",
      navLabel: "3 · Skew & Histograms",
      title: "3. Equi-depth histograms and MCV lists",
      subtitle: "Beat real-world data skew using Most Common Value (MCV) lists for exact hits and equal-row histograms for range filters.",
      hook: `<p>Lesson 1 used one selectivity per column. Where does that number come from? The simplest statistic is the count of distinct values, <b>n_distinct</b>. With 100 distinct cities, the optimizer assumes each city holds 1% of the rows. That is the <b>uniform assumption</b>.</p>
<p>Real data is skewed. In this 10,000-row table, city 7 holds 60% of the rows and the other 99 cities share the rest.</p>`,
      teach: `<p>If the planner only knew "there are <code>100</code> distinct cities in this <code>10,000</code>-row table," it would divide <code>1 ÷ 100 = 1%</code> (<code>100</code> rows) for every single city—the <strong>uniform assumption</strong>.</p>
<p>Real data is rarely uniform: one city, one status code (<code>status = 'SHIPPED'</code>), or one power-user accounts for 60% of rows while 99 other values share the remaining 40%. A 60x row-count error pushes the optimizer across Lesson 2's scan crossover!</p>
<p>To handle skew compactly, databases store two small sketches per column: an <strong>MCV (Most Common Values) list</strong> holding the exact share of the top few hotspots, and an <strong>equi-depth histogram</strong>—bucket boundaries chosen so each bucket holds the exact same number of rows—for estimating range queries like <code>city &lt; 8</code>.</p>`,
      worked: {
        title: "Worked Example: 10,000 Rows, 100 Cities, City 7 Holds 60%",
        steps: [
          "<strong>Uniform assumption:</strong> <code>1 ÷ n_distinct = 1 ÷ 100 = 1%</code> → estimates <code>100</code> rows for <code>city = 7</code> (60× too small!).",
          "<strong>MCV list lookup:</strong> City <code>7</code> is in the top-5 MCV list with exact frequency <code>0.60</code> → estimates <code>6,000</code> rows (exact match!).",
          "<strong>Non-MCV lookup (e.g. city = 50):</strong> Remaining share is <code>1 - 0.60 = 0.40</code> divided across the other 99 cities ≈ <code>0.40%</code> (~<code>40</code> rows).",
          "<strong>Range query (city &lt; 8):</strong> Equi-depth histogram packs city 7 into 6 narrow buckets around 7, tracking the 60%+ jump cleanly."
        ],
        result: "MCV lists nail exact hot values, leftover-uniform handles the long tail, and equi-depth histograms track skewed ranges."
      },
      predict: {
        q: "The query filters city = 7. The uniform assumption estimates 1% (100 rows). What is the truth?",
        options: ["100 rows: n_distinct is exact", "6,000 rows: the estimate is 60x too small", "1,000 rows"],
        answer: 1,
        reveal: "60% of 10,000 is 6,000 rows. The uniform assumption is 60x too small. Lessons 1 and 2 showed what a large row-count error does: an Index Scan that should have been a Seq Scan, then a Nested Loop that should have been a Hash Join."
      },
      lab: "histogram",
      labIntro: "Drag the hot share and pick a value. The uniform estimate never moves. The MCV estimate (most common values list) tracks the hot value exactly. The histogram answers range questions like city < 8.",
      labSteps: [
        "Leave <strong>Hot share of city 7</strong> at <code>60%</code> and <strong>Filter value</strong> at <code>7</code>: notice Uniform is off by <code>60x</code> while MCV has <code>1.0x</code> error.",
        "Slide <strong>Filter value</strong> to <code>50</code> (a cold city): notice Uniform overestimates it by 2.5x while MCV splits the remaining <code>40%</code> accurately.",
        "Drag <strong>Hot share</strong> down to <code>0%</code> and confirm all three estimates match."
      ],
      code: [
        "if v in mcv:   return mcv[v]",
        "rest = 1 - sum(mcv.values())",
        "return rest / (n_distinct - len(mcv))"
      ],
      codeNote: "An <b>MCV list</b> stores the top-k values with their exact fractions. Everything else shares the leftover fraction evenly. An <b>equi-depth histogram</b> stores bucket boundaries chosen so each bucket holds the same number of rows; a range filter counts whole buckets plus a fraction of the one it lands in.",
      codeWalkthrough: [
        { line: "if v in mcv: return mcv[v]", note: "Returns exact measured selectivity for frequent hotspot values." },
        { line: "return rest / (n_distinct - len(mcv))", note: "Distributes only the remaining non-MCV probability across remaining values." }
      ],
      flip: "Set the hot share to 0% so every city has 1% of rows. Now uniform, MCV and histogram all agree. Statistics only earn their keep when data is skewed, and most real data is.",
      transfer: {
        q: "Held-out case: a 1,000,000-row table, 1,000 distinct products, the top product holds 30% of rows and is in the MCV list. Filter product = top. Uniform versus MCV estimate?",
        options: ["Uniform 1,000 rows, MCV 300,000 rows", "Uniform 300,000 rows, MCV 1,000 rows", "Both 300,000 rows"],
        answer: 0,
        why: "Uniform: 1 ÷ 1,000 = 0.1%, 1,000 rows. MCV: the stored fraction 30%, 300,000 rows. A 300x error without the MCV list."
      },
      takeaway: {
        summary: "MCV lists capture exact hotspot frequencies and equi-depth histograms summarize skewed ranges in just a few hundred bytes per column.",
        next: "Act II moves from scanning one table to combining multiple tables: Lesson 4 compares Nested Loop, Sort-Merge, and Hash Join memory cliffs."
      }
    },
    {
      id: "join-algorithms",
      act: "Act II · Lesson 4 of 8",
      navLabel: "4 · Join Cliffs",
      title: "4. Nested Loop versus Sort-Merge versus Hash Join",
      subtitle: "Compare the three ways databases join tables—and watch Hash Join hit a sudden disk-spill cliff when RAM runs out.",
      hook: `<p>A <b>join</b> pairs rows from two tables where a key matches, like <code>orders.customer_id = customers.id</code>. Three algorithms do it.</p>
<p><b>Nested Loop</b>: for each row of the outer table, look up matches in the inner table. With an index on the inner key, each lookup is a few random reads. Without one, it rescans the inner table.</p>
<p><b>Hash Join</b>: load the smaller table into an in-memory hash table (the <b>build</b> side), then stream the larger table through it once (the <b>probe</b> side). <b>Sort-Merge</b>: sort both inputs on the key, then walk them together.</p>
<p>The hash table must fit in <b>work_mem</b>, the memory budget one operator gets. The build side is 200,000 rows on 10,000 pages.</p>`,
      teach: `<p>Every SQL <code>JOIN</code> runs one of three physical algorithms, and each dominates a different regime:</p>
<p><strong>1. Nested Loop:</strong> For each outer row, probe the inner table's index. Awesome when the outer input is tiny (e.g., 500 rows → ~2,500 random reads), catastrophic when outer grows to 50,000+ rows.</p>
<p><strong>2. Hash Join:</strong> Load only the smaller table (the <strong>build</strong> side) into a RAM hash table, then stream the larger table (the <strong>probe</strong> side) past it once. Fast linear I/O—<em>as long as the build side fits inside <code>work_mem</code></em>!</p>
<p><strong>3. Grace Hash Spill Cliff:</strong> If the build side exceeds <code>work_mem</code> by even a few pages, the Hash Join splits both tables into partitions on disk and reads them back (tripling disk I/O), or loses to <strong>Sort-Merge</strong> when inputs are already sorted.</p>`,
      worked: {
        title: "Worked Example: 10,000-Page Build Side vs. work_mem Dropping to 4,000 Pages",
        steps: [
          "Smaller build side = <code>200,000</code> rows = <code>10,000</code> pages. Larger probe side = <code>1,000,000</code> rows = <code>50,000</code> pages.",
          "At <code>work_mem = 16,384</code> pages: <code>10,000 &lt; 16,384</code>, so the build table fits in RAM → <code>1</code> pass (read <code>60,000</code> pages once).",
          "Drop <code>work_mem</code> to <code>4,000</code> pages: <code>10,000 &gt; 4,000</code>! Hash Join spills both sides to disk partitions and reads them back → <code>2</code> passes (I/O triples!).",
          "Notice: only the <em>smaller</em> build side must fit in <code>work_mem</code>; the 50,000-page probe side streams through 1 page at a time."
        ],
        result: "Hash Join cost jumps abruptly the instant build pages > work_mem (Grace Hash spill cliff)."
      },
      predict: {
        q: "work_mem drops from 16,384 pages to 4,000. The 10,000-page build side no longer fits. What happens to the Hash Join?",
        options: ["It fails with an out-of-memory error", "It spills: both sides are written to disk in partitions and read back, roughly tripling the I/O", "Nothing: the optimizer just picks a bigger hash table"],
        answer: 1,
        reveal: "This is a <b>grace hash join</b>: it splits both inputs into partitions small enough to fit, writes them to disk, then joins each pair of partitions. Every page is written once and read once more, so one extra pass costs 2x the pages. The cost jumps at the exact page count where the build side stops fitting: a spill cliff."
      },
      lab: "joins",
      labIntro: "Drag the row counts and work_mem. Three bars show each algorithm's cost; the cheapest is picked. Watch the Hash Join bar jump when the build side crosses work_mem, and watch Nested Loop win only while the outer side is tiny.",
      labSteps: [
        "With <code>50,000</code> outer / <code>200,000</code> inner rows, drag <strong>work_mem</strong> below <code>10,000</code> pages: watch the Hash Join bar turn red and triple in height.",
        "Reset <strong>work_mem</strong> to <code>16,500</code> and drag <strong>Outer rows</strong> down to <code>500</code>: watch Nested Loop turn green and win.",
        "Toggle <strong>Index on inner join key</strong> to <strong>No</strong> and see Nested Loop skyrocket because every outer row must rescan the whole inner table."
      ],
      code: [
        "build = pages(smaller)",
        "passes = 1",
        "if build > work_mem:",
        "  passes += ceil(log(build/work_mem,",
        "                     work_mem - 1))",
        "io = (build + probe) * (1 + 2*(passes-1))"
      ],
      codeNote: "Each partitioning pass splits the input into up to <code>work_mem − 1</code> pieces (one page of memory is kept for reading), so the log counts how many splits it takes before each piece fits. Each extra pass re-writes and re-reads every page of both sides. Sort-Merge pays a similar cliff when a sort no longer fits: it writes sorted runs to disk and merges them.",
      codeWalkthrough: [
        { line: "if build > work_mem: passes += ...", note: "Triggers external partitioning the moment the smaller table exceeds work_mem." },
        { line: "io = (build + probe) * (1 + 2*(passes-1))", note: "Each extra pass adds 1 full write + 1 full read of BOTH tables (+2x I/O)." }
      ],
      flip: "Shrink the outer table to 500 rows with an index on the inner key. Nested Loop costs 500 probes × 5 random reads × 4 units = 10,000 units and wins. Grow it to 50,000 rows: 250,000 random reads, about 1,000,000 units, and Hash Join (about 73,500 units) wins by more than 10x. The row count decides the algorithm, which is why lessons 1 and 3 matter.",
      transfer: {
        q: "Held-out case: build side 30,000 pages, probe side 100,000 pages, work_mem 32,000 pages. Does the Hash Join spill?",
        options: ["Yes: 30,000 + 100,000 is more than 32,000", "No: only the build side must fit, and 30,000 < 32,000", "Yes: the probe side never fits"],
        answer: 1,
        why: "Only the hash table of the build side lives in memory. The probe side streams through one page at a time. The build fits, so one pass: 130,000 page reads."
      },
      takeaway: {
        summary: "Nested Loop wins on tiny outer inputs, Hash Join wins on medium/large inputs until the build table overflows work_mem and spills to disk.",
        next: "Joining 2 tables has 2 orders (A⋈B or B⋈A). What happens when a query joins 6 or 12 tables? Lesson 5 counts the combinatorial explosion."
      }
    },
    {
      id: "join-order",
      act: "Act II · Lesson 5 of 8",
      navLabel: "5 · Join Explosion",
      title: "5. Join order explosion",
      subtitle: "See why joining just 6 tables creates 30,240 candidate join trees—and 12 tables explodes to 28 trillion.",
      hook: `<p>With three tables A, B and C there are several ways to join them (the symbol ⋈ means join): (A⋈B)⋈C, A⋈(B⋈C), (A⋈C)⋈B, and each with the sides swapped. A <b>join tree</b> is one such shape: the leaves are tables, each inner node is a join.</p>
<p>A <b>left-deep</b> tree always joins the running result with one fresh table: ((A⋈B)⋈C)⋈D. A <b>bushy</b> tree may join two intermediate results together: (A⋈B)⋈(C⋈D).</p>
<p>Each shape has its own cost, because the intermediate result after the first join can be tiny or enormous.</p>`,
      teach: `<p>If you join two tables <code>A</code> and <code>B</code>, you only have two choices: <code>A ⋈ B</code> or <code>B ⋈ A</code> (picking which is the smaller build table). With 4, 6, or 10 tables, every intermediate join creates a temporary result whose size determines how fast the next join runs.</p>
<p>We classify <strong>join trees</strong> into two families: <strong>left-deep</strong> trees (every join pairs a running intermediate result with one fresh base table—great for pipelining and index probes) and <strong>bushy</strong> trees (any subtree can join any other subtree, like <code>(A ⋈ B) ⋈ (C ⋈ D)</code>).</p>
<p>Counting every ordering and tree shape grows super-exponentially: <code>6</code> tables already give <code>30,240</code> bushy plans, and <code>12</code> tables explode to <code>28 trillion</code>—far too many to ever test one by one.</p>`,
      worked: {
        title: "Worked Example: Counting All Join Trees for 4 vs. 6 Tables",
        steps: [
          "For <code>n = 4</code> tables: left-deep permutations = <code>4! = 24</code>; bushy trees = <code>(2×4 − 2)! ÷ (4 − 1)! = 6! ÷ 3! = 720 ÷ 6 = 120</code>.",
          "For <code>n = 6</code> tables: left-deep permutations = <code>6! = 720</code>.",
          "Bracket shapes for 6 tables = <code>Catalan(5) = 42</code> shapes.",
          "Multiply shapes × table orders = <code>42 × 720 = 30,240</code> bushy join trees!"
        ],
        result: "Brute-forcing every join tree fails by n = 8..10 tables; optimizers need a smarter pruning trick."
      },
      predict: {
        q: "How many bushy join trees exist for 6 tables, counting the order of the two sides of every join?",
        options: ["720", "30,240", "2,000"],
        answer: 1,
        reveal: "The count is (2n−2)! ÷ (n−1)!. For n = 6 that is 10! ÷ 5! = 3,628,800 ÷ 120 = 30,240. For 10 tables it is 17.6 billion. The optimizer cannot cost them all one by one."
      },
      lab: "explosion",
      labIntro: "Drag the table count. Bushy counts (2n−2)! ÷ (n−1)!, left-deep counts n!. The shapes alone, ignoring which table goes where, follow the Catalan numbers.",
      labSteps: [
        "Start at <code>n = 6</code> and read the three bars (note the log scale!): <code>30,240</code> bushy vs. <code>720</code> left-deep.",
        "Drag <strong>Tables (n)</strong> down to <code>4</code> to verify <code>120</code> bushy and <code>24</code> left-deep.",
        "Drag <strong>Tables (n)</strong> up to <code>12</code> and watch bushy explode past <code>28 trillion</code>."
      ],
      code: [
        "bushy    = fact(2*n - 2) / fact(n - 1)",
        "leftdeep = fact(n)",
        "shapes   = fact(2*n - 2) /",
        "           (fact(n) * fact(n-1))"
      ],
      codeNote: "A <b>Catalan number</b> counts the ways to fully bracket a list; n tables need Catalan(n−1) shapes, 42 for n = 6. Multiplying by the n! ways to assign tables to leaves gives the bushy count: 42 × 720 = 30,240. Restricting to left-deep trees cuts 30,240 to 720 for 6 tables, and every left-deep plan can stream: the inner side is always a base table with an index.",
      codeWalkthrough: [
        { line: "bushy = fact(2*n - 2) / fact(n - 1)", note: "Counts all binary join trees with n labeled leaves (both left/right swaps included)." },
        { line: "leftdeep = fact(n)", note: "Restricting inner inputs to base tables cuts n=6 from 30,240 down to 720." }
      ],
      flip: "Set n to 12. Bushy: 28 trillion. Left-deep: 479 million. Still too many to try, so lesson 6 shows the trick that makes it 2<sup>n</sup> instead of n!.",
      transfer: {
        q: "Held-out case: 4 tables. How many bushy trees and how many left-deep trees?",
        options: ["120 bushy, 24 left-deep", "24 bushy, 120 left-deep", "720 bushy, 24 left-deep"],
        answer: 0,
        why: "(2×4−2)! ÷ (4−1)! = 720 ÷ 6 = 120 bushy. 4! = 24 left-deep."
      },
      takeaway: {
        summary: "Join trees grow factorially (30,240 at 6 tables; 28 trillion at 12), making exhaustive tree enumeration impossible.",
        next: "Lesson 6 shows Patricia Selinger’s famous 1979 dynamic-programming algorithm that collapses n! down to 2^n subsets."
      }
    },
    {
      id: "selinger",
      act: "Act II · Lesson 6 of 8",
      navLabel: "6 · Selinger DP",
      title: "6. Selinger dynamic programming",
      subtitle: "Solve join ordering bottom-up by table subset while keeping slightly dearer sorted plans alive for later joins.",
      hook: `<p>Lesson 5 left millions of join orders. The 1979 System R optimizer, named after Patricia Selinger, noticed one fact: the best plan for joining {A, B, C} always contains the best plan for some two of them. That is <b>optimal substructure</b>: a best whole is built from best parts.</p>
<p>So the optimizer builds best plans for every set of 1 table, then every set of 2, then 3, keeping only the cheapest plan per set (the code note below refines this: one per set and sort order). This is <b>dynamic programming</b>: solve small subproblems once, reuse them.</p>
<p>Three tables: orders (1,000,000 rows), customers (200,000), regions (50). The query as written says <code>FROM orders, regions, customers</code>.</p>`,
      teach: `<p>Instead of testing <code>n!</code> different sequences from scratch, Patricia Selinger's System R optimizer works bottom-up by <strong>subset</strong> using <strong>dynamic programming</strong>. First it finds the cheapest way to scan each 1-table subset, then every connected 2-table pair, then 3-table sets, pruning losing plans at every step (<strong>optimal substructure</strong>).</p>
<p>Two clever details make Selinger's algorithm work in practice: first, it skips disconnected pairs that share no join key (avoiding a disastrous <code>50,000,000</code>-row <strong>cross product</strong> between <code>orders</code> and <code>regions</code>!).</p>
<p>Second, it tracks <strong>interesting orders</strong>: if a Sort-Merge join outputs rows already sorted on a key needed by a later join or <code>ORDER BY</code>, Selinger keeps that sorted plan alongside the cheapest unsorted plan so the next step skips sorting for free.</p>`,
      worked: {
        title: "Worked Example: Joining orders (1M), customers (200k), regions (50)",
        steps: [
          "Query lists <code>FROM orders, regions, customers</code>. Note: <code>orders</code> joins <code>customers</code>, and <code>customers</code> joins <code>regions</code>—<code>orders</code> and <code>regions</code> share NO key.",
          "<strong>Naive left-to-right:</strong> Joins <code>orders × regions</code> first → <code>1,000,000 × 50 = 50,000,000</code>-row cross product!",
          "<strong>Selinger DP:</strong> Skips disconnected <code>{orders, regions}</code> completely. Costs only connected pairs: <code>{customers, regions}</code> (tiny 200k output) and <code>{orders, customers}</code>.",
          "Builds <code>orders ⋈ (customers ⋈ regions)</code> (or <code>customers, regions, orders</code>) avoiding the 50M explosion completely."
        ],
        result: "Selinger DP keeps only 1 best plan per connected subset + sort order—slashing 5 tables from 120 orders to 31 subsets."
      },
      predict: {
        q: "A naive optimizer joins tables in the order written: orders, then regions, then customers. orders and regions share no key. What happens at the first join?",
        options: ["It joins orders to customers first, because they share a key", "It forms every pair of an order and a region: 50,000,000 rows, a cross product", "It skips regions"],
        answer: 1,
        reveal: "With no join key between orders and regions, the only way to combine them is to pair every row with every row: a <b>cross product</b> of 50,000,000 rows. The next join then reads all of them. The written order has nothing to do with the cheapest order."
      },
      lab: "selinger",
      labIntro: "Run the enumeration. The table lists every subset with its cheapest plan. Compare the DP optimum to the naive left-to-right plan. Switch <b>interesting orders</b> (sort orders a later step can reuse) off and on: a Sort-Merge output is already sorted on its key, which makes the next Sort-Merge free.",
      labSteps: [
        "Inspect the table: notice <code>{orders, regions}</code> does not even appear because Selinger skips disconnected cross products, beating the naive plan by orders of magnitude.",
        "Toggle <strong>Interesting orders</strong> between <strong>On</strong> and <strong>Off</strong> and watch extra sorted Sort-Merge plans appear/disappear in the subset table.",
        "Toggle <strong>Left-deep only</strong> to <strong>Off (bushy too)</strong> and watch <code>considered</code> candidates increase."
      ],
      code: [
        "for size in 2..n:",
        "  for left in best(size-1):",
        "    for t in tables - left:",
        "      for alg in [NL, Hash, Merge]:",
        "        keep_cheapest(left | t, alg)"
      ],
      codeNote: "<code>NL</code> is Nested Loop, <code>Merge</code> is Sort-Merge, <code>left | t</code> is the set left plus table t. An <b>interesting order</b> is a sort order a later step can use: a join key, a GROUP BY or an ORDER BY. Selinger keeps one best plan per (set, order), not just per set, so a slightly dearer sorted plan can survive and win later.",
      codeWalkthrough: [
        { line: "for size in 2..n: for left in best(size-1):", note: "Builds larger subsets only from winning sub-plans—never re-testing bad subtrees." },
        { line: "keep_cheapest(left | t, alg)", note: "Stores one winner per (subset, interesting sort order) instead of one per full permutation." }
      ],
      flip: "Turn <b>left-deep only</b> off. The optimizer also considers bushy shapes, costs more candidates, and here finds the same cheapest plan. Turn <b>interesting orders</b> off and the plan table shrinks: fewer plans survive, and a plan that needed a sorted input loses its free sort.",
      transfer: {
        q: "Held-out case: 5 tables, left-deep only. How many subsets does the DP table hold, versus the 120 left-deep orders of lesson 5?",
        options: ["31 subsets (2^5 − 1)", "120 subsets", "5 subsets"],
        answer: 0,
        why: "One entry per non-empty subset: 2^5 − 1 = 31. Each entry keeps only its cheapest plan, so the 120 orders are never all materialized. The work is exponential in tables, but far below factorial."
      },
      takeaway: {
        summary: "Selinger DP prunes join search to connected subsets (2^n − 1) while preserving useful sort orders for downstream operators.",
        next: "Act III shifts to algebraic rewrites and production rescue: Lesson 7 shrinks joins and memory traffic with pushdown, filter ranking, and late materialization."
      }
    },
    {
      id: "pushdown",
      act: "Act III · Lesson 7 of 8",
      navLabel: "7 · Pushdown & Order",
      title: "7. Predicate pushdown, filter ordering and late materialization",
      subtitle: "Shrink joins by filtering early, rank cheap selective checks ahead of regexes, and defer reading wide columns until the end.",
      hook: `<p>A <b>predicate</b> is a filter such as <code>state = 'TX'</code>. The query says: join orders to customers, then keep TX rows. Taken literally, the join runs on 1,000,000 orders and the filter runs on the join output.</p>
<p><b>Predicate pushdown</b> moves the filter below the join, so the join sees 10% of the rows. Same answer, far less work.</p>`,
      teach: `<p>Before pricing joins, a smart optimizer rewrites your query tree into an equivalent, dramatically lighter shape using three rules:</p>
<p><strong>1. Predicate Pushdown:</strong> Move single-table filters (<strong>predicates</strong>) below joins so the join handles only surviving rows—if <code>state = 'TX'</code> keeps 10% of orders, pushing it down cuts join probe work by 10×.</p>
<p><strong>2. Filter Ordering:</strong> When multiple filters hit the same table, run cheap, selective checks (like <code>state = 'TX'</code>, cost 1) <em>before</em> expensive checks (like a 50-unit regex on notes), minimizing <code>cost_per_row ÷ (1 − selectivity)</code>.</p>
<p><strong>3. Late Materialization:</strong> In columnar or wide-row queries, carry only slim row IDs through filters and fetch heavy 2,000-byte text columns only for the 10% of rows that survive.</p>`,
      worked: {
        title: "Worked Example: Ordering Filter P (Cost 1, Keeps 50%) vs. Q (Cost 10, Keeps 1%)",
        steps: [
          "Input has <code>1,000</code> rows. Filter P costs <code>1</code> per row and drops <code>50%</code> (<code>rank = 1 ÷ 0.5 = 2.0</code>).",
          "Filter Q costs <code>10</code> per row and drops <code>99%</code> (<code>rank = 10 ÷ 0.99 ≈ 10.1</code>).",
          "<strong>Run Q first:</strong> <code>1,000 × 10 + 10 × 1 = 10,010</code> total units.",
          "<strong>Run P first (lower rank!):</strong> <code>1,000 × 1 + 500 × 10 = 6,000</code> total units—cutting cost by 40%!"
        ],
        result: "Push filters below joins, run lowest cost/(1−selectivity) filters first, and fetch wide columns last."
      },
      predict: {
        q: "The join is a Hash Join with orders as the probe side. Filter pushed down versus applied after the join: how does the probe side change?",
        options: ["Pushed: 100,000 rows probe. After: 1,000,000 rows probe and 1,000,000 join outputs are filtered", "No change: the filter costs the same wherever it runs", "After the join is cheaper, because the filter sees fewer columns"],
        answer: 0,
        why: "",
        reveal: "A filter never adds rows, so running it first can only shrink every step above it. Pushed down, the probe reads 100,000 rows. Left above the join, 1,000,000 rows probe and 1,000,000 output rows are tested one by one."
      },
      lab: "pushdown",
      labIntro: "Toggle pushdown and drag the selectivity. Then order the three filters: the cheapest-per-row-removed filter should run first. Finally toggle <b>late materialization</b> (fetch wide columns only for surviving rows) to see how many bytes the wide column fetch costs.",
      labSteps: [
        "Toggle <strong>Predicate pushdown</strong> between <strong>Pushed down</strong> and <strong>After the join</strong> at <code>10%</code> selectivity to see the <code>join input</code> shrink from 1M to 100k.",
        "Compare <strong>Filter order as written</strong> against <strong>best order</strong> (<code>state = TX → amount > 100 → regex on notes</code>).",
        "Toggle <strong>Late materialization</strong> between <strong>Late</strong> and <strong>Early</strong> to watch fetched bytes drop 10×."
      ],
      code: [
        "rank = cost_per_row / (1 - selectivity)",
        "filters.sort(key=rank)",
        "# cheap and selective first"
      ],
      codeNote: "Each filter pays its per-row cost on every row that reaches it, so the one that removes the most rows per unit of work goes first. <b>Late materialization</b> means carrying only the key through the filters and fetching wide columns, like a 2,000-byte description, only for the rows that survive.",
      codeWalkthrough: [
        { line: "rank = cost_per_row / (1 - selectivity)", note: "Prices each filter per eliminated row—smaller rank means better bang for the CPU buck." },
        { line: "filters.sort(key=rank)", note: "Cheapest-per-dropped-row runs first so expensive regexes see fewer rows." }
      ],
      flip: "Set the filter to 50% selective and watch the pushdown gain shrink to 2x. At 0.1% it is almost the whole join. Pushdown gains exactly what the filter removes.",
      transfer: {
        q: "Held-out case: filter P costs 1 unit per row and keeps 50%; filter Q costs 10 units per row and keeps 1%. Which runs first on 1,000 rows, and what is the total?",
        options: ["P first: 1,000 + 500×10 = 6,000", "Q first: 10,000 + 10×1 = 10,010", "Order does not matter"],
        answer: 0,
        why: "rank(P) = 1 ÷ 0.5 = 2, rank(Q) = 10 ÷ 0.99 ≈ 10.1. P first costs 6,000; Q first costs 10,010. The expensive filter runs on 500 rows instead of 1,000."
      },
      takeaway: {
        summary: "Algebraic pushdown, rank-ordered filters, and late materialization shrink the rows and bytes every downstream operator touches.",
        next: "Lesson 8 puts every piece together in a real-world debugging capstone: fixing a ~100x production slowdown caused by stale statistics."
      }
    },
    {
      id: "capstone",
      act: "Act III · Lesson 8 of 8",
      navLabel: "8 · ANALYZE Rescue",
      title: "8. Capstone: fix a stale-stats 100x slowdown",
      subtitle: "Diagnose a broken production EXPLAIN (ANALYZE) tree where stale stats cause a 100x slowdown—and fix it in one command.",
      hook: `<p>Statistics are collected by a command, <b>ANALYZE</b>, that samples the table and stores row counts, n_distinct, MCV lists and histograms. They go stale: a table loaded after ANALYZE still looks the way it looked before.</p>
<p>Last night <code>orders</code> had 200 rows when ANALYZE ran. Today it has 1,000,000. The query joins orders, customers, products and regions.</p>`,
      teach: `<p>Every optimizer is only as accurate as its table statistics. Databases do not recount millions of rows on every query—instead, a background command called <strong>ANALYZE</strong> samples tables periodically and saves row counts, <code>n_distinct</code>, MCV lists, and histograms.</p>
<p>When a bulk import loads <code>1,000,000</code> rows into <code>orders</code> after <code>ANALYZE</code> last saw <code>200</code> rows, the planner builds an entire multi-way join tree around that <code>200</code>-row lie: choosing an index <strong>Nested Loop</strong> that looks tiny on paper (<code>200 × 5 × 4 = 4,000</code> units) but fires <code>5,000,000</code> random disk reads at run time!</p>
<p>Running <code>EXPLAIN (ANALYZE)</code> reveals the smoking gun immediately: look for the lowest leaf scan where <code>estimated</code> and <code>actual</code> diverge—then run <code>ANALYZE</code> to restore the ~100x faster Hash Join plan.</p>`,
      worked: {
        title: "Worked Example: Bulk-Loaded orders (200 Estimated vs. 1,000,000 Actual)",
        steps: [
          "Stale stats tell the planner <code>orders</code> has <code>200</code> rows. It picks <code>Nested Loop (index)</code> with <code>orders</code> on the outer side.",
          "Planned cost looks tiny (~<code>4,000</code> units for 200 probes). Every node above inherits that <code>5,000x</code> underestimate.",
          "At execution time, <code>1,000,000</code> orders actually flow through → ~100× slower than the optimal plan!",
          "Run <code>ANALYZE</code>: stats update to <code>1,000,000</code>, planner flips to <strong>Hash Join</strong> with <code>orders</code> as probe side, and total cost drops ~100×."
        ],
        result: "When EXPLAIN (ANALYZE) shows a huge est vs. actual gap at a leaf scan, run ANALYZE—don’t rewrite the SQL."
      },
      predict: {
        q: "The optimizer believes orders has 200 rows. Which join algorithm does it pick for orders ⋈ customers, and what happens at run time?",
        options: ["Hash Join: always safe", "Nested Loop with an index probe per order: 200 probes planned, 1,000,000 probes executed", "Sort-Merge: it sorts the 200 rows"],
        answer: 1,
        reveal: "For 200 outer rows, 200 × 5 random reads × 4 units = about 4,000 units beats building a 10,000-page hash table. At run time the outer side is 1,000,000 rows: 5,000,000 random reads. The plan tree shows estimated versus actual rows at every node: the lie starts at the orders scan and every node above inherits it."
      },
      lab: "capstone",
      labIntro: "Inspect each node: tap it to see estimated versus actual rows and cost. Then run ANALYZE (refresh the statistics), re-plan, and compare the two plans. Drag the stale row count to see where the plan flips.",
      labSteps: [
        "Tap the red <code>orders</code> leaf node in the plan tree: read <code>est 200 · act 1M</code> (off by <code>5,000x</code>) and note how the gap propagates up every parent node.",
        "Click <strong>Run ANALYZE</strong>: watch all nodes turn green, the join flip to <code>Hash Join</code>, and cost drop by ~<code>100x</code>.",
        "Drag <strong>work_mem (pages)</strong> down to <code>4,000</code> after ANALYZE to see the optimizer adapt when memory is tight."
      ],
      code: [
        "EXPLAIN (ANALYZE)",
        "SELECT ... FROM orders o",
        "JOIN customers c ON c.id = o.cust_id",
        "-- rows=200 (actual rows=1000000)"
      ],
      codeNote: "<code>EXPLAIN (ANALYZE)</code> runs the query and prints both the estimated and the actual row count per node. A big gap at a leaf, and the same gap repeated above it, is the signature of stale or missing statistics. The fix is new statistics, not a rewritten query.",
      codeWalkthrough: [
        { line: "EXPLAIN (ANALYZE)", note: "Executes the query and annotates every plan node with actual rows beside estimated rows." },
        { line: "-- rows=200 (actual rows=1000000)", note: "A 5,000x gap at a leaf scan pinpoints stale statistics immediately." }
      ],
      flip: "Click <b>Run ANALYZE</b>. The orders estimate becomes 1,000,000, the bottom join flips to a Hash Join with orders as the probe side, and the cost drops by about 100x. Then try work_mem at 4,000 pages: the Hash Join spills and the optimizer reorders to keep the build side small.",
      transfer: {
        q: "Held-out case: stats say products has 20,000 rows and it still does, but orders grew from 1,000 to 5,000,000. Which node shows the first estimate-versus-actual gap?",
        options: ["The products scan", "The orders scan, and every join above it", "Only the top join"],
        answer: 1,
        why: "The gap starts at the leaf whose statistics are wrong. Joins multiply their inputs, so the gap propagates upward unchanged or larger. The products scan is correct and stays correct."
      },
      takeaway: {
        summary: "Cost-based optimizers turn statistics into fast scan and join plans; keeping statistics fresh with ANALYZE prevents 100x plan regressions.",
        next: "You now understand the entire planning pipeline inside PostgreSQL and DuckDB—run all 21 local Node planner assertions anytime from the course repo."
      }
    }
  ];

  // 3d-stage.js
  var format = (value) => Math.round(value).toLocaleString("en-US"), ink = [0.17, 0.21, 0.22], blue = [0.22, 0.42, 0.66], ochre = [0.87, 0.58, 0.19], rust = [0.73, 0.34, 0.24], teal = [0.21, 0.53, 0.48], paper = [0.93, 0.9, 0.84], tint = (color, factor) => color.map((v) => Math.min(1, v * factor)), clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  function element(tag, className, text) {
    let node = document.createElement(tag);
    return className && (node.className = className), text && (node.textContent = text), node;
  }
  function strip(faces, x0, x1, z0, z1, bottom, h0, h1, color) {
    let a = [x0, h0, z0], b = [x1, h1, z0], c = [x1, h1, z1], d = [x0, h0, z1], floor = (p) => [p[0], bottom, p[2]];
    for (let [u, v, shade] of [[a, b, 0.79], [b, c, 0.75], [c, d, 0.88], [d, a, 0.7]])
      faces.push({ points: [floor(u), floor(v), v, u], color: tint(color, shade) });
    faces.push({ points: [a, b, c, d], color });
  }
  function scenes(result) {
    let rows = [], surface = [], maxRows = Math.max(2e4, result.actual);
    strip(rows, -1.1, 1.1, -0.68, 0.68, -0.13, 0, 0, paper);
    for (let [x, count, color] of [[-0.82, result.est, blue], [0.18, result.actual, ochre]]) {
      let height = 2.06 * count / maxRows;
      strip(rows, x, x + 0.64, -0.36, 0.36, 0, height, height, color);
    }
    let limit = Math.ceil(maxRows * 1.15), maxCost = priceHookPlans(limit).indexLoop, xOf = (matches) => -2 + 4 * matches / limit, yOf = (cost) => 2.2 * cost / maxCost;
    strip(surface, -2.12, 2.12, -1, 1, -0.12, 0, 0, paper);
    for (let [key, z, color] of [["indexLoop", -0.89, rust], ["seqHash", 0.1, teal]]) {
      for (let i = 0; i < 16; i++) {
        let lo = Math.round(i * limit / 16), hi = Math.round((i + 1) * limit / 16), y0 = yOf(priceHookPlans(lo)[key]), y1 = yOf(priceHookPlans(hi)[key]);
        strip(surface, xOf(lo), xOf(hi), z, z + 0.79, 0, y0, y1, tint(color, i % 2 ? 1 : 1.07));
      }
      let marker = xOf(result.actual), height = yOf(priceHookPlans(result.actual)[key]) + 0.018;
      strip(surface, marker - 0.035, marker + 0.035, z - 0.015, z + 0.805, 0, height, height, ink);
    }
    return [rows, surface];
  }
  function gpu(canvas) {
    let gl = canvas.getContext("webgl", { alpha: !0, antialias: !0, depth: !0 });
    if (!gl) return null;
    let program = gl.createProgram();
    for (let [type, source] of [
      [gl.VERTEX_SHADER, "attribute vec3 pos, color; varying vec3 shade; void main(){ gl_Position=vec4(pos,1.); shade=color; }"],
      [gl.FRAGMENT_SHADER, "precision mediump float; varying vec3 shade; void main(){ gl_FragColor=vec4(shade,1.); }"]
    ]) {
      let shader = gl.createShader(type);
      gl.shaderSource(shader, source), gl.compileShader(shader), gl.attachShader(program, shader), gl.deleteShader(shader);
    }
    if (gl.linkProgram(program), !gl.getProgramParameter(program, gl.LINK_STATUS))
      return gl.deleteProgram(program), gl.getExtension("WEBGL_lose_context")?.loseContext(), null;
    gl.useProgram(program);
    let buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    for (let [name, offset] of [["pos", 0], ["color", 12]]) {
      let loc = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(loc), gl.vertexAttribPointer(loc, 3, gl.FLOAT, !1, 24, offset);
    }
    return gl.enable(gl.DEPTH_TEST), gl.depthFunc(gl.LEQUAL), {
      draw(faces, width, height) {
        let vertices = new Float32Array(faces.length * 36), cursor = 0;
        for (let { points, color } of faces)
          for (let i of [0, 1, 2, 0, 2, 3]) {
            let [x, y, depth] = points[i];
            vertices[cursor++] = 2 * x / width - 1, vertices[cursor++] = 1 - 2 * y / height, vertices[cursor++] = -depth / 10, vertices.set(color, cursor), cursor += 3;
          }
        gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight), gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT), gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.DYNAMIC_DRAW), gl.drawArrays(gl.TRIANGLES, 0, vertices.length / 6);
      },
      destroy() {
        gl.deleteBuffer(buffer), gl.deleteProgram(program), gl.getExtension("WEBGL_lose_context")?.loseContext();
      }
    };
  }
  function paint2d(ctx, faces, width, height) {
    ctx.clearRect(0, 0, width, height);
    let meanDepth = ({ points }) => points.reduce((sum, p) => sum + p[2], 0) / points.length;
    faces.sort((a, b) => meanDepth(a) - meanDepth(b));
    for (let { points, color } of faces) {
      ctx.beginPath();
      for (let [x, y] of points) ctx.lineTo(x, y);
      ctx.closePath(), ctx.fillStyle = "rgb(" + color.map((v) => Math.round(255 * v)).join(",") + ")", ctx.fill();
    }
  }
  var presets = [
    ["Austin orders · 2% Austin, 10% Texas", 0.02, 0.1],
    ["Fewer Austin orders · 0.5% Austin, 10% Texas", 5e-3, 0.1],
    ["More Texas orders · 2% Austin, 50% Texas", 0.02, 0.5]
  ];
  function mountQueryOptimizer3dStage(container, initialState = {}) {
    let settings = { mode: "independent", citySel: 0.02, stateSel: 0.1, ...initialState }, section = element("section", "qopt-stage");
    section.setAttribute("aria-label", "Join-plan cost surface");
    let title = element("h3", "", "What does a wrong row count cost?"), intro = element("p", "", "Find orders from Austin, Texas, and match each order to its customer. Switch how the database counts Austin orders and watch which plan it picks."), plate = element("div", "qopt-plate"), charts = ["Matching orders", "Work as more orders match"].map((heading) => {
      let chart = element("div", "qopt-chart"), plot = element("div", "qopt-space"), labels = element("div", "qopt-pills");
      return chart.append(element("h4", "", heading), plot, labels), plate.append(chart), { plot, labels };
    }), canvas = element("canvas", "qopt-canvas");
    canvas.setAttribute("aria-hidden", "true"), plate.prepend(canvas);
    let renderer = gpu(canvas), ctx;
    function useCanvas() {
      let replacement = canvas.cloneNode(!1);
      canvas.replaceWith(replacement), canvas = replacement, ctx = canvas.getContext("2d"), renderer = null, section.dataset.renderer = "canvas2d";
    }
    section.dataset.renderer = "webgl", renderer || useCanvas();
    let contextLost = () => {
      useCanvas(), schedule();
    };
    renderer && canvas.addEventListener("webglcontextlost", contextLost, { once: !0 });
    let method = element("p", "qopt-method", "Independence Stats multiplies the shares of orders from Austin and from Texas. Correlated Stats counts Austin orders once because every Austin order in this table already comes from Texas."), status = element("p", "qopt-result");
    status.setAttribute("aria-live", "polite");
    let controls = element("div", "qopt-controls"), modes = element("div", "toggle");
    modes.setAttribute("role", "group"), modes.setAttribute("aria-label", "Statistics");
    let buttons = ["independent", "correlated"].map((mode) => {
      let button = element("button");
      return button.type = "button", button.dataset.toggle = "Statistics", button.addEventListener("click", () => update({ mode })), modes.append(button), button;
    }), chooser = element("select");
    for (let [index, [name]] of presets.entries()) chooser.add(new Option(name, String(index)));
    chooser.add(new Option("Custom city share", "custom", !1, !1)), chooser.lastElementChild.disabled = !0, chooser.addEventListener("change", () => {
      let [, citySel, stateSel] = presets[Number(chooser.value)];
      update({ citySel, stateSel });
    });
    let selectorLabel = element("label", "", "Order mix");
    selectorLabel.append(chooser);
    let slider2 = element("input");
    Object.assign(slider2, { type: "range", min: "0.005", max: "0.1", step: "0.005" }), slider2.dataset.slider = "city = Austin selectivity", slider2.addEventListener("input", () => update({ citySel: Number(slider2.value) }));
    let share = element("span"), sliderLabel = element("label");
    sliderLabel.append(share, slider2);
    let reset = element("button", "qopt-reset", "Reset view");
    reset.type = "button", reset.addEventListener("click", () => {
      yaw = -0.36, pitch = 0.38, schedule();
    });
    let hint = element("span", "qopt-hint", "Drag the plot or use its arrow keys to turn it."), camera = element("div", "qopt-camera");
    camera.append(hint, reset), controls.append(modes, selectorLabel, sliderLabel);
    let caption = element("p", "qopt-caption", "Taller columns mean more orders. Each ribbon rises with the work of its plan as matches increase from left to right. The dark band marks the real count. One cost unit is the work of reading one block of nearby rows.");
    section.append(title, intro, plate, caption, status, method, controls, camera), container.append(section);
    let yaw = -0.36, pitch = 0.38, frame = 0, geometry;
    function draw() {
      frame = 0;
      let box = plate.getBoundingClientRect();
      if (!box.width || !box.height) return;
      let ratio = Math.min(devicePixelRatio || 1, 2), w = Math.round(box.width * ratio), h = Math.round(box.height * ratio);
      (canvas.width !== w || canvas.height !== h) && (canvas.width = w, canvas.height = h);
      let faces = [], sinY = Math.sin(yaw), cosY = Math.cos(yaw), sinP = Math.sin(pitch), cosP = Math.cos(pitch);
      for (let [index, chart] of charts.entries()) {
        let rect = chart.plot.getBoundingClientRect(), projected = geometry[index].map(({ points: points2, color }) => ({
          color,
          points: points2.map(([x, y, z]) => {
            let d = -x * sinY + z * cosY;
            return [x * cosY + z * sinY, d * sinP - y * cosP, d * cosP + y * sinP];
          })
        })), points = projected.flatMap((face) => face.points), xs = points.map(([x]) => x), ys = points.map(([, y]) => y), left = Math.min(...xs), right = Math.max(...xs), top = Math.min(-1.6, ...ys), bottom = Math.max(...ys), scale = Math.min((rect.width - 16) / (right - left), (rect.height - 16) / (bottom - top));
        for (let face of projected)
          for (let p of face.points)
            p[0] = rect.left - box.left + rect.width / 2 + (p[0] - (left + right) / 2) * scale, p[1] = rect.top - box.top + rect.height / 2 + (p[1] - (top + bottom) / 2) * scale;
        faces.push(...projected);
      }
      if (renderer) return renderer.draw(faces, box.width, box.height);
      ctx && (ctx.setTransform(w / box.width, 0, 0, h / box.height, 0, 0), paint2d(ctx, faces, box.width, box.height));
    }
    function schedule() {
      frame || (frame = requestAnimationFrame(draw));
    }
    plate.tabIndex = 0, plate.setAttribute("role", "group"), plate.setAttribute("aria-label", "Rotate the chart with the arrow keys");
    let drag;
    plate.addEventListener("pointerdown", (e) => {
      drag = { x: e.clientX, y: e.clientY, id: e.pointerId }, plate.setPointerCapture(e.pointerId);
    }), plate.addEventListener("pointermove", (e) => {
      e.pointerId === drag?.id && (yaw = clamp(yaw + (e.clientX - drag.x) * 9e-3, -1.3, 1.3), pitch = clamp(pitch + (e.clientY - drag.y) * 8e-3, 0.12, 1.1), drag.x = e.clientX, drag.y = e.clientY, schedule());
    }), plate.addEventListener("lostpointercapture", () => {
      drag = null;
    }), plate.addEventListener("keydown", (e) => {
      let delta = { ArrowRight: [0.12, 0], ArrowLeft: [-0.12, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }[e.key];
      delta && (e.preventDefault(), yaw = clamp(yaw + delta[0], -1.3, 1.3), pitch = clamp(pitch + delta[1], 0.12, 1.1), schedule());
    });
    function update(changes, notify = !0) {
      Object.assign(settings, changes);
      let result = hookPlans(settings);
      geometry = scenes(result);
      let prices = priceHookPlans(result.actual), independent = hookPlans({ ...settings, mode: "independent" });
      buttons[0].textContent = "Independence Stats (" + format(independent.error) + "× Underestimate)", buttons[1].textContent = "Correlated Stats (Exact)", buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === 0 == (settings.mode === "independent")))), slider2.value = String(settings.citySel), share.textContent = "City = Austin selectivity (share of orders) · " + Number((settings.citySel * 100).toFixed(1)) + "%";
      let preset = presets.findIndex(([, c, s]) => c === settings.citySel && s === settings.stateSel);
      chooser.value = preset < 0 ? "custom" : String(preset), charts[0].labels.replaceChildren(element("span", "qopt-est", "Estimate " + format(result.est)), element("span", "qopt-actual", "Actual " + format(result.actual))), charts[1].labels.replaceChildren(element("span", "qopt-loop", "Index + loop " + format(prices.indexLoop)), element("span", "qopt-hash", "Scan + hash " + format(prices.seqHash))), status.replaceChildren(element("strong", "", result.scan + " + " + result.join + ". "), document.createTextNode(
        "Finding each customer separately costs " + format(prices.loop) + " units for the lookups alone. Reading orders in order and matching customers in a lookup table costs " + format(prices.seqHash) + " units in total."
      )), schedule(), notify && settings.onChange?.({ mode: settings.mode, stateSel: settings.stateSel, citySel: settings.citySel });
    }
    let observer = new ResizeObserver(schedule);
    return observer.observe(plate), update({}, !1), {
      update,
      destroy() {
        observer.disconnect(), cancelAnimationFrame(frame), canvas.removeEventListener("webglcontextlost", contextLost), renderer?.destroy(), section.remove();
      }
    };
  }

  // <stdin>
  var activeStage, el = (tag, attrs = {}, children = []) => {
    let n = document.createElement(tag);
    for (let [k, v] of Object.entries(attrs))
      k === "html" ? n.innerHTML = v : k === "text" ? n.textContent = v : k.startsWith("on") ? n.addEventListener(k.slice(2), v) : n.setAttribute(k, v);
    for (let c of children) n.append(c);
    return n;
  }, svgNS = "http://www.w3.org/2000/svg", svg = (tag, attrs = {}, text) => {
    let n = document.createElementNS(svgNS, tag);
    for (let [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    return text !== void 0 && (n.textContent = text), n;
  }, fmt = (n) => Math.round(n).toLocaleString("en-US"), short = (n) => n >= 1e6 ? (n / 1e6).toFixed(n % 1e6 ? 1 : 0) + "M" : n >= 1e3 ? Math.round(n / 1e3) + "k" : String(Math.round(n)), fmtX = (n) => (n >= 10 ? Math.round(n) : n.toFixed(1)) + "x";
  function toggle(label, options, value, onchange) {
    let wrap = el("div", { class: "toggle", role: "group", "aria-label": label }), buttons = options.map(([v, text]) => {
      let btn = el("button", { type: "button", text, "aria-pressed": String(v === value), "data-toggle": label });
      return btn.addEventListener("click", () => {
        for (let o of buttons) o.setAttribute("aria-pressed", "false");
        btn.setAttribute("aria-pressed", "true"), onchange(v);
      }), btn;
    });
    return wrap.append(...buttons), el("div", {}, [el("span", { class: "toggle-label", text: label }), wrap]);
  }
  function slider(label, min, max, step2, value, oninput, show = (v) => fmt(v)) {
    let input = el("input", { type: "range", min, max, step: step2, value, "data-slider": label }), val = el("b", { text: show(value) });
    return input.addEventListener("input", () => {
      val.textContent = show(+input.value), oninput(+input.value);
    }), el("label", {}, [el("span", {}, [document.createTextNode(label + ": "), val]), input]);
  }
  var readout = (lines) => {
    let r = el("div", { class: "readout", "aria-live": "polite" });
    for (let [html, cls] of lines) r.append(el("div", { class: cls || "", html }));
    return r;
  };
  function drawPlan(pic, root, { onNode, selected } = {}) {
    pic.replaceChildren();
    let W = 360, NH = 44, VG = 24, depth = (n) => 1 + Math.max(0, ...n.children.map(depth)), leaves = (n) => n.children.length ? n.children.reduce((a, c) => a + leaves(c), 0) : 1, H = depth(root) * (NH + VG) + 10;
    pic.setAttribute("viewBox", `0 0 ${W} ${H}`);
    let slot = (W - 8) / leaves(root), NW = Math.min(150, slot - 6), id = 0, next = 4, place = (n, y) => {
      if (n._y = y, n._id = id++, !n.children.length) {
        n._x = next + slot / 2, next += slot;
        return;
      }
      n.children.forEach((c) => place(c, y + NH + VG)), n._x = (n.children[0]._x + n.children[n.children.length - 1]._x) / 2;
    };
    place(root, 6);
    let draw = (n) => {
      for (let c of n.children)
        pic.append(svg("line", { x1: n._x, y1: n._y + NH, x2: c._x, y2: c._y })), draw(c);
      let cls = "node" + (n.bad ? " bad" : "") + (n.good ? " good" : "") + (selected === n._id ? " sel" : ""), label = n.table ? NW < 120 ? n.table : `${n.op}: ${n.table}` : n.op, g = svg("g", { class: cls, "data-node": n._id, role: "button", tabindex: "0", "aria-label": `${label}, estimated ${fmt(n.rows)} rows${n.actual != null ? `, actual ${fmt(n.actual)}` : ""}` });
      g.append(svg("rect", { x: n._x - NW / 2, y: n._y, width: NW, height: NH, rx: 4 })), g.append(svg("text", { x: n._x, y: n._y + 17, "text-anchor": "middle" }, label.length > NW / 6.8 ? label.slice(0, Math.floor(NW / 6.8) - 1) + "…" : label));
      let num = NW < 120 ? short : fmt, rowsTxt = n.actual != null && Math.round(n.actual) !== Math.round(n.rows) ? `est ${num(n.rows)} · act ${num(n.actual)}` : `rows ${num(n.rows)}`;
      g.append(svg("text", { x: n._x, y: n._y + 34, "text-anchor": "middle", class: n.actual != null && n.actual / Math.max(1, n.rows) >= 2 ? "err" : "small" }, rowsTxt));
      let act = () => onNode && onNode(n);
      g.addEventListener("click", act), g.addEventListener("keydown", (e) => {
        (e.key === "Enter" || e.key === " ") && (e.preventDefault(), act());
      }), pic.append(g);
    };
    draw(root);
  }
  var inspector = () => el("div", { class: "inspect", "aria-live": "polite", text: "Tap a node to inspect its estimated and actual rows." }), inspectNode = (box, n) => {
    let err = n.actual != null ? cardinalityError(n.actual, n.rows) : 1;
    box.innerHTML = `<b>${n.table ? n.op + " on " + n.table : n.op}</b> · estimated ${fmt(n.rows)} rows` + (n.actual != null ? ` · actual ${fmt(n.actual)} rows · estimate off by <b>${fmtX(err)}</b>` : "") + ` · cost ${fmt(n.cost)}`;
  }, toTree = (p, actual, parentOp) => ({ op: p.table && parentOp === "Nested Loop (index)" ? "Index Scan" : p.op, table: p.table, rows: p.rows, actual: actual ? actual.rows : void 0, cost: actual ? actual.cost : p.cost, children: p.children.map((c, i) => toTree(c, actual ? actual.children[i] : void 0, p.op)) });
  function bars(pic, items, { height = 150 } = {}) {
    pic.replaceChildren();
    let W = 360;
    pic.setAttribute("viewBox", `0 0 ${W} ${height}`);
    let max = Math.max(...items.map((i) => i.value), 1), bw = (W - 20) / items.length;
    items.forEach((it, i) => {
      let h = Math.max(2, (height - 48) * it.value / max), x = 10 + i * bw + 6;
      pic.append(svg("rect", { x, y: height - 30 - h, width: bw - 12, height: h, class: "bar " + (it.cls || "") })), pic.append(svg("text", { x: x + (bw - 12) / 2, y: height - 34 - h, "text-anchor": "middle" }, it.valueText || fmt(it.value))), pic.append(svg("text", { x: x + (bw - 12) / 2, y: height - 12, "text-anchor": "middle" }, it.label));
    }), pic.append(svg("line", { x1: 10, y1: height - 30, x2: W - 10, y2: height - 30, class: "axis" }));
  }
  var labs = {
    hook(box) {
      let s = { mode: "independent", citySel: 0.02, stateSel: 0.1 }, pic = svg("svg", { class: "plan", role: "img", "aria-label": "Plan tree" }), info = inspector(), out = el("div"), render2 = (settings) => {
        Object.assign(s, settings);
        let h = hookPlans(s), scanNode = { op: h.scan, table: "orders", rows: h.est, actual: h.actual, cost: h.scan === "Index Scan" ? indexScanCost(1e6, h.est / 1e6) : seqScanCost(1e6), children: [], bad: h.error >= 2 }, inner = h.join === "Nested Loop" ? { op: "Index Scan", table: "customers", rows: 1, actual: 1, cost: COST.probeReads * COST.randomPage, children: [] } : { op: "Seq Scan", table: "customers", rows: 1e6, actual: 1e6, cost: seqScanCost(1e6), children: [] }, root = { op: h.join, rows: h.est, actual: h.actual, cost: h.actualJoinCost, children: [scanNode, inner], bad: h.join === "Nested Loop" && h.error >= 2, good: h.join === "Hash Join" };
        drawPlan(pic, root, { onNode: (n) => inspectNode(info, n) }), out.replaceChildren(readout([
          [`Estimate <b class="big">${fmt(h.est)}</b> rows · truth <b class="big">${fmt(h.actual)}</b> rows · off by <b>${fmtX(h.error)}</b>`, h.error >= 2 ? "bad" : "good"],
          [`Plan: <b>${h.scan}</b> on orders, then <b>${h.join}</b> with customers. Planned cost ${fmt(h.estCost)}.`],
          [`Real cost of that plan on ${fmt(h.actual)} rows: <b>${fmt(h.actualCost)}</b>` + (h.join === "Nested Loop" ? ` (${fmt(h.randomIOs)} random page reads). The join alone costs ${fmt(h.actualCostIfNL)}.` : "."), h.join === "Nested Loop" ? "bad" : "good"]
        ]));
      }, stageHost = el("div");
      box.append(stageHost, pic, info, out), activeStage = mountQueryOptimizer3dStage(stageHost, { ...s, onChange: render2 }), render2();
    },
    crossover(box) {
      let s = { rows: 1e6, sel: 0.05, corr: 0 }, pic = svg("svg", { class: "chart", role: "img", "aria-label": "Cost versus selectivity" }), out = el("div"), render2 = () => {
        pic.replaceChildren();
        let W = 360, H = 190, L = 44, B = 30;
        pic.setAttribute("viewBox", `0 0 ${W} ${H}`);
        let maxSel = 0.2, seq = seqScanCost(s.rows), maxC = Math.max(seq * 2, indexScanCost(s.rows, maxSel, { correlation: s.corr })), X = (sel) => L + (W - L - 10) * sel / maxSel, Y = (c) => H - B - (H - B - 10) * Math.min(c, maxC) / maxC, d = "";
        for (let i = 0; i <= 60; i++) {
          let sel = maxSel * i / 60;
          d += (i ? "L" : "M") + X(sel).toFixed(1) + " " + Y(indexScanCost(s.rows, sel, { correlation: s.corr })).toFixed(1) + " ";
        }
        pic.append(svg("line", { x1: L, y1: Y(seq), x2: W - 10, y2: Y(seq), class: "chart-line seq" }), svg("path", { d, class: "chart-line idx" })), pic.append(svg("line", { x1: L, y1: H - B, x2: W - 10, y2: H - B, class: "axis" }), svg("line", { x1: L, y1: 10, x2: L, y2: H - B, class: "axis" })), pic.append(svg("text", { x: W - 12, y: Y(seq) - 4, "text-anchor": "end" }, "Seq Scan"), svg("text", { x: L + 4, y: 20 }, "Index Scan")), [0, 0.05, 0.1, 0.15, 0.2].forEach((t) => pic.append(svg("text", { x: X(t), y: H - 12, "text-anchor": "middle" }, t * 100 + "%"))), pic.append(svg("text", { x: 4, y: 16 }, "cost"));
        let cur = chooseScan(s.rows, s.sel, { correlation: s.corr });
        pic.append(svg("circle", { cx: X(s.sel), cy: Y(cur.idx), r: 5, class: "chart-dot" }));
        let cross = crossoverSelectivity(s.rows, { correlation: s.corr });
        out.replaceChildren(readout([
          [`At ${(s.sel * 100).toFixed(1)}%: Seq Scan ${fmt(cur.seq)} · Index Scan ${fmt(cur.idx)} · pick <b class="big">${cur.choice}</b>`, cur.choice === "Seq Scan" ? "good" : ""],
          [`Crossover at <b>${(cross * 100).toFixed(2)}%</b> selectivity for correlation ${s.corr.toFixed(2)}.`]
        ]));
      };
      box.append(pic, el("div", { class: "controls" }, [
        slider("Selectivity", 1e-3, 0.2, 1e-3, s.sel, (v) => {
          s.sel = v, render2();
        }, (v) => (v * 100).toFixed(1) + "%"),
        slider("Correlation (index order vs disk order)", 0, 1, 0.05, s.corr, (v) => {
          s.corr = v, render2();
        }, (v) => v.toFixed(2)),
        slider("Rows", 1e5, 5e6, 1e5, s.rows, (v) => {
          s.rows = v, render2();
        })
      ]), out), render2();
    },
    histogram(box) {
      let s = { hot: 0.6, value: 7 }, pic = svg("svg", { class: "hist", role: "img", "aria-label": "Value distribution and histogram buckets" }), out = el("div"), render2 = () => {
        let vals = skewedValues(1e4, 7, s.hot, 100), st = buildMCV(vals, 5), hist = equiDepthHistogram(vals, 10), uni = uniformSelectivity(st.nDistinct), mcv = mcvSelectivity(st, s.value), act = actualSelectivity(vals, s.value);
        pic.replaceChildren();
        let W = 360, H = 170;
        pic.setAttribute("viewBox", `0 0 ${W} ${H}`);
        let counts = /* @__PURE__ */ new Map();
        for (let v of vals) counts.set(v, (counts.get(v) || 0) + 1);
        let maxC = Math.max(...counts.values()), bw = (W - 20) / 100;
        for (let v = 1; v <= 100; v++) {
          let c = counts.get(v) || 0, h = (H - 50) * c / maxC;
          pic.append(svg("rect", { x: 10 + (v - 1) * bw, y: H - 40 - h, width: Math.max(1, bw - 0.5), height: h, class: "bar" + (v === s.value ? " bad" : "") }));
        }
        hist.bounds.forEach((b) => pic.append(svg("line", { x1: 10 + (b - 1) * bw, y1: H - 40, x2: 10 + (b - 1) * bw, y2: H - 30, class: "mark" }))), pic.append(svg("text", { x: 10, y: H - 10 }, "city 1"), svg("text", { x: W - 10, y: H - 10, "text-anchor": "end" }, "city 100"), svg("text", { x: W / 2, y: H - 10, "text-anchor": "middle" }, "red ticks: 10 equi-depth bucket bounds"));
        let row = (name, sel) => `<tr><td>${name}</td><td>${(sel * 100).toFixed(2)}%</td><td>${fmt(sel * 1e4)}</td><td class="${Math.abs(sel - act) / act > 0.5 ? "bad" : ""}">${fmtX(Math.max(sel, act) / Math.max(1e-9, Math.min(sel, act)))}</td></tr>`;
        out.innerHTML = `<table class="stats"><thead><tr><th>Estimate for city = ${s.value}</th><th>selectivity</th><th>rows</th><th>error</th></tr></thead><tbody>${row("Uniform (1 / n_distinct)", uni)}${row("MCV list (top 5)", mcv)}${row("Truth", act)}</tbody></table><p class="note">Histogram: rows with city &lt; 8 estimated at ${(histSelectivityLT(hist, 8) * 100).toFixed(1)}%, truth ${(vals.filter((v) => v < 8).length / 100).toFixed(1)}%.</p>`;
      };
      box.append(pic, el("div", { class: "controls" }, [
        slider("Hot share of city 7", 0, 0.9, 0.05, s.hot, (v) => {
          s.hot = v, render2();
        }, (v) => (v * 100).toFixed(0) + "%"),
        slider("Filter value (city =)", 1, 100, 1, s.value, (v) => {
          s.value = v, render2();
        })
      ]), out), render2();
    },
    joins(box) {
      let s = { outer: 5e4, inner: 2e5, mem: 16384, idx: !0 }, pic = svg("svg", { class: "bars", role: "img", "aria-label": "Join algorithm costs" }), out = el("div"), render2 = () => {
        let nl = nestedLoopCost(s.outer, s.inner, { innerIndexed: s.idx }), hj = hashJoinCost(Math.min(s.outer, s.inner), Math.max(s.outer, s.inner), s.mem), sm = sortMergeCost(s.outer, s.inner, s.mem), min = Math.min(nl, hj.cost, sm.cost);
        bars(pic, [{ label: "Nested Loop", value: nl, cls: nl === min ? "good" : "" }, { label: "Hash Join", value: hj.cost, cls: hj.cost === min ? "good" : hj.spilled ? "bad" : "" }, { label: "Sort-Merge", value: sm.cost, cls: sm.cost === min ? "good" : "" }]), out.replaceChildren(readout([
          [`Cheapest: <b class="big">${nl === min ? "Nested Loop" : hj.cost === min ? "Hash Join" : "Sort-Merge"}</b>`, "good"],
          [`Build side ${fmt(pagesOf(Math.min(s.outer, s.inner)))} pages vs work_mem ${fmt(s.mem)} pages: ${hj.spilled ? `<b>spills</b>, ${hj.passes} passes` : "fits, 1 pass"}.`, hj.spilled ? "bad" : ""]
        ]));
      };
      box.append(pic, el("div", { class: "controls" }, [
        slider("Outer rows", 100, 1e6, 100, s.outer, (v) => {
          s.outer = v, render2();
        }),
        slider("Inner rows", 1e3, 2e6, 1e3, s.inner, (v) => {
          s.inner = v, render2();
        }),
        slider("work_mem (pages)", 500, 32e3, 500, s.mem, (v) => {
          s.mem = v, render2();
        }),
        toggle("Index on inner join key", [[!0, "Yes"], [!1, "No"]], s.idx, (v) => {
          s.idx = v, render2();
        })
      ]), out), render2();
    },
    explosion(box) {
      let s = { n: 6 }, pic = svg("svg", { class: "bars", role: "img", "aria-label": "Join order counts" }), out = el("div"), render2 = () => {
        let b = bushyTreeCount(s.n), l = leftDeepCount(s.n), c = catalan(s.n - 1);
        bars(pic, [{ label: "bushy", value: Math.log10(b) + 1, valueText: fmt(b), cls: "bad" }, { label: "left-deep", value: Math.log10(l) + 1, valueText: fmt(l) }, { label: "shapes", value: Math.log10(c) + 1, valueText: fmt(c), cls: "muted" }]), out.replaceChildren(readout([[`${s.n} tables: <b>${fmt(b)}</b> bushy trees, <b>${fmt(l)}</b> left-deep, ${fmt(c)} bracket shapes (bar heights are log scale).`]]));
      };
      box.append(pic, el("div", { class: "controls" }, [slider("Tables (n)", 2, 12, 1, s.n, (v) => {
        s.n = v, render2();
      })]), out), render2();
    },
    selinger(box) {
      let tables = [{ name: "orders", rows: 1e6 }, { name: "customers", rows: 2e5 }, { name: "regions", rows: 50 }], preds = [{ a: "orders", b: "customers", nd: 2e5 }, { a: "customers", b: "regions", nd: 50 }], s = { leftDeep: !0, io: !0 }, pic = svg("svg", { class: "plan", role: "img", "aria-label": "Best plan tree" }), info = inspector(), out = el("div"), render2 = () => {
        let r = selinger(tables, preds, { leftDeepOnly: s.leftDeep, interestingOrders: s.io }), naive = naiveLeftToRight([tables[0], tables[2], tables[1]], preds);
        drawPlan(pic, toTree(r.best), { onNode: (n) => inspectNode(info, n) });
        let rows = [...r.plans.values()].sort((a, b) => a.mask - b.mask || a.cost - b.cost).map((p) => `<tr><td>{${planTables(p).join(", ")}}${p.order ? " sorted on " + p.order : ""}</td><td>${p.op}</td><td>${fmt(p.rows)}</td><td>${fmt(p.cost)}</td></tr>`).join("");
        out.innerHTML = `<div class="readout"><div class="good">DP optimum: <b class="big">${fmt(r.best.cost)}</b> · order ${planTables(r.best).join(" ⋈ ")} · ${r.considered} candidates costed</div><div class="bad">Naive written order (orders, regions, customers): <b>${fmt(naive.cost)}</b> · ${fmtX(naive.cost / r.best.cost)} dearer</div></div><table class="stats"><thead><tr><th>Subset</th><th>top op</th><th>rows</th><th>cost</th></tr></thead><tbody>${rows}</tbody></table>`;
      };
      box.append(pic, info, el("div", { class: "controls" }, [
        toggle("Left-deep only", [[!0, "On"], [!1, "Off (bushy too)"]], s.leftDeep, (v) => {
          s.leftDeep = v, render2();
        }),
        toggle("Interesting orders", [[!0, "On"], [!1, "Off"]], s.io, (v) => {
          s.io = v, render2();
        }),
        (() => {
          let b = el("button", { type: "button", text: "Run enumeration again", class: "run", "data-action": "run" });
          return b.addEventListener("click", render2), el("div", { class: "stepper" }, [b]);
        })()
      ]), out), render2();
    },
    pushdown(box) {
      let s = { sel: 0.1, pushed: !0, late: !0, mem: 16384 }, pic = svg("svg", { class: "bars", role: "img", "aria-label": "Pushdown cost" }), out = el("div"), filters = [{ name: "state = TX", cost: 1, sel: 0.1 }, { name: "regex on notes", cost: 50, sel: 0.5 }, { name: "amount > 100", cost: 1, sel: 0.6 }], render2 = () => {
        let a = pushdownCost(1e6, 2e5, s.sel, s.mem, { pushed: !0 }), b = pushdownCost(1e6, 2e5, s.sel, s.mem, { pushed: !1 }), cur = s.pushed ? a : b;
        bars(pic, [{ label: "pushed down", value: a.cost, cls: s.pushed ? "good" : "muted" }, { label: "after join", value: b.cost, cls: s.pushed ? "muted" : "bad" }]);
        let best = orderFilters(filters), written = filterChainCost(filters, 1e6), ordered = filterChainCost(best, 1e6), bytesEarly = materializationBytes(1e6, s.sel, 8, 2e3, { late: !1 }), bytesLate = materializationBytes(1e6, s.sel, 8, 2e3, { late: !0 });
        out.replaceChildren(readout([
          [`Current: filter ${s.pushed ? "pushed below" : "applied after"} the join · join input ${fmt(cur.joinInput)} rows · cost <b class="big">${fmt(cur.cost)}</b> · pushdown gain ${fmtX(b.cost / a.cost)}`, s.pushed ? "good" : "bad"],
          [`Filter order as written: ${fmt(written.total)} · best order (${best.map((f) => f.name).join(" → ")}): <b>${fmt(ordered.total)}</b>`],
          [`Bytes fetched ${s.late ? "late" : "early"}: <b>${fmt((s.late ? bytesLate : bytesEarly) / 1e6)} MB</b> (early ${fmt(bytesEarly / 1e6)} MB, late ${fmt(bytesLate / 1e6)} MB).`, s.late ? "good" : "warn"]
        ]));
      };
      box.append(pic, el("div", { class: "controls" }, [
        toggle("Predicate pushdown", [[!0, "Pushed down"], [!1, "After the join"]], s.pushed, (v) => {
          s.pushed = v, render2();
        }),
        slider("Filter selectivity", 1e-3, 0.5, 1e-3, s.sel, (v) => {
          s.sel = v, render2();
        }, (v) => (v * 100).toFixed(1) + "%"),
        toggle("Late materialization", [[!0, "Late"], [!1, "Early"]], s.late, (v) => {
          s.late = v, render2();
        })
      ]), out), render2();
    },
    capstone(box) {
      let s = { stale: 200, mem: 16384, analyzed: !1, sel: null }, pic = svg("svg", { class: "plan", role: "img", "aria-label": "Executed plan tree with estimated and actual rows" }), info = inspector(), out = el("div"), render2 = () => {
        let sc = staleStatsScenario({ staleRows: s.stale, workMemPages: s.mem }), tree = s.analyzed ? toTree(sc.truth, replan(sc.truth, { orders: 1e6 }, s.mem)) : toTree(sc.chosen, sc.executed), mark = (n) => {
          n.actual != null && n.actual / Math.max(1, n.rows) >= 2 ? n.bad = !0 : s.analyzed && (n.good = !0), n.children.forEach(mark);
        };
        mark(tree), drawPlan(pic, tree, { onNode: (n) => inspectNode(info, n) }), out.replaceChildren(readout([
          s.analyzed ? [`After ANALYZE: estimate ${fmt(1e6)} = actual. Plan cost <b class="big">${fmt(sc.truth.cost)}</b>. Order ${planTables(sc.truth).join(" ⋈ ")}.`, "good"] : [`Stale stats say orders has ${fmt(s.stale)} rows. Planned cost ${fmt(sc.chosen.cost)}, executed cost <b class="big">${fmt(sc.executed.cost)}</b>: <b>${fmtX(sc.slowdown)}</b> slower than the plan a fresh ANALYZE finds (${fmt(sc.truth.cost)}).`, "bad"]
        ]));
      }, run = el("button", { type: "button", text: "Run ANALYZE", "data-action": "analyze" });
      run.addEventListener("click", () => {
        s.analyzed = !0, render2();
      });
      let undo = el("button", { type: "button", text: "Back to stale stats", "data-action": "stale" });
      undo.addEventListener("click", () => {
        s.analyzed = !1, render2();
      }), box.append(pic, info, el("div", { class: "controls" }, [
        el("div", { class: "stepper" }, [run, undo]),
        slider("Stale row count for orders", 100, 1e5, 100, s.stale, (v) => {
          s.stale = v, render2();
        }),
        slider("work_mem (pages)", 1e3, 32e3, 500, s.mem, (v) => {
          s.mem = v, render2();
        })
      ]), out), render2();
    }
  };
  function workedDiagram(id) {
    let pic = svg("svg", { viewBox: "0 0 640 155", role: "img", "aria-label": `Worked example diagram for ${id}` });
    return id === "correlation" ? pic.append(
      svg("text", { x: 18, y: 24, class: "lbl" }, "state = TX (10%) AND city = Austin (2%) on 1,000,000 Rows"),
      svg("rect", { x: 18, y: 42, width: 290, height: 86, rx: 6, fill: "#fdf2f2", stroke: "#8a1c1c" }),
      svg("text", { x: 32, y: 66, class: "lbl bad" }, "Independent Guess: 2,000 rows"),
      svg("text", { x: 32, y: 90, class: "lbl mono" }, "0.10 × 0.02 = 0.002 -> Nested Loop"),
      svg("text", { x: 32, y: 114, class: "lbl bad" }, "Actual: 100,000 random reads!"),
      svg("rect", { x: 332, y: 42, width: 290, height: 86, rx: 6, fill: "#eef6ef", stroke: "#1a6b2f" }),
      svg("text", { x: 346, y: 66, class: "lbl ok" }, "Correlated Stats: 20,000 rows"),
      svg("text", { x: 346, y: 90, class: "lbl mono" }, "Austin implies TX -> exact 2%"),
      svg("text", { x: 346, y: 114, class: "lbl ok" }, "Picks Seq Scan + Hash Join (fast)")
    ) : id === "scan-crossover" ? pic.append(
      svg("text", { x: 18, y: 24, class: "lbl" }, "5% Scattered Matches (50,000 Rows) on 50,000 Pages"),
      svg("text", { x: 18, y: 60, class: "lbl ok" }, "Seq Scan:"),
      svg("rect", { x: 150, y: 44, width: 115, height: 26, fill: "#1a6b2f" }),
      svg("text", { x: 278, y: 62, class: "lbl mono" }, "50,000 pages × 1 = 50,000 units"),
      svg("text", { x: 18, y: 104, class: "lbl bad" }, "Index Scan:"),
      svg("rect", { x: 150, y: 88, width: 460, height: 26, fill: "#8a1c1c" }),
      svg("text", { x: 150, y: 136, class: "lbl bad" }, "50,000 random reads × 4 = 200,000 units (4x slower!)")
    ) : id === "histograms" ? pic.append(
      svg("text", { x: 18, y: 24, class: "lbl" }, "10,000 Rows, 100 Cities: City 7 Holds 60%"),
      svg("rect", { x: 18, y: 42, width: 288, height: 84, rx: 6, fill: "#fdf2f2", stroke: "#8a1c1c" }),
      svg("text", { x: 32, y: 66, class: "lbl bad" }, "Uniform (1 / n_distinct)"),
      svg("text", { x: 32, y: 90, class: "lbl mono" }, "1 / 100 = 1% -> 100 rows"),
      svg("text", { x: 32, y: 112, class: "lbl bad" }, "60x TOO SMALL"),
      svg("rect", { x: 332, y: 42, width: 290, height: 84, rx: 6, fill: "#eef6ef", stroke: "#1a6b2f" }),
      svg("text", { x: 346, y: 66, class: "lbl ok" }, "MCV List + Histogram"),
      svg("text", { x: 346, y: 90, class: "lbl mono" }, "MCV[7] = 0.60 -> 6,000 rows"),
      svg("text", { x: 346, y: 112, class: "lbl ok" }, "Exact match (1.0x error)")
    ) : id === "join-algorithms" ? pic.append(
      svg("text", { x: 18, y: 24, class: "lbl" }, "Grace Hash Spill Cliff: 10,000-Page Build Side vs. work_mem"),
      svg("rect", { x: 18, y: 42, width: 288, height: 84, rx: 6, fill: "#eef6ef", stroke: "#1a6b2f" }),
      svg("text", { x: 32, y: 66, class: "lbl ok" }, "work_mem = 16,384 (FITS)"),
      svg("text", { x: 32, y: 90, class: "lbl mono" }, "10,000 < 16,384 -> 1 pass"),
      svg("text", { x: 32, y: 112, class: "lbl ok" }, "60,000 total pages read"),
      svg("rect", { x: 332, y: 42, width: 290, height: 84, rx: 6, fill: "#fdf2f2", stroke: "#8a1c1c" }),
      svg("text", { x: 346, y: 66, class: "lbl bad" }, "work_mem = 4,000 (SPILLS)"),
      svg("text", { x: 346, y: 90, class: "lbl mono" }, "10,000 > 4,000 -> 2 passes"),
      svg("text", { x: 346, y: 112, class: "lbl bad" }, "Write + re-read both -> ~3x I/O!")
    ) : id === "join-order" ? pic.append(
      svg("text", { x: 18, y: 24, class: "lbl" }, "6 Tables = 42 Shapes × 720 Orders = 30,240 Join Trees"),
      svg("rect", { x: 18, y: 44, width: 170, height: 64, rx: 6, fill: "#eef4ff", stroke: "#1d4ed8" }),
      svg("text", { x: 103, y: 68, "text-anchor": "middle", class: "lbl cobalt" }, "42 Shapes"),
      svg("text", { x: 103, y: 90, "text-anchor": "middle", class: "lbl mono" }, "Catalan(5)"),
      svg("text", { x: 205, y: 82, "text-anchor": "middle", class: "lbl" }, "×"),
      svg("rect", { x: 224, y: 44, width: 170, height: 64, rx: 6, fill: "#eef4ff", stroke: "#1d4ed8" }),
      svg("text", { x: 309, y: 68, "text-anchor": "middle", class: "lbl cobalt" }, "720 Orders"),
      svg("text", { x: 309, y: 90, "text-anchor": "middle", class: "lbl mono" }, "6! leaves"),
      svg("text", { x: 411, y: 82, "text-anchor": "middle", class: "lbl" }, "="),
      svg("rect", { x: 430, y: 44, width: 192, height: 64, rx: 6, fill: "#fdf2f2", stroke: "#8a1c1c" }),
      svg("text", { x: 526, y: 68, "text-anchor": "middle", class: "lbl bad" }, "30,240 Trees"),
      svg("text", { x: 526, y: 90, "text-anchor": "middle", class: "lbl bad" }, "(28T at 12 tables!)"),
      svg("text", { x: 18, y: 138, class: "lbl muted" }, "Left-deep cuts 6 tables to 720, yet still explodes at 12 tables (479M).")
    ) : id === "selinger" ? pic.append(
      svg("text", { x: 18, y: 24, class: "lbl" }, "FROM orders, regions, customers: Written Order vs. Selinger DP"),
      svg("rect", { x: 18, y: 42, width: 288, height: 84, rx: 6, fill: "#fdf2f2", stroke: "#8a1c1c" }),
      svg("text", { x: 32, y: 66, class: "lbl bad" }, "Naive: orders × regions first"),
      svg("text", { x: 32, y: 90, class: "lbl mono" }, "No shared key -> cross product"),
      svg("text", { x: 32, y: 112, class: "lbl bad" }, "1M × 50 = 50,000,000 rows!"),
      svg("rect", { x: 332, y: 42, width: 290, height: 84, rx: 6, fill: "#eef6ef", stroke: "#1a6b2f" }),
      svg("text", { x: 346, y: 66, class: "lbl ok" }, "Selinger DP: skip disconnected"),
      svg("text", { x: 346, y: 90, class: "lbl mono" }, "Joins customers ⋈ regions first"),
      svg("text", { x: 346, y: 112, class: "lbl ok" }, "Only 2^n subsets + sort orders")
    ) : id === "pushdown" ? pic.append(
      svg("text", { x: 18, y: 24, class: "lbl" }, "Rank Filters by cost / (1 - sel): P Runs Before Expensive Q"),
      svg("rect", { x: 18, y: 42, width: 288, height: 84, rx: 6, fill: "#eef6ef", stroke: "#1a6b2f" }),
      svg("text", { x: 32, y: 66, class: "lbl ok" }, "P first (rank 2.0 < 10.1)"),
      svg("text", { x: 32, y: 90, class: "lbl mono" }, "1,000×1 + 500×10 = 6,000"),
      svg("text", { x: 32, y: 112, class: "lbl ok" }, "Q only inspects 500 rows"),
      svg("rect", { x: 332, y: 42, width: 290, height: 84, rx: 6, fill: "#fdf2f2", stroke: "#8a1c1c" }),
      svg("text", { x: 346, y: 66, class: "lbl bad" }, "Q first (wrong order)"),
      svg("text", { x: 346, y: 90, class: "lbl mono" }, "1,000×10 + 10×1 = 10,010"),
      svg("text", { x: 346, y: 112, class: "lbl bad" }, "67% extra CPU wasted")
    ) : pic.append(
      svg("text", { x: 18, y: 24, class: "lbl" }, "Stale Stats (200 Est vs. 1M Actual) -> ~100x Slowdown Fixed by ANALYZE"),
      svg("rect", { x: 18, y: 42, width: 288, height: 84, rx: 6, fill: "#fdf2f2", stroke: "#8a1c1c" }),
      svg("text", { x: 32, y: 66, class: "lbl bad" }, "Before ANALYZE (orders=200)"),
      svg("text", { x: 32, y: 90, class: "lbl mono" }, "Nested Loop -> 5M random reads"),
      svg("text", { x: 32, y: 112, class: "lbl bad" }, "~100x slower than optimal"),
      svg("rect", { x: 332, y: 42, width: 290, height: 84, rx: 6, fill: "#eef6ef", stroke: "#1a6b2f" }),
      svg("text", { x: 346, y: 66, class: "lbl ok" }, "After ANALYZE (orders=1M)"),
      svg("text", { x: 346, y: 90, class: "lbl mono" }, "Flips to Hash Join (orders probe)"),
      svg("text", { x: 346, y: 112, class: "lbl ok" }, "Cost drops ~100x instantly")
    ), pic;
  }
  var main = document.getElementById("main"), nav = document.getElementById("nav"), current = (() => {
    if (location.hash === "" || location.hash === "#start-here") return -1;
    let i = lessons.findIndex((l) => "#" + l.id === location.hash);
    return i >= 0 ? i : -1;
  })();
  function predictBlock(p, label) {
    let box = el("div", { class: "predict" }, [el("div", { class: "q", text: p.q })]), opts = el("div", { class: "options", role: "group", "aria-label": label }), reveal = el("div", { class: "reveal", hidden: "" });
    return p.options.forEach((o, i) => {
      let b = el("button", { type: "button", text: o, "data-predict": String(i) });
      b.addEventListener("click", () => {
        for (let x of opts.children) x.removeAttribute("data-state");
        b.setAttribute("data-state", i === p.answer ? "right" : "wrong"), reveal.innerHTML = (i === p.answer ? "<b>Right.</b> " : "<b>Not quite.</b> ") + (p.reveal || p.why), reveal.removeAttribute("hidden");
      }), opts.append(b);
    }), box.append(opts, reveal), box;
  }
  var step = (label, children) => el("section", { class: "step" }, [el("span", { class: "label", text: label }), ...children]);
  function renderNav() {
    let startBtn = el("button", { type: "button", text: startHere.navLabel, "aria-current": String(current === -1), "data-lesson": "start-here" });
    startBtn.addEventListener("click", () => {
      current = -1, render(), window.scrollTo(0, 0);
    });
    let lessonBtns = lessons.map((l, i) => {
      let b = el("button", { type: "button", text: l.navLabel, "aria-label": l.title, "aria-current": String(i === current), "data-lesson": l.id });
      return b.addEventListener("click", () => {
        current = i, render(), window.scrollTo(0, 0);
      }), b;
    });
    nav.replaceChildren(startBtn, ...lessonBtns);
  }
  function renderStartHere() {
    history.replaceState(null, "", "#start-here");
    let archSvg = svg("svg", { viewBox: "0 0 640 150", role: "img", "aria-label": "How a SQL query optimizer uses table statistics to choose an execution plan" });
    archSvg.append(
      svg("rect", { x: 16, y: 24, width: 170, height: 80, rx: 6, fill: "#fff", stroke: "#1d1b16", "stroke-width": 2 }),
      svg("text", { x: 101, y: 56, "text-anchor": "middle", class: "lbl" }, "SQL Query (WHAT)"),
      svg("text", { x: 101, y: 80, "text-anchor": "middle", class: "lbl muted" }, "WHERE state=TX..."),
      svg("line", { x1: 186, y1: 64, x2: 222, y2: 64, stroke: "#1d1b16", "stroke-width": 2 }),
      svg("rect", { x: 224, y: 24, width: 182, height: 80, rx: 6, fill: "#eef4ff", stroke: "#1d4ed8", "stroke-width": 2 }),
      svg("text", { x: 315, y: 56, "text-anchor": "middle", class: "lbl cobalt" }, "Cost Optimizer"),
      svg("text", { x: 315, y: 80, "text-anchor": "middle", class: "lbl muted" }, "reads table stats"),
      svg("line", { x1: 406, y1: 64, x2: 442, y2: 64, stroke: "#1a6b2f", "stroke-width": 2 }),
      svg("rect", { x: 444, y: 24, width: 180, height: 80, rx: 6, fill: "#eef6ef", stroke: "#1a6b2f", "stroke-width": 2 }),
      svg("text", { x: 534, y: 56, "text-anchor": "middle", class: "lbl ok" }, "Best Plan (HOW)"),
      svg("text", { x: 534, y: 80, "text-anchor": "middle", class: "lbl muted" }, "Scan + Join Order"),
      svg("text", { x: 18, y: 136, class: "lbl muted" }, "Runs inside Postgres, DuckDB, MySQL, and Snowflake before reading a single data page.")
    );
    let part1 = el("section", { class: "primer-section" }, [
      el("span", { class: "primer-kicker", text: "Part 1 · What Is This System & Where Does It Run?" }),
      el("h3", { text: "What a SQL Query Optimizer Actually Does" }),
      el("p", { html: "When you write a SQL query like <code>SELECT * FROM orders WHERE state = 'TX' AND city = 'Austin'</code>, you only tell the database <strong>what</strong> rows you want—never <strong>how</strong> to fetch them. Should it scan the whole table sequentially, or jump row-by-row through an index? Which table should it filter and join first?" }),
      el("p", { html: "Inside <strong>PostgreSQL</strong>, <strong>DuckDB</strong>, <strong>MySQL</strong>, and <strong>Snowflake</strong>, a <strong>query optimizer</strong> acts like a GPS route planner before any disk I/O (input/output disk reads) begins. It looks at compact summaries of your tables (row counts, histograms, and common-value lists) to price different scan and join plans—choosing the fastest path automatically." }),
      archSvg
    ]), planMode = "bad", actualRows = 2e4, planSvg = svg("svg", { viewBox: "0 0 640 155", role: "img", "aria-label": "Bad estimate random reads vs fresh stats sequential plan" }), planVerdict = el("div", { class: "verdict-box" }), drawPlanCompare = () => {
      let randomReads = actualRows * 5, badCost = randomReads * 4, goodCost = 1e5, badMs = Math.round(badCost / goodCost * 50);
      if (planSvg.replaceChildren(), planSvg.append(
        svg("text", { x: 20, y: 24, class: "lbl" }, planMode === "bad" ? `Bad Estimate (Thinks 2,000 rows, Really ${fmt(actualRows)}) -> Index Nested Loop` : `Accurate Stats (Knows ${fmt(actualRows)} rows) -> Sequential Scan + Hash Join`)
      ), planMode === "bad") {
        let barW = Math.min(540, Math.max(90, Math.round(badCost / 16e5 * 540)));
        planSvg.append(
          svg("rect", { x: 20, y: 40, width: barW, height: 30, rx: 4, fill: "#f6e6e6", stroke: "#8a1c1c", "stroke-width": 2 }),
          svg("text", { x: 20, y: 94, class: "lbl bad" }, `${fmt(randomReads)} random disk jumps (~${badMs} ms+)`),
          svg("text", { x: 20, y: 122, class: "lbl muted" }, "Underestimating rows tricks the planner into jumping page-by-page instead of streaming!")
        ), planVerdict.className = "verdict-box danger", planVerdict.innerHTML = `<strong>SLOWDOWN DISASTER (~${fmtX(badCost / goodCost)} slower):</strong> Planner guessed 2,000 rows and picked a per-row Index Nested Loop (row-by-row index lookups). At run time <b>${fmt(actualRows)}</b> rows arrive, triggering <b>${fmt(randomReads)}</b> random page reads.`;
      } else
        planSvg.append(
          svg("rect", { x: 20, y: 40, width: 70, height: 30, rx: 4, fill: "#eef6ef", stroke: "#1a6b2f", "stroke-width": 2 }),
          svg("text", { x: 102, y: 61, class: "lbl ok" }, "1 sequential sweep + Hash Join (~50 ms)"),
          svg("text", { x: 20, y: 104, class: "lbl ok" }, "Planner sees true row count and streams pages sequentially in one pass.")
        ), planVerdict.className = "verdict-box safe", planVerdict.innerHTML = "<strong>FAST PLAN (~50 ms):</strong> With accurate statistics, the planner skips random index jumps and streams the table sequentially into a Hash Join (one-pass in-memory hash table match).";
    }, part2 = el("section", { class: "primer-section" }, [
      el("span", { class: "primer-kicker", text: "Part 2 · Why Anyone Cares (Interactive Plan-Disaster Visualizer)" }),
      el("h3", { text: "50-Millisecond Plan vs. Bad-Estimate Slowdown" }),
      el("div", { class: "controls" }, [
        toggle("Planner Statistics", [["bad", "Bad Estimate (100,000+ Random Jumps)"], ["good", "Fresh Stats (Sequential Sweep + Hash Join)"]], planMode, (v) => {
          planMode = v, drawPlanCompare();
        }),
        slider("True Matching Rows (while planner thinks 2,000)", 1e4, 8e4, 5e3, actualRows, (v) => {
          actualRows = v, drawPlanCompare();
        })
      ]),
      planSvg,
      planVerdict
    ]);
    drawPlanCompare();
    let part3 = el("section", { class: "primer-section" }, [
      el("span", { class: "primer-kicker", text: "Part 3 · Plain-English Visual Glossary" }),
      el("h3", { text: "The 4 Building Blocks of Query Optimization" }),
      el("div", { class: "primer-grid" }, startHere.glossary.map(
        (g) => el("div", { class: `primer-card ${g.cls}`, html: `<strong>${g.title}</strong>${g.desc}` })
      ))
    ]), part4 = el("section", { class: "primer-section" }, [
      el("span", { class: "primer-kicker", text: "Your 8-Lesson Roadmap" }),
      el("h3", { text: "What You Will Build Across Three Acts" }),
      el("div", { class: "primer-grid three" }, startHere.acts.map(
        (a) => el("div", { class: "primer-card info", html: `<strong>${a.kicker}</strong><p><b>${a.title}</b></p><p>${a.desc}</p>` })
      )),
      el("div", { class: "cta-row" }, [
        el("button", {
          type: "button",
          class: "cta-btn",
          text: "Start Lesson 1: Trigger the Independence Trap →",
          onclick: () => {
            current = 0, render(), window.scrollTo(0, 0);
          }
        })
      ])
    ]), stageHost = el("div");
    main.replaceChildren(el("article", {}, [
      el("span", { class: "act-kicker", text: "Start Here · 3-Minute Visual Primer" }),
      el("h2", { text: startHere.title }),
      el("p", { class: "lesson-subtitle", text: startHere.subtitle }),
      stageHost,
      part1,
      part2,
      part3,
      part4
    ])), activeStage = mountQueryOptimizer3dStage(stageHost, {});
  }
  function renderLesson(l) {
    let labBox = el("div", { class: "lab" }), workedCard = el("div", { class: "worked-card" }, [
      workedDiagram(l.id),
      el("div", { class: "worked-title", text: l.worked.title }),
      el("ol", { class: "worked-steps" }, l.worked.steps.map((s) => el("li", { html: s }))),
      el("div", { class: "worked-result", html: `<strong>Result:</strong> ${l.worked.result}` })
    ]), tryBox = el("div", { class: "try-box" }, [
      el("h3", { text: "Try This 20-Second Experiment" }),
      el("ol", { class: "try-steps" }, l.labSteps.map((s) => el("li", { html: s })))
    ]), codeWalk = el("ul", { class: "code-walkthrough" }, l.codeWalkthrough.map(
      (w) => el("li", { html: `<code>${w.line}</code> — ${w.note}` })
    )), takeawayBox = el("div", { class: "takeaway-box" }, [
      el("h3", { text: "Key Takeaway & Next Up" }),
      el("p", { text: l.takeaway.summary }),
      el("p", { html: `<strong>Next:</strong> ${l.takeaway.next}` })
    ]), art = el("article", { "aria-labelledby": "h-" + l.id }, [
      el("span", { class: "act-kicker", text: l.act }),
      el("h2", { id: "h-" + l.id, text: l.title }),
      el("p", { class: "lesson-subtitle", text: l.primer || l.subtitle }),
      step("1 · The Big Idea", [el("div", { class: "teach-prose", html: l.hook + l.teach })]),
      step("2 · Worked Step-by-Step Example", [workedCard]),
      step("3 · Hands-On Lab: See It Live", [tryBox, el("p", { html: l.labIntro }), labBox]),
      step("4 · Check Your Understanding", [predictBlock(l.predict, "Prediction")]),
      step("5 · The Code That Decides", [el("pre", { class: "slice", text: l.code.join(`
`) }), el("p", { class: "note", html: l.codeNote }), codeWalk, el("p", { class: "note", html: l.flip })]),
      step("6 · Apply It to a Fresh Case", [predictBlock(l.transfer, "Transfer check"), takeawayBox]),
      el("div", { class: "pager" }, [
        (() => {
          let b = el("button", { type: "button", text: current === 0 ? "← Back to Start Here" : "← Previous lesson" });
          return b.addEventListener("click", () => {
            current--, render(), window.scrollTo(0, 0);
          }), b;
        })(),
        (() => {
          let b = el("button", { type: "button", text: "Next lesson →", ...current === lessons.length - 1 ? { disabled: "" } : {} });
          return b.addEventListener("click", () => {
            current++, render(), window.scrollTo(0, 0);
          }), b;
        })()
      ])
    ]);
    main.replaceChildren(art), labs[l.lab](labBox), location.hash !== "#" + l.id && history.replaceState(null, "", "#" + l.id);
  }
  function render() {
    activeStage?.destroy(), activeStage = null, renderNav(), current === -1 ? renderStartHere() : renderLesson(lessons[current]);
  }
  function showLegacyLesson() {
    if (location.hash === "#start-here") current = -1;
    else if (current = lessons.findIndex((lesson) => "#" + lesson.id === location.hash), current < 0) {
      activeStage?.destroy(), activeStage = null;
      return;
    }
    render();
  }
  window.addEventListener("hashchange", showLegacyLesson);
  showLegacyLesson();
})();
