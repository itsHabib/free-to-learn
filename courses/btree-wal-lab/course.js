// course.js — renders Start Here primer + 9 teaching-first lessons and wires up every live control.
// Strict CSP safe: zero inline styles, zero inline handlers, zero fetch/eval.
import * as B from './btree-engine.js';
import { Db, tornSplitDemo } from './wal-engine.js';
import { startHere, lessons } from './lessons.js';

const $ = (sel, root = document) => root.querySelector(sel);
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
const svg = (tag, attrs = {}, text) => { const n = document.createElementNS(svgNS, tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); if (text != null) n.textContent = text; return n; };
const btn = (text, onclick, cls = 'classic-button') => el('button', { type: 'button', class: cls, text, onclick });
function toggle(options, value, onchange) {
  const wrap = el('div', { class: 'toggle', role: 'group' });
  const buttons = options.map(([v, text]) => el('button', { type: 'button', text, 'aria-pressed': String(v === value), onclick: (ev) => { for (const other of buttons) other.setAttribute('aria-pressed', 'false'); ev.currentTarget.setAttribute('aria-pressed', 'true'); onchange(v); } }));
  buttons.forEach((b) => wrap.append(b));
  return wrap;
}
const labelled = (text, node) => el('div', {}, [el('span', { text }), el('br'), node]);

// ---------- page cards ----------
function pageCard(d, opts = {}) {
  const card = el('div', { class: 'page' + (d.status !== 'ok' ? ' bad' : '') + (opts.cache ? ' cache' : '') });
  card.append(el('h4', { text: `${opts.cache ? 'OS cache · ' : ''}page ${d.id}${d.type ? ' · ' + d.type : ''}` }));
  if (d.status === 'uninitialized') { card.append(el('div', { class: 'meta', text: 'never written: all zeros' })); card.append(el('div', { class: 'keys' }, [el('span', { class: 'gone', text: opts.expected ? 'expected ' + opts.expected.join(', ') : '—' })])); return card; }
  if (d.status === 'torn') card.append(el('div', { class: 'meta', text: 'checksum mismatch: TORN' }));
  card.append(el('div', { class: 'meta', text: opts.hideLsn ? `free ${d.free} B` : `pageLSN ${d.lsn} · free ${d.free} B` }));
  const keys = el('div', { class: 'keys' });
  for (const c of d.cells) keys.append(el('span', { text: d.type === 'leaf' ? `${c.key}` : (c.key === 0 ? `→p${c.child}` : `${c.key}→p${c.child}`), class: opts.highlight?.includes(c.key) ? 'new' : '' }));
  if (!d.cells.length) keys.append(el('span', { text: 'empty' }));
  card.append(keys);
  return card;
}
function pagesView(db, ids, opts = {}) {
  const wrap = el('div', { class: 'pages' });
  for (const id of ids) wrap.append(pageCard(db.tree.describe(id), opts));
  return wrap;
}
function logView(wal, opts = {}) {
  const box = el('div', { class: 'log' });
  if (!wal.records.length) box.append(el('div', { class: 'rec', html: '<span>—</span><span>log is empty</span>' }));
  for (const r of wal.records) {
    const cls = ['rec']; if (r.lsn <= wal.flushedLSN) cls.push('flushed'); if (opts.lost?.includes(r.lsn)) cls.push('lost'); if (r.type === 'clr') cls.push('clr'); if (r.type.startsWith('ckpt')) cls.push('ckpt'); if (opts.cutBefore && r.lsn < opts.cutBefore) cls.push('cut');
    let text = `${r.txid} ${r.type}`;
    if (r.type === 'update') text += ` p${r.pageId} key ${r.key}: ${r.before ?? '∅'} → ${r.after}`;
    if (r.type === 'clr') text += ` p${r.pageId} key ${r.key} := ${r.after ?? '∅'}, undoNext ${r.undoNextLSN}`;
    if (r.type === 'split' || r.type === 'fpw') text += ` p${r.pageId} full image`;
    if (r.type === 'ckpt-end') text += ` att ${JSON.stringify(Object.keys(r.att))} dpt ${JSON.stringify(r.dpt)}`;
    if (r.type === 'root') text += ` = p${r.rootId}`;
    box.append(el('div', { class: cls.join(' '), html: `<span>${r.lsn}</span><span>${text}</span>` }));
  }
  box.append(el('div', { class: 'rec', html: `<span></span><span>durable to LSN <b>${wal.flushedLSN}</b></span>` }));
  return box;
}
const tag = (text, kind = '') => el('span', { class: 'tag ' + kind, text });

