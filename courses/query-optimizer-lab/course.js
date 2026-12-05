// course.js — renders Start Here primer + 8 teaching-first lessons and wires up every live control.
// Strict CSP safe: zero inline styles, zero inline handlers, zero fetch/eval.
import * as E from './optimizer-engine.js';
import { startHere, lessons } from './lessons.js';
import { mountQueryOptimizer3dStage } from './3d-stage.js';

let activeStage;

const el = (tag, attrs = {}, children = []) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'html') n.innerHTML = v;
    else if (k === 'text') n.textContent = v;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v);
  }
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
    const render = (settings) => {
      Object.assign(s, settings);
      const h = E.hookPlans(s);
      const scanNode = { op: h.scan, table: 'orders', rows: h.est, actual: h.actual, cost: h.scan === 'Index Scan' ? E.indexScanCost(1e6, h.est / 1e6) : E.seqScanCost(1e6), children: [], bad: h.error >= 2 };
      const inner = h.join === 'Nested Loop' ? { op: 'Index Scan', table: 'customers', rows: 1, actual: 1, cost: E.COST.probeReads * E.COST.randomPage, children: [] } : { op: 'Seq Scan', table: 'customers', rows: 1e6, actual: 1e6, cost: E.seqScanCost(1e6), children: [] };
      const root = { op: h.join, rows: h.est, actual: h.actual, cost: h.actualJoinCost, children: [scanNode, inner], bad: h.join === 'Nested Loop' && h.error >= 2, good: h.join === 'Hash Join' };
      drawPlan(pic, root, { onNode: (n) => inspectNode(info, n) });
      out.replaceChildren(readout([
        [`Estimate <b class="big">${fmt(h.est)}</b> rows · truth <b class="big">${fmt(h.actual)}</b> rows · off by <b>${fmtX(h.error)}</b>`, h.error >= 2 ? 'bad' : 'good'],
        [`Plan: <b>${h.scan}</b> on orders, then <b>${h.join}</b> with customers. Planned cost ${fmt(h.estCost)}.`],
        [`Real cost of that plan on ${fmt(h.actual)} rows: <b>${fmt(h.actualCost)}</b>` + (h.join === 'Nested Loop' ? ` (${fmt(h.randomIOs)} random page reads). The join alone costs ${fmt(h.actualCostIfNL)}.` : '.'), h.join === 'Nested Loop' ? 'bad' : 'good'],
      ]));
    };
    const stageHost = el('div');
    box.append(stageHost, pic, info, out);
    activeStage = mountQueryOptimizer3dStage(stageHost, { ...s, onChange: render });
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

