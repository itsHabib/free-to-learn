// lessons.js — From-zero visual primer + 8 progressive SQL Query Optimizer lessons.
// Existing hook/predict/labIntro/code/codeNote/flip/transfer fields stay compatible with tests/query-optimizer.test.mjs.

export const startHere = {
  id: 'start-here',
  navLabel: '0 · Start Here: What & Why',
  title: 'What Is a SQL Query Optimizer, and Why Does One Bad Guess Slow a Query 100x?',
  subtitle: 'A 3-minute, zero-jargon guide to how Postgres, DuckDB, and MySQL turn declarative SQL into fast execution plans.',
  glossary: [
    {
      title: '1. Cardinality & Selectivity',
      cls: 'info',
      desc: 'Before touching disk, the planner guesses how many rows pass each WHERE filter. Assuming unrelated columns ("state" and "city") shrinks estimates 10x–500x too small.',
    },
    {
      title: '2. Index vs. Sequential Scan',
      cls: 'info',
      desc: 'Jumping to 1% of scattered rows through a B+Tree index beats reading the whole table. A page is a fixed-size disk block. Above ~1.5% scattered matches, sweeping the pages in order wins by 4x.',
    },
    {
      title: '3. Joins & work_mem Cliffs',
      cls: 'danger',
      desc: 'Nested Loop (row-by-row lookups) is fast for 500 outer rows, while Hash Join (one-pass in-memory hash table match) streams millions fast—until the smaller build table exceeds work_mem (the query RAM budget) and spills partitions to disk.',
    },
    {
      title: '4. Join Order & ANALYZE',
      cls: 'safe',
      desc: 'Selinger dynamic programming (DP) finds optimal join trees without brute-forcing millions of orders, while running ANALYZE (refreshing table statistics) keeps row guesses accurate so plans stay fast.',
    },
  ],
  acts: [
    {
      kicker: 'Act I · Lessons 1–3',
      title: 'How Bad Row Guesses Break Plans',
      desc: 'See why multiplying correlated filters (TX + Austin) fools planners, find the 1.5% vs. 92% index crossover, and beat data skew with most-common-values (MCV) lists & histograms.',
    },
    {
      kicker: 'Act II · Lessons 4–6',
      title: 'Join Algorithms & Ordering Trees',
      desc: 'Compare Nested Loop, Sort-Merge, and Grace Hash spill cliffs (splitting oversized hash joins to disk), count the Catalan (rapidly growing tree combinations) explosion, and watch Selinger DP track interesting sort orders (reusable sorted outputs).',
    },
    {
      kicker: 'Act III · Lessons 7–8',
      title: 'Pushdown & Stale-Stats Rescue',
      desc: 'Push filters below joins, rank cheap/selective filters first, defer wide column reads, and rescue a ~100x stale-stats slowdown using ANALYZE (refreshing table statistics).',
    },
  ],
};

