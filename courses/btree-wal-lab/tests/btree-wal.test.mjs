import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as B from '../btree-engine.js';
import { Db, tornSplitDemo } from '../wal-engine.js';
import { lessons } from '../lessons.js';

// ---------- Lesson 2: slotted pages ----------
test('L2: slotted page packs 37 cells of 100-byte values, refuses the 38th', () => {
  const p = B.newPage(B.LEAF, 1);
  assert.equal(B.freeSpace(p), B.PAGE_SIZE - B.HEADER);
  let n = 0; while (B.pageInsert(p, n + 1, 'x'.repeat(100))) n++;
  assert.equal(n, 37);
  assert.equal(B.freeSpace(p), 68);
  assert.equal(B.cellCount(p), 37);
  assert.equal(B.pageGet(p, 20).val, 'x'.repeat(100));
});

test('L2: slots stay sorted by key regardless of insert order; cells grow from the back', () => {
  const p = B.newPage(B.LEAF, 1);
  for (const k of [50, 10, 30, 20, 40]) B.pageInsert(p, k, 'v' + k);
  assert.deepEqual(B.cells(p).map((c) => c.key), [10, 20, 30, 40, 50]);
  assert.equal(B.readCell(p, B.lowerBound(p, 50)).off, B.PAGE_SIZE - B.cellSize('v50'));
  assert.equal(B.lowerBound(p, 25), 2);
});

test('L2: delete leaves a hole; compaction turns holes into free space (transfer check)', () => {
  const p = B.newPage(B.LEAF, 1);
  let n = 0; while (B.pageInsert(p, n + 1, 'x'.repeat(100))) n++;
  for (let k = 1; k <= 10; k++) assert.ok(B.pageDelete(p, k));
  assert.equal(B.pageInsert(p, 999, 'y'.repeat(500)), false, 'refused without compaction');
  B.compact(p);
  assert.ok(B.freeSpace(p) > 1000);
  assert.ok(B.pageInsert(p, 999, 'y'.repeat(500)));
  assert.equal(B.pageGet(p, 999).val.length, 500);
});

test('L2: replace keeps one cell per key', () => {
  const p = B.newPage(B.LEAF, 1);
  B.pageInsert(p, 7, 'a'); B.pageInsert(p, 7, 'b');
  assert.equal(B.cellCount(p), 1); assert.equal(B.pageGet(p, 7).val, 'b');
});

// ---------- Lesson 3: B+Tree ----------
test('L3: 12 keys with fanout 4 give height 2; search and range scan work across leaves', () => {
  const t = new B.BTree(new B.Pager(), { maxCells: 4 });
  for (let k = 1; k <= 12; k++) t.insert(k, 'v' + k);
  assert.equal(t.height(), 2);
  assert.equal(t.get(7).val, 'v7');
  assert.equal(t.get(13).status, 'missing');
  assert.deepEqual(t.range(3, 9).map((c) => c.key), [3, 4, 5, 6, 7, 8, 9]);
});

test('L3: split moves the high half right, separator is the smallest right key, siblings link', () => {
  const t = new B.BTree(new B.Pager(), { maxCells: 4 });
  for (const k of [10, 20, 30, 40]) t.insert(k, 'v');
  const s = t.insert(50, 'v');
  assert.equal(s.split, true);
  assert.deepEqual(s.leftKeys, [10, 20, 30]); assert.deepEqual(s.rightKeys, [40, 50]); assert.equal(s.separator, 40);
  assert.equal(B.rightSibling(t.page(s.leftId)), s.rightId);
  const root = t.describe(t.rootId);
  assert.equal(root.type, 'internal'); assert.deepEqual(root.children, [s.leftId, s.rightId]);
});

