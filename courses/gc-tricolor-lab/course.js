// course.js — renders Start Here primer + 9 teaching-first lessons and wires up every live control.
// Strict CSP safe: zero inline styles, zero inline handlers, zero fetch/eval.
import { Heap, Marker, sweep, invariants, barrierWrite, lostObjectScenario, deleteDuringMarkScenario, insertThenDeleteScenario,
  RefCountHeap, stwPause, buildRandomHeap, GenHeap, copyCollect, stress, WHITE, GREY, BLACK } from './gc-engine.js';
import { startHere, lessons } from './lessons.js';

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
function slider(label, min, max, step, value, oninput, show = (v) => String(v)) {
  const input = el('input', { type: 'range', min, max, step, value, 'data-slider': label });
  const val = el('b', { text: show(value) });
  input.addEventListener('input', () => { val.textContent = show(+input.value); oninput(+input.value); });
  return el('label', {}, [el('span', {}, [document.createTextNode(label + ': '), val]), input]);
}
const barrierToggle = (value, on) => toggle('Write barrier', [['off', 'OFF'], ['dijkstra', 'Dijkstra'], ['yuasa', 'Yuasa']], value, on);

// ---------- heap graph drawing ----------
// pos: { id: [x, y] } in a 640 × H viewBox. Edges drawn as arrows; root arrows come from the left margin.
function drawHeap(pic, heap, pos, { highlightNew = [], gone = [], lost = [], onNode } = {}) {
  pic.replaceChildren();
  const defs = svg('defs'); const mk = svg('marker', { id: 'arrow', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' });
  mk.append(svg('path', { d: 'M0 0 L10 5 L0 10 z', fill: '#1d1b16' })); defs.append(mk); pic.append(defs);
  const R = 30;
  const arrow = (x1, y1, x2, y2, cls) => {
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
    const sx = x1 + (dx / len) * R, sy = y1 + (dy / len) * R, ex = x2 - (dx / len) * (R + 2), ey = y2 - (dy / len) * (R + 2);
    pic.append(svg('line', { x1: sx, y1: sy, x2: ex, y2: ey, class: 'edge ' + cls, 'marker-end': 'url(#arrow)' }));
  };
  for (const id of heap.roots) { const p = pos[id]; if (p) pic.append(svg('line', { x1: p[0] - 90, y1: p[1], x2: p[0] - R - 2, y2: p[1], class: 'edge root', 'marker-end': 'url(#arrow)' }), svg('text', { x: p[0] - 92, y: p[1] - 8, class: 'lbl muted' }, 'root')); }
  for (const n of heap.nodes.values()) {
    if (n.freed) continue;
    n.refs.forEach((r) => { const a = pos[n.id], b = pos[r]; if (!a || !b) return; const isNew = highlightNew.some(([s, t]) => s === n.id && t === r); arrow(a[0], a[1], b[0], b[1], heap.get(r)?.freed ? 'gone' : isNew ? 'new' : ''); });
  }
  for (const [s, t] of gone) { const a = pos[s], b = pos[t]; if (a && b) arrow(a[0], a[1], b[0], b[1], 'gone'); }
  for (const n of heap.nodes.values()) {
    const p = pos[n.id]; if (!p) continue;
    const g = svg('g', { class: `node ${n.freed ? 'freed' : n.color}${lost.includes(n.id) ? ' lost' : ''}`, 'data-node': n.id, role: onNode ? 'button' : 'img', 'aria-label': `${n.id}: ${n.freed ? 'freed' : n.color}` });
    g.append(svg('circle', { cx: p[0], cy: p[1], r: R, 'stroke-width': 2 }), svg('text', { x: p[0], y: p[1] + 6, 'text-anchor': 'middle', class: 'lbl' }, n.id));
    if (onNode) g.addEventListener('click', () => onNode(n.id));
    pic.append(g);
  }
}
const diffEdges = (before, after) => {
  const set = (h) => { const s = new Set(); for (const n of h.nodes.values()) for (const r of n.refs) s.add(n.id + '>' + r); return s; };
  const a = set(before), b = set(after);
  return { added: [...b].filter((e) => !a.has(e)).map((e) => e.split('>')), removed: [...a].filter((e) => !b.has(e)).map((e) => e.split('>')) };
};

// Timeline stepper over scenario frames.
function timeline(root, build, pos, viewBox = '0 0 640 220') {
  const pic = svg('svg', { viewBox, role: 'img', 'aria-label': 'Heap graph' });
  const caption = el('div', { class: 'caption', 'aria-live': 'polite' });
  const readout = el('div', { class: 'readout' });
  const prev = el('button', { type: 'button', text: 'Back' }), next = el('button', { type: 'button', text: 'Step' }), reset = el('button', { type: 'button', text: 'Restart' });
  const counter = el('span', { class: 'toggle-label' });
  let frames = [], i = 0, result;
  const show = () => {
    const f = frames[i]; const d = i ? diffEdges(frames[i - 1].heap, f.heap) : { added: [], removed: [] };
    const last = i === frames.length - 1;
    drawHeap(pic, f.heap, pos, { highlightNew: d.added, gone: d.removed, lost: last ? result.lostLive : [] });
    caption.textContent = `${i + 1}. ${f.t}`; counter.textContent = `step ${i + 1} of ${frames.length}`;
    prev.disabled = i === 0; next.disabled = last;
    const colors = [...f.heap.nodes.values()].map((n) => `${n.id}=${n.freed ? 'FREED' : n.color}`).join(' ');
    readout.innerHTML = `${colors}<br>` + (last ? (result.lostLive.length ? `<b>lost live objects: ${result.lostLive.join(', ')}</b>` : `<span class="ok">lost live objects: none</span>`) + (result.floating.length ? `, floating garbage: ${result.floating.join(', ')}` : '') : 'marking in progress');
  };
  const load = () => { const r = build(); frames = r.frames; result = r.result; i = 0; show(); };
  prev.addEventListener('click', () => { i--; show(); }); next.addEventListener('click', () => { i++; show(); }); reset.addEventListener('click', () => { i = 0; show(); });
  root.append(pic, caption, el('div', { class: 'stepper' }, [prev, next, reset, counter]), readout);
  return { load, pic };
}
const POS3 = { A: [160, 110], B: [330, 110], C: [500, 110] };
const POS2 = { A: [200, 110], B: [420, 110] };

// ---------- the labs ----------
const labs = {
  'lost-object'(root) {
    let barrier = 'off';
    const t = timeline(root, () => lostObjectScenario(barrier), POS3);
    root.append(el('div', { class: 'controls' }, [barrierToggle(barrier, (v) => { barrier = v; t.load(); })]));
    t.load();
  },

  reachability(root) {
    const pic = svg('svg', { viewBox: '0 0 640 220', role: 'img', 'aria-label': 'Objects X, Y, Z' });
    const readout = el('div', { class: 'readout' });
    let cycle = true, z = false, rootCut = false;
    const draw = () => {
      const rc = new RefCountHeap().add('X').add('Y'); if (z) rc.add('Z');
      rc.link('root', 'X'); rc.link('X', 'Y'); if (cycle) rc.link('Y', 'X'); if (z) rc.link('Y', 'Z');
      if (rootCut) rc.unlink('root', 'X');
      const heap = new Heap().add('X', ['Y']).add('Y', [...(cycle ? ['X'] : []), ...(z ? ['Z'] : [])]); if (z) heap.add('Z', []); if (!rootCut) heap.root('X');
      const reach = heap.reachable();
      for (const n of heap.nodes.values()) n.color = reach.has(n.id) ? BLACK : WHITE;
      drawHeap(pic, heap, { X: [200, 110], Y: [400, 110], Z: [560, 110] });
      const counts = [...rc.count.entries()].map(([k, v]) => `${k}:${rc.freed.includes(k) ? 'freed' : v}`).join('  ');
      const leaked = rc.leaked();
      readout.innerHTML = `counting   ${counts}<br>counting frees: ${rc.freed.join(', ') || 'nothing'}${leaked.length ? `  <b>leaked: ${leaked.join(', ')}</b>` : ''}<br>reachable  ${[...reach].join(', ') || 'nothing'}  → garbage: <span class="ok">${[...heap.nodes.keys()].filter((k) => !reach.has(k)).join(', ') || 'nothing'}</span>`;
    };
    root.append(pic, el('div', { class: 'controls' }, [
      toggle('Y → X back-pointer (cycle)', [[true, 'On'], [false, 'Off']], cycle, (v) => { cycle = v; draw(); }),
      toggle('Z held only by Y', [[false, 'No Z'], [true, 'Add Z']], z, (v) => { z = v; draw(); }),
      toggle('Root variable', [[false, 'Points to X'], [true, 'Set to null']], rootCut, (v) => { rootCut = v; draw(); }),
      readout]));
    draw();
  },

  'stop-the-world'(root) {
    const pic = svg('svg', { viewBox: '0 0 640 150', role: 'img', 'aria-label': 'Pause time bar' });
    const sample = svg('svg', { viewBox: '0 0 640 120', role: 'img', 'aria-label': 'Sample heap of 24 objects' });
    const readout = el('div', { class: 'readout' });
    let millions = 10, live = 0.5;
    const draw = () => {
      const n = millions * 1e6, mark = stwPause({ liveObjects: n * live, heapObjects: 0 }), swp = stwPause({ liveObjects: 0, heapObjects: n });
      const total = mark + swp, scale = 560 / Math.max(total, 120);
      pic.replaceChildren(svg('rect', { x: 40, y: 30, width: mark * scale, height: 40, class: 'bar' }), svg('rect', { x: 40 + mark * scale, y: 30, width: swp * scale, height: 40, class: 'bar ok' }),
        svg('line', { x1: 40 + 16.7 * scale, y1: 20, x2: 40 + 16.7 * scale, y2: 80, class: 'axis', 'stroke-width': 2 }), svg('text', { x: 44 + 16.7 * scale, y: 100, class: 'lbl muted' }, 'one 60 Hz frame'),
        svg('text', { x: 40, y: 130, class: 'lbl' }, `mark ${mark.toFixed(0)} ms + sweep ${swp.toFixed(0)} ms = ${total.toFixed(0)} ms pause`));
      const h = buildRandomHeap(24, live); const m = new Marker(h).start(); m.finish();
      sample.replaceChildren();
      [...h.nodes.values()].forEach((o, i) => { sample.append(svg('rect', { x: 20 + (i % 12) * 50, y: 10 + Math.floor(i / 12) * 50, width: 40, height: 40, class: 'cell ' + (o.color === BLACK ? 'live' : 'dead') })); });
      const r = sweep(h);
      readout.innerHTML = `${millions} M objects, ${Math.round(live * 100)} % live<br>sample of 24: marked <b>${m.scanned}</b>, swept <b>${r.freed.length}</b>, lost live: <span class="ok">${r.lostLive.length}</span> (the world is stopped: nothing can change under the marker)`;
    };
    root.append(pic, sample, el('div', { class: 'controls' }, [
      slider('Heap size, millions of objects', 1, 50, 1, millions, (v) => { millions = v; draw(); }),
      slider('Live fraction', 0.05, 0.95, 0.05, live, (v) => { live = v; draw(); }, (v) => Math.round(v * 100) + ' %'),
      readout]));
    draw();
  },

  'tri-color'(root) {
    const pos = { A: [140, 70], B: [140, 170], C: [360, 120], D: [560, 120] };
    const heap = new Heap().add('A', ['C']).add('B', ['C']).add('C', ['D']).add('D', []).root('A', 'B');
    heap.get('A').color = BLACK; heap.get('B').color = GREY;
    const pic = svg('svg', { viewBox: '0 0 640 240', role: 'img', 'aria-label': 'Editable heap graph' });
    const readout = el('div', { class: 'readout' });
    const cycle = { white: GREY, grey: BLACK, black: WHITE };
    const draw = () => {
      drawHeap(pic, heap, pos, { onNode: (id) => { heap.get(id).color = cycle[heap.get(id).color]; draw(); } });
      const inv = invariants(heap);
      readout.innerHTML = `strong (no black → white): ${inv.strong ? '<span class="ok">holds</span>' : `<b>broken</b> ${inv.blackToWhite.map((e) => e.join('→')).join(' ')}`}<br>weak (grey path to every such white): ${inv.weak ? '<span class="ok">holds</span>' : `<b>broken</b> ${inv.weakBroken.map((e) => e.join('→')).join(' ')}`}<br>click a node to repaint it`;
    };
    const edgeBtn = (s, t) => toggle(`${s} → ${t}`, [[true, 'pointer'], [false, 'no pointer']], heap.get(s).refs.includes(t), (v) => { const n = heap.get(s); if (v && !n.refs.includes(t)) n.refs.push(t); if (!v) n.refs = n.refs.filter((x) => x !== t); draw(); });
    root.append(pic, el('div', { class: 'controls' }, [edgeBtn('A', 'C'), edgeBtn('B', 'C'), edgeBtn('C', 'D'), readout]));
    draw();
  },

  dijkstra(root) {
    const t1 = timeline(root, () => lostObjectScenario('dijkstra'), POS3);
    root.append(el('h3', { text: 'Second timeline: store, then un-store' }));
    const box = el('div'); let barrier = 'dijkstra';
    const t2 = timeline(box, () => insertThenDeleteScenario(barrier), { A: [200, 110], C: [420, 110] });
    root.append(box, el('div', { class: 'controls' }, [barrierToggle(barrier, (v) => { barrier = v; t2.load(); })]));
    t1.load(); t2.load();
  },

  yuasa(root) {
    let barrier = 'yuasa';
    const t1 = timeline(root, () => lostObjectScenario(barrier), POS3);
    root.append(el('h3', { text: 'Second timeline: an object dies during marking' }));
    const box = el('div');
    const t2 = timeline(box, () => deleteDuringMarkScenario(barrier), POS2);
    root.append(box, el('div', { class: 'controls' }, [barrierToggle(barrier, (v) => { barrier = v; t1.load(); t2.load(); })]));
    t1.load(); t2.load();
  },

  'card-table'(root) {
    const pic = svg('svg', { viewBox: '0 0 640 230', role: 'img', 'aria-label': 'Old generation cards and young objects' });
    const readout = el('div', { class: 'readout' });
    let barrierOn = true, gh, lastResult = null;
    const fresh = () => { gh = new GenHeap(128, 64); for (let i = 0; i < 8; i++) gh.alloc('O' + i, 'old'); for (let i = 0; i < 4; i++) gh.alloc('Y' + i); gh.roots = ['O0', 'Y0']; gh.store('Y0', 'Y3'); lastResult = null; };
    const draw = () => {
      pic.replaceChildren();
      for (let c = 0; c < 4; c++) { pic.append(svg('rect', { x: 20 + c * 150, y: 20, width: 140, height: 70, class: 'card' + (gh.cards.get(c) ? ' dirty' : '') }), svg('text', { x: 24 + c * 150, y: 15, class: 'lbl muted' }, `card ${c}${gh.cards.get(c) ? ' dirty' : ''}`)); }
      gh.old.forEach((id, i) => { pic.append(svg('circle', { cx: 55 + i * 75 + (i % 2 ? 0 : 0), cy: 55, r: 22, class: 'cell live' }), svg('text', { x: 55 + i * 75, y: 61, 'text-anchor': 'middle', class: 'lbl' }, id)); });
      ['Y0', 'Y1', 'Y2', 'Y3'].forEach((id, i) => { const alive = gh.young.includes(id); pic.append(svg('circle', { cx: 95 + i * 150, cy: 170, r: 22, class: 'cell ' + (alive ? '' : 'dead') }), svg('text', { x: 95 + i * 150, y: 176, 'text-anchor': 'middle', class: 'lbl' }, alive ? id : id + ' ✕')); });
      for (const [from, tos] of gh.refs) for (const to of tos) { const fi = gh.old.indexOf(from), ti = +to.slice(1); if (fi >= 0 && to[0] === 'Y') pic.append(svg('line', { x1: 55 + fi * 75, y1: 77, x2: 95 + ti * 150, y2: 148, class: 'edge' + (barrierOn ? '' : ' gone') })); }
      pic.append(svg('text', { x: 20, y: 215, class: 'lbl muted' }, 'old gen: 2 objects per 128-byte card'), svg('text', { x: 440, y: 215, class: 'lbl muted' }, 'young gen'));
      const stores = [...gh.refs].filter(([f]) => f[0] === 'O').flatMap(([f, t]) => t.map((x) => `${f}→${x}`)).join(' ') || 'none';
      readout.innerHTML = `old → young stores: ${stores}<br>dirty cards: <b>${gh.dirtyCards().join(', ') || 'none'}</b><br>` + (lastResult ? `minor collection scanned <b>${lastResult.scannedOld}</b> old objects, skipped ${lastResult.skippedOld}; freed ${lastResult.freed.join(', ') || 'nothing'}; ${lastResult.lostLive.length ? `<b>lost live: ${lastResult.lostLive.join(', ')}</b>` : '<span class="ok">lost live: none</span>'}` : 'no minor collection yet');
    };
    const store = (from, to) => { gh.store(from, to); if (!barrierOn) gh.cards.clear(); draw(); };
    const b = (text, fn) => { const btn = el('button', { type: 'button', text }); btn.addEventListener('click', fn); return btn; };
    root.append(pic, el('div', { class: 'controls' }, [
      toggle('Card-marking barrier', [[true, 'On'], [false, 'Off']], barrierOn, (v) => { barrierOn = v; fresh(); draw(); }),
      el('div', { class: 'stepper' }, [b('Store O3 → Y1', () => store('O3', 'Y1')), b('Store O6 → Y2', () => store('O6', 'Y2')), b('Run minor collection', () => { lastResult = gh.minorCollect(); draw(); }), b('Reset heap', () => { fresh(); draw(); })]),
      readout]));
    fresh(); draw();
  },

  copying(root) {
    const pic = svg('svg', { viewBox: '0 0 640 215', role: 'img', 'aria-label': 'From-space and to-space' });
    const caption = el('div', { class: 'caption', 'aria-live': 'polite' }); const readout = el('div', { class: 'readout' });
    let secondRoot = false, garbage = false, step = 0, run;
    const build = () => {
      const h = new Heap().add('A', ['B', 'B']); if (garbage) h.add('G1', []).add('G2', ['G1']); h.add('B', []).add('D', []).root('A'); if (secondRoot) h.root('B');
      run = { heap: h, ...copyCollect(h) }; step = 0;
    };
    const draw = () => {
      pic.replaceChildren(); const ids = [...run.heap.nodes.keys()]; const done = run.trace.slice(0, step);
      const copied = new Set(done.filter((t) => t.op === 'copy').map((t) => t.id));
      ids.forEach((id, i) => { const reach = run.heap.reachable().has(id); pic.append(svg('rect', { x: 20 + i * 105, y: 30, width: 95, height: 40, class: 'cell ' + (copied.has(id) ? 'copied' : reach ? 'live' : 'dead') }), svg('text', { x: 67 + i * 105, y: 57, 'text-anchor': 'middle', class: 'lbl' }, copied.has(id) ? `${id}→@${run.forward.get(id)}` : id)); });
      pic.append(svg('text', { x: 20, y: 22, class: 'lbl muted' }, 'from-space'), svg('text', { x: 20, y: 112, class: 'lbl muted' }, 'to-space'));
      [...copied].forEach((id, i) => pic.append(svg('rect', { x: 20 + i * 105, y: 120, width: 95, height: 40, class: 'cell live' }), svg('text', { x: 67 + i * 105, y: 147, 'text-anchor': 'middle', class: 'lbl' }, `${id}@${run.forward.get(id)}`)));
      const scanned = done.filter((t) => t.op === 'scan').length; pic.append(svg('text', { x: 20 + scanned * 105, y: 185, class: 'lbl' }, '↑ scan'), svg('text', { x: 20 + copied.size * 105, y: 208, class: 'lbl muted' }, '↑ alloc'));
      const t = run.trace[step - 1];
      caption.textContent = step === 0 ? 'Press Step. Roots are copied first.' : t.op === 'copy' ? `copy ${t.id} to address ${t.to}, leave a forwarding pointer behind` : t.op === 'forward' ? `${t.id} already copied: read its forwarding pointer (${t.to}), copy nothing` : `scan ${t.id}: fix up its pointers through the forwarding table`;
      const finished = step === run.trace.length;
      readout.innerHTML = `steps ${step}/${run.trace.length}; copies ${done.filter((t) => t.op === 'copy').length}, forwards ${done.filter((t) => t.op === 'forward').length}<br>` + (finished ? `bytes copied <b>${run.bytesCopied}</b>, never copied (garbage): ${run.freed.join(', ') || 'none'}; holes before: ${run.holesBefore} bytes, after: <span class="ok">0</span>` : 'A\'s two slots → ' + (finished ? '' : run.toSpace[0]?.refs.join(', ')));
      next.disabled = finished;
    };
    const next = el('button', { type: 'button', text: 'Step' }); next.addEventListener('click', () => { step++; draw(); });
    const reset = el('button', { type: 'button', text: 'Restart' }); reset.addEventListener('click', () => { build(); draw(); });
    root.append(pic, caption, el('div', { class: 'stepper' }, [next, reset]), el('div', { class: 'controls' }, [
      toggle('Second root → B', [[false, 'Off'], [true, 'On']], secondRoot, (v) => { secondRoot = v; build(); draw(); }),
      toggle('Garbage between A and B', [[false, 'Off'], [true, 'On']], garbage, (v) => { garbage = v; build(); draw(); }), readout]));
    build(); draw();
  },

  capstone(root) {
    const pic = svg('svg', { viewBox: '0 0 640 330', role: 'img', 'aria-label': 'Final heap after sweep' });
    const readout = el('div', { class: 'readout' });
    let barrier = 'off', budget = 0.1, seed = 7;
    const draw = () => {
      const r = stress({ barrier, pauseBudgetMs: budget, seed });
      const pos = {}; [...r.heap.nodes.keys()].forEach((id, i) => { pos[id] = [120 + (i % 8) * 70, 40 + Math.floor(i / 8) * 65]; });
      drawHeap(pic, r.heap, pos, { lost: r.lostLive });
      readout.innerHTML = `barrier <b>${barrier}</b>, pause budget ${budget} ms, seed ${seed}<br>lost live objects: ${r.lostLive.length ? `<b>${r.lostLive.length}</b> (${r.lostLive.join(', ')})` : '<span class="ok">0</span>'}<br>floating garbage: ${r.floating.length}, freed: ${r.freed}, longest pause <b>${r.maxPauseMs.toFixed(2)} ms</b>, hostile turns ${r.dangerousWrites}<br>after last write: strong ${r.invariants.strong ? 'held' : '<b>broken</b>'}, weak ${r.invariants.weak ? 'held' : '<b>broken</b>'}`;
    };
    root.append(pic, el('div', { class: 'controls' }, [
      barrierToggle(barrier, (v) => { barrier = v; draw(); }),
      slider('Pause budget, ms', 0.05, 2, 0.05, budget, (v) => { budget = v; draw(); }, (v) => v.toFixed(2)),
      slider('Mutator seed', 1, 40, 1, seed, (v) => { seed = v; draw(); }),
      readout]));
    draw();
  },
};

// ---------- worked example SVG diagrams ----------
function workedDiagram(id) {
  const pic = svg('svg', { viewBox: '0 0 640 155', role: 'img', 'aria-label': `Worked example diagram for ${id}` });
  if (id === 'lost-object') {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, 'Two-Move Lost Object Bug: A.ref = C then B.ref = null'),
      svg('circle', { cx: 80, cy: 78, r: 24, fill: '#1d1b16', stroke: '#1d1b16', 'stroke-width': 2 }),
      svg('text', { x: 80, y: 84, 'text-anchor': 'middle', class: 'lbl', fill: '#fff' }, 'A'),
      svg('circle', { cx: 260, cy: 78, r: 24, fill: '#9a948a', stroke: '#1d1b16', 'stroke-width': 2 }),
      svg('text', { x: 260, y: 84, 'text-anchor': 'middle', class: 'lbl' }, 'B'),
      svg('circle', { cx: 450, cy: 78, r: 24, fill: '#fff', stroke: '#8a1c1c', 'stroke-width': 2.5, 'stroke-dasharray': '4 3' }),
      svg('text', { x: 450, y: 84, 'text-anchor': 'middle', class: 'lbl bad' }, 'C'),
      svg('path', { d: 'M 98 58 Q 265 18 432 58', fill: 'none', stroke: '#1a6b2f', 'stroke-width': 2.5 }),
      svg('text', { x: 265, y: 34, 'text-anchor': 'middle', class: 'lbl ok' }, '1. A.ref = C (new)'),
      svg('line', { x1: 284, y1: 78, x2: 424, y2: 78, stroke: '#8a1c1c', 'stroke-width': 2, 'stroke-dasharray': '5 4' }),
      svg('text', { x: 354, y: 98, 'text-anchor': 'middle', class: 'lbl bad' }, '2. B.ref = null (cut)'),
      svg('text', { x: 18, y: 138, class: 'lbl muted' }, 'Barrier OFF: Black A is never re-scanned; C stays White and gets swept!'),
    );
  } else if (id === 'reachability') {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, 'Cycle X <-> Y After root = null'),
      svg('rect', { x: 18, y: 42, width: 284, height: 88, rx: 6, fill: '#fdf2f2', stroke: '#8a1c1c' }),
      svg('text', { x: 32, y: 66, class: 'lbl bad' }, 'Reference Counting: LEAKED'),
      svg('text', { x: 32, y: 90, class: 'lbl mono' }, 'X.count = 1 (from Y)'),
      svg('text', { x: 32, y: 112, class: 'lbl mono' }, 'Y.count = 1 (from X) -> 0 freed'),
      svg('rect', { x: 332, y: 42, width: 290, height: 88, rx: 6, fill: '#eef6ef', stroke: '#1a6b2f' }),
      svg('text', { x: 346, y: 66, class: 'lbl ok' }, 'Reachability: BOTH FREED'),
      svg('text', { x: 346, y: 90, class: 'lbl mono' }, 'Trace from roots = {}'),
      svg('text', { x: 346, y: 112, class: 'lbl ok' }, 'Neither visited -> reclaimed'),
    );
  } else if (id === 'stop-the-world') {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, '10M Objects: 10% Live (70 ms) vs. 90% Live (230 ms)'),
      svg('text', { x: 18, y: 58, class: 'lbl muted' }, '10% live:'),
      svg('rect', { x: 110, y: 42, width: 42, height: 24, fill: '#8a1c1c' }),
      svg('rect', { x: 152, y: 42, width: 105, height: 24, fill: '#1a6b2f' }),
      svg('text', { x: 268, y: 60, class: 'lbl mono' }, '20ms mark + 50ms sweep = 70ms'),
      svg('text', { x: 18, y: 102, class: 'lbl muted' }, '90% live:'),
      svg('rect', { x: 110, y: 86, width: 378, height: 24, fill: '#8a1c1c' }),
      svg('rect', { x: 488, y: 86, width: 105, height: 24, fill: '#1a6b2f' }),
      svg('text', { x: 110, y: 134, class: 'lbl bad' }, '180ms mark + 50ms sweep = 230ms (~3.3x slower!)'),
    );
  } else if (id === 'tri-color') {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, 'Strong vs. Weak Tri-Color Invariants'),
      svg('rect', { x: 18, y: 42, width: 290, height: 90, rx: 6, fill: '#fdf2f2', stroke: '#8a1c1c' }),
      svg('text', { x: 32, y: 66, class: 'lbl bad' }, 'Strong: NO Black -> White'),
      svg('text', { x: 32, y: 90, class: 'lbl mono' }, 'A (Black) -> C (White)'),
      svg('text', { x: 32, y: 114, class: 'lbl bad' }, 'Status: BROKEN'),
      svg('rect', { x: 332, y: 42, width: 290, height: 90, rx: 6, fill: '#eef6ef', stroke: '#1a6b2f' }),
      svg('text', { x: 346, y: 66, class: 'lbl ok' }, 'Weak: Grey -> ... -> White exists'),
      svg('text', { x: 346, y: 90, class: 'lbl mono' }, 'B (Grey) -> C (White)'),
      svg('text', { x: 346, y: 114, class: 'lbl ok' }, 'Status: HOLDS (until B->C cut)'),
    );
  } else if (id === 'dijkstra') {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, 'Dijkstra Barrier: Store Shades Target Grey -> Un-store Leaves Floating Garbage'),
      svg('rect', { x: 18, y: 42, width: 186, height: 60, rx: 6, fill: '#eef6ef', stroke: '#1a6b2f' }),
      svg('text', { x: 111, y: 66, 'text-anchor': 'middle', class: 'lbl mono' }, '1. A.ref = C'),
      svg('text', { x: 111, y: 88, 'text-anchor': 'middle', class: 'lbl ok' }, 'Barrier: C = GREY'),
      svg('line', { x1: 204, y1: 72, x2: 234, y2: 72, stroke: '#1d1b16', 'stroke-width': 2 }),
      svg('rect', { x: 236, y: 42, width: 186, height: 60, rx: 6, fill: '#fff', stroke: '#b45309' }),
      svg('text', { x: 329, y: 66, 'text-anchor': 'middle', class: 'lbl mono' }, '2. A.ref = null'),
      svg('text', { x: 329, y: 88, 'text-anchor': 'middle', class: 'lbl muted' }, 'C stays GREY'),
      svg('line', { x1: 422, y1: 72, x2: 452, y2: 72, stroke: '#1d1b16', 'stroke-width': 2 }),
      svg('rect', { x: 454, y: 42, width: 168, height: 60, rx: 6, fill: '#fef3c7', stroke: '#b45309' }),
      svg('text', { x: 538, y: 66, 'text-anchor': 'middle', class: 'lbl' }, '3. Sweep'),
      svg('text', { x: 538, y: 88, 'text-anchor': 'middle', class: 'lbl muted' }, 'Floating garbage'),
      svg('text', { x: 18, y: 134, class: 'lbl muted' }, 'C survives this cycle and is freed cleanly on the very next cycle.'),
    );
  } else if (id === 'yuasa') {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, 'Yuasa SATB Barrier: Shades Old Overwritten Slot on Delete'),
      svg('rect', { x: 18, y: 42, width: 288, height: 84, rx: 6, fill: '#eef4ff', stroke: '#1d4ed8' }),
      svg('text', { x: 32, y: 66, class: 'lbl cobalt' }, 'Yuasa: A.ref = null'),
      svg('text', { x: 32, y: 90, class: 'lbl mono' }, 'old = B (White) -> B = GREY'),
      svg('text', { x: 32, y: 112, class: 'lbl ok' }, 'Kept this cycle (snapshot)'),
      svg('rect', { x: 332, y: 42, width: 290, height: 84, rx: 6, fill: '#fff', stroke: '#9a948a' }),
      svg('text', { x: 346, y: 66, class: 'lbl' }, 'Dijkstra: A.ref = null'),
      svg('text', { x: 346, y: 90, class: 'lbl mono' }, 'target = null (nothing to shade)'),
      svg('text', { x: 346, y: 112, class: 'lbl muted' }, 'Dead B freed immediately'),
    );
  } else if (id === 'card-table') {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, '512-Byte Cards: 3 Dirty Cards = At Most 24 of 10,000 Old Objects Scanned'),
      svg('rect', { x: 18, y: 42, width: 136, height: 58, rx: 4, fill: '#fff', stroke: '#1d1b16' }),
      svg('text', { x: 86, y: 66, 'text-anchor': 'middle', class: 'lbl muted' }, 'Card 0: Clean'),
      svg('text', { x: 86, y: 86, 'text-anchor': 'middle', class: 'lbl ok' }, 'SKIPPED'),
      svg('rect', { x: 172, y: 42, width: 136, height: 58, rx: 4, fill: '#f6e6e6', stroke: '#8a1c1c', 'stroke-width': 2 }),
      svg('text', { x: 240, y: 66, 'text-anchor': 'middle', class: 'lbl bad' }, 'Card 1: DIRTY'),
      svg('text', { x: 240, y: 86, 'text-anchor': 'middle', class: 'lbl mono' }, '8 objs scanned'),
      svg('rect', { x: 326, y: 42, width: 136, height: 58, rx: 4, fill: '#fff', stroke: '#1d1b16' }),
      svg('text', { x: 394, y: 66, 'text-anchor': 'middle', class: 'lbl muted' }, 'Card 2: Clean'),
      svg('text', { x: 394, y: 86, 'text-anchor': 'middle', class: 'lbl ok' }, 'SKIPPED'),
      svg('rect', { x: 480, y: 42, width: 142, height: 58, rx: 4, fill: '#f6e6e6', stroke: '#8a1c1c', 'stroke-width': 2 }),
      svg('text', { x: 551, y: 66, 'text-anchor': 'middle', class: 'lbl bad' }, 'Card 3: DIRTY'),
      svg('text', { x: 551, y: 86, 'text-anchor': 'middle', class: 'lbl mono' }, '8 objs scanned'),
      svg('text', { x: 18, y: 132, class: 'lbl muted' }, 'addr(src) >> 9 finds the 512-byte card in 1 bitshift instruction.'),
    );
  } else if (id === 'copying') {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, 'Forwarding Pointer: A[B, B] Copies 32-Byte B Once'),
      svg('rect', { x: 18, y: 42, width: 274, height: 74, rx: 6, fill: '#fff', stroke: '#1d1b16' }),
      svg('text', { x: 32, y: 66, class: 'lbl' }, 'From-space (with garbage)'),
      svg('text', { x: 32, y: 92, class: 'lbl mono' }, '[A] [G1] [B->@32] [D]'),
      svg('line', { x1: 292, y1: 79, x2: 338, y2: 79, stroke: '#1a6b2f', 'stroke-width': 2.5 }),
      svg('rect', { x: 340, y: 42, width: 282, height: 74, rx: 6, fill: '#eef6ef', stroke: '#1a6b2f' }),
      svg('text', { x: 354, y: 66, class: 'lbl ok' }, 'To-space (compacted, 0 holes)'),
      svg('text', { x: 354, y: 92, class: 'lbl mono' }, '[A@0: 32,32] [B@32]'),
      svg('text', { x: 18, y: 142, class: 'lbl muted' }, '64 live bytes copied; G1 and D are never even touched.'),
    );
  } else {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, 'Pause Budget (0.1 ms = 2 objs/slice) vs. Barrier Safety'),
      svg('rect', { x: 18, y: 42, width: 290, height: 84, rx: 6, fill: '#fdf2f2', stroke: '#8a1c1c' }),
      svg('text', { x: 32, y: 66, class: 'lbl bad' }, '0.1 ms + Barrier OFF'),
      svg('text', { x: 32, y: 90, class: 'lbl mono' }, '20+ hostile mutator turns'),
      svg('text', { x: 32, y: 112, class: 'lbl bad' }, 'Live objects LOST every seed'),
      svg('rect', { x: 332, y: 42, width: 290, height: 84, rx: 6, fill: '#eef6ef', stroke: '#1a6b2f' }),
      svg('text', { x: 346, y: 66, class: 'lbl ok' }, '0.1 ms + Dijkstra / Yuasa'),
      svg('text', { x: 346, y: 90, class: 'lbl mono' }, 'Max pause 0.10 ms'),
      svg('text', { x: 346, y: 112, class: 'lbl ok' }, '0 lost objects across 40 seeds'),
    );
  }
  return pic;
}

