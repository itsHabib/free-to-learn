// gc-engine.js — a small heap with a steppable tri-color collector, three write-barrier
// modes, reference counting, stop-the-world mark-sweep, a card table and a copying collector.
// Pure logic, no DOM. Every lab and every test drives these functions.

export const WHITE = 'white', GREY = 'grey', BLACK = 'black';
export const BARRIERS = ['off', 'dijkstra', 'yuasa'];

// ---------- the heap ----------
export class Heap {
  constructor() { this.nodes = new Map(); this.roots = []; this.log = []; }
  add(id, refs = [], extra = {}) {
    this.nodes.set(id, { id, refs: [...refs], color: WHITE, freed: false, ...extra });
    return this;
  }
  root(...ids) { this.roots.push(...ids); return this; }
  get(id) { return this.nodes.get(id); }
  live() { return [...this.nodes.values()].filter((n) => !n.freed); }
  // Everything reachable from the roots right now, following refs through live nodes.
  reachable() {
    const seen = new Set(); const stack = [...this.roots];
    while (stack.length) {
      const id = stack.pop(); const n = this.nodes.get(id);
      if (!n || n.freed || seen.has(id)) continue;
      seen.add(id); stack.push(...n.refs);
    }
    return seen;
  }
  clone() {
    const h = new Heap(); h.roots = [...this.roots];
    for (const n of this.nodes.values()) h.nodes.set(n.id, { ...n, refs: [...n.refs] });
    return h;
  }
}

// ---------- the write barrier ----------
// A write barrier is the few instructions the runtime runs on EVERY pointer store
// `src.refs[slot] = target` while the collector is marking.
export function barrierWrite(heap, src, slot, target, mode, marking) {
  const s = heap.get(src); const old = s.refs[slot] ?? null;
  const shaded = [];
  const shade = (id) => { const n = id && heap.get(id); if (n && !n.freed && n.color === WHITE) { n.color = GREY; shaded.push(id); } };
  if (marking && mode === 'dijkstra' && target) shade(target);   // incremental update: shade the NEW target
  if (marking && mode === 'yuasa' && old) shade(old);            // snapshot at the beginning: shade the OLD value
  if (target) s.refs[slot] = target; else s.refs.splice(slot, 1);
  heap.log.push({ op: 'write', src, slot, old, target, shaded });
  return shaded;
}

// ---------- the tri-color collector, one grey node per step ----------
export class Marker {
  constructor(heap) { this.heap = heap; this.started = false; this.done = false; this.scanned = 0; }
  start() {
    for (const n of this.heap.live()) n.color = WHITE;
    for (const id of this.heap.roots) { const n = this.heap.get(id); if (n) n.color = GREY; }
    this.started = true; this.done = false; this.scanned = 0;
    return this;
  }
  greys() { return this.heap.live().filter((n) => n.color === GREY).map((n) => n.id); }
  // Scan one grey node: shade its white children grey, then paint it black. Black nodes are never revisited.
  step() {
    const g = this.greys();
    if (!g.length) { this.done = true; return null; }
    const n = this.heap.get(g[0]);
    const shaded = [];
    for (const r of n.refs) { const c = this.heap.get(r); if (c && !c.freed && c.color === WHITE) { c.color = GREY; shaded.push(r); } }
    n.color = BLACK; this.scanned++;
    if (!this.greys().length) this.done = true;
    return { scanned: n.id, shaded };
  }
  finish() { let steps = 0; while (!this.done) { this.step(); steps++; } return steps; }
}

// Sweep: free every white node. Report any freed node that was still reachable (a lost live object)
// and any black node that is NOT reachable (floating garbage: kept this cycle, freed next cycle).
export function sweep(heap) {
  const reach = heap.reachable(); const freed = [], lostLive = [], floating = [];
  for (const n of heap.live()) {
    if (n.color === WHITE) { n.freed = true; freed.push(n.id); if (reach.has(n.id)) lostLive.push(n.id); }
    else if (!reach.has(n.id)) floating.push(n.id);
  }
  heap.log.push({ op: 'sweep', freed, lostLive, floating });
  return { freed, lostLive, floating };
}

