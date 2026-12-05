// node --test tests/gc-tricolor.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Heap, Marker, sweep, invariants, barrierWrite, lostObjectScenario, deleteDuringMarkScenario, insertThenDeleteScenario,
  RefCountHeap, stwPause, buildRandomHeap, GenHeap, copyCollect, fragmentation, stress, BARRIERS, WHITE, GREY, BLACK } from '../gc-engine.js';
import { lessons } from '../lessons.js';
const here = new URL('../', import.meta.url);
const read = (f) => readFileSync(new URL(f, here), 'utf8');

test('lesson 1: barrier OFF frees live C; Dijkstra and Yuasa keep it', () => {
  const off = lostObjectScenario('off');
  assert.deepEqual(off.result.freed, ['C'], 'C swept');
  assert.deepEqual(off.result.lostLive, ['C'], 'C was reachable from A when swept');
  assert.ok(off.heap.get('A').refs.includes('C'), 'A still points at freed C: use-after-free');
  assert.deepEqual(off.frames[2].heap.get('A').refs, ['C'], 'the store replaces A’s single pointer to B');
  assert.equal(off.frames.length, 6, 'six timeline frames');
  const d = lostObjectScenario('dijkstra');
  assert.deepEqual(d.result.lostLive, [], 'Dijkstra: nothing lost');
  assert.equal(d.frames[2].heap.get('C').color, GREY, 'Dijkstra shades C on the A.ref = C store');
  const y = lostObjectScenario('yuasa');
  assert.deepEqual(y.result.lostLive, [], 'Yuasa: nothing lost');
  assert.equal(y.frames[2].heap.get('C').color, WHITE, 'Yuasa does nothing on the insert');
  assert.equal(y.frames[3].heap.get('C').color, GREY, 'Yuasa shades C on the B.ref = null delete');
});

test('lesson 1 transfer: black-to-white alone is safe while a grey path remains', () => {
  const heap = new Heap().add('A', ['B']).add('B', ['C']).add('C', []).root('A');
  const m = new Marker(heap).start(); m.step();
  barrierWrite(heap, 'A', 1, 'C', 'off', true);
  assert.equal(invariants(heap).strong, false, 'strong invariant broken');
  assert.equal(invariants(heap).weak, true, 'weak invariant still holds via grey B');
  m.finish(); const r = sweep(heap);
  assert.deepEqual(r.lostLive, []); assert.equal(heap.get('C').color, BLACK);
});

test('lesson 2: reference counting leaks cycles, reachability frees them', () => {
  const rc = new RefCountHeap().add('X').add('Y'); rc.link('root', 'X'); rc.link('X', 'Y'); rc.link('Y', 'X');
  rc.unlink('root', 'X');
  assert.equal(rc.count.get('X'), 1); assert.equal(rc.count.get('Y'), 1);
  assert.deepEqual(rc.freed, [], 'nothing freed');
  assert.deepEqual(rc.leaked().sort(), ['X', 'Y'], 'both leaked');
  const heap = new Heap().add('X', ['Y']).add('Y', ['X']);
  assert.equal(heap.reachable().size, 0, 'no root: nothing reachable');
  const m = new Marker(heap).start(); m.finish();
  assert.deepEqual(sweep(heap).freed.sort(), ['X', 'Y'], 'mark-sweep frees the cycle');
  const acyclic = new RefCountHeap().add('P').add('Q'); acyclic.link('root', 'P'); acyclic.link('P', 'Q'); acyclic.unlink('root', 'P');
  assert.deepEqual(acyclic.freed, ['P', 'Q'], 'counting frees an acyclic chain immediately');
  // transfer: doubly linked list of 1000 nodes
  const list = new RefCountHeap(); for (let i = 0; i < 1000; i++) list.add('n' + i);
  list.link('root', 'n0'); for (let i = 0; i < 999; i++) { list.link('n' + i, 'n' + (i + 1)); list.link('n' + (i + 1), 'n' + i); }
  list.unlink('root', 'n0'); assert.equal(list.freed.length, 0, 'none of 1,000 freed'); assert.equal(list.leaked().length, 1000);
});

