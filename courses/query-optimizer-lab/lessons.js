// lessons.js — the eight lessons. Each one: hook -> predict -> lab -> code -> flip -> transfer.
// Keep every code line at or under 44 characters so a 390 px phone shows it whole. Max 6 lines per slice.
export const lessons = [
  {
    id: 'correlation',
    title: '1. Why independence assumptions pick the slowest plan',
    hook: `<p>A database table <b>orders</b> holds 1,000,000 rows. Before running a query, the database's <b>optimizer</b> (the part that picks how to run it) guesses how many rows will match. That guess is a <b>cardinality estimate</b>: cardinality just means row count.</p>
<p>It keeps one number per column, called <b>selectivity</b>: the fraction of rows that pass a filter. Here <code>state = 'TX'</code> passes 10% of rows and <code>city = 'Austin'</code> passes 2%.</p>
<p>The query asks for both filters at once. The optimizer has no statistic that covers two columns together, so it multiplies: 0.10 × 0.02 = 0.002, about 2,000 rows.</p>`,
    predict: {
      q: 'Every Austin order is also a Texas order. How many rows really match both filters?',
      options: ['About 2,000 rows, the multiplication is right', 'About 20,000 rows: every Austin row is already a TX row', 'About 100,000 rows: the TX filter wins'],
      answer: 1,
      reveal: 'Austin is inside Texas, so the second filter removes nothing. The real count is 2% of 1,000,000 = 20,000 rows. The estimate is 10x too small. Multiplying selectivities assumes the two columns are unrelated. That assumption is called <b>independence</b>, and these two columns are not independent.',
    },
    lab: 'hook',
    labIntro: 'Switch the statistics mode and watch the plan tree. Independence gives 2,000 rows and a Nested Loop that probes an index 2,000 times (the course model charges each probe 5 random page reads: walk down the index, then fetch the row). The real 20,000 rows turn that into 20,000 × 5 = 100,000 random page reads.',
    code: [
      'sel = 1.0',
      'for f in filters:',
      '  sel *= stats[f.col].selectivity',
      '# 0.10 * 0.02 = 0.002 -> 2,000 rows',
    ],
    codeNote: 'That loop is the independence assumption written down. Each filter shrinks the estimate, whether or not the real rows shrink.',
    flip: 'Switch to <b>Correlated stats</b>. The database now stores a joint statistic: a list of the most common (state, city) pairs, called an <b>MCV list</b>, or a rule that city determines state, called a <b>functional dependency</b>. The estimate becomes 20,000, the scan flips to reading the whole table in order (a <b>Seq Scan</b>) and the join flips to a <b>Hash Join</b>, which reads each table once.',
    transfer: {
      q: 'Held-out case: zip_code = 78701 passes 0.1% of rows and city = \'Austin\' passes 2%. Zip 78701 is in Austin. With independence, what is the estimate versus the truth?',
      options: ['Estimate 20 rows, truth 1,000 rows: 50x too small', 'Estimate 1,000 rows, truth 1,000 rows: no error', 'Estimate 20,000 rows, truth 1,000 rows: 20x too big'],
      answer: 0,
      why: 'Independence multiplies 0.001 × 0.02 = 0.00002, so 0.00002 × 1,000,000 = 20 rows. The zip filter already implies the city, so the truth is the narrower filter alone: 0.1% of 1,000,000 = 1,000 rows. The tighter the implied filter, the bigger the blowup.',
    },
  },
  {
    id: 'scan-crossover',
    title: '2. Table scans versus B+tree index scans',
    hook: `<p>Rows live in fixed-size disk <b>pages</b>. A <b>Seq Scan</b> reads every page of the table in order. Reading pages in order is cheap: here it costs 1 unit per page.</p>
<p>A <b>B+tree index</b> is a sorted tree of (value, row location) pairs. An <b>Index Scan</b> walks the tree to the matching values, then jumps to each row's page. Each jump is a <b>random read</b>: the disk head or SSD lookup goes somewhere new. It costs 4 units per page here.</p>
<p>The table has 1,000,000 rows, 20 rows per page, so 50,000 pages. A filter matches 5% of rows: 50,000 rows.</p>`,
    predict: {
      q: 'Index Scan or Seq Scan for the 5% filter, when matching rows are scattered across random pages?',
      options: ['Index Scan: it touches only 5% of the rows', 'Seq Scan: 50,000 random reads cost 200,000, the whole table costs 50,000', 'Both cost the same'],
      answer: 1,
      reveal: 'Each of the 50,000 matching rows sits on its own page, so the index does 50,000 random reads at 4 units each: 200,000. Reading all 50,000 pages in order costs 50,000. The index loses by 4x even though it skips 95% of the rows.',
    },
    lab: 'crossover',
    labIntro: 'Drag selectivity and watch the two cost lines cross. Then raise correlation: when the index order matches the physical order on disk, neighbours share pages and the <b>crossover</b> (the selectivity where the index stops being cheaper than the full read) moves from about 1.5% to above 90%.',
    code: [
      'seq  = pages * 1',
      'idx  = 3*4 + leaf_pages  // descend',
      'idx += match * (1-corr) * 4',
      'idx += pages_of(match) * corr',
      'plan = Index if idx < seq else Seq',
    ],
    codeNote: '<code>3*4</code> is three random reads (4 units each) to walk down the index tree; <code>leaf_pages</code> are the index pages that list the matches; <code>match</code> is the matching row count and <code>pages_of(match)</code> the pages those rows fill at 20 rows per page. <code>corr</code> is the <b>correlation</b> between index order and physical row order, from 0 (scattered) to 1 (sorted on disk). Row counts come from lesson 1. A wrong row count moves the plan across the crossover.',
    flip: 'Set correlation to 1. Matching rows now sit next to each other, so the index reads pages in order, and the crossover jumps past 90%. The same index, the same filter, the opposite decision, because of where the rows sit on disk.',
    transfer: {
      q: 'Held-out case: 2,000,000 rows, 20 per page, a 3% filter, correlation 0. Which plan is cheaper?',
      options: ['Index Scan: 60,000 matches × 4 = 240,000 is less than 100,000 pages', 'Seq Scan: 100,000 pages in order beats 240,000 random reads', 'Index Scan, because 3% is under 5%'],
      answer: 1,
      why: 'Index: 60,000 random reads × 4 = 240,000. Seq: 100,000 pages × 1 = 100,000. With scattered rows the crossover is about 1.25% (1 ÷ (20 × 4)); the lab, which also counts the tree descent and per-row CPU, shows about 1.5%. 3% is above both.',
    },
  },
  {
    id: 'histograms',
    title: '3. Equi-depth histograms and MCV lists',
    hook: `<p>Lesson 1 used one selectivity per column. Where does that number come from? The simplest statistic is the count of distinct values, <b>n_distinct</b>. With 100 distinct cities, the optimizer assumes each city holds 1% of the rows. That is the <b>uniform assumption</b>.</p>
<p>Real data is skewed. In this 10,000-row table, city 7 holds 60% of the rows and the other 99 cities share the rest.</p>`,
    predict: {
      q: 'The query filters city = 7. The uniform assumption estimates 1% (100 rows). What is the truth?',
      options: ['100 rows: n_distinct is exact', '6,000 rows: the estimate is 60x too small', '1,000 rows'],
      answer: 1,
      reveal: '60% of 10,000 is 6,000 rows. The uniform assumption is 60x too small. Lessons 1 and 2 showed what a large row-count error does: an Index Scan that should have been a Seq Scan, then a Nested Loop that should have been a Hash Join.',
    },
    lab: 'histogram',
    labIntro: 'Drag the hot share and pick a value. The uniform estimate never moves. The MCV estimate (most common values list) tracks the hot value exactly. The histogram answers range questions like city < 8.',
    code: [
      'if v in mcv:   return mcv[v]',
      'rest = 1 - sum(mcv.values())',
      'return rest / (n_distinct - len(mcv))',
    ],
    codeNote: 'An <b>MCV list</b> stores the top-k values with their exact fractions. Everything else shares the leftover fraction evenly. An <b>equi-depth histogram</b> stores bucket boundaries chosen so each bucket holds the same number of rows; a range filter counts whole buckets plus a fraction of the one it lands in.',
    flip: 'Set the hot share to 0% so every city has 1% of rows. Now uniform, MCV and histogram all agree. Statistics only earn their keep when data is skewed, and most real data is.',
    transfer: {
      q: 'Held-out case: a 1,000,000-row table, 1,000 distinct products, the top product holds 30% of rows and is in the MCV list. Filter product = top. Uniform versus MCV estimate?',
      options: ['Uniform 1,000 rows, MCV 300,000 rows', 'Uniform 300,000 rows, MCV 1,000 rows', 'Both 300,000 rows'],
      answer: 0,
      why: 'Uniform: 1 ÷ 1,000 = 0.1%, 1,000 rows. MCV: the stored fraction 30%, 300,000 rows. A 300x error without the MCV list.',
    },
  },
  {
    id: 'join-algorithms',
    title: '4. Nested Loop versus Sort-Merge versus Hash Join',
    hook: `<p>A <b>join</b> pairs rows from two tables where a key matches, like <code>orders.customer_id = customers.id</code>. Three algorithms do it.</p>
<p><b>Nested Loop</b>: for each row of the outer table, look up matches in the inner table. With an index on the inner key, each lookup is a few random reads. Without one, it rescans the inner table.</p>
<p><b>Hash Join</b>: load the smaller table into an in-memory hash table (the <b>build</b> side), then stream the larger table through it once (the <b>probe</b> side). <b>Sort-Merge</b>: sort both inputs on the key, then walk them together.</p>
<p>The hash table must fit in <b>work_mem</b>, the memory budget one operator gets. The build side is 200,000 rows on 10,000 pages.</p>`,
    predict: {
      q: 'work_mem drops from 16,384 pages to 4,000. The 10,000-page build side no longer fits. What happens to the Hash Join?',
      options: ['It fails with an out-of-memory error', 'It spills: both sides are written to disk in partitions and read back, roughly tripling the I/O', 'Nothing: the optimizer just picks a bigger hash table'],
      answer: 1,
      reveal: 'This is a <b>grace hash join</b>: it splits both inputs into partitions small enough to fit, writes them to disk, then joins each pair of partitions. Every page is written once and read once more, so one extra pass costs 2x the pages. The cost jumps at the exact page count where the build side stops fitting: a spill cliff.',
    },
    lab: 'joins',
    labIntro: 'Drag the row counts and work_mem. Three bars show each algorithm\'s cost; the cheapest is picked. Watch the Hash Join bar jump when the build side crosses work_mem, and watch Nested Loop win only while the outer side is tiny.',
    code: [
      'build = pages(smaller)',
      'passes = 1',
      'if build > work_mem:',
      '  passes += ceil(log(build/work_mem,',
      '                     work_mem - 1))',
      'io = (build + probe) * (1 + 2*(passes-1))',
    ],
    codeNote: 'Each partitioning pass splits the input into up to <code>work_mem − 1</code> pieces (one page of memory is kept for reading), so the log counts how many splits it takes before each piece fits. Each extra pass re-writes and re-reads every page of both sides. Sort-Merge pays a similar cliff when a sort no longer fits: it writes sorted runs to disk and merges them.',
    flip: 'Shrink the outer table to 500 rows with an index on the inner key. Nested Loop costs 500 probes × 5 random reads × 4 units = 10,000 units and wins. Grow it to 50,000 rows: 250,000 random reads, about 1,000,000 units, and Hash Join (about 73,500 units) wins by more than 10x. The row count decides the algorithm, which is why lessons 1 and 3 matter.',
    transfer: {
      q: 'Held-out case: build side 30,000 pages, probe side 100,000 pages, work_mem 32,000 pages. Does the Hash Join spill?',
      options: ['Yes: 30,000 + 100,000 is more than 32,000', 'No: only the build side must fit, and 30,000 < 32,000', 'Yes: the probe side never fits'],
      answer: 1,
      why: 'Only the hash table of the build side lives in memory. The probe side streams through one page at a time. The build fits, so one pass: 130,000 page reads.',
    },
  },
  {
    id: 'join-order',
    title: '5. Join order explosion',
    hook: `<p>With three tables A, B and C there are several ways to join them (the symbol ⋈ means join): (A⋈B)⋈C, A⋈(B⋈C), (A⋈C)⋈B, and each with the sides swapped. A <b>join tree</b> is one such shape: the leaves are tables, each inner node is a join.</p>
<p>A <b>left-deep</b> tree always joins the running result with one fresh table: ((A⋈B)⋈C)⋈D. A <b>bushy</b> tree may join two intermediate results together: (A⋈B)⋈(C⋈D).</p>
<p>Each shape has its own cost, because the intermediate result after the first join can be tiny or enormous.</p>`,
    predict: {
      q: 'How many bushy join trees exist for 6 tables, counting the order of the two sides of every join?',
      options: ['720', '30,240', '2,000'],
      answer: 1,
      reveal: 'The count is (2n−2)! ÷ (n−1)!. For n = 6 that is 10! ÷ 5! = 3,628,800 ÷ 120 = 30,240. For 10 tables it is 17.6 billion. The optimizer cannot cost them all one by one.',
    },
    lab: 'explosion',
    labIntro: 'Drag the table count. Bushy counts (2n−2)! ÷ (n−1)!, left-deep counts n!. The shapes alone, ignoring which table goes where, follow the Catalan numbers.',
    code: [
      'bushy    = fact(2*n - 2) / fact(n - 1)',
      'leftdeep = fact(n)',
      'shapes   = fact(2*n - 2) /',
      '           (fact(n) * fact(n-1))',
    ],
    codeNote: 'A <b>Catalan number</b> counts the ways to fully bracket a list; n tables need Catalan(n−1) shapes, 42 for n = 6. Multiplying by the n! ways to assign tables to leaves gives the bushy count: 42 × 720 = 30,240. Restricting to left-deep trees cuts 30,240 to 720 for 6 tables, and every left-deep plan can stream: the inner side is always a base table with an index.',
    flip: 'Set n to 12. Bushy: 28 trillion. Left-deep: 479 million. Still too many to try, so lesson 6 shows the trick that makes it 2<sup>n</sup> instead of n!.',
    transfer: {
      q: 'Held-out case: 4 tables. How many bushy trees and how many left-deep trees?',
      options: ['120 bushy, 24 left-deep', '24 bushy, 120 left-deep', '720 bushy, 24 left-deep'],
      answer: 0,
      why: '(2×4−2)! ÷ (4−1)! = 720 ÷ 6 = 120 bushy. 4! = 24 left-deep.',
    },
  },
  {
    id: 'selinger',
    title: '6. Selinger dynamic programming',
    hook: `<p>Lesson 5 left millions of join orders. The 1979 System R optimizer, named after Patricia Selinger, noticed one fact: the best plan for joining {A, B, C} always contains the best plan for some two of them. That is <b>optimal substructure</b>: a best whole is built from best parts.</p>
<p>So the optimizer builds best plans for every set of 1 table, then every set of 2, then 3, keeping only the cheapest plan per set (the code note below refines this: one per set and sort order). This is <b>dynamic programming</b>: solve small subproblems once, reuse them.</p>
<p>Three tables: orders (1,000,000 rows), customers (200,000), regions (50). The query as written says <code>FROM orders, regions, customers</code>.</p>`,
    predict: {
      q: 'A naive optimizer joins tables in the order written: orders, then regions, then customers. orders and regions share no key. What happens at the first join?',
      options: ['It joins orders to customers first, because they share a key', 'It forms every pair of an order and a region: 50,000,000 rows, a cross product', 'It skips regions'],
      answer: 1,
      reveal: 'With no join key between orders and regions, the only way to combine them is to pair every row with every row: a <b>cross product</b> of 50,000,000 rows. The next join then reads all of them. The written order has nothing to do with the cheapest order.',
    },
    lab: 'selinger',
    labIntro: 'Run the enumeration. The table lists every subset with its cheapest plan. Compare the DP optimum to the naive left-to-right plan. Switch <b>interesting orders</b> (sort orders a later step can reuse) off and on: a Sort-Merge output is already sorted on its key, which makes the next Sort-Merge free.',
    code: [
      'for size in 2..n:',
      '  for left in best(size-1):',
      '    for t in tables - left:',
      '      for alg in [NL, Hash, Merge]:',
      '        keep_cheapest(left | t, alg)',
    ],
    codeNote: '<code>NL</code> is Nested Loop, <code>Merge</code> is Sort-Merge, <code>left | t</code> is the set left plus table t. An <b>interesting order</b> is a sort order a later step can use: a join key, a GROUP BY or an ORDER BY. Selinger keeps one best plan per (set, order), not just per set, so a slightly dearer sorted plan can survive and win later.',
    flip: 'Turn <b>left-deep only</b> off. The optimizer also considers bushy shapes, costs more candidates, and here finds the same cheapest plan. Turn <b>interesting orders</b> off and the plan table shrinks: fewer plans survive, and a plan that needed a sorted input loses its free sort.',
    transfer: {
      q: 'Held-out case: 5 tables, left-deep only. How many subsets does the DP table hold, versus the 120 left-deep orders of lesson 5?',
      options: ['31 subsets (2^5 − 1)', '120 subsets', '5 subsets'],
      answer: 0,
      why: 'One entry per non-empty subset: 2^5 − 1 = 31. Each entry keeps only its cheapest plan, so the 120 orders are never all materialized. The work is exponential in tables, but far below factorial.',
    },
  },
  {
    id: 'pushdown',
    title: '7. Predicate pushdown, filter ordering and late materialization',
    hook: `<p>A <b>predicate</b> is a filter such as <code>state = 'TX'</code>. The query says: join orders to customers, then keep TX rows. Taken literally, the join runs on 1,000,000 orders and the filter runs on the join output.</p>
<p><b>Predicate pushdown</b> moves the filter below the join, so the join sees 10% of the rows. Same answer, far less work.</p>`,
    predict: {
      q: 'The join is a Hash Join with orders as the probe side. Filter pushed down versus applied after the join: how does the probe side change?',
      options: ['Pushed: 100,000 rows probe. After: 1,000,000 rows probe and 1,000,000 join outputs are filtered', 'No change: the filter costs the same wherever it runs', 'After the join is cheaper, because the filter sees fewer columns'],
      answer: 0,
      why: '',
      reveal: 'A filter never adds rows, so running it first can only shrink every step above it. Pushed down, the probe reads 100,000 rows. Left above the join, 1,000,000 rows probe and 1,000,000 output rows are tested one by one.',
    },
    lab: 'pushdown',
    labIntro: 'Toggle pushdown and drag the selectivity. Then order the three filters: the cheapest-per-row-removed filter should run first. Finally toggle <b>late materialization</b> (fetch wide columns only for surviving rows) to see how many bytes the wide column fetch costs.',
    code: [
      'rank = cost_per_row / (1 - selectivity)',
      'filters.sort(key=rank)',
      '# cheap and selective first',
    ],
    codeNote: 'Each filter pays its per-row cost on every row that reaches it, so the one that removes the most rows per unit of work goes first. <b>Late materialization</b> means carrying only the key through the filters and fetching wide columns, like a 2,000-byte description, only for the rows that survive.',
    flip: 'Set the filter to 50% selective and watch the pushdown gain shrink to 2x. At 0.1% it is almost the whole join. Pushdown gains exactly what the filter removes.',
    transfer: {
      q: 'Held-out case: filter P costs 1 unit per row and keeps 50%; filter Q costs 10 units per row and keeps 1%. Which runs first on 1,000 rows, and what is the total?',
      options: ['P first: 1,000 + 500×10 = 6,000', 'Q first: 10,000 + 10×1 = 10,010', 'Order does not matter'],
      answer: 0,
      why: 'rank(P) = 1 ÷ 0.5 = 2, rank(Q) = 10 ÷ 0.99 ≈ 10.1. P first costs 6,000; Q first costs 10,010. The expensive filter runs on 500 rows instead of 1,000.',
    },
  },
  {
    id: 'capstone',
    title: '8. Capstone: fix a stale-stats 100x slowdown',
    hook: `<p>Statistics are collected by a command, <b>ANALYZE</b>, that samples the table and stores row counts, n_distinct, MCV lists and histograms. They go stale: a table loaded after ANALYZE still looks the way it looked before.</p>
<p>Last night <code>orders</code> had 200 rows when ANALYZE ran. Today it has 1,000,000. The query joins orders, customers, products and regions.</p>`,
    predict: {
      q: 'The optimizer believes orders has 200 rows. Which join algorithm does it pick for orders ⋈ customers, and what happens at run time?',
      options: ['Hash Join: always safe', 'Nested Loop with an index probe per order: 200 probes planned, 1,000,000 probes executed', 'Sort-Merge: it sorts the 200 rows'],
      answer: 1,
      reveal: 'For 200 outer rows, 200 × 5 random reads × 4 units = about 4,000 units beats building a 10,000-page hash table. At run time the outer side is 1,000,000 rows: 5,000,000 random reads. The plan tree shows estimated versus actual rows at every node: the lie starts at the orders scan and every node above inherits it.',
    },
    lab: 'capstone',
    labIntro: 'Inspect each node: tap it to see estimated versus actual rows and cost. Then run ANALYZE (refresh the statistics), re-plan, and compare the two plans. Drag the stale row count to see where the plan flips.',
    code: [
      'EXPLAIN (ANALYZE)',
      'SELECT ... FROM orders o',
      'JOIN customers c ON c.id = o.cust_id',
      '-- rows=200 (actual rows=1000000)',
    ],
    codeNote: '<code>EXPLAIN (ANALYZE)</code> runs the query and prints both the estimated and the actual row count per node. A big gap at a leaf, and the same gap repeated above it, is the signature of stale or missing statistics. The fix is new statistics, not a rewritten query.',
    flip: 'Click <b>Run ANALYZE</b>. The orders estimate becomes 1,000,000, the bottom join flips to a Hash Join with orders as the probe side, and the cost drops by about 100x. Then try work_mem at 4,000 pages: the Hash Join spills and the optimizer reorders to keep the build side small.',
    transfer: {
      q: 'Held-out case: stats say products has 20,000 rows and it still does, but orders grew from 1,000 to 5,000,000. Which node shows the first estimate-versus-actual gap?',
      options: ['The products scan', 'The orders scan, and every join above it', 'Only the top join'],
      answer: 1,
      why: 'The gap starts at the leaf whose statistics are wrong. Joins multiply their inputs, so the gap propagates upward unchanged or larger. The products scan is correct and stays correct.',
    },
  },
];