// ---------- lesson & start-here rendering ----------
const main = document.getElementById('main'), nav = document.getElementById('nav');
const initialIdx = location.hash === '' || location.hash === '#start-here'
  ? -1
  : lessons.findIndex((l) => '#' + l.id === location.hash);
let current = initialIdx >= 0 ? initialIdx : -1;

function quiz(p, kind) {
  const box = el('div', { class: 'predict' }, [el('div', { class: 'q', html: p.q })]);
  const reveal = el('div', { class: 'reveal', html: p.reveal || p.why, hidden: '' });
  const opts = el('div', { class: 'options' });
  const buttons = p.options.map((o, i) => {
    const btn = el('button', { type: 'button', html: o, 'data-quiz': kind });
    btn.addEventListener('click', () => { buttons.forEach((x, j) => x.setAttribute('data-state', j === p.answer ? 'right' : j === i ? 'wrong' : 'none')); reveal.removeAttribute('hidden'); });
    return btn;
  });
  opts.append(...buttons); box.append(opts, reveal);
  return box;
}
function step(label, ...children) { return el('section', { class: 'step' }, [el('span', { class: 'label', text: label }), ...children]); }

function renderNav() {
  const startBtn = el('button', {
    type: 'button',
    text: startHere.navLabel,
    'aria-current': String(current === -1),
    onclick: () => { current = -1; render(); window.scrollTo(0, 0); },
  });
  const lessonBtns = lessons.map((x, i) => el('button', {
    type: 'button',
    text: x.navLabel,
    'aria-label': x.title,
    'aria-current': String(i === current),
    onclick: () => { current = i; render(); window.scrollTo(0, 0); },
  }));
  nav.replaceChildren(startBtn, ...lessonBtns);
}

