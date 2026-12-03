// course.js — renders the lessons and wires up every live control. No inline styles, no inline handlers.
import * as E from './optimizer-engine.js';
import { lessons } from './lessons.js';

const el = (tag, attrs = {}, children = []) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) { if (k === 'html') n.innerHTML = v; else if (k === 'text') n.textContent = v; else n.setAttribute(k, v); }
  for (const c of children) n.append(c);
  return n;
};
const svgNS = 'http://www.w3.org/2000/svg';
const svg = (tag, attrs = {}, text) => { const n = document.createElementNS(svgNS, tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); if (text !== undefined) n.textContent = text; return n; };
const fmt = (n) => Math.round(n).toLocaleString('en-US');
const short = (n) => (n >= 1e6 ? (n / 1e6).toFixed(n % 1e6 ? 1 : 0) + 'M' : n >= 1e3 ? Math.round(n / 1e3) + 'k' : String(Math.round(n)));
const fmtX = (n) => (n >= 10 ? Math.round(n) : n.toFixed(1)) + 'x';

function toggle(label, options, value, onchange) {
  const wrap = el('div', { class: 'toggle', role: 'group', 'aria-label': label });
  const buttons = options.map(([v, text]) => {
    const btn = el('button', { type: 'button', text, 'aria-pressed': String(v === value), 'data-toggle': label });
    btn.addEventListener('click', () => { for (const o of buttons) o.setAttribute('aria-pressed', 'false'); btn.setAttribute('aria-pressed', 'true'); onchange(v); });
    return btn;
  });
  wrap.append(...buttons);
  return el('div', {}, [el('span', { class: 'toggle-label', text: label }), wrap]);
}
function slider(label, min, max, step, value, oninput, show = (v) => fmt(v)) {
  const input = el('input', { type: 'range', min, max, step, value, 'data-slider': label });
  const val = el('b', { text: show(value) });
  input.addEventListener('input', () => { val.textContent = show(+input.value); oninput(+input.value); });
  return el('label', {}, [el('span', {}, [document.createTextNode(label + ': '), val]), input]);
}
const readout = (lines) => { const r = el('div', { class: 'readout', 'aria-live': 'polite' }); for (const [html, cls] of lines) r.append(el('div', { class: cls || '', html })); return r; };

// ---------- plan tree (SVG, 360 wide viewBox so 390 px phones show it whole) ----------
// node: { op, table?, rows (est), actual?, cost, children, bad?, good? }
function drawPlan(pic, root, { onNode, selected } = {}) {
  pic.replaceChildren();
  const W = 360, NH = 44, VG = 24;
  const depth = (n) => 1 + Math.max(0, ...n.children.map(depth));
  const leaves = (n) => (n.children.length ? n.children.reduce((a, c) => a + leaves(c), 0) : 1);
  const H = depth(root) * (NH + VG) + 10;
  pic.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const slot = (W - 8) / leaves(root), NW = Math.min(150, slot - 6);
  let id = 0, next = 4;
  const place = (n, y) => {
    n._y = y; n._id = id++;
    if (!n.children.length) { n._x = next + slot / 2; next += slot; return; }
    n.children.forEach((c) => place(c, y + NH + VG));
    n._x = (n.children[0]._x + n.children[n.children.length - 1]._x) / 2;
  };
  place(root, 6);
  const draw = (n) => {
    for (const c of n.children) { pic.append(svg('line', { x1: n._x, y1: n._y + NH, x2: c._x, y2: c._y })); draw(c); }
    const cls = 'node' + (n.bad ? ' bad' : '') + (n.good ? ' good' : '') + (selected === n._id ? ' sel' : '');
    const label = n.table ? (NW < 120 ? n.table : `${n.op}: ${n.table}`) : n.op;
    const g = svg('g', { class: cls, 'data-node': n._id, role: 'button', tabindex: '0', 'aria-label': `${label}, estimated ${fmt(n.rows)} rows${n.actual != null ? `, actual ${fmt(n.actual)}` : ''}` });
    g.append(svg('rect', { x: n._x - NW / 2, y: n._y, width: NW, height: NH, rx: 4 }));
    g.append(svg('text', { x: n._x, y: n._y + 17, 'text-anchor': 'middle' }, label.length > NW / 6.8 ? label.slice(0, Math.floor(NW / 6.8) - 1) + '…' : label));
    const num = NW < 120 ? short : fmt;
    const rowsTxt = n.actual != null && Math.round(n.actual) !== Math.round(n.rows) ? `est ${num(n.rows)} · act ${num(n.actual)}` : `rows ${num(n.rows)}`;
    g.append(svg('text', { x: n._x, y: n._y + 34, 'text-anchor': 'middle', class: n.actual != null && n.actual / Math.max(1, n.rows) >= 2 ? 'err' : 'small' }, rowsTxt));
    const act = () => onNode && onNode(n);
    g.addEventListener('click', act); g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } });
    pic.append(g);
  };
  draw(root);
}
const inspector = () => el('div', { class: 'inspect', 'aria-live': 'polite', text: 'Tap a node to inspect its estimated and actual rows.' });
const inspectNode = (box, n) => {
  const err = n.actual != null ? E.cardinalityError(n.actual, n.rows) : 1;
  box.innerHTML = `<b>${n.table ? n.op + ' on ' + n.table : n.op}</b> · estimated ${fmt(n.rows)} rows` + (n.actual != null ? ` · actual ${fmt(n.actual)} rows · estimate off by <b>${fmtX(err)}</b>` : '') + ` · cost ${fmt(n.cost)}`;
};
// Convert an engine plan into a drawable tree (optionally carrying actual rows from a replanned twin).
const toTree = (p, actual, parentOp) => ({ op: p.table && parentOp === 'Nested Loop (index)' ? 'Index Scan' : p.op, table: p.table, rows: p.rows, actual: actual ? actual.rows : undefined, cost: actual ? actual.cost : p.cost, children: p.children.map((c, i) => toTree(c, actual ? actual.children[i] : undefined, p.op)) });

