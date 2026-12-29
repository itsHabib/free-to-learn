#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as BT from '../btree-engine.js';
import * as WAL from '../wal-engine.js';

const here = dirname(fileURLToPath(import.meta.url));
const figuresDir = join(here, '..', 'lessons', 'figures');
const checkOnly = process.argv.includes('--check');

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

function wrapSvg(w, h, desc, body) {
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(desc)}">`,
    `  <desc>${esc(desc)}</desc>`,
    `  <rect width="${w}" height="${h}" fill="#FAF8F4"/>`,
    ...body.map((l) => '  ' + l),
    `</svg>`,
    '',
  ].join('\n');
}

function buildAll() {
  const out = {};

  // 01: torn split with WAL off vs on
  {
    const off = WAL.tornSplitDemo({ wal: false });
    const on = WAL.tornSplitDemo({ wal: true });
    const off40 = off.readKeys.find((r) => r.key === 40);
    const off50 = off.readKeys.find((r) => r.key === 50);
    const on40 = on.readKeys.find((r) => r.key === 40);
    const on50 = on.readKeys.find((r) => r.key === 50);
    out['01-torn-split.svg'] = wrapSvg(420, 220, 'Mid-split crash with write() returning 4096: Log off leaves an uninitialized child page while Log on restores keys 40 and 50.', [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="16" font-weight="bold" fill="#000080">Split flush order vs. power cut</text>`,
      `<rect x="16" y="44" width="186" height="158" fill="#fff" stroke="#d9d4c7"/>`,
      `<text x="28" y="68" font-family="Tahoma,sans-serif" font-size="14" font-weight="bold" fill="#800000">Log off</text>`,
      `<text x="28" y="92" font-family="Menlo,monospace" font-size="13" fill="#1b1b1b">parent -&gt; child #${off.res.rightId}</text>`,
      `<text x="28" y="114" font-family="Menlo,monospace" font-size="13" fill="#800000">key 40: ${off40?.found ? esc(off40.val) : 'MISSING'}</text>`,
      `<text x="28" y="136" font-family="Menlo,monospace" font-size="13" fill="#800000">key 50: ${off50?.found ? esc(off50.val) : 'MISSING'}</text>`,
      `<text x="28" y="164" font-family="Tahoma,sans-serif" font-size="13" fill="#555">Page ${off.res.rightId} never hit disk</text>`,
      `<rect x="218" y="44" width="186" height="158" fill="#fff" stroke="#d9d4c7"/>`,
      `<text x="230" y="68" font-family="Tahoma,sans-serif" font-size="14" font-weight="bold" fill="#2d7a2d">Log on</text>`,
      `<text x="230" y="92" font-family="Menlo,monospace" font-size="13" fill="#1b1b1b">rebuilt from log</text>`,
      `<text x="230" y="114" font-family="Menlo,monospace" font-size="13" fill="#2d7a2d">key 40: ${esc(String(on40?.val))}</text>`,
      `<text x="230" y="136" font-family="Menlo,monospace" font-size="13" fill="#2d7a2d">key 50: ${esc(String(on50?.val))}</text>`,
      `<text x="230" y="164" font-family="Tahoma,sans-serif" font-size="13" fill="#555">Recovered before read</text>`,
    ]);
  }

  // 02: slotted page 4096 bytes layout
  {
    const p = BT.newPage(BT.LEAF, 1);
    const val = 'x'.repeat(100);
    let fit = 0;
    while (BT.pageInsert(p, fit + 1, val)) fit++;
    const usedSlots = BT.slotEnd(p) - BT.HEADER;
    const free = BT.freeSpace(p);
    out['02-slotted-page.svg'] = wrapSvg(420, 210, '4096-byte slotted page: 32-byte header, sorted 2-byte slots growing forward, and 106-byte cells growing backward.', [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="16" font-weight="bold" fill="#000080">4 KB Slotted Page (${fit} cells of 106 B fit)</text>`,
      `<rect x="16" y="52" width="388" height="44" fill="#fff" stroke="#000080" stroke-width="2"/>`,
      `<rect x="16" y="52" width="34" height="44" fill="#d9d4c7" stroke="#000080"/>`,
      `<rect x="50" y="52" width="66" height="44" fill="#dff0e2" stroke="#2d7a2d"/>`,
      `<rect x="116" y="52" width="24" height="44" fill="#FAF8F4" stroke="#888" stroke-dasharray="3 2"/>`,
      `<rect x="140" y="52" width="264" height="44" fill="#fde9c9" stroke="#800000"/>`,
      `<text x="20" y="79" font-family="Menlo,monospace" font-size="12" fill="#1b1b1b">Hdr</text>`,
      `<text x="58" y="79" font-family="Menlo,monospace" font-size="12" fill="#2d7a2d">Slots ${usedSlots}B</text>`,
      `<text x="150" y="79" font-family="Menlo,monospace" font-size="12" fill="#800000">Cells (${fit} x 106B = ${fit * 106}B) -&gt;</text>`,
      `<text x="16" y="128" font-family="Menlo,monospace" font-size="13" fill="#1b1b1b">Each cell costs 106B + 2B slot = 108B</text>`,
      `<text x="16" y="152" font-family="Menlo,monospace" font-size="13" fill="#2d7a2d">4064 / 108 -&gt; ${fit} cells, ${free}B left (refuses #38)</text>`,
      `<text x="16" y="182" font-family="Tahoma,sans-serif" font-size="13" fill="#555">Deletes free slots first; compaction merges cell holes.</text>`,
    ]);
  }

  // 03: B+Tree height 2 from keys 1..12 with fanout 4
  {
    const pager = new BT.Pager();
    const tree = new BT.BTree(pager, { maxCells: 4 });
    for (let k = 1; k <= 12; k++) tree.insert(k, `v${k}`);
    const rootPage = tree.pages.get(tree.rootId);
    const seps = BT.cells(rootPage).map((c) => c.key).slice(1);
    out['03-btree-split.svg'] = wrapSvg(420, 215, 'B+Tree of keys 1 to 12 with fanout 4: one internal root holds three separators above four linked leaves.', [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="16" font-weight="bold" fill="#000080">B+Tree height ${tree.height()} · separators [${seps.join(', ')}]</text>`,
      `<rect x="130" y="44" width="160" height="38" fill="#fff" stroke="#000080" stroke-width="2"/>`,
      `<text x="148" y="68" font-family="Menlo,monospace" font-size="13" fill="#000080">root: * | ${seps.join(' | ')}</text>`,
      `<line x1="160" y1="82" x2="60" y2="122" stroke="#555" stroke-width="1.5"/>`,
      `<line x1="190" y1="82" x2="160" y2="122" stroke="#555" stroke-width="1.5"/>`,
      `<line x1="230" y1="82" x2="260" y2="122" stroke="#555" stroke-width="1.5"/>`,
      `<line x1="260" y1="82" x2="360" y2="122" stroke="#555" stroke-width="1.5"/>`,
      `<rect x="20" y="122" width="84" height="42" fill="#dff0e2" stroke="#2d7a2d"/>`,
      `<rect x="118" y="122" width="84" height="42" fill="#dff0e2" stroke="#2d7a2d"/>`,
      `<rect x="216" y="122" width="84" height="42" fill="#dff0e2" stroke="#2d7a2d"/>`,
      `<rect x="314" y="122" width="88" height="42" fill="#dff0e2" stroke="#2d7a2d"/>`,
      `<text x="34" y="148" font-family="Menlo,monospace" font-size="13" fill="#1b1b1b">1, 2, 3</text>`,
      `<text x="132" y="148" font-family="Menlo,monospace" font-size="13" fill="#1b1b1b">4, 5, 6</text>`,
      `<text x="230" y="148" font-family="Menlo,monospace" font-size="13" fill="#1b1b1b">7, 8, 9</text>`,
      `<text x="322" y="148" font-family="Menlo,monospace" font-size="13" fill="#1b1b1b">10,11,12</text>`,
      `<text x="16" y="194" font-family="Tahoma,sans-serif" font-size="13" fill="#555">Sibling links connect leaves left-to-right for fast range scans.</text>`,
    ]);
  }

  // 04: WAL-before-data LSN fence
  {
    const db = new WAL.Db({ walRule: true, maxCells: 37 });
    const t = db.begin();
    for (let k = 1; k <= 4; k++) db.put(t, k, `v${k}`);
    db.wal.flush();
    const durableLsn = db.wal.flushedLSN;
    db.put(t, 5, 'v5');
    db.put(t, 6, 'v6');
    const p1 = db.tree.pages.get(1);
    const lsnP1 = BT.pageLSN(p1);
    let refused = false;
    try { db.flushPage(1); } catch { refused = true; }
    out['04-wal-rule.svg'] = wrapSvg(420, 210, 'WAL-before-data guard refuses flushing a page whose pageLSN exceeds wal.flushedLSN.', [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="16" font-weight="bold" fill="#000080">Write-Ahead Logging Gate</text>`,
      `<rect x="16" y="48" width="184" height="114" fill="#fff" stroke="#d9d4c7"/>`,
      `<text x="28" y="74" font-family="Menlo,monospace" font-size="13" fill="#2d7a2d">flushedLSN = ${durableLsn}</text>`,
      `<text x="28" y="98" font-family="Menlo,monospace" font-size="13" fill="#800000">pageLSN(1) = ${lsnP1}</text>`,
      `<text x="28" y="124" font-family="Tahoma,sans-serif" font-size="13" fill="#1b1b1b">${lsnP1} &gt; ${durableLsn} -&gt; ${refused ? 'REFUSED' : 'ok'}</text>`,
      `<rect x="220" y="48" width="184" height="114" fill="#fff" stroke="#2d7a2d"/>`,
      `<text x="232" y="74" font-family="Menlo,monospace" font-size="13" fill="#2d7a2d">After wal.flush():</text>`,
      `<text x="232" y="98" font-family="Menlo,monospace" font-size="13" fill="#2d7a2d">flushedLSN = ${lsnP1}</text>`,
      `<text x="232" y="124" font-family="Tahoma,sans-serif" font-size="13" fill="#2d7a2d">Page flush ALLOWED</text>`,
      `<text x="16" y="190" font-family="Tahoma,sans-serif" font-size="13" fill="#555">Every byte on disk is always explained by durable WAL records.</text>`,
    ]);
  }

  // 05: Force/Steal 2x2 matrix
  {
    const s = new WAL.Db({ steal: true, force: false });
    const n = new WAL.Db({ steal: false, force: true });
    out['05-force-steal.svg'] = wrapSvg(420, 210, 'Steal vs No-Steal and Force vs No-Force matrix showing recovery passes needed.', [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="16" font-weight="bold" fill="#000080">Buffer Policy Matrix (Steal=${s.policy.steal}, Force=${s.policy.force})</text>`,
      `<rect x="16" y="46" width="188" height="66" fill="#f9d2d2" stroke="#800000"/>`,
      `<text x="26" y="72" font-family="Tahoma,sans-serif" font-size="13" font-weight="bold" fill="#800000">Steal + No-Force (ARIES)</text>`,
      `<text x="26" y="96" font-family="Menlo,monospace" font-size="12" fill="#1b1b1b">Fast commit · Redo + Undo</text>`,
      `<rect x="216" y="46" width="188" height="66" fill="#fff" stroke="#d9d4c7"/>`,
      `<text x="226" y="72" font-family="Tahoma,sans-serif" font-size="13" font-weight="bold" fill="#000080">No-Steal + Force (No=${n.policy.steal})</text>`,
      `<text x="226" y="96" font-family="Menlo,monospace" font-size="12" fill="#1b1b1b">Slow commit · Neither pass</text>`,
      `<rect x="16" y="122" width="188" height="66" fill="#fff" stroke="#d9d4c7"/>`,
      `<text x="26" y="148" font-family="Tahoma,sans-serif" font-size="13" font-weight="bold" fill="#1b1b1b">No-Steal + No-Force</text>`,
      `<text x="26" y="172" font-family="Menlo,monospace" font-size="12" fill="#555">Redo committed only</text>`,
      `<rect x="216" y="122" width="188" height="66" fill="#fff" stroke="#d9d4c7"/>`,
      `<text x="226" y="148" font-family="Tahoma,sans-serif" font-size="13" font-weight="bold" fill="#1b1b1b">Steal + Force</text>`,
      `<text x="226" y="172" font-family="Menlo,monospace" font-size="12" fill="#555">Undo uncommitted only</text>`,
    ]);
  }

  // 06: Fuzzy checkpoint truncation fence
  {
    const minCut = Math.min(20, 12, 15);
    out['06-checkpoint.svg'] = wrapSvg(420, 200, 'Fuzzy checkpoint truncation fence anchored at minimum of checkpoint LSN, oldest recLSN, and oldest active txn LSN.', [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="16" font-weight="bold" fill="#000080">Fuzzy Checkpoint Log Cut Point (LSN ${minCut})</text>`,
      `<line x1="26" y1="94" x2="394" y2="94" stroke="#000080" stroke-width="2"/>`,
      `<circle cx="110" cy="94" r="6" fill="#800000"/>`,
      `<text x="64" y="74" font-family="Menlo,monospace" font-size="12" fill="#800000">recLSN=${minCut} (DPT)</text>`,
      `<circle cx="205" cy="94" r="5" fill="#c58a00"/>`,
      `<text x="165" y="124" font-family="Menlo,monospace" font-size="12" fill="#1b1b1b">attFirst=15</text>`,
      `<circle cx="315" cy="94" r="5" fill="#2d7a2d"/>`,
      `<text x="275" y="74" font-family="Menlo,monospace" font-size="12" fill="#2d7a2d">ckpt=20</text>`,
      `<text x="16" y="168" font-family="Tahoma,sans-serif" font-size="13" fill="#555">Safe to trim before min(${minCut}, 15, 20) = LSN ${minCut}.</text>`,
    ]);
  }

  // 07: ARIES Redo idempotence (recLSN & pageLSN skip)
  {
    const db = new WAL.Db({ walRule: true, maxCells: 37 });
    const t = db.begin();
    db.put(t, 10, 'a');
    db.commit(t);
    const lsnBefore = db.wal.flushedLSN;
    db.crash();
    const r1 = db.recover();
    db.crash();
    const r2 = db.recover();
    const applied1 = r1.redo.filter((e) => e.action.startsWith('redo')).length;
    const applied2 = r2.redo.filter((e) => e.action.startsWith('redo')).length;
    out['07-aries-redo.svg'] = wrapSvg(420, 200, 'ARIES Redo skips records already on disk when pageLSN >= r.lsn or r.lsn < recLSN.', [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="16" font-weight="bold" fill="#000080">ARIES Analysis &amp; Idempotent Redo</text>`,
      `<rect x="16" y="50" width="388" height="58" fill="#dff0e2" stroke="#2d7a2d"/>`,
      `<text x="28" y="75" font-family="Menlo,monospace" font-size="13" fill="#1b1b1b">Commit flushed LSN ${lsnBefore} | Pass 1 entries: ${r1.redo.length} (applied ${applied1})</text>`,
      `<text x="28" y="96" font-family="Menlo,monospace" font-size="13" fill="#2d7a2d">Pass 2 (re-run): entries ${r2.redo.length} (re-applied ${applied2})</text>`,
      `<text x="16" y="148" font-family="Tahoma,sans-serif" font-size="13" fill="#1b1b1b">Repeat history from min(recLSN); skip any pageLSN &gt;= r.lsn.</text>`,
      `<text x="16" y="172" font-family="Tahoma,sans-serif" font-size="13" fill="#555">Safe to run twice if power cuts mid-recovery.</text>`,
    ]);
  }

  // 08: Undo with CLRs and undoNextLSN
  {
    const db = new WAL.Db({ walRule: true, maxCells: 37 });
    const t = db.begin();
    db.put(t, 1, 'old');
    db.commit(t);
    const loser = db.begin();
    db.put(loser, 1, 'u1');
    db.put(loser, 2, 'u2');
    db.put(loser, 3, 'u3');
    db.wal.flush();
    db.crash();
    db.recover({ crashAfterUndoSteps: 2 });
    const clrsFirst = db.wal.records.filter((r) => r.type === 'clr').length;
    const second = db.recover();
    const remainUndos = second.undo.filter((u) => u.action.startsWith('undo ')).length;
    out['08-clrs-undo.svg'] = wrapSvg(420, 200, 'Undo logs CLRs with undoNextLSN so a crash mid-undo resumes cleanly without repeating undone steps.', [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="16" font-weight="bold" fill="#000080">ARIES Undo &amp; Compensation Log Records</text>`,
      `<rect x="16" y="50" width="388" height="62" fill="#fff" stroke="#000080"/>`,
      `<text x="28" y="74" font-family="Menlo,monospace" font-size="13" fill="#800000">Crash after 2 undos -&gt; ${clrsFirst} CLRs written</text>`,
      `<text x="28" y="98" font-family="Menlo,monospace" font-size="13" fill="#2d7a2d">2nd recovery: redid CLRs, undid remaining ${remainUndos}</text>`,
      `<text x="16" y="150" font-family="Tahoma,sans-serif" font-size="13" fill="#1b1b1b">Each CLR points undoNextLSN past already-reverted updates.</text>`,
      `<text x="16" y="174" font-family="Tahoma,sans-serif" font-size="13" fill="#555">CLRs are never undone again.</text>`,
    ]);
  }

  // 09: Capstone torn page checksum & full-page image repair
  {
    const p = BT.newPage(BT.LEAF, 1);
    BT.pageInsert(p, 7, 'ok');
    BT.stamp(p);
    const okBefore = BT.verify(p);
    p[2000] ^= 0xff;
    const okAfter = BT.verify(p);
    out['09-torn-checksum.svg'] = wrapSvg(420, 200, 'Torn-page checksum mismatch triggers full-page image restore from the log before redo and undo.', [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="16" font-weight="bold" fill="#000080">Capstone: Torn Page Detection &amp; Repair</text>`,
      `<rect x="16" y="50" width="184" height="62" fill="#dff0e2" stroke="#2d7a2d"/>`,
      `<text x="28" y="76" font-family="Menlo,monospace" font-size="13" fill="#2d7a2d">Stamped page: ${okBefore ? 'VALID' : 'bad'}</text>`,
      `<text x="28" y="98" font-family="Tahoma,sans-serif" font-size="12" fill="#1b1b1b">Checksum matches bytes</text>`,
      `<rect x="220" y="50" width="184" height="62" fill="#f9d2d2" stroke="#800000"/>`,
      `<text x="232" y="76" font-family="Menlo,monospace" font-size="13" fill="#800000">Half-written: ${okAfter ? 'valid' : 'TORN'}</text>`,
      `<text x="232" y="98" font-family="Tahoma,sans-serif" font-size="12" fill="#1b1b1b">Restore log page image</text>`,
      `<text x="16" y="152" font-family="Tahoma,sans-serif" font-size="13" fill="#1b1b1b">Restore image -&gt; redo committed + CLRs -&gt; undo loser.</text>`,
    ]);
  }

  return out;
}

const built = buildAll();
mkdirSync(figuresDir, { recursive: true });
let ok = true;
for (const [name, svgText] of Object.entries(built)) {
  const target = join(figuresDir, name);
  if (checkOnly) {
    if (!existsSync(target) || readFileSync(target, 'utf8') !== svgText) {
      console.error('Mismatch:', target);
      ok = false;
    }
  } else {
    writeFileSync(target, svgText, 'utf8');
  }
}
if (!ok) process.exit(1);
console.log(checkOnly ? `All ${Object.keys(built).length} figures match.` : `Wrote ${Object.keys(built).length} figures.`);