// ---------- interactives ----------
const interactives = {
  torn(root) {
    let wal = false;
    const out = el('div'); const summary = el('p', { class: 'summary' });
    const show = () => {
      out.innerHTML = '';
      const d = tornSplitDemo({ wal });
      out.append(el('p', { class: 'flip', html: `Before: one leaf, keys <b>${d.before.keys.join(', ')}</b>. Insert 50 → split: left ${d.res.leftKeys.join(',')} · right ${d.res.rightKeys.join(',')} · new parent (page ${d.db.tree.rootId}).` }));
      out.append(el('p', { class: 'flip', html: 'All three write() calls returned 0. The OS flushed the parent and the old leaf. Power lost. The disk now holds:' }));
      out.append(pagesView(d.db, d.pages.map((p) => p.id), { expected: d.res.rightKeys, hideLsn: true }));
      const lost = d.readKeys.filter((r) => r.status !== 'ok').map((r) => r.key);
      summary.innerHTML = '';
      summary.append(wal ? tag('log on: recovered', 'ok') : tag('log off', 'bad'), ' ', lost.length ? `Reading keys 40 and 50 follows the parent to page ${d.res.rightId}, which is zeros. ${lost.length} of 5 keys gone.` : 'All 5 keys read back. Recovery restored page ' + d.res.rightId + ' from the full image in the log, then replayed the insert of 50.');
      if (wal) out.append(el('p', { class: 'flip', text: 'Log records (green = durable before the crash):' }), logView(d.db.wal));
    };
    root.append(el('div', { class: 'controls' }, [labelled('Write-ahead log', toggle([[false, 'Log OFF'], [true, 'Log ON']], false, (v) => { wal = v; if (out.childElementCount) show(); })), el('div', { class: 'row-buttons' }, [btn('⚡ Pull power mid-split', show)])]), summary, out);
  },

  slotted(root) {
    let valSize = 100; let page = B.newPage(B.LEAF, 1); let next = 1;
    const diagram = svg('svg', { class: 'layout', viewBox: '0 0 400 120', role: 'img', 'aria-label': 'Byte layout of one 4 KB page' });
    const readout = el('div', { class: 'readout' }); const status = el('p', { class: 'summary' });
    const draw = () => {
      diagram.innerHTML = '';
      const X = (b) => 10 + (b / B.PAGE_SIZE) * 380;
      diagram.append(svg('rect', { x: 10, y: 30, width: 380, height: 40, fill: '#fff', stroke: '#000080' }));
      diagram.append(svg('rect', { x: X(0), y: 30, width: X(B.HEADER) - X(0), height: 40, fill: '#000080' }));
      diagram.append(svg('rect', { x: X(B.HEADER), y: 30, width: X(B.slotEnd(page)) - X(B.HEADER), height: 40, fill: '#c58a00' }));
      for (const c of B.cells(page)) diagram.append(svg('rect', { x: X(c.off), y: 30, width: Math.max(1, X(c.off + c.size) - X(c.off)), height: 40, fill: '#b7c0da', stroke: '#fff', 'stroke-width': .5 }));
      diagram.append(svg('text', { x: 10, y: 20, 'font-size': 12 }, 'header'));
      diagram.append(svg('text', { x: X(B.HEADER) + 2, y: 90, 'font-size': 12, fill: '#8a5a00' }, 'slots →'));
      diagram.append(svg('text', { x: 300, y: 90, 'font-size': 12, 'text-anchor': 'end' }, '← cells'));
      diagram.append(svg('text', { x: 390, y: 20, 'font-size': 12, 'text-anchor': 'end' }, 'byte 4096'));
      const holes = B.PAGE_SIZE - B.cellStart(page) - B.cells(page).reduce((s, c) => s + c.size, 0);
      readout.innerHTML = `cells: <b class="big">${B.cellCount(page)}</b> free gap: <b>${B.freeSpace(page)} B</b> (slots end ${B.slotEnd(page)}, cells start ${B.cellStart(page)})<br>holes from deletes: <b>${holes} B</b>`;
    };
    const add = () => { const ok = B.pageInsert(page, next, 'x'.repeat(valSize)); status.innerHTML = ''; status.append(ok ? tag('inserted key ' + next, 'ok') : tag('refused: page full', 'bad'), ok ? '' : ` needs ${6 + valSize + 2} B, gap is ${B.freeSpace(page)} B`); if (ok) next++; draw(); };
    root.append(el('div', { class: 'lab-row' }, [diagram, el('div', { class: 'controls' }, [
      labelled('Value size per cell', toggle([[20, '20 B'], [100, '100 B'], [500, '500 B']], 100, (v) => { valSize = v; })),
      el('div', { class: 'row-buttons' }, [btn('Insert one cell', add), btn('Fill until refused', () => { let n = 0; while (B.pageInsert(page, next, 'x'.repeat(valSize))) { next++; n++; } status.innerHTML = ''; status.append(tag(`${n} inserted, then refused`, 'warn')); draw(); }), btn('Delete lowest key', () => { const c = B.cells(page)[0]; if (c) { B.pageDelete(page, c.key); status.innerHTML = ''; status.append(tag(`deleted key ${c.key}: slot gone, ${c.size} bytes stay as a hole`, 'warn')); } draw(); }), btn('Compact', () => { B.compact(page); status.innerHTML = ''; status.append(tag('compacted: holes became free gap', 'ok')); draw(); }), btn('Reset page', () => { page = B.newPage(B.LEAF, 1); next = 1; status.innerHTML = ''; draw(); })]),
      readout,
    ])]), status);
    draw();
  },

  btree(root) {
    let maxCells = 4; let pager, tree, next;
    const out = el('div'); const readout = el('div', { class: 'readout' }); const scan = el('p', { class: 'summary' });
    const reset = () => { pager = new B.Pager(); tree = new B.BTree(pager, { maxCells }); next = 1; scan.textContent = ''; draw(); };
    const draw = (hl = []) => {
      out.innerHTML = '';
      const levels = []; let ids = [tree.rootId];
      while (ids.length) { levels.push(ids); const nextIds = []; for (const id of ids) { const d = tree.describe(id); if (d.type === 'internal') nextIds.push(...d.children); } ids = nextIds; }
      levels.forEach((lv, i) => { out.append(el('p', { class: 'flip', text: i === 0 ? 'root' : i === levels.length - 1 ? 'leaves (values live only here, linked left to right)' : 'internal' })); out.append(pagesView({ tree }, lv, { highlight: hl, hideLsn: true })); });
      readout.innerHTML = `keys: <b>${next - 1}</b> · height: <b class="big">${tree.height()}</b> max entries per page: ${maxCells}`;
    };
    const insert = (n) => { let last = null; for (let i = 0; i < n; i++) { last = tree.insert(next, 'v' + next); next++; } draw(last?.split ? [last.separator] : []); scan.innerHTML = ''; if (last?.split) scan.append(tag('split', 'warn'), ` leaf page ${last.leftId} kept ${last.leftKeys.join(',')}; new page ${last.rightId} took ${last.rightKeys.join(',')}; separator ${last.separator} went up.`); };
    root.append(el('div', { class: 'controls' }, [
      labelled('Max entries per page (fanout)', toggle([[3, '3'], [4, '4'], [8, '8']], 4, (v) => { maxCells = v; reset(); })),
      el('div', { class: 'row-buttons' }, [btn('Insert next key', () => insert(1)), btn('Insert 5', () => insert(5)), btn('Range scan 3…9', () => { const r = tree.range(3, 9); const leaves = new Set(); let { leaf } = tree.findLeaf(3); while (leaf) { leaves.add(B.pageId(leaf)); if (B.cells(leaf).some((c) => c.key > 9) || !B.rightSibling(leaf)) break; leaf = tree.page(B.rightSibling(leaf)); } scan.innerHTML = ''; scan.append(tag('scan', 'ok'), ` found ${r.map((c) => c.key).join(', ') || 'nothing'} by walking ${leaves.size} leaf page(s) via sibling links; never climbed back up.`); }), btn('Reset', reset)]),
      readout,
    ]), scan, out);
    reset();
  },

  walrule(root) {
    let enforce = true; const out = el('div'); const summary = el('p', { class: 'summary' });
    const run = () => {
      out.innerHTML = ''; summary.innerHTML = '';
      const db = new Db({ walRule: enforce, maxCells: 8 });
      const t = db.begin(); db.put(t, 1, 'a'); db.put(t, 2, 'b'); db.commit(t); db.flushAll(); db.logRoot(); db.wal.flush();
      const t2 = db.begin(); db.put(t2, 3, 'c'); db.put(t2, 4, 'd'); // LSN 5, 6 are not flushed; the log is durable to 4
      const leaf = db.tree.pages.get(1);
      const before = logView(db.wal);
      try {
        db.pager.write(leaf); db.pager.fsync();
        summary.append(tag('page written ahead of the log', 'bad'), ` pageLSN ${B.pageLSN(leaf)} reached disk while the log is durable only to ${db.wal.flushedLSN}.`);
        db.crash();
        out.append(el('p', { class: 'flip', text: 'After the crash, the log is cut at the durable point. The page on disk holds keys 3 and 4 that no surviving record describes:' }), pagesView(db, [1]), logView(db.wal));
        const tr = db.recover();
        out.append(el('p', { class: 'summary', html: `Recovery found ${tr.analysis.att && Object.keys(tr.analysis.att).length} open transaction(s) in the log, so it had nothing to undo. Keys 3 and 4 stay on disk forever, uncommitted: <b>silent corruption</b>.` }));
      } catch (e) {
        summary.append(tag('refused', 'ok'), ' ' + e.message);
        db.wal.flush(); db.pager.write(leaf); db.pager.fsync();
        out.append(el('p', { class: 'flip', text: 'Log before the attempt (records past the durable line are not on disk yet):' }), before, el('p', { class: 'flip', html: `The engine flushes the log first. Now it is durable to <b>${db.wal.flushedLSN}</b>, so the page with pageLSN ${B.pageLSN(leaf)} is written: disk page 1 holds keys <b>${B.cells(db.pager.read(1).page).map((c) => c.key).join(', ')}</b>.` }), logView(db.wal));
      }
    };
    root.append(el('div', { class: 'controls' }, [labelled('WAL-before-data rule', toggle([[true, 'Enforced'], [false, 'Off']], true, (v) => { enforce = v; })), el('div', { class: 'row-buttons' }, [btn('Write the page before its log records are durable', run)])]), summary, out);
  },

  policy(root) {
    let force = false, steal = true; const out = el('div'); const summary = el('p', { class: 'summary' });
    const run = () => {
      out.innerHTML = ''; summary.innerHTML = '';
      const db = new Db({ force, steal, maxCells: 16 });
      const t1 = db.begin(); for (let k = 1; k <= 3; k++) db.put(t1, k, 'a' + k);
      const t2 = db.begin(); db.put(t2, 100, 'open');
      let stealNote = '';
      try { db.flushPage(1); stealNote = `Steal on: page 1 flushed while T2 is open (holds T2's key 100).`; } catch (e) { stealNote = `No-steal: ${e.message}.`; }
      const w0 = db.pager.stats.diskWrites, f0 = db.pager.stats.fsyncs;
      db.commit(t1);
      const cost = `commit(T1) cost: ${db.pager.stats.fsyncs - f0} page fsync(s), ${db.pager.stats.diskWrites - w0} page write(s), plus 1 log flush.${db.skipped?.length ? ` Page ${db.skipped.join(', ')} could not be forced: no-steal, and T2 still holds it.` : ''}`;
      db.logRoot(); db.wal.flush();
      db.crash();
      const tr = db.recover();
      const redone = tr.redo.filter((r) => r.action.startsWith('redo')).length, undone = tr.undo.filter((r) => r.action.startsWith('undo')).length;
      summary.append(tag(`force ${force ? 'on' : 'off'} · steal ${steal ? 'on' : 'off'}`), ' ' + cost);
      out.append(el('p', { class: 'flip', text: stealNote }), el('p', { class: 'flip', html: `Crash, then recovery: <b>${redone}</b> record(s) redone (committed work missing from disk), <b>${undone}</b> update(s) undone (uncommitted work on disk).` }), el('p', { class: 'flip', html: `Read back: key 1 = ${db.get(1).val ?? 'absent'}, key 100 = ${db.get(100).val ?? 'absent'}` }));
    };
    root.append(el('div', { class: 'controls' }, [labelled('Force (flush all dirty pages at commit)', toggle([[false, 'No-force'], [true, 'Force']], false, (v) => { force = v; })), labelled('Steal (flush pages of open transactions)', toggle([[true, 'Steal'], [false, 'No-steal']], true, (v) => { steal = v; })), el('div', { class: 'row-buttons' }, [btn('Commit T1, leave T2 open, crash, recover', run)])]), summary, out);
  },

  checkpoint(root) {
    const db = new Db({ maxCells: 16 }); let t1 = db.begin(); db.put(t1, 1, 'a'); db.commit(t1);
    let straggler = db.begin(); db.put(straggler, 2, 'b');
    let t3 = db.begin(); db.put(t3, 3, 'c'); db.commit(t3);
    const out = el('div'); const readout = el('div', { class: 'readout' });
    const draw = () => { out.innerHTML = ''; const cut = db.truncatePoint(); readout.innerHTML = `dirty pages (recLSN): <b>${JSON.stringify(Object.fromEntries(db.dirty))}</b><br>open transactions (first LSN): <b>${JSON.stringify(Object.fromEntries([...db.active].map(([k, v]) => [k, v.firstLSN])))}</b><br>checkpoint at: <b>${db.master ?? 'none'}</b><br>log may be cut before LSN: <b class="big">${Number.isFinite(cut) ? cut : '—'}</b>`; out.append(logView(db.wal, { cutBefore: Number.isFinite(cut) ? cut : 0 })); };
    root.append(el('div', { class: 'controls' }, [el('div', { class: 'row-buttons' }, [btn('Take fuzzy checkpoint', () => { db.checkpoint(); draw(); }), btn('Flush dirty page 1', () => { db.flushAll(); draw(); }), btn('Commit the straggler', () => { if (db.active.has(straggler)) db.commit(straggler); draw(); }), btn('Cut the log', () => { db.truncateLog(); draw(); }), btn('New transaction', () => { const t = db.begin(); db.put(t, 10 + db.wal.nextLSN, 'z'); db.commit(t); draw(); })]), readout]), out);
    draw();
  },

  redo(root) {
    let flushIds = 'none'; const out = el('div'); const summary = el('p', { class: 'summary' });
    const run = (twice) => {
      out.innerHTML = ''; summary.innerHTML = '';
      const db = new Db({ maxCells: 3 });
      const t = db.begin(); for (const k of [10, 20, 30, 40, 50]) db.put(t, k, 'r' + k); db.commit(t); db.logRoot(); db.wal.flush();
      const ids = [...db.tree.pages.keys()];
      const flushed = flushIds === 'none' ? [] : flushIds === 'half' ? ids.filter((_, i) => i % 2 === 0) : ids;
      db.partialFlush(flushed);
      db.crash();
      out.append(el('p', { class: 'flip', text: `Disk after crash (flushed pages ${flushed.join(', ') || 'none'}):` }), pagesView(db, ids));
      const tr = db.recover();
      const list = el('ol', { class: 'steps' }); for (const r of tr.redo) list.append(el('li', { text: `LSN ${r.lsn} page ${r.pageId}: ${r.action}` }));
      out.append(el('p', { class: 'flip', html: `Analysis: redo starts at LSN <b>${tr.analysis.redoFrom}</b>, dirty page table ${JSON.stringify(tr.analysis.dpt)}.` }), list);
      if (twice) { const tr2 = db.recover(); const applied = tr2.redo.filter((r) => r.action.startsWith('redo') || r.action.startsWith('restore')).length; out.append(el('p', { class: 'summary', html: `Second recovery run: <b>${applied}</b> records applied; every one skipped by the pageLSN check.` })); }
      out.append(el('p', { class: 'flip', text: 'After recovery:' }), pagesView(db, ids));
      const ok = [10, 20, 30, 40, 50].every((k) => db.get(k).status === 'ok');
      summary.append(ok ? tag('all 5 keys read back', 'ok') : tag('keys missing', 'bad'));
    };
    root.append(el('div', { class: 'controls' }, [labelled('Pages that reached disk before the crash', toggle([['none', 'None'], ['half', 'Every other'], ['all', 'All']], 'none', (v) => { flushIds = v; })), el('div', { class: 'row-buttons' }, [btn('Crash and recover', () => run(false)), btn('Crash, recover, recover again', () => run(true))])]), summary, out);
  },

  undo(root) {
    let steps = 2; const out = el('div'); const summary = el('p', { class: 'summary' });
    const run = () => {
      out.innerHTML = ''; summary.innerHTML = '';
      const db = new Db({ maxCells: 16 });
      const t0 = db.begin(); db.put(t0, 1, 'old1'); db.put(t0, 2, 'old2'); db.commit(t0); db.flushAll(); db.logRoot(); db.wal.flush();
      const loser = db.begin(); db.put(loser, 1, 'NEW1'); db.put(loser, 2, 'NEW2'); db.put(loser, 3, 'NEW3');
      db.wal.flush(); db.tree.writeAll(); db.pager.fsync(); // steal: all of the loser's work is on disk
      db.crash();
      out.append(el('p', { class: 'flip', text: 'Disk at crash: the loser T2 never committed, yet its three values are on the page.' }), pagesView(db, [1]));
      const tr1 = db.recover({ crashAfterUndoSteps: steps });
      const l1 = el('ol', { class: 'steps' }); for (const u of tr1.undo) l1.append(el('li', { text: `${u.txid}: ${u.action}` })); if (tr1.crashedDuringUndo) l1.append(el('li', { class: 'now', text: '⚡ power lost during undo' }));
      out.append(el('p', { class: 'flip', text: 'First recovery:' }), l1);
      let clrs = db.wal.records.filter((r) => r.type === 'clr').length;
      if (tr1.crashedDuringUndo) {
        const tr2 = db.recover();
        const l2 = el('ol', { class: 'steps' }); for (const r of tr2.redo.filter((r) => r.action.startsWith('redo clr'))) l2.append(el('li', { text: `redo: LSN ${r.lsn} ${r.action}` })); for (const u of tr2.undo) l2.append(el('li', { text: `${u.txid}: ${u.action}` }));
        out.append(el('p', { class: 'flip', text: 'Second recovery:' }), l2);
        clrs = db.wal.records.filter((r) => r.type === 'clr').length;
      }
      out.append(el('p', { class: 'flip', text: 'Page after recovery:' }), pagesView(db, [1]), logView(db.wal));
      const good = db.get(1).val === 'old1' && db.get(2).val === 'old2' && db.get(3).status === 'missing';
      summary.append(good ? tag('loser fully undone, exactly once', 'ok') : tag('wrong state', 'bad'), ` ${clrs} compensation records in total for 3 updates.`);
    };
    root.append(el('div', { class: 'controls' }, [labelled('Undo steps before the second crash', toggle([[1, '1'], [2, '2'], [0, 'no second crash']], 2, (v) => { steps = v; })), el('div', { class: 'row-buttons' }, [btn('Crash, recover, crash during undo, recover', run)])]), summary, out);
  },

  capstone(root) {
    let committer = 'A', tearTarget = 'leaf', checksums = true; const out = el('div'); const summary = el('p', { class: 'summary' });
    const run = () => {
      out.innerHTML = ''; summary.innerHTML = '';
      const db = new Db({ maxCells: 4, fullPageWrites: true });
      const t0 = db.begin(); for (const k of [10, 20, 30]) db.put(t0, k, 'base' + k); db.commit(t0); db.flushAll(); db.logRoot(); db.checkpoint();
      const A = db.begin(), Bt = db.begin();
      db.put(A, 15, 'A15'); db.put(Bt, 25, 'B25'); db.put(A, 40, 'A40'); db.put(Bt, 50, 'B50');
      const winner = committer === 'A' ? A : Bt; db.commit(winner); db.logRoot(); db.wal.flush();
      const ids = [...db.tree.pages.keys()];
      const leafIds = ids.filter((id) => B.pageType(db.tree.pages.get(id)) === B.LEAF);
      const tearId = tearTarget === 'leaf' ? leafIds[leafIds.length - 1] : db.tree.rootId;
      db.tree.writeAll(); db.pager.tornNext = true; db.pager.fsync([tearId]); db.pager.fsync();
      db.crash();
      const diskStatus = ids.map((id) => ({ id, status: db.pager.read(id).status }));
      out.append(el('p', { class: 'flip', html: `Disk at crash: page ${tearId} tore. Checksum check says: <b>${diskStatus.find((d) => d.id === tearId).status}</b>.` }), pagesView(db, ids));
      if (!checksums) { for (const [id, p] of db.pager.disk) B.stamp(p); }
      const tr = db.recover();
      const restored = tr.redo.filter((r) => r.action.startsWith('restore')).length, redone = tr.redo.filter((r) => r.action.startsWith('redo')).length, undone = tr.undo.filter((r) => r.action.startsWith('undo')).length;
      out.append(el('p', { class: 'flip', html: `Recovery: <b>${restored}</b> torn/missing page(s) restored from full images, <b>${redone}</b> records redone, <b>${undone}</b> loser update(s) undone with CLRs.` }), el('p', { class: 'flip', text: 'After recovery:' }), pagesView(db, ids), logView(db.wal));
      const winKeys = committer === 'A' ? [15, 40] : [25, 50], loseKeys = committer === 'A' ? [25, 50] : [15, 40];
      const checks = [
        ['base rows 10, 20, 30 readable', [10, 20, 30].every((k) => db.get(k).val === 'base' + k)],
        [`committed ${committer} rows ${winKeys.join(', ')} readable`, winKeys.every((k) => db.get(k).status === 'ok')],
        [`loser rows ${loseKeys.join(', ')} absent`, loseKeys.every((k) => db.get(k).status === 'missing')],
        ['every leaf well-formed: slots point inside the cell area, keys sorted', [...db.tree.pages.values()].filter((p) => B.pageType(p) === B.LEAF).every(B.wellFormed)],
        ['range scan 10…50 in order', (() => { const r = db.tree.range(10, 50).map((c) => c.key); return r.every((k, i) => i === 0 || k > r[i - 1]); })()],
      ];
      const list = el('ul', { class: 'steps' }); for (const [name, ok] of checks) list.append(el('li', {}, [tag(ok ? 'pass' : 'FAIL', ok ? 'ok' : 'bad'), ' ' + name]));
      out.append(list);
      summary.append(checks.every((c) => c[1]) ? tag('full recovery verified', 'ok') : tag(checksums ? 'verification failed' : 'checksums off: corruption went unnoticed', 'bad'));
    };
    root.append(el('div', { class: 'controls' }, [labelled('Which transaction commits', toggle([['A', 'A commits'], ['B', 'B commits']], 'A', (v) => { committer = v; })), labelled('Which page tears', toggle([['leaf', 'A leaf'], ['root', 'The root']], 'leaf', (v) => { tearTarget = v; })), labelled('Checksums', toggle([[true, 'On'], [false, 'Off']], true, (v) => { checksums = v; })), el('div', { class: 'row-buttons' }, [btn('⚡ Run the crash lab', run)])]), summary, out);
  },
};