// Invariants. Strong: no black node points to a white node. Weak: every white node reachable from a black
// node is also reachable from a grey node through a chain of white nodes (snapshot path still exists).
export function invariants(heap) {
  const live = heap.live();
  const blackToWhite = [];
  for (const n of live) if (n.color === BLACK) for (const r of n.refs) { const c = heap.get(r); if (c && !c.freed && c.color === WHITE) blackToWhite.push([n.id, r]); }
  const greyReach = new Set(); const stack = live.filter((n) => n.color === GREY).map((n) => n.id);
  while (stack.length) { const id = stack.pop(); if (greyReach.has(id)) continue; greyReach.add(id); const n = heap.get(id); for (const r of n.refs) { const c = heap.get(r); if (c && !c.freed && c.color !== BLACK) stack.push(r); } }
  const weakBroken = blackToWhite.filter(([, w]) => !greyReach.has(w));
  return { strong: blackToWhite.length === 0, weak: weakBroken.length === 0, blackToWhite, weakBroken };
}

// ---------- lesson 1: the lost object, as a scripted timeline ----------
// Root -> A -> B -> C. Collector scans A (black) and greys B. Mutator writes A.ref = C and clears B.ref.
// Collector scans B (nothing to shade), finishes. Sweep.
export function lostObjectScenario(barrier = 'off') {
  const heap = new Heap().add('A', ['B']).add('B', ['C']).add('C', []).root('A');
  const m = new Marker(heap).start();
  const frames = [{ t: 'Marking starts: root A is grey, B and C white', heap: heap.clone() }];
  m.step(); frames.push({ t: 'Collector scans A: A black, B grey', heap: heap.clone() });
  const s1 = barrierWrite(heap, 'A', 1, 'C', barrier, true);
  frames.push({ t: `Mutator writes A.ref = C${s1.length ? ` (barrier shades ${s1.join(',')} grey)` : ''}`, heap: heap.clone() });
  const s2 = barrierWrite(heap, 'B', 0, null, barrier, true);
  frames.push({ t: `Mutator clears B.ref = null${s2.length ? ` (barrier shades ${s2.join(',')} grey)` : ''}`, heap: heap.clone() });
  const steps = m.finish();
  frames.push({ t: `Collector drains the grey set (${steps} more scan${steps === 1 ? '' : 's'}): ${heap.get('C').color === WHITE ? 'C is still white' : 'C is ' + heap.get('C').color}`, heap: heap.clone() });
  const result = sweep(heap);
  frames.push({ t: result.lostLive.length ? `Sweep frees ${result.freed.join(',')}: C was LIVE (A points to it). Use-after-free.` : `Sweep frees ${result.freed.length ? result.freed.join(',') : 'nothing'}: C survives.`, heap: heap.clone() });
  return { frames, result, heap };
}

// ---------- lesson 2: reference counting ----------
export class RefCountHeap {
  constructor() { this.count = new Map(); this.refs = new Map(); this.freed = []; }
  add(id) { this.count.set(id, 0); this.refs.set(id, []); return this; }
  link(from, to) { (from === 'root' ? this._rootRefs() : this.refs.get(from)).push(to); this.count.set(to, this.count.get(to) + 1); return this; }
  _rootRefs() { if (!this.refs.has('root')) this.refs.set('root', []); return this.refs.get('root'); }
  unlink(from, to) {
    const list = from === 'root' ? this._rootRefs() : this.refs.get(from); const i = list.indexOf(to); if (i < 0) return;
    list.splice(i, 1); this.dec(to);
  }
  dec(id) {
    const c = this.count.get(id) - 1; this.count.set(id, c);
    if (c === 0) { this.freed.push(id); for (const child of this.refs.get(id)) this.dec(child); this.refs.set(id, []); }
  }
  leaked() { // allocated, count > 0, but not reachable from root
    const reach = new Set(); const stack = [...this._rootRefs()];
    while (stack.length) { const id = stack.pop(); if (reach.has(id)) continue; reach.add(id); stack.push(...this.refs.get(id)); }
    return [...this.count.keys()].filter((id) => !this.freed.includes(id) && !reach.has(id));
  }
}

// ---------- lesson 3: stop-the-world cost model ----------
// Marking visits every live object (plus every edge); sweeping walks the whole heap. Pause grows with live set, not with garbage.
export function stwPause({ liveObjects, heapObjects, nsPerMark = 20, nsPerSweep = 5 }) {
  return (liveObjects * nsPerMark + heapObjects * nsPerSweep) / 1e6; // ms
}
export function buildRandomHeap(n, liveFraction, seed = 1) {
  let s = seed; const rnd = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
  const heap = new Heap(); const liveCount = Math.round(n * liveFraction);
  for (let i = 0; i < n; i++) heap.add('n' + i, []);
  heap.root('n0');
  for (let i = 1; i < liveCount; i++) heap.get('n' + Math.floor(rnd() * i)).refs.push('n' + i); // tree of live nodes
  for (let i = liveCount; i < n; i++) if (i + 1 < n && rnd() < 0.5) heap.get('n' + i).refs.push('n' + (i + 1)); // garbage chains
  return heap;
}

