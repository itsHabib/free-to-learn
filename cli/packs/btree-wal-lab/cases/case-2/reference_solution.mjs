// Write-ahead log with steal/no-force pages and three-pass crash recovery (analysis, redo, undo).
//
// Pages are counters: Map pageId -> { value, pageLSN }. db.cache is memory, db.disk is the platter.
// Every log record is forced as it is appended, so the whole log survives a crash.
//   { lsn, type: "update", txn, pageId, delta, prevLSN }
//   { lsn, type: "commit", txn, prevLSN }
//   { lsn, type: "clr",    txn, pageId, delta, prevLSN, undoNextLSN }   an undo that already happened
//   { lsn, type: "end",    txn, prevLSN }
// prevLSN chains a transaction's own records backwards (0 = none). log[lsn - 1] is record lsn.

export function createDb() {
  return { cache: new Map(), disk: new Map(), log: [], lastLSN: new Map() };
}

export function appendRecord(log, record) {
  const full = { ...record, lsn: log.length + 1 };
  log.push(full);
  return full;
}

function applyDelta(pages, pageId, delta, lsn) {
  const page = pages.get(pageId) ?? { value: 0, pageLSN: 0 };
  pages.set(pageId, { value: page.value + delta, pageLSN: lsn });
}

export function update(db, txn, pageId, delta) {
  const r = appendRecord(db.log, { type: "update", txn, pageId, delta, prevLSN: db.lastLSN.get(txn) ?? 0 });
  db.lastLSN.set(txn, r.lsn);
  applyDelta(db.cache, pageId, delta, r.lsn);
  return r.lsn;
}

export function commit(db, txn) {
  const r = appendRecord(db.log, { type: "commit", txn, prevLSN: db.lastLSN.get(txn) ?? 0 });
  db.lastLSN.set(txn, r.lsn);
  return r.lsn;
}

/** Steal: write one cached page to disk, uncommitted changes included. */
export function flushPage(db, pageId) {
  const page = db.cache.get(pageId);
  if (page) db.disk.set(pageId, { ...page });
}

/** Power cut: memory is gone, the disk pages and the log remain. */
export function crash(db) {
  const disk = new Map([...db.disk].map(([id, p]) => [id, { ...p }]));
  return { disk, log: db.log.map((r) => ({ ...r })) };
}

/** Analysis: last LSN and status of every transaction that has no end record. */
export function analyze(log) {
  const txns = new Map();
  for (const r of log) {
    if (r.type === "end") {
      txns.delete(r.txn);
      continue;
    }
    const status = r.type === "commit" ? "committed" : txns.get(r.txn)?.status ?? "running";
    txns.set(r.txn, { lastLSN: r.lsn, status });
  }
  return txns;
}

/** Redo: repeat history. Reapply every update and CLR the page image has not seen yet. */
export function redo(disk, log) {
  for (const r of log) {
    if (r.type !== "update" && r.type !== "clr") continue;
    const page = disk.get(r.pageId) ?? { value: 0, pageLSN: 0 };
    if (page.pageLSN < r.lsn) applyDelta(disk, r.pageId, r.delta, r.lsn);
  }
}

/** Where the backward walk goes after record r. A CLR skips everything it already compensated. */
function undoNext(r) {
  return r.type === "clr" ? r.undoNextLSN : r.prevLSN;
}

/**
 * Undo every transaction still running, newest record first across all of them.
 * crashAfter: the power fails once this many compensation records have been written.
 */
export function undo(disk, log, txns, { crashAfter = Infinity } = {}) {
  const lastLSN = new Map();
  const next = new Map();
  for (const [txn, t] of txns) {
    if (t.status !== "running") continue;
    lastLSN.set(txn, t.lastLSN);
    next.set(txn, t.lastLSN);
  }
  let compensations = 0;
  while (next.size > 0) {
    const [txn, lsn] = [...next].reduce((a, b) => (b[1] > a[1] ? b : a));
    const r = log[lsn - 1];
    if (r.type === "update") {
      if (compensations >= crashAfter) return { crashed: true, compensations };
      const clr = appendRecord(log, {
        type: "clr", txn, pageId: r.pageId, delta: -r.delta, prevLSN: lastLSN.get(txn), undoNextLSN: r.prevLSN,
      });
      lastLSN.set(txn, clr.lsn);
      applyDelta(disk, r.pageId, clr.delta, clr.lsn);
      compensations++;
    }
    const nextLSN = undoNext(r);
    if (nextLSN) {
      next.set(txn, nextLSN);
      continue;
    }
    next.delete(txn);
    appendRecord(log, { type: "end", txn, prevLSN: lastLSN.get(txn) });
  }
  return { crashed: false, compensations };
}

/** Full recovery over a crashed { disk, log }. With crashAfter the undo pass is cut short. */
export function recover(state, options = {}) {
  const txns = analyze(state.log);
  redo(state.disk, state.log);
  return undo(state.disk, state.log, txns, options);
}