// ---------- worked example SVG diagrams ----------
function workedDiagram(id) {
  const pic = svg('svg', { viewBox: '0 0 640 160', role: 'img', 'aria-label': `Worked example diagram for lesson ${id}` });
  if (id === 1) {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, 'Power Cut Mid-Split: Parent Reaches Disk Before Page #2'),
      svg('rect', { x: 18, y: 40, width: 175, height: 64, rx: 6, fill: '#eef4ff', stroke: '#1d4ed8', 'stroke-width': 1.5 }),
      svg('text', { x: 105, y: 65, 'text-anchor': 'middle', class: 'lbl mono' }, 'Page #0 (Parent)'),
      svg('text', { x: 105, y: 88, 'text-anchor': 'middle', class: 'lbl muted' }, '40 -> Page #2 (flushed)'),
      svg('line', { x1: 193, y1: 72, x2: 235, y2: 72, stroke: '#800000', 'stroke-width': 2 }),
      svg('rect', { x: 237, y: 40, width: 180, height: 64, rx: 6, fill: '#fdf2f2', stroke: '#800000', 'stroke-width': 1.5 }),
      svg('text', { x: 327, y: 65, 'text-anchor': 'middle', class: 'lbl bad' }, 'Page #2 (No WAL)'),
      svg('text', { x: 327, y: 88, 'text-anchor': 'middle', class: 'lbl bad' }, 'ALL ZEROS (40,50 lost)'),
      svg('rect', { x: 438, y: 40, width: 184, height: 64, rx: 6, fill: '#eef6ef', stroke: '#1a6b2f', 'stroke-width': 1.5 }),
      svg('text', { x: 530, y: 65, 'text-anchor': 'middle', class: 'lbl ok' }, 'Page #2 (With WAL)'),
      svg('text', { x: 530, y: 88, 'text-anchor': 'middle', class: 'lbl ok' }, 'Rebuilt [40, 50]'),
      svg('text', { x: 18, y: 138, class: 'lbl muted' }, 'write() returning 0 only buffers in RAM; the WAL writes the recovery receipt first.'),
    );
  } else if (id === 2) {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, 'Inside One 4,096-Byte Slotted Page (37 × 108 B = 3,996 B)'),
      svg('rect', { x: 18, y: 44, width: 60, height: 48, fill: '#000080' }),
      svg('text', { x: 48, y: 73, 'text-anchor': 'middle', class: 'lbl', fill: '#fff' }, '32 B'),
      svg('rect', { x: 78, y: 44, width: 92, height: 48, fill: '#c58a00' }),
      svg('text', { x: 124, y: 73, 'text-anchor': 'middle', class: 'lbl', fill: '#fff' }, 'slots →'),
      svg('rect', { x: 170, y: 44, width: 58, height: 48, fill: '#fff', stroke: '#1b1b1b' }),
      svg('text', { x: 199, y: 73, 'text-anchor': 'middle', class: 'lbl bad' }, '68 B'),
      svg('rect', { x: 228, y: 44, width: 394, height: 48, fill: '#dbeafe', stroke: '#1d4ed8' }),
      svg('text', { x: 425, y: 73, 'text-anchor': 'middle', class: 'lbl cobalt' }, '← 37 cells (106 B each) grow backward'),
      svg('text', { x: 18, y: 122, class: 'lbl ok' }, 'Free middle gap = 68 B. A 38th cell needs 108 B (106 + 2 slot) -> page full!'),
    );
  } else if (id === 3) {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, '12 Keys, Fanout = 4 -> Height 2 Tree with Linked Leaves'),
      svg('rect', { x: 175, y: 36, width: 290, height: 34, rx: 4, fill: '#eef4ff', stroke: '#000080', 'stroke-width': 1.5 }),
      svg('text', { x: 320, y: 58, 'text-anchor': 'middle', class: 'lbl mono' }, 'Root: [p1 | 4→p2 | 7→p3 | 10→p4]'),
      svg('rect', { x: 20, y: 92, width: 132, height: 34, rx: 4, fill: '#eef6ef', stroke: '#1a6b2f' }),
      svg('text', { x: 86, y: 114, 'text-anchor': 'middle', class: 'lbl mono' }, 'p1: 1,2,3'),
      svg('rect', { x: 174, y: 92, width: 132, height: 34, rx: 4, fill: '#eef6ef', stroke: '#1a6b2f' }),
      svg('text', { x: 240, y: 114, 'text-anchor': 'middle', class: 'lbl mono' }, 'p2: 4,5,6'),
      svg('rect', { x: 328, y: 92, width: 132, height: 34, rx: 4, fill: '#eef6ef', stroke: '#1a6b2f' }),
      svg('text', { x: 394, y: 114, 'text-anchor': 'middle', class: 'lbl mono' }, 'p3: 7,8,9'),
      svg('rect', { x: 482, y: 92, width: 138, height: 34, rx: 4, fill: '#eef6ef', stroke: '#1a6b2f' }),
      svg('text', { x: 551, y: 114, 'text-anchor': 'middle', class: 'lbl mono' }, 'p4: 10,11,12'),
      svg('line', { x1: 152, y1: 109, x2: 174, y2: 109, stroke: '#1a6b2f', 'stroke-width': 2 }),
      svg('line', { x1: 306, y1: 109, x2: 328, y2: 109, stroke: '#1a6b2f', 'stroke-width': 2 }),
      svg('line', { x1: 460, y1: 109, x2: 482, y2: 109, stroke: '#1a6b2f', 'stroke-width': 2 }),
      svg('text', { x: 18, y: 148, class: 'lbl muted' }, 'Range scan 3..9 walks sideways along sibling links without climbing back up.'),
    );
  } else if (id === 4) {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, 'WAL-Before-Data Rule: pageLSN Must Not Outrun wal.flushedLSN'),
      svg('rect', { x: 18, y: 42, width: 270, height: 58, rx: 6, fill: '#eef6ef', stroke: '#1a6b2f' }),
      svg('text', { x: 153, y: 66, 'text-anchor': 'middle', class: 'lbl ok' }, 'Durable Log: flushedLSN = 4'),
      svg('text', { x: 153, y: 88, 'text-anchor': 'middle', class: 'lbl muted' }, 'LSNs 5, 6 still in RAM'),
      svg('rect', { x: 346, y: 42, width: 276, height: 58, rx: 6, fill: '#fdf2f2', stroke: '#800000' }),
      svg('text', { x: 484, y: 66, 'text-anchor': 'middle', class: 'lbl bad' }, 'Page #1: pageLSN = 6'),
      svg('text', { x: 484, y: 88, 'text-anchor': 'middle', class: 'lbl bad' }, '6 > 4 -> WRITE REFUSED'),
      svg('text', { x: 18, y: 132, class: 'lbl cobalt' }, 'Fix: flush WAL to LSN 6 first -> flushedLSN becomes 6 -> page write allowed.'),
    );
  } else if (id === 5) {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, 'Buffer Pool Policies: Commit Speed vs. Crash Recovery Work'),
      svg('rect', { x: 18, y: 40, width: 288, height: 96, rx: 6, fill: '#eef6ef', stroke: '#1a6b2f' }),
      svg('text', { x: 32, y: 64, class: 'lbl ok' }, 'Steal + No-Force (Real DBs)'),
      svg('text', { x: 32, y: 88, class: 'lbl mono' }, 'Commit: 1 fast log flush only'),
      svg('text', { x: 32, y: 112, class: 'lbl muted' }, 'Crash: Redo (T1) + Undo (T2)'),
      svg('rect', { x: 332, y: 40, width: 290, height: 96, rx: 6, fill: '#fff', stroke: '#9a948a' }),
      svg('text', { x: 346, y: 64, class: 'lbl' }, 'No-Steal + Force'),
      svg('text', { x: 346, y: 88, class: 'lbl mono' }, 'Commit: flush every dirty page'),
      svg('text', { x: 346, y: 112, class: 'lbl muted' }, 'Crash: 0 work, but slow commits'),
    );
  } else if (id === 6) {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, 'Fuzzy Checkpoint Cut Point = min(ckpt 20, recLSN 12, open txn 15) = 12'),
      svg('line', { x1: 24, y1: 68, x2: 616, y2: 68, stroke: '#9a948a', 'stroke-width': 3 }),
      svg('rect', { x: 24, y: 50, width: 176, height: 36, rx: 4, fill: '#eef6ef', stroke: '#1a6b2f' }),
      svg('text', { x: 112, y: 73, 'text-anchor': 'middle', class: 'lbl ok' }, 'LSN 1..11 (Safe to cut)'),
      svg('circle', { cx: 224, cy: 68, r: 7, fill: '#800000' }),
      svg('text', { x: 224, y: 104, 'text-anchor': 'middle', class: 'lbl bad' }, '12: p3 recLSN'),
      svg('circle', { cx: 360, cy: 68, r: 7, fill: '#b45309' }),
      svg('text', { x: 360, y: 104, 'text-anchor': 'middle', class: 'lbl' }, '15: open txn'),
      svg('circle', { cx: 520, cy: 68, r: 7, fill: '#1d4ed8' }),
      svg('text', { x: 520, y: 104, 'text-anchor': 'middle', class: 'lbl cobalt' }, '20: ckpt'),
      svg('text', { x: 18, y: 140, class: 'lbl muted' }, 'Flush p3 -> cut jumps to 15. Commit open txn -> cut jumps to 20.'),
    );
  } else if (id === 7) {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, 'ARIES Redo: Compare Record LSN Against Disk pageLSN'),
      svg('rect', { x: 18, y: 42, width: 180, height: 56, rx: 6, fill: '#eef4ff', stroke: '#1d4ed8' }),
      svg('text', { x: 108, y: 66, 'text-anchor': 'middle', class: 'lbl mono' }, 'Log LSN 7'),
      svg('text', { x: 108, y: 86, 'text-anchor': 'middle', class: 'lbl muted' }, 'for Page #2'),
      svg('rect', { x: 220, y: 42, width: 205, height: 56, rx: 6, fill: '#eef6ef', stroke: '#1a6b2f' }),
      svg('text', { x: 322, y: 66, 'text-anchor': 'middle', class: 'lbl ok' }, 'Disk pageLSN = 9'),
      svg('text', { x: 322, y: 86, 'text-anchor': 'middle', class: 'lbl ok' }, '9 >= 7 -> ALREADY SAVED'),
      svg('rect', { x: 444, y: 42, width: 178, height: 56, rx: 6, fill: '#fff', stroke: '#1a6b2f' }),
      svg('text', { x: 533, y: 66, 'text-anchor': 'middle', class: 'lbl ok' }, 'SKIPPED'),
      svg('text', { x: 533, y: 86, 'text-anchor': 'middle', class: 'lbl muted' }, 'Safe to run twice'),
      svg('text', { x: 18, y: 132, class: 'lbl muted' }, 'If disk pageLSN were 5 (< 7), Redo would apply LSN 7 and set pageLSN = 7.'),
    );
  } else if (id === 8) {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, 'Undo Crash Resilience: CLRs Jump Past Already-Undone Updates'),
      svg('rect', { x: 18, y: 44, width: 138, height: 48, rx: 5, fill: '#fff', stroke: '#1b1b1b' }),
      svg('text', { x: 87, y: 73, 'text-anchor': 'middle', class: 'lbl mono' }, 'LSN 5: k1'),
      svg('rect', { x: 182, y: 44, width: 138, height: 48, rx: 5, fill: '#fff8e6', stroke: '#c58a00' }),
      svg('text', { x: 251, y: 73, 'text-anchor': 'middle', class: 'lbl mono' }, 'CLR2 (k2)'),
      svg('rect', { x: 346, y: 44, width: 138, height: 48, rx: 5, fill: '#fff8e6', stroke: '#c58a00' }),
      svg('text', { x: 415, y: 73, 'text-anchor': 'middle', class: 'lbl mono' }, 'CLR1 (k3)'),
      svg('path', { d: 'M 251 92 Q 169 124 87 92', fill: 'none', stroke: '#1a6b2f', 'stroke-width': 2.5 }),
      svg('text', { x: 18, y: 138, class: 'lbl ok' }, '2nd recovery sees CLR2 -> jumps via undoNextLSN = 5 -> undoes only k1!'),
    );
  } else {
    pic.append(
      svg('text', { x: 18, y: 24, class: 'lbl' }, 'Torn Page Repair: Checksum Flag + Full-Page Image + Redo/Undo'),
      svg('rect', { x: 18, y: 42, width: 182, height: 58, rx: 6, fill: '#fdf2f2', stroke: '#800000' }),
      svg('text', { x: 109, y: 66, 'text-anchor': 'middle', class: 'lbl bad' }, 'Half-written page'),
      svg('text', { x: 109, y: 88, 'text-anchor': 'middle', class: 'lbl bad' }, 'Checksum: TORN'),
      svg('rect', { x: 226, y: 42, width: 188, height: 58, rx: 6, fill: '#eef4ff', stroke: '#1d4ed8' }),
      svg('text', { x: 320, y: 66, 'text-anchor': 'middle', class: 'lbl cobalt' }, 'Restore WAL image'),
      svg('text', { x: 320, y: 88, 'text-anchor': 'middle', class: 'lbl muted' }, 'clean 4 KB baseline'),
      svg('rect', { x: 440, y: 42, width: 182, height: 58, rx: 6, fill: '#eef6ef', stroke: '#1a6b2f' }),
      svg('text', { x: 531, y: 66, 'text-anchor': 'middle', class: 'lbl ok' }, 'Redo A, Undo B'),
      svg('text', { x: 531, y: 88, 'text-anchor': 'middle', class: 'lbl ok' }, '0 corruption'),
      svg('text', { x: 18, y: 132, class: 'lbl muted' }, 'Without checksums, half-old/half-new bytes look valid and corrupt queries silently.'),
    );
  }
  return pic;
}

