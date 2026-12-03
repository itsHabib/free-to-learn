#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as GC from '../gc-engine.js';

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

  // 01: Lost object scenario
  {
    const off = GC.lostObjectScenario('off');
    const dij = GC.lostObjectScenario('dijkstra');
    const yua = GC.lostObjectScenario('yuasa');
    out['01-lost-object.svg'] = wrapSvg(496, 220, `Concurrent marking with barrier off loses live object ${off.result.lostLive.join(',')}, while Dijkstra and Yuasa lose ${dij.result.lostLive.length} objects.`, [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="15" font-weight="bold" fill="#8a1c1c">A.ref = C, then B.ref = null (A black, B grey)</text>`,
      `<rect x="16" y="46" width="146" height="118" fill="#f9d2d2" stroke="#8a1c1c"/>`,
      `<text x="26" y="70" font-family="Helvetica,Arial,sans-serif" font-size="13" font-weight="bold" fill="#8a1c1c">Barrier OFF</text>`,
      `<text x="26" y="96" font-family="Menlo,monospace" font-size="11.5" fill="#1d1b16">C: ${off.heap.get('C').color}</text>`,
      `<text x="26" y="118" font-family="Menlo,monospace" font-size="11.5" fill="#8a1c1c">freed: ${off.result.freed.join(',')}</text>`,
      `<text x="26" y="140" font-family="Menlo,monospace" font-size="11.5" fill="#8a1c1c">lost: ${off.result.lostLive.join(',')}</text>`,
      `<rect x="174" y="46" width="146" height="118" fill="#dff0e2" stroke="#1a6b2f"/>`,
      `<text x="184" y="70" font-family="Helvetica,Arial,sans-serif" font-size="13" font-weight="bold" fill="#1a6b2f">Dijkstra</text>`,
      `<text x="184" y="96" font-family="Menlo,monospace" font-size="11.5" fill="#1d1b16">on A.ref=C: grey</text>`,
      `<text x="184" y="118" font-family="Menlo,monospace" font-size="11.5" fill="#1a6b2f">kept: C (${dij.heap.get('C').color})</text>`,
      `<text x="184" y="140" font-family="Menlo,monospace" font-size="11.5" fill="#1a6b2f">lost: ${dij.result.lostLive.length}</text>`,
      `<rect x="332" y="46" width="148" height="118" fill="#dff0e2" stroke="#1a6b2f"/>`,
      `<text x="342" y="70" font-family="Helvetica,Arial,sans-serif" font-size="13" font-weight="bold" fill="#1a6b2f">Yuasa</text>`,
      `<text x="342" y="96" font-family="Menlo,monospace" font-size="11.5" fill="#1d1b16">on B.ref=null: grey</text>`,
      `<text x="342" y="118" font-family="Menlo,monospace" font-size="11.5" fill="#1a6b2f">kept: C (${yua.heap.get('C').color})</text>`,
      `<text x="342" y="140" font-family="Menlo,monospace" font-size="11.5" fill="#1a6b2f">lost: ${yua.result.lostLive.length}</text>`,
      `<text x="16" y="192" font-family="Georgia,serif" font-size="12.5" fill="#6a645a">Black A is never rescanned, so without a barrier C is swept while live.</text>`,
    ]);
  }

  // 02: Reachability vs reference counting
  {
    const rc = new GC.RefCountHeap().add('X').add('Y');
    rc.link('root', 'X'); rc.link('X', 'Y'); rc.link('Y', 'X'); rc.unlink('root', 'X');
    const h = new GC.Heap().add('X', ['Y']).add('Y', ['X']);
    const m = new GC.Marker(h).start(); m.finish();
    const sw = GC.sweep(h);
    out['02-reachability-cycle.svg'] = wrapSvg(440, 200, `Reference counting leaves cycle X and Y at count ${rc.count.get('X')} and leaks ${rc.leaked().length} objects; reachability frees ${sw.freed.length}.`, [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="16" font-weight="bold" fill="#8a1c1c">Cycle X &lt;-&gt; Y after root = null</text>`,
      `<rect x="16" y="48" width="196" height="104" fill="#f9d2d2" stroke="#8a1c1c"/>`,
      `<text x="28" y="74" font-family="Helvetica,Arial,sans-serif" font-size="13" font-weight="bold" fill="#8a1c1c">Reference counting</text>`,
      `<text x="28" y="98" font-family="Menlo,monospace" font-size="12" fill="#1d1b16">X.count=${rc.count.get('X')}, Y.count=${rc.count.get('Y')}</text>`,
      `<text x="28" y="120" font-family="Menlo,monospace" font-size="12" fill="#8a1c1c">freed=${rc.freed.length}, leaked=${rc.leaked().join(',')}</text>`,
      `<rect x="228" y="48" width="196" height="104" fill="#dff0e2" stroke="#1a6b2f"/>`,
      `<text x="240" y="74" font-family="Helvetica,Arial,sans-serif" font-size="13" font-weight="bold" fill="#1a6b2f">Reachability</text>`,
      `<text x="240" y="98" font-family="Menlo,monospace" font-size="12" fill="#1d1b16">reachable=${h.reachable().size} from roots</text>`,
      `<text x="240" y="120" font-family="Menlo,monospace" font-size="12" fill="#1a6b2f">freed=${sw.freed.join(',')}</text>`,
      `<text x="16" y="180" font-family="Georgia,serif" font-size="13" fill="#6a645a">Mutual pointers keep counts at 1 forever; tracing starts only from roots.</text>`,
    ]);
  }

  // 03: Stop-the-world pause cliff
  {
    const p10 = GC.stwPause({ liveObjects: 1e6, heapObjects: 1e7 });
    const p90 = GC.stwPause({ liveObjects: 9e6, heapObjects: 1e7 });
    const p50m = GC.stwPause({ liveObjects: 4e7, heapObjects: 5e7 });
    out['03-stw-pause.svg'] = wrapSvg(440, 210, `Stop-the-world pause on 10M objects is ${p10} ms at 10% live and ${p90} ms at 90% live, reaching ${p50m} ms at 50M objects 80% live.`, [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="16" font-weight="bold" fill="#8a1c1c">Pause time grows with live set (20 ns mark + 5 ns sweep)</text>`,
      `<text x="16" y="64" font-family="Menlo,monospace" font-size="12" fill="#1d1b16">10M, 10% live: ${p10} ms</text>`,
      `<rect x="190" y="50" width="32" height="20" fill="#dff0e2" stroke="#1a6b2f"/>`,
      `<text x="16" y="98" font-family="Menlo,monospace" font-size="12" fill="#1d1b16">10M, 90% live: ${p90} ms (${(p90 / p10).toFixed(1)}x)</text>`,
      `<rect x="190" y="84" width="96" height="20" fill="#f5e3c6" stroke="#b4530a"/>`,
      `<text x="16" y="132" font-family="Menlo,monospace" font-size="12" fill="#1d1b16">50M, 80% live: ${p50m} ms</text>`,
      `<rect x="190" y="118" width="230" height="20" fill="#f9d2d2" stroke="#8a1c1c"/>`,
      `<text x="16" y="176" font-family="Georgia,serif" font-size="13" fill="#6a645a">Freeing dead slots is cheap; tracing live pointers sets the pause cliff.</text>`,
    ]);
  }

  // 04: Tri-color invariants
  {
    const h = new GC.Heap().add('A', ['B', 'C']).add('B', ['C']).add('C', []).root('A');
    h.get('A').color = GC.BLACK; h.get('B').color = GC.GREY; h.get('C').color = GC.WHITE;
    const inv = GC.invariants(h);
    out['04-tricolor-invariants.svg'] = wrapSvg(440, 200, `Black A pointing to white C with grey B pointing to C breaks strong (${inv.strong}) while weak holds (${inv.weak}).`, [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="16" font-weight="bold" fill="#8a1c1c">Tri-color state: A(black) -&gt; C(white), B(grey) -&gt; C(white)</text>`,
      `<circle cx="70" cy="86" r="22" fill="#1d1b16" stroke="#1d1b16"/><text x="64" y="91" font-family="Helvetica,Arial,sans-serif" font-size="14" font-weight="bold" fill="#FAF8F4">A</text>`,
      `<circle cx="210" cy="86" r="22" fill="#9a948a" stroke="#1d1b16"/><text x="204" y="91" font-family="Helvetica,Arial,sans-serif" font-size="14" font-weight="bold" fill="#1d1b16">B</text>`,
      `<circle cx="350" cy="86" r="22" fill="#ffffff" stroke="#1d1b16" stroke-width="2"/><text x="344" y="91" font-family="Helvetica,Arial,sans-serif" font-size="14" font-weight="bold" fill="#1d1b16">C</text>`,
      `<line x1="92" y1="86" x2="184" y2="86" stroke="#1d1b16" stroke-width="2"/>`,
      `<line x1="232" y1="86" x2="324" y2="86" stroke="#1a6b2f" stroke-width="2"/>`,
      `<path d="M 88 70 Q 210 26 332 70" fill="none" stroke="#8a1c1c" stroke-width="2" stroke-dasharray="4 3"/>`,
      `<text x="16" y="146" font-family="Menlo,monospace" font-size="13" fill="#8a1c1c">Strong invariant: ${inv.strong ? 'holds' : 'BROKEN'} (${inv.blackToWhite.join(',')})</text>`,
      `<text x="16" y="170" font-family="Menlo,monospace" font-size="13" fill="#1a6b2f">Weak invariant:   ${inv.weak ? 'HOLDS (grey B reaches C)' : 'broken'}</text>`,
    ]);
  }

  // 05: Dijkstra floating garbage
  {
    const dij = GC.insertThenDeleteScenario('dijkstra');
    const off = GC.insertThenDeleteScenario('off');
    out['05-dijkstra-barrier.svg'] = wrapSvg(440, 200, `Inserting A.ref to C then A.ref to null leaves floating garbage ${dij.result.floating.join(',')} under Dijkstra, while barrier off frees ${off.result.freed.join(',')}.`, [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="16" font-weight="bold" fill="#8a1c1c">A.ref = C then A.ref = null: floating garbage trade-off</text>`,
      `<rect x="16" y="48" width="196" height="104" fill="#f5e3c6" stroke="#b4530a"/>`,
      `<text x="28" y="74" font-family="Helvetica,Arial,sans-serif" font-size="13" font-weight="bold" fill="#b4530a">Dijkstra barrier ON</text>`,
      `<text x="28" y="98" font-family="Menlo,monospace" font-size="12" fill="#1d1b16">1st write shades C grey</text>`,
      `<text x="28" y="120" font-family="Menlo,monospace" font-size="12" fill="#b4530a">floating: ${dij.result.floating.join(',')} (kept 1 cycle)</text>`,
      `<rect x="228" y="48" width="196" height="104" fill="#dff0e2" stroke="#1a6b2f"/>`,
      `<text x="240" y="74" font-family="Helvetica,Arial,sans-serif" font-size="13" font-weight="bold" fill="#1a6b2f">Barrier OFF</text>`,
      `<text x="240" y="98" font-family="Menlo,monospace" font-size="12" fill="#1d1b16">C never shaded</text>`,
      `<text x="240" y="120" font-family="Menlo,monospace" font-size="12" fill="#1a6b2f">freed now: ${off.result.freed.join(',')}</text>`,
      `<text x="16" y="180" font-family="Georgia,serif" font-size="13" fill="#6a645a">Write barriers only darken objects; overwritten garbage waits one cycle.</text>`,
    ]);
  }

  // 06: Yuasa SATB vs Dijkstra on delete
  {
    const dij = GC.deleteDuringMarkScenario('dijkstra');
    const yua = GC.deleteDuringMarkScenario('yuasa');
    out['06-yuasa-satb.svg'] = wrapSvg(440, 200, `Deleting A.ref before scanning A frees B under Dijkstra (${dij.result.freed.join(',')}) and keeps B as floating garbage under Yuasa (${yua.result.floating.join(',')}).`, [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="16" font-weight="bold" fill="#8a1c1c">Root -&gt; A(grey) -&gt; B(white), mutator runs A.ref = null</text>`,
      `<rect x="16" y="48" width="196" height="104" fill="#dff0e2" stroke="#1a6b2f"/>`,
      `<text x="28" y="74" font-family="Helvetica,Arial,sans-serif" font-size="13" font-weight="bold" fill="#1a6b2f">Dijkstra (target)</text>`,
      `<text x="28" y="98" font-family="Menlo,monospace" font-size="12" fill="#1d1b16">null target: no shade</text>`,
      `<text x="28" y="120" font-family="Menlo,monospace" font-size="12" fill="#1a6b2f">freed: ${dij.result.freed.join(',')}</text>`,
      `<rect x="228" y="48" width="196" height="104" fill="#f5e3c6" stroke="#b4530a"/>`,
      `<text x="240" y="74" font-family="Helvetica,Arial,sans-serif" font-size="13" font-weight="bold" fill="#b4530a">Yuasa (old slot)</text>`,
      `<text x="240" y="98" font-family="Menlo,monospace" font-size="12" fill="#1d1b16">old=B shaded grey</text>`,
      `<text x="240" y="120" font-family="Menlo,monospace" font-size="12" fill="#b4530a">floating: ${yua.result.floating.join(',')} (in SATB)</text>`,
      `<text x="16" y="180" font-family="Georgia,serif" font-size="13" fill="#6a645a">Snapshot-at-the-beginning preserves anything reachable when marking began.</text>`,
    ]);
  }

  // 07: Card table and minor GC
  {
    const ghOn = new GC.GenHeap();
    for (let i = 0; i < 16; i++) ghOn.alloc('o' + i, 'old');
    ghOn.alloc('y0', 'young');
    ghOn.store('o0', 'y0');
    const dirtyOn = ghOn.dirtyCards().length;
    const resOn = ghOn.minorCollect();

    const ghOff = new GC.GenHeap();
    for (let i = 0; i < 16; i++) ghOff.alloc('o' + i, 'old');
    ghOff.alloc('y0', 'young');
    ghOff.refs.get('o0').push('y0'); // direct write without card barrier
    const dirtyOff = ghOff.dirtyCards().length;
    const resOff = ghOff.minorCollect();
    out['07-card-table.svg'] = wrapSvg(440, 200, `With card barrier on, ${dirtyOn} dirty card scans ${resOn.scannedOld} old objects and loses ${resOn.lostLive.length}; without barrier it loses ${resOff.lostLive.join(',')}.`, [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="16" font-weight="bold" fill="#8a1c1c">Generational card table (512-byte cards = 8 objects/card)</text>`,
      `<rect x="16" y="48" width="196" height="104" fill="#dff0e2" stroke="#1a6b2f"/>`,
      `<text x="28" y="74" font-family="Helvetica,Arial,sans-serif" font-size="13" font-weight="bold" fill="#1a6b2f">Card barrier ON</text>`,
      `<text x="28" y="98" font-family="Menlo,monospace" font-size="12" fill="#1d1b16">dirty cards: ${dirtyOn}</text>`,
      `<text x="28" y="120" font-family="Menlo,monospace" font-size="12" fill="#1a6b2f">old scanned: ${resOn.scannedOld}, lost: ${resOn.lostLive.length}</text>`,
      `<rect x="228" y="48" width="196" height="104" fill="#f9d2d2" stroke="#8a1c1c"/>`,
      `<text x="240" y="74" font-family="Helvetica,Arial,sans-serif" font-size="13" font-weight="bold" fill="#8a1c1c">Card barrier OFF</text>`,
      `<text x="240" y="98" font-family="Menlo,monospace" font-size="12" fill="#1d1b16">dirty cards: ${dirtyOff}</text>`,
      `<text x="240" y="120" font-family="Menlo,monospace" font-size="12" fill="#8a1c1c">old scanned: ${resOff.scannedOld}, lost: ${resOff.lostLive.join(',')}</text>`,
      `<text x="16" y="180" font-family="Georgia,serif" font-size="13" fill="#6a645a">Minor GC scans only roots plus old objects in dirty cards.</text>`,
    ]);
  }

  // 08: Copying + forwarding pointers
  {
    const h = new GC.Heap().add('A', ['B', 'B']).add('B', []).add('G1', []).add('G2', []).root('A');
    const c = GC.copyCollect(h, { objBytes: 32 });
    out['08-copying-fwd.svg'] = wrapSvg(440, 200, `Copying A (which has two refs to B) copies ${c.toSpace.length} live objects (${c.bytesCopied} bytes) and leaves forwarding pointers so B is copied once.`, [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="16" font-weight="bold" fill="#8a1c1c">Evacuation with forwarding pointers (A has two pointers to B)</text>`,
      `<rect x="16" y="48" width="196" height="104" fill="#f1ede4" stroke="#6a645a"/>`,
      `<text x="28" y="74" font-family="Helvetica,Arial,sans-serif" font-size="13" font-weight="bold" fill="#1d1b16">From-space (with holes)</text>`,
      `<text x="28" y="98" font-family="Menlo,monospace" font-size="12" fill="#1d1b16">A, B, G1(dead), G2(dead)</text>`,
      `<text x="28" y="120" font-family="Menlo,monospace" font-size="12" fill="#6a645a">B.fwd -&gt; ${c.forward.get('B')}</text>`,
      `<rect x="228" y="48" width="196" height="104" fill="#dff0e2" stroke="#1a6b2f"/>`,
      `<text x="240" y="74" font-family="Helvetica,Arial,sans-serif" font-size="13" font-weight="bold" fill="#1a6b2f">To-space (compacted)</text>`,
      `<text x="240" y="98" font-family="Menlo,monospace" font-size="12" fill="#1d1b16">${c.toSpace.map((o) => o.id).join(', ')} (${c.toSpace.length} objs)</text>`,
      `<text x="240" y="120" font-family="Menlo,monospace" font-size="12" fill="#1a6b2f">copied: ${c.bytesCopied} bytes (0 holes)</text>`,
      `<text x="16" y="180" font-family="Georgia,serif" font-size="13" fill="#6a645a">Second pointer to B reads o.fwd instead of duplicating B.</text>`,
    ]);
  }

  // 09: Capstone pause budget vs barrier
  {
    const offShort = GC.stress({ barrier: 'off', pauseBudgetMs: 0.1, seed: 7 });
    const dijShort = GC.stress({ barrier: 'dijkstra', pauseBudgetMs: 0.1, seed: 7 });
    const yuaShort = GC.stress({ barrier: 'yuasa', pauseBudgetMs: 0.1, seed: 7 });
    const offLong = GC.stress({ barrier: 'off', pauseBudgetMs: 2.0, seed: 7 });
    out['09-hostile-budget.svg'] = wrapSvg(440, 210, `At 0.1 ms budget barrier off loses ${offShort.lostLive.length} live objects, Dijkstra and Yuasa lose 0; at 2.0 ms budget off finishes in one slice and loses ${offLong.lostLive.length}.`, [
      `<text x="16" y="28" font-family="Georgia,serif" font-size="16" font-weight="bold" fill="#8a1c1c">40 objects, 30 hostile turns (seed 7)</text>`,
      `<rect x="16" y="46" width="408" height="30" fill="#f9d2d2" stroke="#8a1c1c"/>`,
      `<text x="26" y="66" font-family="Menlo,monospace" font-size="12" fill="#8a1c1c">0.1 ms, barrier OFF:      lost=${offShort.lostLive.length}, maxPause=${offShort.maxPauseMs} ms</text>`,
      `<rect x="16" y="84" width="408" height="30" fill="#dff0e2" stroke="#1a6b2f"/>`,
      `<text x="26" y="104" font-family="Menlo,monospace" font-size="12" fill="#1a6b2f">0.1 ms, Dijkstra:         lost=${dijShort.lostLive.length}, floating=${dijShort.floating.length}</text>`,
      `<rect x="16" y="122" width="408" height="30" fill="#dff0e2" stroke="#1a6b2f"/>`,
      `<text x="26" y="142" font-family="Menlo,monospace" font-size="12" fill="#1a6b2f">0.1 ms, Yuasa:            lost=${yuaShort.lostLive.length}, floating=${yuaShort.floating.length}</text>`,
      `<rect x="16" y="160" width="408" height="30" fill="#f1ede4" stroke="#6a645a"/>`,
      `<text x="26" y="180" font-family="Menlo,monospace" font-size="12" fill="#1d1b16">2.0 ms, OFF (1 STW slice): lost=${offLong.lostLive.length}, maxPause=${offLong.maxPauseMs} ms</text>`,
    ]);
  }

  return out;
}

const files = buildAll();
if (checkOnly) {
  let bad = 0;
  for (const [name, svg] of Object.entries(files)) {
    const p = join(figuresDir, name);
    if (!existsSync(p) || readFileSync(p, 'utf8') !== svg) {
      console.error(`Mismatch or missing: ${name}`);
      bad++;
    }
  }
  if (bad) process.exit(1);
  console.log(`gc-tricolor-lab figures: ${Object.keys(files).length} SVGs verified.`);
} else {
  mkdirSync(figuresDir, { recursive: true });
  for (const [name, svg] of Object.entries(files)) {
    writeFileSync(join(figuresDir, name), svg, 'utf8');
  }
  console.log(`gc-tricolor-lab figures: wrote ${Object.keys(files).length} SVGs.`);
}