// ---------- worked example SVG diagrams ----------
function workedDiagram(id) {
  const pic = svg('svg', { viewBox: '0 0 640 155', role: 'img', 'aria-label': `Worked example diagram for ${id}` });
  if (id === 'correlation') {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, 'state = TX (10%) AND city = Austin (2%) on 1,000,000 Rows'),
      svg('rect', { x: 18, y: 42, width: 290, height: 86, rx: 6, fill: '#fdf2f2', stroke: '#8a1c1c' }),
      svg('text', { x: 32, y: 66, class: 'lbl bad' }, 'Independent Guess: 2,000 rows'),
      svg('text', { x: 32, y: 90, class: 'lbl mono' }, '0.10 × 0.02 = 0.002 -> Nested Loop'),
      svg('text', { x: 32, y: 114, class: 'lbl bad' }, 'Actual: 100,000 random reads!'),
      svg('rect', { x: 332, y: 42, width: 290, height: 86, rx: 6, fill: '#eef6ef', stroke: '#1a6b2f' }),
      svg('text', { x: 346, y: 66, class: 'lbl ok' }, 'Correlated Stats: 20,000 rows'),
      svg('text', { x: 346, y: 90, class: 'lbl mono' }, 'Austin implies TX -> exact 2%'),
      svg('text', { x: 346, y: 114, class: 'lbl ok' }, 'Picks Seq Scan + Hash Join (fast)'),
    );
  } else if (id === 'scan-crossover') {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, '5% Scattered Matches (50,000 Rows) on 50,000 Pages'),
      svg('text', { x: 18, y: 60, class: 'lbl ok' }, 'Seq Scan:'),
      svg('rect', { x: 150, y: 44, width: 115, height: 26, fill: '#1a6b2f' }),
      svg('text', { x: 278, y: 62, class: 'lbl mono' }, '50,000 pages × 1 = 50,000 units'),
      svg('text', { x: 18, y: 104, class: 'lbl bad' }, 'Index Scan:'),
      svg('rect', { x: 150, y: 88, width: 460, height: 26, fill: '#8a1c1c' }),
      svg('text', { x: 150, y: 136, class: 'lbl bad' }, '50,000 random reads × 4 = 200,000 units (4x slower!)'),
    );
  } else if (id === 'histograms') {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, '10,000 Rows, 100 Cities: City 7 Holds 60%'),
      svg('rect', { x: 18, y: 42, width: 288, height: 84, rx: 6, fill: '#fdf2f2', stroke: '#8a1c1c' }),
      svg('text', { x: 32, y: 66, class: 'lbl bad' }, 'Uniform (1 / n_distinct)'),
      svg('text', { x: 32, y: 90, class: 'lbl mono' }, '1 / 100 = 1% -> 100 rows'),
      svg('text', { x: 32, y: 112, class: 'lbl bad' }, '60x TOO SMALL'),
      svg('rect', { x: 332, y: 42, width: 290, height: 84, rx: 6, fill: '#eef6ef', stroke: '#1a6b2f' }),
      svg('text', { x: 346, y: 66, class: 'lbl ok' }, 'MCV List + Histogram'),
      svg('text', { x: 346, y: 90, class: 'lbl mono' }, 'MCV[7] = 0.60 -> 6,000 rows'),
      svg('text', { x: 346, y: 112, class: 'lbl ok' }, 'Exact match (1.0x error)'),
    );
  } else if (id === 'join-algorithms') {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, 'Grace Hash Spill Cliff: 10,000-Page Build Side vs. work_mem'),
      svg('rect', { x: 18, y: 42, width: 288, height: 84, rx: 6, fill: '#eef6ef', stroke: '#1a6b2f' }),
      svg('text', { x: 32, y: 66, class: 'lbl ok' }, 'work_mem = 16,384 (FITS)'),
      svg('text', { x: 32, y: 90, class: 'lbl mono' }, '10,000 < 16,384 -> 1 pass'),
      svg('text', { x: 32, y: 112, class: 'lbl ok' }, '60,000 total pages read'),
      svg('rect', { x: 332, y: 42, width: 290, height: 84, rx: 6, fill: '#fdf2f2', stroke: '#8a1c1c' }),
      svg('text', { x: 346, y: 66, class: 'lbl bad' }, 'work_mem = 4,000 (SPILLS)'),
      svg('text', { x: 346, y: 90, class: 'lbl mono' }, '10,000 > 4,000 -> 2 passes'),
      svg('text', { x: 346, y: 112, class: 'lbl bad' }, 'Write + re-read both -> ~3x I/O!'),
    );
  } else if (id === 'join-order') {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, '6 Tables = 42 Shapes × 720 Orders = 30,240 Join Trees'),
      svg('rect', { x: 18, y: 44, width: 170, height: 64, rx: 6, fill: '#eef4ff', stroke: '#1d4ed8' }),
      svg('text', { x: 103, y: 68, 'text-anchor': 'middle', class: 'lbl cobalt' }, '42 Shapes'),
      svg('text', { x: 103, y: 90, 'text-anchor': 'middle', class: 'lbl mono' }, 'Catalan(5)'),
      svg('text', { x: 205, y: 82, 'text-anchor': 'middle', class: 'lbl' }, '×'),
      svg('rect', { x: 224, y: 44, width: 170, height: 64, rx: 6, fill: '#eef4ff', stroke: '#1d4ed8' }),
      svg('text', { x: 309, y: 68, 'text-anchor': 'middle', class: 'lbl cobalt' }, '720 Orders'),
      svg('text', { x: 309, y: 90, 'text-anchor': 'middle', class: 'lbl mono' }, '6! leaves'),
      svg('text', { x: 411, y: 82, 'text-anchor': 'middle', class: 'lbl' }, '='),
      svg('rect', { x: 430, y: 44, width: 192, height: 64, rx: 6, fill: '#fdf2f2', stroke: '#8a1c1c' }),
      svg('text', { x: 526, y: 68, 'text-anchor': 'middle', class: 'lbl bad' }, '30,240 Trees'),
      svg('text', { x: 526, y: 90, 'text-anchor': 'middle', class: 'lbl bad' }, '(28T at 12 tables!)'),
      svg('text', { x: 18, y: 138, class: 'lbl muted' }, 'Left-deep cuts 6 tables to 720, yet still explodes at 12 tables (479M).'),
    );
  } else if (id === 'selinger') {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, 'FROM orders, regions, customers: Written Order vs. Selinger DP'),
      svg('rect', { x: 18, y: 42, width: 288, height: 84, rx: 6, fill: '#fdf2f2', stroke: '#8a1c1c' }),
      svg('text', { x: 32, y: 66, class: 'lbl bad' }, 'Naive: orders × regions first'),
      svg('text', { x: 32, y: 90, class: 'lbl mono' }, 'No shared key -> cross product'),
      svg('text', { x: 32, y: 112, class: 'lbl bad' }, '1M × 50 = 50,000,000 rows!'),
      svg('rect', { x: 332, y: 42, width: 290, height: 84, rx: 6, fill: '#eef6ef', stroke: '#1a6b2f' }),
      svg('text', { x: 346, y: 66, class: 'lbl ok' }, 'Selinger DP: skip disconnected'),
      svg('text', { x: 346, y: 90, class: 'lbl mono' }, 'Joins customers ⋈ regions first'),
      svg('text', { x: 346, y: 112, class: 'lbl ok' }, 'Only 2^n subsets + sort orders'),
    );
  } else if (id === 'pushdown') {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, 'Rank Filters by cost / (1 - sel): P Runs Before Expensive Q'),
      svg('rect', { x: 18, y: 42, width: 288, height: 84, rx: 6, fill: '#eef6ef', stroke: '#1a6b2f' }),
      svg('text', { x: 32, y: 66, class: 'lbl ok' }, 'P first (rank 2.0 < 10.1)'),
      svg('text', { x: 32, y: 90, class: 'lbl mono' }, '1,000×1 + 500×10 = 6,000'),
      svg('text', { x: 32, y: 112, class: 'lbl ok' }, 'Q only inspects 500 rows'),
      svg('rect', { x: 332, y: 42, width: 290, height: 84, rx: 6, fill: '#fdf2f2', stroke: '#8a1c1c' }),
      svg('text', { x: 346, y: 66, class: 'lbl bad' }, 'Q first (wrong order)'),
      svg('text', { x: 346, y: 90, class: 'lbl mono' }, '1,000×10 + 10×1 = 10,010'),
      svg('text', { x: 346, y: 112, class: 'lbl bad' }, '67% extra CPU wasted'),
    );
  } else {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, 'Stale Stats (200 Est vs. 1M Actual) -> ~100x Slowdown Fixed by ANALYZE'),
      svg('rect', { x: 18, y: 42, width: 288, height: 84, rx: 6, fill: '#fdf2f2', stroke: '#8a1c1c' }),
      svg('text', { x: 32, y: 66, class: 'lbl bad' }, 'Before ANALYZE (orders=200)'),
      svg('text', { x: 32, y: 90, class: 'lbl mono' }, 'Nested Loop -> 5M random reads'),
      svg('text', { x: 32, y: 112, class: 'lbl bad' }, '~100x slower than optimal'),
      svg('rect', { x: 332, y: 42, width: 290, height: 84, rx: 6, fill: '#eef6ef', stroke: '#1a6b2f' }),
      svg('text', { x: 346, y: 66, class: 'lbl ok' }, 'After ANALYZE (orders=1M)'),
      svg('text', { x: 346, y: 90, class: 'lbl mono' }, 'Flips to Hash Join (orders probe)'),
      svg('text', { x: 346, y: 112, class: 'lbl ok' }, 'Cost drops ~100x instantly'),
    );
  }
  return pic;
}

