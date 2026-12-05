// Rung 4 TRAP: undo reverts each change in place and writes no compensation record (CLR).
// One crash recovers correctly. A second power cut during undo is the problem: the log still says the
// change needs undoing, so the next recovery reverts it again.
//
// Pages are counters on disk: Map pageId -> { value, pageLSN }.
// Log records (array index === lsn - 1, every record here is already durable):
//   { lsn, type: 'update', txn, pageId, delta, prevLSN }
//   { lsn, type: 'commit', txn, prevLSN }
//   { lsn, type: 'clr',    txn, pageId, delta, prevLSN, undoNextLSN }   compensation: an undo that was done
//   { lsn, type: 'end',    txn, prevLSN }
//
// Undo never runs blind. Each undo step first appends a CLR whose undoNextLSN names the next record
// still to undo, then applies it. If the power fails during undo, the next recovery redoes the CLRs
// and resumes from undoNextLSN, so no change is ever undone twice.

export function appendRecord(log, record) {
  const full = { ...record, lsn: log.length + 1 };
  log.push(full);
  return full;
}

/** Analysis: last LSN and status of every transaction seen in the log. */
export function analyze(log) {
  const txns = new Map();
  for (const r of log) {
    if (r.type === 'end') {
      txns.delete(r.txn);
      continue;
    }
    const status = r.type === 'commit' ? 'committed' : txns.get(r.txn)?.status ?? 'running';
    txns.set(r.txn, { lastLSN: r.lsn, status });
  }
  return txns;
}

function applyDelta(disk, pageId, delta, lsn) {
  const page = disk.get(pageId) ?? { value: 0, pageLSN: 0 };
  disk.set(pageId, { value: page.value + delta, pageLSN: lsn });
}

/** Redo: repeat history. Reapply every update and CLR the page has not seen yet. */
export function redo(disk, log) {
  for (const r of log) {
    if (r.type !== 'update' && r.type !== 'clr') continue;
    const page = disk.get(r.pageId) ?? { value: 0, pageLSN: 0 };
    if (page.pageLSN < r.lsn) applyDelta(disk, r.pageId, r.delta, r.lsn);
  }
}

/** One undo step for record r of a losing transaction. Returns the next LSN to undo for that txn. */
function undoOne(disk, log, r, lastLSN) {
  if (r.type === 'clr') return r.undoNextLSN;
  if (r.type !== 'update') return r.prevLSN;
  // BUG: revert the page directly, with no CLR to record that this undo already happened.
  applyDelta(disk, r.pageId, -r.delta, r.lsn);
  return r.prevLSN;
}

/**
 * Undo every running transaction, newest record first.
 * crashAfter: stop (simulated power cut) after this many undo steps; the disk and log stay as they are.
 */
export function undo(disk, log, txns, { crashAfter = Infinity } = {}) {
  const lastLSN = new Map();
  const next = new Map();
  for (const [txn, t] of txns) {
    if (t.status !== 'running') continue;
    lastLSN.set(txn, t.lastLSN);
    next.set(txn, t.lastLSN);
  }
  let steps = 0;
  while (next.size > 0) {
    if (steps >= crashAfter) return { crashed: true };
    const [txn, lsn] = [...next].reduce((a, b) => (b[1] > a[1] ? b : a));
    const nextLSN = undoOne(disk, log, log[lsn - 1], lastLSN);
    steps++;
    if (nextLSN) {
      next.set(txn, nextLSN);
      continue;
    }
    next.delete(txn);
    appendRecord(log, { type: 'end', txn, prevLSN: lastLSN.get(txn) });
  }
  return { crashed: false };
}

/** Full recovery. With crashAfter, the undo pass stops part way, as if the power failed again. */
export function recover({ disk, log }, options = {}) {
  const txns = analyze(log);
  redo(disk, log);
  return undo(disk, log, txns, options);
}