test('L3: only leaves hold values; internal pages hold separators and child ids; 200 keys stay height 3 with fanout 8', () => {
  const t = new B.BTree(new B.Pager(), { maxCells: 8 });
  const keys = Array.from({ length: 200 }, (_, i) => (i * 37) % 211);
  for (const k of keys) t.insert(k, 'v' + k);
  assert.ok(t.height() <= 4 && t.height() >= 3);
  const root = t.page(t.rootId);
  assert.equal(B.pageType(root), B.INTERNAL);
  assert.ok(B.cells(root).every((c) => typeof c.child === 'number' && c.val === undefined));
  for (const k of keys) assert.equal(t.get(k).val, 'v' + k);
  const sorted = [...new Set(keys)].sort((a, b) => a - b);
  assert.deepEqual(t.range(0, 300).map((c) => c.key), sorted);
});

// ---------- Lesson 1: torn split without WAL ----------
test('L1: crash mid-split with WAL off: parent points at an uninitialized page and keys 40, 50 vanish', () => {
  const d = tornSplitDemo({ wal: false });
  assert.deepEqual(d.before.keys, [10, 20, 30, 40]);
  const lost = d.readKeys.filter((r) => r.status === 'corrupt').map((r) => r.key);
  assert.deepEqual(lost, [40, 50]);
  assert.equal(d.pages[2].status, 'uninitialized');
  assert.deepEqual(d.pages[0].children, [d.res.leftId, d.res.rightId], 'parent on disk already names the new child');
});

test('L1: same split with WAL on: recovery restores the child page from the log and all 5 keys read back', () => {
  const d = tornSplitDemo({ wal: true });
  assert.ok(d.readKeys.every((r) => r.status === 'ok'), JSON.stringify(d.readKeys));
  assert.deepEqual(d.pages[2].keys, [40, 50]);
  assert.ok(d.trace.redo.some((r) => r.action.startsWith('restore full image')));
});

test('L1 transfer: if the child flushes but the parent does not, the tree is stale but not corrupt', () => {
  const db = new Db({ wal: false, walRule: false, maxCells: 4 });
  const t = db.begin(); for (const k of [10, 20, 30, 40]) db.put(t, k, 'r'); db.commit(t); db.flushAll();
  const oldRoot = db.tree.rootId;
  const res = db.put(db.begin(), 50, 'r');
  db.tree.writeAll(); db.pager.fsync([res.rightId]); db.crash(); db.tree.rootId = oldRoot;
  assert.equal(db.get(40).val, 'r'); assert.equal(db.get(50).status, 'missing');
});

// ---------- Lesson 4: WAL-before-data ----------
test('L4: writing a page whose pageLSN is past the durable log is refused; allowed after wal.flush()', () => {
  const db = new Db({ maxCells: 8 });
  const t = db.begin(); db.put(t, 1, 'a'); db.put(t, 2, 'b');
  const leaf = db.tree.pages.get(1);
  assert.ok(B.pageLSN(leaf) > db.wal.flushedLSN);
  assert.throws(() => db.pager.write(leaf), /WAL-before-data/);
  db.wal.flush();
  assert.equal(db.pager.write(leaf), 0);
});

test('L4: LSNs are monotonic and pageLSN tracks the last applied record', () => {
  const db = new Db({ maxCells: 8 });
  const t = db.begin(); const a = db.put(t, 1, 'a').lsn, b = db.put(t, 2, 'b').lsn;
  assert.ok(b > a);
  assert.equal(B.pageLSN(db.tree.pages.get(1)), b);
  assert.deepEqual(db.wal.records.map((r) => r.lsn), [1, 2]);
});

test('L4: with the rule off, data ahead of the log survives a crash as unexplained, uncommitted bytes', () => {
  const db = new Db({ walRule: false, maxCells: 8 });
  const t = db.begin(); db.put(t, 1, 'a'); db.commit(t); db.flushAll(); db.logRoot(); db.wal.flush();
  const t2 = db.begin(); db.put(t2, 3, 'c');
  db.pager.write(db.tree.pages.get(1)); db.pager.fsync();
  db.crash(); db.recover();
  assert.equal(db.get(3).val, 'c', 'uncommitted key 3 is on disk and nothing can undo it');
  assert.ok(!db.wal.records.some((r) => r.key === 3));
});