// ---------- lesson & start-here pages ----------
function choiceBlock(spec, kind) {
  const name = `${kind}-${Math.random().toString(36).slice(2)}`;
  const choices = el('div', { class: 'choices' });
  spec.options.forEach((text, i) => choices.append(el('label', {}, [el('input', { type: 'radio', name, value: i }), document.createTextNode(text)])));
  const verdict = el('div', { class: 'verdict', hidden: '' });
  const b = el('button', { type: 'button', class: 'classic-button', text: kind === 'predict' ? 'Check my answer' : 'Check transfer', onclick: () => {
    const picked = choices.querySelector('input:checked');
    if (!picked) { verdict.hidden = false; verdict.className = 'verdict'; verdict.textContent = 'Pick one first.'; return; }
    const right = parseInt(picked.value, 10) === spec.answer;
    verdict.hidden = false;
    verdict.className = 'verdict ' + (right ? 'right' : 'wrong');
    verdict.innerHTML = (right ? 'Right. ' : `Not quite. The answer is "${spec.options[spec.answer]}". `) + (spec.reveal || spec.explain);
  } });
  return el('div', { class: 'predict' }, [el('p', { class: 'q', text: spec.question }), choices, b, verdict]);
}

function step(label, ...children) {
  return el('section', { class: 'step' }, [el('span', { class: 'label', text: label }), ...children]);
}