test('lesson 3: pause grows with the live set, not with garbage', () => {
  const garbageHeavy = stwPause({ liveObjects: 1e6, heapObjects: 1e7 }), liveHeavy = stwPause({ liveObjects: 9e6, heapObjects: 1e7 });
  assert.equal(garbageHeavy, 70); assert.equal(liveHeavy, 230);
  assert.ok(liveHeavy / garbageHeavy > 2.5 && liveHeavy / garbageHeavy < 4, 'about 2.5-3x');
  assert.equal(stwPause({ liveObjects: 1e6, heapObjects: 4e6 }), 40, 'transfer case 40 ms');
  const h = buildRandomHeap(200, 0.3); assert.equal(h.reachable().size, 60, 'random heap live set is exact');
  const m = new Marker(h).start(); m.finish(); const r = sweep(h);
  assert.equal(m.scanned, 60); assert.equal(r.freed.length, 140); assert.deepEqual(r.lostLive, [], 'stop-the-world never loses');
});

test('lesson 4: strong and weak invariants', () => {
  const heap = new Heap().add('A', ['C']).add('B', ['C']).add('C', []).root('A', 'B');
  heap.get('A').color = BLACK; heap.get('B').color = GREY;
  let inv = invariants(heap); assert.equal(inv.strong, false); assert.equal(inv.weak, true);
  heap.get('B').refs = []; inv = invariants(heap); assert.equal(inv.weak, false, 'deleting the grey path breaks weak');
  heap.get('C').color = BLACK; inv = invariants(heap); assert.equal(inv.strong, true); assert.equal(inv.weak, true);
  // transfer: grey S -> white R -> white Q, black P -> Q
  const t = new Heap().add('P', ['Q']).add('Q', []).add('R', ['Q']).add('S', ['R']).root('P', 'S');
  t.get('P').color = BLACK; t.get('S').color = GREY;
  assert.equal(invariants(t).weak, true, 'grey-through-white chain satisfies weak');
});

test('lesson 5: Dijkstra shades the target; store-then-unstore floats', () => {
  const d = insertThenDeleteScenario('dijkstra');
  assert.deepEqual(d.result.floating, ['C'], 'C kept as floating garbage'); assert.deepEqual(d.result.freed, []);
  const off = insertThenDeleteScenario('off'); assert.deepEqual(off.result.freed, ['C'], 'OFF frees real garbage');
  const heap = new Heap().add('A', []).add('B', []).add('D', []).root('A', 'B'); heap.get('A').color = BLACK; heap.get('B').color = GREY;
  const s1 = barrierWrite(heap, 'A', 0, 'D', 'dijkstra', true); const s2 = barrierWrite(heap, 'B', 0, 'D', 'dijkstra', true);
  assert.deepEqual(s1, ['D']); assert.deepEqual(s2, [], 'second store finds D already grey: painted once');
  assert.deepEqual(barrierWrite(heap, 'A', 1, 'D', 'dijkstra', false), [], 'no shading when not marking');
});

test('lesson 6: Yuasa keeps objects that die during marking; Dijkstra frees them', () => {
  const y = deleteDuringMarkScenario('yuasa'); assert.deepEqual(y.result.floating, ['B']); assert.deepEqual(y.result.freed, []);
  const d = deleteDuringMarkScenario('dijkstra'); assert.deepEqual(d.result.freed, ['B']); assert.deepEqual(d.result.lostLive, []);
  const off = deleteDuringMarkScenario('off'); assert.deepEqual(off.result.freed, ['B']);
  assert.equal(y.frames[1].heap.get('B').color, GREY, 'overwritten slot shaded');
});

