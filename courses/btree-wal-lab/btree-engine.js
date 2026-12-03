// btree-engine.js — 4 KB slotted pages, a B+Tree over them, and a pager that
// separates "write() returned 0" (OS page cache) from "bytes on the platter".
// Everything is in-memory and deterministic so lessons and tests can crash it.

export const PAGE_SIZE = 4096;
export const HEADER = 32;
export const LEAF = 1, INTERNAL = 2;
// header layout (byte offsets)
//  0 type u8 | 2 cellCount u16 | 4 slotEnd u16 | 6 cellStart u16
//  8 pageLSN u32 | 16 checksum u32 | 20 rightSibling u32 | 24 pageId u32

const enc = new TextEncoder(), dec = new TextDecoder();
const view = (p) => new DataView(p.buffer, p.byteOffset, p.byteLength);

export function newPage(type, pageId) {
  const p = new Uint8Array(PAGE_SIZE);
  const v = view(p);
  v.setUint8(0, type);
  v.setUint16(2, 0);
  v.setUint16(4, HEADER);
  v.setUint16(6, PAGE_SIZE);
  v.setUint32(24, pageId);
  return p;
}
export const pageType = (p) => view(p).getUint8(0);
export const cellCount = (p) => view(p).getUint16(2);
export const slotEnd = (p) => view(p).getUint16(4);
export const cellStart = (p) => view(p).getUint16(6);
export const pageLSN = (p) => view(p).getUint32(8);
export const setPageLSN = (p, lsn) => view(p).setUint32(8, lsn);
export const rightSibling = (p) => view(p).getUint32(20);
export const setRightSibling = (p, id) => view(p).setUint32(20, id);
export const pageId = (p) => view(p).getUint32(24);
export const freeSpace = (p) => cellStart(p) - slotEnd(p);
export const slotOffset = (p, i) => view(p).getUint16(HEADER + 2 * i);

// cell: key u32 | valLen u16 | val bytes   (internal pages store child id as the "value")
export function readCell(p, i) {
  const v = view(p);
  const off = slotOffset(p, i);
  const key = v.getUint32(off);
  const len = v.getUint16(off + 4);
  const bytes = p.subarray(off + 6, off + 6 + len);
  return pageType(p) === LEAF ? { key, val: dec.decode(bytes), off, size: 6 + len } : { key, child: v.getUint32(off + 6), off, size: 6 + len };
}
export const cells = (p) => Array.from({ length: cellCount(p) }, (_, i) => readCell(p, i));
export const cellSize = (val) => 6 + (typeof val === 'number' ? 4 : enc.encode(val).length);

// binary search for the first slot with key >= k
export function lowerBound(p, k) {
  let lo = 0, hi = cellCount(p);
  while (lo < hi) { const m = (lo + hi) >> 1; if (readCell(p, m).key < k) lo = m + 1; else hi = m; }
  return lo;
}

// insert or replace. Returns true on success, false when the page is full (caller splits).
export function pageInsert(p, key, val) {
  const v = view(p);
  const bytes = typeof val === 'number' ? null : enc.encode(val);
  const need = 6 + (bytes ? bytes.length : 4);
  const i = lowerBound(p, key);
  const replacing = i < cellCount(p) && readCell(p, i).key === key;
  if (replacing) pageDelete(p, key);
  if (freeSpace(p) < need + 2) { return false; }
  const pos = i; // recompute after possible delete (same index)
  const off = cellStart(p) - need;
  v.setUint32(off, key);
  v.setUint16(off + 4, need - 6);
  if (bytes) p.set(bytes, off + 6); else v.setUint32(off + 6, val);
  // shift slots right to open slot pos
  const n = cellCount(p);
  for (let j = n; j > pos; j--) v.setUint16(HEADER + 2 * j, v.getUint16(HEADER + 2 * (j - 1)));
  v.setUint16(HEADER + 2 * pos, off);
  v.setUint16(2, n + 1);
  v.setUint16(4, HEADER + 2 * (n + 1));
  v.setUint16(6, off);
  return true;
}

export function pageGet(p, key) {
  const i = lowerBound(p, key);
  if (i < cellCount(p)) { const c = readCell(p, i); if (c.key === key) return c; }
  return null;
}

// delete leaves a hole in the cell area (slot removed, bytes stay) — a real slotted page does the same until compaction.
export function pageDelete(p, key) {
  const i = lowerBound(p, key);
  if (i >= cellCount(p) || readCell(p, i).key !== key) return false;
  const v = view(p), n = cellCount(p);
  for (let j = i; j < n - 1; j++) v.setUint16(HEADER + 2 * j, v.getUint16(HEADER + 2 * (j + 1)));
  v.setUint16(HEADER + 2 * (n - 1), 0);
  v.setUint16(2, n - 1);
  v.setUint16(4, HEADER + 2 * (n - 1));
  return true;
}

