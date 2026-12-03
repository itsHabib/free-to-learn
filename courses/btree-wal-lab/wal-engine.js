// wal-engine.js — write-ahead log, buffer manager policies, fuzzy checkpoints
// and ARIES recovery (analysis, redo, undo with compensation records) on top of
// the B+Tree pages in btree-engine.js.
import * as B from './btree-engine.js';

// A log record. `before`/`after` are cell-level for user updates; split records
// carry a full page image (`image`) and belong to the system transaction 'sys'.
export class Wal {
  constructor() { this.records = []; this.flushedLSN = 0; this.nextLSN = 1; this.truncatedBefore = 1; }
  append(rec) { rec.lsn = this.nextLSN++; this.records.push(rec); return rec.lsn; }
  flush() { this.flushedLSN = this.nextLSN - 1; }
  get(lsn) { return this.records.find((r) => r.lsn === lsn) || null; }
  durable() { return this.records.filter((r) => r.lsn <= this.flushedLSN); }
  // crash: everything past flushedLSN never reached the platter
  crash() { this.records = this.records.filter((r) => r.lsn <= this.flushedLSN); this.nextLSN = this.flushedLSN + 1; }
  truncate(beforeLSN) { this.records = this.records.filter((r) => r.lsn >= beforeLSN); this.truncatedBefore = beforeLSN; }
}