export const lessons = [
  {
    id: 'correlation',
    act: 'Act I · Lesson 1 of 8',
    navLabel: '1 · Independence Trap',
    title: '1. Why independence assumptions pick the slowest plan',
    subtitle: 'See why multiplying two filter percentages assumes columns are unrelated—causing 10x–500x estimate errors and slow Nested Loops.',
    primer: 'A database has milliseconds to choose how to find Austin orders before it reads a table of a million orders. Compare two estimates of the number of matches to see when reading the whole table costs less than looking up each order.',
    hook: `<p>A database table <b>orders</b> holds 1,000,000 rows. Before running a query, the database's <b>optimizer</b> (the part that picks how to run it) guesses how many rows will match. That guess is a <b>cardinality estimate</b>: cardinality just means row count.</p>
<p>It keeps one number per column, called <b>selectivity</b>: the fraction of rows that pass a filter. Here <code>state = 'TX'</code> passes 10% of rows and <code>city = 'Austin'</code> passes 2%.</p>
<p>The query asks for both filters at once. The optimizer has no statistic that covers two columns together, so it multiplies: 0.10 × 0.02 = 0.002, about 2,000 rows.</p>`,
    teach: `<p>Because SQL never tells the database <em>which</em> index or join algorithm to use, the planner has to estimate row counts ahead of time. To stay fast, databases usually summarize each column separately: "<code>10%</code> of orders are in Texas" and "<code>2%</code> of orders are in Austin."</p>
<p>When your query asks for <code>WHERE state = 'TX' AND city = 'Austin'</code>, a planner without multi-column statistics assumes the two columns are <strong>independent</strong> (like coin flips) and multiplies <code>0.10 × 0.02 = 0.002</code> (<code>2,000</code> rows).</p>
<p>The database reads a fixed-size disk block called a <strong>page</strong>. To read matching rows, the planner picks between an <strong>Index Scan</strong> (jumping to each matching row via an index, where random disk jumps cost <strong>4 cost units</strong> each) and a <strong>Seq Scan</strong> (sweeping the entire table in order at <strong>1 cost unit</strong> per page). And to combine tables, it picks between a <strong>Nested Loop</strong> (probing the second table's index once per matching row) and a <strong>Hash Join</strong> (scanning each table once into an in-memory hash table). Every Austin order is already in Texas, so <code>20,000</code> orders match. Finding one customer takes five disk reads in this model: four to follow the index and one to read the customer’s row. The Nested Loop makes <code>20,000 × 5 = 100,000</code> random disk reads. A <strong>most-common-values (MCV) list</strong> of frequent state and city pairs lets the planner count those Austin orders correctly.</p>`,
    worked: {
      title: 'Worked Example: state = \'TX\' (10%) AND city = \'Austin\' (2%) on 1M Rows',
      steps: [
        '<strong>Independent assumption:</strong> Multiply separate column stats: <code>1,000,000 × 0.10 × 0.02 = 2,000</code> estimated rows.',
        'Planner prices <code>2,000</code> index probes × 5 random page reads × 4 cost units = cheap! So it chooses <strong>Index Scan + Nested Loop</strong>.',
        '<strong>Actual execution:</strong> Every Austin order is in TX, so <code>20,000</code> real rows match—firing <code>20,000 × 5 = 100,000</code> slow random page reads.',
        '<strong>With correlated stats:</strong> Planner knows city determines state, estimates <code>20,000</code> rows accurately, and switches to <strong>Seq Scan + Hash Join</strong>.',
      ],
      result: 'One missing multi-column correlation causes a 10x row error and flips the plan from a fast Hash Join to 100,000 random reads.',
    },
    predict: {
      q: 'Every Austin order is also a Texas order. How many rows really match both filters?',
      options: ['About 2,000 rows, the multiplication is right', 'About 20,000 rows: every Austin row is already a TX row', 'About 100,000 rows: the TX filter wins'],
      answer: 1,
      reveal: 'Austin is inside Texas, so the second filter removes nothing. The real count is 2% of 1,000,000 = 20,000 rows. The estimate is 10x too small. Multiplying selectivities assumes the two columns are unrelated. That assumption is called <b>independence</b>, and these two columns are not independent.',
    },
    lab: 'hook',
    labIntro: 'Switch the statistics mode and watch the plan tree. Independence gives 2,000 rows and a Nested Loop that probes an index 2,000 times (the course model charges each probe 5 random page reads: walk down the index, then fetch the row). The real 20,000 rows turn that into 20,000 × 5 = 100,000 random page reads.',
    labSteps: [
      'Start on <strong>Independence</strong>: tap the red root node in the plan tree and compare <code>est 2k</code> vs. <code>act 20k</code> (off by 10x, <code>100,000</code> random page reads).',
      'Toggle <strong>Statistics</strong> to <strong>Correlated Stats (Exact)</strong>: watch the estimate jump to <code>20,000</code> and the plan flip green to <code>Seq Scan + Hash Join</code>.',
      'Drag the <strong>city = Austin selectivity</strong> slider upward under Independence to watch the real random-read penalty climb.',
    ],
    code: [
      'sel = 1.0',
      'for f in filters:',
      '  sel *= stats[f.col].selectivity',
      '# 0.10 * 0.02 = 0.002 -> 2,000 rows',
    ],
    codeNote: 'That loop is the independence assumption written down. Each filter shrinks the estimate, whether or not the real rows shrink.',
    codeWalkthrough: [
      { line: 'sel *= stats[f.col].selectivity', note: 'Multiplies single-column percentages blindly, assuming columns never overlap.' },
      { line: '# 0.10 * 0.02 = 0.002 -> 2,000 rows', note: 'Produces a 10x underestimate whenever one filter implies the other.' },
    ],
    flip: 'Switch to <b>Correlated stats</b>. The database now stores a joint statistic: a list of the most common (state, city) pairs, called an <b>MCV list</b>, or a rule that city determines state, called a <b>functional dependency</b>. The estimate becomes 20,000, the scan flips to reading the whole table in order (a <b>Seq Scan</b>) and the join flips to a <b>Hash Join</b>, which reads each table once.',
    transfer: {
      q: 'Held-out case: zip_code = 78701 passes 0.1% of rows and city = \'Austin\' passes 2%. Zip 78701 is in Austin. With independence, what is the estimate versus the truth?',
      options: ['Estimate 20 rows, truth 1,000 rows: 50x too small', 'Estimate 1,000 rows, truth 1,000 rows: no error', 'Estimate 20,000 rows, truth 1,000 rows: 20x too big'],
      answer: 0,
      why: 'Independence multiplies 0.001 × 0.02 = 0.00002, so 0.00002 × 1,000,000 = 20 rows. The zip filter already implies the city, so the truth is the narrower filter alone: 0.1% of 1,000,000 = 1,000 rows. The tighter the implied filter, the bigger the blowup.',
    },
    takeaway: {
      summary: 'Multiplying single-column selectivities assumes independence; correlated columns require multi-column stats to avoid 10x–500x plan blunders.',
      next: 'Why did 20,000 rows favor a Sequential Scan over an Index Scan? Lesson 2 calculates the exact crossover math.',
    },
  },
  {
    id: 'scan-crossover',
    act: 'Act I · Lesson 2 of 8',
    navLabel: '2 · Scan Crossover',
    title: '2. Table scans versus B+tree index scans',
    subtitle: 'Find out why reading every single page in order beats using an index as soon as ~1.5% of scattered rows match.',
    hook: `<p>Rows live in fixed-size disk <b>pages</b>. A <b>Seq Scan</b> reads every page of the table in order. Reading pages in order is cheap: here it costs 1 unit per page.</p>
<p>A <b>B+tree index</b> is a sorted tree of (value, row location) pairs. An <b>Index Scan</b> walks the tree to the matching values, then jumps to each row's page. Each jump is a <b>random read</b>: the disk head or SSD lookup goes somewhere new. It costs 4 units per page here.</p>
<p>The table has 1,000,000 rows, 20 rows per page, so 50,000 pages. A filter matches 5% of rows: 50,000 rows.</p>`,
    teach: `<p>Most developers assume "having an index makes every query faster." In reality, reading a table straight through from page 1 to page 50,000 (a <strong>Seq Scan</strong>) lets the disk pre-fetch huge sequential chunks cheaply (<code>1</code> unit per page).</p>
<p>An <strong>Index Scan</strong> walks a sorted <strong>B+tree index</strong> and then jumps to whatever disk page holds each matching row. Because rows are usually scattered across the table, each match triggers an expensive <strong>random read</strong> (<code>4</code> units per page). At 20 rows per page, touching just 1 scattered row on each page means reading the whole table costs less as soon as selectivity crosses <code>1 ÷ (20 × 4) ≈ 1.25%</code> (about <code>1.5%</code> including tree descent)!</p>
<p>Wait—what if the table rows on disk happen to be physically sorted in the exact same order as the index (<code>correlation = 1.0</code>)? Then neighboring matches share pages sequentially, and the index stays faster all the way past 90%!</p>`,
    worked: {
      title: 'Worked Example: 5% Filter (50,000 Matches) on a 1,000,000-Row Table',
      steps: [
        'Table holds <code>1,000,000</code> rows at <code>20</code> rows per page = <code>50,000</code> pages total.',
        '<strong>Seq Scan cost:</strong> Read all <code>50,000</code> pages sequentially × <code>1</code> unit = <code>50,000</code> units.',
        '<strong>Scattered Index Scan cost (5% = 50,000 matches):</strong> Jump to <code>50,000</code> random pages × <code>4</code> units = <code>200,000</code> units (+ tree descent).',
        '<code>50,000</code> beats <code>200,000</code> by 4×—even though the Seq Scan reads 95% non-matching rows!',
      ],
      result: 'When matches are scattered across disk, Seq Scan beats Index Scan once selectivity passes ~1.5%.',
    },
    predict: {
      q: 'Index Scan or Seq Scan for the 5% filter, when matching rows are scattered across random pages?',
      options: ['Index Scan: it touches only 5% of the rows', 'Seq Scan: 50,000 random reads cost 200,000, the whole table costs 50,000', 'Both cost the same'],
      answer: 1,
      reveal: 'Each of the 50,000 matching rows sits on its own page, so the index does 50,000 random reads at 4 units each: 200,000. Reading all 50,000 pages in order costs 50,000. The index loses by 4x even though it skips 95% of the rows.',
    },
    lab: 'crossover',
    labIntro: 'Drag selectivity and watch the two cost lines cross. Then raise correlation: when the index order matches the physical order on disk, neighbours share pages and the <b>crossover</b> (the selectivity where the index stops being cheaper than the full read) moves from about 1.5% to above 90%.',
    labSteps: [
      'Keep <strong>Correlation</strong> at <code>0.00</code> and drag <strong>Selectivity</strong> from <code>0.5%</code> to <code>5.0%</code>: watch the red Index Scan line shoot above the blue Seq Scan line right around <code>1.5%</code>.',
      'Leave <strong>Selectivity</strong> at <code>5.0%</code> and drag <strong>Correlation</strong> toward <code>1.00</code>.',
      'Watch the Index Scan line drop flat and the crossover jump past <code>90%</code> because matching rows now sit side-by-side on disk.',
    ],
    code: [
      'seq  = pages * 1',
      'idx  = 3*4 + leaf_pages  // descend',
      'idx += match * (1-corr) * 4',
      'idx += pages_of(match) * corr',
      'plan = Index if idx < seq else Seq',
    ],
    codeNote: '<code>3*4</code> is three random reads (4 units each) to walk down the index tree; <code>leaf_pages</code> are the index pages that list the matches; <code>match</code> is the matching row count and <code>pages_of(match)</code> the pages those rows fill at 20 rows per page. <code>corr</code> is the <b>correlation</b> between index order and physical row order, from 0 (scattered) to 1 (sorted on disk). Row counts come from lesson 1. A wrong row count moves the plan across the crossover.',
    codeWalkthrough: [
      { line: 'idx += match * (1-corr) * 4', note: 'Uncorrelated matches each trigger an expensive random page read (4 units).' },
      { line: 'idx += pages_of(match) * corr', note: 'Correlated matches pack 20-per-page and read sequentially (1 unit per page).' },
    ],
    flip: 'Set correlation to 1. Matching rows now sit next to each other, so the index reads pages in order, and the crossover jumps past 90%. The same index, the same filter, the opposite decision, because of where the rows sit on disk.',
    transfer: {
      q: 'Held-out case: 2,000,000 rows, 20 per page, a 3% filter, correlation 0. Which plan is cheaper?',
      options: ['Index Scan: 60,000 matches × 4 = 240,000 is less than 100,000 pages', 'Seq Scan: 100,000 pages in order beats 240,000 random reads', 'Index Scan, because 3% is under 5%'],
      answer: 1,
      why: 'Index: 60,000 random reads × 4 = 240,000. Seq: 100,000 pages × 1 = 100,000. With scattered rows the crossover is about 1.25% (1 ÷ (20 × 4)); the lab, which also counts the tree descent and per-row CPU, shows about 1.5%. 3% is above both.',
    },
    takeaway: {
      summary: 'Random page I/O costs 4x sequential reads; scattered indexes lose to full-table Seq Scans above ~1.5% selectivity unless physical disk order matches index order.',
      next: 'Lesson 3 asks: how does the optimizer know whether city = 7 matches 1% or 60% of rows in the first place?',
    },
  },
  {
    id: 'histograms',
    act: 'Act I · Lesson 3 of 8',
    navLabel: '3 · Skew & Histograms',
    title: '3. Equi-depth histograms and MCV lists',
    subtitle: 'Beat real-world data skew using Most Common Value (MCV) lists for exact hits and equal-row histograms for range filters.',
    hook: `<p>Lesson 1 used one selectivity per column. Where does that number come from? The simplest statistic is the count of distinct values, <b>n_distinct</b>. With 100 distinct cities, the optimizer assumes each city holds 1% of the rows. That is the <b>uniform assumption</b>.</p>
<p>Real data is skewed. In this 10,000-row table, city 7 holds 60% of the rows and the other 99 cities share the rest.</p>`,
    teach: `<p>If the planner only knew "there are <code>100</code> distinct cities in this <code>10,000</code>-row table," it would divide <code>1 ÷ 100 = 1%</code> (<code>100</code> rows) for every single city—the <strong>uniform assumption</strong>.</p>
<p>Real data is rarely uniform: one city, one status code (<code>status = 'SHIPPED'</code>), or one power-user accounts for 60% of rows while 99 other values share the remaining 40%. A 60x row-count error pushes the optimizer across Lesson 2's scan crossover!</p>
<p>To handle skew compactly, databases store two small sketches per column: an <strong>MCV (Most Common Values) list</strong> holding the exact share of the top few hotspots, and an <strong>equi-depth histogram</strong>—bucket boundaries chosen so each bucket holds the exact same number of rows—for estimating range queries like <code>city &lt; 8</code>.</p>`,
    worked: {
      title: 'Worked Example: 10,000 Rows, 100 Cities, City 7 Holds 60%',
      steps: [
        '<strong>Uniform assumption:</strong> <code>1 ÷ n_distinct = 1 ÷ 100 = 1%</code> → estimates <code>100</code> rows for <code>city = 7</code> (60× too small!).',
        '<strong>MCV list lookup:</strong> City <code>7</code> is in the top-5 MCV list with exact frequency <code>0.60</code> → estimates <code>6,000</code> rows (exact match!).',
        '<strong>Non-MCV lookup (e.g. city = 50):</strong> Remaining share is <code>1 - 0.60 = 0.40</code> divided across the other 99 cities ≈ <code>0.40%</code> (~<code>40</code> rows).',
        '<strong>Range query (city &lt; 8):</strong> Equi-depth histogram packs city 7 into 6 narrow buckets around 7, tracking the 60%+ jump cleanly.',
      ],
      result: 'MCV lists nail exact hot values, leftover-uniform handles the long tail, and equi-depth histograms track skewed ranges.',
    },
    predict: {
      q: 'The query filters city = 7. The uniform assumption estimates 1% (100 rows). What is the truth?',
      options: ['100 rows: n_distinct is exact', '6,000 rows: the estimate is 60x too small', '1,000 rows'],
      answer: 1,
      reveal: '60% of 10,000 is 6,000 rows. The uniform assumption is 60x too small. Lessons 1 and 2 showed what a large row-count error does: an Index Scan that should have been a Seq Scan, then a Nested Loop that should have been a Hash Join.',
    },
    lab: 'histogram',
    labIntro: 'Drag the hot share and pick a value. The uniform estimate never moves. The MCV estimate (most common values list) tracks the hot value exactly. The histogram answers range questions like city < 8.',
    labSteps: [
      'Leave <strong>Hot share of city 7</strong> at <code>60%</code> and <strong>Filter value</strong> at <code>7</code>: notice Uniform is off by <code>60x</code> while MCV has <code>1.0x</code> error.',
      'Slide <strong>Filter value</strong> to <code>50</code> (a cold city): notice Uniform overestimates it by 2.5x while MCV splits the remaining <code>40%</code> accurately.',
      'Drag <strong>Hot share</strong> down to <code>0%</code> and confirm all three estimates match.',
    ],
    code: [
      'if v in mcv:   return mcv[v]',
      'rest = 1 - sum(mcv.values())',
      'return rest / (n_distinct - len(mcv))',
    ],
    codeNote: 'An <b>MCV list</b> stores the top-k values with their exact fractions. Everything else shares the leftover fraction evenly. An <b>equi-depth histogram</b> stores bucket boundaries chosen so each bucket holds the same number of rows; a range filter counts whole buckets plus a fraction of the one it lands in.',
    codeWalkthrough: [
      { line: 'if v in mcv: return mcv[v]', note: 'Returns exact measured selectivity for frequent hotspot values.' },
      { line: 'return rest / (n_distinct - len(mcv))', note: 'Distributes only the remaining non-MCV probability across remaining values.' },
    ],
    flip: 'Set the hot share to 0% so every city has 1% of rows. Now uniform, MCV and histogram all agree. Statistics only earn their keep when data is skewed, and most real data is.',
    transfer: {
      q: 'Held-out case: a 1,000,000-row table, 1,000 distinct products, the top product holds 30% of rows and is in the MCV list. Filter product = top. Uniform versus MCV estimate?',
      options: ['Uniform 1,000 rows, MCV 300,000 rows', 'Uniform 300,000 rows, MCV 1,000 rows', 'Both 300,000 rows'],
      answer: 0,
      why: 'Uniform: 1 ÷ 1,000 = 0.1%, 1,000 rows. MCV: the stored fraction 30%, 300,000 rows. A 300x error without the MCV list.',
    },
    takeaway: {
      summary: 'MCV lists capture exact hotspot frequencies and equi-depth histograms summarize skewed ranges in just a few hundred bytes per column.',
      next: 'Act II moves from scanning one table to combining multiple tables: Lesson 4 compares Nested Loop, Sort-Merge, and Hash Join memory cliffs.',
    },
  },
  {
    id: 'join-algorithms',
    act: 'Act II · Lesson 4 of 8',
    navLabel: '4 · Join Cliffs',
    title: '4. Nested Loop versus Sort-Merge versus Hash Join',
    subtitle: 'Compare the three ways databases join tables—and watch Hash Join hit a sudden disk-spill cliff when RAM runs out.',
    hook: `<p>A <b>join</b> pairs rows from two tables where a key matches, like <code>orders.customer_id = customers.id</code>. Three algorithms do it.</p>
<p><b>Nested Loop</b>: for each row of the outer table, look up matches in the inner table. With an index on the inner key, each lookup is a few random reads. Without one, it rescans the inner table.</p>
<p><b>Hash Join</b>: load the smaller table into an in-memory hash table (the <b>build</b> side), then stream the larger table through it once (the <b>probe</b> side). <b>Sort-Merge</b>: sort both inputs on the key, then walk them together.</p>
<p>The hash table must fit in <b>work_mem</b>, the memory budget one operator gets. The build side is 200,000 rows on 10,000 pages.</p>`,
    teach: `<p>Every SQL <code>JOIN</code> runs one of three physical algorithms, and each dominates a different regime:</p>
<p><strong>1. Nested Loop:</strong> For each outer row, probe the inner table's index. Awesome when the outer input is tiny (e.g., 500 rows → ~2,500 random reads), catastrophic when outer grows to 50,000+ rows.</p>
<p><strong>2. Hash Join:</strong> Load only the smaller table (the <strong>build</strong> side) into a RAM hash table, then stream the larger table (the <strong>probe</strong> side) past it once. Fast linear I/O—<em>as long as the build side fits inside <code>work_mem</code></em>!</p>
<p><strong>3. Grace Hash Spill Cliff:</strong> If the build side exceeds <code>work_mem</code> by even a few pages, the Hash Join splits both tables into partitions on disk and reads them back (tripling disk I/O), or loses to <strong>Sort-Merge</strong> when inputs are already sorted.</p>`,
    worked: {
      title: 'Worked Example: 10,000-Page Build Side vs. work_mem Dropping to 4,000 Pages',
      steps: [
        'Smaller build side = <code>200,000</code> rows = <code>10,000</code> pages. Larger probe side = <code>1,000,000</code> rows = <code>50,000</code> pages.',
        'At <code>work_mem = 16,384</code> pages: <code>10,000 &lt; 16,384</code>, so the build table fits in RAM → <code>1</code> pass (read <code>60,000</code> pages once).',
        'Drop <code>work_mem</code> to <code>4,000</code> pages: <code>10,000 &gt; 4,000</code>! Hash Join spills both sides to disk partitions and reads them back → <code>2</code> passes (I/O triples!).',
        'Notice: only the <em>smaller</em> build side must fit in <code>work_mem</code>; the 50,000-page probe side streams through 1 page at a time.',
      ],
      result: 'Hash Join cost jumps abruptly the instant build pages > work_mem (Grace Hash spill cliff).',
    },
    predict: {
      q: 'work_mem drops from 16,384 pages to 4,000. The 10,000-page build side no longer fits. What happens to the Hash Join?',
      options: ['It fails with an out-of-memory error', 'It spills: both sides are written to disk in partitions and read back, roughly tripling the I/O', 'Nothing: the optimizer just picks a bigger hash table'],
      answer: 1,
      reveal: 'This is a <b>grace hash join</b>: it splits both inputs into partitions small enough to fit, writes them to disk, then joins each pair of partitions. Every page is written once and read once more, so one extra pass costs 2x the pages. The cost jumps at the exact page count where the build side stops fitting: a spill cliff.',
    },
    lab: 'joins',
    labIntro: 'Drag the row counts and work_mem. Three bars show each algorithm\'s cost; the cheapest is picked. Watch the Hash Join bar jump when the build side crosses work_mem, and watch Nested Loop win only while the outer side is tiny.',
    labSteps: [
      'With <code>50,000</code> outer / <code>200,000</code> inner rows, drag <strong>work_mem</strong> below <code>10,000</code> pages: watch the Hash Join bar turn red and triple in height.',
      'Reset <strong>work_mem</strong> to <code>16,500</code> and drag <strong>Outer rows</strong> down to <code>500</code>: watch Nested Loop turn green and win.',
      'Toggle <strong>Index on inner join key</strong> to <strong>No</strong> and see Nested Loop skyrocket because every outer row must rescan the whole inner table.',
    ],
    code: [
      'build = pages(smaller)',
      'passes = 1',
      'if build > work_mem:',
      '  passes += ceil(log(build/work_mem,',
      '                     work_mem - 1))',
      'io = (build + probe) * (1 + 2*(passes-1))',
    ],
    codeNote: 'Each partitioning pass splits the input into up to <code>work_mem − 1</code> pieces (one page of memory is kept for reading), so the log counts how many splits it takes before each piece fits. Each extra pass re-writes and re-reads every page of both sides. Sort-Merge pays a similar cliff when a sort no longer fits: it writes sorted runs to disk and merges them.',
    codeWalkthrough: [
      { line: 'if build > work_mem: passes += ...', note: 'Triggers external partitioning the moment the smaller table exceeds work_mem.' },
      { line: 'io = (build + probe) * (1 + 2*(passes-1))', note: 'Each extra pass adds 1 full write + 1 full read of BOTH tables (+2x I/O).' },
    ],
    flip: 'Shrink the outer table to 500 rows with an index on the inner key. Nested Loop costs 500 probes × 5 random reads × 4 units = 10,000 units and wins. Grow it to 50,000 rows: 250,000 random reads, about 1,000,000 units, and Hash Join (about 73,500 units) wins by more than 10x. The row count decides the algorithm, which is why lessons 1 and 3 matter.',
    transfer: {
      q: 'Held-out case: build side 30,000 pages, probe side 100,000 pages, work_mem 32,000 pages. Does the Hash Join spill?',
      options: ['Yes: 30,000 + 100,000 is more than 32,000', 'No: only the build side must fit, and 30,000 < 32,000', 'Yes: the probe side never fits'],
      answer: 1,
      why: 'Only the hash table of the build side lives in memory. The probe side streams through one page at a time. The build fits, so one pass: 130,000 page reads.',
    },
    takeaway: {
      summary: 'Nested Loop wins on tiny outer inputs, Hash Join wins on medium/large inputs until the build table overflows work_mem and spills to disk.',
      next: 'Joining 2 tables has 2 orders (A⋈B or B⋈A). What happens when a query joins 6 or 12 tables? Lesson 5 counts the combinatorial explosion.',
    },
  },
  {
    id: 'join-order',
    act: 'Act II · Lesson 5 of 8',
    navLabel: '5 · Join Explosion',
    title: '5. Join order explosion',
    subtitle: 'See why joining just 6 tables creates 30,240 candidate join trees—and 12 tables explodes to 28 trillion.',
    hook: `<p>With three tables A, B and C there are several ways to join them (the symbol ⋈ means join): (A⋈B)⋈C, A⋈(B⋈C), (A⋈C)⋈B, and each with the sides swapped. A <b>join tree</b> is one such shape: the leaves are tables, each inner node is a join.</p>
<p>A <b>left-deep</b> tree always joins the running result with one fresh table: ((A⋈B)⋈C)⋈D. A <b>bushy</b> tree may join two intermediate results together: (A⋈B)⋈(C⋈D).</p>
<p>Each shape has its own cost, because the intermediate result after the first join can be tiny or enormous.</p>`,
    teach: `<p>If you join two tables <code>A</code> and <code>B</code>, you only have two choices: <code>A ⋈ B</code> or <code>B ⋈ A</code> (picking which is the smaller build table). With 4, 6, or 10 tables, every intermediate join creates a temporary result whose size determines how fast the next join runs.</p>
<p>We classify <strong>join trees</strong> into two families: <strong>left-deep</strong> trees (every join pairs a running intermediate result with one fresh base table—great for pipelining and index probes) and <strong>bushy</strong> trees (any subtree can join any other subtree, like <code>(A ⋈ B) ⋈ (C ⋈ D)</code>).</p>
<p>Counting every ordering and tree shape grows super-exponentially: <code>6</code> tables already give <code>30,240</code> bushy plans, and <code>12</code> tables explode to <code>28 trillion</code>—far too many to ever test one by one.</p>`,
    worked: {
      title: 'Worked Example: Counting All Join Trees for 4 vs. 6 Tables',
      steps: [
        'For <code>n = 4</code> tables: left-deep permutations = <code>4! = 24</code>; bushy trees = <code>(2×4 − 2)! ÷ (4 − 1)! = 6! ÷ 3! = 720 ÷ 6 = 120</code>.',
        'For <code>n = 6</code> tables: left-deep permutations = <code>6! = 720</code>.',
        'Bracket shapes for 6 tables = <code>Catalan(5) = 42</code> shapes.',
        'Multiply shapes × table orders = <code>42 × 720 = 30,240</code> bushy join trees!',
      ],
      result: 'Brute-forcing every join tree fails by n = 8..10 tables; optimizers need a smarter pruning trick.',
    },
    predict: {
      q: 'How many bushy join trees exist for 6 tables, counting the order of the two sides of every join?',
      options: ['720', '30,240', '2,000'],
      answer: 1,
      reveal: 'The count is (2n−2)! ÷ (n−1)!. For n = 6 that is 10! ÷ 5! = 3,628,800 ÷ 120 = 30,240. For 10 tables it is 17.6 billion. The optimizer cannot cost them all one by one.',
    },
    lab: 'explosion',
    labIntro: 'Drag the table count. Bushy counts (2n−2)! ÷ (n−1)!, left-deep counts n!. The shapes alone, ignoring which table goes where, follow the Catalan numbers.',
    labSteps: [
      'Start at <code>n = 6</code> and read the three bars (note the log scale!): <code>30,240</code> bushy vs. <code>720</code> left-deep.',
      'Drag <strong>Tables (n)</strong> down to <code>4</code> to verify <code>120</code> bushy and <code>24</code> left-deep.',
      'Drag <strong>Tables (n)</strong> up to <code>12</code> and watch bushy explode past <code>28 trillion</code>.',
    ],
    code: [
      'bushy    = fact(2*n - 2) / fact(n - 1)',
      'leftdeep = fact(n)',
      'shapes   = fact(2*n - 2) /',
      '           (fact(n) * fact(n-1))',
    ],
    codeNote: 'A <b>Catalan number</b> counts the ways to fully bracket a list; n tables need Catalan(n−1) shapes, 42 for n = 6. Multiplying by the n! ways to assign tables to leaves gives the bushy count: 42 × 720 = 30,240. Restricting to left-deep trees cuts 30,240 to 720 for 6 tables, and every left-deep plan can stream: the inner side is always a base table with an index.',
    codeWalkthrough: [
      { line: 'bushy = fact(2*n - 2) / fact(n - 1)', note: 'Counts all binary join trees with n labeled leaves (both left/right swaps included).' },
      { line: 'leftdeep = fact(n)', note: 'Restricting inner inputs to base tables cuts n=6 from 30,240 down to 720.' },
    ],
    flip: 'Set n to 12. Bushy: 28 trillion. Left-deep: 479 million. Still too many to try, so lesson 6 shows the trick that makes it 2<sup>n</sup> instead of n!.',
    transfer: {
      q: 'Held-out case: 4 tables. How many bushy trees and how many left-deep trees?',
      options: ['120 bushy, 24 left-deep', '24 bushy, 120 left-deep', '720 bushy, 24 left-deep'],
      answer: 0,
      why: '(2×4−2)! ÷ (4−1)! = 720 ÷ 6 = 120 bushy. 4! = 24 left-deep.',
    },
    takeaway: {
      summary: 'Join trees grow factorially (30,240 at 6 tables; 28 trillion at 12), making exhaustive tree enumeration impossible.',
      next: 'Lesson 6 shows Patricia Selinger’s famous 1979 dynamic-programming algorithm that collapses n! down to 2^n subsets.',
    },
  },
  {
    id: 'selinger',
    act: 'Act II · Lesson 6 of 8',
    navLabel: '6 · Selinger DP',
    title: '6. Selinger dynamic programming',
    subtitle: 'Solve join ordering bottom-up by table subset while keeping slightly dearer sorted plans alive for later joins.',
    hook: `<p>Lesson 5 left millions of join orders. The 1979 System R optimizer, named after Patricia Selinger, noticed one fact: the best plan for joining {A, B, C} always contains the best plan for some two of them. That is <b>optimal substructure</b>: a best whole is built from best parts.</p>
<p>So the optimizer builds best plans for every set of 1 table, then every set of 2, then 3, keeping only the cheapest plan per set (the code note below refines this: one per set and sort order). This is <b>dynamic programming</b>: solve small subproblems once, reuse them.</p>
<p>Three tables: orders (1,000,000 rows), customers (200,000), regions (50). The query as written says <code>FROM orders, regions, customers</code>.</p>`,
    teach: `<p>Instead of testing <code>n!</code> different sequences from scratch, Patricia Selinger's System R optimizer works bottom-up by <strong>subset</strong> using <strong>dynamic programming</strong>. First it finds the cheapest way to scan each 1-table subset, then every connected 2-table pair, then 3-table sets, pruning losing plans at every step (<strong>optimal substructure</strong>).</p>
<p>Two clever details make Selinger's algorithm work in practice: first, it skips disconnected pairs that share no join key (avoiding a disastrous <code>50,000,000</code>-row <strong>cross product</strong> between <code>orders</code> and <code>regions</code>!).</p>
<p>Second, it tracks <strong>interesting orders</strong>: if a Sort-Merge join outputs rows already sorted on a key needed by a later join or <code>ORDER BY</code>, Selinger keeps that sorted plan alongside the cheapest unsorted plan so the next step skips sorting for free.</p>`,
    worked: {
      title: 'Worked Example: Joining orders (1M), customers (200k), regions (50)',
      steps: [
        'Query lists <code>FROM orders, regions, customers</code>. Note: <code>orders</code> joins <code>customers</code>, and <code>customers</code> joins <code>regions</code>—<code>orders</code> and <code>regions</code> share NO key.',
        '<strong>Naive left-to-right:</strong> Joins <code>orders × regions</code> first → <code>1,000,000 × 50 = 50,000,000</code>-row cross product!',
        '<strong>Selinger DP:</strong> Skips disconnected <code>{orders, regions}</code> completely. Costs only connected pairs: <code>{customers, regions}</code> (tiny 200k output) and <code>{orders, customers}</code>.',
        'Builds <code>orders ⋈ (customers ⋈ regions)</code> (or <code>customers, regions, orders</code>) avoiding the 50M explosion completely.',
      ],
      result: 'Selinger DP keeps only 1 best plan per connected subset + sort order—slashing 5 tables from 120 orders to 31 subsets.',
    },
    predict: {
      q: 'A naive optimizer joins tables in the order written: orders, then regions, then customers. orders and regions share no key. What happens at the first join?',
      options: ['It joins orders to customers first, because they share a key', 'It forms every pair of an order and a region: 50,000,000 rows, a cross product', 'It skips regions'],
      answer: 1,
      reveal: 'With no join key between orders and regions, the only way to combine them is to pair every row with every row: a <b>cross product</b> of 50,000,000 rows. The next join then reads all of them. The written order has nothing to do with the cheapest order.',
    },
    lab: 'selinger',
    labIntro: 'Run the enumeration. The table lists every subset with its cheapest plan. Compare the DP optimum to the naive left-to-right plan. Switch <b>interesting orders</b> (sort orders a later step can reuse) off and on: a Sort-Merge output is already sorted on its key, which makes the next Sort-Merge free.',
    labSteps: [
      'Inspect the table: notice <code>{orders, regions}</code> does not even appear because Selinger skips disconnected cross products, beating the naive plan by orders of magnitude.',
      'Toggle <strong>Interesting orders</strong> between <strong>On</strong> and <strong>Off</strong> and watch extra sorted Sort-Merge plans appear/disappear in the subset table.',
      'Toggle <strong>Left-deep only</strong> to <strong>Off (bushy too)</strong> and watch <code>considered</code> candidates increase.',
    ],
    code: [
      'for size in 2..n:',
      '  for left in best(size-1):',
      '    for t in tables - left:',
      '      for alg in [NL, Hash, Merge]:',
      '        keep_cheapest(left | t, alg)',
    ],
    codeNote: '<code>NL</code> is Nested Loop, <code>Merge</code> is Sort-Merge, <code>left | t</code> is the set left plus table t. An <b>interesting order</b> is a sort order a later step can use: a join key, a GROUP BY or an ORDER BY. Selinger keeps one best plan per (set, order), not just per set, so a slightly dearer sorted plan can survive and win later.',
    codeWalkthrough: [
      { line: 'for size in 2..n: for left in best(size-1):', note: 'Builds larger subsets only from winning sub-plans—never re-testing bad subtrees.' },
      { line: 'keep_cheapest(left | t, alg)', note: 'Stores one winner per (subset, interesting sort order) instead of one per full permutation.' },
    ],
    flip: 'Turn <b>left-deep only</b> off. The optimizer also considers bushy shapes, costs more candidates, and here finds the same cheapest plan. Turn <b>interesting orders</b> off and the plan table shrinks: fewer plans survive, and a plan that needed a sorted input loses its free sort.',
    transfer: {
      q: 'Held-out case: 5 tables, left-deep only. How many subsets does the DP table hold, versus the 120 left-deep orders of lesson 5?',
      options: ['31 subsets (2^5 − 1)', '120 subsets', '5 subsets'],
      answer: 0,
      why: 'One entry per non-empty subset: 2^5 − 1 = 31. Each entry keeps only its cheapest plan, so the 120 orders are never all materialized. The work is exponential in tables, but far below factorial.',
    },
    takeaway: {
      summary: 'Selinger DP prunes join search to connected subsets (2^n − 1) while preserving useful sort orders for downstream operators.',
      next: 'Act III shifts to algebraic rewrites and production rescue: Lesson 7 shrinks joins and memory traffic with pushdown, filter ranking, and late materialization.',
    },
  },
  {
    id: 'pushdown',
    act: 'Act III · Lesson 7 of 8',
    navLabel: '7 · Pushdown & Order',
    title: '7. Predicate pushdown, filter ordering and late materialization',
    subtitle: 'Shrink joins by filtering early, rank cheap selective checks ahead of regexes, and defer reading wide columns until the end.',
    hook: `<p>A <b>predicate</b> is a filter such as <code>state = 'TX'</code>. The query says: join orders to customers, then keep TX rows. Taken literally, the join runs on 1,000,000 orders and the filter runs on the join output.</p>
<p><b>Predicate pushdown</b> moves the filter below the join, so the join sees 10% of the rows. Same answer, far less work.</p>`,
    teach: `<p>Before pricing joins, a smart optimizer rewrites your query tree into an equivalent, dramatically lighter shape using three rules:</p>
<p><strong>1. Predicate Pushdown:</strong> Move single-table filters (<strong>predicates</strong>) below joins so the join handles only surviving rows—if <code>state = 'TX'</code> keeps 10% of orders, pushing it down cuts join probe work by 10×.</p>
<p><strong>2. Filter Ordering:</strong> When multiple filters hit the same table, run cheap, selective checks (like <code>state = 'TX'</code>, cost 1) <em>before</em> expensive checks (like a 50-unit regex on notes), minimizing <code>cost_per_row ÷ (1 − selectivity)</code>.</p>
<p><strong>3. Late Materialization:</strong> In columnar or wide-row queries, carry only slim row IDs through filters and fetch heavy 2,000-byte text columns only for the 10% of rows that survive.</p>`,
    worked: {
      title: 'Worked Example: Ordering Filter P (Cost 1, Keeps 50%) vs. Q (Cost 10, Keeps 1%)',
      steps: [
        'Input has <code>1,000</code> rows. Filter P costs <code>1</code> per row and drops <code>50%</code> (<code>rank = 1 ÷ 0.5 = 2.0</code>).',
        'Filter Q costs <code>10</code> per row and drops <code>99%</code> (<code>rank = 10 ÷ 0.99 ≈ 10.1</code>).',
        '<strong>Run Q first:</strong> <code>1,000 × 10 + 10 × 1 = 10,010</code> total units.',
        '<strong>Run P first (lower rank!):</strong> <code>1,000 × 1 + 500 × 10 = 6,000</code> total units—cutting cost by 40%!',
      ],
      result: 'Push filters below joins, run lowest cost/(1−selectivity) filters first, and fetch wide columns last.',
    },
    predict: {
      q: 'The join is a Hash Join with orders as the probe side. Filter pushed down versus applied after the join: how does the probe side change?',
      options: ['Pushed: 100,000 rows probe. After: 1,000,000 rows probe and 1,000,000 join outputs are filtered', 'No change: the filter costs the same wherever it runs', 'After the join is cheaper, because the filter sees fewer columns'],
      answer: 0,
      why: '',
      reveal: 'A filter never adds rows, so running it first can only shrink every step above it. Pushed down, the probe reads 100,000 rows. Left above the join, 1,000,000 rows probe and 1,000,000 output rows are tested one by one.',
    },
    lab: 'pushdown',
    labIntro: 'Toggle pushdown and drag the selectivity. Then order the three filters: the cheapest-per-row-removed filter should run first. Finally toggle <b>late materialization</b> (fetch wide columns only for surviving rows) to see how many bytes the wide column fetch costs.',
    labSteps: [
      'Toggle <strong>Predicate pushdown</strong> between <strong>Pushed down</strong> and <strong>After the join</strong> at <code>10%</code> selectivity to see the <code>join input</code> shrink from 1M to 100k.',
      'Compare <strong>Filter order as written</strong> against <strong>best order</strong> (<code>state = TX → amount > 100 → regex on notes</code>).',
      'Toggle <strong>Late materialization</strong> between <strong>Late</strong> and <strong>Early</strong> to watch fetched bytes drop 10×.',
    ],
    code: [
      'rank = cost_per_row / (1 - selectivity)',
      'filters.sort(key=rank)',
      '# cheap and selective first',
    ],
    codeNote: 'Each filter pays its per-row cost on every row that reaches it, so the one that removes the most rows per unit of work goes first. <b>Late materialization</b> means carrying only the key through the filters and fetching wide columns, like a 2,000-byte description, only for the rows that survive.',
    codeWalkthrough: [
      { line: 'rank = cost_per_row / (1 - selectivity)', note: 'Prices each filter per eliminated row—smaller rank means better bang for the CPU buck.' },
      { line: 'filters.sort(key=rank)', note: 'Cheapest-per-dropped-row runs first so expensive regexes see fewer rows.' },
    ],
    flip: 'Set the filter to 50% selective and watch the pushdown gain shrink to 2x. At 0.1% it is almost the whole join. Pushdown gains exactly what the filter removes.',
    transfer: {
      q: 'Held-out case: filter P costs 1 unit per row and keeps 50%; filter Q costs 10 units per row and keeps 1%. Which runs first on 1,000 rows, and what is the total?',
      options: ['P first: 1,000 + 500×10 = 6,000', 'Q first: 10,000 + 10×1 = 10,010', 'Order does not matter'],
      answer: 0,
      why: 'rank(P) = 1 ÷ 0.5 = 2, rank(Q) = 10 ÷ 0.99 ≈ 10.1. P first costs 6,000; Q first costs 10,010. The expensive filter runs on 500 rows instead of 1,000.',
    },
    takeaway: {
      summary: 'Algebraic pushdown, rank-ordered filters, and late materialization shrink the rows and bytes every downstream operator touches.',
      next: 'Lesson 8 puts every piece together in a real-world debugging capstone: fixing a ~100x production slowdown caused by stale statistics.',
    },
  },
  {
    id: 'capstone',
    act: 'Act III · Lesson 8 of 8',
    navLabel: '8 · ANALYZE Rescue',
    title: '8. Capstone: fix a stale-stats 100x slowdown',
    subtitle: 'Diagnose a broken production EXPLAIN (ANALYZE) tree where stale stats cause a 100x slowdown—and fix it in one command.',
    hook: `<p>Statistics are collected by a command, <b>ANALYZE</b>, that samples the table and stores row counts, n_distinct, MCV lists and histograms. They go stale: a table loaded after ANALYZE still looks the way it looked before.</p>
<p>Last night <code>orders</code> had 200 rows when ANALYZE ran. Today it has 1,000,000. The query joins orders, customers, products and regions.</p>`,
    teach: `<p>Every optimizer is only as accurate as its table statistics. Databases do not recount millions of rows on every query—instead, a background command called <strong>ANALYZE</strong> samples tables periodically and saves row counts, <code>n_distinct</code>, MCV lists, and histograms.</p>
<p>When a bulk import loads <code>1,000,000</code> rows into <code>orders</code> after <code>ANALYZE</code> last saw <code>200</code> rows, the planner builds an entire multi-way join tree around that <code>200</code>-row lie: choosing an index <strong>Nested Loop</strong> that looks tiny on paper (<code>200 × 5 × 4 = 4,000</code> units) but fires <code>5,000,000</code> random disk reads at run time!</p>
<p>Running <code>EXPLAIN (ANALYZE)</code> reveals the smoking gun immediately: look for the lowest leaf scan where <code>estimated</code> and <code>actual</code> diverge—then run <code>ANALYZE</code> to restore the ~100x faster Hash Join plan.</p>`,
    worked: {
      title: 'Worked Example: Bulk-Loaded orders (200 Estimated vs. 1,000,000 Actual)',
      steps: [
        'Stale stats tell the planner <code>orders</code> has <code>200</code> rows. It picks <code>Nested Loop (index)</code> with <code>orders</code> on the outer side.',
        'Planned cost looks tiny (~<code>4,000</code> units for 200 probes). Every node above inherits that <code>5,000x</code> underestimate.',
        'At execution time, <code>1,000,000</code> orders actually flow through → ~100× slower than the optimal plan!',
        'Run <code>ANALYZE</code>: stats update to <code>1,000,000</code>, planner flips to <strong>Hash Join</strong> with <code>orders</code> as probe side, and total cost drops ~100×.',
      ],
      result: 'When EXPLAIN (ANALYZE) shows a huge est vs. actual gap at a leaf scan, run ANALYZE—don’t rewrite the SQL.',
    },
    predict: {
      q: 'The optimizer believes orders has 200 rows. Which join algorithm does it pick for orders ⋈ customers, and what happens at run time?',
      options: ['Hash Join: always safe', 'Nested Loop with an index probe per order: 200 probes planned, 1,000,000 probes executed', 'Sort-Merge: it sorts the 200 rows'],
      answer: 1,
      reveal: 'For 200 outer rows, 200 × 5 random reads × 4 units = about 4,000 units beats building a 10,000-page hash table. At run time the outer side is 1,000,000 rows: 5,000,000 random reads. The plan tree shows estimated versus actual rows at every node: the lie starts at the orders scan and every node above inherits it.',
    },
    lab: 'capstone',
    labIntro: 'Inspect each node: tap it to see estimated versus actual rows and cost. Then run ANALYZE (refresh the statistics), re-plan, and compare the two plans. Drag the stale row count to see where the plan flips.',
    labSteps: [
      'Tap the red <code>orders</code> leaf node in the plan tree: read <code>est 200 · act 1M</code> (off by <code>5,000x</code>) and note how the gap propagates up every parent node.',
      'Click <strong>Run ANALYZE</strong>: watch all nodes turn green, the join flip to <code>Hash Join</code>, and cost drop by ~<code>100x</code>.',
      'Drag <strong>work_mem (pages)</strong> down to <code>4,000</code> after ANALYZE to see the optimizer adapt when memory is tight.',
    ],
    code: [
      'EXPLAIN (ANALYZE)',
      'SELECT ... FROM orders o',
      'JOIN customers c ON c.id = o.cust_id',
      '-- rows=200 (actual rows=1000000)',
    ],
    codeNote: '<code>EXPLAIN (ANALYZE)</code> runs the query and prints both the estimated and the actual row count per node. A big gap at a leaf, and the same gap repeated above it, is the signature of stale or missing statistics. The fix is new statistics, not a rewritten query.',
    codeWalkthrough: [
      { line: 'EXPLAIN (ANALYZE)', note: 'Executes the query and annotates every plan node with actual rows beside estimated rows.' },
      { line: '-- rows=200 (actual rows=1000000)', note: 'A 5,000x gap at a leaf scan pinpoints stale statistics immediately.' },
    ],
    flip: 'Click <b>Run ANALYZE</b>. The orders estimate becomes 1,000,000, the bottom join flips to a Hash Join with orders as the probe side, and the cost drops by about 100x. Then try work_mem at 4,000 pages: the Hash Join spills and the optimizer reorders to keep the build side small.',
    transfer: {
      q: 'Held-out case: stats say products has 20,000 rows and it still does, but orders grew from 1,000 to 5,000,000. Which node shows the first estimate-versus-actual gap?',
      options: ['The products scan', 'The orders scan, and every join above it', 'Only the top join'],
      answer: 1,
      why: 'The gap starts at the leaf whose statistics are wrong. Joins multiply their inputs, so the gap propagates upward unchanged or larger. The products scan is correct and stays correct.',
    },
    takeaway: {
      summary: 'Cost-based optimizers turn statistics into fast scan and join plans; keeping statistics fresh with ANALYZE prevents 100x plan regressions.',
      next: 'You now understand the entire planning pipeline inside PostgreSQL and DuckDB—run all 21 local Node planner assertions anytime from the course repo.',
    },
  },
];
