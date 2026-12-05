#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as QO from '../optimizer-engine.js';

const here = dirname(fileURLToPath(import.meta.url));
const figuresDir = join(here, '..', 'lessons', 'figures');
const checkOnly = process.argv.includes('--check');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

function wrapSvg(w, h, desc, body) {
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(desc)}">`,
    `  <desc>${esc(desc)}</desc>`,
    `  <rect width="${w}" height="${h}" fill="#FAF8F4"/>`,
    ...body.map((l) => '  ' + l),
    `</svg>`,
    '',
  ].join('\n');
}

function buildAll() {
  const out = {};

  // 01: Correlation trap
  {
    const ind = QO.hookPlans({ mode: 'independent' });
    const cor = QO.hookPlans({ mode: 'correlated' });
    out['01-correlation-trap.svg'] = wrapSvg(496, 200, `Independence estimates ${ind.est} rows and chooses ${ind.scan} + ${ind.join} (cost on 20,000 matching rows: ${ind.actualCost}), while correlated stats estimate ${cor.est} rows and choose ${cor.scan} + ${cor.join} (cost on 20,000 matching rows: ${cor.actualCost}).`, [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="15" font-weight="bold" fill="#8a1c1c">state='TX' (10%) AND city='Austin' (2%) · 1M rows</text>`,
      `<rect x="16" y="48" width="224" height="104" fill="#f9d2d2" stroke="#8a1c1c"/>`,
      `<text x="28" y="72" font-family="Helvetica,Arial,sans-serif" font-size="13" font-weight="bold" fill="#8a1c1c">Independence guess</text>`,
      `<text x="28" y="94" font-family="Menlo,monospace" font-size="12" fill="#1d1b16">est=${ind.est} (${ind.error}x too low)</text>`,
      `<text x="28" y="114" font-family="Menlo,monospace" font-size="12" fill="#1d1b16">${ind.scan} + ${ind.join}</text>`,
      `<text x="28" y="134" font-family="Menlo,monospace" font-size="12" fill="#8a1c1c">20k rows: ${ind.actualCost} units</text>`,
      `<rect x="256" y="48" width="224" height="104" fill="#dff0e2" stroke="#1a6b2f"/>`,
      `<text x="268" y="72" font-family="Helvetica,Arial,sans-serif" font-size="13" font-weight="bold" fill="#1a6b2f">Correlated stats</text>`,
      `<text x="268" y="94" font-family="Menlo,monospace" font-size="12" fill="#1d1b16">est=${cor.est} (actual=${cor.actual})</text>`,
      `<text x="268" y="114" font-family="Menlo,monospace" font-size="12" fill="#1d1b16">${cor.scan} + ${cor.join}</text>`,
      `<text x="268" y="134" font-family="Menlo,monospace" font-size="12" fill="#1a6b2f">20k rows: ${cor.actualCost} units</text>`,
      `<text x="16" y="180" font-family="Georgia,serif" font-size="12.5" fill="#6a645a">A 10x underestimate triggers 20,000 probes x 5 = 100,000 random reads.</text>`,
    ]);
  }

  // 02: Scan crossover
  {
    const c0 = (QO.crossoverSelectivity(1e6, { correlation: 0 }) * 100).toFixed(2);
    const c1 = (QO.crossoverSelectivity(1e6, { correlation: 1 }) * 100).toFixed(1);
    const at5 = QO.chooseScan(1e6, 0.05);
    out['02-scan-crossover.svg'] = wrapSvg(440, 200, `At 5% selectivity with scattered rows, Seq Scan (${Math.round(at5.seq)}) beats Index Scan (${Math.round(at5.idx)}); crossover shifts from ${c0}% at correlation 0 to ${c1}% at correlation 1.`, [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="16" font-weight="bold" fill="#8a1c1c">Index Scan vs. Seq Scan crossover (1M rows, 50k pages)</text>`,
      `<rect x="16" y="48" width="196" height="104" fill="#f9d2d2" stroke="#8a1c1c"/>`,
      `<text x="28" y="72" font-family="Helvetica,Arial,sans-serif" font-size="13" font-weight="bold" fill="#8a1c1c">Scattered (corr = 0)</text>`,
      `<text x="28" y="96" font-family="Menlo,monospace" font-size="12" fill="#1d1b16">crossover: ${c0}%</text>`,
      `<text x="28" y="116" font-family="Menlo,monospace" font-size="12" fill="#1d1b16">at 5%: idx=${Math.round(at5.idx)}</text>`,
      `<text x="28" y="136" font-family="Menlo,monospace" font-size="12" fill="#8a1c1c">winner: ${at5.choice} (${Math.round(at5.seq)})</text>`,
      `<rect x="228" y="48" width="196" height="104" fill="#dff0e2" stroke="#1a6b2f"/>`,
      `<text x="240" y="72" font-family="Helvetica,Arial,sans-serif" font-size="13" font-weight="bold" fill="#1a6b2f">Clustered (corr = 1)</text>`,
      `<text x="240" y="96" font-family="Menlo,monospace" font-size="12" fill="#1d1b16">crossover: ${c1}%</text>`,
      `<text x="240" y="116" font-family="Menlo,monospace" font-size="12" fill="#1d1b16">reads pages sequentially</text>`,
      `<text x="240" y="136" font-family="Menlo,monospace" font-size="12" fill="#1a6b2f">index wins almost always</text>`,
      `<text x="16" y="180" font-family="Georgia,serif" font-size="13" fill="#6a645a">Physical clustering changes random page jumps into sequential reads.</text>`,
    ]);
  }

  // 03: Skewed values + MCV + histogram
  {
    const vals = QO.skewedValues(10000, 7, 0.6, 100);
    const st = QO.buildMCV(vals, 5);
    const uni = Math.round(10000 * QO.uniformSelectivity(st.nDistinct));
    const mcv = Math.round(10000 * QO.mcvSelectivity(st, 7));
    const truth = Math.round(10000 * QO.actualSelectivity(vals, 7));
    out['03-skew-mcv.svg'] = wrapSvg(440, 200, `On 10,000 rows where city 7 holds 60%, uniform estimates ${uni} rows while MCV estimates ${mcv} rows (truth ${truth}).`, [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="16" font-weight="bold" fill="#8a1c1c">city = 7 on skewed 10,000-row table (n_distinct=100)</text>`,
      `<text x="16" y="68" font-family="Menlo,monospace" font-size="13" fill="#8a1c1c">Uniform (1/100):  ${uni} rows (60x low)</text>`,
      `<rect x="280" y="54" width="12" height="18" fill="#f9d2d2" stroke="#8a1c1c"/>`,
      `<text x="16" y="104" font-family="Menlo,monospace" font-size="13" fill="#1a6b2f">MCV list:         ${mcv} rows</text>`,
      `<rect x="280" y="90" width="140" height="18" fill="#dff0e2" stroke="#1a6b2f"/>`,
      `<text x="16" y="140" font-family="Menlo,monospace" font-size="13" fill="#1d1b16">Actual truth:     ${truth} rows</text>`,
      `<rect x="280" y="126" width="140" height="18" fill="#f1ede4" stroke="#1d1b16"/>`,
      `<text x="16" y="180" font-family="Georgia,serif" font-size="13" fill="#6a645a">An MCV list records exact hot-value frequencies; histograms cover ranges.</text>`,
    ]);
  }

  // 04: Hash join spill cliff
  {
    const fit = QO.hashJoinCost(200000, 1000000, 16384);
    const spill = QO.hashJoinCost(200000, 1000000, 4000);
    const nl500 = Math.round(QO.nestedLoopCost(500, 1000000, { innerIndexed: true }));
    const hj50k = Math.round(QO.hashJoinCost(50000, 1000000, 16384).cost);
    out['04-hash-spill.svg'] = wrapSvg(440, 200, `Grace Hash Join costs ${Math.round(fit.cost)} (${fit.passes} pass) when 10k-page build fits work_mem 16384, jumping to ${Math.round(spill.cost)} (${spill.passes} passes) at work_mem 4000.`, [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="16" font-weight="bold" fill="#8a1c1c">Hash Join spill cliff (10k-page build, 50k-page probe)</text>`,
      `<rect x="16" y="48" width="196" height="98" fill="#dff0e2" stroke="#1a6b2f"/>`,
      `<text x="28" y="72" font-family="Helvetica,Arial,sans-serif" font-size="13" font-weight="bold" fill="#1a6b2f">work_mem = 16,384</text>`,
      `<text x="28" y="96" font-family="Menlo,monospace" font-size="12" fill="#1d1b16">passes: ${fit.passes} (in memory)</text>`,
      `<text x="28" y="118" font-family="Menlo,monospace" font-size="12" fill="#1a6b2f">cost: ${Math.round(fit.cost)}</text>`,
      `<rect x="228" y="48" width="196" height="98" fill="#f9d2d2" stroke="#8a1c1c"/>`,
      `<text x="240" y="72" font-family="Helvetica,Arial,sans-serif" font-size="13" font-weight="bold" fill="#8a1c1c">work_mem = 4,000</text>`,
      `<text x="240" y="96" font-family="Menlo,monospace" font-size="12" fill="#1d1b16">passes: ${spill.passes} (spills!)</text>`,
      `<text x="240" y="118" font-family="Menlo,monospace" font-size="12" fill="#8a1c1c">cost: ${Math.round(spill.cost)}</text>`,
      `<text x="16" y="178" font-family="Menlo,monospace" font-size="12" fill="#6a645a">500 outer rows: NL wins (${nl500}); 50k rows: Hash wins (${hj50k}).</text>`,
    ]);
  }

  // 05: Join order explosion
  {
    const n4 = { l: QO.leftDeepCount(4), b: QO.bushyTreeCount(4), c: QO.catalan(3) };
    const n6 = { l: QO.leftDeepCount(6), b: QO.bushyTreeCount(6), c: QO.catalan(5) };
    const n8 = { l: QO.leftDeepCount(8), b: QO.bushyTreeCount(8), c: QO.catalan(7) };
    out['05-join-explosion.svg'] = wrapSvg(440, 200, `Join tree counts grow factorially: for 6 tables left-deep is ${n6.l} and bushy is ${n6.b}; for 8 tables left-deep is ${n8.l} and bushy is ${n8.b}.`, [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="16" font-weight="bold" fill="#8a1c1c">Combinatorial explosion: Left-deep vs. Bushy trees</text>`,
      `<text x="16" y="64" font-family="Menlo,monospace" font-size="12" fill="#1d1b16">n = 4:  left-deep = ${n4.l}      | bushy = ${n4.b} (cat=${n4.c})</text>`,
      `<text x="16" y="98" font-family="Menlo,monospace" font-size="12" fill="#b4530a">n = 6:  left-deep = ${n6.l}     | bushy = ${n6.b} (cat=${n6.c})</text>`,
      `<text x="16" y="132" font-family="Menlo,monospace" font-size="12" fill="#8a1c1c">n = 8:  left-deep = ${n8.l}   | bushy = ${n8.b} (cat=${n8.c})</text>`,
      `<text x="16" y="176" font-family="Georgia,serif" font-size="13" fill="#6a645a">Bushy trees multiply Catalan(n-1) shapes by n! table permutations.</text>`,
    ]);
  }

  // 06: Selinger DP vs Naive
  {
    const tables = [
      { name: 'orders', rows: 1000000 },
      { name: 'regions', rows: 50 },
      { name: 'customers', rows: 200000 },
    ];
    const preds = [
      { a: 'orders', b: 'customers', nd: 200000 },
      { a: 'customers', b: 'regions', nd: 50 },
    ];
    const naive = QO.naiveLeftToRight(tables, preds);
    const dp = QO.selinger(tables, preds);
    out['06-selinger-dp.svg'] = wrapSvg(440, 200, `Naive left-to-right joins orders with regions first (cost ${Math.round(naive.cost)}), while Selinger DP avoids the cross product (cost ${Math.round(dp.best.cost)}).`, [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="16" font-weight="bold" fill="#8a1c1c">FROM orders, regions, customers: Naive vs. Selinger DP</text>`,
      `<rect x="16" y="48" width="196" height="104" fill="#f9d2d2" stroke="#8a1c1c"/>`,
      `<text x="28" y="72" font-family="Helvetica,Arial,sans-serif" font-size="13" font-weight="bold" fill="#8a1c1c">Naive left-to-right</text>`,
      `<text x="28" y="96" font-family="Menlo,monospace" font-size="12" fill="#1d1b16">(orders x regions)</text>`,
      `<text x="28" y="116" font-family="Menlo,monospace" font-size="12" fill="#8a1c1c">50M cross product</text>`,
      `<text x="28" y="136" font-family="Menlo,monospace" font-size="12" fill="#8a1c1c">cost: ${Math.round(naive.cost)}</text>`,
      `<rect x="228" y="48" width="196" height="104" fill="#dff0e2" stroke="#1a6b2f"/>`,
      `<text x="240" y="72" font-family="Helvetica,Arial,sans-serif" font-size="13" font-weight="bold" fill="#1a6b2f">Selinger DP</text>`,
      `<text x="240" y="96" font-family="Menlo,monospace" font-size="12" fill="#1d1b16">plans: ${dp.plans.size} entries</text>`,
      `<text x="240" y="116" font-family="Menlo,monospace" font-size="12" fill="#1a6b2f">${QO.planTables(dp.best).join(' -> ')}</text>`,
      `<text x="240" y="136" font-family="Menlo,monospace" font-size="12" fill="#1a6b2f">cost: ${Math.round(dp.best.cost)}</text>`,
      `<text x="16" y="180" font-family="Georgia,serif" font-size="13" fill="#6a645a">Dynamic programming reuses best subset plans in 2^n - 1 entries.</text>`,
    ]);
  }

  // 07: Pushdown + filter ordering + late materialization
  {
    const pushed = QO.pushdownCost(1000000, 200000, 0.1, 16384, { pushed: true });
    const post = QO.pushdownCost(1000000, 200000, 0.1, 16384, { pushed: false });
    const earlyMat = QO.materializationBytes(1000000, 0.01, 8, 2000, { late: false });
    const lateMat = QO.materializationBytes(1000000, 0.01, 8, 2000, { late: true });
    out['07-pushdown-order.svg'] = wrapSvg(440, 200, `Pushing a 10% filter below the join cuts cost from ${Math.round(post.total)} to ${Math.round(pushed.total)}; late materialization shrinks fetched bytes from ${Math.round(earlyMat / 1e6)} MB to ${Math.round(lateMat / 1e6)} MB.`, [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="16" font-weight="bold" fill="#8a1c1c">Predicate pushdown &amp; late materialization (1M rows)</text>`,
      `<rect x="16" y="48" width="196" height="104" fill="#dff0e2" stroke="#1a6b2f"/>`,
      `<text x="28" y="72" font-family="Helvetica,Arial,sans-serif" font-size="13" font-weight="bold" fill="#1a6b2f">Filter pushed down</text>`,
      `<text x="28" y="96" font-family="Menlo,monospace" font-size="12" fill="#1d1b16">probe rows: ${pushed.probeRows}</text>`,
      `<text x="28" y="118" font-family="Menlo,monospace" font-size="12" fill="#1a6b2f">total cost: ${Math.round(pushed.total)}</text>`,
      `<text x="28" y="138" font-family="Menlo,monospace" font-size="12" fill="#1a6b2f">late bytes: ${(lateMat / 1e6).toFixed(1)} MB</text>`,
      `<rect x="228" y="48" width="196" height="104" fill="#f9d2d2" stroke="#8a1c1c"/>`,
      `<text x="240" y="72" font-family="Helvetica,Arial,sans-serif" font-size="13" font-weight="bold" fill="#8a1c1c">Filter after join</text>`,
      `<text x="240" y="96" font-family="Menlo,monospace" font-size="12" fill="#1d1b16">probe rows: ${post.probeRows}</text>`,
      `<text x="240" y="118" font-family="Menlo,monospace" font-size="12" fill="#8a1c1c">total cost: ${Math.round(post.total)}</text>`,
      `<text x="240" y="138" font-family="Menlo,monospace" font-size="12" fill="#8a1c1c">early bytes: ${(earlyMat / 1e6).toFixed(0)} MB</text>`,
      `<text x="16" y="180" font-family="Georgia,serif" font-size="13" fill="#6a645a">Filter early, sort cheap selective filters first, fetch wide columns last.</text>`,
    ]);
  }

  // 08: Capstone stale stats
  {
    const sc = QO.staleStatsScenario({ staleRows: 200, actualRows: 1000000 });
    out['08-stale-stats.svg'] = wrapSvg(440, 200, `Stale stats (200 vs 1,000,000 rows) pick a plan costing ${Math.round(sc.executed.cost)} at run time vs ${Math.round(sc.truth.cost)} after ANALYZE (${Math.round(sc.slowdown)}x slower).`, [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="16" font-weight="bold" fill="#8a1c1c">Capstone: stale stats (est 200 vs actual 1M) vs ANALYZE</text>`,
      `<rect x="16" y="48" width="196" height="104" fill="#f9d2d2" stroke="#8a1c1c"/>`,
      `<text x="28" y="72" font-family="Helvetica,Arial,sans-serif" font-size="13" font-weight="bold" fill="#8a1c1c">Stale stats plan</text>`,
      `<text x="28" y="96" font-family="Menlo,monospace" font-size="12" fill="#1d1b16">planned: ${Math.round(sc.chosen.cost)}</text>`,
      `<text x="28" y="118" font-family="Menlo,monospace" font-size="12" fill="#8a1c1c">actual:  ${Math.round(sc.executed.cost)}</text>`,
      `<text x="28" y="138" font-family="Menlo,monospace" font-size="12" fill="#8a1c1c">slowdown: ${Math.round(sc.slowdown)}x</text>`,
      `<rect x="228" y="48" width="196" height="104" fill="#dff0e2" stroke="#1a6b2f"/>`,
      `<text x="240" y="72" font-family="Helvetica,Arial,sans-serif" font-size="13" font-weight="bold" fill="#1a6b2f">After Run ANALYZE</text>`,
      `<text x="240" y="96" font-family="Menlo,monospace" font-size="12" fill="#1d1b16">orders=1,000,000</text>`,
      `<text x="240" y="118" font-family="Menlo,monospace" font-size="12" fill="#1a6b2f">truth cost: ${Math.round(sc.truth.cost)}</text>`,
      `<text x="240" y="138" font-family="Menlo,monospace" font-size="12" fill="#1a6b2f">Hash Join probe side</text>`,
      `<text x="16" y="180" font-family="Georgia,serif" font-size="13" fill="#6a645a">Refreshing statistics turns a 93x probe disaster back into a Hash Join.</text>`,
    ]);
  }

  return out;
}

const files = buildAll();
if (checkOnly) {
  let bad = 0;
  for (const [name, svg] of Object.entries(files)) {
    const p = join(figuresDir, name);
    if (!existsSync(p) || readFileSync(p, 'utf8') !== svg) {
      console.error(`Mismatch or missing: ${name}`);
      bad++;
    }
  }
  if (bad) process.exit(1);
  console.log(`query-optimizer-lab figures: ${Object.keys(files).length} SVGs verified.`);
} else {
  mkdirSync(figuresDir, { recursive: true });
  for (const [name, svg] of Object.entries(files)) {
    writeFileSync(join(figuresDir, name), svg, 'utf8');
  }
  console.log(`query-optimizer-lab figures: wrote ${Object.keys(files).length} SVGs.`);
}