export class Db {
  constructor(opts = {}) {
    this.wal = new Wal();
    this.pager = new B.Pager();
    this.pager.walFlushedLSN = () => this.wal.flushedLSN;
    this.pager.enforceWalRule = opts.walRule !== false;
    this.walOn = opts.wal !== false;
    this.policy = { force: !!opts.force, steal: opts.steal !== false };
    this.fullPageWrites = !!opts.fullPageWrites;
    this.maxCells = opts.maxCells || 4;
    this.tree = new B.BTree(this.pager, { maxCells: this.maxCells });
    this.dirty = new Map();       // pageId -> recLSN  (dirty page table)
    this.active = new Map();      // txid -> { lastLSN, firstLSN }
    this.nextTx = 1; this.master = null; this.fpwDone = new Set();
    this.events = [];
  }
  note(s) { this.events.push(s); }
  // ----- transactions -----
  begin() { const id = 'T' + this.nextTx++; this.active.set(id, { lastLSN: 0, firstLSN: 0 }); return id; }
  log(rec) {
    if (!this.walOn) return 0;
    const tx = this.active.get(rec.txid);
    rec.prevLSN = tx ? tx.lastLSN : 0;
    const lsn = this.wal.append(rec);
    if (tx) { tx.lastLSN = lsn; if (!tx.firstLSN) tx.firstLSN = lsn; }
    return lsn;
  }
  touch(page, lsn) {
    const id = B.pageId(page);
    if (lsn) B.setPageLSN(page, lsn);
    if (!this.dirty.has(id)) this.dirty.set(id, lsn || 1); // recLSN = first LSN that dirtied it
  }
  put(txid, key, val) {
    const { leaf } = this.tree.findLeaf(key);
    const prev = B.pageGet(leaf, key);
    if (!this.tree.full(leaf, val)) {
      this.maybeFPW(txid, leaf);
      const lsn = this.log({ type: 'update', txid, pageId: B.pageId(leaf), key, before: prev ? prev.val : null, after: val });
      B.pageInsert(leaf, key, val); this.touch(leaf, lsn);
      return { lsn, split: false };
    }
    // split = system transaction: redo-only, never undone by the user's abort
    const touched = [];
    const res = this.tree.insert(key, val, { afterWrite: (p) => touched.push(p) });
    // the key itself is logged as a user update so undo can remove it
    for (const p of touched) { const lsn = this.log({ type: 'split', txid: 'sys', pageId: B.pageId(p), image: p.slice() }); this.touch(p, lsn); }
    const { leaf: l2 } = this.tree.findLeaf(key);
    const lsn = this.log({ type: 'update', txid, pageId: B.pageId(l2), key, before: prev ? prev.val : null, after: val });
    this.touch(l2, lsn);
    return { lsn, ...res };
  }
  maybeFPW(txid, page) {
    const id = B.pageId(page);
    if (!this.fullPageWrites || this.fpwDone.has(id)) return;
    this.fpwDone.add(id);
    const lsn = this.log({ type: 'fpw', txid: 'sys', pageId: id, image: page.slice() });
    this.touch(page, lsn);
  }
  commit(txid) {
    const lsn = this.log({ type: 'commit', txid });
    if (this.walOn) this.wal.flush(); // commit durable = log durable
    if (this.policy.force) { this.flushAll({ skipPinned: true }); }
    this.active.delete(txid);
    return lsn;
  }
  abort(txid) { this.undoTx(txid); this.active.delete(txid); }
  // ----- buffer manager -----
  flushPage(id) {
    const p = this.tree.pages.get(id); if (!p) return;
    if (!this.policy.steal && [...this.active.values()].some((t) => t.firstLSN && t.firstLSN <= B.pageLSN(p))) {
      throw new Error(`no-steal: page ${id} holds uncommitted data and may not be written yet`);
    }
    this.pager.write(p); this.pager.fsync([id]); this.dirty.delete(id);
  }
  flushAll(opts = {}) {
    this.skipped = [];
    for (const id of [...this.dirty.keys()]) {
      try { this.flushPage(id); } catch (e) { if (!opts.skipPinned || !/no-steal/.test(e.message)) throw e; this.skipped.push(id); }
    }
  }
  // ----- checkpoint (fuzzy: does not stop writers or flush pages) -----
  checkpoint() {
    const att = Object.fromEntries([...this.active].map(([k, v]) => [k, { ...v }]));
    const dpt = Object.fromEntries(this.dirty);
    const beginLSN = this.wal.append({ type: 'ckpt-begin', txid: 'sys' });
    const endLSN = this.wal.append({ type: 'ckpt-end', txid: 'sys', att, dpt });
    this.wal.flush();
    this.master = beginLSN;
    this.fpwDone.clear();
    return { beginLSN, endLSN, att, dpt };
  }
  // how far the log may be cut: nothing before the oldest recLSN or the oldest active txn's first record
  truncatePoint() {
    const rec = [...this.dirty.values()];
    const tx = [...this.active.values()].map((t) => t.firstLSN).filter(Boolean);
    return Math.min(this.master ?? Infinity, ...rec, ...tx);
  }
  truncateLog() { const at = this.truncatePoint(); if (Number.isFinite(at)) this.wal.truncate(at); return at; }
  // ----- crash -----
  crash() { this.pager.crash(); this.wal.crash(); this.tree.reopen(); this.dirty.clear(); this.active.clear(); this.fpwDone.clear(); this.note('crash'); }
  // ----- ARIES recovery -----
  // Returns a trace of what each pass did. opts.crashAfterUndoSteps simulates a crash during undo.
  recover(opts = {}) {
    const trace = { analysis: {}, redo: [], undo: [] };
    const log = this.wal.records;
    // --- analysis: rebuild ATT and DPT from the last checkpoint forward ---
    let att = {}, dpt = {}; let start = log[0]?.lsn ?? 1;
    const ck = this.master ? log.find((r) => r.type === 'ckpt-end' && r.lsn > this.master) : null;
    if (ck) { att = JSON.parse(JSON.stringify(ck.att)); dpt = { ...ck.dpt }; start = this.master; }
    for (const r of log) {
      if (r.lsn < start) continue;
      if (r.txid !== 'sys') {
        if (r.type === 'commit' || r.type === 'end') delete att[r.txid];
        else { att[r.txid] = att[r.txid] || { firstLSN: r.lsn, lastLSN: 0 }; att[r.txid].lastLSN = r.lsn; }
      }
      if (r.pageId && !(r.pageId in dpt)) dpt[r.pageId] = r.lsn;
    }
    trace.analysis = { att, dpt, redoFrom: Math.min(...Object.values(dpt), Infinity) };
    // --- redo: repeat history from the smallest recLSN, guarded by pageLSN ---
    const rootRec = [...log].reverse().find((r) => r.type === 'root');
    if (rootRec) this.tree.rootId = rootRec.rootId;
    for (const r of log) {
      if (r.lsn < trace.analysis.redoFrom || !r.pageId) continue;
      if (!(r.pageId in dpt) || dpt[r.pageId] > r.lsn) { trace.redo.push({ lsn: r.lsn, pageId: r.pageId, action: 'skip (not dirty at crash)' }); continue; }
      let page = this.tree.pages.get(r.pageId);
      if (!page) {
        const rd = this.pager.read(r.pageId);
        if (rd.status !== 'ok' && r.image) { page = r.image.slice(); this.tree.pages.set(r.pageId, page); this.touch(page, r.lsn); trace.redo.push({ lsn: r.lsn, pageId: r.pageId, action: `restore full image (${rd.status})` }); continue; }
        if (rd.status === 'torn') { page = rd.page; trace.redo.push({ lsn: r.lsn, pageId: r.pageId, action: 'torn page used as-is (no image in log)' }); }
        else if (rd.status === 'uninitialized') { page = B.newPage(B.LEAF, r.pageId); trace.redo.push({ lsn: r.lsn, pageId: r.pageId, action: 'fresh page (never reached disk)' }); }
        else page = rd.page;
        this.tree.pages.set(r.pageId, page);
      }
      if (B.pageLSN(page) >= r.lsn) { trace.redo.push({ lsn: r.lsn, pageId: r.pageId, action: `skip (pageLSN ${B.pageLSN(page)} ≥ ${r.lsn})` }); continue; }
      this.applyRedo(page, r); this.touch(page, r.lsn);
      trace.redo.push({ lsn: r.lsn, pageId: r.pageId, action: `redo ${r.type}${r.key != null ? ' key ' + r.key : ''}` });
    }
    // --- undo: losers = transactions still in ATT ---
    this.active = new Map(Object.entries(att).map(([k, v]) => [k, { lastLSN: v.lastLSN, firstLSN: v.firstLSN }]));
    const todo = new Map(Object.entries(att).map(([k, v]) => [k, v.undoNext ?? v.lastLSN]));
    let steps = 0;
    while (todo.size) {
      const [txid, lsn] = [...todo].sort((a, b) => b[1] - a[1])[0];
      if (!lsn) { this.log({ type: 'end', txid }); this.active.delete(txid); todo.delete(txid); trace.undo.push({ txid, action: 'end' }); continue; }
      const r = this.wal.get(lsn);
      if (!r) { todo.delete(txid); continue; }
      if (r.type === 'clr') { todo.set(txid, r.undoNextLSN); trace.undo.push({ txid, lsn, action: `CLR seen, jump to ${r.undoNextLSN}` }); continue; }
      if (r.type === 'update') {
        const page = this.tree.page(r.pageId);
        if (r.before == null) B.pageDelete(page, r.key); else B.pageInsert(page, r.key, r.before);
        const clr = this.log({ type: 'clr', txid, pageId: r.pageId, key: r.key, after: r.before, undoNextLSN: r.prevLSN });
        this.touch(page, clr);
        trace.undo.push({ txid, lsn, action: `undo key ${r.key} -> ${r.before ?? 'absent'}, CLR ${clr} (undoNext ${r.prevLSN})` });
        if (++steps === opts.crashAfterUndoSteps) { this.wal.flush(); trace.crashedDuringUndo = true; this.crash(); return trace; }
      }
      todo.set(txid, r.prevLSN);
    }
    this.wal.flush();
    return trace;
  }
  applyRedo(page, r) {
    if (r.type === 'update') { B.pageInsert(page, r.key, r.after); return; }
    if (r.type === 'clr') { if (r.after == null) B.pageDelete(page, r.key); else B.pageInsert(page, r.key, r.after); return; }
    if (r.image) page.set(r.image);
  }
  undoTx(txid) {
    const tx = this.active.get(txid); let lsn = tx?.lastLSN || 0;
    while (lsn) {
      const r = this.wal.get(lsn); if (!r) break;
      if (r.type === 'update') { const page = this.tree.page(r.pageId); if (r.before == null) B.pageDelete(page, r.key); else B.pageInsert(page, r.key, r.before); const clr = this.log({ type: 'clr', txid, pageId: r.pageId, key: r.key, after: r.before, undoNextLSN: r.prevLSN }); this.touch(page, clr); }
      lsn = r.type === 'clr' ? r.undoNextLSN : r.prevLSN;
    }
    this.log({ type: 'end', txid });
  }
  // ----- helpers for lessons/tests -----
  get(key) { return this.tree.get(key); }
  logRoot() { this.wal.append({ type: 'root', txid: 'sys', rootId: this.tree.rootId }); }
  // simulate: write() for every page, then the OS flushes only some of them before the power goes.
  partialFlush(ids) { this.tree.writeAll(); this.pager.fsync(ids); }
}

// Lesson 1 story in one call. Returns disk-view of the tree after the crash.
export function tornSplitDemo({ wal }) {
  const db = new Db({ wal, walRule: wal, maxCells: 4 });
  const t = db.begin();
  for (const k of [10, 20, 30, 40]) db.put(t, k, 'row' + k);
  db.commit(t); db.flushAll(); db.logRoot(); db.wal.flush();
  const before = db.tree.describe(db.tree.rootId);
  const t2 = db.begin();
  const res = db.put(t2, 50, 'row50');      // forces the leaf split
  db.commit(t2);
  // write() returned 0 for all three pages; the OS flushed the parent (new root) first, then power died.
  const newRoot = db.tree.rootId;
  db.logRoot();
  db.wal.flush();
  db.tree.writeAll();
  db.pager.fsync([newRoot, res.leftId]);
  db.crash();
  db.tree.rootId = newRoot;
  let trace = null;
  if (wal) trace = db.recover();
  const readKeys = [10, 20, 30, 40, 50].map((k) => ({ key: k, ...db.get(k) }));
  const pages = [newRoot, res.leftId, res.rightId].map((id) => db.tree.describe(id));
  return { db, before, res, readKeys, pages, trace };
}