// ---------- lesson & start-here rendering ----------
const main = document.getElementById('main');
const nav = document.getElementById('nav');
let current = (() => {
  if (location.hash === '' || location.hash === '#start-here') return -1;
  const i = lessons.findIndex((l) => '#' + l.id === location.hash);
  return i >= 0 ? i : -1;
})();

function predictBlock(p, label) {
  const box = el('div', { class: 'predict' }, [el('div', { class: 'q', text: p.q })]);
  const opts = el('div', { class: 'options', role: 'group', 'aria-label': label });
  const reveal = el('div', { class: 'reveal', hidden: '' });
  p.options.forEach((o, i) => {
    const b = el('button', { type: 'button', text: o, 'data-predict': String(i) });
    b.addEventListener('click', () => {
      for (const x of opts.children) x.removeAttribute('data-state');
      b.setAttribute('data-state', i === p.answer ? 'right' : 'wrong');
      reveal.innerHTML = (i === p.answer ? '<b>Right.</b> ' : '<b>Not quite.</b> ') + (p.reveal || p.why);
      reveal.removeAttribute('hidden');
    });
    opts.append(b);
  });
  box.append(opts, reveal);
  return box;
}
const step = (label, children) => el('section', { class: 'step' }, [el('span', { class: 'label', text: label }), ...children]);

