// Rung 5 TRAP: redo starts at the checkpoint record instead of the oldest recLSN in the dirty page table.
// Any page dirtied before the checkpoint and still unflushed at the crash silently loses its updates.
//
// A fuzzy checkpoint does not stop writes or flush pages. It logs two snapshots:
//   dirtyPages:  pageId -> recLSN, the first log record that dirtied the page since it was last flushed
//   activeTxns:  txn -> lastLSN, transactions still running
// and then points the master record at the checkpoint's begin record.
//
// Redo must start at the OLDEST recLSN among the dirty pages, which can be long before the checkpoint:
// a page dirtied before the checkpoint and never flushed still needs its old records replayed.
//
// Log records: { lsn, type: 'update', txn, pageId, before, after } | { lsn, type: 'commit', txn }
//              { lsn, type: 'begin-checkpoint' } | { lsn, type: 'end-checkpoint', dirtyPages, activeTxns }

export function createDb(pages = {}) {
  const disk = new Map(Object.entries(pages).map(([id, value]) => [id, { value, pageLSN: 0 }]));
  return { disk, pool: new Map(), dirtyPages: new Map(), activeTxns: new Map(), log: [], master: 0 };
}

function append(db, record) {
  const full = { ...record, lsn: db.log.length + 1 };
  db.log.push(full);
  return full;
}

function frame(db, pageId) {
  if (!db.pool.has(pageId)) {
    const onDisk = db.disk.get(pageId) ?? { value: null, pageLSN: 0 };
    db.pool.set(pageId, { ...onDisk });
  }
  return db.pool.get(pageId);
}

export function update(db, txn, pageId, after) {
  const page = frame(db, pageId);
  const r = append(db, { type: 'update', txn, pageId, before: page.value, after });
  page.value = after;
  page.pageLSN = r.lsn;
  if (!db.dirtyPages.has(pageId)) db.dirtyPages.set(pageId, r.lsn);
  db.activeTxns.set(txn, r.lsn);
  return r.lsn;
}

export function commit(db, txn) {
  append(db, { type: 'commit', txn });
  db.activeTxns.delete(txn);
}

/** Write one page to disk (the log is assumed durable here; rung 3 covers that rule). */
export function flushPage(db, pageId) {
  const page = db.pool.get(pageId);
  if (!page) return;
  db.disk.set(pageId, { ...page });
  db.dirtyPages.delete(pageId);
}

/** Fuzzy checkpoint: snapshot the tables, flush nothing, move the master record. */
export function checkpoint(db) {
  const begin = append(db, { type: 'begin-checkpoint' });
  append(db, {
    type: 'end-checkpoint',
    dirtyPages: Object.fromEntries(db.dirtyPages),
    activeTxns: Object.fromEntries(db.activeTxns),
  });
  db.master = begin.lsn;
  return begin.lsn;
}

export function crash(db) {
  const disk = new Map([...db.disk].map(([id, page]) => [id, { ...page }]));
  return { disk, log: db.log.slice(), master: db.master };
}

/** Analysis from the checkpoint: rebuild the dirty page and active transaction tables. */
export function analyze(log, master) {
  const dirtyPages = new Map();
  const activeTxns = new Map();
  for (const r of log.slice(Math.max(master - 1, 0))) {
    if (r.type === 'end-checkpoint') {
      for (const [p, lsn] of Object.entries(r.dirtyPages)) if (!dirtyPages.has(p)) dirtyPages.set(p, lsn);
      for (const [t, lsn] of Object.entries(r.activeTxns)) if (!activeTxns.has(t)) activeTxns.set(t, lsn);
    }
    if (r.type === 'update') {
      if (!dirtyPages.has(r.pageId)) dirtyPages.set(r.pageId, r.lsn);
      activeTxns.set(r.txn, r.lsn);
    }
    if (r.type === 'commit') activeTxns.delete(r.txn);
  }
  return { dirtyPages, activeTxns };
}

/** The first LSN redo must read: the oldest recLSN in the dirty page table. */
export function redoStart(dirtyPages, master) {
  // BUG: "the checkpoint is where recovery starts", so the dirty page table is ignored.
  return master;
}

export function recover({ disk, log, master }) {
  const { dirtyPages, activeTxns } = analyze(log, master);
  const start = redoStart(dirtyPages, master);
  for (const r of log) {
    if (r.lsn < start || r.type !== 'update') continue;
    const page = disk.get(r.pageId) ?? { value: null, pageLSN: 0 };
    if (page.pageLSN < r.lsn) disk.set(r.pageId, { value: r.after, pageLSN: r.lsn });
  }
  for (const r of [...log].reverse()) {
    if (r.type === 'update' && activeTxns.has(r.txn)) disk.set(r.pageId, { value: r.before, pageLSN: r.lsn });
  }
  return { disk, redoFrom: start };
}