// ---------- bar chart helper ----------
function bars(pic, items, { height = 150 } = {}) {
  pic.replaceChildren(); const W = 360; pic.setAttribute('viewBox', `0 0 ${W} ${height}`);
  const max = Math.max(...items.map((i) => i.value), 1); const bw = (W - 20) / items.length;
  items.forEach((it, i) => {
    const h = Math.max(2, ((height - 48) * it.value) / max); const x = 10 + i * bw + 6;
    pic.append(svg('rect', { x, y: height - 30 - h, width: bw - 12, height: h, class: 'bar ' + (it.cls || '') }));
    pic.append(svg('text', { x: x + (bw - 12) / 2, y: height - 34 - h, 'text-anchor': 'middle' }, it.valueText || fmt(it.value)));
    pic.append(svg('text', { x: x + (bw - 12) / 2, y: height - 12, 'text-anchor': 'middle' }, it.label));
  });
  pic.append(svg('line', { x1: 10, y1: height - 30, x2: W - 10, y2: height - 30, class: 'axis' }));
}

// ---------- labs ----------
const labs = {
  hook(box) {
    const s = { mode: 'independent', citySel: 0.02, stateSel: 0.1 };
    const pic = svg('svg', { class: 'plan', role: 'img', 'aria-label': 'Plan tree' }); const info = inspector(); const out = el('div');
    const render = () => {
      const h = E.hookPlans(s);
      const scanNode = { op: h.scan, table: 'orders', rows: h.est, actual: h.actual, cost: h.scan === 'Index Scan' ? E.indexScanCost(1e6, h.est / 1e6) : E.seqScanCost(1e6), children: [], bad: h.error >= 2 };
      const inner = h.join === 'Nested Loop' ? { op: 'Index Scan', table: 'customers', rows: 1, actual: 1, cost: E.COST.probeReads * E.COST.randomPage, children: [] } : { op: 'Seq Scan', table: 'customers', rows: 1e6, actual: 1e6, cost: E.seqScanCost(1e6), children: [] };
      const root = { op: h.join, rows: h.est, actual: h.actual, cost: h.join === 'Nested Loop' ? h.actualCostIfNL : h.actualCostIfHJ, children: [scanNode, inner], bad: h.join === 'Nested Loop' && h.error >= 2, good: h.join === 'Hash Join' };
      drawPlan(pic, root, { onNode: (n) => inspectNode(info, n) });
      out.replaceChildren(readout([
        [`Estimate <b class="big">${fmt(h.est)}</b> rows · truth <b class="big">${fmt(h.actual)}</b> rows · off by <b>${fmtX(h.error)}</b>`, h.error >= 2 ? 'bad' : 'good'],
        [`Plan: <b>${h.scan}</b> on orders, then <b>${h.join}</b> with customers. Planned cost ${fmt(h.estCost)}.`],
        [`Real cost of that plan on ${fmt(h.actual)} rows: <b>${fmt(h.join === 'Nested Loop' ? h.actualCostIfNL : h.actualCostIfHJ)}</b>` + (h.join === 'Nested Loop' ? ` (${fmt(h.randomIOs)} random page reads). A Hash Join would cost ${fmt(h.actualCostIfHJ)}.` : '.'), h.join === 'Nested Loop' ? 'bad' : 'good'],
      ]));
    };
    box.append(pic, info, el('div', { class: 'controls' }, [
      toggle('Statistics', [['independent', 'Independence'], ['correlated', 'Correlated stats (MCV / dependency)']], s.mode, (v) => { s.mode = v; render(); }),
      slider('city = Austin selectivity', 0.005, 0.1, 0.005, s.citySel, (v) => { s.citySel = v; if (s.stateSel < v) s.stateSel = v; render(); }, (v) => (v * 100).toFixed(1) + '%'),
    ]), out);
    render();
  },
  crossover(box) {
    const s = { rows: 1e6, sel: 0.05, corr: 0 };
    const pic = svg('svg', { class: 'chart', role: 'img', 'aria-label': 'Cost versus selectivity' }); const out = el('div');
    const render = () => {
      pic.replaceChildren(); const W = 360, H = 190, L = 44, B = 30; pic.setAttribute('viewBox', `0 0 ${W} ${H}`);
      const maxSel = 0.2; const seq = E.seqScanCost(s.rows); const maxC = Math.max(seq * 2, E.indexScanCost(s.rows, maxSel, { correlation: s.corr }));
      const X = (sel) => L + ((W - L - 10) * sel) / maxSel, Y = (c) => H - B - ((H - B - 10) * Math.min(c, maxC)) / maxC;
      let d = ''; for (let i = 0; i <= 60; i++) { const sel = (maxSel * i) / 60; d += (i ? 'L' : 'M') + X(sel).toFixed(1) + ' ' + Y(E.indexScanCost(s.rows, sel, { correlation: s.corr })).toFixed(1) + ' '; }
      pic.append(svg('line', { x1: L, y1: Y(seq), x2: W - 10, y2: Y(seq), class: 'chart-line seq' }), svg('path', { d, class: 'chart-line idx' }));
      pic.append(svg('line', { x1: L, y1: H - B, x2: W - 10, y2: H - B, class: 'axis' }), svg('line', { x1: L, y1: 10, x2: L, y2: H - B, class: 'axis' }));
      pic.append(svg('text', { x: W - 12, y: Y(seq) - 4, 'text-anchor': 'end' }, 'Seq Scan'), svg('text', { x: L + 4, y: 20 }, 'Index Scan'));
      [0, 0.05, 0.1, 0.15, 0.2].forEach((t) => pic.append(svg('text', { x: X(t), y: H - 12, 'text-anchor': 'middle' }, (t * 100) + '%')));
      pic.append(svg('text', { x: 4, y: 16 }, 'cost'));
      const cur = E.chooseScan(s.rows, s.sel, { correlation: s.corr });
      pic.append(svg('circle', { cx: X(s.sel), cy: Y(cur.idx), r: 5, class: 'chart-dot' }));
      const cross = E.crossoverSelectivity(s.rows, { correlation: s.corr });
      out.replaceChildren(readout([
        [`At ${(s.sel * 100).toFixed(1)}%: Seq Scan ${fmt(cur.seq)} · Index Scan ${fmt(cur.idx)} · pick <b class="big">${cur.choice}</b>`, cur.choice === 'Seq Scan' ? 'good' : ''],
        [`Crossover at <b>${(cross * 100).toFixed(2)}%</b> selectivity for correlation ${s.corr.toFixed(2)}.`],
      ]));
    };
    box.append(pic, el('div', { class: 'controls' }, [
      slider('Selectivity', 0.001, 0.2, 0.001, s.sel, (v) => { s.sel = v; render(); }, (v) => (v * 100).toFixed(1) + '%'),
      slider('Correlation (index order vs disk order)', 0, 1, 0.05, s.corr, (v) => { s.corr = v; render(); }, (v) => v.toFixed(2)),
      slider('Rows', 100000, 5000000, 100000, s.rows, (v) => { s.rows = v; render(); }),
    ]), out);
    render();
  },
  histogram(box) {
    const s = { hot: 0.6, value: 7 };
    const pic = svg('svg', { class: 'hist', role: 'img', 'aria-label': 'Value distribution and histogram buckets' }); const out = el('div');
    const render = () => {
      const vals = E.skewedValues(10000, 7, s.hot, 100); const st = E.buildMCV(vals, 5); const hist = E.equiDepthHistogram(vals, 10);
      const uni = E.uniformSelectivity(st.nDistinct), mcv = E.mcvSelectivity(st, s.value), act = E.actualSelectivity(vals, s.value);
      pic.replaceChildren(); const W = 360, H = 170; pic.setAttribute('viewBox', `0 0 ${W} ${H}`);
      const counts = new Map(); for (const v of vals) counts.set(v, (counts.get(v) || 0) + 1);
      const maxC = Math.max(...counts.values()); const bw = (W - 20) / 100;
      for (let v = 1; v <= 100; v++) { const c = counts.get(v) || 0; const h = ((H - 50) * c) / maxC; pic.append(svg('rect', { x: 10 + (v - 1) * bw, y: H - 40 - h, width: Math.max(1, bw - 0.5), height: h, class: 'bar' + (v === s.value ? ' bad' : '') })); }
      hist.bounds.forEach((b) => pic.append(svg('line', { x1: 10 + (b - 1) * bw, y1: H - 40, x2: 10 + (b - 1) * bw, y2: H - 30, class: 'mark' })));
      pic.append(svg('text', { x: 10, y: H - 10 }, 'city 1'), svg('text', { x: W - 10, y: H - 10, 'text-anchor': 'end' }, 'city 100'), svg('text', { x: W / 2, y: H - 10, 'text-anchor': 'middle' }, 'red ticks: 10 equi-depth bucket bounds'));
      const row = (name, sel) => `<tr><td>${name}</td><td>${(sel * 100).toFixed(2)}%</td><td>${fmt(sel * 10000)}</td><td class="${Math.abs(sel - act) / act > 0.5 ? 'bad' : ''}">${fmtX(Math.max(sel, act) / Math.max(1e-9, Math.min(sel, act)))}</td></tr>`;
      out.innerHTML = `<table class="stats"><thead><tr><th>Estimate for city = ${s.value}</th><th>selectivity</th><th>rows</th><th>error</th></tr></thead><tbody>${row('Uniform (1 / n_distinct)', uni)}${row('MCV list (top 5)', mcv)}${row('Truth', act)}</tbody></table>` +
        `<p class="note">Histogram: rows with city &lt; 8 estimated at ${(E.histSelectivityLT(hist, 8) * 100).toFixed(1)}%, truth ${(vals.filter((v) => v < 8).length / 100).toFixed(1)}%.</p>`;
    };
    box.append(pic, el('div', { class: 'controls' }, [
      slider('Hot share of city 7', 0, 0.9, 0.05, s.hot, (v) => { s.hot = v; render(); }, (v) => (v * 100).toFixed(0) + '%'),
      slider('Filter value (city =)', 1, 100, 1, s.value, (v) => { s.value = v; render(); }),
    ]), out);
    render();
  },
  joins(box) {
    const s = { outer: 50000, inner: 200000, mem: 16384, idx: true };
    const pic = svg('svg', { class: 'bars', role: 'img', 'aria-label': 'Join algorithm costs' }); const out = el('div');
    const render = () => {
      const nl = E.nestedLoopCost(s.outer, s.inner, { innerIndexed: s.idx }); const hj = E.hashJoinCost(Math.min(s.outer, s.inner), Math.max(s.outer, s.inner), s.mem); const sm = E.sortMergeCost(s.outer, s.inner, s.mem);
      const min = Math.min(nl, hj.cost, sm.cost);
      bars(pic, [{ label: 'Nested Loop', value: nl, cls: nl === min ? 'good' : '' }, { label: 'Hash Join', value: hj.cost, cls: hj.cost === min ? 'good' : hj.spilled ? 'bad' : '' }, { label: 'Sort-Merge', value: sm.cost, cls: sm.cost === min ? 'good' : '' }]);
      out.replaceChildren(readout([
        [`Cheapest: <b class="big">${nl === min ? 'Nested Loop' : hj.cost === min ? 'Hash Join' : 'Sort-Merge'}</b>`, 'good'],
        [`Build side ${fmt(E.pagesOf(Math.min(s.outer, s.inner)))} pages vs work_mem ${fmt(s.mem)} pages: ${hj.spilled ? `<b>spills</b>, ${hj.passes} passes` : 'fits, 1 pass'}.`, hj.spilled ? 'bad' : ''],
      ]));
    };
    box.append(pic, el('div', { class: 'controls' }, [
      slider('Outer rows', 100, 1000000, 100, s.outer, (v) => { s.outer = v; render(); }),
      slider('Inner rows', 1000, 2000000, 1000, s.inner, (v) => { s.inner = v; render(); }),
      slider('work_mem (pages)', 500, 32000, 500, s.mem, (v) => { s.mem = v; render(); }),
      toggle('Index on inner join key', [[true, 'Yes'], [false, 'No']], s.idx, (v) => { s.idx = v; render(); }),
    ]), out);
    render();
  },
  explosion(box) {
    const s = { n: 6 }; const pic = svg('svg', { class: 'bars', role: 'img', 'aria-label': 'Join order counts' }); const out = el('div');
    const render = () => {
      const b = E.bushyTreeCount(s.n), l = E.leftDeepCount(s.n), c = E.catalan(s.n - 1);
      bars(pic, [{ label: 'bushy', value: Math.log10(b) + 1, valueText: fmt(b), cls: 'bad' }, { label: 'left-deep', value: Math.log10(l) + 1, valueText: fmt(l) }, { label: 'shapes', value: Math.log10(c) + 1, valueText: fmt(c), cls: 'muted' }]);
      out.replaceChildren(readout([[`${s.n} tables: <b>${fmt(b)}</b> bushy trees, <b>${fmt(l)}</b> left-deep, ${fmt(c)} bracket shapes (bar heights are log scale).`]]));
    };
    box.append(pic, el('div', { class: 'controls' }, [slider('Tables (n)', 2, 12, 1, s.n, (v) => { s.n = v; render(); })]), out);
    render();
  },
  selinger(box) {
    const tables = [{ name: 'orders', rows: 1e6 }, { name: 'customers', rows: 2e5 }, { name: 'regions', rows: 50 }];
    const preds = [{ a: 'orders', b: 'customers', nd: 2e5 }, { a: 'customers', b: 'regions', nd: 50 }];
    const s = { leftDeep: true, io: true };
    const pic = svg('svg', { class: 'plan', role: 'img', 'aria-label': 'Best plan tree' }); const info = inspector(); const out = el('div');
    const render = () => {
      const r = E.selinger(tables, preds, { leftDeepOnly: s.leftDeep, interestingOrders: s.io }); const naive = E.naiveLeftToRight([tables[0], tables[2], tables[1]], preds);
      drawPlan(pic, toTree(r.best), { onNode: (n) => inspectNode(info, n) });
      const rows = [...r.plans.values()].sort((a, b) => a.mask - b.mask || a.cost - b.cost).map((p) => `<tr><td>{${E.planTables(p).join(', ')}}${p.order ? ' sorted on ' + p.order : ''}</td><td>${p.op}</td><td>${fmt(p.rows)}</td><td>${fmt(p.cost)}</td></tr>`).join('');
      out.innerHTML = `<div class="readout"><div class="good">DP optimum: <b class="big">${fmt(r.best.cost)}</b> · order ${E.planTables(r.best).join(' ⋈ ')} · ${r.considered} candidates costed</div><div class="bad">Naive written order (orders, regions, customers): <b>${fmt(naive.cost)}</b> · ${fmtX(naive.cost / r.best.cost)} dearer</div></div>` +
        `<table class="stats"><thead><tr><th>Subset</th><th>top op</th><th>rows</th><th>cost</th></tr></thead><tbody>${rows}</tbody></table>`;
    };
    box.append(pic, info, el('div', { class: 'controls' }, [
      toggle('Left-deep only', [[true, 'On'], [false, 'Off (bushy too)']], s.leftDeep, (v) => { s.leftDeep = v; render(); }),
      toggle('Interesting orders', [[true, 'On'], [false, 'Off']], s.io, (v) => { s.io = v; render(); }),
      (() => { const b = el('button', { type: 'button', text: 'Run enumeration again', class: 'run', 'data-action': 'run' }); b.addEventListener('click', render); return el('div', { class: 'stepper' }, [b]); })(),
    ]), out);
    render();
  },
  pushdown(box) {
    const s = { sel: 0.1, pushed: true, late: true, mem: 16384 };
    const pic = svg('svg', { class: 'bars', role: 'img', 'aria-label': 'Pushdown cost' }); const out = el('div');
    const filters = [{ name: 'state = TX', cost: 1, sel: 0.1 }, { name: 'regex on notes', cost: 50, sel: 0.5 }, { name: 'amount > 100', cost: 1, sel: 0.6 }];
    const render = () => {
      const a = E.pushdownCost(1e6, 2e5, s.sel, s.mem, { pushed: true }), b = E.pushdownCost(1e6, 2e5, s.sel, s.mem, { pushed: false }); const cur = s.pushed ? a : b;
      bars(pic, [{ label: 'pushed down', value: a.cost, cls: s.pushed ? 'good' : 'muted' }, { label: 'after join', value: b.cost, cls: s.pushed ? 'muted' : 'bad' }]);
      const best = E.orderFilters(filters); const written = E.filterChainCost(filters, 1e6), ordered = E.filterChainCost(best, 1e6);
      const bytesEarly = E.materializationBytes(1e6, s.sel, 8, 2000, { late: false }), bytesLate = E.materializationBytes(1e6, s.sel, 8, 2000, { late: true });
      out.replaceChildren(readout([
        [`Current: filter ${s.pushed ? 'pushed below' : 'applied after'} the join · join input ${fmt(cur.joinInput)} rows · cost <b class="big">${fmt(cur.cost)}</b> · pushdown gain ${fmtX(b.cost / a.cost)}`, s.pushed ? 'good' : 'bad'],
        [`Filter order as written: ${fmt(written.total)} · best order (${best.map((f) => f.name).join(' → ')}): <b>${fmt(ordered.total)}</b>`],
        [`Bytes fetched ${s.late ? 'late' : 'early'}: <b>${fmt((s.late ? bytesLate : bytesEarly) / 1e6)} MB</b> (early ${fmt(bytesEarly / 1e6)} MB, late ${fmt(bytesLate / 1e6)} MB).`, s.late ? 'good' : 'warn'],
      ]));
    };
    box.append(pic, el('div', { class: 'controls' }, [
      toggle('Predicate pushdown', [[true, 'Pushed down'], [false, 'After the join']], s.pushed, (v) => { s.pushed = v; render(); }),
      slider('Filter selectivity', 0.001, 0.5, 0.001, s.sel, (v) => { s.sel = v; render(); }, (v) => (v * 100).toFixed(1) + '%'),
      toggle('Late materialization', [[true, 'Late'], [false, 'Early']], s.late, (v) => { s.late = v; render(); }),
    ]), out);
    render();
  },
  capstone(box) {
    const s = { stale: 200, mem: 16384, analyzed: false, sel: null };
    const pic = svg('svg', { class: 'plan', role: 'img', 'aria-label': 'Executed plan tree with estimated and actual rows' }); const info = inspector(); const out = el('div');
    const render = () => {
      const sc = E.staleStatsScenario({ staleRows: s.stale, workMemPages: s.mem });
      const tree = s.analyzed ? toTree(sc.truth, E.replan(sc.truth, { orders: 1e6 }, s.mem)) : toTree(sc.chosen, sc.executed);
      const mark = (n) => { if (n.actual != null && n.actual / Math.max(1, n.rows) >= 2) n.bad = true; else if (s.analyzed) n.good = true; n.children.forEach(mark); }; mark(tree);
      drawPlan(pic, tree, { onNode: (n) => inspectNode(info, n) });
      out.replaceChildren(readout([
        s.analyzed ? [`After ANALYZE: estimate ${fmt(1e6)} = actual. Plan cost <b class="big">${fmt(sc.truth.cost)}</b>. Order ${E.planTables(sc.truth).join(' ⋈ ')}.`, 'good']
          : [`Stale stats say orders has ${fmt(s.stale)} rows. Planned cost ${fmt(sc.chosen.cost)}, executed cost <b class="big">${fmt(sc.executed.cost)}</b>: <b>${fmtX(sc.slowdown)}</b> slower than the plan a fresh ANALYZE finds (${fmt(sc.truth.cost)}).`, 'bad'],
      ]));
    };
    const run = el('button', { type: 'button', text: 'Run ANALYZE', 'data-action': 'analyze' }); run.addEventListener('click', () => { s.analyzed = true; render(); });
    const undo = el('button', { type: 'button', text: 'Back to stale stats', 'data-action': 'stale' }); undo.addEventListener('click', () => { s.analyzed = false; render(); });
    box.append(pic, info, el('div', { class: 'controls' }, [
      el('div', { class: 'stepper' }, [run, undo]),
      slider('Stale row count for orders', 100, 100000, 100, s.stale, (v) => { s.stale = v; render(); }),
      slider('work_mem (pages)', 1000, 32000, 500, s.mem, (v) => { s.mem = v; render(); }),
    ]), out);
    render();
  },
};

