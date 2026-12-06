// Buffer-pool storage engine: steal / no-force pages, fuzzy checkpoints, log truncation, crash recovery.
//
// A key lives on page (key % pageCount). The pool caches at most poolSize pages; a full pool evicts
// its least recently used page, writing it first if it is dirty, uncommitted rows included (steal).
// Commit makes only the log durable (no-force). Log records carry a log sequence number (lsn):
//   { lsn, kind: "put", tx, key, pageId, hadPriorKey, before, after, prevLSN }
//     hadPriorKey says whether the key existed before this put. null is an ordinary stored value, so
//     undo restores `before` when hadPriorKey is true and deletes the key only when it is false.
//   { lsn, kind: "commit", tx, prevLSN }
//   { lsn, kind: "checkpoint", activeTx: [[tx, lastLSN]], dirtyPages: [[pageId, recLSN]] }
// engine.flushedLSN is the newest lsn that has reached the log device. engine.dirtyPages maps a page
// to its recLSN: the lsn of the first change made since that page was last written to disk.
//
// Single-writer keys: a transaction owns every key it has written until it commits (engine.keyOwner).
// A put on a key owned by another open transaction throws an Error with code "KEY_LOCKED" before any
// log record, page pin or eviction happens, so a refused write leaves the engine exactly as it was.

export function createEngine({ poolSize = 3, pageCount = 8 } = {}) {
  return {
    poolSize,
    pageCount,
    cache: new Map(), // pageId -> { rows, pageLSN }, least recently used first
    disk: new Map(), // pageId -> { rows, pageLSN }
    log: [],
    nextLSN: 1,
    flushedLSN: 0,
    activeTx: new Map(), // tx -> { firstLSN, lastLSN }
    dirtyPages: new Map(), // pageId -> recLSN
    keyOwner: new Map(), // key -> open tx holding the exclusive key lock
  };
}

function appendLog(engine, fields) {
  const record = { lsn: engine.nextLSN++, ...fields };
  engine.log.push(record);
  return record;
}

/** Make the log durable up to and including lsn. */
function forceLog(engine, lsn) {
  engine.flushedLSN = Math.max(engine.flushedLSN, Math.min(lsn, engine.nextLSN - 1));
}

/** Bring a page into the pool, evicting the least recently used frame when the pool is full. */
function pinPage(engine, pageId) {
  const cached = engine.cache.get(pageId);
  if (cached) {
    engine.cache.delete(pageId);
    engine.cache.set(pageId, cached);
    return cached;
  }
  if (engine.cache.size >= engine.poolSize) {
    const victim = engine.cache.keys().next().value;
    flushDirtyPage(engine, victim);
    engine.cache.delete(victim);
  }
  const image = engine.disk.get(pageId);
  const frame = image ? { rows: { ...image.rows }, pageLSN: image.pageLSN } : { rows: {}, pageLSN: 0 };
  engine.cache.set(pageId, frame);
  return frame;
}

/** Log the change, then apply it to the cached page. Returns the lsn of the put record. */
export function putRecord(engine, txId, key, value) {
  const holder = engine.keyOwner.get(key);
  if (holder !== undefined && holder !== txId) {
    const conflict = new Error(`key ${key} is locked by open transaction ${holder}; ${txId} must wait for it to commit`);
    conflict.code = "KEY_LOCKED";
    throw conflict;
  }
  const pageId = key % engine.pageCount;
  const frame = pinPage(engine, pageId);
  const tx = engine.activeTx.get(txId) ?? { firstLSN: 0, lastLSN: 0 };
  const hadPriorKey = Object.hasOwn(frame.rows, key);
  const before = hadPriorKey ? frame.rows[key] : null;
  const record = appendLog(engine, { kind: "put", tx: txId, key, pageId, hadPriorKey, before, after: value, prevLSN: tx.lastLSN });
  if (tx.firstLSN === 0) tx.firstLSN = record.lsn;
  tx.lastLSN = record.lsn;
  engine.activeTx.set(txId, tx);
  engine.keyOwner.set(key, txId);
  frame.rows[key] = value;
  frame.pageLSN = record.lsn;
  if (!engine.dirtyPages.has(pageId)) engine.dirtyPages.set(pageId, record.lsn);
  return record.lsn;
}