// ---------- lesson 7: card table ----------
export class GenHeap {
  constructor(cardBytes = 512, objBytes = 64) { this.cardBytes = cardBytes; this.objBytes = objBytes; this.old = []; this.young = []; this.refs = new Map(); this.cards = new Map(); this.roots = []; }
  alloc(id, gen = 'young') { (gen === 'old' ? this.old : this.young).push(id); this.refs.set(id, []); return this; }
  address(id) { const i = this.old.indexOf(id); return i >= 0 ? i * this.objBytes : 1 << 20; }
  card(id) { return Math.floor(this.address(id) / this.cardBytes); }
  // Store with a card-marking barrier: any store into an OLD object dirties that object's card.
  store(from, to) {
    this.refs.get(from).push(to); let dirtied = null;
    if (this.old.includes(from)) { dirtied = this.card(from); this.cards.set(dirtied, true); }
    return dirtied;
  }
  dirtyCards() { return [...this.cards.keys()].filter((c) => this.cards.get(c)).sort((a, b) => a - b); }
  // Minor collection: roots + every object in a dirty card are the starting points. Old objects are never scanned otherwise.
  minorRoots() {
    const starts = new Set(this.roots);
    for (const c of this.dirtyCards()) for (const id of this.old) if (this.card(id) === c) starts.add(id);
    return starts;
  }
  minorCollect() {
    const starts = this.minorRoots(); const seen = new Set(); const stack = [...starts]; let scannedOld = 0;
    for (const s of starts) if (this.old.includes(s)) scannedOld++;
    while (stack.length) { const id = stack.pop(); if (seen.has(id)) continue; seen.add(id); if (this.young.includes(id) || starts.has(id)) stack.push(...this.refs.get(id)); }
    const survivors = this.young.filter((y) => seen.has(y)); const freed = this.young.filter((y) => !seen.has(y));
    const lostLive = freed.filter((y) => this._fullReach().has(y));
    this.young = survivors; this.cards.clear();
    return { survivors, freed, lostLive, scannedOld, skippedOld: this.old.length - scannedOld };
  }
  // During a minor collection every old object is assumed live, so anything an old object points at is live too.
  _fullReach() { const seen = new Set(); const stack = [...this.roots, ...this.old]; while (stack.length) { const id = stack.pop(); if (seen.has(id)) continue; seen.add(id); stack.push(...(this.refs.get(id) || [])); } return seen; }
}

// ---------- lesson 8: copying collector with forwarding pointers ----------
export function copyCollect(heap, { objBytes = 32 } = {}) {
  const forward = new Map(); const to = []; const trace = [];
  const copy = (id) => {
    if (forward.has(id)) { trace.push({ op: 'forward', id, to: forward.get(id) }); return forward.get(id); }
    const n = heap.get(id); if (!n || n.freed) return null;
    const addr = to.length * objBytes; const fresh = { id, addr, refs: [...n.refs] }; to.push(fresh); forward.set(id, addr);
    trace.push({ op: 'copy', id, to: addr }); return addr;
  };
  const newRoots = heap.roots.map(copy);
  let scan = 0; // Cheney scan: the to-space itself is the grey queue
  while (scan < to.length) { const o = to[scan++]; o.refs = o.refs.map(copy).filter((a) => a !== null); trace.push({ op: 'scan', id: o.id }); }
  const freed = heap.live().filter((n) => !forward.has(n.id)).map((n) => n.id);
  return { toSpace: to, forward, roots: newRoots, freed, trace, bytesCopied: to.length * objBytes, holesBefore: fragmentation(heap, objBytes) };
}
export function fragmentation(heap, objBytes = 32) {
  const reach = heap.reachable(); let holes = 0, inHole = false;
  for (const n of heap.nodes.values()) { const dead = !reach.has(n.id); if (dead && !inHole) holes++; inHole = dead; }
  return holes * objBytes;
}