// rewrite cells tightly so freed holes become usable free space
export function compact(p) {
  const cs = cells(p);
  const q = newPage(pageType(p), pageId(p));
  setPageLSN(q, pageLSN(p)); setRightSibling(q, rightSibling(p));
  for (const c of cs) pageInsert(q, c.key, pageType(p) === LEAF ? c.val : c.child);
  p.set(q);
}

// ---------- checksum (FNV-1a over everything except the checksum field) ----------
export function checksum(p) {
  let h = 0x811c9dc5;
  for (let i = 0; i < PAGE_SIZE; i++) {
    if (i >= 16 && i < 20) continue;
    h ^= p[i]; h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}
// structural check that needs no checksum: a torn page that slips through has slots pointing at stale or zeroed bytes
export const wellFormed = (p) => { const cs = cells(p); return cs.every((c, i) => c.off >= cellStart(p) && c.off + c.size <= PAGE_SIZE && (i === 0 || c.key > cs[i - 1].key)); };
export const stamp = (p) => { view(p).setUint32(16, checksum(p)); return p; };
export const verify = (p) => view(p).getUint32(16) === checksum(p);

// ---------- pager: OS page cache vs disk ----------
// write() copies the page into the OS cache and returns 0 immediately.
// fsync() moves cached pages to disk. crash() loses the OS cache.
export class Pager {
  constructor() { this.disk = new Map(); this.osCache = new Map(); this.next = 1; this.stats = { writes: 0, fsyncs: 0, diskWrites: 0 }; this.walFlushedLSN = () => Infinity; this.enforceWalRule = false; this.tornNext = false; }
  alloc(type) { const id = this.next++; return newPage(type, id); }
  write(p) {
    if (this.enforceWalRule && pageLSN(p) > this.walFlushedLSN()) {
      throw new Error(`WAL-before-data violated: page ${pageId(p)} has pageLSN ${pageLSN(p)} but the log is only durable to ${this.walFlushedLSN()}`);
    }
    this.stats.writes++;
    this.osCache.set(pageId(p), stamp(p.slice()));
    return 0;
  }
  fsync(only = null) {
    this.stats.fsyncs++;
    for (const [id, p] of this.osCache) {
      if (only && !only.includes(id)) continue;
      this.stats.diskWrites++;
      if (this.tornNext) { this.tornNext = false; const torn = this.disk.get(id)?.slice() || new Uint8Array(PAGE_SIZE); torn.set(p.subarray(0, PAGE_SIZE / 2), 0); this.disk.set(id, torn); }
      else this.disk.set(id, p.slice());
      this.osCache.delete(id);
    }
  }
  crash() { this.osCache.clear(); }
  read(id) {
    const p = this.osCache.get(id) || this.disk.get(id);
    if (!p) return { page: null, status: 'uninitialized' };
    return { page: p.slice(), status: verify(p) ? 'ok' : 'torn' };
  }
}

// ---------- B+Tree ----------
// Only leaves hold values. Internal pages hold (separator, child) pairs; cell 0's key is the minimum (ignored on search).
export class BTree {
  constructor(pager, opts = {}) {
    this.pager = pager; this.maxCells = opts.maxCells || Infinity; // small maxCells makes splits visible in lessons
    this.pages = new Map(); // "buffer pool": id -> page (the engine's own copy)
    this.onPageWrite = opts.onPageWrite || null; // hook for WAL
    this.trace = [];
    const root = pager.alloc(LEAF); this.rootId = pageId(root); this.pages.set(this.rootId, root);
  }
  page(id) { if (!this.pages.has(id)) { const r = this.pager.read(id); if (!r.page) return null; this.pages.set(id, r.page); } return this.pages.get(id); }
  full(p, val) { return cellCount(p) >= this.maxCells || freeSpace(p) < cellSize(val) + 2; }
  findLeaf(key, path = []) {
    let id = this.rootId;
    for (;;) {
      const p = this.page(id);
      if (!p) return { leaf: null, path, missing: id };
      path.push(id);
      if (pageType(p) === LEAF) return { leaf: p, path };
      let i = lowerBound(p, key); if (i >= cellCount(p) || readCell(p, i).key > key) i--;
      id = readCell(p, Math.max(0, i)).child;
    }
  }
  get(key) { const { leaf, missing } = this.findLeaf(key); if (!leaf) return { status: 'corrupt', missing }; const c = pageGet(leaf, key); return c ? { status: 'ok', val: c.val } : { status: 'missing' }; }
  insert(key, val, hooks = {}) {
    const path = []; const { leaf } = this.findLeaf(key, path);
    if (!leaf) throw new Error('tree is corrupt');
    if (!this.full(leaf, val) && (pageGet(leaf, key) || true) && pageInsert(leaf, key, val)) { this.emit(leaf, hooks); return { split: false }; }
    return this.splitInsert(path, key, val, hooks);
  }
  emit(p, hooks) { if (this.onPageWrite) this.onPageWrite(p); if (hooks.afterWrite) hooks.afterWrite(p); }
  splitInsert(path, key, val, hooks) {
    const leafId = path.pop(); const leaf = this.page(leafId);
    const all = cells(leaf); all.push({ key, val }); all.sort((a, b) => a.key - b.key);
    const uniq = all.filter((c, i) => i === 0 || c.key !== all[i - 1].key || (all[i] = c, false));
    const mid = Math.ceil(uniq.length / 2);
    const right = this.pager.alloc(LEAF); this.pages.set(pageId(right), right);
    setRightSibling(right, rightSibling(leaf)); setRightSibling(leaf, pageId(right));
    const left = newPage(LEAF, leafId); setRightSibling(left, pageId(right)); setPageLSN(left, pageLSN(leaf));
    for (const c of uniq.slice(0, mid)) pageInsert(left, c.key, c.val);
    for (const c of uniq.slice(mid)) pageInsert(right, c.key, c.val);
    leaf.set(left);
    const sep = uniq[mid].key;
    const split = { split: true, leftId: leafId, rightId: pageId(right), separator: sep, leftKeys: uniq.slice(0, mid).map((c) => c.key), rightKeys: uniq.slice(mid).map((c) => c.key) };
    // write order matters for the Lesson 1 story: new child first, then old leaf, then parent.
    this.emit(right, hooks); this.emit(leaf, hooks);
    this.insertSeparator(path, sep, pageId(right), leafId, hooks);
    return split;
  }
  insertSeparator(path, sep, childId, leftChildId, hooks) {
    if (path.length === 0) {
      const root = this.pager.alloc(INTERNAL); this.pages.set(pageId(root), root);
      pageInsert(root, 0, leftChildId); pageInsert(root, sep, childId);
      this.rootId = pageId(root); this.emit(root, hooks); return;
    }
    const pid = path.pop(); const parent = this.page(pid);
    if (cellCount(parent) < this.maxCells && pageInsert(parent, sep, childId)) { this.emit(parent, hooks); return; }
    const all = cells(parent); all.push({ key: sep, child: childId }); all.sort((a, b) => a.key - b.key);
    const mid = Math.ceil(all.length / 2);
    const right = this.pager.alloc(INTERNAL); this.pages.set(pageId(right), right);
    const left = newPage(INTERNAL, pid);
    for (const c of all.slice(0, mid)) pageInsert(left, c.key, c.child);
    for (const c of all.slice(mid)) pageInsert(right, c.key, c.child);
    parent.set(left);
    this.emit(right, hooks); this.emit(parent, hooks);
    this.insertSeparator(path, all[mid].key, pageId(right), pid, hooks);
  }
  range(lo, hi) {
    const out = []; let { leaf } = this.findLeaf(lo);
    while (leaf) {
      for (const c of cells(leaf)) if (c.key >= lo && c.key <= hi) out.push(c);
      const next = rightSibling(leaf); if (!next || cells(leaf).some((c) => c.key > hi)) break;
      leaf = this.page(next);
    }
    return out;
  }
  height() { let h = 1, p = this.page(this.rootId); while (p && pageType(p) === INTERNAL) { h++; p = this.page(readCell(p, 0).child); } return h; }
  // flush the engine's copy of every page through write(); pages stay in the OS cache until fsync.
  writeAll() { for (const p of this.pages.values()) this.pager.write(p); }
  // forget in-memory copies so reads go back to the pager (what a restart does)
  reopen(rootId = this.rootId) { this.pages.clear(); this.rootId = rootId; }
  describe(id = this.rootId) {
    const r = this.pager.read(id); const p = this.pages.get(id) || r.page;
    if (!p) return { id, status: 'uninitialized' };
    return { id, status: r.status === 'torn' ? 'torn' : 'ok', type: pageType(p) === LEAF ? 'leaf' : 'internal', lsn: pageLSN(p), keys: cells(p).map((c) => c.key), cells: cells(p), free: freeSpace(p), children: pageType(p) === INTERNAL ? cells(p).map((c) => c.child) : [] };
  }
}