function renderStartHere() {
  history.replaceState(null, '', '#start-here');

  // Part 1: What Is a Concurrent Garbage Collector & Where Does It Run Today?
  const archSvg = svg('svg', { viewBox: '0 0 640 150', role: 'img', 'aria-label': 'Application thread, write barrier, and concurrent tri-color garbage collector' });
  archSvg.append(
    svg('rect', { x: 16, y: 24, width: 174, height: 80, rx: 6, fill: '#fff', stroke: '#1d1b16', 'stroke-width': 2 }),
    svg('text', { x: 103, y: 56, 'text-anchor': 'middle', class: 'lbl' }, 'Your App (60 fps)'),
    svg('text', { x: 103, y: 80, 'text-anchor': 'middle', class: 'lbl muted' }, 'updates pointers'),
    svg('line', { x1: 190, y1: 64, x2: 226, y2: 64, stroke: '#1d1b16', 'stroke-width': 2 }),
    svg('rect', { x: 228, y: 24, width: 166, height: 80, rx: 6, fill: '#eef4ff', stroke: '#1d4ed8', 'stroke-width': 2 }),
    svg('text', { x: 311, y: 56, 'text-anchor': 'middle', class: 'lbl cobalt' }, 'Write Barrier'),
    svg('text', { x: 311, y: 80, 'text-anchor': 'middle', class: 'lbl muted' }, '2-line color guard'),
    svg('line', { x1: 394, y1: 64, x2: 430, y2: 64, stroke: '#1a6b2f', 'stroke-width': 2 }),
    svg('rect', { x: 432, y: 24, width: 192, height: 80, rx: 6, fill: '#eef6ef', stroke: '#1a6b2f', 'stroke-width': 2 }),
    svg('text', { x: 528, y: 56, 'text-anchor': 'middle', class: 'lbl ok' }, 'Background GC'),
    svg('text', { x: 528, y: 80, 'text-anchor': 'middle', class: 'lbl muted' }, 'White / Grey / Black'),
    svg('text', { x: 18, y: 136, class: 'lbl muted' }, 'Used in Go, Java (G1/ZGC), JavaScript (V8), and C# so memory frees without freezing apps.'),
  );

  const part1 = el('section', { class: 'primer-section' }, [
    el('span', { class: 'primer-kicker', text: 'Part 1 · What Is This System & Where Does It Run?' }),
    el('h3', { text: 'What a Concurrent Garbage Collector Actually Does' }),
    el('p', { html: 'When you write code in <strong>Go</strong>, <strong>Java</strong>, <strong>JavaScript (V8)</strong>, or <strong>C#</strong>, your app constantly creates temporary objects in memory—JSON payloads, UI nodes, request buffers—and drops them moments later. A <strong>garbage collector (GC)</strong> finds objects your code can no longer reach and frees their RAM automatically.' }),
    el('p', { html: 'A simple collector freezes your entire app (<strong>Stop-the-World</strong>) while scanning memory. On a live web server or 60 fps game, freezing for hundreds of milliseconds stalls user requests and drops frames. A <strong>concurrent</strong> collector marks unused memory in the background <em>while</em> your app keeps changing pointers—using a three-color tracker and tiny <strong>write barriers</strong> so it never deletes live objects.' }),
    archSvg,
  ]);

  // Part 2: Interactive Stop-the-World Freeze vs Concurrent Collector Visualizer
  let mode = 'stw';
  let liveMillions = 25;
  const pauseSvg = svg('svg', { viewBox: '0 0 640 155', role: 'img', 'aria-label': 'Stop-the-World freeze vs Concurrent collector frame timeline' });
  const pauseVerdict = el('div', { class: 'verdict-box' });

  const drawPause = () => {
    const stwMs = Math.round(liveMillions * 20 + (liveMillions / 0.8) * 5);
    const framesDropped = Math.max(1, Math.round(stwMs / 16.7));
    pauseSvg.replaceChildren();
    pauseSvg.append(
      svg('text', { x: 20, y: 24, class: 'lbl' }, mode === 'stw' ? `Stop-the-World Pause at ${liveMillions}M Live Objects: ${stwMs} ms Freeze` : `Concurrent Collector at ${liveMillions}M Live Objects: < 1 ms Slices`),
    );

    if (mode === 'stw') {
      const freezeW = Math.min(460, Math.max(90, Math.round((stwMs / 1200) * 460)));
      pauseSvg.append(
        svg('rect', { x: 20, y: 42, width: 60, height: 38, rx: 4, fill: '#eef6ef', stroke: '#1a6b2f' }),
        svg('text', { x: 50, y: 66, 'text-anchor': 'middle', class: 'lbl ok' }, 'Run'),
        svg('rect', { x: 84, y: 42, width: freezeW, height: 38, rx: 4, fill: '#f6e6e6', stroke: '#8a1c1c', 'stroke-width': 2 }),
        svg('text', { x: 84 + freezeW / 2, y: 66, 'text-anchor': 'middle', class: 'lbl bad' }, 'FROZEN'),
        svg('text', { x: 20, y: 108, class: 'lbl bad' }, `Stalled ${stwMs} ms (${framesDropped} video frames dropped) while marking & sweeping finish.`),
      );
      pauseVerdict.className = 'verdict-box danger';
      pauseVerdict.innerHTML = `<strong>APP STALLED (${stwMs} ms):</strong> Tracing <b>${liveMillions}M</b> live objects (~20 ns each) freezes the app for <b>${framesDropped}</b> consecutive 60 fps frames. Users see stutter and timed-out requests.`;
    } else {
      for (let k = 0; k < 10; k++) {
        const x = 20 + k * 60;
        pauseSvg.append(
          svg('rect', { x, y: 42, width: 48, height: 38, rx: 4, fill: '#eef6ef', stroke: '#1a6b2f' }),
          svg('text', { x: x + 24, y: 66, 'text-anchor': 'middle', class: 'lbl ok' }, '16ms'),
          svg('rect', { x: x + 49, y: 42, width: 7, height: 38, rx: 2, fill: '#1d4ed8' }),
        );
      }
      pauseSvg.append(
        svg('text', { x: 20, y: 112, class: 'lbl ok' }, 'Tiny < 1 ms GC slices + write barriers keep every 16.7 ms frame smooth.'),
      );
      pauseVerdict.className = 'verdict-box safe';
      pauseVerdict.innerHTML = `<strong>SMOOTH 60 FPS (< 1 ms pauses):</strong> Background marking runs alongside your app in tiny slices. Write barriers add ~2 instructions on pointer updates so live objects are never lost.`;
    }
  };

  const part2 = el('section', { class: 'primer-section' }, [
    el('span', { class: 'primer-kicker', text: 'Part 2 · Why Anyone Cares (Interactive Pause Visualizer)' }),
    el('h3', { text: 'Stop-the-World Pause Freeze vs. Concurrent Background Collector' }),
    el('div', { class: 'controls' }, [
      toggle('Collector Strategy', [['stw', 'Stop-the-World (Freezes App)'], ['concurrent', 'Concurrent + Write Barrier (Smooth)']], mode, (v) => { mode = v; drawPause(); }),
      slider('Live Objects Kept in Memory (millions)', 5, 50, 5, liveMillions, (v) => { liveMillions = v; drawPause(); }, (v) => `${v}M`),
    ]),
    pauseSvg,
    pauseVerdict,
  ]);
  drawPause();

  // Part 3: Visual Glossary of 4 Building Blocks
  const part3 = el('section', { class: 'primer-section' }, [
    el('span', { class: 'primer-kicker', text: 'Part 3 · Plain-English Visual Glossary' }),
    el('h3', { text: 'The 4 Building Blocks of Modern Garbage Collection' }),
    el('div', { class: 'primer-grid' }, startHere.glossary.map((g) =>
      el('div', { class: `primer-card ${g.cls}`, html: `<strong>${g.title}</strong>${g.desc}` }),
    )),
  ]);

  // Part 4: Roadmap + Start Lesson 1 CTA
  const part4 = el('section', { class: 'primer-section' }, [
    el('span', { class: 'primer-kicker', text: 'Your 9-Lesson Roadmap' }),
    el('h3', { text: 'What You Will Build Across Three Acts' }),
    el('div', { class: 'primer-grid three' }, startHere.acts.map((a) =>
      el('div', { class: 'primer-card info', html: `<strong>${a.kicker}</strong><p><b>${a.title}</b></p><p>${a.desc}</p>` }),
    )),
    el('div', { class: 'cta-row' }, [
      el('button', {
        type: 'button',
        class: 'cta-btn',
        text: 'Start Lesson 1: Trigger the Lost-Object Bug →',
        onclick: () => { current = 0; render(); window.scrollTo(0, 0); },
      }),
    ]),
  ]);

  main.replaceChildren(el('article', {}, [
    el('span', { class: 'act-kicker', text: 'Start Here · 3-Minute Visual Primer' }),
    el('h2', { text: startHere.title }),
    el('p', { class: 'lesson-subtitle', text: startHere.subtitle }),
    part1,
    part2,
    part3,
    part4,
  ]));
}