test('lesson 7: card table dirties only stored cards; minor GC skips clean old objects', () => {
  const gh = new GenHeap(128, 64); for (let i = 0; i < 8; i++) gh.alloc('O' + i, 'old'); for (let i = 0; i < 4; i++) gh.alloc('Y' + i);
  gh.roots = ['O0', 'Y0'];
  assert.equal(gh.store('O3', 'Y1'), 1, 'O3 at byte 192 lives in card 1'); assert.equal(gh.store('O6', 'Y2'), 3);
  assert.equal(gh.store('Y0', 'Y3'), null, 'young store dirties nothing');
  assert.deepEqual(gh.dirtyCards(), [1, 3]);
  const r = gh.minorCollect();
  assert.equal(r.scannedOld, 5, 'roots O0 + cards 1 and 3 (2 objects each)'); assert.equal(r.skippedOld, 3);
  assert.deepEqual(r.survivors.sort(), ['Y0', 'Y1', 'Y2', 'Y3']); assert.deepEqual(r.lostLive, []);
  const noBarrier = new GenHeap(128, 64); noBarrier.alloc('O0', 'old').alloc('O1', 'old').alloc('Y0'); noBarrier.roots = ['O0'];
  noBarrier.store('O1', 'Y0'); noBarrier.cards.clear();
  const bad = noBarrier.minorCollect(); assert.deepEqual(bad.lostLive, ['Y0'], 'without the card barrier the young object is lost');
  assert.equal(new GenHeap(4096, 64).cardBytes / 64, 64, 'transfer: 64 objects per 4 KB card');
});

test('lesson 8: forwarding pointers copy once, compaction removes holes', () => {
  const heap = new Heap().add('A', ['B', 'B']).add('G1', []).add('B', []).add('D', []).root('A');
  const r = copyCollect(heap);
  assert.equal(r.trace.filter((t) => t.op === 'copy' && t.id === 'B').length, 1, 'B copied once');
  assert.equal(r.trace.filter((t) => t.op === 'forward').length, 1, 'second slot took the forwarding pointer');
  assert.deepEqual(r.toSpace[0].refs, [32, 32], 'both slots hold the same new address');
  assert.equal(r.bytesCopied, 64); assert.deepEqual(r.freed.sort(), ['D', 'G1']);
  assert.equal(fragmentation(heap), 64, 'two holes before'); assert.ok(r.holesBefore > 0);
  const two = new Heap().add('A', ['B']).add('B', []).root('A', 'B');
  assert.equal(copyCollect(two).trace.filter((t) => t.op === 'copy').length, 2, 'second root does not duplicate B');
});

test('lesson 9: hostile mutator loses objects without a barrier, never with one', () => {
  for (const seed of [1, 7, 11, 23, 40]) {
    const off = stress({ barrier: 'off', seed }); assert.ok(off.lostLive.length > 0, `seed ${seed} OFF loses objects`);
    for (const b of ['dijkstra', 'yuasa']) { const r = stress({ barrier: b, seed }); assert.deepEqual(r.lostLive, [], `${b} seed ${seed} loses nothing`); }
  }
  const stw = stress({ barrier: 'off', pauseBudgetMs: 2 });
  assert.deepEqual(stw.lostLive, [], 'a 2 ms budget finishes marking in one slice: stop-the-world again');
  assert.equal(stw.maxPauseMs, 2); assert.ok(stress({ barrier: 'off' }).maxPauseMs <= 0.1, 'short budget, short pause');
  assert.equal(BARRIERS.length, 3);
});

