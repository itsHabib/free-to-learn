// node --test tests/query-optimizer.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as E from '../optimizer-engine.js';
import { lessons } from '../lessons.js';
const here = new URL('../', import.meta.url);
const read = (f) => readFileSync(new URL(f, here), 'utf8');

test('lesson 1: independence multiplies, correlation takes the narrower filter', () => {
  const preds = [{ col: 'state', sel: 0.1 }, { col: 'city', sel: 0.02 }];
  assert.equal(E.estimateRows(1e6, preds, 'independent'), 2000);
  assert.equal(E.estimateRows(1e6, preds, 'correlated'), 20000);
  assert.equal(E.actualRowsCorrelated(1e6, preds), 20000);
  assert.equal(E.cardinalityError(20000, 2000), 10);
});
test('lesson 1 hook: plan flips from Index Scan + Nested Loop to Seq Scan + Hash Join', () => {
  const ind = E.hookPlans();
  assert.equal(ind.scan, 'Index Scan'); assert.equal(ind.join, 'Nested Loop');
  assert.ok(ind.randomIOs >= 100000, 'at least 100,000 random page reads on the real rows');
  assert.ok(ind.actualCostIfNL > ind.actualCostIfHJ * 2, 'the chosen Nested Loop is far dearer than Hash Join on the real rows');
  const cor = E.hookPlans({ mode: 'correlated' });
  const prices = E.priceHookPlans(20000);
  assert.equal(prices.loop, 401200);
  assert.equal(prices.seqHash, 131400);
  assert.equal(ind.actualCost, prices.indexLoop);
  assert.equal(cor.actualCost, cor.estCost);
  assert.equal(cor.actualCost, prices.seqHash);
  assert.equal(cor.scan, 'Seq Scan'); assert.equal(cor.join, 'Hash Join'); assert.equal(cor.error, 1);
});
test('lesson 1 transfer: zip implies city, 500x error', () => {
  const preds = [{ col: 'zip', sel: 0.001 }, { col: 'city', sel: 0.02 }];
  assert.equal(E.estimateRows(1e6, preds), 20);
  assert.equal(E.actualRowsCorrelated(1e6, preds), 1000);
});
test('lesson 2: seq scan beats a scattered index scan at 5%; crossover moves with correlation', () => {
  assert.equal(E.chooseScan(1e6, 0.05).choice, 'Seq Scan');
  assert.equal(E.chooseScan(1e6, 0.002).choice, 'Index Scan');
  const scattered = E.crossoverSelectivity(1e6), clustered = E.crossoverSelectivity(1e6, { correlation: 0.8 });
  assert.ok(scattered > 0.005 && scattered < 0.03, 'scattered crossover near 1.5%: ' + scattered);
  assert.ok(clustered > 0.05 && clustered < 0.15, 'correlated crossover in the 5-15% band: ' + clustered);
  assert.ok(E.crossoverSelectivity(1e6, { correlation: 1 }) > 0.9);
  assert.equal(E.chooseScan(2e6, 0.03).choice, 'Seq Scan', 'transfer case');
});
test('lesson 3: uniform misses the hot value, MCV and histogram do not', () => {
  const vals = E.skewedValues(10000, 7, 0.6, 100);
  const st = E.buildMCV(vals, 5);
  assert.equal(st.nDistinct, 100);
  assert.equal(E.uniformSelectivity(st.nDistinct), 0.01);
  assert.equal(E.mcvSelectivity(st, 7), 0.6);
  assert.equal(E.actualSelectivity(vals, 7), 0.6);
  assert.ok(Math.abs(E.mcvSelectivity(st, 50) - E.actualSelectivity(vals, 50)) < 0.01, 'non-MCV value shares the rest evenly');
  const h = E.equiDepthHistogram(vals, 10);
  assert.equal(h.bounds.length, 11);
  const lt8 = E.histSelectivityLT(h, 8), truth = vals.filter((v) => v < 8).length / vals.length;
  assert.ok(Math.abs(lt8 - truth) < 0.1, `histogram range estimate ${lt8} near truth ${truth}`);
  assert.equal(E.histSelectivityLT(h, 1), 0); assert.equal(E.histSelectivityLT(h, 1000), 1);
});
test('lesson 4: join cost models and the grace hash spill cliff', () => {
  assert.equal(E.hashJoinCost(5000, 1e6, 16384).passes, 1);
  const spill = E.hashJoinCost(200000, 1e6, 4000);
  assert.equal(spill.spilled, true); assert.ok(spill.passes >= 2);
  assert.ok(spill.cost > E.hashJoinCost(200000, 1e6, 16384).cost * 2, 'one extra pass more than doubles the cost (I/O triples)');
  assert.equal(E.bestJoin(500, 200000, 16384, { innerIndexed: true }).choice, 'Nested Loop');
  assert.equal(E.bestJoin(50000, 200000, 16384, { innerIndexed: true }).choice, 'Hash Join');
  assert.equal(E.sortMergeCost(1e6, 1e6, 16384, { leftSorted: true, rightSorted: true }).sortLeft, 0, 'interesting order makes the sort free');
  assert.ok(E.sortMergeCost(1e6, 1e6, 16384).cost > E.sortMergeCost(1e6, 1e6, 16384, { leftSorted: true, rightSorted: true }).cost);
  assert.equal(E.hashJoinCost(600000, 2e6, 32000).spilled, false, 'transfer: only the build side must fit');
});
test('lesson 5: join order counts', () => {
  assert.equal(E.bushyTreeCount(6), 30240);
  assert.equal(E.bushyTreeCount(4), 120);
  assert.equal(E.leftDeepCount(4), 24);
  assert.equal(E.catalan(3), 5);
  assert.equal(E.leftDeepCount(6), 720);
});
const T = [{ name: 'orders', rows: 1e6 }, { name: 'customers', rows: 2e5 }, { name: 'regions', rows: 50 }];
const P = [{ a: 'orders', b: 'customers', nd: 2e5 }, { a: 'customers', b: 'regions', nd: 50 }];
test('lesson 6: Selinger DP beats the naive written order and tracks interesting orders', () => {
  const dp = E.selinger(T, P);
  const naive = E.naiveLeftToRight([T[0], T[2], T[1]], P);
  assert.ok(dp.best.cost < naive.cost / 10, `DP ${dp.best.cost} vs naive ${naive.cost}`);
  assert.ok(naive.op.includes('cross') || naive.children[0].op.includes('cross'), 'naive order forms a cross product');
  assert.equal(new Set(E.planTables(dp.best)).size, 3);
  const bushy = E.selinger(T, P, { leftDeepOnly: false });
  assert.ok(bushy.considered > dp.considered);
  assert.ok(bushy.best.cost <= dp.best.cost);
  const noIO = E.selinger(T, P, { interestingOrders: false });
  assert.ok(noIO.plans.size < dp.plans.size, 'interesting orders keep extra plans per subset');
  assert.ok(noIO.best.cost >= dp.best.cost);
  const masks = new Set([...dp.plans.values()].map((p) => p.mask));
  assert.equal(masks.size, 6, 'one entry per connected non-empty subset: {orders, regions} share no key and is never costed');
});
test('lesson 7: pushdown, filter ordering and late materialization', () => {
  const a = E.pushdownCost(1e6, 2e5, 0.1, 16384, { pushed: true }), b = E.pushdownCost(1e6, 2e5, 0.1, 16384, { pushed: false });
  assert.equal(a.joinInput, 100000); assert.equal(b.joinInput, 1000000); assert.ok(a.cost < b.cost);
  const order = E.orderFilters([{ name: 'P', cost: 1, sel: 0.5 }, { name: 'Q', cost: 10, sel: 0.01 }]);
  assert.equal(order[0].name, 'P');
  assert.equal(E.filterChainCost(order, 1000).total, 6000);
  assert.equal(E.filterChainCost([order[1], order[0]], 1000).total, 10010);
  assert.ok(E.materializationBytes(1e6, 0.1, 8, 2000, { late: true }) < E.materializationBytes(1e6, 0.1, 8, 2000, { late: false }) / 5);
});
test('lesson 8: stale stats pick an index Nested Loop that runs ~100x slower', () => {
  const s = E.staleStatsScenario();
  assert.ok(s.slowdown >= 50, 'slowdown ' + s.slowdown);
  const joinOf = (p, t) => { for (const c of p.children) { const r = c.children.length ? joinOf(c, t) : null; if (r) return r; } return E.planTables(p).includes(t) ? p : null; };
  assert.equal(joinOf(s.chosen, 'orders').op, 'Nested Loop (index)', 'stale plan probes an index once per order');
  assert.equal(joinOf(s.chosen, 'orders').children[0].table, 'orders', 'with orders as the outer side');
  assert.equal(joinOf(s.truth, 'orders').op, 'Hash Join', 'fresh stats choose a Hash Join for the orders join');
  assert.equal(s.executed.children[0].children[0].est ?? s.executed.children[0].est, 200, 'leaf estimate carried through');
  assert.ok(s.executed.rows >= s.chosen.rows * 100, 'gap propagates upward');
  assert.ok(E.staleStatsScenario({ staleRows: 1e6 }).slowdown < 1.01, 'fresh stats: no slowdown');
});
test('CSP static scan: no inline script, style attributes or on* handlers', () => {
  const html = read('index.html');
  assert.equal((html.match(/<script(?![^>]*\bsrc=)/g) || []).length, 0, 'no inline <script>');
  for (const f of ['index.html', 'course.js', 'lessons.js']) {
    const src = read(f);
    assert.equal((src.match(/\sstyle=/g) || []).length, 0, f + ': no style= attributes');
    assert.equal((src.match(/\son[a-z]+=["']/g) || []).length, 0, f + ': no on*= handlers');
  }
  assert.ok(html.includes("script-src 'self'") && html.includes("style-src 'self'"));
});
test('lesson text: no pitches, code slices short, jargon grounded', () => {
  assert.equal(lessons.length, 8);
  const pitch = /try this course|subscribe|sign up|like and|buy|check out my/i;
  for (const l of lessons) {
    const text = [l.hook, l.flip, l.codeNote, l.predict.reveal, l.transfer.why].join(' ');
    assert.ok(!pitch.test(text), l.id + ': no closing pitch');
    assert.ok(l.code.length <= 6, l.id + ': code slice at most 6 lines');
    for (const c of l.code) assert.ok(c.length <= 44, l.id + ': code line fits a 390px phone: ' + c);
    assert.ok(l.hook.replace(/<[^>]+>/g, '').split(/\s+/).length <= 180, l.id + ': hook under 180 words before the prediction');
    assert.ok(/held-out/i.test(l.transfer.q), l.id + ': transfer check uses a held-out case');
  }
  const first = lessons[0].hook;
  for (const term of ['optimizer', 'cardinality estimate', 'selectivity', 'independence']) assert.ok(new RegExp('<b>' + term).test(first) || new RegExp('<b>' + term).test(lessons[0].predict.reveal), 'lesson 1 grounds ' + term + ' with a definition on first use');
  for (const term of ['Seq Scan', 'B+tree index', 'random read']) assert.ok(lessons[1].hook.includes('<b>' + term), 'lesson 2 defines ' + term);
});

// ---------- wave 5 cold-read regressions ----------
const strip = (s) => String(s || '').replace(/<[^>]+>/g, '');
const L = (i) => lessons[i];

test('cold-read: lesson 1 transfer arithmetic matches estimateRows', () => {
  const est = E.estimateRows(1000000, [{ sel: 0.001 }, { sel: 0.02 }]);
  assert.equal(est, 20);
  const t = L(0).transfer;
  assert.match(t.options[t.answer], /Estimate 20 rows, truth 1,000 rows: 50x too small/);
  assert.match(t.why, /= 20 rows/);
});

test('cold-read: lesson 2 crossover numbers match the engine', () => {
  const c0 = E.crossoverSelectivity(1000000, { correlation: 0 }), c1 = E.crossoverSelectivity(1000000, { correlation: 1 });
  assert.ok(c0 > 0.012 && c0 < 0.018, `scattered crossover ~1.5%, got ${c0}`);
  assert.ok(c1 > 0.9, `sorted crossover above 90%, got ${c1}`);
  assert.match(L(1).labIntro, /about 1\.5% to above 90%/);
  assert.match(L(1).flip, /past 90%/);
  for (const id of ['3*4', 'leaf_pages', 'match', 'pages_of(match)']) assert.ok(strip(L(1).codeNote).includes(id), `codeNote explains ${id}`);
});

test('cold-read: lesson 4 Nested Loop and Hash Join numbers match the engine', () => {
  const nl500 = E.nestedLoopCost(500, 1000000, { innerIndexed: true }), nl50k = E.nestedLoopCost(50000, 1000000, { innerIndexed: true });
  const hj = E.hashJoinCost(50000, 1000000, 16384).cost;
  assert.ok(Math.abs(nl500 - 10000) / 10000 < 0.01, `NL 500 ≈ 10,000, got ${nl500}`);
  assert.ok(Math.abs(nl50k - 1000000) / 1000000 < 0.01, `NL 50k ≈ 1,000,000, got ${nl50k}`);
  assert.ok(Math.abs(hj - 73500) < 100 && nl50k / hj > 10);
  assert.match(L(3).flip, /500 probes × 5 random reads × 4 units = 10,000 units/);
  assert.match(L(3).flip, /250,000 random reads, about 1,000,000 units/);
  assert.match(strip(L(3).codeNote), /work_mem − 1/);
});

test('cold-read: lesson 5 shapes formula is Catalan(n-1) and gives the bushy count', () => {
  const code = L(4).code.join(' ');
  assert.match(code, /fact\(2\*n - 2\) \/\s+\(fact\(n\) \* fact\(n-1\)\)/);
  for (const n of [2, 3, 6, 10]) assert.equal(E.catalan(n - 1) * E.leftDeepCount(n), E.bushyTreeCount(n));
  assert.match(strip(L(4).codeNote), /42 × 720 = 30,240/);
  assert.match(L(4).hook, /⋈ means join/);
  assert.ok(L(4).hook.indexOf('⋈ means join') < L(4).hook.indexOf('(A⋈B)'), '⋈ defined before first use');
});

test('cold-read: lesson 8 reveal prices 200 probes like nestedLoopCost', () => {
  const nl = E.nestedLoopCost(200, 1000000, { innerIndexed: true });
  assert.ok(nl > 3900 && nl < 4100, `≈ 4,000 units, got ${nl}`);
  assert.match(L(7).predict.reveal, /200 × 5 random reads × 4 units = about 4,000 units/);
});

test('cold-read: terms used in labs are defined there; code slices stay at 6 lines or fewer', () => {
  assert.match(strip(L(5).labIntro), /interesting orders \(sort orders/);
  assert.match(strip(L(5).codeNote), /NL is Nested Loop, Merge is Sort-Merge/);
  assert.match(L(5).hook, /one per set and sort order/);
  assert.match(strip(L(6).labIntro), /late materialization \(fetch wide columns/);
  assert.match(L(2).predict.reveal, /Lessons 1 and 2/);
  for (const l of lessons) assert.ok(l.code.length <= 6, `${l.id} has ${l.code.length} code lines`);
});

test('held-out transfer C: Selinger keeps a dearer sorted plan for ORDER BY', () => {
  // {A,B}: P1 hash 100 unsorted, P2 merge 120 sorted. +C: merge 50 if sorted else 90; hash 60 unsorted. Final sort 30.
  const plans = [{ cost: 100, sorted: false }, { cost: 120, sorted: true }];
  const extend = (p) => [{ cost: p.cost + 60, sorted: false }, { cost: p.cost + (p.sorted ? 50 : 90), sorted: true }];
  const finish = (p) => p.cost + (p.sorted ? 0 : 30);
  const perSet = [plans.reduce((a, b) => (a.cost <= b.cost ? a : b))];
  const bestOf = (ps) => Math.min(...ps.flatMap(extend).map(finish));
  assert.equal(bestOf(perSet), 190);
  assert.equal(bestOf(plans), 170);
});

test('held-out transfer D: 9,000-page build side spills at 8,000 pages of work_mem', () => {
  const at8k = E.hashJoinCost(9000 * 20, 50000 * 20, 8000), at9k = E.hashJoinCost(9000 * 20, 50000 * 20, 9000);
  assert.equal(at8k.passes, 2); assert.equal(at8k.spilled, true);
  assert.equal(at9k.passes, 1); assert.equal(at9k.spilled, false);
  const io = (r) => r.cost - (9000 * 20 + 50000 * 20) * E.COST.hashRow;
  assert.equal(Math.round(io(at8k)), 177000); assert.equal(Math.round(io(at9k)), 59000);
});

test('cold-read v2: lesson 1 states the 5-reads-per-probe premise; capstone slowdown is about 100x', () => {
  assert.equal(E.COST.probeReads, 5);
  assert.match(L(0).labIntro, /each probe 5 random page reads/);
  assert.equal(E.hookPlans().randomIOs, 20000 * E.COST.probeReads);
  const s = E.staleStatsScenario().slowdown;
  assert.ok(s > 70 && s < 140, `about 100x, got ${s}`);
});