// ---------- lesson 9: concurrent stress with an adversarial mutator ----------
// Each turn: the collector scans a bounded slice, then the mutator does the dangerous move:
// copy a pointer to a white object into a black object, then delete the old path to it.
export function stress({ barrier = 'off', objects = 40, turns = 30, pauseBudgetMs = 0.1, seed = 7, msPerScan = 0.05 } = {}) {
  let s = seed; const rnd = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
  const heap = new Heap(); for (let i = 0; i < objects; i++) heap.add('o' + i, []); heap.root('o0', 'o1');
  for (let i = 2; i < objects; i++) heap.get('o' + Math.floor(rnd() * i)).refs.push('o' + i);
  const m = new Marker(heap).start(); let marks = 0, maxPause = 0, dangerous = 0;
  const slice = Math.max(1, Math.round(pauseBudgetMs / msPerScan));
  for (let t = 0; t < turns && !m.done; t++) {
    let k = 0; for (; k < slice && !m.done; k++) { m.step(); marks++; }
    maxPause = Math.max(maxPause, k * msPerScan);
    const live = heap.live(); const blacks = live.filter((n) => n.color === BLACK); const whites = live.filter((n) => n.color === WHITE);
    const target = whites.length ? pick(whites) : null; const src = blacks.length ? pick(blacks) : null;
    if (!src || !target) { const any = pick(live); if (any.refs.length) barrierWrite(heap, any.id, 0, null, barrier, true); continue; }
    barrierWrite(heap, src.id, src.refs.length, target.id, barrier, true);
    const holders = live.filter((n) => n.id !== src.id && n.refs.includes(target.id));
    if (holders.length) { const h = pick(holders); barrierWrite(heap, h.id, h.refs.indexOf(target.id), null, barrier, true); }
    dangerous++;
  }
  marks += m.finish();
  const r = sweep(heap); const inv = invariants(heap);
  return { freed: r.freed.length, lostLive: r.lostLive, floating: r.floating, marks, maxPauseMs: maxPause, dangerousWrites: dangerous, invariants: inv, heap };
}

// ---------- lesson 6: an object that dies DURING marking ----------
// Root -> A -> B. A is grey (not yet scanned). Mutator clears A.ref before the collector scans A.
// Yuasa shades the overwritten B grey: B survives this cycle as floating garbage. Dijkstra and OFF free it.
export function deleteDuringMarkScenario(barrier = 'off') {
  const heap = new Heap().add('A', ['B']).add('B', []).root('A');
  const m = new Marker(heap).start();
  const frames = [{ t: 'Marking starts: A grey, B white', heap: heap.clone() }];
  const sh = barrierWrite(heap, 'A', 0, null, barrier, true);
  frames.push({ t: `Mutator clears A.ref = null${sh.length ? ` (barrier shades ${sh.join(',')} grey)` : ''}`, heap: heap.clone() });
  m.finish(); frames.push({ t: `Collector finishes: B is ${heap.get('B').color}`, heap: heap.clone() });
  const result = sweep(heap);
  frames.push({ t: result.freed.length ? `Sweep frees ${result.freed.join(',')} now` : `Sweep keeps ${result.floating.join(',')}: floating garbage until the next cycle`, heap: heap.clone() });
  return { frames, result, heap };
}

// ---------- lesson 5: a pointer stored into black, then removed again ----------
// Root -> A (black after one scan). C is white and already garbage. Mutator: A.ref = C, then A.ref = null.
// Dijkstra shades C on the first store and never unshades: C floats. OFF frees C.
export function insertThenDeleteScenario(barrier = 'off') {
  const heap = new Heap().add('A', []).add('C', []).root('A');
  const m = new Marker(heap).start(); m.step();
  const frames = [{ t: 'Collector scanned A: A black, C white (nobody points at C)', heap: heap.clone() }];
  const s1 = barrierWrite(heap, 'A', 0, 'C', barrier, true);
  frames.push({ t: `Mutator stores A.ref = C${s1.length ? ` (barrier shades ${s1.join(',')} grey)` : ''}`, heap: heap.clone() });
  const s2 = barrierWrite(heap, 'A', 0, null, barrier, true);
  frames.push({ t: `Mutator stores A.ref = null${s2.length ? ` (barrier shades ${s2.join(',')} grey)` : ''}`, heap: heap.clone() });
  m.finish(); frames.push({ t: `Collector finishes: C is ${heap.get('C').color}`, heap: heap.clone() });
  const result = sweep(heap);
  frames.push({ t: result.freed.length ? `Sweep frees ${result.freed.join(',')}: correct, it was garbage` : `Sweep keeps ${result.floating.join(',')}: floating garbage, freed next cycle`, heap: heap.clone() });
  return { frames, result, heap };
}