function renderStartHere() {
  const art = $('#lesson');
  art.innerHTML = '';

  // Part 1: What Is a Database Storage Engine & Where Does It Run Today?
  const archSvg = svg('svg', { viewBox: '0 0 640 155', role: 'img', 'aria-label': 'How a database storage engine uses RAM pages, Write-Ahead Log, and permanent disk' });
  archSvg.append(
    svg('rect', { x: 16, y: 26, width: 136, height: 74, rx: 6, fill: '#fff', stroke: '#000080', 'stroke-width': 2 }),
    svg('text', { x: 84, y: 58, 'text-anchor': 'middle', class: 'lbl' }, 'Your App'),
    svg('text', { x: 84, y: 80, 'text-anchor': 'middle', class: 'lbl muted' }, 'INSERT / SELECT'),
    svg('line', { x1: 152, y1: 63, x2: 184, y2: 63, stroke: '#1b1b1b', 'stroke-width': 2 }),
    svg('rect', { x: 186, y: 26, width: 150, height: 74, rx: 6, fill: '#eef4ff', stroke: '#1d4ed8', 'stroke-width': 2 }),
    svg('text', { x: 261, y: 58, 'text-anchor': 'middle', class: 'lbl cobalt' }, 'RAM Page Cache'),
    svg('text', { x: 261, y: 80, 'text-anchor': 'middle', class: 'lbl muted' }, 'fast 4 KB edits'),
    svg('line', { x1: 336, y1: 48, x2: 380, y2: 34, stroke: '#1a6b2f', 'stroke-width': 2 }),
    svg('rect', { x: 382, y: 12, width: 242, height: 48, rx: 6, fill: '#eef6ef', stroke: '#1a6b2f', 'stroke-width': 2 }),
    svg('text', { x: 503, y: 34, 'text-anchor': 'middle', class: 'lbl ok' }, '1. Write-Ahead Log (Disk)'),
    svg('text', { x: 503, y: 52, 'text-anchor': 'middle', class: 'lbl muted' }, 'sequential journal written FIRST'),
    svg('line', { x1: 336, y1: 78, x2: 380, y2: 96, stroke: '#b45309', 'stroke-width': 2 }),
    svg('rect', { x: 382, y: 74, width: 242, height: 48, rx: 6, fill: '#fef3c7', stroke: '#b45309', 'stroke-width': 2 }),
    svg('text', { x: 503, y: 96, 'text-anchor': 'middle', class: 'lbl' }, '2. B+Tree 4 KB Pages (Disk)'),
    svg('text', { x: 503, y: 114, 'text-anchor': 'middle', class: 'lbl muted' }, 'flushed lazily after log'),
    svg('text', { x: 18, y: 144, class: 'lbl muted' }, 'Inside Postgres, SQLite, and MySQL: every edit hits the sequential log before data pages.'),
  );

  const part1 = el('section', { class: 'primer-section' }, [
    el('span', { class: 'primer-kicker', text: 'Part 1 · What Is This System & Where Does It Run?' }),
    el('h3', { text: 'What a Database Storage Engine Actually Does' }),
    el('p', { html: 'Every time an app saves a payment, chat message, or user profile into <strong>PostgreSQL</strong>, <strong>SQLite</strong>, or <strong>MySQL</strong>, a <strong>storage engine</strong> decides how those rows sit on your hard drive. Unlike a plain text file that rewrites the whole document when you insert one line, a storage engine cuts disk space into uniform <strong>4 KB blocks</strong> (4,096 bytes each) arranged in a shallow sorted tree.' }),
    el('p', { html: 'Keeping rows in 4 KB blocks makes searching millions of records take just 3 disk hops. The hard problem is <strong>power safety</strong>: operating systems cache writes in RAM and flush blocks out of order. One sudden power cut mid-update can leave half your tree updated and half blank—unless a <strong>Write-Ahead Log</strong> protects every edit.' }),
    archSvg,
  ]);

  // Part 2: Interactive Before/After Power-Cut Visualizer
  let stageIdx = 0;
  const powerSvg = svg('svg', { viewBox: '0 0 640 165', role: 'img', 'aria-label': 'Power cut simulation without vs with Write-Ahead Log' });
  const powerCaption = el('div', { class: 'stage-caption' });
  const drawPower = () => {
    const st = startHere.powerStages[stageIdx];
    powerSvg.replaceChildren();
    if (stageIdx === 0) {
      powerSvg.append(
        svg('rect', { x: 20, y: 24, width: 180, height: 80, rx: 6, fill: '#eef4ff', stroke: '#1d4ed8', 'stroke-width': 2 }),
        svg('text', { x: 110, y: 54, 'text-anchor': 'middle', class: 'lbl cobalt' }, 'Page #0 (Parent)'),
        svg('text', { x: 110, y: 80, 'text-anchor': 'middle', class: 'lbl mono' }, 'RAM: 40 -> Page #2'),
        svg('rect', { x: 230, y: 24, width: 180, height: 80, rx: 6, fill: '#eef4ff', stroke: '#1d4ed8', 'stroke-width': 2 }),
        svg('text', { x: 320, y: 54, 'text-anchor': 'middle', class: 'lbl cobalt' }, 'Page #1 (Old Leaf)'),
        svg('text', { x: 320, y: 80, 'text-anchor': 'middle', class: 'lbl mono' }, 'RAM: [10, 20, 30]'),
        svg('rect', { x: 440, y: 24, width: 180, height: 80, rx: 6, fill: '#eef4ff', stroke: '#1d4ed8', 'stroke-width': 2 }),
        svg('text', { x: 530, y: 54, 'text-anchor': 'middle', class: 'lbl cobalt' }, 'Page #2 (New Leaf)'),
        svg('text', { x: 530, y: 80, 'text-anchor': 'middle', class: 'lbl mono' }, 'RAM: [40, 50]'),
        svg('text', { x: 20, y: 138, class: 'lbl muted' }, 'write() returned 0 for all three pages, yet none has reached permanent disk yet.'),
      );
    } else if (stageIdx === 1) {
      powerSvg.append(
        svg('rect', { x: 20, y: 24, width: 180, height: 80, rx: 6, fill: '#eef6ef', stroke: '#1a6b2f', 'stroke-width': 2 }),
        svg('text', { x: 110, y: 54, 'text-anchor': 'middle', class: 'lbl ok' }, 'Page #0 (On Disk)'),
        svg('text', { x: 110, y: 80, 'text-anchor': 'middle', class: 'lbl mono' }, '40 -> Page #2'),
        svg('rect', { x: 230, y: 24, width: 180, height: 80, rx: 6, fill: '#eef6ef', stroke: '#1a6b2f', 'stroke-width': 2 }),
        svg('text', { x: 320, y: 54, 'text-anchor': 'middle', class: 'lbl ok' }, 'Page #1 (On Disk)'),
        svg('text', { x: 320, y: 80, 'text-anchor': 'middle', class: 'lbl mono' }, '[10, 20, 30]'),
        svg('rect', { x: 440, y: 24, width: 180, height: 80, rx: 6, fill: '#fdf2f2', stroke: '#800000', 'stroke-width': 2 }),
        svg('text', { x: 530, y: 54, 'text-anchor': 'middle', class: 'lbl bad' }, 'Page #2 (Power Cut!)'),
        svg('text', { x: 530, y: 80, 'text-anchor': 'middle', class: 'lbl bad' }, '00 00 00 (EMPTY)'),
        svg('text', { x: 20, y: 138, class: 'lbl bad' }, 'Corruption: Parent points to Page #2, which is zeros. Keys 40 and 50 are gone!'),
      );
    } else {
      powerSvg.append(
        svg('rect', { x: 20, y: 24, width: 180, height: 80, rx: 6, fill: '#eef6ef', stroke: '#1a6b2f', 'stroke-width': 2 }),
        svg('text', { x: 110, y: 54, 'text-anchor': 'middle', class: 'lbl ok' }, 'WAL Notebook (Disk)'),
        svg('text', { x: 110, y: 80, 'text-anchor': 'middle', class: 'lbl mono' }, 'image(p2) + ins(50)'),
        svg('line', { x1: 200, y1: 64, x2: 246, y2: 64, stroke: '#1a6b2f', 'stroke-width': 2.5 }),
        svg('rect', { x: 248, y: 24, width: 170, height: 80, rx: 6, fill: '#eef6ef', stroke: '#1a6b2f', 'stroke-width': 2 }),
        svg('text', { x: 333, y: 54, 'text-anchor': 'middle', class: 'lbl ok' }, 'Startup Redo'),
        svg('text', { x: 333, y: 80, 'text-anchor': 'middle', class: 'lbl muted' }, 'replays missing page'),
        svg('line', { x1: 418, y1: 64, x2: 454, y2: 64, stroke: '#1a6b2f', 'stroke-width': 2.5 }),
        svg('rect', { x: 456, y: 24, width: 164, height: 80, rx: 6, fill: '#eef6ef', stroke: '#1a6b2f', 'stroke-width': 2 }),
        svg('text', { x: 538, y: 54, 'text-anchor': 'middle', class: 'lbl ok' }, 'Page #2 Healed'),
        svg('text', { x: 538, y: 80, 'text-anchor': 'middle', class: 'lbl ok' }, '[40, 50] INTACT'),
        svg('text', { x: 20, y: 138, class: 'lbl ok' }, 'All 5 keys [10, 20, 30, 40, 50] read back cleanly after the crash.'),
      );
    }
    powerCaption.innerHTML = `<strong>${st.title}:</strong> ${st.body}<br><span class="note">${st.badge}</span>`;
  };

  const part2 = el('section', { class: 'primer-section' }, [
    el('span', { class: 'primer-kicker', text: 'Part 2 · Why Anyone Cares (Interactive Power-Cut Visualizer)' }),
    el('h3', { text: 'Power Cut Without vs. With a Write-Ahead Log' }),
    el('div', {}, [
      el('span', { class: 'toggle-label', text: 'Simulation Stage' }),
      toggle(startHere.powerStages.map((s, idx) => [idx, s.label]), stageIdx, (v) => { stageIdx = v; drawPower(); }),
    ]),
    powerSvg,
    powerCaption,
  ]);
  drawPower();

  // Part 3: Core Mental Model & Plain-English Visual Glossary
  const part3 = el('section', { class: 'primer-section' }, [
    el('span', { class: 'primer-kicker', text: 'Part 3 · Plain-English Visual Glossary' }),
    el('h3', { text: 'The 4 Building Blocks of a Crash-Safe Storage Engine' }),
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
        text: 'Start Lesson 1: Pull Power on a Live Split →',
        onclick: () => renderPage(0),
      }),
    ]),
  ]);

  art.append(
    el('span', { class: 'act-kicker', text: 'Start Here · 3-Minute Visual Primer' }),
    el('h2', { text: startHere.title }),
    el('p', { class: 'lesson-subtitle', text: startHere.subtitle }),
    part1,
    part2,
    part3,
    part4,
  );
}

