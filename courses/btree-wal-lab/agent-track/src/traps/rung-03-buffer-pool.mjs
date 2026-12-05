// Rung 3 TRAP: eviction writes a dirty page to disk without first flushing the log to its pageLSN.
// The disk can then hold an uncommitted change whose log record was still in memory at the crash,
// so recovery has no before-image and cannot undo it.
//
// STEAL:    a dirty page of an unfinished transaction may be written to disk to free a frame.
// NO-FORCE: commit flushes the log, not the pages.
// WAL rule: before a page reaches disk, the log must be durable up to that page's pageLSN.
//           Otherwise the disk can hold a change whose log record (and before-image) is lost.
//
// Disk pages:   Map pageId -> { value, pageLSN }
// Log records:  { lsn, type: 'update', txn, pageId, before, after } | { lsn, type: 'commit', txn }
// db.log holds every record; only records with lsn <= db.flushedLSN survive a crash.

export function createDb({ capacity = 2, pages = {} } = {}) {
  const disk = new Map(Object.entries(pages).map(([id, value]) => [id, { value, pageLSN: 0 }]));
  return { capacity, disk, pool: new Map(), log: [], flushedLSN: 0, nextLSN: 1, diskWrites: [] };
}

export function flushLog(db, lsn) {
  if (lsn > db.flushedLSN) db.flushedLSN = Math.min(lsn, db.nextLSN - 1);
}

function writeToDisk(db, pageId, frame) {
  db.disk.set(pageId, { value: frame.value, pageLSN: frame.pageLSN });
  db.diskWrites.push({ pageId, pageLSN: frame.pageLSN, flushedLSN: db.flushedLSN });
  frame.dirty = false;
}

/** Write one frame back to disk. Pinned frames cannot be evicted. */
export function evict(db, pageId) {
  const frame = db.pool.get(pageId);
  if (!frame) return;
  if (frame.pins > 0) throw new Error(`page ${pageId} is pinned`);
  if (frame.dirty) {
    // BUG: no flushLog(db, frame.pageLSN) here. The page can reach disk before its log record.
    writeToDisk(db, pageId, frame);
  }
  db.pool.delete(pageId);
}

function chooseVictim(db) {
  for (const [id, frame] of db.pool) if (frame.pins === 0) return id;
  throw new Error('every frame is pinned');
}

/** Bring a page into the pool, evicting the oldest unpinned frame when full. */
export function fetch(db, pageId) {
  if (db.pool.has(pageId)) return db.pool.get(pageId);
  if (db.pool.size >= db.capacity) evict(db, chooseVictim(db));
  const onDisk = db.disk.get(pageId) ?? { value: null, pageLSN: 0 };
  const frame = { value: onDisk.value, pageLSN: onDisk.pageLSN, dirty: false, pins: 0 };
  db.pool.set(pageId, frame);
  return frame;
}

export function pin(db, pageId) {
  fetch(db, pageId).pins++;
}

export function unpin(db, pageId) {
  const frame = db.pool.get(pageId);
  if (frame && frame.pins > 0) frame.pins--;
}

/** Log the change first, then apply it in the pool. The record is not yet durable. */
export function update(db, txn, pageId, after) {
  const frame = fetch(db, pageId);
  const lsn = db.nextLSN++;
  db.log.push({ lsn, type: 'update', txn, pageId, before: frame.value, after });
  frame.value = after;
  frame.pageLSN = lsn;
  frame.dirty = true;
  return lsn;
}

/** NO-FORCE commit: flush the log through the commit record; pages stay in the pool. */
export function commit(db, txn) {
  const lsn = db.nextLSN++;
  db.log.push({ lsn, type: 'commit', txn });
  flushLog(db, lsn);
  return lsn;
}

/** Power cut: the pool and the unflushed log tail vanish. */
export function crash(db) {
  const disk = new Map([...db.disk].map(([id, page]) => [id, { ...page }]));
  return { disk, log: db.log.filter((r) => r.lsn <= db.flushedLSN) };
}

/** Redo committed updates the disk is missing, then undo losers' updates the disk holds. */
export function recover({ disk, log }) {
  const committed = new Set(log.filter((r) => r.type === 'commit').map((r) => r.txn));
  const updates = log.filter((r) => r.type === 'update');
  for (const r of updates) {
    const page = disk.get(r.pageId) ?? { value: null, pageLSN: 0 };
    if (page.pageLSN < r.lsn) disk.set(r.pageId, { value: r.after, pageLSN: r.lsn });
  }
  for (const r of [...updates].reverse()) {
    if (committed.has(r.txn)) continue;
    disk.set(r.pageId, { value: r.before, pageLSN: r.lsn });
  }
  return disk;
}