function renderNav() {
  const startBtn = el('button', { type: 'button', text: startHere.navLabel, 'aria-current': String(current === -1), 'data-lesson': 'start-here' });
  startBtn.addEventListener('click', () => { current = -1; render(); window.scrollTo(0, 0); });
  const lessonBtns = lessons.map((l, i) => {
    const b = el('button', { type: 'button', text: l.navLabel, 'aria-label': l.title, 'aria-current': String(i === current), 'data-lesson': l.id });
    b.addEventListener('click', () => { current = i; render(); window.scrollTo(0, 0); });
    return b;
  });
  nav.replaceChildren(startBtn, ...lessonBtns);
}

function renderStartHere() {
  history.replaceState(null, '', '#start-here');

  // Part 1: What Is a SQL Query Optimizer & Where Does It Run Today?
  const archSvg = svg('svg', { viewBox: '0 0 640 150', role: 'img', 'aria-label': 'How a SQL query optimizer uses table statistics to choose an execution plan' });
  archSvg.append(
    svg('rect', { x: 16, y: 24, width: 170, height: 80, rx: 6, fill: '#fff', stroke: '#1d1b16', 'stroke-width': 2 }),
    svg('text', { x: 101, y: 56, 'text-anchor': 'middle', class: 'lbl' }, 'SQL Query (WHAT)'),
    svg('text', { x: 101, y: 80, 'text-anchor': 'middle', class: 'lbl muted' }, 'WHERE state=TX...'),
    svg('line', { x1: 186, y1: 64, x2: 222, y2: 64, stroke: '#1d1b16', 'stroke-width': 2 }),
    svg('rect', { x: 224, y: 24, width: 182, height: 80, rx: 6, fill: '#eef4ff', stroke: '#1d4ed8', 'stroke-width': 2 }),
    svg('text', { x: 315, y: 56, 'text-anchor': 'middle', class: 'lbl cobalt' }, 'Cost Optimizer'),
    svg('text', { x: 315, y: 80, 'text-anchor': 'middle', class: 'lbl muted' }, 'reads table stats'),
    svg('line', { x1: 406, y1: 64, x2: 442, y2: 64, stroke: '#1a6b2f', 'stroke-width': 2 }),
    svg('rect', { x: 444, y: 24, width: 180, height: 80, rx: 6, fill: '#eef6ef', stroke: '#1a6b2f', 'stroke-width': 2 }),
    svg('text', { x: 534, y: 56, 'text-anchor': 'middle', class: 'lbl ok' }, 'Best Plan (HOW)'),
    svg('text', { x: 534, y: 80, 'text-anchor': 'middle', class: 'lbl muted' }, 'Scan + Join Order'),
    svg('text', { x: 18, y: 136, class: 'lbl muted' }, 'Runs inside Postgres, DuckDB, MySQL, and Snowflake before reading a single data page.'),
  );

  const part1 = el('section', { class: 'primer-section' }, [
    el('span', { class: 'primer-kicker', text: 'Part 1 · What Is This System & Where Does It Run?' }),
    el('h3', { text: 'What a SQL Query Optimizer Actually Does' }),
    el('p', { html: 'When you write a SQL query like <code>SELECT * FROM orders WHERE state = \'TX\' AND city = \'Austin\'</code>, you only tell the database <strong>what</strong> rows you want—never <strong>how</strong> to fetch them. Should it scan the whole table sequentially, or jump row-by-row through an index? Which table should it filter and join first?' }),
    el('p', { html: 'Inside <strong>PostgreSQL</strong>, <strong>DuckDB</strong>, <strong>MySQL</strong>, and <strong>Snowflake</strong>, a <strong>query optimizer</strong> acts like a GPS route planner before any disk I/O (input/output disk reads) begins. It looks at compact summaries of your tables (row counts, histograms, and common-value lists) to price different scan and join plans—choosing the fastest path automatically.' }),
    archSvg,
  ]);

  // Part 2: Interactive 10ms Plan vs 30s Bad-Estimate Disaster Visualizer
  let planMode = 'bad';
  let actualRows = 20000;
  const planSvg = svg('svg', { viewBox: '0 0 640 155', role: 'img', 'aria-label': 'Bad estimate random reads vs fresh stats sequential plan' });
  const planVerdict = el('div', { class: 'verdict-box' });

  const drawPlanCompare = () => {
    const randomReads = actualRows * 5;
    const badCost = randomReads * 4;
    const goodCost = 50000 + 50000;
    const badMs = Math.round((badCost / goodCost) * 50);
    planSvg.replaceChildren();
    planSvg.append(
      svg('text', { x: 20, y: 24, class: 'lbl' }, planMode === 'bad'
        ? `Bad Estimate (Thinks 2,000 rows, Really ${fmt(actualRows)}) -> Index Nested Loop`
        : `Accurate Stats (Knows ${fmt(actualRows)} rows) -> Sequential Scan + Hash Join`),
    );
    if (planMode === 'bad') {
      const barW = Math.min(540, Math.max(90, Math.round((badCost / 1600000) * 540)));
      planSvg.append(
        svg('rect', { x: 20, y: 40, width: barW, height: 30, rx: 4, fill: '#f6e6e6', stroke: '#8a1c1c', 'stroke-width': 2 }),
        svg('text', { x: 20, y: 94, class: 'lbl bad' }, `${fmt(randomReads)} random disk jumps (~${badMs} ms+)`),
        svg('text', { x: 20, y: 122, class: 'lbl muted' }, 'Underestimating rows tricks the planner into jumping page-by-page instead of streaming!'),
      );
      planVerdict.className = 'verdict-box danger';
      planVerdict.innerHTML = `<strong>SLOWDOWN DISASTER (~${fmtX(badCost / goodCost)} slower):</strong> Planner guessed 2,000 rows and picked a per-row Index Nested Loop (row-by-row index lookups). At run time <b>${fmt(actualRows)}</b> rows arrive, triggering <b>${fmt(randomReads)}</b> random page reads.`;
    } else {
      planSvg.append(
        svg('rect', { x: 20, y: 40, width: 70, height: 30, rx: 4, fill: '#eef6ef', stroke: '#1a6b2f', 'stroke-width': 2 }),
        svg('text', { x: 102, y: 61, class: 'lbl ok' }, `1 sequential sweep + Hash Join (~50 ms)`),
        svg('text', { x: 20, y: 104, class: 'lbl ok' }, 'Planner sees true row count and streams pages sequentially in one pass.'),
      );
      planVerdict.className = 'verdict-box safe';
      planVerdict.innerHTML = `<strong>FAST PLAN (~50 ms):</strong> With accurate statistics, the planner skips random index jumps and streams the table sequentially into a Hash Join (one-pass in-memory hash table match).`;
    }
  };

  const part2 = el('section', { class: 'primer-section' }, [
    el('span', { class: 'primer-kicker', text: 'Part 2 · Why Anyone Cares (Interactive Plan-Disaster Visualizer)' }),
    el('h3', { text: '50-Millisecond Plan vs. Bad-Estimate Slowdown' }),
    el('div', { class: 'controls' }, [
      toggle('Planner Statistics', [['bad', 'Bad Estimate (100,000+ Random Jumps)'], ['good', 'Fresh Stats (Sequential Sweep + Hash Join)']], planMode, (v) => { planMode = v; drawPlanCompare(); }),
      slider('True Matching Rows (while planner thinks 2,000)', 10000, 80000, 5000, actualRows, (v) => { actualRows = v; drawPlanCompare(); }),
    ]),
    planSvg,
    planVerdict,
  ]);
  drawPlanCompare();

  // Part 3: Visual Glossary of 4 Building Blocks
  const part3 = el('section', { class: 'primer-section' }, [
    el('span', { class: 'primer-kicker', text: 'Part 3 · Plain-English Visual Glossary' }),
    el('h3', { text: 'The 4 Building Blocks of Query Optimization' }),
    el('div', { class: 'primer-grid' }, startHere.glossary.map((g) =>
      el('div', { class: `primer-card ${g.cls}`, html: `<strong>${g.title}</strong>${g.desc}` }),
    )),
  ]);

  // Part 4: Roadmap + Start Lesson 1 CTA
  const part4 = el('section', { class: 'primer-section' }, [
    el('span', { class: 'primer-kicker', text: 'Your 8-Lesson Roadmap' }),
    el('h3', { text: 'What You Will Build Across Three Acts' }),
    el('div', { class: 'primer-grid three' }, startHere.acts.map((a) =>
      el('div', { class: 'primer-card info', html: `<strong>${a.kicker}</strong><p><b>${a.title}</b></p><p>${a.desc}</p>` }),
    )),
    el('div', { class: 'cta-row' }, [
      el('button', {
        type: 'button',
        class: 'cta-btn',
        text: 'Start Lesson 1: Trigger the Independence Trap →',
        onclick: () => { current = 0; render(); window.scrollTo(0, 0); },
      }),
    ]),
  ]);

  const stageHost = el('div');
  main.replaceChildren(el('article', {}, [
    el('span', { class: 'act-kicker', text: 'Start Here · 3-Minute Visual Primer' }),
    el('h2', { text: startHere.title }),
    el('p', { class: 'lesson-subtitle', text: startHere.subtitle }),
    stageHost,
    part1,
    part2,
    part3,
    part4,
  ]));
  activeStage = mountQueryOptimizer3dStage(stageHost, {});
}