/** No-force commit: the commit record reaches the log device, no data page is written, key locks are released. */
export function commitTx(engine, txId) {
  const tx = engine.activeTx.get(txId);
  if (!tx) return 0;
  const record = appendLog(engine, { kind: "commit", tx: txId, prevLSN: tx.lastLSN });
  forceLog(engine, record.lsn);
  engine.activeTx.delete(txId);
  for (const [key, owner] of engine.keyOwner) if (owner === txId) engine.keyOwner.delete(key);
  return record.lsn;
}

/** Write one dirty cached page to disk. Returns null when the page is not cached or not dirty. */
export function flushDirtyPage(engine, pageId) {
  const frame = engine.cache.get(pageId);
  if (!frame || !engine.dirtyPages.has(pageId)) return null;
  // The log has to cover this image before the image may reach the disk.
  forceLog(engine, frame.pageLSN);
  engine.disk.set(pageId, { rows: { ...frame.rows }, pageLSN: frame.pageLSN });
  engine.dirtyPages.delete(pageId);
  return { pageId, pageLSN: frame.pageLSN, flushedLSN: engine.flushedLSN };
}

/** Fuzzy checkpoint: record both tables without writing any page, then drop log nobody needs. */
export function checkpointAndTruncate(engine) {
  const record = appendLog(engine, {
    kind: "checkpoint",
    activeTx: [...engine.activeTx].map(([tx, t]) => [tx, t.lastLSN]),
    dirtyPages: [...engine.dirtyPages],
  });
  forceLog(engine, record.lsn);
  let keepFrom = record.lsn;
  for (const recLSN of engine.dirtyPages.values()) keepFrom = Math.min(keepFrom, recLSN);
  for (const tx of engine.activeTx.values()) keepFrom = Math.min(keepFrom, tx.firstLSN);
  const lengthBefore = engine.log.length;
  engine.log = engine.log.filter((r) => r.lsn >= keepFrom);
  return { checkpointLSN: record.lsn, truncatedBefore: keepFrom, dropped: lengthBefore - engine.log.length };
}

/** Power cut: the pool and the unflushed log tail are gone. The engine itself is left untouched. */
export function crashEngine(engine) {
  const disk = new Map();
  for (const [pageId, image] of engine.disk) disk.set(pageId, { rows: { ...image.rows }, pageLSN: image.pageLSN });
  return { disk, log: engine.log.filter((r) => r.lsn <= engine.flushedLSN).map((r) => ({ ...r })) };
}

/** Analysis, redo, undo over a crashed { disk, log }. Works on copies: the input is not modified. */
export function recoverDatabase(durable) {
  const pages = new Map();
  for (const [pageId, image] of durable.disk) pages.set(pageId, { rows: { ...image.rows }, pageLSN: image.pageLSN });
  const pageFor = (pageId) => {
    if (!pages.has(pageId)) pages.set(pageId, { rows: {}, pageLSN: 0 });
    return pages.get(pageId);
  };
  const log = durable.log;

  // Analysis: start from the newest checkpoint's transaction table, then read forward.
  const lastOf = new Map();
  let scanFrom = 0;
  for (let i = log.length - 1; i >= 0; i--) {
    if (log[i].kind !== "checkpoint") continue;
    for (const [tx, lastLSN] of log[i].activeTx) lastOf.set(tx, lastLSN);
    scanFrom = i + 1;
    break;
  }
  for (let i = scanFrom; i < log.length; i++) {
    const r = log[i];
    if (r.kind === "put") lastOf.set(r.tx, r.lsn);
    else if (r.kind === "commit") lastOf.delete(r.tx);
  }

  // Redo: repeat history for every change the page image has not seen.
  let redone = 0;
  for (const r of log) {
    if (r.kind !== "put") continue;
    const page = pageFor(r.pageId);
    if (page.pageLSN >= r.lsn) continue;
    page.rows[r.key] = r.after;
    page.pageLSN = r.lsn;
    redone++;
  }

  // Undo: walk each unfinished transaction backwards, newest change first across all of them.
  const byLSN = new Map(log.map((r) => [r.lsn, r]));
  const toUndo = [];
  for (const lastLSN of lastOf.values()) {
    for (let r = byLSN.get(lastLSN); r; r = byLSN.get(r.prevLSN)) toUndo.push(r);
  }
  toUndo.sort((a, b) => b.lsn - a.lsn);
  for (const r of toUndo) {
    const page = pageFor(r.pageId);
    if (r.hadPriorKey) page.rows[r.key] = r.before;
    else delete page.rows[r.key];
  }

  const rows = {};
  for (const page of pages.values()) Object.assign(rows, page.rows);
  return { rows, losers: [...lastOf.keys()].sort(), redone, undone: toUndo.length };
}