function renderLesson() {
  const l = lessons[current];
  history.replaceState(null, '', '#' + l.id);
  const labRoot = el('div', { class: 'lab' });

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

  const art = el('article', {}, [
    el('span', { class: 'act-kicker', text: l.act }),
    el('h2', { text: l.title }),
    el('p', { class: 'lesson-subtitle', text: l.subtitle }),
    step('1 · The Big Idea', el('div', { class: 'teach-prose', html: l.hook + l.teach })),
    step('2 · Worked Step-by-Step Example', workedCard),
    step('3 · Hands-On Lab: See It Live', tryBox, el('p', { html: l.labIntro }), labRoot),
    step('4 · Check Your Understanding', quiz(l.predict, 'predict')),
    step('5 · The Code That Matters', el('pre', { text: l.code.join('\n') }), ...(l.codeNote ? [el('p', { class: 'note', html: l.codeNote })] : []), codeWalk, el('p', { class: 'note', html: l.flip })),
    step('6 · Apply It to a Fresh Case', quiz(l.transfer, 'transfer'), takeawayBox),
    el('div', { class: 'pager' }, [
      el('button', { type: 'button', text: current === 0 ? '← Back to Start Here' : '← Previous lesson', onclick: () => { current--; render(); window.scrollTo(0, 0); } }),
      el('button', { type: 'button', text: 'Next lesson →', ...(current === lessons.length - 1 ? { disabled: '' } : {}), onclick: () => { current++; render(); window.scrollTo(0, 0); } }),
    ]),
  ]);
  main.replaceChildren(art);
  labs[l.lab](labRoot);
}

function render() {
  renderNav();
  if (current === -1) renderStartHere();
  else renderLesson();
}
render();