function renderLesson(l) {
  const labBox = el('div', { class: 'lab' });
  const workedCard = el('div', { class: 'worked-card' }, [
    workedDiagram(l.id),
    el('div', { class: 'worked-title', text: l.worked.title }),
    el('ol', { class: 'worked-steps' }, l.worked.steps.map((s) => el('li', { html: s }))),
    el('div', { class: 'worked-result', html: `<strong>Result:</strong> ${l.worked.result}` }),
  ]);

  const tryBox = el('div', { class: 'try-box' }, [
    el('h3', { text: 'Try This 20-Second Experiment' }),
    el('ol', { class: 'try-steps' }, l.labSteps.map((s) => el('li', { html: s }))),
  ]);

  const codeWalk = el('ul', { class: 'code-walkthrough' }, l.codeWalkthrough.map((w) =>
    el('li', { html: `<code>${w.line}</code> — ${w.note}` }),
  ));

  const takeawayBox = el('div', { class: 'takeaway-box' }, [
    el('h3', { text: 'Key Takeaway & Next Up' }),
    el('p', { text: l.takeaway.summary }),
    el('p', { html: `<strong>Next:</strong> ${l.takeaway.next}` }),
  ]);

  const art = el('article', { 'aria-labelledby': 'h-' + l.id }, [
    el('span', { class: 'act-kicker', text: l.act }),
    el('h2', { id: 'h-' + l.id, text: l.title }),
    el('p', { class: 'lesson-subtitle', text: l.primer || l.subtitle }),
    step('1 · The Big Idea', [el('div', { class: 'teach-prose', html: l.hook + l.teach })]),
    step('2 · Worked Step-by-Step Example', [workedCard]),
    step('3 · Hands-On Lab: See It Live', [tryBox, el('p', { html: l.labIntro }), labBox]),
    step('4 · Check Your Understanding', [predictBlock(l.predict, 'Prediction')]),
    step('5 · The Code That Decides', [el('pre', { class: 'slice', text: l.code.join('\n') }), el('p', { class: 'note', html: l.codeNote }), codeWalk, el('p', { class: 'note', html: l.flip })]),
    step('6 · Apply It to a Fresh Case', [predictBlock(l.transfer, 'Transfer check'), takeawayBox]),
    el('div', { class: 'pager' }, [
      (() => { const b = el('button', { type: 'button', text: current === 0 ? '← Back to Start Here' : '← Previous lesson' }); b.addEventListener('click', () => { current--; render(); window.scrollTo(0, 0); }); return b; })(),
      (() => { const b = el('button', { type: 'button', text: 'Next lesson →', ...(current === lessons.length - 1 ? { disabled: '' } : {}) }); b.addEventListener('click', () => { current++; render(); window.scrollTo(0, 0); }); return b; })(),
    ]),
  ]);
  main.replaceChildren(art);
  labs[l.lab](labBox);
  if (location.hash !== '#' + l.id) history.replaceState(null, '', '#' + l.id);
}

function render() {
  activeStage?.destroy();
  activeStage = null;
  renderNav();
  if (current === -1) renderStartHere();
  else renderLesson(lessons[current]);
}

function showLegacyLesson() {
  if (location.hash === '#start-here') current = -1;
  else {
    current = lessons.findIndex(lesson => '#' + lesson.id === location.hash);
    if (current < 0) {
      activeStage?.destroy();
      activeStage = null;
      return;
    }
  }
  render();
}
window.addEventListener('hashchange', showLegacyLesson);
showLegacyLesson();