// ---------- Lesson 5: force / steal ----------
test('L5: force flushes dirty pages at commit; no-force needs redo after a crash', () => {
  const forced = new Db({ force: true, maxCells: 16 });
  let t = forced.begin(); forced.put(t, 1, 'a'); forced.commit(t);
  assert.equal(forced.dirty.size, 0); assert.ok(forced.pager.stats.diskWrites >= 1);
  const lazy = new Db({ force: false, maxCells: 16 });
  t = lazy.begin(); lazy.put(t, 1, 'a'); lazy.commit(t); lazy.logRoot(); lazy.wal.flush();
  assert.equal(lazy.pager.stats.diskWrites, 0);
  lazy.crash(); const tr = lazy.recover();
  assert.ok(tr.redo.some((r) => r.action === 'redo update key 1'));
  assert.equal(lazy.get(1).val, 'a');
});

test('L5: no-steal refuses to flush a page holding uncommitted data; steal allows it and undo repairs it', () => {
  const ns = new Db({ steal: false, maxCells: 16 });
  const t = ns.begin(); ns.put(t, 1, 'a');
  assert.throws(() => ns.flushPage(1), /no-steal/);
  const st = new Db({ steal: true, maxCells: 16 });
  const t2 = st.begin(); st.put(t2, 1, 'a'); st.wal.flush(); st.flushPage(1); st.logRoot(); st.wal.flush();
  st.crash(); const tr = st.recover();
  assert.ok(tr.undo.some((u) => u.action.startsWith('undo key 1')));
  assert.equal(st.get(1).status, 'missing');
});

// ---------- Lesson 6: checkpoints ----------
test('L6: fuzzy checkpoint records ATT and DPT without flushing pages; truncate point is the min of recLSN, open txn, checkpoint', () => {
  const db = new Db({ maxCells: 16 });
  const t1 = db.begin(); db.put(t1, 1, 'a'); db.commit(t1);
  const straggler = db.begin(); db.put(straggler, 2, 'b');
  const ck = db.checkpoint();
  assert.deepEqual(Object.keys(ck.att), [straggler]);
  assert.equal(ck.dpt[1], 1, 'page 1 recLSN is the first record that dirtied it');
  assert.equal(db.pager.stats.diskWrites, 0, 'fuzzy: no pages flushed');
  assert.equal(db.truncatePoint(), 1);
  db.flushAll();
  assert.equal(db.truncatePoint(), 3, 'now the open transaction (first LSN 3) pins the log');
  db.commit(straggler);
  assert.equal(db.truncatePoint(), ck.beginLSN);
  db.truncateLog();
  assert.ok(db.wal.records.every((r) => r.lsn >= ck.beginLSN));
});

test('L6: recovery after a checkpoint starts analysis at the checkpoint and still finds the loser', () => {
  const db = new Db({ maxCells: 16 });
  const t1 = db.begin(); db.put(t1, 1, 'a'); db.commit(t1); db.flushAll(); db.logRoot();
  const loser = db.begin(); db.put(loser, 2, 'b');
  db.checkpoint();
  db.put(loser, 3, 'c'); db.wal.flush(); db.tree.writeAll(); db.pager.fsync();
  db.crash(); const tr = db.recover();
  assert.deepEqual(Object.keys(tr.analysis.att), [loser]);
  assert.equal(db.get(2).status, 'missing'); assert.equal(db.get(3).status, 'missing'); assert.equal(db.get(1).val, 'a');
});