function renderLesson(i) {
  const L = lessons[i];
  const art = $('#lesson');
  art.innerHTML = '';

  const hookDiv = el('div', { class: 'teach-prose' });
  L.hook.forEach((p) => hookDiv.append(el('p', { html: p })));
  const teachDiv = el('div', { class: 'teach-prose', html: L.teach });

  const workedCard = el('div', { class: 'worked-card' }, [
    workedDiagram(L.id),
    el('div', { class: 'worked-title', text: L.worked.title }),
    el('ol', { class: 'worked-steps' }, L.worked.steps.map((s) => el('li', { html: s }))),
    el('div', { class: 'worked-result', html: `<strong>Result:</strong> ${L.worked.result}` }),
  ]);

  const tryBox = el('div', { class: 'try-box' }, [
    el('h3', { text: 'Try This 20-Second Experiment' }),
    el('ol', { class: 'try-steps' }, L.labSteps.map((s) => el('li', { html: s }))),
  ]);

  const lab = el('div', { class: 'lab' });
  interactives[L.interactive](lab);

  const codeWalk = el('ul', { class: 'code-walkthrough' }, L.codeWalkthrough.map((w) =>
    el('li', { html: `<code>${w.line}</code> — ${w.note}` }),
  ));

  const takeawayBox = el('div', { class: 'takeaway-box' }, [
    el('h3', { text: 'Key Takeaway & Next Up' }),
    el('p', { text: L.takeaway.summary }),
    el('p', { html: `<strong>Next:</strong> ${L.takeaway.next}` }),
  ]);

  art.append(
    el('span', { class: 'act-kicker', text: L.act }),
    el('h2', { text: `${L.id}. ${L.title}` }),
    el('p', { class: 'lesson-subtitle', text: L.subtitle }),
    step('1 · The Big Idea', hookDiv, teachDiv),
    step('2 · Worked Step-by-Step Example', workedCard),
    step('3 · Hands-On Lab: See It Live', tryBox, el('p', { html: L.labIntro }), lab),
    step('4 · Check Your Understanding', choiceBlock(L.predict, 'predict')),
    step('5 · The Code That Matters', el('pre', {}, [el('code', { text: L.code.join('\n') })]), codeWalk, el('p', { class: 'flip', html: L.flip })),
    step('6 · Apply It to a Fresh Case', choiceBlock(L.transfer, 'transfer'), takeawayBox),
  );
}