// ---------- lesson rendering ----------
function predictBlock(p, label) {
  const box = el('div', { class: 'predict' }, [el('div', { class: 'q', text: p.q })]);
  const opts = el('div', { class: 'options', role: 'group', 'aria-label': label }); const reveal = el('div', { class: 'reveal', hidden: '' });
  p.options.forEach((o, i) => {
    const b = el('button', { type: 'button', text: o, 'data-predict': String(i) });
    b.addEventListener('click', () => { for (const x of opts.children) x.removeAttribute('data-state'); b.setAttribute('data-state', i === p.answer ? 'right' : 'wrong'); reveal.innerHTML = (i === p.answer ? '<b>Right.</b> ' : '<b>Not quite.</b> ') + (p.reveal || p.why); reveal.removeAttribute('hidden'); });
    opts.append(b);
  });
  box.append(opts, reveal); return box;
}
const step = (label, children) => el('section', { class: 'step' }, [el('span', { class: 'label', text: label }), ...children]);
function renderLesson(l) {
  const main = document.getElementById('main'); main.replaceChildren();
  const labBox = el('div', { class: 'lab' }, [el('p', { class: 'note', html: l.labIntro })]);
  const art = el('article', { 'aria-labelledby': 'h-' + l.id }, [
    el('h2', { id: 'h-' + l.id, text: l.title }),
    step('Hook', [el('div', { html: l.hook })]),
    step('Predict', [predictBlock(l.predict, 'Prediction')]),
    step('Lab', [labBox]),
    step('The code that decides', [el('pre', { class: 'slice', text: l.code.join('\n') }), el('p', { class: 'note', html: l.codeNote })]),
    step('Flip', [el('p', { html: l.flip })]),
    step('Transfer check', [predictBlock(l.transfer, 'Transfer check')]),
  ]);
  main.append(art); labs[l.lab](labBox);
  for (const b of document.querySelectorAll('#nav button')) b.setAttribute('aria-current', String(b.dataset.lesson === l.id));
  if (location.hash !== '#' + l.id) history.replaceState(null, '', '#' + l.id);
}
const nav = document.getElementById('nav');
lessons.forEach((l, i) => { const b = el('button', { type: 'button', text: String(i + 1), 'aria-label': l.title, 'data-lesson': l.id }); b.addEventListener('click', () => { renderLesson(l); window.scrollTo(0, 0); }); nav.append(b); });
const fromHash = () => renderLesson(lessons.find((l) => '#' + l.id === location.hash) || lessons[0]);
window.addEventListener('hashchange', fromHash);
fromHash();