// ---------- Lesson 7: redo ----------
test('L7: redo is idempotent: a second recovery applies nothing because pageLSN already covers every record', () => {
  const db = new Db({ maxCells: 3 });
  const t = db.begin(); for (const k of [10, 20, 30, 40, 50]) db.put(t, k, 'r' + k); db.commit(t); db.logRoot(); db.wal.flush();
  db.crash();
  const tr1 = db.recover();
  assert.ok(tr1.redo.filter((r) => r.action.startsWith('redo') || r.action.startsWith('restore')).length > 0);
  for (const k of [10, 20, 30, 40, 50]) assert.equal(db.get(k).val, 'r' + k);
  const tr2 = db.recover();
  assert.equal(tr2.redo.filter((r) => r.action.startsWith('redo') || r.action.startsWith('restore')).length, 0);
  assert.ok(tr2.redo.every((r) => /skip/.test(r.action)));
  for (const k of [10, 20, 30, 40, 50]) assert.equal(db.get(k).val, 'r' + k);
});

test('L7: redo skips records older than a page\'s recLSN (transfer check)', () => {
  const db = new Db({ maxCells: 16 });
  const t = db.begin(); db.put(t, 1, 'a'); db.commit(t); db.flushAll(); db.logRoot(); // page 1 clean
  const t2 = db.begin(); db.put(t2, 2, 'b'); db.commit(t2); db.wal.flush();
  db.crash(); const tr = db.recover();
  const r1 = tr.redo.find((r) => r.lsn === 1);
  assert.match(r1.action, /skip/);
  assert.equal(db.get(2).val, 'b');
});

