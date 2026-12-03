// course.js — renders the lessons and wires up every live control. No inline styles, no inline handlers.
import { Heap, Marker, sweep, invariants, barrierWrite, lostObjectScenario, deleteDuringMarkScenario, insertThenDeleteScenario,
  RefCountHeap, stwPause, buildRandomHeap, GenHeap, copyCollect, stress, WHITE, GREY, BLACK } from './gc-engine.js';
import { lessons } from './lessons.js';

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

// ---------- lesson rendering ----------
const main = document.getElementById('main'), nav = document.getElementById('nav');
let current = Math.max(0, lessons.findIndex((l) => '#' + l.id === location.hash));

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

function render() {
  const l = lessons[current];
  history.replaceState(null, '', '#' + l.id);
  nav.replaceChildren(...lessons.map((x, i) => el('button', { type: 'button', text: String(i + 1), 'aria-label': x.title, 'aria-current': String(i === current), onclick: () => { current = i; render(); window.scrollTo(0, 0); } })));
  const labRoot = el('div', { class: 'lab' });
  const art = el('article', {}, [
    el('h2', { text: l.title }),
    el('div', { html: l.hook }),
    step('Predict first', quiz(l.predict, 'predict')),
    step('Lab', el('p', { html: l.labIntro }), labRoot),
    step('The code that matters', ...(l.codeNote ? [el('p', { class: 'note', html: l.codeNote })] : []), el('pre', { text: l.code.join('\n') })),
    step('Flip it', el('p', { html: l.flip })),
    step('Transfer check', quiz(l.transfer, 'transfer')),
    el('div', { class: 'pager' }, [
      el('button', { type: 'button', text: 'Previous lesson', ...(current === 0 ? { disabled: '' } : {}), onclick: () => { current--; render(); window.scrollTo(0, 0); } }),
      el('button', { type: 'button', text: 'Next lesson', ...(current === lessons.length - 1 ? { disabled: '' } : {}), onclick: () => { current++; render(); window.scrollTo(0, 0); } }),
    ]),
  ]);
  main.replaceChildren(art);
  labs[l.lab](labRoot);
}
render();