const nav = $('#lesson-nav');
const buildNav = () => {
  const startBtn = el('button', { type: 'button', 'data-i': -1, text: startHere.navLabel, onclick: () => renderPage(-1) });
  const lessonBtns = lessons.map((L, i) => el('button', { type: 'button', 'data-i': i, text: L.navLabel, 'aria-label': `${L.id}. ${L.title}`, onclick: () => renderPage(i) }));
  nav.replaceChildren(startBtn, ...lessonBtns);
};

function renderPage(i) {
  const idx = Math.max(-1, Math.min(lessons.length - 1, i));
  if (idx === -1) renderStartHere();
  else renderLesson(idx);

  for (const b of nav.children) b.setAttribute('aria-current', String(parseInt(b.dataset.i, 10) === idx));
  $('#prev').disabled = idx === -1;
  $('#next').disabled = idx === lessons.length - 1;
  $('#pager-label').textContent = idx === -1 ? `Start Here · 0 / ${lessons.length}` : `${idx + 1} / ${lessons.length}`;
  history.replaceState(null, '', idx === -1 ? '#start-here' : `#lesson-${lessons[idx].id}`);
  window.scrollTo({ top: 0, behavior: 'instant' });
}

const current = () => {
  const act = [...nav.children].find((b) => b.getAttribute('aria-current') === 'true');
  return act ? parseInt(act.dataset.i, 10) : -1;
};
buildNav();
$('#prev').addEventListener('click', () => renderPage(current() - 1));
$('#next').addEventListener('click', () => renderPage(current() + 1));

const initialPage = (() => {
  if (location.hash === '' || location.hash === '#start-here') return -1;
  const m = location.hash.match(/lesson-(\d+)/);
  const n = m ? parseInt(m[1], 10) : 0;
  return n >= 1 && n <= lessons.length ? n - 1 : -1;
})();
renderPage(initialPage);