test('L7: partially flushed pages: redo applies only the missing records', () => {
  const db = new Db({ maxCells: 3 });
  const t = db.begin(); for (const k of [10, 20, 30, 40, 50]) db.put(t, k, 'r' + k); db.commit(t); db.logRoot(); db.wal.flush();
  const ids = [...db.tree.pages.keys()];
  db.partialFlush(ids.filter((_, i) => i % 2 === 0));
  db.crash(); const tr = db.recover();
  assert.ok(tr.redo.some((r) => /skip \(pageLSN/.test(r.action)));
  for (const k of [10, 20, 30, 40, 50]) assert.equal(db.get(k).val, 'r' + k);
});

// ---------- Lesson 8: undo + CLR ----------
test('L8: undo restores before-values and writes one CLR per undone update', () => {
  const db = new Db({ maxCells: 16 });
  const t0 = db.begin(); db.put(t0, 1, 'old1'); db.put(t0, 2, 'old2'); db.commit(t0); db.flushAll(); db.logRoot(); db.wal.flush();
  const loser = db.begin(); db.put(loser, 1, 'NEW1'); db.put(loser, 2, 'NEW2'); db.put(loser, 3, 'NEW3');
  db.wal.flush(); db.tree.writeAll(); db.pager.fsync(); db.crash();
  db.recover();
  assert.equal(db.get(1).val, 'old1'); assert.equal(db.get(2).val, 'old2'); assert.equal(db.get(3).status, 'missing');
  const clrs = db.wal.records.filter((r) => r.type === 'clr');
  assert.equal(clrs.length, 3);
  assert.deepEqual(clrs.map((c) => c.key), [3, 2, 1], 'newest update undone first');
  assert.ok(db.wal.records.some((r) => r.type === 'end' && r.txid === loser));
});

test('L8: crash during undo: second recovery finishes the remaining step only (CLR undoNextLSN)', () => {
  const db = new Db({ maxCells: 16 });
  const t0 = db.begin(); db.put(t0, 1, 'old1'); db.put(t0, 2, 'old2'); db.commit(t0); db.flushAll(); db.logRoot(); db.wal.flush();
  const loser = db.begin(); db.put(loser, 1, 'NEW1'); db.put(loser, 2, 'NEW2'); db.put(loser, 3, 'NEW3');
  db.wal.flush(); db.tree.writeAll(); db.pager.fsync(); db.crash();
  const tr1 = db.recover({ crashAfterUndoSteps: 2 });
  assert.equal(tr1.crashedDuringUndo, true);
  assert.equal(db.wal.records.filter((r) => r.type === 'clr').length, 2);
  const tr2 = db.recover();
  assert.equal(tr2.undo.filter((u) => u.action.startsWith('undo')).length, 1, 'only one update left to undo');
  assert.ok(tr2.undo.some((u) => /CLR seen/.test(u.action)));
  assert.equal(db.wal.records.filter((r) => r.type === 'clr').length, 3, 'no duplicate CLRs');
  assert.equal(db.get(1).val, 'old1'); assert.equal(db.get(2).val, 'old2'); assert.equal(db.get(3).status, 'missing');
});

test('L8: redo replays CLRs whose page never reached disk (transfer check)', () => {
  const db = new Db({ maxCells: 16 });
  const t0 = db.begin(); db.put(t0, 1, 'old1'); db.commit(t0); db.flushAll(); db.logRoot(); db.wal.flush();
  const loser = db.begin(); db.put(loser, 1, 'NEW1'); db.wal.flush(); db.flushPage(1);
  db.abort(loser); db.wal.flush(); // CLR logged, page with old1 only in memory
  db.crash();
  const tr = db.recover();
  assert.ok(tr.redo.some((r) => r.action.startsWith('redo clr')));
  assert.equal(db.get(1).val, 'old1');
});

test('L8: a user abort never undoes the system split; keys from other transactions survive', () => {
  const db = new Db({ maxCells: 4 });
  const a = db.begin(); for (const k of [10, 20, 30, 40]) db.put(a, k, 'a'); db.commit(a);
  const b = db.begin(); const r = db.put(b, 50, 'b'); assert.equal(r.split, true);
  db.abort(b);
  assert.equal(db.get(50).status, 'missing');
  for (const k of [10, 20, 30, 40]) assert.equal(db.get(k).val, 'a');
  assert.equal(db.tree.height(), 2, 'split stays');
});

// ---------- Lesson 9: checksums, torn pages, capstone ----------
test('L9: checksum detects a torn page; stamp/verify round-trips', () => {
  const p = B.newPage(B.LEAF, 1); B.pageInsert(p, 1, 'hello'); B.stamp(p);
  assert.ok(B.verify(p));
  p[B.PAGE_SIZE - 3] ^= 1;
  assert.equal(B.verify(p), false);
});

test('L9: pager tornNext writes half a page; read reports torn', () => {
  const pg = new B.Pager(); const p = pg.alloc(B.LEAF); B.pageInsert(p, 1, 'v');
  pg.write(p); pg.fsync();
  B.pageInsert(p, 2, 'w'.repeat(3000)); pg.write(p); pg.tornNext = true; pg.fsync();
  assert.equal(pg.read(1).status, 'torn');
});

test('L9 capstone: two transactions, one commits, a leaf tears: full recovery verified', () => {
  for (const committer of ['A', 'B']) {
    const db = new Db({ maxCells: 4, fullPageWrites: true });
    const t0 = db.begin(); for (const k of [10, 20, 30]) db.put(t0, k, 'base' + k); db.commit(t0); db.flushAll(); db.logRoot(); db.checkpoint();
    const A = db.begin(), Bt = db.begin();
    db.put(A, 15, 'A15'); db.put(Bt, 25, 'B25'); db.put(A, 40, 'A40'); db.put(Bt, 50, 'B50');
    db.commit(committer === 'A' ? A : Bt); db.logRoot(); db.wal.flush();
    const ids = [...db.tree.pages.keys()];
    const leafIds = ids.filter((id) => B.pageType(db.tree.pages.get(id)) === B.LEAF);
    const tearId = leafIds[leafIds.length - 1];
    db.tree.writeAll(); db.pager.tornNext = true; db.pager.fsync([tearId]); db.pager.fsync();
    db.crash();
    assert.equal(db.pager.read(tearId).status, 'torn');
    const tr = db.recover();
    assert.ok(tr.redo.some((r) => r.action.startsWith('restore full image (torn)')));
    const win = committer === 'A' ? [15, 40] : [25, 50], lose = committer === 'A' ? [25, 50] : [15, 40];
    for (const k of [10, 20, 30]) assert.equal(db.get(k).val, 'base' + k);
    for (const k of win) assert.equal(db.get(k).status, 'ok');
    for (const k of lose) assert.equal(db.get(k).status, 'missing');
    const scan = db.tree.range(0, 100).map((c) => c.key);
    assert.deepEqual(scan, [10, 20, 30, ...win].sort((a, b) => a - b));
  }
});

test('L9 capstone: tearing the root is repaired the same way', () => {
  const db = new Db({ maxCells: 4, fullPageWrites: true });
  const t0 = db.begin(); for (const k of [10, 20, 30]) db.put(t0, k, 'base' + k); db.commit(t0); db.flushAll(); db.logRoot(); db.checkpoint();
  const A = db.begin(); db.put(A, 15, 'A15'); db.put(A, 40, 'A40'); db.commit(A); db.logRoot(); db.wal.flush();
  db.tree.writeAll(); db.pager.tornNext = true; db.pager.fsync([db.tree.rootId]); db.pager.fsync(); db.crash();
  db.recover();
  for (const k of [10, 15, 20, 30, 40]) assert.equal(db.get(k).status, 'ok');
});

// ---------- lesson text: jargon and pitch checks ----------
const JARGON = [
  ['page', /\bpages?\b/i], ['split', /\bsplits?\b/i], ['slot', /\bslots?\b/i], ['cell', /\bcells?\b/i], ['leaf', /\bleaf|leaves\b/i],
  ['separator', /\bseparators?\b/i], ['fanout', /\bfanout\b/i], ['LSN', /\bLSN\b/], ['pageLSN', /\bpageLSN\b/], ['page cache', /\bpage cache\b/i],
  ['dirty', /\bdirty\b/i], ['transaction', /\btransactions?\b/i], ['commit', /\bcommit(s|ted)?\b/i], ['durable', /\bdurable\b/i], ['dirty page table', /\bdirty page table\b/i], ['prevLSN', /\bprevLSN\b/], ['force', /\bforce\b/i], ['steal', /\bsteal\b/i], ['checkpoint', /\bcheckpoints?\b/i], ['recLSN', /\brecLSN\b/],
  ['ARIES', /\bARIES\b/], ['redo', /\bredo\b/i], ['undo', /\bundo\b/i], ['CLR', /\bCLR\b/], ['undoNextLSN', /\bundoNextLSN\b/], ['torn', /\btorn\b/i], ['checksum', /\bchecksums?\b/i], ['loser', /\blosers?\b/i], ['fuzzy', /\bfuzzy\b/i],
];
const strip = (s) => s.replace(/<[^>]+>/g, '');
test('lesson text: every term is defined (bold or in backticks) in a hook at or before its first use', () => {
  const hooksUpTo = (i) => lessons.slice(0, i + 1).map((L) => L.hook.join(' ')).join(' ');
  for (const [name, re] of JARGON) {
    let defined = false;
    lessons.forEach((L, i) => {
      const hook = L.hook.join(' ');
      const bold = new RegExp(`<b>[^<]*${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[^<]*</b>|<code>[^<]*${name}[^<]*</code>`, 'i');
      if (bold.test(hook) || /<b>pages<\/b>/.test(hook) && name === 'page') defined = true;
      const used = [hook, L.predict.question, ...L.predict.options, L.predict.reveal, L.flip, L.transfer.question, ...L.transfer.options, L.transfer.explain].map(strip).join(' ');
      if (re.test(used) && !defined) assert.fail(`"${name}" used in lesson ${L.id} before being defined in bold`);
      void hooksUpTo;
    });
  }
});

test('lesson text: every lesson has hook, prediction, interactive, <= 6-line code slice, flip, transfer; no closing pitch', () => {
  assert.equal(lessons.length, 9);
  const pitch = /try this course|sign up|subscribe|enroll|buy|premium|upgrade|join now|learn more at/i;
  for (const L of lessons) {
    assert.ok(L.hook.length >= 1 && L.predict && L.interactive && L.flip && L.transfer, `lesson ${L.id} shape`);
    assert.ok(L.code.length <= 6, `lesson ${L.id} code slice is ${L.code.length} lines`);
    assert.equal(L.predict.options.length, 3); assert.equal(L.transfer.options.length, 3);
    const all = [...L.hook, L.predict.reveal, L.flip, L.transfer.explain].join(' ');
    assert.ok(!pitch.test(all), `lesson ${L.id} contains a pitch`);
    const hookWords = strip(L.hook.join(' ')).split(/\s+/).length;
    assert.ok(hookWords <= 130, `lesson ${L.id} hook is ${hookWords} words before the prediction`);
  }
});

// ---------- wave 3 cold-read regressions ----------
test('L1 held-out: child and old leaf flushed, parent not: 40 and 50 are silently missing, no corrupt status', () => {
  const db = new Db({ wal: false, walRule: false, maxCells: 4 });
  const t = db.begin(); for (const k of [10, 20, 30, 40]) db.put(t, k, 'r'); db.commit(t); db.flushAll();
  const oldRoot = db.tree.rootId;
  const res = db.put(db.begin(), 50, 'r');
  db.tree.writeAll(); db.pager.fsync([res.rightId, res.leftId]); db.crash(); db.tree.rootId = oldRoot;
  assert.equal(db.get(10).val, 'r');
  assert.equal(db.get(40).status, 'missing'); assert.equal(db.get(50).status, 'missing');
});

test('L3 reveal: 12 keys at fanout 4 make leaves 1-3, 4-6, 7-9, 10-12 under one parent with separators 4, 7, 10', () => {
  const t = new B.BTree(new B.Pager(), { maxCells: 4 });
  for (let k = 1; k <= 12; k++) t.insert(k, 'v');
  const root = t.describe();
  assert.equal(t.height(), 2);
  assert.deepEqual(root.keys, [0, 4, 7, 10]);
  assert.deepEqual(root.children.map((id) => t.describe(id).keys), [[1, 2, 3], [4, 5, 6], [7, 8, 9], [10, 11, 12]]);
});

test('L3 transfer: an internal 4 KB page holds 338 separator entries (4064 / 12)', () => {
  const p = B.newPage(B.INTERNAL, 1); let n = 0;
  while (B.pageInsert(p, n, 1)) n++;
  assert.equal(n, 338);
});

test('L4 lab numbers: the leaf reaches pageLSN 6 while the log is durable to 4', () => {
  const db = new Db({ maxCells: 8 });
  const t = db.begin(); db.put(t, 1, 'a'); db.put(t, 2, 'b'); db.commit(t); db.flushAll(); db.logRoot(); db.wal.flush();
  const t2 = db.begin(); db.put(t2, 3, 'c'); db.put(t2, 4, 'd');
  const leaf = db.tree.pages.get(1);
  assert.equal(B.pageLSN(leaf), 6); assert.equal(db.wal.flushedLSN, 4);
  assert.throws(() => db.pager.write(leaf), /pageLSN 6 but the log is only durable to 4/);
  db.wal.flush(); db.pager.write(leaf); db.pager.fsync();
  assert.deepEqual(B.cells(db.pager.read(1).page).map((c) => c.key), [1, 2, 3, 4]);
});

test('L7/L8 held-out: second recovery redoes the CLRs that missed disk, skips the rest, undoes one update with undoNextLSN 0', () => {
  const db = new Db({ maxCells: 16 });
  const t0 = db.begin(); db.put(t0, 1, 'old1'); db.put(t0, 2, 'old2'); db.commit(t0); db.flushAll(); db.logRoot(); db.wal.flush();
  const loser = db.begin();
  const lsns = [db.put(loser, 1, 'NEW1').lsn, db.put(loser, 2, 'NEW2').lsn, db.put(loser, 3, 'NEW3').lsn];
  db.wal.flush(); db.tree.writeAll(); db.pager.fsync(); db.crash();
  const diskLSN = B.pageLSN(db.pager.read(1).page);
  assert.equal(diskLSN, lsns[2]);
  db.recover({ crashAfterUndoSteps: 2 });
  const clrs = db.wal.records.filter((r) => r.type === 'clr');
  assert.deepEqual(clrs.map((r) => r.undoNextLSN), [lsns[1], lsns[0]]);
  const tr2 = db.recover();
  const redone = tr2.redo.filter((r) => r.action.startsWith('redo')).map((r) => r.lsn);
  assert.deepEqual(redone, clrs.map((r) => r.lsn), 'only the two CLRs are replayed');
  assert.ok(tr2.redo.filter((r) => r.lsn <= diskLSN).every((r) => /skip/.test(r.action)), 'records already on the page are skipped');
  const undone = tr2.undo.filter((u) => u.action.startsWith('undo'));
  assert.equal(undone.length, 1); assert.equal(undone[0].lsn, lsns[0]);
  const last = db.wal.records.filter((r) => r.type === 'clr').at(-1);
  assert.equal(last.undoNextLSN, 0);
  assert.equal(db.wal.records.at(-1).type, 'end');
});

test('L9 capstone check is real: with checksums off a torn leaf fails the well-formed check', () => {
  const db = new Db({ maxCells: 4, fullPageWrites: true });
  const t0 = db.begin(); for (const k of [10, 20, 30]) db.put(t0, k, 'base' + k); db.commit(t0); db.flushAll(); db.logRoot(); db.checkpoint();
  const A = db.begin(), Bt = db.begin();
  db.put(A, 15, 'A15'); db.put(Bt, 25, 'B25'); db.put(A, 40, 'A40'); db.put(Bt, 50, 'B50');
  db.commit(A); db.logRoot(); db.wal.flush();
  const ids = [...db.tree.pages.keys()];
  const leafIds = ids.filter((id) => B.pageType(db.tree.pages.get(id)) === B.LEAF);
  const tearId = leafIds[leafIds.length - 1];
  db.tree.writeAll(); db.pager.tornNext = true; db.pager.fsync([tearId]); db.pager.fsync(); db.crash();
  for (const p of db.pager.disk.values()) B.stamp(p);
  db.recover();
  const leaves = [...db.tree.pages.values()].filter((p) => B.pageType(p) === B.LEAF);
  assert.ok(!leaves.every(B.wellFormed), 'silent corruption must be visible to the structural check');
});

test('L1 Skydive 006/007 regression: write() returning 4096 caption and unified parent page #3 across prose, diagram, lab, and 3D stage', async () => {
  const { readFile } = await import('node:fs/promises');
  const root = new URL('..', import.meta.url);
  const [courseJs, lessonsJs, stageJs, lesson01Md] = await Promise.all([
    readFile(new URL('course.js', root), 'utf8'),
    readFile(new URL('lessons.js', root), 'utf8'),
    readFile(new URL('3d-stage.js', root), 'utf8'),
    readFile(new URL('lessons/01.md', root), 'utf8'),
  ]);
  const d = tornSplitDemo({ wal: false });
  assert.equal(d.res.leftId, 1);
  assert.equal(d.res.rightId, 2);
  assert.equal(d.db.tree.rootId, 3);
  assert.ok(!courseJs.includes('write() returning 0'), 'worked diagram must not say write() returning 0');
  assert.ok(courseJs.includes('write() returning 4096'), 'worked diagram must match the 4,096-byte return');
  assert.ok(!courseJs.includes('Page #0 (Parent)'), 'worked diagram parent must match page #3');
  assert.ok(courseJs.includes('Page #3 (Parent)'), 'worked diagram parent must be Page #3');
  assert.ok(!lessonsJs.includes('parent page #0') && !lessonsJs.includes('page 0 already points'), 'lesson 1 prose/lab steps must use page #3');
  assert.ok(!stageJs.includes('Page #0 parent') && !stageJs.includes('page #0 image'), '3D stage must use page #3');
  assert.ok(stageJs.includes('Page #3 parent: 40 → page #2'), '3D stage must label split parent as Page #3');
  assert.ok(!lesson01Md.includes('write() returning 0'), 'markdown lesson 01 must match 4096-byte return');
});