// ---------- static scans ----------
test('CSP: zero inline scripts, inline styles or on* handlers in the HTML and generated DOM strings', () => {
  const html = read('index.html');
  assert.equal((html.match(/<script(?![^>]*\bsrc=)/g) || []).length, 0, 'no inline <script>');
  assert.equal((html.match(/\sstyle=/g) || []).length, 0, 'no style= in HTML');
  assert.equal((html.match(/\son[a-z]+=/gi) || []).length, 0, 'no on*= in HTML');
  assert.match(html, /script-src 'self'/); assert.match(html, /style-src 'self'/);
  for (const f of ['course.js', 'lessons.js', 'gc-engine.js']) {
    const src = read(f);
    assert.equal((src.match(/\bstyle="/g) || []).length, 0, `${f}: no style= strings`);
    assert.equal((src.match(/<script/g) || []).length, 0, `${f}: no script tags`);
    assert.equal((src.match(/\son[a-z]+="/gi) || []).length, 0, `${f}: no on*= strings`);
  }
  assert.match(read('style.css'), /#FAF8F4/i, 'book-grade paper background');
});

const plain = (s) => s.replace(/<[^>]+>/g, ' ');
const text = (l) => [l.hook, l.predict.q, ...l.predict.options, l.predict.reveal, l.labIntro, l.codeNote || '', l.flip, l.transfer.q, ...l.transfer.options, l.transfer.why].join(' ');

test('lesson shape: nine lessons, quizzes in range, code slices phone-legible', () => {
  assert.equal(lessons.length, 9);
  for (const l of lessons) {
    assert.ok(l.predict.options.length >= 3 && l.predict.answer < l.predict.options.length, `${l.id} predict`);
    assert.ok(l.transfer.options.length >= 3 && l.transfer.answer < l.transfer.options.length, `${l.id} transfer`);
    assert.ok(l.code.length <= 6, `${l.id} code lines ${l.code.length}`);
    for (const line of l.code) assert.ok(line.length <= 44, `${l.id}: "${line}" is ${line.length} chars`);
    assert.ok(plain(l.hook).trim().split(/\s+/).length <= 130, `${l.id} hook under the prose budget before the prediction`);
    assert.ok(/held-out/i.test(l.transfer.q), `${l.id} transfer is a held-out case`);
  }
});

test('jargon is defined (bold) before or at first use', () => {
  const terms = ['heap', 'garbage collector', 'mutator', 'root', 'write barrier', 'reference counting', 'reachability', 'cycle', 'mark-sweep', 'stop-the-world', 'pause', 'invariant', 'incremental update', 'snapshot at the beginning', 'floating garbage', 'card table', 'young generation', 'minor collection', 'forwarding pointer', 'fragmentation', 'from-space', 'to-space', 'pause budget'];
  const all = lessons.map((l) => text(l)).join(' ');
  for (const t of terms) {
    const first = all.toLowerCase().indexOf(t);
    assert.ok(first >= 0, `${t} is used`);
    const defined = new RegExp(`<b>${t.replace(/[-]/g, '[-]')}(</b>|s</b>)`, 'i').test(all) || new RegExp(`${t} (is|means|:)`, 'i').test(all) || /floating garbage/.test(t);
    assert.ok(defined, `${t} is introduced in bold or with a definition`);
    const defIdx = Math.min(...[all.search(new RegExp(`<b>${t}`, 'i')), all.search(new RegExp(`${t} (is|means|:)`, 'i')), all.search(new RegExp(`called ${t}`, 'i'))].filter((i) => i >= 0));
    assert.ok(defIdx <= first + 2, `${t}: first use at ${first} is its definition (def at ${defIdx})`);
  }
});

test('no closing pitch, no marketing, examples stay in runtime memory management', () => {
  const pitch = /try this course|subscribe|sign up|enrol|buy now|premium|like and share|check out my|join (the|our)|follow me|in modern systems/i;
  for (const l of lessons) assert.ok(!pitch.test(text(l)), `${l.id} contains a pitch`);
  const offTopic = /kitchen|restaurant|library book|parking|traffic jam|bank account/i;
  for (const l of lessons) assert.ok(!offTopic.test(text(l)), `${l.id} uses a non-software metaphor`);
  assert.ok(!/(try it yourself|next time|see you)/i.test(lessons[8].flip), 'capstone ends without a pitch');
});

// ---------- wave 5 cold-read regressions ----------
const plainText = (s) => String(s || '').replace(/<[^>]+>/g, '').replace(/&gt;/g, '>');

test('cold-read: lesson 3 ratio and 50 M flip match the pause model', () => {
  const l = lessons[2];
  const garbageHeavy = stwPause({ liveObjects: 1e6, heapObjects: 1e7 }), liveHeavy = stwPause({ liveObjects: 9e6, heapObjects: 1e7 });
  const ratio = (liveHeavy.totalMs ?? liveHeavy.total ?? liveHeavy) / (garbageHeavy.totalMs ?? garbageHeavy.total ?? garbageHeavy);
  assert.equal(Math.round(ratio), 3);
  assert.match(l.predict.options[l.predict.answer], /about 3×/);
  assert.match(l.predict.reveal, /3\.3×/);
  const big = stwPause({ liveObjects: 40e6, heapObjects: 50e6 });
  const ms = big.totalMs ?? big.total ?? big;
  assert.ok(ms > 950 && ms < 1100, `50 M at 80% is about 1 s, got ${ms}`);
  assert.match(l.flip, /≈ 1 s/);
});

test('cold-read: lesson 9 slice size in prose matches stress()', () => {
  const l = lessons[8];
  for (const [budget, n] of [[0.1, 2], [2, 40]]) {
    assert.equal(Math.max(1, Math.round(budget / 0.05)), n);
    assert.ok(l.labIntro.includes(`${n} at ${budget} ms`), `labIntro states ${n} objects at ${budget} ms`);
  }
  assert.equal(stress({ barrier: 'off', pauseBudgetMs: 2 }).lostLive.length, 0, '2 ms budget finishes in one slice');
});

test('cold-read: every code identifier the fresh readers flagged is glossed', () => {
  const need = [[0, ['src.refs', 'A.ref']], [3, ['greyReaches']], [4, ['marking', 'GREY']], [6, ['addr(src) >> 9', 'DIRTY']], [7, ['o.fwd', 'to.top', 'alloc(to, o)']]];
  for (const [i, ids] of need) for (const id of ids) assert.ok(plainText(lessons[i].codeNote).includes(id), `lesson ${i + 1} codeNote explains ${id}`);
  const l1 = lessons[0];
  assert.match(plainText(l1.labIntro), /shades C: paints it grey/, 'shade is defined at first use');
  assert.match(plainText(lessons[2].flip), /incremental \(mark in small slices/);
  assert.match(plainText(lessons[5].flip), /coloured black/, 'lesson 6 flip agrees with its allocate-black transfer');
});

test('cold-read: no code slice is longer than 6 lines', () => {
  for (const l of lessons) assert.ok(l.code.length <= 6, `${l.id} has ${l.code.length} code lines`);
});

test('held-out transfer A: new object allocated white, stored into black A', () => {
  const run = (mode) => {
    const heap = new Heap().add('A').root('A');
    const m = new Marker(heap).start(); m.step();          // A is black
    heap.add('N');                                          // allocator colours N white
    barrierWrite(heap, 'A', 0, 'N', mode, true);            // A.ref = N, old value null
    m.finish(); return sweep(heap);
  };
  assert.deepEqual(run('dijkstra').lostLive, [], 'Dijkstra shades the new target N');
  assert.deepEqual(run('yuasa').lostLive, ['N'], 'Yuasa sees only the null old value: N is lost unless allocated black');
});

test('held-out transfer B: A.ref = C with grey B still pointing to C', () => {
  const run = (mode) => {
    const heap = new Heap().add('A').add('B', ['C']).add('C').root('A', 'B');
    const m = new Marker(heap).start(); m.step();          // A black, B grey
    barrierWrite(heap, 'A', 0, 'C', mode, true);
    const after = { c: heap.get('C').color, inv: invariants(heap) };
    barrierWrite(heap, 'B', 0, null, mode, true);
    m.finish(); return { ...after, lost: sweep(heap).lostLive };
  };
  const d = run('dijkstra'), y = run('yuasa');
  assert.equal(d.c, GREY); assert.equal(y.c, WHITE);
  assert.equal(y.inv.strong, false); assert.equal(y.inv.weak, true);
  assert.deepEqual(d.lost, []); assert.deepEqual(y.lost, []);
});

test('cold-read v2: ns is spelled out on first use', () => {
  assert.match(lessons[2].hook, /20 ns \(nanoseconds/);
});
