(() => {
  // btree-engine.js
  var enc = new TextEncoder(), dec = new TextDecoder(), view = (p) => new DataView(p.buffer, p.byteOffset, p.byteLength);
  function newPage(type, pageId2) {
    let p = new Uint8Array(4096), v = view(p);
    return v.setUint8(0, type), v.setUint16(2, 0), v.setUint16(4, 32), v.setUint16(6, 4096), v.setUint32(24, pageId2), p;
  }
  var pageType = (p) => view(p).getUint8(0), cellCount = (p) => view(p).getUint16(2), slotEnd = (p) => view(p).getUint16(4), cellStart = (p) => view(p).getUint16(6), pageLSN = (p) => view(p).getUint32(8), setPageLSN = (p, lsn) => view(p).setUint32(8, lsn), rightSibling = (p) => view(p).getUint32(20), setRightSibling = (p, id) => view(p).setUint32(20, id), pageId = (p) => view(p).getUint32(24), freeSpace = (p) => cellStart(p) - slotEnd(p), slotOffset = (p, i) => view(p).getUint16(32 + 2 * i);
  function readCell(p, i) {
    let v = view(p), off = slotOffset(p, i), key = v.getUint32(off), len = v.getUint16(off + 4), bytes = p.subarray(off + 6, off + 6 + len);
    return pageType(p) === 1 ? { key, val: dec.decode(bytes), off, size: 6 + len } : { key, child: v.getUint32(off + 6), off, size: 6 + len };
  }
  var cells = (p) => Array.from({ length: cellCount(p) }, (_, i) => readCell(p, i)), cellSize = (val) => 6 + (typeof val == "number" ? 4 : enc.encode(val).length);
  function lowerBound(p, k) {
    let lo = 0, hi = cellCount(p);
    for (; lo < hi; ) {
      let m = lo + hi >> 1;
      readCell(p, m).key < k ? lo = m + 1 : hi = m;
    }
    return lo;
  }
  function pageInsert(p, key, val) {
    let v = view(p), bytes = typeof val == "number" ? null : enc.encode(val), need = 6 + (bytes ? bytes.length : 4), i = lowerBound(p, key);
    if (i < cellCount(p) && readCell(p, i).key === key && pageDelete(p, key), freeSpace(p) < need + 2)
      return !1;
    let pos = i, off = cellStart(p) - need;
    v.setUint32(off, key), v.setUint16(off + 4, need - 6), bytes ? p.set(bytes, off + 6) : v.setUint32(off + 6, val);
    let n = cellCount(p);
    for (let j = n; j > pos; j--) v.setUint16(32 + 2 * j, v.getUint16(32 + 2 * (j - 1)));
    return v.setUint16(32 + 2 * pos, off), v.setUint16(2, n + 1), v.setUint16(4, 32 + 2 * (n + 1)), v.setUint16(6, off), !0;
  }
  function pageGet(p, key) {
    let i = lowerBound(p, key);
    if (i < cellCount(p)) {
      let c = readCell(p, i);
      if (c.key === key) return c;
    }
    return null;
  }
  function pageDelete(p, key) {
    let i = lowerBound(p, key);
    if (i >= cellCount(p) || readCell(p, i).key !== key) return !1;
    let v = view(p), n = cellCount(p);
    for (let j = i; j < n - 1; j++) v.setUint16(32 + 2 * j, v.getUint16(32 + 2 * (j + 1)));
    return v.setUint16(32 + 2 * (n - 1), 0), v.setUint16(2, n - 1), v.setUint16(4, 32 + 2 * (n - 1)), !0;
  }
  function compact(p) {
    let cs = cells(p), q = newPage(pageType(p), pageId(p));
    setPageLSN(q, pageLSN(p)), setRightSibling(q, rightSibling(p));
    for (let c of cs) pageInsert(q, c.key, pageType(p) === 1 ? c.val : c.child);
    p.set(q);
  }
  function checksum(p) {
    let h = 2166136261;
    for (let i = 0; i < 4096; i++)
      i >= 16 && i < 20 || (h ^= p[i], h = Math.imul(h, 16777619) >>> 0);
    return h >>> 0;
  }
  var wellFormed = (p) => {
    let cs = cells(p);
    return cs.every((c, i) => c.off >= cellStart(p) && c.off + c.size <= 4096 && (i === 0 || c.key > cs[i - 1].key));
  }, stamp = (p) => (view(p).setUint32(16, checksum(p)), p), verify = (p) => view(p).getUint32(16) === checksum(p), Pager = class {
    constructor() {
      this.disk = /* @__PURE__ */ new Map(), this.osCache = /* @__PURE__ */ new Map(), this.next = 1, this.stats = { writes: 0, fsyncs: 0, diskWrites: 0 }, this.walFlushedLSN = () => 1 / 0, this.enforceWalRule = !1, this.tornNext = !1;
    }
    alloc(type) {
      let id = this.next++;
      return newPage(type, id);
    }
    write(p) {
      if (this.enforceWalRule && pageLSN(p) > this.walFlushedLSN())
        throw new Error(`WAL-before-data violated: page ${pageId(p)} has pageLSN ${pageLSN(p)} but the log is only durable to ${this.walFlushedLSN()}`);
      return this.stats.writes++, this.osCache.set(pageId(p), stamp(p.slice())), 0;
    }
    fsync(only = null) {
      this.stats.fsyncs++;
      for (let [id, p] of this.osCache)
        if (!(only && !only.includes(id))) {
          if (this.stats.diskWrites++, this.tornNext) {
            this.tornNext = !1;
            let torn = this.disk.get(id)?.slice() || new Uint8Array(4096);
            torn.set(p.subarray(0, 4096 / 2), 0), this.disk.set(id, torn);
          } else this.disk.set(id, p.slice());
          this.osCache.delete(id);
        }
    }
    crash() {
      this.osCache.clear();
    }
    read(id) {
      let p = this.osCache.get(id) || this.disk.get(id);
      return p ? { page: p.slice(), status: verify(p) ? "ok" : "torn" } : { page: null, status: "uninitialized" };
    }
  }, BTree = class {
    constructor(pager, opts = {}) {
      this.pager = pager, this.maxCells = opts.maxCells || 1 / 0, this.pages = /* @__PURE__ */ new Map(), this.onPageWrite = opts.onPageWrite || null, this.trace = [];
      let root = pager.alloc(1);
      this.rootId = pageId(root), this.pages.set(this.rootId, root);
    }
    page(id) {
      if (!this.pages.has(id)) {
        let r = this.pager.read(id);
        if (!r.page) return null;
        this.pages.set(id, r.page);
      }
      return this.pages.get(id);
    }
    full(p, val) {
      return cellCount(p) >= this.maxCells || freeSpace(p) < cellSize(val) + 2;
    }
    findLeaf(key, path = []) {
      let id = this.rootId;
      for (; ; ) {
        let p = this.page(id);
        if (!p) return { leaf: null, path, missing: id };
        if (path.push(id), pageType(p) === 1) return { leaf: p, path };
        let i = lowerBound(p, key);
        (i >= cellCount(p) || readCell(p, i).key > key) && i--, id = readCell(p, Math.max(0, i)).child;
      }
    }
    get(key) {
      let { leaf, missing } = this.findLeaf(key);
      if (!leaf) return { status: "corrupt", missing };
      let c = pageGet(leaf, key);
      return c ? { status: "ok", val: c.val } : { status: "missing" };
    }
    insert(key, val, hooks = {}) {
      let path = [], { leaf } = this.findLeaf(key, path);
      if (!leaf) throw new Error("tree is corrupt");
      return !this.full(leaf, val) && (pageGet(leaf, key) || !0) && pageInsert(leaf, key, val) ? (this.emit(leaf, hooks), { split: !1 }) : this.splitInsert(path, key, val, hooks);
    }
    emit(p, hooks) {
      this.onPageWrite && this.onPageWrite(p), hooks.afterWrite && hooks.afterWrite(p);
    }
    splitInsert(path, key, val, hooks) {
      let leafId = path.pop(), leaf = this.page(leafId), all = cells(leaf);
      all.push({ key, val }), all.sort((a, b) => a.key - b.key);
      let uniq = all.filter((c, i) => i === 0 || c.key !== all[i - 1].key || (all[i] = c, !1)), mid = Math.ceil(uniq.length / 2), right = this.pager.alloc(1);
      this.pages.set(pageId(right), right), setRightSibling(right, rightSibling(leaf)), setRightSibling(leaf, pageId(right));
      let left = newPage(1, leafId);
      setRightSibling(left, pageId(right)), setPageLSN(left, pageLSN(leaf));
      for (let c of uniq.slice(0, mid)) pageInsert(left, c.key, c.val);
      for (let c of uniq.slice(mid)) pageInsert(right, c.key, c.val);
      leaf.set(left);
      let sep = uniq[mid].key, split = { split: !0, leftId: leafId, rightId: pageId(right), separator: sep, leftKeys: uniq.slice(0, mid).map((c) => c.key), rightKeys: uniq.slice(mid).map((c) => c.key) };
      return this.emit(right, hooks), this.emit(leaf, hooks), this.insertSeparator(path, sep, pageId(right), leafId, hooks), split;
    }
    insertSeparator(path, sep, childId, leftChildId, hooks) {
      if (path.length === 0) {
        let root = this.pager.alloc(2);
        this.pages.set(pageId(root), root), pageInsert(root, 0, leftChildId), pageInsert(root, sep, childId), this.rootId = pageId(root), this.emit(root, hooks);
        return;
      }
      let pid = path.pop(), parent = this.page(pid);
      if (cellCount(parent) < this.maxCells && pageInsert(parent, sep, childId)) {
        this.emit(parent, hooks);
        return;
      }
      let all = cells(parent);
      all.push({ key: sep, child: childId }), all.sort((a, b) => a.key - b.key);
      let mid = Math.ceil(all.length / 2), right = this.pager.alloc(2);
      this.pages.set(pageId(right), right);
      let left = newPage(2, pid);
      for (let c of all.slice(0, mid)) pageInsert(left, c.key, c.child);
      for (let c of all.slice(mid)) pageInsert(right, c.key, c.child);
      parent.set(left), this.emit(right, hooks), this.emit(parent, hooks), this.insertSeparator(path, all[mid].key, pageId(right), pid, hooks);
    }
    range(lo, hi) {
      let out = [], { leaf } = this.findLeaf(lo);
      for (; leaf; ) {
        for (let c of cells(leaf)) c.key >= lo && c.key <= hi && out.push(c);
        let next = rightSibling(leaf);
        if (!next || cells(leaf).some((c) => c.key > hi)) break;
        leaf = this.page(next);
      }
      return out;
    }
    height() {
      let h = 1, p = this.page(this.rootId);
      for (; p && pageType(p) === 2; )
        h++, p = this.page(readCell(p, 0).child);
      return h;
    }
    // flush the engine's copy of every page through write(); pages stay in the OS cache until fsync.
    writeAll() {
      for (let p of this.pages.values()) this.pager.write(p);
    }
    // forget in-memory copies so reads go back to the pager (what a restart does)
    reopen(rootId = this.rootId) {
      this.pages.clear(), this.rootId = rootId;
    }
    describe(id = this.rootId) {
      let r = this.pager.read(id), p = this.pages.get(id) || r.page;
      return p ? { id, status: r.status === "torn" ? "torn" : "ok", type: pageType(p) === 1 ? "leaf" : "internal", lsn: pageLSN(p), keys: cells(p).map((c) => c.key), cells: cells(p), free: freeSpace(p), children: pageType(p) === 2 ? cells(p).map((c) => c.child) : [] } : { id, status: "uninitialized" };
    }
  };

  // wal-engine.js
  var Wal = class {
    constructor() {
      this.records = [], this.flushedLSN = 0, this.nextLSN = 1, this.truncatedBefore = 1;
    }
    append(rec) {
      return rec.lsn = this.nextLSN++, this.records.push(rec), rec.lsn;
    }
    flush() {
      this.flushedLSN = this.nextLSN - 1;
    }
    get(lsn) {
      return this.records.find((r) => r.lsn === lsn) || null;
    }
    durable() {
      return this.records.filter((r) => r.lsn <= this.flushedLSN);
    }
    // crash: everything past flushedLSN never reached the platter
    crash() {
      this.records = this.records.filter((r) => r.lsn <= this.flushedLSN), this.nextLSN = this.flushedLSN + 1;
    }
    truncate(beforeLSN) {
      this.records = this.records.filter((r) => r.lsn >= beforeLSN), this.truncatedBefore = beforeLSN;
    }
  }, Db = class {
    constructor(opts = {}) {
      this.wal = new Wal(), this.pager = new Pager(), this.pager.walFlushedLSN = () => this.wal.flushedLSN, this.pager.enforceWalRule = opts.walRule !== !1, this.walOn = opts.wal !== !1, this.policy = { force: !!opts.force, steal: opts.steal !== !1 }, this.fullPageWrites = !!opts.fullPageWrites, this.maxCells = opts.maxCells || 4, this.tree = new BTree(this.pager, { maxCells: this.maxCells }), this.dirty = /* @__PURE__ */ new Map(), this.active = /* @__PURE__ */ new Map(), this.nextTx = 1, this.master = null, this.fpwDone = /* @__PURE__ */ new Set(), this.events = [];
    }
    note(s) {
      this.events.push(s);
    }
    // ----- transactions -----
    begin() {
      let id = "T" + this.nextTx++;
      return this.active.set(id, { lastLSN: 0, firstLSN: 0 }), id;
    }
    log(rec) {
      if (!this.walOn) return 0;
      let tx = this.active.get(rec.txid);
      rec.prevLSN = tx ? tx.lastLSN : 0;
      let lsn = this.wal.append(rec);
      return tx && (tx.lastLSN = lsn, tx.firstLSN || (tx.firstLSN = lsn)), lsn;
    }
    touch(page, lsn) {
      let id = pageId(page);
      lsn && setPageLSN(page, lsn), this.dirty.has(id) || this.dirty.set(id, lsn || 1);
    }
    put(txid, key, val) {
      let { leaf } = this.tree.findLeaf(key), prev = pageGet(leaf, key);
      if (!this.tree.full(leaf, val)) {
        this.maybeFPW(txid, leaf);
        let lsn2 = this.log({ type: "update", txid, pageId: pageId(leaf), key, before: prev ? prev.val : null, after: val });
        return pageInsert(leaf, key, val), this.touch(leaf, lsn2), { lsn: lsn2, split: !1 };
      }
      let touched = [], res = this.tree.insert(key, val, { afterWrite: (p) => touched.push(p) });
      for (let p of touched) {
        let lsn2 = this.log({ type: "split", txid: "sys", pageId: pageId(p), image: p.slice() });
        this.touch(p, lsn2);
      }
      let { leaf: l2 } = this.tree.findLeaf(key), lsn = this.log({ type: "update", txid, pageId: pageId(l2), key, before: prev ? prev.val : null, after: val });
      return this.touch(l2, lsn), { lsn, ...res };
    }
    maybeFPW(txid, page) {
      let id = pageId(page);
      if (!this.fullPageWrites || this.fpwDone.has(id)) return;
      this.fpwDone.add(id);
      let lsn = this.log({ type: "fpw", txid: "sys", pageId: id, image: page.slice() });
      this.touch(page, lsn);
    }
    commit(txid) {
      let lsn = this.log({ type: "commit", txid });
      return this.walOn && this.wal.flush(), this.policy.force && this.flushAll({ skipPinned: !0 }), this.active.delete(txid), lsn;
    }
    abort(txid) {
      this.undoTx(txid), this.active.delete(txid);
    }
    // ----- buffer manager -----
    flushPage(id) {
      let p = this.tree.pages.get(id);
      if (p) {
        if (!this.policy.steal && [...this.active.values()].some((t) => t.firstLSN && t.firstLSN <= pageLSN(p)))
          throw new Error(`no-steal: page ${id} holds uncommitted data and may not be written yet`);
        this.pager.write(p), this.pager.fsync([id]), this.dirty.delete(id);
      }
    }
    flushAll(opts = {}) {
      this.skipped = [];
      for (let id of [...this.dirty.keys()])
        try {
          this.flushPage(id);
        } catch (e) {
          if (!opts.skipPinned || !/no-steal/.test(e.message)) throw e;
          this.skipped.push(id);
        }
    }
    // ----- checkpoint (fuzzy: does not stop writers or flush pages) -----
    checkpoint() {
      let att = Object.fromEntries([...this.active].map(([k, v]) => [k, { ...v }])), dpt = Object.fromEntries(this.dirty), beginLSN = this.wal.append({ type: "ckpt-begin", txid: "sys" }), endLSN = this.wal.append({ type: "ckpt-end", txid: "sys", att, dpt });
      return this.wal.flush(), this.master = beginLSN, this.fpwDone.clear(), { beginLSN, endLSN, att, dpt };
    }
    // how far the log may be cut: nothing before the oldest recLSN or the oldest active txn's first record
    truncatePoint() {
      let rec = [...this.dirty.values()], tx = [...this.active.values()].map((t) => t.firstLSN).filter(Boolean);
      return Math.min(this.master ?? 1 / 0, ...rec, ...tx);
    }
    truncateLog() {
      let at = this.truncatePoint();
      return Number.isFinite(at) && this.wal.truncate(at), at;
    }
    // ----- crash -----
    crash() {
      this.pager.crash(), this.wal.crash(), this.tree.reopen(), this.dirty.clear(), this.active.clear(), this.fpwDone.clear(), this.note("crash");
    }
    // ----- ARIES recovery -----
    // Returns a trace of what each pass did. opts.crashAfterUndoSteps simulates a crash during undo.
    recover(opts = {}) {
      let trace = { analysis: {}, redo: [], undo: [] }, log = this.wal.records, att = {}, dpt = {}, start = log[0]?.lsn ?? 1, ck = this.master ? log.find((r) => r.type === "ckpt-end" && r.lsn > this.master) : null;
      ck && (att = JSON.parse(JSON.stringify(ck.att)), dpt = { ...ck.dpt }, start = this.master);
      for (let r of log)
        r.lsn < start || (r.txid !== "sys" && (r.type === "commit" || r.type === "end" ? delete att[r.txid] : (att[r.txid] = att[r.txid] || { firstLSN: r.lsn, lastLSN: 0 }, att[r.txid].lastLSN = r.lsn)), r.pageId && !(r.pageId in dpt) && (dpt[r.pageId] = r.lsn));
      trace.analysis = { att, dpt, redoFrom: Math.min(...Object.values(dpt), 1 / 0) };
      let rootRec = [...log].reverse().find((r) => r.type === "root");
      rootRec && (this.tree.rootId = rootRec.rootId);
      for (let r of log) {
        if (r.lsn < trace.analysis.redoFrom || !r.pageId) continue;
        if (!(r.pageId in dpt) || dpt[r.pageId] > r.lsn) {
          trace.redo.push({ lsn: r.lsn, pageId: r.pageId, action: "skip (not dirty at crash)" });
          continue;
        }
        let page = this.tree.pages.get(r.pageId);
        if (!page) {
          let rd = this.pager.read(r.pageId);
          if (rd.status !== "ok" && r.image) {
            page = r.image.slice(), this.tree.pages.set(r.pageId, page), this.touch(page, r.lsn), trace.redo.push({ lsn: r.lsn, pageId: r.pageId, action: `restore full image (${rd.status})` });
            continue;
          }
          rd.status === "torn" ? (page = rd.page, trace.redo.push({ lsn: r.lsn, pageId: r.pageId, action: "torn page used as-is (no image in log)" })) : rd.status === "uninitialized" ? (page = newPage(1, r.pageId), trace.redo.push({ lsn: r.lsn, pageId: r.pageId, action: "fresh page (never reached disk)" })) : page = rd.page, this.tree.pages.set(r.pageId, page);
        }
        if (pageLSN(page) >= r.lsn) {
          trace.redo.push({ lsn: r.lsn, pageId: r.pageId, action: `skip (pageLSN ${pageLSN(page)} ≥ ${r.lsn})` });
          continue;
        }
        this.applyRedo(page, r), this.touch(page, r.lsn), trace.redo.push({ lsn: r.lsn, pageId: r.pageId, action: `redo ${r.type}${r.key != null ? " key " + r.key : ""}` });
      }
      this.active = new Map(Object.entries(att).map(([k, v]) => [k, { lastLSN: v.lastLSN, firstLSN: v.firstLSN }]));
      let todo = new Map(Object.entries(att).map(([k, v]) => [k, v.undoNext ?? v.lastLSN])), steps = 0;
      for (; todo.size; ) {
        let [txid, lsn] = [...todo].sort((a, b) => b[1] - a[1])[0];
        if (!lsn) {
          this.log({ type: "end", txid }), this.active.delete(txid), todo.delete(txid), trace.undo.push({ txid, action: "end" });
          continue;
        }
        let r = this.wal.get(lsn);
        if (!r) {
          todo.delete(txid);
          continue;
        }
        if (r.type === "clr") {
          todo.set(txid, r.undoNextLSN), trace.undo.push({ txid, lsn, action: `CLR seen, jump to ${r.undoNextLSN}` });
          continue;
        }
        if (r.type === "update") {
          let page = this.tree.page(r.pageId);
          r.before == null ? pageDelete(page, r.key) : pageInsert(page, r.key, r.before);
          let clr = this.log({ type: "clr", txid, pageId: r.pageId, key: r.key, after: r.before, undoNextLSN: r.prevLSN });
          if (this.touch(page, clr), trace.undo.push({ txid, lsn, action: `undo key ${r.key} -> ${r.before ?? "absent"}, CLR ${clr} (undoNext ${r.prevLSN})` }), ++steps === opts.crashAfterUndoSteps)
            return this.wal.flush(), trace.crashedDuringUndo = !0, this.crash(), trace;
        }
        todo.set(txid, r.prevLSN);
      }
      return this.wal.flush(), trace;
    }
    applyRedo(page, r) {
      if (r.type === "update") {
        pageInsert(page, r.key, r.after);
        return;
      }
      if (r.type === "clr") {
        r.after == null ? pageDelete(page, r.key) : pageInsert(page, r.key, r.after);
        return;
      }
      r.image && page.set(r.image);
    }
    undoTx(txid) {
      let lsn = this.active.get(txid)?.lastLSN || 0;
      for (; lsn; ) {
        let r = this.wal.get(lsn);
        if (!r) break;
        if (r.type === "update") {
          let page = this.tree.page(r.pageId);
          r.before == null ? pageDelete(page, r.key) : pageInsert(page, r.key, r.before);
          let clr = this.log({ type: "clr", txid, pageId: r.pageId, key: r.key, after: r.before, undoNextLSN: r.prevLSN });
          this.touch(page, clr);
        }
        lsn = r.type === "clr" ? r.undoNextLSN : r.prevLSN;
      }
      this.log({ type: "end", txid });
    }
    // ----- helpers for lessons/tests -----
    get(key) {
      return this.tree.get(key);
    }
    logRoot() {
      this.wal.append({ type: "root", txid: "sys", rootId: this.tree.rootId });
    }
    // simulate: write() for every page, then the OS flushes only some of them before the power goes.
    partialFlush(ids) {
      this.tree.writeAll(), this.pager.fsync(ids);
    }
  };
  function tornSplitDemo({ wal }) {
    let db = new Db({ wal, walRule: wal, maxCells: 4 }), t = db.begin();
    for (let k of [10, 20, 30, 40]) db.put(t, k, "row" + k);
    db.commit(t), db.flushAll(), db.logRoot(), db.wal.flush();
    let before = db.tree.describe(db.tree.rootId), t2 = db.begin(), res = db.put(t2, 50, "row50");
    db.commit(t2);
    let newRoot = db.tree.rootId;
    db.logRoot(), db.wal.flush(), db.tree.writeAll(), db.pager.fsync([newRoot, res.leftId]), db.crash(), db.tree.rootId = newRoot;
    let trace = null;
    wal && (trace = db.recover());
    let readKeys = [10, 20, 30, 40, 50].map((k) => ({ key: k, ...db.get(k) })), pages = [newRoot, res.leftId, res.rightId].map((id) => db.tree.describe(id));
    return { db, before, res, readKeys, pages, trace };
  }

  // lessons.js
  var startHere = {
    id: "start-here",
    navLabel: "0 · Quick Picture",
    title: "What Is a Database Storage Engine, and Why Does Pulling the Power Cord Break It?",
    subtitle: "A 3-minute, zero-jargon guide to how Postgres, SQLite, and MySQL keep millions of rows sorted on disk—and survive sudden power loss.",
    powerStages: [
      {
        id: "write",
        label: "1. App Inserts Key 50",
        title: "The page fills up and splits into two pages in memory",
        body: "Imagine your database stores rows in 4 KB chunks called pages (about one typed sheet of paper). Leaf page #1 (a bottom page holding actual rows) already holds keys [10, 20, 30, 40]. You insert key 50. Page #1 is full, so the engine splits it: [10, 20, 30] stays on page #1, [40, 50] moves to brand-new page #2, and the parent index page (the directory page pointing to leaves) updates to point at page #2.",
        badge: "All three updates sit in fast RAM first—not yet on the permanent SSD."
      },
      {
        id: "crash-no-wal",
        label: "2. Power Cut (No Journal)",
        title: "Without a Write-Ahead Log, half-finished writes scramble the file",
        body: "The operating system chooses which memory block reaches the disk first. Suppose it writes the updated parent index to disk—then someone yanks the power cable before page #2 is written! On reboot, the parent points to page #2, which holds all zeros. Keys 40 and 50 vanish with no error message.",
        badge: 'Danger: the save call said "done", yet 40 and 50 never reached disk.'
      },
      {
        id: "crash-wal",
        label: "3. Power Cut (With Journal)",
        title: "With a Write-Ahead Log, an append-only notebook rebuilds page #2",
        body: 'Before changing any data page, the engine writes a tiny receipt ("insert 50; full image of page #2") into a separate append-only file called the Write-Ahead Log and forces it to disk. Now if power dies mid-split, startup recovery reads the log notebook, restores page #2 from its receipt, and brings back all 5 keys intact.',
        badge: "Safe: Write the receipt to the log first; repair any unfinished split at startup."
      }
    ]
  }, lessons = [
    {
      id: 1,
      act: "Act I · Lesson 1 of 9",
      navLabel: "1 · Saved, Then Lost",
      title: "Why write() returning 4096 still loses data on power loss",
      subtitle: "See why a successful file write still loses data when power cuts out—and how an append-only log fixes it.",
      stageSetter: "A database keeps rows in fixed 4 KB blocks, so it can find any row in a few steps. It can also keep a write-ahead log: an append-only log where each change is saved before the blocks themselves are updated. You will cut the power in the middle of a change, once with the log off and once with it on, and see which keeps your data.",
      hook: [
        "Each block is called a <b>page</b>. One page is the <b>parent</b>: it holds a list of key boundaries and, for each, the number of the child page that holds those keys.",
        "Below, a <b>leaf</b> (a page that holds the rows) holds keys 10, 20, 30, 40. Inserting 50 does not fit, so the engine <b>splits</b> the leaf: keys 40 and 50 move to a new page, and the parent gets a new entry pointing at it.",
        "Three pages are written. Each <code>write()</code> call returns <code>4096</code>, meaning all 4,096 bytes were accepted into OS memory. Then the power cable comes out."
      ],
      teach: `<p>When your code calls <code>write()</code> to save a 4,096-byte page to a file, the operating system does <strong>not</strong> immediately write those bytes onto the physical SSD or hard drive. Instead, it copies them into fast RAM (the operating system's page cache) and returns <code>4096</code> right away so your program feels fast.</p>
<p>Later, in the background, the operating system flushes modified ("dirty") memory blocks to disk in whatever order its disk scheduler prefers. If you modify three separate <strong>4 KB pages</strong> during one tree split—the old <strong>leaf</strong> (which lost keys 40 and 50), the brand-new child leaf (which received 40 and 50), and the <strong>parent</strong> index page (which now points to that new child)—the OS might flush the parent to disk <em>before</em> the new child arrives.</p>
<p>If power fails right in that window, the parent on disk already points to page #2, while page #2 on disk is still uninitialized zeros. A <strong>Write-Ahead Log (WAL)</strong> prevents this: before touching any page, the engine writes the change to a separate append-only log file and waits for the disk to confirm it landed. On restart, <strong>recovery</strong> reads the log and rebuilds missing page #2.</p>`,
      worked: {
        title: "Worked Example: Splitting Leaf [10, 20, 30, 40] When Key 50 Arrives",
        steps: [
          "Start with 1 full leaf (page #1) holding 4 keys: <code>[10, 20, 30, 40]</code>.",
          "Insert key <code>50</code>. Page #1 holds at most 4 keys, so it splits: page #1 keeps <code>[10, 20, 30]</code>, new page #2 takes <code>[40, 50]</code>, and parent page #0 adds key boundary (separator) <code>40 → page #2</code>.",
          "All three <code>write()</code> calls return <code>4096</code>, but the OS flushes page #0 (parent) and page #1 (old leaf) first—then power cuts before page #2 hits disk.",
          "<strong>Without WAL:</strong> Reboot follows <code>40 → page #2</code> and hits all zeros (keys 40 and 50 lost). <strong>With WAL:</strong> Recovery restores page #2 from its saved full copy (page image) in the log and all 5 keys return."
        ],
        result: 'A write() return value of 4096 only means "4,096 bytes copied to OS RAM." Durable storage requires a log flushed ahead of the data pages.'
      },
      labIntro: "Toggle the Write-Ahead Log between OFF and ON, then pull the power cord mid-split to inspect every page on disk.",
      labSteps: [
        "Leave <strong>Write-ahead log</strong> on <strong>Log OFF</strong> and click <strong>⚡ Pull power mid-split</strong>. Notice page 2 is all zeros while page 0 already points to it.",
        "Switch <strong>Write-ahead log</strong> to <strong>Log ON</strong> and click <strong>⚡ Pull power mid-split</strong> again.",
        "Inspect the green log entries at the bottom: recovery restores page 2 from its saved image so all 5 keys survive."
      ],
      predict: {
        question: "After the restart (with the log OFF), the engine reads key 40 by following the parent. What does it find?",
        options: ["Key 40, because write() returned 4096 for every page", "Key 40, because it was on the old leaf", "A page of zeros: keys 40 and 50 are gone"],
        answer: 2,
        reveal: "<code>write()</code> returning <code>4096</code> means the operating system copied all 4,096 bytes into its memory. It had not put them on the disk yet. The parent reached the disk first; the new child page did not. The parent now points at a page that was never written."
      },
      interactive: "torn",
      code: [
        "write(newChild);   // returns 4096: in OS memory, not on disk",
        "write(oldLeaf);    // returns 4096",
        "write(parent);     // returns 4096, now points at newChild",
        "// OS flushes parent first ... power loss ...",
        "// disk: parent -> child #2 = all zeros"
      ],
      codeWalkthrough: [
        { line: "write(newChild); write(parent);", note: "Each call copies 4,096 bytes into OS memory and returns 4096 before any physical disk write finishes." },
        { line: "// disk: parent -> child #2 = all zeros", note: "The OS may flush parent before newChild, leaving a dangling pointer on disk after a crash." }
      ],
      flip: "Flip the <b>log</b> between <b>off</b> and <b>on</b>. The log is a separate file where the engine notes every change before making it (Lesson 4 builds it). Pull the power again and read the three pages. With the log on, the <b>recovery</b> pass that runs at restart rebuilds page 2 from the log before anyone reads it.",
      transfer: {
        question: "Same split, but this time only the new child reaches the disk: neither the old leaf nor the parent is flushed. After the restart, what does a search for 40 find?",
        options: ["A page of zeros again", "Key 40 on the old leaf, as if the insert of 50 never happened", "Key 40 twice"],
        answer: 1,
        explain: "The old parent on disk still points only at the old leaf, and the old leaf on disk was never rewritten, so it still holds 10 to 40. The orphaned child is wasted space, not corruption. Had the old leaf (now 10, 20, 30) reached disk too, 40 and 50 would be silently missing: no error, just not found. Order of flushing decides which failure you get, and you do not control that order without the log."
      },
      takeaway: {
        summary: "OS write() buffers in RAM and reorders disk writes. Only a Write-Ahead Log written to disk first lets recovery repair a crash mid-split.",
        next: "Now that we know pages are 4 KB blocks on disk, Lesson 2 zooms inside a single 4 KB page to see how variable-length rows fit cleanly."
      }
    },
    {
      id: 2,
      act: "Act I · Lesson 2 of 9",
      navLabel: "2 · Numbered Slots",
      title: "Slotted pages: where 4 KB go",
      subtitle: "Pack variable-length rows into a fixed 4,096-byte disk block without shuffling bytes on every insert.",
      hook: [
        "A page is 4096 bytes. Rows have different lengths, so the page cannot be a plain array. Instead the first 32 bytes are a <b>header</b> (counts and offsets), then a list of 2-byte <b>slots</b> grows from the front, and the row bytes, called <b>cells</b>, grow from the back.",
        "A slot is just the byte offset of one cell. Keeping the slots sorted by key means the cells can sit anywhere."
      ],
      teach: `<p>Databases read and write disk in fixed <strong>4,096-byte (4 KB) pages</strong>. If every row were the exact same length, you could treat a page like a simple array. Real rows vary wildly—one username is 5 letters, another is 80.</p>
<p>A <strong>slotted page</strong> solves this by growing from both ends toward the middle. Bytes <code>0..31</code> hold the <strong>header</strong> (page type, number of rows, and where the free gap ends). Right after the header, an array of tiny 2-byte pointers called <strong>slots</strong> grows <em>forward</em> toward higher addresses. Meanwhile, the actual row payloads—called <strong>cells</strong>—are written starting at byte <code>4096</code> and grow <em>backward</em> toward the middle.</p>
<p>Why separate slots from cells? To keep keys sorted for fast binary search, you only shift tiny 2-byte slot numbers instead of sliding hundreds of bytes of row data! When a row is deleted, its 2-byte slot is removed immediately, while its cell bytes stay behind as a dead hole until the page runs <strong>compaction</strong> (rewriting live cells tightly at the back).</p>`,
      worked: {
        title: "Worked Example: How Many 100-Byte Rows Fit in 4,096 Bytes?",
        steps: [
          "Total page size is <code>4,096</code> bytes. Subtract the <code>32</code>-byte header: <code>4,064</code> bytes free.",
          "Each row cell stores a 4-byte key + 2-byte length + 100-byte value = <code>106</code> bytes, plus its <code>2</code>-byte slot pointer = <code>108</code> bytes total per row.",
          "Divide free space by total cost per row: <code>4,064 ÷ 108 = 37</code> rows with <code>68</code> bytes left in the middle gap (<code>37 × 108 = 3,996</code>).",
          "Try inserting a 38th row: it needs <code>108</code> bytes, only <code>68</code> remain—so the page refuses and triggers a split."
        ],
        result: "37 rows fit (3,996 bytes used, 68 bytes left). Every cell costs cell bytes + 2 slot bytes."
      },
      labIntro: "Watch the slots (amber) grow right from the header and the cells (blue) grow left from byte 4096 until they meet in the middle.",
      labSteps: [
        "Keep value size at <strong>100 B</strong> and click <strong>Fill until refused</strong>. Confirm 37 cells fit and 68 B remain free.",
        "Click <strong>Delete lowest key</strong> a few times. Notice the free gap barely moves while <strong>holes from deletes</strong> grows.",
        "Click <strong>Compact</strong> to pack the remaining cells tight against byte 4096 and turn all holes back into usable free gap."
      ],
      predict: {
        question: "Each cell here is 106 bytes (4-byte key, 2-byte length, 100-byte value). The page starts with 4064 free bytes. How many cells fit?",
        options: ["38, because 4064 ÷ 106 = 38.3", "37, because each cell also costs a 2-byte slot", "40, the header is reused"],
        answer: 1,
        reveal: 'Every cell costs 106 + 2 bytes. 37 × 108 = 3996 bytes, leaving 68. A 38th cell needs 108 and there are only 68. The slot list and the cell area meet in the middle, and that meeting point is the "page is full" signal.'
      },
      interactive: "slotted",
      code: [
        "const need = 6 + valueBytes.length;",
        "if (freeSpace(page) < need + 2) return false;   // full: caller splits",
        "const off = cellStart(page) - need;             // cells grow down",
        "page.set(valueBytes, off + 6);",
        "slots[pos] = off;                                // slots grow up"
      ],
      codeWalkthrough: [
        { line: "if (freeSpace(page) < need + 2) return false;", note: "Checks that the middle gap can pay for both the cell bytes (need) and its 2-byte slot." },
        { line: "const off = cellStart(page) - need;", note: "Allocates the new cell right below the lowest existing cell, growing downward from 4096." },
        { line: "slots[pos] = off;", note: "Inserts the 2-byte offset at sorted key position pos while cells stay unsorted in memory." }
      ],
      flip: "Change the value size and add cells until the page refuses. Then delete a cell and watch the hole: the slot goes, the bytes stay until a compaction.",
      transfer: {
        question: "You delete 10 cells of 100 bytes from a full page, then insert one cell of 500 bytes. Without compaction, what happens?",
        options: ["It fits: 1000 bytes were freed", "It is refused: the freed bytes are holes, not one gap", "The page grows past 4 KB"],
        answer: 1,
        explain: "Deleting removes slots and leaves the cell bytes in place. The gap between slots and cells grows by only 20 bytes (the slots). Compaction rewrites cells tightly and turns the holes into one usable gap."
      },
      takeaway: {
        summary: "A 4 KB slotted page grows 2-byte sorted slots from the front and variable-sized cells from the back; deletes create holes until compaction reclaims them.",
        next: "One slotted page holds only ~37 rows. Lesson 3 connects many pages into a shallow B+Tree that finds any of millions of rows in 3 page reads."
      }
    },
    {
      id: 3,
      act: "Act I · Lesson 3 of 9",
      navLabel: "3 · B+Tree Splits",
      title: "B+Tree search and leaf splits",
      subtitle: "Stack 4 KB pages into a shallow index tree where millions of rows stay only 3 hops from the root.",
      hook: [
        "One page holds a few dozen rows. A <b>B+Tree</b> stacks pages: <b>leaves</b> at the bottom hold the rows, and pages above them, called <b>internal</b> pages, hold only <b>separators</b>: the smallest key in each child, next to the child page number.",
        "A search starts at the top page (called the root), picks the child whose separator range covers the key, and repeats until it lands on a leaf. The number of children per internal page is the <b>fanout</b>."
      ],
      teach: `<p>When one 4 KB leaf fills up, how do you organize 100,000 leaves without scanning every single one? You build a <strong>B+Tree</strong>—a multi-level directory of 4 KB pages.</p>
<p>There are two rules that give B+Trees their superpower. First, <strong>only leaves hold row values</strong>, and every leaf keeps a pointer to its right neighbor (<code>rightSibling</code>) so a range query like <code>keys 3..9</code> walks sideways across leaves without climbing back up.</p>
<p>Second, <strong>internal pages</strong> above the leaves hold zero row values—only small <strong>separators</strong> (the smallest key of each child) paired with child page numbers. Because each entry is tiny (12 bytes out of 4,064 usable bytes), one 4 KB internal page has a huge <strong>fanout</strong> (4,064 ÷ 12 ≈ 338 children per page!). With fanout 338, just 3 levels cover <code>338 × 338 × 37 ≈ 4.2 million</code> rows in 3 disk reads.</p>`,
      worked: {
        title: "Worked Example: Inserting Keys 1..12 with Fanout = 4",
        steps: [
          "Each leaf holds at most <code>4</code> keys. Inserting <code>1, 2, 3, 4</code> fills leaf 1. Inserting <code>5</code> splits it into <code>[1, 2, 3]</code> and <code>[4, 5]</code>, creating a parent root with separator <code>4</code>.",
          "Keep inserting <code>6, 7, 8, 9, 10, 11, 12</code>. Every time a leaf reaches 5 keys, it splits and sends its smallest right-half key up to the parent.",
          "At 12 keys, the bottom level has four linked leaves: <code>[1,2,3] → [4,5,6] → [7,8,9] → [10,11,12]</code>.",
          "The parent root holds 4 pointers (leftmost child + separators <code>4, 7, 10</code>), which fits on one page—so tree height stays <code>2</code>."
        ],
        result: "12 keys fit in height 2 (1 root + 4 linked leaves). A range scan from 3 to 9 enters leaf [1,2,3] and walks right twice."
      },
      labIntro: "Insert keys one by one or in batches of 5 to watch leaves split, separators bubble upward, and range scans glide across linked leaves.",
      labSteps: [
        "Leave fanout at <strong>4</strong> and click <strong>Insert 5</strong> twice, then <strong>Insert next key</strong> twice (12 keys total). Watch height stay at 2 with separators <code>4, 7, 10</code>.",
        "Click <strong>Range scan 3…9</strong> and read the green tag: notice it walks sibling links across leaves without climbing back up.",
        "Switch fanout to <strong>3</strong> and watch how quickly the tree grows to height 3."
      ],
      predict: {
        question: "Each page holds at most 4 entries. You insert keys 1 to 12 in order. How tall is the tree (leaf level counts as 1)?",
        options: ["1: it still fits", "2: one parent over several leaves", "3: a parent over parents"],
        answer: 1,
        reveal: "Each leaf split hands one separator to the parent. Twelve keys inserted in order end up in four leaves (1-3, 4-6, 7-9, 10-12). The parent needs four entries: a pointer to the leftmost leaf plus three separators (4, 7, 10), and that fits. The parent holds no values, so it stays small and the tree stays shallow."
      },
      interactive: "btree",
      code: [
        "const mid = Math.ceil(keys.length / 2);",
        "left  = keys.slice(0, mid);                  // old leaf keeps the low half",
        "right = keys.slice(mid);                     // new leaf takes the high half",
        "parent.insert(right[0], newLeafId);          // separator = smallest key on the right",
        "leaf.rightSibling = newLeafId;               // leaves link for range scans"
      ],
      codeWalkthrough: [
        { line: "left = keys.slice(0, mid); right = keys.slice(mid);", note: "Splits a full leaf cleanly in half so both resulting leaves stay half-full." },
        { line: "parent.insert(right[0], newLeafId);", note: "Pushes only the smallest right-side key (separator) + page ID up to the parent." },
        { line: "leaf.rightSibling = newLeafId;", note: "Threads leaves into a linked list so range scans move left-to-right in one pass." }
      ],
      flip: "Insert keys one at a time and watch which page splits. Then run a range scan and count how many leaves it walks along the sibling links.",
      transfer: {
        question: "Why do internal pages hold only separators and page numbers, never the row values?",
        options: ["Values would be duplicated in the leaf", "Smaller entries mean higher fanout, so fewer levels to walk", "Both"],
        answer: 2,
        explain: "A separator-plus-pointer is 10 bytes here, 12 with its slot, so an internal page holds about 338 (4064 ÷ 12); a leaf of 100-byte rows holds 37. Three levels then reach 338 × 338 × 37 ≈ 4.2 million rows in three page reads; with values in internal pages, fanout would stay at 37 and the same rows would need five levels. Range scans also stay on the leaf level, following sibling links, and never climb."
      },
      takeaway: {
        summary: "Keeping row values exclusively in linked leaves gives internal pages high fanout, keeping millions of rows just 3 page reads deep.",
        next: "Act II begins: how do we modify pages in RAM for speed while guaranteeing every crash recovers cleanly? Enter the Write-Ahead Log rule."
      }
    },
    {
      id: 4,
      act: "Act II · Lesson 4 of 9",
      navLabel: "4 · Journal First",
      title: "Write-ahead logging: the one rule",
      subtitle: "Why every page carries a sequence stamp (pageLSN) and must wait for the log to reach disk first.",
      hook: [
        "A <b>transaction</b> is a group of changes that must all happen or none; it ends with a <b>commit</b> (keep them) or an abort (throw them away). A <b>write-ahead log</b> is an append-only file. Before the engine changes a page, it appends a record saying what will change. Each record gets a <b>log sequence number</b> (<b>LSN</b>): a counter that only goes up.",
        "Every page stores the LSN of the last record applied to it, called its <b>pageLSN</b>. A log record is <b>durable</b> once it is on the disk and survives a power cut. The rule: a page may be written to disk only when the log is durable up to that page's pageLSN."
      ],
      teach: `<p>Every database modification belongs to a <strong>transaction</strong>—a unit of work that must succeed completely (<strong>commit</strong>) or vanish completely (abort). Before changing any data page in memory, the engine appends a note to the <strong>write-ahead log</strong> and assigns it a strictly increasing ID called a <strong>log sequence number (LSN)</strong>.</p>
<p>Each data page writes down the LSN of the newest log record applied to it right in its header—that stamp is its <strong>pageLSN</strong>. Meanwhile, the log tracks <code>wal.flushedLSN</code>, the highest LSN safely synced to physical disk (<strong>durable</strong>).</p>
<p>This gives us the single iron law of crash recovery: <strong>WAL-before-data</strong>. Never write a data page to disk while <code>pageLSN &gt; wal.flushedLSN</code>. Why? Because if power cuts after the data page lands on disk but before its log record is durable, the disk holds mystery bytes with zero log history to explain or undo them.</p>`,
      worked: {
        title: "Worked Example: Guarding Page #1 at pageLSN 6 vs. Durable Log 4",
        steps: [
          "Transaction T1 inserts keys <code>1</code> and <code>2</code> (LSNs 1–2), commits (LSN 3), and flushes the log to disk (<code>flushedLSN = 4</code> after root record).",
          "Transaction T2 inserts keys <code>3</code> and <code>4</code> into leaf page #1 in memory. Those log records get LSNs <code>5</code> and <code>6</code>, but the log is <em>not</em> flushed yet—so <code>flushedLSN</code> is still <code>4</code>.",
          "Leaf page #1 now has <code>pageLSN = 6</code>. The buffer pool tries to write page #1 to disk.",
          "<strong>Guard Enforced:</strong> Since <code>6 &gt; 4</code>, the pager refuses! It forces <code>wal.flush()</code> first (raising <code>flushedLSN</code> to <code>6</code>), then safely writes page #1."
        ],
        result: "If the guard were off, keys 3 and 4 from uncommitted T2 would survive a crash on disk with no log record to undo them."
      },
      labIntro: "Compare what happens when the engine tries to write a page with pageLSN 6 while the durable log only reaches LSN 4.",
      labSteps: [
        "Keep <strong>WAL-before-data rule</strong> on <strong>Enforced</strong> and click <strong>Write the page before its log records are durable</strong>. Watch the pager refuse, flush the log to LSN 6 first, and then write safely.",
        "Switch the rule to <strong>Off</strong> and click the button again.",
        "Inspect disk page 1 after the crash: uncommitted keys <code>3, 4</code> remain on disk forever because no surviving log record mentions them."
      ],
      predict: {
        question: "The log is durable up to LSN 6. A page has pageLSN 8. The engine tries to write that page to disk. What should happen?",
        options: ["Allowed: the page is newer, so it is safer on disk", "Refused until the log reaches LSN 8", "Allowed if the transaction committed"],
        answer: 1,
        reveal: "If the page landed first and the power died, the disk would hold a change that no log record explains. Recovery could neither replay nor reverse it. Flushing the log to LSN 8 first makes the page write safe."
      },
      interactive: "walrule",
      code: [
        "function writePage(page) {",
        "  if (pageLSN(page) > wal.flushedLSN)",
        '    throw new Error("WAL-before-data violated");',
        "  os.write(page);     // now the log explains every byte",
        "}"
      ],
      codeWalkthrough: [
        { line: "if (pageLSN(page) > wal.flushedLSN)", note: "Compares the newest change stamped on the page against the last log record safely on disk." },
        { line: 'throw new Error("WAL-before-data violated");', note: "Blocks the page write until wal.flush() advances flushedLSN past pageLSN." }
      ],
      flip: "Turn the rule off, write a page ahead of the log, crash, and see what recovery does with a change that has no record.",
      transfer: {
        question: "Two pages have pageLSN 5 and 9. The log is durable to 7. Which may be written now?",
        options: ["Both", "Only the page with pageLSN 5", "Neither"],
        answer: 1,
        explain: "The rule is per page: compare each pageLSN to the durable LSN. Page 5 is covered. Page 9 waits for one more log flush."
      },
      takeaway: {
        summary: "Comparing pageLSN against wal.flushedLSN stops any page from reaching disk before the log can explain or reverse its bytes.",
        next: "If the log is already safe on disk, do we even need to flush data pages at commit? Lesson 5 explores the speed vs. recovery tradeoffs."
      }
    },
    {
      id: 5,
      act: "Act II · Lesson 5 of 9",
      navLabel: "5 · Quick Saves",
      title: "fsync and the OS page cache",
      subtitle: "How real databases avoid slow random disk writes at commit—and why that forces recovery to support both Redo and Undo.",
      hook: [
        "Lesson 1 showed that <code>write()</code> stops at the operating system's memory, the <b>page cache</b>. The call that pushes it to the disk is <code>fsync()</code>, and it is slow: thousands of times slower than a memory copy.",
        "Pages the engine has changed but not written are <b>dirty</b>. Two knobs decide when dirty pages go out. <b>Force</b>: flush every dirty page at commit. <b>Steal</b>: allow a dirty page to be flushed even while its transaction is still open."
      ],
      teach: `<p>Calling <code>fsync()</code> forces bytes out of the OS <strong>page cache</strong> onto physical flash or spinning disk, costing microseconds to milliseconds—thousands of times slower than changing memory. A storage engine's speed depends on avoiding unnecessary page flushes.</p>
<p>Pages modified in memory but not yet written to disk are called <strong>dirty</strong> pages. Buffer pool managers face two design choices:</p>
<p><strong>Force vs. No-Force:</strong> Under <em>Force</em>, every dirty page touched by a transaction must be flushed to disk at commit (painfully slow random I/O). Under <em>No-Force</em>, commit only flushes one sequential log record—dirty pages flush lazily later. The cost: after a crash, recovery must <strong>redo</strong> committed changes missing from disk pages.</p>
<p><strong>No-Steal vs. Steal:</strong> Under <em>No-Steal</em>, the engine refuses to evict a dirty page if an open transaction is still using it (risking running out of RAM). Under <em>Steal</em>, it can flush that page to free RAM—meaning uncommitted changes hit disk, so recovery must <strong>undo</strong> them after a crash.</p>`,
      worked: {
        title: "Worked Example: Commit T1 (3 Keys) While T2 Is Still Open on Page #1",
        steps: [
          "Transaction T1 writes keys <code>1, 2, 3</code> into page #1. Transaction T2 writes key <code>100</code> onto the same page #1 and does <em>not</em> commit.",
          "<strong>No-Force + Steal (Postgres / InnoDB / SQLite WAL mode):</strong> Page #1 can be stolen to disk while T2 is open, and <code>commit(T1)</code> costs just <code>1</code> sequential log flush (<code>0</code> random page fsyncs).",
          "Now power cuts! On restart, page #1 on disk may hold T2's uncommitted key <code>100</code>, or lack T1's committed keys <code>1, 2, 3</code>.",
          "Recovery runs <strong>Redo</strong> to restore T1's missing keys, and <strong>Undo</strong> to erase T2's uncommitted key <code>100</code>."
        ],
        result: "Steal + No-Force gives fast commits and flexible memory, paid for by having Redo + Undo during crash recovery."
      },
      labIntro: "Flip Force and Steal, commit T1 while T2 stays open on the same page, crash, and watch what recovery has to repair.",
      labSteps: [
        "Start with <strong>No-force</strong> + <strong>Steal</strong> and click <strong>Commit T1, leave T2 open, crash, recover</strong>. Notice 0 page fsyncs on commit, followed by Redo + Undo on crash.",
        "Switch to <strong>Force</strong> + <strong>No-steal</strong> and click again: watch <code>No-steal</code> block flushing page 1 while T2 holds it.",
        "Try <strong>Force</strong> + <strong>Steal</strong> to see commit wait for page fsyncs while Undo still has to clean up T2."
      ],
      predict: {
        question: "A transaction touches 50 pages and commits. With force on, how much disk work does the commit wait for, and what happens with force off?",
        options: ["Force: 1 fsync; off: 1 fsync too", "Force: 50 page flushes plus the log; off: 1 log flush, pages go later", "Force: 0; off: 50"],
        answer: 1,
        reveal: "Force makes the commit wait for every page. No-force writes only the log record and lets pages trickle out. The price of no-force: after a crash, committed changes may exist only in the log, so recovery must replay them from the log."
      },
      interactive: "policy",
      code: [
        "commit(tx) {",
        '  wal.append({ type: "commit", tx }); wal.flush();   // always',
        "  if (policy.force) flushAllDirtyPages();            // slow path",
        "}",
        "// steal: a dirty page may be flushed before commit -> must be reversible"
      ],
      codeWalkthrough: [
        { line: 'wal.append({ type: "commit", tx }); wal.flush();', note: "Every policy flushes the sequential commit log record so committed work is durable." },
        { line: "if (policy.force) flushAllDirtyPages();", note: "Force stalls commit on slow random page writes; No-force skips this and relies on Redo." }
      ],
      flip: "Flip force and steal, commit, then crash. Read what recovery had to do: replay committed work, reverse uncommitted work, both, or nothing.",
      transfer: {
        question: "An engine runs no-steal and force. What does its recovery pass need?",
        options: ["Replaying committed work only", "Reversing uncommitted work only", "Neither: the disk never holds uncommitted data and never lacks committed data"],
        answer: 2,
        explain: "No-steal means nothing uncommitted reaches disk. Force means everything committed does. Recovery is trivial, and every commit is painfully slow. Real engines pick steal plus no-force and pay with a replay pass and a reversal pass after every crash."
      },
      takeaway: {
        summary: "Real databases pick Steal + No-Force so commits stay fast and memory stays free, trading trivial recovery for Redo + Undo passes.",
        next: "If the log keeps every change forever, startup replay takes hours. Lesson 6 shows how fuzzy checkpoints let you safely cut old log tail."
      }
    },
    {
      id: 6,
      act: "Act II · Lesson 6 of 9",
      navLabel: "6 · Checkpoints",
      title: "Checkpoints and cutting the log",
      subtitle: "How to truncate gigabytes of old Write-Ahead Log without halting live queries—and why one open transaction pins the log.",
      hook: [
        "The log only grows. Recovery replays it from the start, so an old log means a slow restart. A <b>checkpoint</b> records where recovery may begin.",
        "A <b>fuzzy</b> checkpoint does not stop writers or flush pages. It writes one record listing two tables: the <b>active transaction table</b> (<code>att</code>: open transactions and the LSN of each one's first record), and the <b>dirty page table</b> (<code>dpt</code>: dirty pages with the LSN that first dirtied each one, called its <b>recLSN</b>)."
      ],
      teach: `<p>An append-only log grows without bound. Replaying six months of history on restart would take forever, and the log would fill your SSD. Periodically, the database writes a <strong>checkpoint</strong> so old log records can be deleted.</p>
<p>Freezing the whole database to flush every dirty page during a checkpoint would stall users. Instead, modern databases take a <strong>fuzzy checkpoint</strong>: they never stop writers or wait for page flushes. They simply append one tiny checkpoint record holding two snapshots:</p>
<p>1. The <strong>active transaction table (<code>att</code>)</strong>: every still-open transaction and its very first LSN (in case it aborts later and needs Undo).<br>2. The <strong>dirty page table (<code>dpt</code>)</strong>: every dirty page in RAM and its <strong><code>recLSN</code></strong>—the LSN of the earliest un-flushed change on that page.</p>
<p>Anything older than the minimum of <code>ckptLSN</code>, all <code>recLSN</code> values, and all open transaction start LSNs is 100% unneeded and can be cut!</p>`,
      worked: {
        title: "Worked Example: Computing the Safe Log-Cut Point",
        steps: [
          "Page #3 was dirtied at LSN <code>12</code> and has not been flushed to disk yet (<code>recLSN = 12</code>).",
          "A straggler transaction opened at LSN <code>15</code> and is still running (<code>att.firstLSN = 15</code>).",
          "A fuzzy checkpoint runs at LSN <code>20</code> (<code>ckptLSN = 20</code>).",
          "Compute <code>min(20, 12, 15) = 12</code>. You cannot cut past <code>12</code> until page #3 flushes; after page #3 flushes, the cut point jumps to <code>15</code> (pinned by the open transaction)."
        ],
        result: "The safe truncate point is min(ckptLSN, oldest recLSN, oldest open transaction LSN)."
      },
      labIntro: "Take a fuzzy checkpoint, flush dirty pages, commit the straggler transaction, and watch the safe log-cut line jump forward.",
      labSteps: [
        "Click <strong>Take fuzzy checkpoint</strong> and read <code>log may be cut before LSN</code>.",
        "Click <strong>Flush dirty page 1</strong>: watch <code>dpt</code> empty and the cut point jump forward to the straggler's first LSN.",
        "Click <strong>Commit the straggler</strong>, then <strong>Cut the log</strong> to watch dimmed old records vanish safely."
      ],
      predict: {
        question: "Checkpoint at LSN 20. The dirty page table lists page 3 with recLSN 12. One transaction opened at LSN 15 is still running. Where may the log be cut?",
        options: ["Before 20: the checkpoint covers everything earlier", "Before 15: the open transaction needs its records", "Before 12: page 3 may still need its changes replayed from LSN 12"],
        answer: 2,
        reveal: "Page 3 has not reached the disk since LSN 12. If the power dies, replay must start at 12. The cut point is the smallest of: the oldest recLSN, the oldest open transaction's first record, and the checkpoint itself."
      },
      interactive: "checkpoint",
      code: [
        "checkpoint() {",
        '  wal.append({ type: "ckpt", active: att, dirty: dpt });   // tables, not pages',
        "  wal.flush(); master = thisLSN;",
        "}",
        "truncateBefore = min(ckptLSN, ...dpt.recLSNs, ...att.firstLSNs);"
      ],
      codeWalkthrough: [
        { line: 'wal.append({ type: "ckpt", active: att, dirty: dpt });', note: "Writes only tiny metadata tables—zero pages flushed, zero writers paused." },
        { line: "truncateBefore = min(ckptLSN, ...dpt.recLSNs, ...att.firstLSNs);", note: "Finds the oldest log record still needed for Redo (recLSNs) or Undo (att)." }
      ],
      flip: "Take a checkpoint, then flush a page or commit the straggler and watch the cut point move forward.",
      transfer: {
        question: "After a checkpoint, the engine flushes every dirty page but one transaction stays open for an hour. What happens to the log?",
        options: ["It can be cut right after the checkpoint", "It cannot be cut past that transaction's first record", "It is cut automatically at the next commit"],
        answer: 1,
        explain: "Reversing the open transaction may need every one of its records. One long transaction pins the whole log behind it. This is why long-running transactions fill disks."
      },
      takeaway: {
        summary: "Fuzzy checkpoints log only active transactions and dirty-page recLSNs; a single forgotten open transaction pins the entire log behind it.",
        next: "Act III begins: when a crash actually happens, how does ARIES rebuild the database cleanly—even if power fails again mid-recovery?"
      }
    },
    {
      id: 7,
      act: "Act III · Lesson 7 of 9",
      navLabel: "7 · Replay Forward",
      title: "ARIES analysis and redo: repeat history",
      subtitle: "Why crash recovery replays every record—even losers—and how pageLSN stops double-applying changes.",
      hook: [
        "<b>ARIES</b> is the standard recovery recipe. Its first pass, <b>analysis</b>, reads from the last checkpoint forward and rebuilds the two tables: which transactions were open and which pages were dirty.",
        "The second pass, <b>redo</b>, starts at the smallest recLSN and reapplies every record in order, committed or not. It repeats history exactly. The pageLSN decides whether a record is already on the page."
      ],
      teach: `<p>When a database restarts after a power failure, it runs <strong>ARIES</strong> (Algorithms for Recovery and Isolation Exploiting Semantics). Pass 1 is <strong>analysis</strong>: starting from the last checkpoint, it scans forward to the end of the log to discover which transactions never finished (<strong>losers</strong>) and which pages might be missing updates (dirty pages + their <code>recLSN</code>).</p>
<p>Pass 2 is <strong>redo</strong> ("repeat history"). Starting from the smallest <code>recLSN</code>, Redo replays <em>every</em> logged update in order—even updates from transactions that later aborted! Why replay doomed work? Because reconstructing the exact crash state first makes the backward Undo pass completely clean and predictable.</p>
<p>What if a page had already been flushed to disk before the crash, or what if recovery crashes and runs twice? Before touching a page, Redo checks two stamps: if <code>r.lsn &lt; dpt[page]</code> or <code>pageLSN(page) &gt;= r.lsn</code>, the update is already on disk, so Redo skips it cleanly (making Redo <strong>idempotent</strong>).</p>`,
      worked: {
        title: "Worked Example: Skipping Already-Flushed Updates via pageLSN",
        steps: [
          "Suppose Page #2 received LSN <code>7</code>, was later updated at LSN <code>9</code>, and flushed to disk—so Page #2 on disk has <code>pageLSN = 9</code>.",
          "During crash recovery, Redo walks forward through the log and arrives at LSN <code>7</code> for Page #2.",
          "Redo compares <code>pageLSN (9) &gt;= r.lsn (7)</code>. Since <code>9 &gt;= 7</code>, LSN 7 is already baked into Page #2 on disk.",
          "Redo skips LSN <code>7</code> completely—and if you run recovery a second time, every single record is skipped."
        ],
        result: "Because pageLSN only moves forward, Redo never applies the same record twice—even across repeated crashes."
      },
      labIntro: "Choose how many pages reached disk before the crash, then crash and run recovery once or twice to inspect every redo/skip decision.",
      labSteps: [
        "Set <strong>Pages that reached disk</strong> to <strong>Every other</strong> and click <strong>Crash and recover</strong>.",
        "Read the numbered trace: pages that reached disk show <code>skip (pageLSN ...)</code>, while un-flushed pages replay missing records.",
        "Click <strong>Crash, recover, recover again</strong> and confirm the second recovery pass applies <code>0</code> records."
      ],
      predict: {
        question: "Redo reaches record LSN 7 for page 2. The page on disk has pageLSN 9. What does redo do?",
        options: ["Apply it: redo applies everything", "Skip it: the page already holds LSN 9, so it holds 7 too", "Roll the page back to 6 first"],
        answer: 1,
        reveal: "pageLSN only moves forward, so a page with pageLSN 9 already contains every record up to 9. Applying LSN 7 again could double-insert or clobber a later change. This check is what makes redo safe to run twice."
      },
      interactive: "redo",
      code: [
        "for (const r of log.from(minRecLSN)) {",
        "  if (!dpt.has(r.pageId) || dpt.get(r.pageId) > r.lsn) continue;",
        "  const page = read(r.pageId);",
        "  if (pageLSN(page) >= r.lsn) continue;      // already there",
        "  apply(page, r); setPageLSN(page, r.lsn);",
        "}"
      ],
      codeWalkthrough: [
        { line: "if (!dpt.has(r.pageId) || dpt.get(r.pageId) > r.lsn) continue;", note: "Skips pages that were clean before this LSN without even reading the page from disk." },
        { line: "if (pageLSN(page) >= r.lsn) continue;", note: "Idempotence guard: never re-apply a change already reflected by the page header stamp." }
      ],
      flip: "Crash with some pages flushed and some not, run recovery, and read the trace: every record is either applied or skipped with the pageLSN that justified it. Run it twice.",
      transfer: {
        question: "A page was changed at LSN 25, flushed to disk, then changed again at LSN 30, and the crash came before the next flush. The dirty page table says its recLSN is 30. Redo reaches the record at LSN 25 for that page. What does it do?",
        options: ["Applies 25", "Skips 25: the page only became dirty again at 30, so 25 is already on disk", "Fails"],
        answer: 1,
        explain: "recLSN 30 means the page was clean just before LSN 30 touched it, so LSN 25 had already been flushed. Only LSN 30 is replayed. The dirty page table lets redo skip without even reading the page."
      },
      takeaway: {
        summary: "ARIES Redo repeats history from minRecLSN forward, using recLSN and pageLSN so already-flushed updates are never applied twice.",
        next: "Now the disk mirrors the exact crash moment—including half-finished loser transactions. Lesson 8 rolls them back safely even if power fails mid-undo."
      }
    },
    {
      id: 8,
      act: "Act III · Lesson 8 of 9",
      navLabel: "8 · Erase Backward",
      title: "ARIES undo and compensation records",
      subtitle: "How backward rollback logs its own progress (CLRs) so crashing halfway through recovery never loops forever.",
      hook: [
        "After redo, the disk looks exactly as it did at the crash, including changes from transactions that never committed. The <b>undo</b> pass walks those <b>loser</b> transactions backward, newest record first, and puts each old value back.",
        "Every undone step is logged as a <b>compensation log record</b> (<b>CLR</b>). It stores the restored value and a pointer called <b>undoNextLSN</b>: the next record still needing undo. A CLR is never undone itself. Every log record also carries <code>prevLSN</code>, the same transaction's previous record, so undo can walk one transaction backward."
      ],
      teach: `<p>Once Redo finishes repeating history, Pass 3—<strong>undo</strong>—cleans up every <strong>loser</strong> transaction that was still open when the crash hit. Undo walks backward through each loser's updates (following each record's <code>prevLSN</code> chain from newest to oldest) and writes the original <code>before</code> value back onto the page.</p>
<p>Here is the subtle trap: what if someone kicks out the power cord <em>while</em> Undo is halfway through rolling back a transaction? If Undo hadn't logged its own progress, Redo on the next reboot would faithfully replay the loser's changes again and Undo would restart from scratch—potentially looping forever across repeated crashes!</p>
<p>ARIES solves this by writing a <strong>compensation log record (CLR)</strong> for every step Undo reverses. Each CLR records the restored value plus a shortcut pointer called <strong><code>undoNextLSN</code></strong> pointing straight to the older record that still needs undoing. On the next crash, Redo replays the CLRs, and Undo jumps right over the already-reversed work via <code>undoNextLSN</code>.</p>`,
      worked: {
        title: "Worked Example: Crashing After Undoing 2 of 3 Updates",
        steps: [
          "Loser T2 updated keys <code>1, 2, 3</code> (LSNs <code>5, 6, 7</code>) before crashing.",
          "First recovery starts Undo at LSN <code>7</code> (key 3): reverses key 3 and writes CLR1 with <code>undoNextLSN = 6</code>. Next it reverses LSN <code>6</code> (key 2) and writes CLR2 with <code>undoNextLSN = 5</code>—then power dies again!",
          "Second recovery starts: Redo replays CLR1 and CLR2 so keys 3 and 2 are back in their undone state.",
          "Undo sees CLR2, jumps straight to <code>CLR2.undoNextLSN = 5</code>, undoes only key <code>1</code> (writing CLR3 with <code>undoNextLSN = 0</code>), and finishes."
        ],
        result: "3 loser updates produce exactly 3 CLRs total across 2 crashes—zero duplicated undo work."
      },
      labIntro: "Crash halfway through Undo (after 1 or 2 steps), then watch the second recovery replay CLRs and finish only the remaining steps.",
      labSteps: [
        "Keep <strong>Undo steps before the second crash</strong> at <strong>2</strong> and click <strong>Crash, recover, crash during undo, recover</strong>.",
        "Compare <strong>First recovery</strong> (2 undo steps + ⚡ power lost) with <strong>Second recovery</strong> (<code>CLR seen</code> skips straight to the 1 remaining step).",
        "Inspect the log at the bottom: confirm exactly <code>3</code> amber CLR records exist for 3 updates—never duplicates."
      ],
      predict: {
        question: "Undo has reversed 2 of a loser's 3 updates when the power dies again. On the next recovery, how many updates does undo reverse?",
        options: ["3 again: undo restarts", "1: the two CLRs say where to continue", "0: the first recovery is lost"],
        answer: 1,
        reveal: "Redo replays the two CLRs, so the two reversals are back on the page. Undo then reads the newest CLR, jumps to its undoNextLSN, and reverses only the one remaining update. No step is done twice."
      },
      interactive: "undo",
      code: [
        "const r = wal.get(lsn);",
        'if (r.type === "clr") { lsn = r.undoNextLSN; continue; }   // skip done work',
        "page.put(r.key, r.before);                                   // old value back",
        'wal.append({ type: "clr", key: r.key, after: r.before, undoNextLSN: r.prevLSN });',
        "lsn = r.prevLSN;"
      ],
      codeWalkthrough: [
        { line: 'if (r.type === "clr") { lsn = r.undoNextLSN; continue; }', note: "Never undo a CLR—jump straight over already-reversed steps using undoNextLSN." },
        { line: 'wal.append({ type: "clr", ..., undoNextLSN: r.prevLSN });', note: "Logs the reversal permanently so Redo can replay it if another crash strikes." }
      ],
      flip: "Set how many undo steps happen before the second crash. Run recovery again and count the CLRs. Without CLRs, each crash would redo the undone work and undo it again, forever.",
      transfer: {
        question: "Why does redo replay CLRs at all, instead of leaving undo to redo its own work?",
        options: ["Redo replays everything; CLRs are records too, and the page may not hold the restored value yet", "It does not; CLRs are ignored by redo", "To delete the loser transaction"],
        answer: 0,
        explain: "A CLR is a page change like any other. If the page with the restored value never reached disk, redo brings it back. Then undo trusts the CLR and moves on. Repeat history first, then undo once."
      },
      takeaway: {
        summary: "Logging every rollback as a CLR with an undoNextLSN shortcut guarantees recovery converges forward even if power fails mid-recovery.",
        next: "Final chapter: what if power fails while the disk itself is halfway through writing one 4 KB page? Lesson 9 puts the entire engine under stress."
      }
    },
    {
      id: 9,
      act: "Act III · Lesson 9 of 9",
      navLabel: "9 · Half-Saved Page Lab",
      title: "Crash lab: two transactions, a torn page, full recovery",
      subtitle: "Combine full-page checksums, full-page WAL images, Redo, and Undo to survive a half-written disk page.",
      hook: [
        "Everything together. Two transactions insert into the same tree. One commits. One does not. Then the power dies while the disk is halfway through writing one page, so that page is <b>torn</b>: its first half new, its second half old.",
        "Each page carries a <b>checksum</b>: a number computed from its bytes. On read, a mismatch means the page is torn. The log holds a full image of the page from its first change after the last checkpoint, and redo restores that image before replaying."
      ],
      teach: `<p>Hardware disks write in <code>512</code>-byte sectors, not <code>4,096</code>-byte database pages. If power dies mid-write, the first 2 KB of a page might contain new bytes while the last 2 KB still hold old bytes from last week. That half-written block is a <strong>torn page</strong>.</p>
<p>Replaying tiny byte-level deltas onto a torn page would scramble it silently. That is why production engines like PostgreSQL turn on two shields together:</p>
<p>1. <strong>Page Checksums:</strong> Every page computes a mathematical fingerprint (<strong>checksum</strong>) over its bytes before writing. On read, if the bytes don't match the stamp, the engine immediately knows the page is torn.<br>2. <strong>Full-Page Writes:</strong> The first time a page changes after a checkpoint, the log records a complete 4 KB snapshot of the page. When a checksum flags a torn page, Redo swaps in that clean full-page image first, then replays every newer record cleanly.</p>`,
      worked: {
        title: "Worked Example: Transaction A Commits, B Aborts, Leaf #3 Tears Mid-Write",
        steps: [
          "Base tree holds keys <code>10, 20, 30</code> and takes a checkpoint.",
          "Transaction A inserts <code>15, 40</code> and commits; Transaction B inserts <code>25, 50</code> and stays open. While flushing, power dies halfway through writing the right leaf—creating a <strong>torn page</strong>.",
          'At startup, <code>pager.read()</code> spots a checksum mismatch (<code>status = "torn"</code>).',
          "Redo restores the full-page image from the WAL, replays A and B forward, and Undo rolls back loser B using CLRs—leaving <code>10, 15, 20, 30, 40</code> intact and every checksum valid."
        ],
        result: "With checksums ON, torn pages are caught and rebuilt cleanly. With checksums OFF, half-old/half-new bytes pass silently as corrupt rows."
      },
      labIntro: "Pick which transaction commits, tear either a leaf or the root page, and toggle checksums ON vs. OFF to test the complete storage engine.",
      labSteps: [
        "Leave <strong>Checksums</strong> on <strong>On</strong>, tear <strong>A leaf</strong>, and click <strong>⚡ Run the crash lab</strong>. Confirm all 5 verification badges turn green <code>pass</code>.",
        "Switch <strong>Which page tears</strong> to <strong>The root</strong> and run again—verify even a torn root page heals cleanly.",
        "Switch <strong>Checksums</strong> to <strong>Off</strong> and run: watch the structural check fail silently because nothing detected the torn page."
      ],
      predict: {
        question: "After recovery (with checksums ON), which rows are present?",
        options: ["Only rows from before the crash sequence", "The committed transaction's rows, no uncommitted rows, torn page rebuilt", "Everything both transactions wrote"],
        answer: 1,
        reveal: "The checksum catches the torn page; the full-page image repairs it; redo replays both transactions; undo reverses the loser and logs CLRs. Only committed work survives, and the tree is consistent."
      },
      interactive: "capstone",
      code: [
        "const r = pager.read(id);",
        'if (r.status === "torn")',
        "  page = latestFullImage(id); // from the log, after the checkpoint",
        "redoFrom(minRecLSN); undoLosers();",
        "assert(verify(page));"
      ],
      codeWalkthrough: [
        { line: 'if (r.status === "torn") page = latestFullImage(id);', note: "Replaces a checksum-failed torn page with its clean post-checkpoint full image from the log." },
        { line: "redoFrom(minRecLSN); undoLosers();", note: "Runs full ARIES Redo + Undo on top of the repaired page so committed work survives and losers vanish." }
      ],
      flip: "Choose which transaction commits, which page tears, and whether checksums are on. Then verify: every committed key readable, no loser key, every page checksum valid.",
      transfer: {
        question: "Checksums off. A torn page gets through redo. What is the most likely result?",
        options: ["Recovery reports an error", "The page passes as valid and holds a mix of old and new cells: silent corruption", "The page is rebuilt anyway"],
        answer: 1,
        explain: "Without a checksum, nothing notices that the second half is stale. Slots may point at bytes from the old version. The search returns wrong rows with no error. The checksum turns silent corruption into a detected, repairable one."
      },
      takeaway: {
        summary: "Checksums detect half-written pages, full-page log images heal them, and ARIES Redo/Undo guarantee only committed transactions survive any crash.",
        next: "You now have the complete mental model behind PostgreSQL, SQLite, and InnoDB crash safety—run the 36 local Node crash tests anytime via the course source."
      }
    }
  ];

  // 3d-stage.js
  var TAU = Math.PI * 2, clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), lerp = (a, b, t) => a + (b - a) * t;
  function mat4Multiply(a, b) {
    let o = new Float32Array(16);
    for (let c = 0; c < 4; c++)
      for (let r = 0; r < 4; r++)
        o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    return o;
  }
  function mat4Perspective(fov, aspect, near, far) {
    let f = 1 / Math.tan(fov / 2), nf = 1 / (near - far), o = new Float32Array(16);
    return o[0] = f / Math.max(0.1, aspect), o[5] = f, o[10] = (far + near) * nf, o[11] = -1, o[14] = 2 * far * near * nf, o;
  }
  function mat4LookAt(eye, target) {
    let zx = eye[0] - target[0], zy = eye[1] - target[1], zz = eye[2] - target[2], zl = Math.hypot(zx, zy, zz) || 1;
    zx /= zl, zy /= zl, zz /= zl;
    let xx = zz, xz = -zx, xl = Math.hypot(xx, xz) || 1;
    xx /= xl, xz /= xl;
    let yx = zy * xz, yy = zz * xx - zx * xz, yz = -zy * xx, o = new Float32Array(16);
    return o[0] = xx, o[4] = 0, o[8] = xz, o[12] = -(xx * eye[0] + xz * eye[2]), o[1] = yx, o[5] = yy, o[9] = yz, o[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]), o[2] = zx, o[6] = zy, o[10] = zz, o[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]), o[15] = 1, o;
  }
  function mat4TRS(pos, rot, scale) {
    let [rx, ry, rz] = rot, [sx, sy, sz] = scale, cx = Math.cos(rx), sxr = Math.sin(rx), cy = Math.cos(ry), syr = Math.sin(ry), cz = Math.cos(rz), szr = Math.sin(rz), o = new Float32Array(16);
    return o[0] = cy * cz * sx, o[1] = cy * szr * sx, o[2] = -syr * sx, o[4] = (sxr * syr * cz - cx * szr) * sy, o[5] = (sxr * syr * szr + cx * cz) * sy, o[6] = sxr * cy * sy, o[8] = (cx * syr * cz + sxr * szr) * sz, o[9] = (cx * syr * szr - sxr * cz) * sz, o[10] = cx * cy * sz, o[12] = pos[0], o[13] = pos[1], o[14] = pos[2], o[15] = 1, o;
  }
  function project(vp, p, w, h) {
    let x = vp[0] * p[0] + vp[4] * p[1] + vp[8] * p[2] + vp[12], y = vp[1] * p[0] + vp[5] * p[1] + vp[9] * p[2] + vp[13], pw = vp[3] * p[0] + vp[7] * p[1] + vp[11] * p[2] + vp[15];
    if (pw <= 0.05) return { sx: 0, sy: 0, d: pw, visible: !1 };
    let nx = x / pw, ny = y / pw;
    return { sx: (nx * 0.5 + 0.5) * w, sy: (0.5 - ny * 0.5) * h, d: pw, visible: Math.abs(nx) <= 1.3 && Math.abs(ny) <= 1.3 };
  }
  function buildBox() {
    let faces = [
      [[0, 0, 1], [-0.5, -0.5, 0.5], [0.5, -0.5, 0.5], [0.5, 0.5, 0.5], [-0.5, 0.5, 0.5]],
      [[0, 0, -1], [0.5, -0.5, -0.5], [-0.5, -0.5, -0.5], [-0.5, 0.5, -0.5], [0.5, 0.5, -0.5]],
      [[0, 1, 0], [-0.5, 0.5, 0.5], [0.5, 0.5, 0.5], [0.5, 0.5, -0.5], [-0.5, 0.5, -0.5]],
      [[0, -1, 0], [-0.5, -0.5, -0.5], [0.5, -0.5, -0.5], [0.5, -0.5, 0.5], [-0.5, -0.5, 0.5]],
      [[1, 0, 0], [0.5, -0.5, 0.5], [0.5, -0.5, -0.5], [0.5, 0.5, -0.5], [0.5, 0.5, 0.5]],
      [[-1, 0, 0], [-0.5, -0.5, -0.5], [-0.5, -0.5, 0.5], [-0.5, 0.5, 0.5], [-0.5, 0.5, -0.5]]
    ], v = [];
    for (let [n, a, b, c, d] of faces) for (let p of [a, b, c, a, c, d]) v.push(...p, ...n);
    return new Float32Array(v);
  }
  function buildSphere(lat = 12, lon = 18) {
    let pts = [], v = [], s = lon + 1;
    for (let i = 0; i <= lat; i++) {
      let t = i * Math.PI / lat;
      for (let j = 0; j <= lon; j++) {
        let p = j * TAU / lon, x = Math.cos(p) * Math.sin(t), y = Math.cos(t), z = Math.sin(p) * Math.sin(t);
        pts.push([x * 0.5, y * 0.5, z * 0.5, x, y, z]);
      }
    }
    for (let i = 0; i < lat; i++)
      for (let j = 0; j < lon; j++) {
        let a = pts[i * s + j], b = pts[(i + 1) * s + j], c = pts[(i + 1) * s + j + 1], d = pts[i * s + j + 1];
        v.push(...a, ...b, ...c, ...a, ...c, ...d);
      }
    return new Float32Array(v);
  }
  function buildCyl(segs = 20) {
    let v = [];
    for (let i = 0; i < segs; i++) {
      let a0 = i / segs * TAU, a1 = (i + 1) / segs * TAU, x0 = Math.cos(a0), z0 = Math.sin(a0), x1 = Math.cos(a1), z1 = Math.sin(a1);
      v.push(
        x0 / 2,
        -0.5,
        z0 / 2,
        x0,
        0,
        z0,
        x1 / 2,
        -0.5,
        z1 / 2,
        x1,
        0,
        z1,
        x1 / 2,
        0.5,
        z1 / 2,
        x1,
        0,
        z1,
        x0 / 2,
        -0.5,
        z0 / 2,
        x0,
        0,
        z0,
        x1 / 2,
        0.5,
        z1 / 2,
        x1,
        0,
        z1,
        x0 / 2,
        0.5,
        z0 / 2,
        x0,
        0,
        z0,
        0,
        0.5,
        0,
        0,
        1,
        0,
        x0 / 2,
        0.5,
        z0 / 2,
        0,
        1,
        0,
        x1 / 2,
        0.5,
        z1 / 2,
        0,
        1,
        0
      );
    }
    return new Float32Array(v);
  }
  function hull(points) {
    let p = points.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lower = [], upper = [];
    for (let q of p) {
      for (; lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], q) <= 0; ) lower.pop();
      lower.push(q);
    }
    for (let i = p.length - 1; i >= 0; i--) {
      for (; upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p[i]) <= 0; ) upper.pop();
      upper.push(p[i]);
    }
    return lower.slice(0, -1).concat(upper.slice(0, -1));
  }
  var VS = `
attribute vec3 aPos;
attribute vec3 aNorm;
uniform mat4 uModel;
uniform mat4 uVP;
varying vec3 vN;
void main() {
  vN = mat3(uModel) * aNorm;
  gl_Position = uVP * uModel * vec4(aPos, 1.0);
}`, FS = `
precision mediump float;
uniform vec4 uColor;
uniform float uGlow;
varying vec3 vN;
void main() {
  vec3 N = normalize(vN);
  float diff = max(dot(N, normalize(vec3(0.4, 0.9, 0.55))), 0.0);
  float fill = max(dot(N, normalize(vec3(-0.6, 0.3, -0.4))), 0.0) * 0.18;
  vec3 col = uColor.rgb * (0.52 + 0.42 * diff + fill) + uColor.rgb * uGlow;
  gl_FragColor = vec4(min(col, vec3(1.0)), uColor.a);
}`, PAPER = [0.98, 0.973, 0.957], hex = (c) => "#" + c.slice(0, 3).map((x) => Math.round(clamp(x, 0, 1) * 255).toString(16).padStart(2, "0")).join("");
  function el(tag2, cls, text) {
    let n = document.createElement(tag2);
    return cls && (n.className = cls), text != null && (n.textContent = text), n;
  }
  function createIvyStage(hostEl, spec) {
    let wrap = el("figure", "ivy3d-wrap"), viewport = el("div", "ivy3d-viewport"), glCanvas = el("canvas", "ivy3d-gl");
    glCanvas.tabIndex = 0, glCanvas.setAttribute("role", "img"), glCanvas.setAttribute("aria-label", spec.label + ". Drag or use arrow keys to orbit.");
    let hudCanvas = el("canvas", "ivy3d-hud");
    hudCanvas.setAttribute("aria-hidden", "true"), viewport.append(glCanvas, hudCanvas);
    let bar = el("div", "ivy3d-bar"), caption = el("figcaption", "ivy3d-caption");
    caption.setAttribute("aria-live", "polite"), wrap.append(viewport, bar, caption), hostEl.append(wrap);
    let state = { ...spec.state }, home = { ...spec.camera, target: [...spec.camera.target] }, cam = { ...home, target: [...home.target] }, goal = { ...home, target: [...home.target] }, toggles = [], syncButtons = () => {
      for (let { key, value, btn: btn2 } of toggles) btn2.setAttribute("aria-pressed", String(state[key] === value));
    }, changed = () => {
      syncButtons(), spec.onChange?.(state);
    };
    for (let c of spec.controls || []) {
      let group = el("div", "ivy3d-group");
      group.setAttribute("role", "group"), group.setAttribute("aria-label", c.label), group.append(el("span", "ivy3d-group-label", c.label));
      for (let [value, text] of c.options) {
        let btn2 = el("button", "ivy3d-btn", text);
        btn2.type = "button", btn2.addEventListener("click", () => {
          state = { ...state, [c.key]: value, stamp: performance.now() }, changed();
        }), toggles.push({ key: c.key, value, btn: btn2 }), group.append(btn2);
      }
      bar.append(group);
    }
    let actions = el("div", "ivy3d-group");
    for (let a of spec.actions || []) {
      let btn2 = el("button", "ivy3d-btn ivy3d-action", a.label);
      btn2.type = "button", btn2.addEventListener("click", () => {
        state = { ...state, ...a.run(state), stamp: performance.now() }, changed();
      }), actions.append(btn2);
    }
    let resetBtn = el("button", "ivy3d-btn", "Reset view");
    resetBtn.type = "button", resetBtn.addEventListener("click", () => {
      goal = { ...home, target: [...home.target] };
    }), actions.append(resetBtn), bar.append(actions, el("span", "ivy3d-hint", "Drag to orbit · scroll to zoom")), syncButtons();
    let gl = glCanvas.getContext("webgl", { antialias: !0, alpha: !1 }), ctx2d = gl ? null : glCanvas.getContext("2d"), hctx = hudCanvas.getContext("2d"), prog = null, loc = {}, meshes = {};
    if (gl) {
      let sh = (type, src) => {
        let s = gl.createShader(type);
        return gl.shaderSource(s, src), gl.compileShader(s), s;
      };
      prog = gl.createProgram(), gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)), gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)), gl.linkProgram(prog);
      for (let n of ["aPos", "aNorm"]) loc[n] = gl.getAttribLocation(prog, n);
      for (let n of ["uModel", "uVP", "uColor", "uGlow"]) loc[n] = gl.getUniformLocation(prog, n);
      let mk = (arr) => {
        let buf = gl.createBuffer();
        return gl.bindBuffer(gl.ARRAY_BUFFER, buf), gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW), { buf, count: arr.length / 6 };
      };
      meshes = { box: mk(buildBox()), sphere: mk(buildSphere()), cyl: mk(buildCyl()) }, gl.enable(gl.DEPTH_TEST), gl.enable(gl.BLEND);
    }
    let dragging = !1, lx = 0, ly = 0, onDown = (ev) => {
      dragging = !0, lx = ev.clientX, ly = ev.clientY, glCanvas.setPointerCapture?.(ev.pointerId);
    }, onMove = (ev) => {
      dragging && (goal.yaw -= (ev.clientX - lx) * 8e-3, goal.pitch = clamp(goal.pitch + (ev.clientY - ly) * 6e-3, 0.08, 1.4), lx = ev.clientX, ly = ev.clientY);
    }, onUp = () => {
      dragging = !1;
    }, onWheel = (ev) => {
      ev.preventDefault(), goal.dist = clamp(goal.dist + ev.deltaY * 6e-3, home.dist * 0.55, home.dist * 1.6);
    }, onKey = (ev) => {
      let k = { ArrowLeft: [0.12, 0], ArrowRight: [-0.12, 0], ArrowUp: [0, 0.08], ArrowDown: [0, -0.08] }[ev.key];
      k && (ev.preventDefault(), goal.yaw += k[0], goal.pitch = clamp(goal.pitch + k[1], 0.08, 1.4));
    };
    glCanvas.addEventListener("pointerdown", onDown), glCanvas.addEventListener("pointermove", onMove), glCanvas.addEventListener("pointerup", onUp), glCanvas.addEventListener("pointercancel", onUp), glCanvas.addEventListener("wheel", onWheel, { passive: !1 }), glCanvas.addEventListener("keydown", onKey);
    let still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches, lastCaption = "", drawGl = (draws, vp) => {
      gl.viewport(0, 0, glCanvas.width, glCanvas.height), gl.clearColor(PAPER[0], PAPER[1], PAPER[2], 1), gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT), gl.useProgram(prog), gl.uniformMatrix4fv(loc.uVP, !1, vp), gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      let pass = (items, depthWrite) => {
        gl.depthMask(depthWrite);
        for (let d of items) {
          let m = meshes[d.mesh];
          gl.bindBuffer(gl.ARRAY_BUFFER, m.buf), gl.enableVertexAttribArray(loc.aPos), gl.vertexAttribPointer(loc.aPos, 3, gl.FLOAT, !1, 24, 0), gl.enableVertexAttribArray(loc.aNorm), gl.vertexAttribPointer(loc.aNorm, 3, gl.FLOAT, !1, 24, 12), gl.uniformMatrix4fv(loc.uModel, !1, mat4TRS(d.pos, d.rot, d.scale)), gl.uniform4f(loc.uColor, d.color[0], d.color[1], d.color[2], d.alpha), gl.uniform1f(loc.uGlow, d.glow || 0), gl.drawArrays(gl.TRIANGLES, 0, m.count);
        }
      };
      pass(draws.filter((d) => d.alpha >= 0.99), !0), pass(draws.filter((d) => d.alpha < 0.99).sort((a, b) => b.depth - a.depth), !1), gl.depthMask(!0);
    }, drawFallback = (draws, vp, w, h, dpr) => {
      ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0), ctx2d.fillStyle = hex(PAPER), ctx2d.fillRect(0, 0, w, h);
      for (let d of draws.slice().sort((a, b) => b.depth - a.depth)) {
        let m = mat4Multiply(vp, mat4TRS(d.pos, d.rot, d.scale));
        if (ctx2d.globalAlpha = d.alpha, d.mesh === "sphere") {
          let c = project(m, [0, 0, 0], w, h), e = project(m, [0.5, 0, 0], w, h);
          if (!c.visible) continue;
          ctx2d.fillStyle = hex(d.color), ctx2d.beginPath(), ctx2d.arc(c.sx, c.sy, Math.max(2, Math.hypot(e.sx - c.sx, e.sy - c.sy)), 0, TAU), ctx2d.fill();
          continue;
        }
        let corners = [];
        for (let x of [-0.5, 0.5]) for (let y of [-0.5, 0.5]) for (let z of [-0.5, 0.5]) {
          let p = project(m, [x, y, z], w, h);
          p.d > 0.05 && corners.push([p.sx, p.sy]);
        }
        if (corners.length < 3) continue;
        let poly = hull(corners);
        ctx2d.fillStyle = hex(d.color), ctx2d.strokeStyle = hex(d.color.map((c) => c * 0.6)), ctx2d.lineWidth = 1, ctx2d.beginPath(), poly.forEach(([x, y], i) => i ? ctx2d.lineTo(x, y) : ctx2d.moveTo(x, y)), ctx2d.closePath(), ctx2d.fill(), ctx2d.stroke();
      }
      ctx2d.globalAlpha = 1;
    }, drawLabels = (labels, vp, w, h, dpr) => {
      hctx.setTransform(dpr, 0, 0, dpr, 0, 0), hctx.clearRect(0, 0, w, h);
      let compact2 = w < 480;
      hctx.font = (compact2 ? "600 10px" : "600 12px") + " system-ui, -apple-system, Segoe UI, sans-serif", hctx.textBaseline = "middle";
      let padX = compact2 ? 6 : 8, bh = compact2 ? 20 : 24, gap = 6, items = labels.map((lb) => ({ ...lb, pt: project(vp, lb.p, w, h) })).filter((x) => x.pt.visible).map((lb) => {
        let bw = Math.min(w - 12, hctx.measureText(lb.text).width + padX * 2), ax = clamp(lb.pt.sx, 6, w - 6), ay = clamp(lb.pt.sy, 6, h - 6);
        return { ...lb, ax, ay, bw, x: clamp(ax - bw / 2, 6, w - bw - 6), y: clamp(ay - bh - 10, 6, h - bh - 6) };
      }).sort((a, b) => a.ay - b.ay), placed = [], hits = (r) => placed.some((p) => r.x < p.x + p.bw + gap && r.x + r.bw + gap > p.x && r.y < p.y + bh + gap && r.y + bh + gap > p.y);
      for (let it of items) {
        let cands = [[0, 0]];
        for (let s = 1; s <= 10; s++) cands.push([0, -s * (bh + gap)], [0, s * (bh + gap)], [-s * 40, 0], [s * 40, 0]);
        for (let [ox, oy] of cands) {
          let r = { x: clamp(it.x + ox, 6, w - it.bw - 6), y: clamp(it.y + oy, 6, h - bh - 6), bw: it.bw };
          if (!hits(r)) {
            it.x = r.x, it.y = r.y;
            break;
          }
        }
        placed.push(it);
      }
      for (let lb of placed) {
        let cx = clamp(lb.ax, lb.x + 4, lb.x + lb.bw - 4), cy = lb.ay < lb.y ? lb.y : lb.y + bh;
        hctx.strokeStyle = lb.color, hctx.fillStyle = lb.color, hctx.lineWidth = 1.25, Math.hypot(cx - lb.ax, cy - lb.ay) > 6 && (hctx.beginPath(), hctx.moveTo(lb.ax, lb.ay), hctx.lineTo(cx, cy), hctx.stroke(), hctx.beginPath(), hctx.arc(lb.ax, lb.ay, 2.5, 0, TAU), hctx.fill()), hctx.fillStyle = "#ffffff", hctx.beginPath(), hctx.roundRect(lb.x, lb.y, lb.bw, bh, bh / 2), hctx.fill(), hctx.stroke(), hctx.fillStyle = "#1f2328", hctx.fillText(lb.text, lb.x + padX, lb.y + bh / 2 + 0.5, lb.bw - padX * 2);
      }
      wrap.dataset.labels = String(placed.length);
    }, raf = 0, render = (now) => {
      if (raf = requestAnimationFrame(render), document.hidden) return;
      let rect = viewport.getBoundingClientRect(), w = Math.max(240, Math.round(rect.width)), h = Math.max(200, Math.round(rect.height)), dpr = Math.min(2, window.devicePixelRatio || 1);
      (glCanvas.width !== Math.round(w * dpr) || glCanvas.height !== Math.round(h * dpr)) && (glCanvas.width = hudCanvas.width = Math.round(w * dpr), glCanvas.height = hudCanvas.height = Math.round(h * dpr));
      for (let k of ["yaw", "pitch", "dist"]) cam[k] = lerp(cam[k], goal[k], 0.12);
      for (let i = 0; i < 3; i++) cam.target[i] = lerp(cam.target[i], goal.target[i], 0.12);
      let cp = Math.cos(cam.pitch), eye = [cam.target[0] + cam.dist * cp * Math.sin(cam.yaw), cam.target[1] + cam.dist * Math.sin(cam.pitch), cam.target[2] + cam.dist * cp * Math.cos(cam.yaw)], fov = (w < 480 ? 50 : 40) * Math.PI / 180, vp = mat4Multiply(mat4Perspective(fov, w / h, 0.1, 80), mat4LookAt(eye, cam.target)), draws = [], labels = [], push = (mesh, pos, scale, color, o = {}) => {
        let depth = Math.hypot(pos[0] - eye[0], pos[1] - eye[1], pos[2] - eye[2]);
        draws.push({ mesh, pos, scale, rot: o.rot || [0, 0, 0], color, alpha: o.alpha ?? 1, glow: o.glow || 0, depth });
      }, api = {
        box: (pos, scale, color, o) => push("box", pos, scale, color, o),
        sphere: (pos, r, color, o) => push("sphere", pos, [r * 2, r * 2, r * 2], color, o),
        cyl: (pos, scale, color, o) => push("cyl", pos, scale, color, o),
        beam: (a, b, r, color, o = {}) => {
          let dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], len = Math.hypot(dx, dy, dz) || 1, rot = [Math.acos(clamp(dy / len, -1, 1)), Math.atan2(dx, dz), 0];
          push("cyl", [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [r * 2, len, r * 2], color, { ...o, rot });
        },
        label: (p, text, color) => labels.push({ p, text, color }),
        caption: (text) => {
          text !== lastCaption && (lastCaption = text, caption.textContent = text);
        },
        since: (stamp2) => still ? 99 : (now - (stamp2 || 0)) / 1e3
      };
      spec.scene(state, still ? 2.5 : now / 1e3, api), gl && prog ? drawGl(draws, vp) : ctx2d && drawFallback(draws, vp, w, h, dpr), hctx && drawLabels(labels, vp, w, h, dpr);
    };
    return raf = requestAnimationFrame(render), wrap.dataset.renderer = gl ? "webgl" : "canvas2d", {
      update(next) {
        state = { ...state, ...next }, syncButtons();
      },
      getState() {
        return { ...state };
      },
      destroy() {
        cancelAnimationFrame(raf), glCanvas.removeEventListener("wheel", onWheel), wrap.remove();
      }
    };
  }
  var C = {
    page: [0.93, 0.89, 0.8],
    edge: [0.36, 0.32, 0.27],
    key: [0.11, 0.35, 0.72],
    keyNew: [0.71, 0.36, 0.05],
    ok: [0.1, 0.48, 0.24],
    bad: [0.75, 0.15, 0.13],
    zero: [0.72, 0.72, 0.72],
    tape: [0.86, 0.93, 0.87],
    ink: [0.3, 0.3, 0.32]
  }, COLOR = { ok: "#1a7a3d", bad: "#b42318", key: "#1d4ed8", ink: "#57534e", amber: "#b45309" };
  function btreePhaseOf(s, api) {
    return s.phase !== "crash" ? s.phase : s.wal && api.since(s.stamp) > 1.4 ? "recovered" : "crash";
  }
  function btreeScene(s, t, api) {
    let phase = btreePhaseOf(s, api), split = phase !== "before", lost = phase === "crash" && !s.wal, torn = phase === "crash", root = [0, 1.55, -0.4], left = [-1.7, -0.15, -0.4], right = [1.7, -0.15, -0.4], slab = [2.6, 0.32, 1.5];
    api.box([0, -1.2, 0.2], [8.6, 0.12, 5.2], [0.9, 0.87, 0.82]), api.box(root, slab, C.page), (split ? [40] : []).forEach((k, i) => api.box([root[0] + 0.6 + i * 0.4, root[1] + 0.25, root[2]], [0.3, 0.18, 0.5], C.keyNew)), api.box([root[0] - 0.6, root[1] + 0.25, root[2]], [0.3, 0.18, 0.5], C.key);
    let leftKeys = split ? [10, 20, 30] : [10, 20, 30, 40];
    if (api.box(left, slab, C.page), leftKeys.forEach((k, i) => api.box([left[0] - 0.9 + i * 0.6, left[1] + 0.25, left[2]], [0.42, 0.2, 0.7], C.key)), api.beam([root[0] - 0.6, root[1] - 0.16, root[2]], [left[0], left[1] + 0.16, left[2]], 0.035, C.ink), split) {
      let pageColor = lost ? C.zero : torn ? [0.96, 0.84, 0.8] : C.page;
      api.box(right, slab, pageColor), torn || [40, 50].forEach((k, i) => api.box([right[0] - 0.3 + i * 0.6, right[1] + 0.25, right[2]], [0.42, 0.2, 0.7], i ? C.keyNew : C.key)), torn && [40, 50].forEach((k, i) => api.box([right[0] - 0.3 + i * 0.6, right[1] + 0.25, right[2]], [0.42, 0.2, 0.7], C.bad, { alpha: 0.25 })), api.beam([root[0] + 0.6, root[1] - 0.16, root[2]], [right[0], right[1] + 0.16, right[2]], 0.035, torn ? C.bad : C.ink);
    }
    let records = split && s.wal ? ["page #2 image", "page #1 image", "page #0 image", "commit"] : [], tapeZ = 1.65;
    api.box([0, -0.95, tapeZ], [7.4, 0.08, 0.7], C.tape);
    let grow = Math.min(1, api.since(s.stamp) / 0.9);
    if (records.forEach((r, i) => {
      let x = -3.1 + i * 0.95, y = phase === "split" ? lerp(0.6, -0.78, clamp(grow * 4 - i, 0, 1)) : -0.78;
      api.box([x, y, tapeZ], [0.82, 0.24, 0.55], i === 3 ? [0.05, 0.4, 0.2] : C.ok);
    }), phase === "recovered") {
      let pulse = 0.5 + 0.5 * Math.sin(t * 5);
      api.beam([-3.1, -0.66, tapeZ], [right[0], right[1] - 0.16, right[2]], 0.03, C.ok, { alpha: 0.5 + pulse * 0.4 });
    }
    if (torn && api.sphere([2.6, 1.3, 0.6], 0.22 + 0.04 * Math.sin(t * 8), C.bad, { glow: 0.3 }), torn && api.label([2.6, 1.3, 0.6], "⚡ Power cut", COLOR.bad), api.label(root, split ? "Page #0 parent: 40 → page #2" : "Page #0 parent", COLOR.ink), api.label(left, split ? "Page #1 leaf: 10 20 30" : "Page #1 leaf: 10 20 30 40 (full)", COLOR.key), split) {
      let text = lost ? "Page #2: all zeros, 40 50 lost" : torn ? "Page #2: torn by power cut" : phase === "recovered" ? "Page #2 rebuilt: 40 50" : "Page #2 leaf: 40 50";
      api.label(right, text, lost || torn ? COLOR.bad : phase === "recovered" ? COLOR.ok : COLOR.key);
    }
    api.label([-1.2, -0.7, tapeZ], s.wal ? records.length ? "Log: 3 page images + commit" : "Log ON: empty so far" : "Log OFF: nothing saved", s.wal ? COLOR.ok : COLOR.ink);
    let cap = {
      before: "Leaf page #1 is full with keys 10, 20, 30, 40. Press Insert 50 to split it.",
      split: s.wal ? "Split done: page #1 keeps 10, 20, 30, new page #2 holds 40, 50. The log saved a full copy of all three pages first." : "Split done in memory: page #1 keeps 10, 20, 30, new page #2 holds 40, 50. Nothing was logged. Now pull the power.",
      crash: s.wal ? "Power lost mid-split. Page #2 never reached the disk. Recovery is reading the log…" : "Power lost mid-split with the log off. The parent points at page #2, but page #2 is all zeros: keys 40 and 50 are gone.",
      recovered: "Restart: recovery copied the saved page #2 image from the log back onto the disk. All five keys are readable."
    };
    api.caption(cap[phase]);
  }
  var btreeSpec = (initial) => ({
    label: "Three 4 KB B+Tree pages above a write-ahead log tape",
    camera: { yaw: 0.35, pitch: 0.4, dist: 7.6, target: [0, 0.35, 0.3] },
    state: { wal: !1, phase: "before", ...initial },
    controls: [{ key: "wal", label: "Write-ahead log", options: [[!1, "Log OFF"], [!0, "Log ON"]] }],
    actions: [
      { label: "Insert 50 (leaf split)", run: () => ({ phase: "split" }) },
      { label: "⚡ Pull power mid-split", run: () => ({ phase: "crash" }) },
      { label: "Start over", run: () => ({ phase: "before" }) }
    ],
    scene: btreeScene,
    onChange: initial.onChange
  });
  function mountBtreeWal3dStage(container, initialState = {}) {
    return createIvyStage(container, btreeSpec(initialState));
  }

  // <stdin>
  var activeStages = [], clearStages = () => {
    for (let s of activeStages) s.destroy();
    activeStages = [];
  }, STAGE_LESSONS = /* @__PURE__ */ new Set(["torn", "walrule", "redo"]);
  function stageBlock(intro, initial = {}) {
    let host = el2("div", { class: "stage-3d" });
    return activeStages.push(mountBtreeWal3dStage(host, initial)), el2("div", { class: "stage-3d-block" }, [el2("p", { html: intro }), host]);
  }
  var $ = (sel, root = document) => root.querySelector(sel), el2 = (tag2, attrs = {}, children = []) => {
    let n = document.createElement(tag2);
    for (let [k, v] of Object.entries(attrs))
      k === "html" ? n.innerHTML = v : k === "text" ? n.textContent = v : k.startsWith("on") ? n.addEventListener(k.slice(2), v) : n.setAttribute(k, v);
    for (let c of children) n.append(c);
    return n;
  }, svgNS = "http://www.w3.org/2000/svg", svg = (tag2, attrs = {}, text) => {
    let n = document.createElementNS(svgNS, tag2);
    for (let [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    return text != null && (n.textContent = text), n;
  }, btn = (text, onclick, cls = "classic-button") => el2("button", { type: "button", class: cls, text, onclick });
  function toggle(options, value, onchange) {
    let wrap = el2("div", { class: "toggle", role: "group" }), buttons = options.map(([v, text]) => el2("button", { type: "button", text, "aria-pressed": String(v === value), onclick: (ev) => {
      for (let other of buttons) other.setAttribute("aria-pressed", "false");
      ev.currentTarget.setAttribute("aria-pressed", "true"), onchange(v);
    } }));
    return buttons.forEach((b) => wrap.append(b)), wrap;
  }
  function flowCards(cards, note) {
    let grid = el2("div", { class: "flow-cards" }, cards.map(([kind, title, body]) => el2("div", { class: `flow-card ${kind}` }, [el2("strong", { text: title }), el2("span", { text: body })])));
    return el2("div", { class: "flow" }, [grid, el2("p", { class: "flow-note", text: note })]);
  }
  var labelled = (text, node) => el2("div", {}, [el2("span", { text }), el2("br"), node]);
  function pageCard(d, opts = {}) {
    let card = el2("div", { class: "page" + (d.status !== "ok" ? " bad" : "") + (opts.cache ? " cache" : "") });
    if (card.append(el2("h4", { text: `${opts.cache ? "OS cache · " : ""}page ${d.id}${d.type ? " · " + d.type : ""}` })), d.status === "uninitialized")
      return card.append(el2("div", { class: "meta", text: "never written: all zeros" })), card.append(el2("div", { class: "keys" }, [el2("span", { class: "gone", text: opts.expected ? "expected " + opts.expected.join(", ") : "—" })])), card;
    d.status === "torn" && card.append(el2("div", { class: "meta", text: "checksum mismatch: TORN" })), card.append(el2("div", { class: "meta", text: opts.hideLsn ? `free ${d.free} B` : `pageLSN ${d.lsn} · free ${d.free} B` }));
    let keys = el2("div", { class: "keys" });
    for (let c of d.cells) keys.append(el2("span", { text: d.type === "leaf" ? `${c.key}` : c.key === 0 ? `→p${c.child}` : `${c.key}→p${c.child}`, class: opts.highlight?.includes(c.key) ? "new" : "" }));
    return d.cells.length || keys.append(el2("span", { text: "empty" })), card.append(keys), card;
  }
  function pagesView(db, ids, opts = {}) {
    let wrap = el2("div", { class: "pages" });
    for (let id of ids) wrap.append(pageCard(db.tree.describe(id), opts));
    return wrap;
  }
  function logView(wal, opts = {}) {
    let box = el2("div", { class: "log" });
    wal.records.length || box.append(el2("div", { class: "rec", html: "<span>—</span><span>log is empty</span>" }));
    for (let r of wal.records) {
      let cls = ["rec"];
      r.lsn <= wal.flushedLSN && cls.push("flushed"), opts.lost?.includes(r.lsn) && cls.push("lost"), r.type === "clr" && cls.push("clr"), r.type.startsWith("ckpt") && cls.push("ckpt"), opts.cutBefore && r.lsn < opts.cutBefore && cls.push("cut");
      let text = `${r.txid} ${r.type}`;
      r.type === "update" && (text += ` p${r.pageId} key ${r.key}: ${r.before ?? "∅"} → ${r.after}`), r.type === "clr" && (text += ` p${r.pageId} key ${r.key} := ${r.after ?? "∅"}, undoNext ${r.undoNextLSN}`), (r.type === "split" || r.type === "fpw") && (text += ` p${r.pageId} full image`), r.type === "ckpt-end" && (text += ` att ${JSON.stringify(Object.keys(r.att))} dpt ${JSON.stringify(r.dpt)}`), r.type === "root" && (text += ` = p${r.rootId}`), box.append(el2("div", { class: cls.join(" "), html: `<span>${r.lsn}</span><span>${text}</span>` }));
    }
    return box.append(el2("div", { class: "rec", html: `<span></span><span>durable to LSN <b>${wal.flushedLSN}</b></span>` })), box;
  }
  var tag = (text, kind = "") => el2("span", { class: "tag " + kind, text }), interactives = {
    torn(root) {
      let wal = !1, out = el2("div"), summary = el2("p", { class: "summary" }), show = () => {
        out.innerHTML = "";
        let d = tornSplitDemo({ wal });
        out.append(el2("p", { class: "flip", html: `Before: one leaf, keys <b>${d.before.keys.join(", ")}</b>. Insert 50 → split: left ${d.res.leftKeys.join(",")} · right ${d.res.rightKeys.join(",")} · new parent (page ${d.db.tree.rootId}).` })), out.append(el2("p", { class: "flip", html: "All three write() calls returned 4096. The OS flushed the parent and the old leaf. Power lost. The disk now holds:" })), out.append(pagesView(d.db, d.pages.map((p) => p.id), { expected: d.res.rightKeys, hideLsn: !0 }));
        let lost = d.readKeys.filter((r) => r.status !== "ok").map((r) => r.key);
        summary.innerHTML = "", summary.append(wal ? tag("log on: recovered", "ok") : tag("log off", "bad"), " ", lost.length ? `Reading keys 40 and 50 follows the parent to page ${d.res.rightId}, which is zeros. ${lost.length} of 5 keys gone.` : "All 5 keys read back. Recovery restored page " + d.res.rightId + " from the full image in the log, then replayed the insert of 50."), wal && out.append(el2("p", { class: "flip", text: "Log records (green = durable before the crash):" }), logView(d.db.wal));
      };
      root.append(el2("div", { class: "controls" }, [labelled("Write-ahead log", toggle([[!1, "Log OFF"], [!0, "Log ON"]], !1, (v) => {
        wal = v, out.childElementCount && show();
      })), el2("div", { class: "row-buttons" }, [btn("⚡ Pull power mid-split", show)])]), summary, out);
    },
    slotted(root) {
      let valSize = 100, page = newPage(1, 1), next = 1, diagram = svg("svg", { class: "layout", viewBox: "0 0 400 120", role: "img", "aria-label": "Byte layout of one 4 KB page" }), readout = el2("div", { class: "readout" }), status = el2("p", { class: "summary" }), draw = () => {
        diagram.innerHTML = "";
        let X = (b) => 10 + b / 4096 * 380;
        diagram.append(svg("rect", { x: 10, y: 30, width: 380, height: 40, fill: "#fff", stroke: "#000080" })), diagram.append(svg("rect", { x: X(0), y: 30, width: X(32) - X(0), height: 40, fill: "#000080" })), diagram.append(svg("rect", { x: X(32), y: 30, width: X(slotEnd(page)) - X(32), height: 40, fill: "#c58a00" }));
        for (let c of cells(page)) diagram.append(svg("rect", { x: X(c.off), y: 30, width: Math.max(1, X(c.off + c.size) - X(c.off)), height: 40, fill: "#b7c0da", stroke: "#fff", "stroke-width": 0.5 }));
        diagram.append(svg("text", { x: 10, y: 20, "font-size": 12 }, "header")), diagram.append(svg("text", { x: X(32) + 2, y: 90, "font-size": 12, fill: "#8a5a00" }, "slots →")), diagram.append(svg("text", { x: 300, y: 90, "font-size": 12, "text-anchor": "end" }, "← cells")), diagram.append(svg("text", { x: 390, y: 20, "font-size": 12, "text-anchor": "end" }, "byte 4096"));
        let holes = 4096 - cellStart(page) - cells(page).reduce((s, c) => s + c.size, 0);
        readout.innerHTML = `cells: <b class="big">${cellCount(page)}</b> free gap: <b>${freeSpace(page)} B</b> (slots end ${slotEnd(page)}, cells start ${cellStart(page)})<br>holes from deletes: <b>${holes} B</b>`;
      }, add = () => {
        let ok = pageInsert(page, next, "x".repeat(valSize));
        status.innerHTML = "", status.append(ok ? tag("inserted key " + next, "ok") : tag("refused: page full", "bad"), ok ? "" : ` needs ${6 + valSize + 2} B, gap is ${freeSpace(page)} B`), ok && next++, draw();
      };
      root.append(el2("div", { class: "lab-row" }, [diagram, el2("div", { class: "controls" }, [
        labelled("Value size per cell", toggle([[20, "20 B"], [100, "100 B"], [500, "500 B"]], 100, (v) => {
          valSize = v;
        })),
        el2("div", { class: "row-buttons" }, [btn("Insert one cell", add), btn("Fill until refused", () => {
          let n = 0;
          for (; pageInsert(page, next, "x".repeat(valSize)); )
            next++, n++;
          status.innerHTML = "", status.append(tag(`${n} inserted, then refused`, "warn")), draw();
        }), btn("Delete lowest key", () => {
          let c = cells(page)[0];
          c && (pageDelete(page, c.key), status.innerHTML = "", status.append(tag(`deleted key ${c.key}: slot gone, ${c.size} bytes stay as a hole`, "warn"))), draw();
        }), btn("Compact", () => {
          compact(page), status.innerHTML = "", status.append(tag("compacted: holes became free gap", "ok")), draw();
        }), btn("Reset page", () => {
          page = newPage(1, 1), next = 1, status.innerHTML = "", draw();
        })]),
        readout
      ])]), status), draw();
    },
    btree(root) {
      let maxCells = 4, pager, tree, next, out = el2("div"), readout = el2("div", { class: "readout" }), scan = el2("p", { class: "summary" }), reset = () => {
        pager = new Pager(), tree = new BTree(pager, { maxCells }), next = 1, scan.textContent = "", draw();
      }, draw = (hl = []) => {
        out.innerHTML = "";
        let levels = [], ids = [tree.rootId];
        for (; ids.length; ) {
          levels.push(ids);
          let nextIds = [];
          for (let id of ids) {
            let d = tree.describe(id);
            d.type === "internal" && nextIds.push(...d.children);
          }
          ids = nextIds;
        }
        levels.forEach((lv, i) => {
          out.append(el2("p", { class: "flip", text: i === 0 ? "root" : i === levels.length - 1 ? "leaves (values live only here, linked left to right)" : "internal" })), out.append(pagesView({ tree }, lv, { highlight: hl, hideLsn: !0 }));
        }), readout.innerHTML = `keys: <b>${next - 1}</b> · height: <b class="big">${tree.height()}</b> max entries per page: ${maxCells}`;
      }, insert = (n) => {
        let last = null;
        for (let i = 0; i < n; i++)
          last = tree.insert(next, "v" + next), next++;
        draw(last?.split ? [last.separator] : []), scan.innerHTML = "", last?.split && scan.append(tag("split", "warn"), ` leaf page ${last.leftId} kept ${last.leftKeys.join(",")}; new page ${last.rightId} took ${last.rightKeys.join(",")}; separator ${last.separator} went up.`);
      };
      root.append(el2("div", { class: "controls" }, [
        labelled("Max entries per page (fanout)", toggle([[3, "3"], [4, "4"], [8, "8"]], 4, (v) => {
          maxCells = v, reset();
        })),
        el2("div", { class: "row-buttons" }, [btn("Insert next key", () => insert(1)), btn("Insert 5", () => insert(5)), btn("Range scan 3…9", () => {
          let r = tree.range(3, 9), leaves = /* @__PURE__ */ new Set(), { leaf } = tree.findLeaf(3);
          for (; leaf && (leaves.add(pageId(leaf)), !(cells(leaf).some((c) => c.key > 9) || !rightSibling(leaf))); )
            leaf = tree.page(rightSibling(leaf));
          scan.innerHTML = "", scan.append(tag("scan", "ok"), ` found ${r.map((c) => c.key).join(", ") || "nothing"} by walking ${leaves.size} leaf page(s) via sibling links; never climbed back up.`);
        }), btn("Reset", reset)]),
        readout
      ]), scan, out), reset();
    },
    walrule(root) {
      let enforce = !0, out = el2("div"), summary = el2("p", { class: "summary" }), run = () => {
        out.innerHTML = "", summary.innerHTML = "";
        let db = new Db({ walRule: enforce, maxCells: 8 }), t = db.begin();
        db.put(t, 1, "a"), db.put(t, 2, "b"), db.commit(t), db.flushAll(), db.logRoot(), db.wal.flush();
        let t2 = db.begin();
        db.put(t2, 3, "c"), db.put(t2, 4, "d");
        let leaf = db.tree.pages.get(1), before = logView(db.wal);
        try {
          db.pager.write(leaf), db.pager.fsync(), summary.append(tag("page written ahead of the log", "bad"), ` pageLSN ${pageLSN(leaf)} reached disk while the log is durable only to ${db.wal.flushedLSN}.`), db.crash(), out.append(el2("p", { class: "flip", text: "After the crash, the log is cut at the durable point. The page on disk holds keys 3 and 4 that no surviving record describes:" }), pagesView(db, [1]), logView(db.wal));
          let tr = db.recover();
          out.append(el2("p", { class: "summary", html: `Recovery found ${tr.analysis.att && Object.keys(tr.analysis.att).length} open transaction(s) in the log, so it had nothing to undo. Keys 3 and 4 stay on disk forever, uncommitted: <b>silent corruption</b>.` }));
        } catch (e) {
          summary.append(tag("refused", "ok"), " " + e.message), db.wal.flush(), db.pager.write(leaf), db.pager.fsync(), out.append(el2("p", { class: "flip", text: "Log before the attempt (records past the durable line are not on disk yet):" }), before, el2("p", { class: "flip", html: `The engine flushes the log first. Now it is durable to <b>${db.wal.flushedLSN}</b>, so the page with pageLSN ${pageLSN(leaf)} is written: disk page 1 holds keys <b>${cells(db.pager.read(1).page).map((c) => c.key).join(", ")}</b>.` }), logView(db.wal));
        }
      };
      root.append(el2("div", { class: "controls" }, [labelled("WAL-before-data rule", toggle([[!0, "Enforced"], [!1, "Off"]], !0, (v) => {
        enforce = v;
      })), el2("div", { class: "row-buttons" }, [btn("Write the page before its log records are durable", run)])]), summary, out);
    },
    policy(root) {
      let force = !1, steal = !0, out = el2("div"), summary = el2("p", { class: "summary" }), run = () => {
        out.innerHTML = "", summary.innerHTML = "";
        let db = new Db({ force, steal, maxCells: 16 }), t1 = db.begin();
        for (let k = 1; k <= 3; k++) db.put(t1, k, "a" + k);
        let t2 = db.begin();
        db.put(t2, 100, "open");
        let stealNote = "";
        try {
          db.flushPage(1), stealNote = "Steal on: page 1 flushed while T2 is open (holds T2's key 100).";
        } catch (e) {
          stealNote = `No-steal: ${e.message}.`;
        }
        let w0 = db.pager.stats.diskWrites, f0 = db.pager.stats.fsyncs;
        db.commit(t1);
        let cost = `commit(T1) cost: ${db.pager.stats.fsyncs - f0} page fsync(s), ${db.pager.stats.diskWrites - w0} page write(s), plus 1 log flush.${db.skipped?.length ? ` Page ${db.skipped.join(", ")} could not be forced: no-steal, and T2 still holds it.` : ""}`;
        db.logRoot(), db.wal.flush(), db.crash();
        let tr = db.recover(), redone = tr.redo.filter((r) => r.action.startsWith("redo")).length, undone = tr.undo.filter((r) => r.action.startsWith("undo")).length;
        summary.append(tag(`force ${force ? "on" : "off"} · steal ${steal ? "on" : "off"}`), " " + cost), out.append(el2("p", { class: "flip", text: stealNote }), el2("p", { class: "flip", html: `Crash, then recovery: <b>${redone}</b> record(s) redone (committed work missing from disk), <b>${undone}</b> update(s) undone (uncommitted work on disk).` }), el2("p", { class: "flip", html: `Read back: key 1 = ${db.get(1).val ?? "absent"}, key 100 = ${db.get(100).val ?? "absent"}` }));
      };
      root.append(el2("div", { class: "controls" }, [labelled("Force (flush all dirty pages at commit)", toggle([[!1, "No-force"], [!0, "Force"]], !1, (v) => {
        force = v;
      })), labelled("Steal (flush pages of open transactions)", toggle([[!0, "Steal"], [!1, "No-steal"]], !0, (v) => {
        steal = v;
      })), el2("div", { class: "row-buttons" }, [btn("Commit T1, leave T2 open, crash, recover", run)])]), summary, out);
    },
    checkpoint(root) {
      let db = new Db({ maxCells: 16 }), t1 = db.begin();
      db.put(t1, 1, "a"), db.commit(t1);
      let straggler = db.begin();
      db.put(straggler, 2, "b");
      let t3 = db.begin();
      db.put(t3, 3, "c"), db.commit(t3);
      let out = el2("div"), readout = el2("div", { class: "readout" }), draw = () => {
        out.innerHTML = "";
        let cut = db.truncatePoint();
        readout.innerHTML = `dirty pages (recLSN): <b>${JSON.stringify(Object.fromEntries(db.dirty))}</b><br>open transactions (first LSN): <b>${JSON.stringify(Object.fromEntries([...db.active].map(([k, v]) => [k, v.firstLSN])))}</b><br>checkpoint at: <b>${db.master ?? "none"}</b><br>log may be cut before LSN: <b class="big">${Number.isFinite(cut) ? cut : "—"}</b>`, out.append(logView(db.wal, { cutBefore: Number.isFinite(cut) ? cut : 0 }));
      };
      root.append(el2("div", { class: "controls" }, [el2("div", { class: "row-buttons" }, [btn("Take fuzzy checkpoint", () => {
        db.checkpoint(), draw();
      }), btn("Flush dirty page 1", () => {
        db.flushAll(), draw();
      }), btn("Commit the straggler", () => {
        db.active.has(straggler) && db.commit(straggler), draw();
      }), btn("Cut the log", () => {
        db.truncateLog(), draw();
      }), btn("New transaction", () => {
        let t = db.begin();
        db.put(t, 10 + db.wal.nextLSN, "z"), db.commit(t), draw();
      })]), readout]), out), draw();
    },
    redo(root) {
      let flushIds = "none", out = el2("div"), summary = el2("p", { class: "summary" }), run = (twice) => {
        out.innerHTML = "", summary.innerHTML = "";
        let db = new Db({ maxCells: 3 }), t = db.begin();
        for (let k of [10, 20, 30, 40, 50]) db.put(t, k, "r" + k);
        db.commit(t), db.logRoot(), db.wal.flush();
        let ids = [...db.tree.pages.keys()], flushed = flushIds === "none" ? [] : flushIds === "half" ? ids.filter((_, i) => i % 2 === 0) : ids;
        db.partialFlush(flushed), db.crash(), out.append(el2("p", { class: "flip", text: `Disk after crash (flushed pages ${flushed.join(", ") || "none"}):` }), pagesView(db, ids));
        let tr = db.recover(), list = el2("ol", { class: "steps" });
        for (let r of tr.redo) list.append(el2("li", { text: `LSN ${r.lsn} page ${r.pageId}: ${r.action}` }));
        if (out.append(el2("p", { class: "flip", html: `Analysis: redo starts at LSN <b>${tr.analysis.redoFrom}</b>, dirty page table ${JSON.stringify(tr.analysis.dpt)}.` }), list), twice) {
          let applied = db.recover().redo.filter((r) => r.action.startsWith("redo") || r.action.startsWith("restore")).length;
          out.append(el2("p", { class: "summary", html: `Second recovery run: <b>${applied}</b> records applied; every one skipped by the pageLSN check.` }));
        }
        out.append(el2("p", { class: "flip", text: "After recovery:" }), pagesView(db, ids));
        let ok = [10, 20, 30, 40, 50].every((k) => db.get(k).status === "ok");
        summary.append(ok ? tag("all 5 keys read back", "ok") : tag("keys missing", "bad"));
      };
      root.append(el2("div", { class: "controls" }, [labelled("Pages that reached disk before the crash", toggle([["none", "None"], ["half", "Every other"], ["all", "All"]], "none", (v) => {
        flushIds = v;
      })), el2("div", { class: "row-buttons" }, [btn("Crash and recover", () => run(!1)), btn("Crash, recover, recover again", () => run(!0))])]), summary, out);
    },
    undo(root) {
      let steps = 2, out = el2("div"), summary = el2("p", { class: "summary" }), run = () => {
        out.innerHTML = "", summary.innerHTML = "";
        let db = new Db({ maxCells: 16 }), t0 = db.begin();
        db.put(t0, 1, "old1"), db.put(t0, 2, "old2"), db.commit(t0), db.flushAll(), db.logRoot(), db.wal.flush();
        let loser = db.begin();
        db.put(loser, 1, "NEW1"), db.put(loser, 2, "NEW2"), db.put(loser, 3, "NEW3"), db.wal.flush(), db.tree.writeAll(), db.pager.fsync(), db.crash(), out.append(el2("p", { class: "flip", text: "Disk at crash: the loser T2 never committed, yet its three values are on the page." }), pagesView(db, [1]));
        let tr1 = db.recover({ crashAfterUndoSteps: steps }), l1 = el2("ol", { class: "steps" });
        for (let u of tr1.undo) l1.append(el2("li", { text: `${u.txid}: ${u.action}` }));
        tr1.crashedDuringUndo && l1.append(el2("li", { class: "now", text: "⚡ power lost during undo" })), out.append(el2("p", { class: "flip", text: "First recovery:" }), l1);
        let clrs = db.wal.records.filter((r) => r.type === "clr").length;
        if (tr1.crashedDuringUndo) {
          let tr2 = db.recover(), l2 = el2("ol", { class: "steps" });
          for (let r of tr2.redo.filter((r2) => r2.action.startsWith("redo clr"))) l2.append(el2("li", { text: `redo: LSN ${r.lsn} ${r.action}` }));
          for (let u of tr2.undo) l2.append(el2("li", { text: `${u.txid}: ${u.action}` }));
          out.append(el2("p", { class: "flip", text: "Second recovery:" }), l2), clrs = db.wal.records.filter((r) => r.type === "clr").length;
        }
        out.append(el2("p", { class: "flip", text: "Page after recovery:" }), pagesView(db, [1]), logView(db.wal));
        let good = db.get(1).val === "old1" && db.get(2).val === "old2" && db.get(3).status === "missing";
        summary.append(good ? tag("loser fully undone, exactly once", "ok") : tag("wrong state", "bad"), ` ${clrs} compensation records in total for 3 updates.`);
      };
      root.append(el2("div", { class: "controls" }, [labelled("Undo steps before the second crash", toggle([[1, "1"], [2, "2"], [0, "no second crash"]], 2, (v) => {
        steps = v;
      })), el2("div", { class: "row-buttons" }, [btn("Crash, recover, crash during undo, recover", run)])]), summary, out);
    },
    capstone(root) {
      let committer = "A", tearTarget = "leaf", checksums = !0, out = el2("div"), summary = el2("p", { class: "summary" }), run = () => {
        out.innerHTML = "", summary.innerHTML = "";
        let db = new Db({ maxCells: 4, fullPageWrites: !0 }), t0 = db.begin();
        for (let k of [10, 20, 30]) db.put(t0, k, "base" + k);
        db.commit(t0), db.flushAll(), db.logRoot(), db.checkpoint();
        let A = db.begin(), Bt = db.begin();
        db.put(A, 15, "A15"), db.put(Bt, 25, "B25"), db.put(A, 40, "A40"), db.put(Bt, 50, "B50");
        let winner = committer === "A" ? A : Bt;
        db.commit(winner), db.logRoot(), db.wal.flush();
        let ids = [...db.tree.pages.keys()], leafIds = ids.filter((id) => pageType(db.tree.pages.get(id)) === 1), tearId = tearTarget === "leaf" ? leafIds[leafIds.length - 1] : db.tree.rootId;
        db.tree.writeAll(), db.pager.tornNext = !0, db.pager.fsync([tearId]), db.pager.fsync(), db.crash();
        let diskStatus = ids.map((id) => ({ id, status: db.pager.read(id).status }));
        if (out.append(el2("p", { class: "flip", html: `Disk at crash: page ${tearId} tore. Checksum check says: <b>${diskStatus.find((d) => d.id === tearId).status}</b>.` }), pagesView(db, ids)), !checksums)
          for (let [id, p] of db.pager.disk) stamp(p);
        let tr = db.recover(), restored = tr.redo.filter((r) => r.action.startsWith("restore")).length, redone = tr.redo.filter((r) => r.action.startsWith("redo")).length, undone = tr.undo.filter((r) => r.action.startsWith("undo")).length;
        out.append(el2("p", { class: "flip", html: `Recovery: <b>${restored}</b> torn/missing page(s) restored from full images, <b>${redone}</b> records redone, <b>${undone}</b> loser update(s) undone with CLRs.` }), el2("p", { class: "flip", text: "After recovery:" }), pagesView(db, ids), logView(db.wal));
        let winKeys = committer === "A" ? [15, 40] : [25, 50], loseKeys = committer === "A" ? [25, 50] : [15, 40], checks = [
          ["base rows 10, 20, 30 readable", [10, 20, 30].every((k) => db.get(k).val === "base" + k)],
          [`committed ${committer} rows ${winKeys.join(", ")} readable`, winKeys.every((k) => db.get(k).status === "ok")],
          [`loser rows ${loseKeys.join(", ")} absent`, loseKeys.every((k) => db.get(k).status === "missing")],
          ["every leaf well-formed: slots point inside the cell area, keys sorted", [...db.tree.pages.values()].filter((p) => pageType(p) === 1).every(wellFormed)],
          ["range scan 10…50 in order", (() => {
            let r = db.tree.range(10, 50).map((c) => c.key);
            return r.every((k, i) => i === 0 || k > r[i - 1]);
          })()]
        ], list = el2("ul", { class: "steps" });
        for (let [name, ok] of checks) list.append(el2("li", {}, [tag(ok ? "pass" : "FAIL", ok ? "ok" : "bad"), " " + name]));
        out.append(list), summary.append(checks.every((c) => c[1]) ? tag("full recovery verified", "ok") : tag(checksums ? "verification failed" : "checksums off: corruption went unnoticed", "bad"));
      };
      root.append(el2("div", { class: "controls" }, [labelled("Which transaction commits", toggle([["A", "A commits"], ["B", "B commits"]], "A", (v) => {
        committer = v;
      })), labelled("Which page tears", toggle([["leaf", "A leaf"], ["root", "The root"]], "leaf", (v) => {
        tearTarget = v;
      })), labelled("Checksums", toggle([[!0, "On"], [!1, "Off"]], !0, (v) => {
        checksums = v;
      })), el2("div", { class: "row-buttons" }, [btn("⚡ Run the crash lab", run)])]), summary, out);
    }
  };
  function workedDiagram(id) {
    let pic = svg("svg", { viewBox: "0 0 640 160", role: "img", "aria-label": `Worked example diagram for lesson ${id}` });
    return id === 1 ? pic.append(
      svg("text", { x: 18, y: 24, class: "lbl" }, "Power Cut Mid-Split: Parent Reaches Disk Before Page #2"),
      svg("rect", { x: 18, y: 40, width: 175, height: 64, rx: 6, fill: "#eef4ff", stroke: "#1d4ed8", "stroke-width": 1.5 }),
      svg("text", { x: 105, y: 65, "text-anchor": "middle", class: "lbl mono" }, "Page #0 (Parent)"),
      svg("text", { x: 105, y: 88, "text-anchor": "middle", class: "lbl muted" }, "40 -> Page #2 (flushed)"),
      svg("line", { x1: 193, y1: 72, x2: 235, y2: 72, stroke: "#800000", "stroke-width": 2 }),
      svg("rect", { x: 237, y: 40, width: 180, height: 64, rx: 6, fill: "#fdf2f2", stroke: "#800000", "stroke-width": 1.5 }),
      svg("text", { x: 327, y: 65, "text-anchor": "middle", class: "lbl bad" }, "Page #2 (No WAL)"),
      svg("text", { x: 327, y: 88, "text-anchor": "middle", class: "lbl bad" }, "ALL ZEROS (40,50 lost)"),
      svg("rect", { x: 438, y: 40, width: 184, height: 64, rx: 6, fill: "#eef6ef", stroke: "#1a6b2f", "stroke-width": 1.5 }),
      svg("text", { x: 530, y: 65, "text-anchor": "middle", class: "lbl ok" }, "Page #2 (With WAL)"),
      svg("text", { x: 530, y: 88, "text-anchor": "middle", class: "lbl ok" }, "Rebuilt [40, 50]"),
      svg("text", { x: 18, y: 138, class: "lbl muted" }, "write() returning 0 only buffers in RAM; the WAL writes the recovery receipt first.")
    ) : id === 2 ? pic.append(
      svg("text", { x: 18, y: 24, class: "lbl" }, "Inside One 4,096-Byte Slotted Page (37 × 108 B = 3,996 B)"),
      svg("rect", { x: 18, y: 44, width: 60, height: 48, fill: "#000080" }),
      svg("text", { x: 48, y: 73, "text-anchor": "middle", class: "lbl", fill: "#fff" }, "32 B"),
      svg("rect", { x: 78, y: 44, width: 92, height: 48, fill: "#c58a00" }),
      svg("text", { x: 124, y: 73, "text-anchor": "middle", class: "lbl", fill: "#fff" }, "slots →"),
      svg("rect", { x: 170, y: 44, width: 58, height: 48, fill: "#fff", stroke: "#1b1b1b" }),
      svg("text", { x: 199, y: 73, "text-anchor": "middle", class: "lbl bad" }, "68 B"),
      svg("rect", { x: 228, y: 44, width: 394, height: 48, fill: "#dbeafe", stroke: "#1d4ed8" }),
      svg("text", { x: 425, y: 73, "text-anchor": "middle", class: "lbl cobalt" }, "← 37 cells (106 B each) grow backward"),
      svg("text", { x: 18, y: 122, class: "lbl ok" }, "Free middle gap = 68 B. A 38th cell needs 108 B (106 + 2 slot) -> page full!")
    ) : id === 3 ? pic.append(
      svg("text", { x: 18, y: 24, class: "lbl" }, "12 Keys, Fanout = 4 -> Height 2 Tree with Linked Leaves"),
      svg("rect", { x: 175, y: 36, width: 290, height: 34, rx: 4, fill: "#eef4ff", stroke: "#000080", "stroke-width": 1.5 }),
      svg("text", { x: 320, y: 58, "text-anchor": "middle", class: "lbl mono" }, "Root: [p1 | 4→p2 | 7→p3 | 10→p4]"),
      svg("rect", { x: 20, y: 92, width: 132, height: 34, rx: 4, fill: "#eef6ef", stroke: "#1a6b2f" }),
      svg("text", { x: 86, y: 114, "text-anchor": "middle", class: "lbl mono" }, "p1: 1,2,3"),
      svg("rect", { x: 174, y: 92, width: 132, height: 34, rx: 4, fill: "#eef6ef", stroke: "#1a6b2f" }),
      svg("text", { x: 240, y: 114, "text-anchor": "middle", class: "lbl mono" }, "p2: 4,5,6"),
      svg("rect", { x: 328, y: 92, width: 132, height: 34, rx: 4, fill: "#eef6ef", stroke: "#1a6b2f" }),
      svg("text", { x: 394, y: 114, "text-anchor": "middle", class: "lbl mono" }, "p3: 7,8,9"),
      svg("rect", { x: 482, y: 92, width: 138, height: 34, rx: 4, fill: "#eef6ef", stroke: "#1a6b2f" }),
      svg("text", { x: 551, y: 114, "text-anchor": "middle", class: "lbl mono" }, "p4: 10,11,12"),
      svg("line", { x1: 152, y1: 109, x2: 174, y2: 109, stroke: "#1a6b2f", "stroke-width": 2 }),
      svg("line", { x1: 306, y1: 109, x2: 328, y2: 109, stroke: "#1a6b2f", "stroke-width": 2 }),
      svg("line", { x1: 460, y1: 109, x2: 482, y2: 109, stroke: "#1a6b2f", "stroke-width": 2 }),
      svg("text", { x: 18, y: 148, class: "lbl muted" }, "Range scan 3..9 walks sideways along sibling links without climbing back up.")
    ) : id === 4 ? pic.append(
      svg("text", { x: 18, y: 24, class: "lbl" }, "WAL-Before-Data Rule: pageLSN Must Not Outrun wal.flushedLSN"),
      svg("rect", { x: 18, y: 42, width: 270, height: 58, rx: 6, fill: "#eef6ef", stroke: "#1a6b2f" }),
      svg("text", { x: 153, y: 66, "text-anchor": "middle", class: "lbl ok" }, "Durable Log: flushedLSN = 4"),
      svg("text", { x: 153, y: 88, "text-anchor": "middle", class: "lbl muted" }, "LSNs 5, 6 still in RAM"),
      svg("rect", { x: 346, y: 42, width: 276, height: 58, rx: 6, fill: "#fdf2f2", stroke: "#800000" }),
      svg("text", { x: 484, y: 66, "text-anchor": "middle", class: "lbl bad" }, "Page #1: pageLSN = 6"),
      svg("text", { x: 484, y: 88, "text-anchor": "middle", class: "lbl bad" }, "6 > 4 -> WRITE REFUSED"),
      svg("text", { x: 18, y: 132, class: "lbl cobalt" }, "Fix: flush WAL to LSN 6 first -> flushedLSN becomes 6 -> page write allowed.")
    ) : id === 5 ? pic.append(
      svg("text", { x: 18, y: 24, class: "lbl" }, "Buffer Pool Policies: Commit Speed vs. Crash Recovery Work"),
      svg("rect", { x: 18, y: 40, width: 288, height: 96, rx: 6, fill: "#eef6ef", stroke: "#1a6b2f" }),
      svg("text", { x: 32, y: 64, class: "lbl ok" }, "Steal + No-Force (Real DBs)"),
      svg("text", { x: 32, y: 88, class: "lbl mono" }, "Commit: 1 fast log flush only"),
      svg("text", { x: 32, y: 112, class: "lbl muted" }, "Crash: Redo (T1) + Undo (T2)"),
      svg("rect", { x: 332, y: 40, width: 290, height: 96, rx: 6, fill: "#fff", stroke: "#9a948a" }),
      svg("text", { x: 346, y: 64, class: "lbl" }, "No-Steal + Force"),
      svg("text", { x: 346, y: 88, class: "lbl mono" }, "Commit: flush every dirty page"),
      svg("text", { x: 346, y: 112, class: "lbl muted" }, "Crash: 0 work, but slow commits")
    ) : id === 6 ? pic.append(
      svg("text", { x: 18, y: 24, class: "lbl" }, "Fuzzy Checkpoint Cut Point = min(ckpt 20, recLSN 12, open txn 15) = 12"),
      svg("line", { x1: 24, y1: 68, x2: 616, y2: 68, stroke: "#9a948a", "stroke-width": 3 }),
      svg("rect", { x: 24, y: 50, width: 176, height: 36, rx: 4, fill: "#eef6ef", stroke: "#1a6b2f" }),
      svg("text", { x: 112, y: 73, "text-anchor": "middle", class: "lbl ok" }, "LSN 1..11 (Safe to cut)"),
      svg("circle", { cx: 224, cy: 68, r: 7, fill: "#800000" }),
      svg("text", { x: 224, y: 104, "text-anchor": "middle", class: "lbl bad" }, "12: p3 recLSN"),
      svg("circle", { cx: 360, cy: 68, r: 7, fill: "#b45309" }),
      svg("text", { x: 360, y: 104, "text-anchor": "middle", class: "lbl" }, "15: open txn"),
      svg("circle", { cx: 520, cy: 68, r: 7, fill: "#1d4ed8" }),
      svg("text", { x: 520, y: 104, "text-anchor": "middle", class: "lbl cobalt" }, "20: ckpt"),
      svg("text", { x: 18, y: 140, class: "lbl muted" }, "Flush p3 -> cut jumps to 15. Commit open txn -> cut jumps to 20.")
    ) : id === 7 ? pic.append(
      svg("text", { x: 18, y: 24, class: "lbl" }, "ARIES Redo: Compare Record LSN Against Disk pageLSN"),
      svg("rect", { x: 18, y: 42, width: 180, height: 56, rx: 6, fill: "#eef4ff", stroke: "#1d4ed8" }),
      svg("text", { x: 108, y: 66, "text-anchor": "middle", class: "lbl mono" }, "Log LSN 7"),
      svg("text", { x: 108, y: 86, "text-anchor": "middle", class: "lbl muted" }, "for Page #2"),
      svg("rect", { x: 220, y: 42, width: 205, height: 56, rx: 6, fill: "#eef6ef", stroke: "#1a6b2f" }),
      svg("text", { x: 322, y: 66, "text-anchor": "middle", class: "lbl ok" }, "Disk pageLSN = 9"),
      svg("text", { x: 322, y: 86, "text-anchor": "middle", class: "lbl ok" }, "9 >= 7 -> ALREADY SAVED"),
      svg("rect", { x: 444, y: 42, width: 178, height: 56, rx: 6, fill: "#fff", stroke: "#1a6b2f" }),
      svg("text", { x: 533, y: 66, "text-anchor": "middle", class: "lbl ok" }, "SKIPPED"),
      svg("text", { x: 533, y: 86, "text-anchor": "middle", class: "lbl muted" }, "Safe to run twice"),
      svg("text", { x: 18, y: 132, class: "lbl muted" }, "If disk pageLSN were 5 (< 7), Redo would apply LSN 7 and set pageLSN = 7.")
    ) : id === 8 ? pic.append(
      svg("text", { x: 18, y: 24, class: "lbl" }, "Undo Crash Resilience: CLRs Jump Past Already-Undone Updates"),
      svg("rect", { x: 18, y: 44, width: 138, height: 48, rx: 5, fill: "#fff", stroke: "#1b1b1b" }),
      svg("text", { x: 87, y: 73, "text-anchor": "middle", class: "lbl mono" }, "LSN 5: k1"),
      svg("rect", { x: 182, y: 44, width: 138, height: 48, rx: 5, fill: "#fff8e6", stroke: "#c58a00" }),
      svg("text", { x: 251, y: 73, "text-anchor": "middle", class: "lbl mono" }, "CLR2 (k2)"),
      svg("rect", { x: 346, y: 44, width: 138, height: 48, rx: 5, fill: "#fff8e6", stroke: "#c58a00" }),
      svg("text", { x: 415, y: 73, "text-anchor": "middle", class: "lbl mono" }, "CLR1 (k3)"),
      svg("path", { d: "M 251 92 Q 169 124 87 92", fill: "none", stroke: "#1a6b2f", "stroke-width": 2.5 }),
      svg("text", { x: 18, y: 138, class: "lbl ok" }, "2nd recovery sees CLR2 -> jumps via undoNextLSN = 5 -> undoes only k1!")
    ) : pic.append(
      svg("text", { x: 18, y: 24, class: "lbl" }, "Torn Page Repair: Checksum Flag + Full-Page Image + Redo/Undo"),
      svg("rect", { x: 18, y: 42, width: 182, height: 58, rx: 6, fill: "#fdf2f2", stroke: "#800000" }),
      svg("text", { x: 109, y: 66, "text-anchor": "middle", class: "lbl bad" }, "Half-written page"),
      svg("text", { x: 109, y: 88, "text-anchor": "middle", class: "lbl bad" }, "Checksum: TORN"),
      svg("rect", { x: 226, y: 42, width: 188, height: 58, rx: 6, fill: "#eef4ff", stroke: "#1d4ed8" }),
      svg("text", { x: 320, y: 66, "text-anchor": "middle", class: "lbl cobalt" }, "Restore WAL image"),
      svg("text", { x: 320, y: 88, "text-anchor": "middle", class: "lbl muted" }, "clean 4 KB baseline"),
      svg("rect", { x: 440, y: 42, width: 182, height: 58, rx: 6, fill: "#eef6ef", stroke: "#1a6b2f" }),
      svg("text", { x: 531, y: 66, "text-anchor": "middle", class: "lbl ok" }, "Redo A, Undo B"),
      svg("text", { x: 531, y: 88, "text-anchor": "middle", class: "lbl ok" }, "0 corruption"),
      svg("text", { x: 18, y: 132, class: "lbl muted" }, "Without checksums, half-old/half-new bytes look valid and corrupt queries silently.")
    ), pic;
  }
  function choiceBlock(spec, kind) {
    let name = `${kind}-${Math.random().toString(36).slice(2)}`, choices = el2("div", { class: "choices" });
    spec.options.forEach((text, i) => choices.append(el2("label", {}, [el2("input", { type: "radio", name, value: i }), document.createTextNode(text)])));
    let verdict = el2("div", { class: "verdict", hidden: "" }), b = el2("button", { type: "button", class: "classic-button", text: kind === "predict" ? "Check my answer" : "Check transfer", onclick: () => {
      let picked = choices.querySelector("input:checked");
      if (!picked) {
        verdict.hidden = !1, verdict.className = "verdict", verdict.textContent = "Pick one first.";
        return;
      }
      let right = parseInt(picked.value, 10) === spec.answer;
      verdict.hidden = !1, verdict.className = "verdict " + (right ? "right" : "wrong"), verdict.innerHTML = (right ? "Right. " : `Not quite. The answer is "${spec.options[spec.answer]}". `) + (spec.reveal || spec.explain);
    } });
    return el2("div", { class: "predict" }, [el2("p", { class: "q", text: spec.question }), choices, b, verdict]);
  }
  function step(label, ...children) {
    return el2("section", { class: "step" }, [el2("span", { class: "label", text: label }), ...children]);
  }
  function renderStartHere() {
    clearStages();
    let art = $("#lesson");
    art.innerHTML = "";
    let archFlow = flowCards([
      ["info", "Your app", "Saves a row: a payment, a chat message."],
      ["info", "Fast memory", "Pages change here first. It is wiped by a power cut."],
      ["safe", "Disk", "1. The journal (WAL) gets a receipt first. 2. Pages are saved later."]
    ], "Inside Postgres, SQLite and MySQL, every change reaches the journal before the pages."), part1 = el2("section", { class: "primer-section" }, [
      el2("span", { class: "primer-kicker", text: "Part 1 · What Is This System & Where Does It Run?" }),
      el2("h3", { text: "What a Database Storage Engine Actually Does" }),
      el2("p", { html: "Every time an app saves a payment, chat message, or user profile into <strong>PostgreSQL</strong>, <strong>SQLite</strong>, or <strong>MySQL</strong>, a <strong>storage engine</strong> decides how those rows sit on your hard drive. Unlike a plain text file that rewrites the whole document when you insert one line, a storage engine cuts disk space into uniform <strong>4 KB blocks</strong> (4,096 bytes each) arranged in a shallow sorted tree." }),
      el2("p", { html: "Keeping rows in 4 KB blocks makes searching millions of records take just 3 disk hops. The hard problem is <strong>power safety</strong>: operating systems cache writes in RAM and flush blocks out of order. One sudden power cut mid-update can leave half your tree updated and half blank—unless a <strong>Write-Ahead Log</strong> protects every edit." }),
      archFlow
    ]), stageIdx = 0, powerFlow = el2("div"), powerCaption = el2("div", { class: "stage-caption" }), POWER_CARDS = [
      [["info", "Guide page (parent)", "In memory: 40 → page 2"], ["info", "Page 1 (old)", "In memory: 10, 20, 30"], ["info", "Page 2 (new)", "In memory: 40, 50"]],
      [["safe", "Guide page (parent)", "On disk: 40 → page 2"], ["safe", "Page 1 (old)", "On disk: 10, 20, 30"], ["danger", "Page 2 (new)", "Power cut: all zeros"]],
      [["safe", "Journal (disk)", "Receipt: full copy of page 2"], ["safe", "Restart", "Rewrites the missing page"], ["safe", "Page 2 healed", "40, 50 are back"]]
    ], POWER_NOTES = [
      "The save call said yes for all three pages, yet none has reached disk.",
      "The guide page points at page 2, which is zeros. Rows 40 and 50 are gone.",
      "All five rows, 10 to 50, read back after the crash."
    ], drawPower = () => {
      let st = startHere.powerStages[stageIdx];
      powerFlow.replaceChildren(flowCards(POWER_CARDS[stageIdx], POWER_NOTES[stageIdx])), powerCaption.innerHTML = `<strong>${st.title}:</strong> ${st.body}<br><span class="note">${st.badge}</span>`;
    }, part2 = el2("section", { class: "primer-section" }, [
      el2("span", { class: "primer-kicker", text: "Part 2 · Why Anyone Cares (Interactive Power-Cut Visualizer)" }),
      el2("h3", { text: "Power Cut Without vs. With a Write-Ahead Log" }),
      el2("div", {}, [
        el2("span", { class: "toggle-label", text: "Simulation Stage" }),
        toggle(startHere.powerStages.map((s, idx) => [idx, s.label]), stageIdx, (v) => {
          stageIdx = v, drawPower();
        })
      ]),
      powerFlow,
      powerCaption,
      stageBlock("Now try it in 3D: insert key 50 to split the full leaf, then pull the power with the log off and with it on.")
    ]);
    drawPower();
    let next = el2("div", { class: "cta-row" }, [
      el2("button", {
        type: "button",
        class: "cta-btn",
        text: "Start Lesson 1: Pull Power on a Live Split →",
        onclick: () => renderPage(0)
      }),
      el2("a", { class: "classic-button", href: "#studio", text: "Or try the 5-step studio" })
    ]);
    art.append(
      el2("span", { class: "act-kicker", text: "Start Here · 3-Minute Visual Primer" }),
      el2("h2", { text: startHere.title }),
      el2("p", { class: "lesson-subtitle", text: startHere.subtitle }),
      part1,
      part2,
      next
    );
  }
  function renderLesson(i) {
    clearStages();
    let L = lessons[i], art = $("#lesson");
    art.innerHTML = "";
    let hookDiv = el2("div", { class: "teach-prose" });
    L.hook.forEach((p) => hookDiv.append(el2("p", { html: p })));
    let teachDiv = el2("div", { class: "teach-prose", html: L.teach }), workedCard = el2("div", { class: "worked-card" }, [
      workedDiagram(L.id),
      el2("div", { class: "worked-title", text: L.worked.title }),
      el2("ol", { class: "worked-steps" }, L.worked.steps.map((s) => el2("li", { html: s }))),
      el2("div", { class: "worked-result", html: `<strong>Result:</strong> ${L.worked.result}` })
    ]), tryBox = el2("div", { class: "try-box" }, [
      el2("h3", { text: "Try This 20-Second Experiment" }),
      el2("ol", { class: "try-steps" }, L.labSteps.map((s) => el2("li", { html: s })))
    ]), lab = el2("div", { class: "lab" });
    interactives[L.interactive](lab);
    let codeWalk = el2("ul", { class: "code-walkthrough" }, L.codeWalkthrough.map(
      (w) => el2("li", { html: `<code>${w.line}</code> — ${w.note}` })
    )), takeawayBox = el2("div", { class: "takeaway-box" }, [
      el2("h3", { text: "Key Takeaway & Next Up" }),
      el2("p", { text: L.takeaway.summary }),
      el2("p", { html: `<strong>Next:</strong> ${L.takeaway.next}` })
    ]);
    art.append(
      el2("span", { class: "act-kicker", text: L.act }),
      el2("h2", { text: `${L.id}. ${L.title}` }),
      el2("p", { class: "lesson-subtitle", text: L.subtitle }),
      ...L.stageSetter ? [el2("p", { class: "stage-setter", text: L.stageSetter })] : [],
      step("1 · The Big Idea", hookDiv, teachDiv),
      step("2 · Worked Step-by-Step Example", workedCard),
      step(
        "3 · Hands-On Lab: See It Live",
        tryBox,
        el2("p", { html: L.labIntro }),
        lab,
        ...STAGE_LESSONS.has(L.interactive) ? [stageBlock("The same three pages in 3D. Drag to turn the view; the log tape runs along the front.", { wal: L.interactive !== "torn" })] : []
      ),
      step("4 · Check Your Understanding", choiceBlock(L.predict, "predict")),
      step("5 · The Code That Matters", el2("pre", {}, [el2("code", { text: L.code.join(`
`) })]), codeWalk, el2("p", { class: "flip", html: L.flip })),
      step("6 · Apply It to a Fresh Case", choiceBlock(L.transfer, "transfer"), takeawayBox)
    );
  }
  var nav = $("#lesson-nav"), buildNav = () => {
    let startBtn = el2("button", { type: "button", "data-i": -1, text: startHere.navLabel, onclick: () => renderPage(-1) }), lessonBtns = lessons.map((L, i) => el2("button", { type: "button", "data-i": i, text: L.navLabel, title: L.title, onclick: () => renderPage(i) }));
    nav.replaceChildren(startBtn, ...lessonBtns);
  };
  function renderPage(i) {
    let idx = Math.max(-1, Math.min(lessons.length - 1, i));
    idx === -1 ? renderStartHere() : renderLesson(idx);
    for (let b of nav.children) b.setAttribute("aria-current", String(parseInt(b.dataset.i, 10) === idx));
    $("#prev").disabled = idx === -1, $("#next").disabled = idx === lessons.length - 1, $("#pager-label").textContent = idx === -1 ? `Start Here · 0 / ${lessons.length}` : `${idx + 1} / ${lessons.length}`;
    let lslug = idx === -1 ? "start-here" : `lesson-${String(lessons[idx].id).padStart(2, "0")}`;
    history.replaceState(null, "", idx === -1 ? "#start-here" : `#lesson-${lessons[idx].id}`), window.scrollTo({ top: 0, behavior: "instant" }), syncBookView(idx !== -1);
  }
  var current = () => {
    let act = [...nav.children].find((b) => b.getAttribute("aria-current") === "true");
    return act ? parseInt(act.dataset.i, 10) : -1;
  };
  buildNav();
  $("#prev").addEventListener("click", () => renderPage(current() - 1));
  $("#next").addEventListener("click", () => renderPage(current() + 1));
  var initialPage = (() => {
    if (location.hash === "#start-here") return -1;
    let m = location.hash.match(/lesson-(\d+)/), n = m ? parseInt(m[1], 10) : 0;
    return n >= 1 && n <= lessons.length ? n - 1 : 0;
  })(), sideHash = isSideHash(location.hash) ? location.hash : "";
  renderPage(initialPage);
  sideHash && (history.replaceState(null, "", sideHash), syncBookView(!1), showSideTarget());
  function onBookHashChange() {
    if (isSideHash(location.hash)) {
      syncBookView(!1), showSideTarget();
      return;
    }
    if (location.hash === "#start-here") {
      renderPage(-1);
      return;
    }
    let m = location.hash.match(/lesson-(\d+)/);
    renderPage(m ? parseInt(m[1], 10) - 1 : 0);
  }
  window.addEventListener("hashchange", onBookHashChange);
  function isSideHash(hash) {
    return /^#(explorer|studio|rung-[1-5])$/.test(hash);
  }
  function setBookView(side, inLesson) {
    let sideEl = document.getElementById("explorer") || document.getElementById("studio");
    if (sideEl) {
      sideEl.hidden = !side;
      for (let node of document.querySelectorAll("[data-book-chapter]")) node.hidden = side;
      document.body.classList.toggle("in-lesson", !side && inLesson);
    }
  }
  function buildChapterMenu(navEl) {
    document.getElementById("chapter-menu")?.remove();
    let buttons = [...navEl.querySelectorAll("button")];
    if (!buttons.length) return;
    let active = buttons.find((b) => b.getAttribute("aria-current") === "true") || buttons[0], menu = document.createElement("details");
    menu.id = "chapter-menu", menu.className = "chapter-menu", menu.setAttribute("data-book-chapter", "");
    let summary = document.createElement("summary");
    summary.textContent = active.textContent + " ▾";
    let list = document.createElement("div");
    list.className = "chapter-menu-list";
    for (let b of buttons) list.append(chapterMenuItem(menu, b));
    menu.append(summary, list), navEl.before(menu);
  }
  function chapterMenuItem(menu, original) {
    let item = document.createElement("button");
    return item.type = "button", item.textContent = original.textContent, item.setAttribute("aria-current", original.getAttribute("aria-current") || "false"), item.addEventListener("click", () => {
      menu.open = !1, original.click();
    }), item;
  }
  function syncBookView(inLesson) {
    setBookView(isSideHash(location.hash), inLesson), buildChapterMenu(nav);
  }
  function showSideTarget() {
    let target = document.getElementById(location.hash.slice(1));
    target && target.scrollIntoView();
  }
})();
