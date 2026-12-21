(() => {
  // gc-engine.js
  var WHITE = "white", GREY = "grey", BLACK = "black", BARRIERS = ["off", "dijkstra", "yuasa"], Heap = class _Heap {
    constructor() {
      this.nodes = /* @__PURE__ */ new Map(), this.roots = [], this.log = [];
    }
    add(id, refs = [], extra = {}) {
      return this.nodes.set(id, { id, refs: [...refs], color: WHITE, freed: !1, ...extra }), this;
    }
    root(...ids) {
      return this.roots.push(...ids), this;
    }
    get(id) {
      return this.nodes.get(id);
    }
    live() {
      return [...this.nodes.values()].filter((n) => !n.freed);
    }
    // Everything reachable from the roots right now, following refs through live nodes.
    reachable() {
      let seen = /* @__PURE__ */ new Set(), stack = [...this.roots];
      for (; stack.length; ) {
        let id = stack.pop(), n = this.nodes.get(id);
        !n || n.freed || seen.has(id) || (seen.add(id), stack.push(...n.refs));
      }
      return seen;
    }
    clone() {
      let h = new _Heap();
      h.roots = [...this.roots];
      for (let n of this.nodes.values()) h.nodes.set(n.id, { ...n, refs: [...n.refs] });
      return h;
    }
  };
  function barrierWrite(heap, src, slot, target, mode, marking) {
    let s = heap.get(src), old = s.refs[slot] ?? null, shaded = [], shade = (id) => {
      let n = id && heap.get(id);
      n && !n.freed && n.color === WHITE && (n.color = GREY, shaded.push(id));
    };
    return marking && mode === "dijkstra" && target && shade(target), marking && mode === "yuasa" && old && shade(old), target ? s.refs[slot] = target : s.refs.splice(slot, 1), heap.log.push({ op: "write", src, slot, old, target, shaded }), shaded;
  }
  var Marker = class {
    constructor(heap) {
      this.heap = heap, this.started = !1, this.done = !1, this.scanned = 0;
    }
    start() {
      for (let n of this.heap.live()) n.color = WHITE;
      for (let id of this.heap.roots) {
        let n = this.heap.get(id);
        n && (n.color = GREY);
      }
      return this.started = !0, this.done = !1, this.scanned = 0, this;
    }
    greys() {
      return this.heap.live().filter((n) => n.color === GREY).map((n) => n.id);
    }
    // Scan one grey node: shade its white children grey, then paint it black. Black nodes are never revisited.
    step() {
      let g = this.greys();
      if (!g.length)
        return this.done = !0, null;
      let n = this.heap.get(g[0]), shaded = [];
      for (let r of n.refs) {
        let c = this.heap.get(r);
        c && !c.freed && c.color === WHITE && (c.color = GREY, shaded.push(r));
      }
      return n.color = BLACK, this.scanned++, this.greys().length || (this.done = !0), { scanned: n.id, shaded };
    }
    finish() {
      let steps = 0;
      for (; !this.done; )
        this.step(), steps++;
      return steps;
    }
  };
  function sweep(heap) {
    let reach = heap.reachable(), freed = [], lostLive = [], floating = [];
    for (let n of heap.live())
      n.color === WHITE ? (n.freed = !0, freed.push(n.id), reach.has(n.id) && lostLive.push(n.id)) : reach.has(n.id) || floating.push(n.id);
    return heap.log.push({ op: "sweep", freed, lostLive, floating }), { freed, lostLive, floating };
  }
  function invariants(heap) {
    let live = heap.live(), blackToWhite = [];
    for (let n of live) if (n.color === BLACK) for (let r of n.refs) {
      let c = heap.get(r);
      c && !c.freed && c.color === WHITE && blackToWhite.push([n.id, r]);
    }
    let greyReach = /* @__PURE__ */ new Set(), stack = live.filter((n) => n.color === GREY).map((n) => n.id);
    for (; stack.length; ) {
      let id = stack.pop();
      if (greyReach.has(id)) continue;
      greyReach.add(id);
      let n = heap.get(id);
      for (let r of n.refs) {
        let c = heap.get(r);
        c && !c.freed && c.color !== BLACK && stack.push(r);
      }
    }
    let weakBroken = blackToWhite.filter(([, w]) => !greyReach.has(w));
    return { strong: blackToWhite.length === 0, weak: weakBroken.length === 0, blackToWhite, weakBroken };
  }
  function lostObjectScenario(barrier = "off") {
    let heap = new Heap().add("A", ["B"]).add("B", ["C"]).add("C", []).root("A"), m = new Marker(heap).start(), frames = [{ t: "Marking starts: root A is grey, B and C white", heap: heap.clone() }];
    m.step(), frames.push({ t: "Collector scans A: A black, B grey", heap: heap.clone() });
    let s1 = barrierWrite(heap, "A", 0, "C", barrier, !0);
    frames.push({ t: `Mutator writes A.ref = C${s1.length ? ` (barrier shades ${s1.join(",")} grey)` : ""}`, heap: heap.clone() });
    let s2 = barrierWrite(heap, "B", 0, null, barrier, !0);
    frames.push({ t: `Mutator clears B.ref = null${s2.length ? ` (barrier shades ${s2.join(",")} grey)` : ""}`, heap: heap.clone() });
    let steps = m.finish();
    frames.push({ t: `Collector drains the grey set (${steps} more scan${steps === 1 ? "" : "s"}): ${heap.get("C").color === WHITE ? "C is still white" : "C is " + heap.get("C").color}`, heap: heap.clone() });
    let result = sweep(heap);
    return frames.push({ t: result.lostLive.length ? `Sweep frees ${result.freed.join(",")}: C was LIVE (A points to it). Use-after-free.` : `Sweep frees ${result.freed.length ? result.freed.join(",") : "nothing"}: C survives.`, heap: heap.clone() }), { frames, result, heap };
  }
  var RefCountHeap = class {
    constructor() {
      this.count = /* @__PURE__ */ new Map(), this.refs = /* @__PURE__ */ new Map(), this.freed = [];
    }
    add(id) {
      return this.count.set(id, 0), this.refs.set(id, []), this;
    }
    link(from, to) {
      return (from === "root" ? this._rootRefs() : this.refs.get(from)).push(to), this.count.set(to, this.count.get(to) + 1), this;
    }
    _rootRefs() {
      return this.refs.has("root") || this.refs.set("root", []), this.refs.get("root");
    }
    unlink(from, to) {
      let list = from === "root" ? this._rootRefs() : this.refs.get(from), i = list.indexOf(to);
      i < 0 || (list.splice(i, 1), this.dec(to));
    }
    dec(id) {
      let c = this.count.get(id) - 1;
      if (this.count.set(id, c), c === 0) {
        this.freed.push(id);
        for (let child of this.refs.get(id)) this.dec(child);
        this.refs.set(id, []);
      }
    }
    leaked() {
      let reach = /* @__PURE__ */ new Set(), stack = [...this._rootRefs()];
      for (; stack.length; ) {
        let id = stack.pop();
        reach.has(id) || (reach.add(id), stack.push(...this.refs.get(id)));
      }
      return [...this.count.keys()].filter((id) => !this.freed.includes(id) && !reach.has(id));
    }
  };
  function stwPause({ liveObjects, heapObjects, nsPerMark = 20, nsPerSweep = 5 }) {
    return (liveObjects * nsPerMark + heapObjects * nsPerSweep) / 1e6;
  }
  function buildRandomHeap(n, liveFraction, seed = 1) {
    let s = seed, rnd = () => (s = s * 1103515245 + 12345 & 2147483647, s / 2147483647), heap = new Heap(), liveCount = Math.round(n * liveFraction);
    for (let i = 0; i < n; i++) heap.add("n" + i, []);
    heap.root("n0");
    for (let i = 1; i < liveCount; i++) heap.get("n" + Math.floor(rnd() * i)).refs.push("n" + i);
    for (let i = liveCount; i < n; i++) i + 1 < n && rnd() < 0.5 && heap.get("n" + i).refs.push("n" + (i + 1));
    return heap;
  }
  var GenHeap = class {
    constructor(cardBytes = 512, objBytes = 64) {
      this.cardBytes = cardBytes, this.objBytes = objBytes, this.old = [], this.young = [], this.refs = /* @__PURE__ */ new Map(), this.cards = /* @__PURE__ */ new Map(), this.roots = [];
    }
    alloc(id, gen = "young") {
      return (gen === "old" ? this.old : this.young).push(id), this.refs.set(id, []), this;
    }
    address(id) {
      let i = this.old.indexOf(id);
      return i >= 0 ? i * this.objBytes : 1 << 20;
    }
    card(id) {
      return Math.floor(this.address(id) / this.cardBytes);
    }
    // Store with a card-marking barrier: any store into an OLD object dirties that object's card.
    store(from, to) {
      this.refs.get(from).push(to);
      let dirtied = null;
      return this.old.includes(from) && (dirtied = this.card(from), this.cards.set(dirtied, !0)), dirtied;
    }
    dirtyCards() {
      return [...this.cards.keys()].filter((c) => this.cards.get(c)).sort((a, b) => a - b);
    }
    // Minor collection: roots + every object in a dirty card are the starting points. Old objects are never scanned otherwise.
    minorRoots() {
      let starts = new Set(this.roots);
      for (let c of this.dirtyCards()) for (let id of this.old) this.card(id) === c && starts.add(id);
      return starts;
    }
    minorCollect() {
      let starts = this.minorRoots(), seen = /* @__PURE__ */ new Set(), stack = [...starts], scannedOld = 0;
      for (let s of starts) this.old.includes(s) && scannedOld++;
      for (; stack.length; ) {
        let id = stack.pop();
        seen.has(id) || (seen.add(id), (this.young.includes(id) || starts.has(id)) && stack.push(...this.refs.get(id)));
      }
      let survivors = this.young.filter((y) => seen.has(y)), freed = this.young.filter((y) => !seen.has(y)), lostLive = freed.filter((y) => this._fullReach().has(y));
      return this.young = survivors, this.cards.clear(), { survivors, freed, lostLive, scannedOld, skippedOld: this.old.length - scannedOld };
    }
    // During a minor collection every old object is assumed live, so anything an old object points at is live too.
    _fullReach() {
      let seen = /* @__PURE__ */ new Set(), stack = [...this.roots, ...this.old];
      for (; stack.length; ) {
        let id = stack.pop();
        seen.has(id) || (seen.add(id), stack.push(...this.refs.get(id) || []));
      }
      return seen;
    }
  };
  function copyCollect(heap, { objBytes = 32 } = {}) {
    let forward = /* @__PURE__ */ new Map(), to = [], trace = [], copy = (id) => {
      if (forward.has(id))
        return trace.push({ op: "forward", id, to: forward.get(id) }), forward.get(id);
      let n = heap.get(id);
      if (!n || n.freed) return null;
      let addr = to.length * objBytes, fresh = { id, addr, refs: [...n.refs] };
      return to.push(fresh), forward.set(id, addr), trace.push({ op: "copy", id, to: addr }), addr;
    }, newRoots = heap.roots.map(copy), scan = 0;
    for (; scan < to.length; ) {
      let o = to[scan++];
      o.refs = o.refs.map(copy).filter((a) => a !== null), trace.push({ op: "scan", id: o.id });
    }
    let freed = heap.live().filter((n) => !forward.has(n.id)).map((n) => n.id);
    return { toSpace: to, forward, roots: newRoots, freed, trace, bytesCopied: to.length * objBytes, holesBefore: fragmentation(heap, objBytes) };
  }
  function fragmentation(heap, objBytes = 32) {
    let reach = heap.reachable(), holes = 0, inHole = !1;
    for (let n of heap.nodes.values()) {
      let dead = !reach.has(n.id);
      dead && !inHole && holes++, inHole = dead;
    }
    return holes * objBytes;
  }
  function stress({ barrier = "off", objects = 40, turns = 30, pauseBudgetMs = 0.1, seed = 7, msPerScan = 0.05 } = {}) {
    let s = seed, rnd = () => (s = s * 1103515245 + 12345 & 2147483647, s / 2147483647), pick = (arr) => arr[Math.floor(rnd() * arr.length)], heap = new Heap();
    for (let i = 0; i < objects; i++) heap.add("o" + i, []);
    heap.root("o0", "o1");
    for (let i = 2; i < objects; i++) heap.get("o" + Math.floor(rnd() * i)).refs.push("o" + i);
    let m = new Marker(heap).start(), marks = 0, maxPause = 0, dangerous = 0, slice = Math.max(1, Math.round(pauseBudgetMs / msPerScan));
    for (let t = 0; t < turns && !m.done; t++) {
      let k = 0;
      for (; k < slice && !m.done; k++)
        m.step(), marks++;
      maxPause = Math.max(maxPause, k * msPerScan);
      let live = heap.live(), blacks = live.filter((n) => n.color === BLACK), whites = live.filter((n) => n.color === WHITE), target = whites.length ? pick(whites) : null, src = blacks.length ? pick(blacks) : null;
      if (!src || !target) {
        let any = pick(live);
        any.refs.length && barrierWrite(heap, any.id, 0, null, barrier, !0);
        continue;
      }
      barrierWrite(heap, src.id, src.refs.length, target.id, barrier, !0);
      let holders = live.filter((n) => n.id !== src.id && n.refs.includes(target.id));
      if (holders.length) {
        let h = pick(holders);
        barrierWrite(heap, h.id, h.refs.indexOf(target.id), null, barrier, !0);
      }
      dangerous++;
    }
    marks += m.finish();
    let r = sweep(heap), inv = invariants(heap);
    return { freed: r.freed.length, lostLive: r.lostLive, floating: r.floating, marks, maxPauseMs: maxPause, dangerousWrites: dangerous, invariants: inv, heap };
  }
  function deleteDuringMarkScenario(barrier = "off") {
    let heap = new Heap().add("A", ["B"]).add("B", []).root("A"), m = new Marker(heap).start(), frames = [{ t: "Marking starts: A grey, B white", heap: heap.clone() }], sh = barrierWrite(heap, "A", 0, null, barrier, !0);
    frames.push({ t: `Mutator clears A.ref = null${sh.length ? ` (barrier shades ${sh.join(",")} grey)` : ""}`, heap: heap.clone() }), m.finish(), frames.push({ t: `Collector finishes: B is ${heap.get("B").color}`, heap: heap.clone() });
    let result = sweep(heap);
    return frames.push({ t: result.freed.length ? `Sweep frees ${result.freed.join(",")} now` : `Sweep keeps ${result.floating.join(",")}: floating garbage until the next cycle`, heap: heap.clone() }), { frames, result, heap };
  }
  function insertThenDeleteScenario(barrier = "off") {
    let heap = new Heap().add("A", []).add("C", []).root("A"), m = new Marker(heap).start();
    m.step();
    let frames = [{ t: "Collector scanned A: A black, C white (nobody points at C)", heap: heap.clone() }], s1 = barrierWrite(heap, "A", 0, "C", barrier, !0);
    frames.push({ t: `Mutator stores A.ref = C${s1.length ? ` (barrier shades ${s1.join(",")} grey)` : ""}`, heap: heap.clone() });
    let s2 = barrierWrite(heap, "A", 0, null, barrier, !0);
    frames.push({ t: `Mutator stores A.ref = null${s2.length ? ` (barrier shades ${s2.join(",")} grey)` : ""}`, heap: heap.clone() }), m.finish(), frames.push({ t: `Collector finishes: C is ${heap.get("C").color}`, heap: heap.clone() });
    let result = sweep(heap);
    return frames.push({ t: result.freed.length ? `Sweep frees ${result.freed.join(",")}: correct, it was garbage` : `Sweep keeps ${result.floating.join(",")}: floating garbage, freed next cycle`, heap: heap.clone() }), { frames, result, heap };
  }

  // lessons.js
  var startHere = {
    id: "start-here",
    navLabel: "0 · Start Here: What & Why",
    title: "How does a program clean up memory it no longer uses?",
    subtitle: "A 3-minute, zero-jargon guide to automatic memory cleanup in Go, Java, JavaScript, and C#—and how runtimes reclaim gigabytes without freezing your app.",
    pauseModes: [
      {
        id: "stw",
        label: "Stop-the-World (Freezes App)",
        title: "The naive collector freezes your entire program until cleanup finishes",
        badge: "Danger: At 25 million live objects, a single pause stalls your app for ~625 ms (37 dropped video frames)."
      },
      {
        id: "concurrent",
        label: "Concurrent + Write Barrier (Smooth)",
        title: "A background collector works in tiny slices while your app keeps running",
        badge: "Safe: Tiny < 1 ms slices keep 60 fps smooth, while write barriers stop live objects from being deleted."
      }
    ],
    glossary: [
      {
        title: "1. Reachability & Roots",
        cls: "info",
        desc: "Active variables on the stack (fast temporary call-frame slots holding active local variables) and global variables are roots. Any object reachable by following pointers from a root is alive; anything unreachable is garbage—even circular reference loops."
      },
      {
        title: "2. Tri-Color Scoreboard",
        cls: "info",
        desc: "During a mark pass, every object wears one of three colors: White (untouched—freed if still white at the end), Grey (seen, pointers queued to inspect), or Black (done, never revisited)."
      },
      {
        title: "3. Write Barriers (Dijkstra & Yuasa)",
        cls: "safe",
        desc: "Tiny 2-line checks inserted when your program overwrites a pointer during background marking. Dijkstra and Yuasa are two classic pointer-tracking rules that paint endangered White objects Grey so live data never disappears."
      },
      {
        title: "4. Generational Cards & Copying",
        cls: "danger",
        desc: "Because most objects die young, runtimes split young vs. old memory, track old-to-young edits in a card table (a 512-byte dirty-region map), and compact survivors cleanly using forwarding pointers (moved-object redirect addresses)."
      }
    ],
    acts: [
      {
        kicker: "Act I · Lessons 1–4",
        title: "The Bug & Why Collectors Went Concurrent",
        desc: "Watch a live object vanish mid-mark, see why reference counting leaks circular loops, measure the stop-the-world pause cliff, and learn the two tri-color safety rules."
      },
      {
        kicker: "Act II · Lessons 5–6",
        title: "The Two Write Barriers (Dijkstra & Yuasa)",
        desc: "Compare shading the new target on write (Dijkstra incremental update) vs. shading the overwritten old pointer (Yuasa snapshot-at-the-beginning) and see why floating garbage (objects that died mid-scan and wait one cycle) happens."
      },
      {
        kicker: "Act III · Lessons 7–9",
        title: "Production Collectors Under Stress",
        desc: "Build a 512-byte generational card table, compact fragmented heaps with forwarding pointers, and pit a hostile mutator (your running application code) against pause budgets."
      }
    ]
  }, lessons = [
    {
      id: "lost-object",
      act: "Act I · Lesson 1 of 9",
      navLabel: "1 · Mid-Mark Move",
      title: "1. What happens when a pointer moves mid-mark",
      subtitle: "A photo app that stops to clear unused memory can freeze just as you swipe. Here you’ll change how the app finds a photo and see whether the cleanup running alongside it keeps that photo.",
      hook: `<p>A program keeps objects on the <b>heap</b>, the memory it allocates at run time. A <b>garbage collector</b> finds objects the program can no longer reach and frees their memory. The running program is the <b>mutator</b> because it changes the heap.</p>
<p>The <b>root</b> is a link held in a variable. It points to A. A points to B, and B points to C, the picture. The collector paints each object <b>black</b> once it has looked at its pointers, <b>grey</b> when it is queued to look, <b>white</b> when untouched. It never revisits black.</p>
<p>The collector has painted A black and B grey. Now the mutator runs two stores: <code>A.ref = C</code> and <code>B.ref = null</code>.</p>`,
      teach: `<p>When a garbage collector pauses your program completely, scanning pointers is easy because nothing moves. The moment the collector runs <em>at the same time</em> as your program (the <strong>mutator</strong>), your program can move pointers behind the collector's back.</p>
<p>To keep track of progress, the collector paints objects three colors: <strong>White</strong> (not seen yet—will be deleted during the <strong>sweep</strong>, the freeing pass at the end), <strong>Grey</strong> (found, waiting to have its outgoing pointers scanned), and <strong>Black</strong> (already scanned—assumed finished for this cycle).</p>
<p>Watch what goes wrong when <strong>A</strong> is already Black, <strong>B</strong> is Grey, and <strong>C</strong> is White. Your program swings the pointer to C onto Black A (<code>A.ref = C</code>) and erases Grey B's pointer to C (<code>B.ref = null</code>). Since A is Black, the collector never looks at A again, and B no longer mentions C—so C stays White and gets freed while A still points to it! Reading A's pointer afterward is a <strong>use-after-free</strong> (reading memory after it was freed). To stop this, runtimes attach a <strong>write barrier</strong> (a tiny check run whenever your code updates a pointer) using one of two write-barrier rules: <strong>Dijkstra</strong> or <strong>Yuasa</strong>.</p>`,
      worked: {
        title: "Worked Example: How Live Object C Gets Deleted Behind the Collector’s Back",
        steps: [
          "Start: <code>Root → A → B → C</code>. Collector scans A, painting <code>A = Black</code> and queueing <code>B = Grey</code> (<code>C</code> is still <code>White</code>).",
          "Mutator executes <code>A.ref = C</code>: now Black A points directly to White C, while A will never be scanned again.",
          "Mutator executes <code>B.ref = null</code>: Grey B drops its only pointer to C.",
          "Collector finishes scanning B (finds zero pointers) and sweeps every White object—freeing <code>C</code> even though live Black <code>A</code> points straight at it!"
        ],
        result: "With the write barrier OFF, C is freed (a use-after-free bug). Turning on the Dijkstra rule shades C Grey on step 2; the Yuasa rule shades C Grey on step 3."
      },
      predict: {
        q: "The collector resumes, scans B, finds no pointers, and then the <i>sweep</i> frees every object still white. What happens to C?",
        options: ["C is marked through A, survives", "C is freed while A still points to it", "C is freed, but A was updated to null first"],
        answer: 1,
        reveal: "A is black, so the collector never looks at A again and never sees A.ref = C. B was the only other path to C, and it is gone. C stays white and the sweep frees it. A now holds a pointer into freed memory: the next read of A.ref is a use-after-free: it reads memory that may already hold a different object."
      },
      lab: "lost-object",
      labIntro: "Step the timeline. Then switch the barrier to Dijkstra or Yuasa (the two barriers lessons 5 and 6 build) and step again. Watch which store <b>shades</b> C: paints it grey, so the collector will still scan it.",
      labSteps: [
        "Leave <strong>Write barrier</strong> on <strong>OFF</strong> and click <strong>Step</strong> through all 6 steps. At the sweep, find the red object marked “C · freed” and follow the arrow from A to C.",
        "Switch <strong>Write barrier</strong> to <strong>Dijkstra</strong> and step again: watch step 3 paint C grey the moment <code>A.ref = C</code> executes.",
        "Switch to <strong>Yuasa</strong> and step again: watch step 4 paint C grey the moment <code>B.ref = null</code> erases the old pointer."
      ],
      code: [
        "store(src, slot, target):",
        "  // the mutator, with no barrier:",
        "  src.refs[slot] = target",
        "  // A is black. Nobody checks."
      ],
      codeNote: "A <b>write barrier</b> is a few extra instructions the runtime runs on every pointer store while marking. <code>src.refs</code> is the list of pointer slots in object <code>src</code>; <code>A.ref</code> is the single slot of A, so <code>A.ref = C</code> replaces its pointer to B. With the barrier off, the store above is all that happens.",
      codeWalkthrough: [
        { line: "src.refs[slot] = target", note: "Overwrites a pointer slot in memory with zero notification to the background collector." },
        { line: "// A is black. Nobody checks.", note: "Because A is already marked Black, the new target C is invisible unless a write barrier intercepts this store." }
      ],
      flip: "Switch to <b>Dijkstra</b>: the store <code>A.ref = C</code> shades C grey, so C is scanned and survives. Switch to <b>Yuasa</b>: the store <code>B.ref = null</code> shades the overwritten C grey. Same rescue, triggered by the other store.",
      transfer: {
        q: "Held-out case: A black, B grey, C white, barrier off. The mutator runs only A.ref = C and leaves B.ref = C in place. After sweep?",
        options: ["C freed: A is black", "C survives: B is grey and still points to it", "Both B and C freed"],
        answer: 1,
        why: "The bug needs both moves. A black-to-white pointer alone is safe as long as some grey object still reaches the white one. Deleting that grey path is the second half of the bug."
      },
      takeaway: {
        summary: "Losing a live object requires two moves at once: hiding a White object behind a Black object AND erasing every remaining Grey path to it.",
        next: "Before fixing concurrent marking, Lesson 2 answers a common question: why not skip tracing altogether and just count pointers per object?"
      }
    },
    {
      id: "reachability",
      act: "Act I · Lesson 2 of 9",
      navLabel: "2 · Loops vs. Roots",
      title: "2. Reachability versus reference counting",
      subtitle: "Why counting pointers per object leaks circular loops forever, while tracing from roots reclaims them in one pass.",
      hook: `<p>Two ways to decide what is garbage. <b>Reference counting</b>: every object stores how many pointers point at it. A store adds one, an overwrite subtracts one, zero means free now.</p>
<p><b>Reachability</b>: start from the roots, follow every pointer, and anything you never arrive at is garbage. Roots anchor everything.</p>
<p>Objects <b>X</b> and <b>Y</b>. A variable points to X. X points to Y and Y points back to X. That loop is a <b>cycle</b>. Now the variable is set to null.</p>`,
      teach: `<p>Why do Go, Java, V8, and C# trace graphs with colors instead of simply keeping a reference counter on every object? Both strategies sound simple on paper, yet they behave completely differently on loops.</p>
<p>In <strong>reference counting</strong>, each object maintains an integer tally of incoming pointers. When a pointer goes away, the tally drops by 1; when it hits <code>0</code>, the object is freed immediately. The problem is a <strong>cycle</strong>: if <code>X</code> points to <code>Y</code> and <code>Y</code> points back to <code>X</code>, both have count <code>1</code> from each other even after your program drops every variable reaching them.</p>
<p>In <strong>reachability</strong>, the collector ignores internal counts and starts strictly from live program variables (<strong>roots</strong>). Anything not reachable from a root—even a 1,000-node circular cluster—is never visited and gets reclaimed cleanly.</p>`,
      worked: {
        title: "Worked Example: Cutting the Root to Cycle X ↔ Y",
        steps: [
          "Initial state: <code>root → X</code>, <code>X → Y</code>, and <code>Y → X</code>. Reference counts: <code>X = 2</code> (root + Y), <code>Y = 1</code> (from X).",
          "Program runs <code>root = null</code>. Reference counting subtracts 1 from X: <code>X</code> drops from <code>2</code> to <code>1</code>.",
          "Neither <code>X</code> (count 1) nor <code>Y</code> (count 1) reaches zero—so reference counting frees <code>0</code> objects and leaks both forever.",
          "<strong>Reachability:</strong> Start from active roots (none). Neither X nor Y is visited—both are freed at once."
        ],
        result: "Reference counting leaks cycles (and anything reachable from them); tracing reachability frees entire isolated islands in one pass."
      },
      predict: {
        q: "With reference counting, what happens to X and Y after the variable is cleared?",
        options: ["Both freed: nothing reaches them", "Both kept: each still has count 1", "X freed, Y kept"],
        answer: 1,
        reveal: "X loses the variable and drops to 1, because Y still points at it. Y has count 1 from X. Neither reaches zero, so neither is freed, yet no root reaches either. The cycle leaks forever. Reachability frees both at once: no root, no path, garbage."
      },
      lab: "reachability",
      labIntro: "Build links, cut the root, and compare the two verdicts side by side.",
      labSteps: [
        "Toggle <strong>Root variable</strong> to <strong>Set to null</strong> while <code>Y → X</code> is On: watch counting show <code>X:1 Y:1 leaked: X, Y</code> while reachability marks both as garbage.",
        "Click <strong>Add Z</strong> so Y points to Z, and notice Z leaks too under counting even though Z is not in the cycle itself.",
        "Toggle <strong>Y → X back-pointer (cycle)</strong> to <strong>Off</strong> and watch counting immediately free X, Y, and Z."
      ],
      code: [
        "dec(obj):  obj.count -= 1",
        "  if obj.count == 0: free(obj)",
        "// X <-> Y: both stay at 1 forever",
        "reach(root): seen += root; recurse",
        "// X, Y never seen => garbage"
      ],
      codeNote: "Reference counting reacts to local edge deletions; reachability computes global truth starting from roots.",
      codeWalkthrough: [
        { line: "if obj.count == 0: free(obj)", note: "Only checks local incoming count—blind to whether any path leads back to a root." },
        { line: "reach(root): seen += root; recurse", note: "Traces only from live roots, so unreachable loops are never added to seen." }
      ],
      flip: "Add a third object Z pointed to only by Y. Under counting, Z leaks along with the cycle. Under reachability, cutting the root frees all three in one pass.",
      transfer: {
        q: "Held-out case: a doubly linked list of 1,000 nodes (each node points to the next and the previous), head held by a variable. The variable is cleared. Reference counting frees how many?",
        options: ["All 1,000", "Only the head", "None"],
        answer: 2,
        why: "The head drops from 2 to 1 (the second node still points back). Every node keeps count 2 or 1. Nothing hits zero. Every pair of neighbours is a tiny cycle."
      },
      takeaway: {
        summary: "Tracing reachability from roots solves reference cycles automatically without extra cycle-detector passes.",
        next: "If tracing from roots is so clean, why not just pause the app briefly to trace? Lesson 3 measures how big those pauses actually get."
      }
    },
    {
      id: "stop-the-world",
      act: "Act I · Lesson 3 of 9",
      navLabel: "3 · Frame Pause Cliff",
      title: "3. Stop-the-world mark-sweep and the pause-time cliff",
      subtitle: "Discover why garbage-collector pauses scale with how much memory you KEEP, not how much garbage you free.",
      hook: `<p><b>Mark-sweep</b> is reachability done in two phases. <b>Mark</b>: walk from the roots and flag every object you reach. <b>Sweep</b>: walk the whole heap and free anything unflagged.</p>
<p>The simplest version is <b>stop-the-world</b>: the mutator is frozen for the entire mark and sweep, so the heap cannot change under the collector. No barrier needed. The freeze is the <b>pause</b>.</p>
<p>Mark costs about 20 ns (nanoseconds, billionths of a second) per live object. Sweep costs about 5 ns per heap object, live or dead.</p>`,
      teach: `<p>A <strong>stop-the-world</strong> collector solves Lesson 1's concurrency race by brute force: it freezes every application thread while running <strong>mark</strong> (tracing from roots) and <strong>sweep</strong> (clearing unmarked slots).</p>
<p>Intuition tricks many engineers here: people assume a heap full of garbage takes longest to clean up. In reality, <strong>marking</strong> requires chasing pointers across memory (~<code>20 ns</code> per live object), whereas <strong>sweeping</strong> dead slots is linear scanning (~<code>5 ns</code> per object).</p>
<p>That means pause duration grows primarily with the <strong>live set</strong>—the objects you keep! On a 50-million-object server heap at 80% live, one stop-the-world pause takes nearly a full second—freezing ~60 consecutive 16 ms video frames.</p>`,
      worked: {
        title: "Worked Example: 10M Objects (10% Live vs. 90% Live)",
        steps: [
          "<strong>Heap A (90% garbage, 1M live):</strong> Mark = <code>1M × 20 ns = 20 ms</code>. Sweep = <code>10M × 5 ns = 50 ms</code>. Total pause = <code>70 ms</code>.",
          "<strong>Heap B (90% live, 9M live):</strong> Mark = <code>9M × 20 ns = 180 ms</code>. Sweep = <code>10M × 5 ns = 50 ms</code>. Total pause = <code>230 ms</code>.",
          "Compare totals: <code>230 ms / 70 ms ≈ 3.3×</code> longer—even though Heap B freed 9× <em>fewer</em> objects!",
          "Compare against a <code>16.7 ms</code> 60 Hz frame budget: both heaps blow past 1 frame, forcing apps to stutter."
        ],
        result: "Keeping objects alive costs 4× more per object than sweeping dead ones—large live heaps create multi-hundred-millisecond freezes."
      },
      predict: {
        q: "A heap of 10 million objects, 90 % garbage. A second heap, same size, 90 % live. Which pause is longer, and by about how much?",
        options: ["Same: same heap size", "The 90 % live heap, about 3× longer", "The 90 % garbage heap: more to free"],
        answer: 1,
        reveal: "Sweep is the same for both: 10 M × 5 ns = 50 ms. Mark is 1 M × 20 ns = 20 ms versus 9 M × 20 ns = 180 ms. Totals: 70 ms versus 230 ms, about 3.3×. Pauses grow with the live set, not with the garbage. Freeing is nearly free. Keeping is what costs."
      },
      lab: "stop-the-world",
      labIntro: "Slide the heap size and the live fraction. The bar is the pause. Marking really walks the sample heap below it.",
      labSteps: [
        "Keep <strong>Heap size</strong> at <code>10 M</code> and drag <strong>Live fraction</strong> from <code>10 %</code> (<code>70 ms</code>) up to <code>90 %</code> (<code>230 ms</code>). Watch the red Mark bar dominate.",
        "Compare the pause bar against the thin <code>one 60 Hz frame</code> (16.7 ms) marker on the left.",
        "Drag <strong>Heap size</strong> to <code>50 M</code> and <strong>Live fraction</strong> to <code>80 %</code> to see the ~1,050 ms (1-second) freeze cliff."
      ],
      code: [
        "mark():  for r in roots: visit(r)",
        "visit(o): if o.marked: return",
        "  o.marked = true",
        "  for c in o.refs: visit(c)",
        "sweep(): for o in heap:",
        "  o.marked ? o.marked = false : free(o)"
      ],
      codeNote: "Marking visits each live object once and chases every pointer; sweeping scans the entire heap linearly.",
      codeWalkthrough: [
        { line: "for c in o.refs: visit(c)", note: "Pointer chasing across RAM causes cache misses (~20 ns per live object)." },
        { line: "o.marked ? o.marked = false : free(o)", note: "Linear sweep resets flags on survivors and reclaims unmarked slots (~5 ns per slot)." }
      ],
      flip: "Set the heap to 50 M objects at 80 % live: 40 M × 20 ns + 50 M × 5 ns ≈ 1 s, about sixty video frames of 16 ms each. A game or a trading service cannot hide it. That cliff is why collectors went <b>incremental</b> (mark in small slices between program steps) and <b>concurrent</b> (mark on another thread while the program runs), and why lesson 1 exists.",
      transfer: {
        q: "Held-out case: 4 M objects, 25 % live. Pause with the same costs?",
        options: ["About 20 ms", "About 40 ms", "About 100 ms"],
        answer: 1,
        why: "Mark 1 M × 20 ns = 20 ms. Sweep 4 M × 5 ns = 20 ms. Total 40 ms."
      },
      takeaway: {
        summary: "Stop-the-world pauses scale with live objects (20 ns/object); big heaps force runtimes to mark incrementally or concurrently.",
        next: "To make concurrent marking provably safe, Lesson 4 formalizes the two tri-color rules that a collector must never break."
      }
    },
    {
      id: "tri-color",
      act: "Act I · Lesson 4 of 9",
      navLabel: "4 · Two Safety Rules",
      title: "4. The tri-color abstraction and its two invariants",
      subtitle: "Master the exact Strong and Weak tri-color rules that tell you whether a concurrent heap state is safe or doomed.",
      hook: `<p>Lesson 1 used three colours without naming the rules. Here they are. <b>White</b>: not yet seen; if still white at the end, freed. <b>Grey</b>: seen, pointers not yet scanned. <b>Black</b>: seen, pointers scanned, done.</p>
<p>Marking moves objects white → grey → black and never backwards. It ends when no grey remains. An <b>invariant</b> is a rule that must hold at every step. Two different rules both make marking safe.</p>
<p><b>Strong</b>: no black object points to a white object. <b>Weak</b>: every white object that a black object points to is also reachable from some grey object through white objects.</p>`,
      teach: `<p>Why did Lesson 1 lose object C? Because the mutator violated a mathematical safety rule—an <strong>invariant</strong>—that must stay true throughout marking. There are two different invariants, and keeping <em>either</em> one guarantees zero live objects are ever swept:</p>
<p><strong>1. The Strong Tri-Color Invariant:</strong> Never allow any Black object to point directly to a White object. (If Black never points to White, a live White object can never hide behind a finished Black node.)</p>
<p><strong>2. The Weak Tri-Color Invariant:</strong> Black objects <em>are</em> allowed to point to White objects, <strong>provided</strong> every such White object is still reachable along a path of White objects starting from at least one Grey object. As long as that Grey backup path exists, the collector will still reach the White object before sweep.</p>`,
      worked: {
        title: "Worked Example: Black A → White C While Grey B → White C Still Exists",
        steps: [
          "State: <code>A = Black</code>, <code>B = Grey</code>, <code>C = White</code>, with pointers <code>A → C</code> and <code>B → C</code>.",
          "Check <strong>Strong invariant</strong>: Does any Black node point to a White node? Yes (<code>A → C</code>). So Strong is <strong>broken</strong>.",
          "Check <strong>Weak invariant</strong>: Can some Grey node reach White <code>C</code> through White nodes? Yes—Grey <code>B</code> points directly to <code>C</code>! So Weak <strong>holds</strong>.",
          "Now delete <code>B → C</code>: suddenly Weak breaks too—the exact instant C becomes lost."
        ],
        result: "Strong forbids Black→White completely; Weak allows Black→White as long as a Grey→...→White lifeline remains intact."
      },
      predict: {
        q: "Black A points to white C. Grey B also points to C. Which invariants hold?",
        options: ["Strong holds, weak holds", "Strong broken, weak holds", "Both broken"],
        answer: 1,
        reveal: "A black-to-white edge exists, so the strong rule is broken. But grey B will be scanned and will shade C, so C is safe: the weak rule holds. Lesson 1 broke the weak rule the moment B.ref was cleared. That is the exact instant the live object was lost."
      },
      lab: "tri-color",
      labIntro: "Click a node to cycle its colour, click an edge pair to add or remove a pointer. The checker evaluates both rules live.",
      labSteps: [
        "Start with Black A → White C and Grey B → White C: confirm the readout says <code>strong: broken, weak: holds</code>.",
        "Toggle <strong>B → C</strong> to <strong>no pointer</strong>: watch <code>weak</code> immediately flip to <strong>broken</strong> (C is now stranded!).",
        "Click node <strong>C</strong> once in the diagram to paint it Grey (or restore B → C) and watch Weak turn green again."
      ],
      code: [
        "strong: for b in black:",
        "  assert no c in b.refs is white",
        "weak:   for b in black, c in b.refs:",
        "  if c.white: assert greyReaches(c)"
      ],
      codeNote: "<code>greyReaches(c)</code> is true when some grey object reaches <code>c</code> through a path of white objects only.",
      codeWalkthrough: [
        { line: "assert no c in b.refs is white", note: "Strong rule: forbids any Black → White edge anywhere in the heap." },
        { line: "if c.white: assert greyReaches(c)", note: "Weak rule: permits Black → White only while some Grey node still reaches c." }
      ],
      flip: "Make C black by hand. Both rules hold again, and the checker goes green. A barrier is just a rule for which colour to repaint on every store so that one of the invariants can never break.",
      transfer: {
        q: "Held-out case: black P points to white Q, and the only other pointer to Q is from white R, which is pointed to by grey S. Weak invariant?",
        options: ["Broken: R is white, not grey", "Holds: S (grey) → R (white) → Q is a grey-through-white path", "Holds only if P is repainted grey"],
        answer: 1,
        why: "The weak rule allows a chain of white objects between the grey object and the endangered one. S will shade R, then R will shade Q."
      },
      takeaway: {
        summary: "To keep concurrent marking safe, a write barrier just needs to enforce EITHER the Strong invariant OR the Weak invariant on every pointer store.",
        next: "Act II builds the two famous write barriers: Lesson 5 protects the Strong invariant (Dijkstra), and Lesson 6 protects the Weak invariant (Yuasa)."
      }
    },
    {
      id: "dijkstra",
      act: "Act II · Lesson 5 of 9",
      navLabel: "5 · Target Guard (Dijkstra)",
      title: "5. The Dijkstra barrier: shade the target grey on write",
      subtitle: "Protect the Strong invariant by intercepting every new pointer write—and see the floating-garbage price it pays.",
      hook: `<p>A barrier that protects the <b>strong</b> invariant must stop any black-to-white pointer from being created. The only moment one can appear is a pointer store. So the barrier intercepts the store and looks at the <b>target</b>, the object the new pointer points to.</p>
<p>If the target is white, paint it grey. The grey set grows, the collector will scan it, nothing is lost. This is the <b>Dijkstra</b> barrier, also called <b>incremental update</b>: the collector's view is updated as the mutator changes the graph.</p>`,
      teach: `<p>To uphold the <strong>Strong invariant</strong> ("no Black object ever points to a White object"), you only need to guard one operation: creating a pointer. Whenever your program executes <code>src.refs[slot] = target</code> while marking is active, the <strong>Dijkstra write barrier</strong> checks the target object.</p>
<p>If <code>target</code> is still White, the barrier immediately shades <code>target</code> Grey before storing the pointer. Because Black can now only point to Grey or Black objects, the Strong invariant is unbreakable.</p>
<p>Notice the trade-off: barriers only paint darker (White → Grey → Black), never lighter. If your program writes <code>A.ref = C</code> and then immediately overwrites <code>A.ref = null</code>, C was already shaded Grey on the first write—so C survives this collection cycle as harmless <strong>floating garbage</strong> and gets freed on the next cycle.</p>`,
      worked: {
        title: "Worked Example: Store A.ref = C Followed by A.ref = null",
        steps: [
          "Start: <code>A = Black</code>, <code>C = White</code>, Dijkstra barrier active.",
          "Mutator runs <code>A.ref = C</code>: Dijkstra sees White target <code>C</code> and paints <code>C = Grey</code>.",
          "Mutator immediately runs <code>A.ref = null</code>: C is now completely unreachable garbage, yet its color stays Grey (barriers never un-shade).",
          "Collector scans Grey C and marks it Black: C survives this cycle as <strong>floating garbage</strong> and is reclaimed next cycle."
        ],
        result: "Dijkstra guarantees zero lost live objects by keeping the Strong invariant intact, at the minor cost of temporary floating garbage."
      },
      predict: {
        q: "Black A, white C, barrier on. The mutator stores A.ref = C, then immediately stores A.ref = null. After sweep?",
        options: ["C freed: nothing points to it", "C kept this cycle: it was shaded grey and nobody un-shades", "C freed, A freed"],
        answer: 1,
        reveal: "The first store shaded C grey. The second store removes the pointer, but the barrier only ever paints darker. C is scanned and kept although it is garbage. It is freed next cycle. Garbage kept past the cycle it died in is called floating garbage. The barrier buys safety at that price."
      },
      lab: "dijkstra",
      labIntro: "Same timeline as lesson 1, Dijkstra forced on. Then an extra store that makes C garbage after it was shaded.",
      labSteps: [
        "Step through the top timeline to confirm Dijkstra shades C grey on <code>A.ref = C</code> and rescues it.",
        "In the second timeline (<code>store, then un-store</code>), keep <strong>Dijkstra</strong> on and step to the end: observe <code>floating garbage: C</code>.",
        "Switch the second timeline barrier to <strong>OFF</strong> and step again: C is freed immediately because nothing points to it."
      ],
      code: [
        "store(src, slot, target):",
        "  if marking and target.white:",
        "    target.color = GREY",
        "  src.refs[slot] = target"
      ],
      codeNote: "<code>marking</code> is true while a collection cycle is in progress; <code>GREY</code> is the colour constant. Outside marking the barrier does nothing.",
      codeWalkthrough: [
        { line: "if marking and target.white:", note: "Runs in 2–3 fast CPU instructions and does zero work when target is already Grey/Black or GC is idle." },
        { line: "target.color = GREY", note: "Ensures no Black → White pointer can ever exist (Strong invariant)." }
      ],
      flip: "Turn the barrier off in the second timeline. C is freed, correctly, because it really is garbage. The barrier cannot tell a rescue from a false alarm. It shades on every store to be safe.",
      transfer: {
        q: "Held-out case: Dijkstra barrier, white D. A black object stores a pointer to D, then a grey object also stores a pointer to D. How many times is D painted?",
        options: ["Twice: once per store", "Once: the second store sees D already grey", "Zero: grey sources never trigger it"],
        answer: 1,
        why: 'The rule is "if white, paint grey". After the first store D is grey, so the second store changes nothing. A barrier that only moves colours darker is cheap exactly because most stores do nothing.'
      },
      takeaway: {
        summary: "Dijkstra’s incremental-update barrier shades the new target Grey on write, upholding the Strong invariant with minimal CPU overhead.",
        next: "What if instead of guarding new pointers, we guard deleted pointers? Lesson 6 builds Yuasa’s snapshot barrier."
      }
    },
    {
      id: "yuasa",
      act: "Act II · Lesson 6 of 9",
      navLabel: "6 · Old-Target Guard (Yuasa)",
      title: "6. The Yuasa snapshot barrier: shade the overwritten slot",
      subtitle: "Protect the Weak invariant by rescuing overwritten pointers—and discover why new objects must be allocated Black.",
      hook: `<p>The other way to be safe is the <b>weak</b> invariant. Lesson 1 broke it by deleting the grey path, <code>B.ref = null</code>. So intercept deletions instead of insertions.</p>
<p>On every store, before the slot is overwritten, look at the <b>old value</b>, the pointer about to be lost. If it is white, paint it grey. This is the <b>Yuasa</b> barrier, also called <b>snapshot at the beginning</b> (<b>SATB</b>): every object reachable when marking started will be marked, no matter what the mutator deletes.</p>`,
      teach: `<p>Lesson 4 proved a second way to stay safe: the <strong>Weak invariant</strong>. Remember, creating <code>Black → White</code> doesn't break the Weak invariant on its own—deleting the remaining Grey path to that White object is what causes the bug.</p>
<p>The <strong>Yuasa barrier</strong> (also called <strong>snapshot at the beginning</strong> or <strong>SATB</strong>) intercepts the <em>old</em> pointer sitting inside a slot right before it gets overwritten. If the old value is White, Yuasa shades it Grey. That preserves a conceptual snapshot of every object alive when marking began.</p>
<p>Watch the subtle edge case: because Yuasa only watches <em>overwritten</em> old values and ignores <em>newly written</em> targets, what happens to brand-new objects allocated mid-mark? Nothing will shade them—so snapshot collectors (like Java's G1) allocate new objects <strong>Black</strong> during marking so they survive until the next cycle!</p>`,
      worked: {
        title: "Worked Example: Object B Dies Mid-Mark (Root → A → B, Then A.ref = null)",
        steps: [
          "At mark start, <code>Root → A → B</code>. <code>A</code> is Grey (not yet scanned); <code>B</code> is White.",
          "Mutator executes <code>A.ref = null</code> before the collector scans A.",
          "<strong>Under Yuasa:</strong> Before overwriting <code>A.ref</code>, the barrier reads old value <code>B</code> (White) and shades <code>B = Grey</code>. B survives as floating garbage until next cycle.",
          "<strong>Under Dijkstra:</strong> Target is <code>null</code> (not a White object), so nothing is shaded and dead <code>B</code> is freed immediately."
        ],
        result: "Yuasa preserves everything alive at mark start (easy to combine with thread-local stacks); Dijkstra frees mid-mark deaths immediately."
      },
      predict: {
        q: "Root → A → B. A is grey, not yet scanned. Before the collector scans A, the mutator clears A.ref. Barrier is Yuasa. After sweep?",
        options: ["B freed: A had no pointers when scanned", "B kept this cycle: it was in the snapshot", "B kept forever"],
        answer: 1,
        reveal: "B was reachable at the start, so the snapshot promises to keep it. The clearing store shades B grey. B is freed in the next cycle. Dijkstra would free B now, because no store ever pointed at B as a target. Yuasa keeps everything that dies during marking; Dijkstra keeps everything that gets pointed at during marking."
      },
      lab: "yuasa",
      labIntro: "Two timelines: the lesson 1 rescue, and an object that dies during marking. Compare all three barrier settings on both.",
      labSteps: [
        "With <strong>Yuasa</strong> selected, step through the top timeline: notice C stays white on <code>A.ref = C</code> and only turns grey when <code>B.ref = null</code> overwrites the old pointer.",
        "Step through the second timeline (<code>an object dies during marking</code>): confirm Yuasa keeps B as floating garbage.",
        "Flip the toggle to <strong>Dijkstra</strong>: notice the top timeline still rescues C, while the second timeline frees dead B immediately."
      ],
      code: [
        "store(src, slot, target):",
        "  old = src.refs[slot]",
        "  if marking and old and old.white:",
        "    old.color = GREY",
        "  src.refs[slot] = target"
      ],
      codeNote: "Reading the old slot value before overwriting preserves the initial reachability snapshot.",
      codeWalkthrough: [
        { line: "old = src.refs[slot]", note: "Loads the pointer about to be destroyed before writing target." },
        { line: "if marking and old and old.white: old.color = GREY", note: "Protects the Weak invariant by keeping any snapshot-alive object grey." }
      ],
      flip: "Flip the second timeline to Dijkstra: B is freed now. The Go language runtime has used a hybrid of both barriers since version 1.8. Java's G1 collector leans on the snapshot rule: the barrier only reads the old value already in the slot, and objects allocated during marking are coloured black so the barrier never has to watch them.",
      transfer: {
        q: "Held-out case: Yuasa barrier, marking has started. The mutator allocates a brand-new object N and stores a root pointer to it. N was never a target of a barrier shade. What colour must the allocator give N?",
        options: ["White: it will be marked from the root", "Black: new objects were not in the snapshot and nothing will shade them", "Grey: so the collector scans it"],
        answer: 1,
        why: "Yuasa only shades overwritten values, never new targets. If the root slot holding N was already scanned, nothing will ever revisit it, and a white N would be swept while live. So snapshot collectors allocate black during marking: new objects are kept until the next cycle."
      },
      takeaway: {
        summary: "Yuasa’s snapshot barrier shades overwritten old pointers to uphold the Weak invariant, and pairs with allocate-Black for new allocations.",
        next: "Act III shows how real runtimes make collection even faster by splitting young vs. old objects (Lesson 7) and compacting memory (Lesson 8)."
      }
    },
    {
      id: "card-table",
      act: "Act III · Lesson 7 of 9",
      navLabel: "7 · Remembered Cards",
      title: "7. Card tables, remembered sets and cross-generation pointers",
      subtitle: "How runtimes clean short-lived young objects in sub-millisecond pauses without scanning gigabytes of old memory.",
      hook: `<p>Most objects die young. So split the heap into a small <b>young generation</b> (new objects) and a large <b>old generation</b> (survivors). A <b>minor collection</b> scans only the young side and frees most of it in a short pause.</p>
<p>One problem: an old object may point into the young side. The minor collection never scans old objects, so a young object held only by an old one would be freed while live. Lesson 1 again, in a different costume.</p>
<p>Fix: a barrier on stores into old objects. Divide old memory into 512-byte <b>cards</b> and keep one byte per card: the <b>card table</b>. A store into an old object marks its card <b>dirty</b>.</p>`,
      teach: `<p>In almost every real program, 90%+ of newly allocated objects become garbage within milliseconds. Scanning gigabytes of long-lived objects every time you want to clean up recent temporary objects would waste huge time.</p>
<p>To exploit this, runtimes like Java, V8, and .NET split memory into a small <strong>young generation</strong> and a big <strong>old generation</strong>, running frequent fast <strong>minor collections</strong> on the young half alone.</p>
<p>There is one catch: what if an old object points to a young object? If a minor collection ignores the old generation completely, it would think that young object is unreachable and delete it! Rather than scanning all old objects or keeping huge pointer lists, runtimes divide the old heap into 512-byte blocks called <strong>cards</strong> tracked by a compact byte array—the <strong>card table</strong>. Writing any pointer inside an old object marks its card <strong>dirty</strong> (just 1 bitshift + 1 byte write), so minor GC only inspects dirty cards.</p>`,
      worked: {
        title: "Worked Example: 10,000 Old Objects (64 B Each), 3 Cross-Generation Stores",
        steps: [
          "Each card covers <code>512 bytes</code>. Since each old object is <code>64 bytes</code>, <code>512 ÷ 64 = 8</code> old objects share each card.",
          "During 1 second, <code>3</code> old objects receive pointers to young objects—dirtying at most <code>3</code> cards.",
          "At the next minor collection, the GC ignores all clean cards and scans only the <code>3</code> dirty cards.",
          "At 8 objects per card, at most <code>3 × 8 = 24</code> old objects get scanned instead of all <code>10,000</code> (a 400× speedup!)."
        ],
        result: "A 512-byte card table trades tiny coarseness (scanning 8 neighbors per dirty card) for an ultra-fast 2-instruction write barrier."
      },
      predict: {
        q: "10,000 old objects, 64 bytes each. During the last second, 3 of them received pointers to young objects. At the minor collection, how many old objects get scanned?",
        options: ["All 10,000", "Exactly 3", "At most 24: every object sharing a dirty card"],
        answer: 2,
        reveal: "A card covers 512 bytes, so 8 objects of 64 bytes. Three dirty cards means up to 24 objects scanned instead of 10,000. The card table is a coarse remembered set: it remembers roughly where cross-generation pointers were written, not exactly which objects."
      },
      lab: "card-table",
      labIntro: "Store pointers from old objects into young ones. Watch cards flip dirty, then run a minor collection and count what was scanned.",
      labSteps: [
        "Click <strong>Store O3 → Y1</strong> and <strong>Store O6 → Y2</strong>. Watch cards <code>1</code> and <code>3</code> turn red (dirty), while cards <code>0</code> and <code>2</code> stay white.",
        "Click <strong>Run minor collection</strong>: notice it scans root <code>O0</code> + dirty cards 1 and 3 (<code>5</code> old objects), skipping <code>3</code> clean old objects, with <code>0</code> lost young objects.",
        "Switch <strong>Card-marking barrier</strong> to <strong>Off</strong>, repeat the stores, and run minor collection: watch <code>Y1</code> and <code>Y2</code> get freed while old objects still point to them!"
      ],
      code: [
        "store(src, slot, target):",
        "  src.refs[slot] = target",
        "  if src.gen == OLD:",
        "    card[addr(src) >> 9] = DIRTY",
        "// minor: roots + objects in dirty cards"
      ],
      codeNote: "<code>addr(src) &gt;&gt; 9</code> divides the address by 512: one card per 512-byte region of the old generation. <code>DIRTY</code> marks that card so the next minor collection scans the objects in it.",
      codeWalkthrough: [
        { line: "card[addr(src) >> 9] = DIRTY", note: "Right-shifting by 9 bits divides by 512—finding the exact card index in 1 CPU cycle." },
        { line: "// minor: roots + objects in dirty cards", note: "Clean cards are skipped completely, keeping minor pauses tiny." }
      ],
      flip: "Turn the card barrier off and store an old → young pointer. The minor collection frees the young object while the old one still points at it. Same lost-object bug, no colours involved.",
      transfer: {
        q: "Held-out case: card size changed to 4,096 bytes with 64-byte objects. One dirty card. How many old objects are scanned at most, and why might that be the wrong trade?",
        options: ["64: finer cards cost more table bytes, coarser cards scan more objects", "8: card size does not change scanning", "1: only the written object"],
        answer: 0,
        why: "4,096 ÷ 64 = 64 objects per card. The table is 8× smaller, but every dirty card drags 64 objects into the pause. Card size is a dial between table memory and pause time."
      },
      takeaway: {
        summary: "A card table lets minor GC scan only dirty 512-byte old regions, keeping young-generation pauses tiny.",
        next: "Even with fast minor collections, freeing scattered objects leaves Swiss-cheese gaps in memory. Lesson 8 shows how copying collectors compact them cleanly."
      }
    },
    {
      id: "copying",
      act: "Act III · Lesson 8 of 9",
      navLabel: "8 · Sliding Live Boxes Together",
      title: "8. Evacuation, forwarding pointers and compaction",
      subtitle: "Eliminate memory holes completely by evacuating live objects tightly into a fresh space with forwarding pointers.",
      hook: `<p>Mark-sweep leaves freed objects as holes between live ones. Over time the heap looks like Swiss cheese: lots of free bytes, no gap big enough for a large object. That is <b>fragmentation</b>.</p>
<p>A <b>copying collector</b> avoids it. The heap is split into two halves, <b>from-space</b> and <b>to-space</b>. Reachable objects are copied, one after another, into to-space. Garbage is simply never copied. Afterwards the live objects sit packed together: the heap is <b>compacted</b>.</p>
<p>One snag: an object with two incoming pointers must be copied once, not twice. So the old copy stores a <b>forwarding pointer</b>, the new address, and every later pointer to it reads that instead.</p>`,
      teach: `<p>Standard mark-sweep frees objects in place, leaving empty gaps scattered between survivors—a problem called <strong>fragmentation</strong>. You might have 100 MB of total free RAM, yet fail to allocate a 1 MB array because no single gap is big enough.</p>
<p>A <strong>copying collector</strong> eliminates gaps by splitting memory into two halves: <strong>from-space</strong> (current objects) and <strong>to-space</strong> (empty). It copies only live objects tightly into to-space—never touching garbage—so survivors emerge perfectly <strong>compacted</strong> side-by-side.</p>
<p>What if two pointers both point to the same object <code>B</code>? The first pointer copies <code>B</code> to to-space and stamps a <strong>forwarding pointer</strong> (<code>o.fwd</code> = new address) onto the old copy in from-space. When the second pointer arrives at old <code>B</code>, it sees the forwarding pointer and reuses the exact same new address without making a duplicate copy.</p>`,
      worked: {
        title: "Worked Example: Copying A (Which Holds Two Pointers to 32-Byte B)",
        steps: [
          "From-space holds <code>A</code> (pointing to <code>[B, B]</code>), garbage <code>G1</code>, live <code>B</code> (32 bytes), and garbage <code>D</code>.",
          "Copy root <code>A</code> to to-space address <code>0</code>. Next scan <code>A</code>'s first slot (<code>B</code>): copy <code>B</code> (32 bytes) to to-space address <code>32</code> and stamp <code>B.fwd = 32</code>.",
          "Scan <code>A</code>'s second slot (also <code>B</code>): see <code>B.fwd = 32</code> already exists! Copy 0 bytes and point the second slot to <code>32</code> too.",
          "Result: <code>64</code> live bytes copied total (<code>A + B</code>), <code>0</code> holes in to-space, and <code>G1, D</code> reclaimed automatically without ever reading them."
        ],
        result: "Forwarding pointers prevent duplicate copies, and work depends strictly on live bytes—never dead garbage."
      },
      predict: {
        q: "Root → A. A has two slots, both pointing to B. B is 32 bytes. How many bytes does the collector copy for B, and what do A's two new slots hold?",
        options: ["64 bytes, two different copies of B", "32 bytes, both slots hold the same new address", "32 bytes, one slot still points into from-space"],
        answer: 1,
        reveal: "The first slot copies B and leaves a forwarding pointer in the old B. The second slot finds the forwarding pointer and takes the address. One copy, two identical slots. Without forwarding, B would be duplicated and the program would see two objects where it had one."
      },
      lab: "copying",
      labIntro: "Step the copy. To-space is the grey queue itself: the scan pointer chases the allocation pointer until they meet.",
      labSteps: [
        "Click <strong>Step</strong> repeatedly and watch <code>B</code> get copied once (<code>B→@32</code>) while the second slot takes the forwarding pointer (<code>forwards 1</code>).",
        "Toggle <strong>Garbage between A and B</strong> to <strong>On</strong> and step through: notice garbage <code>G1, G2, D</code> vanish completely in to-space (<code>holes after: 0</code>).",
        "Toggle <strong>Second root → B</strong> to <strong>On</strong> and confirm B is still copied only once."
      ],
      code: [
        "copy(o): if o.fwd: return o.fwd",
        "  o.fwd = alloc(to, o); return o.fwd",
        "scan = 0",
        "while scan < to.top:",
        "  to[scan].refs = map(copy); scan++"
      ],
      codeNote: "<code>o.fwd</code> is the forwarding pointer left in the old copy. <code>alloc(to, o)</code> copies <code>o</code> to the end of to-space and bumps <code>to.top</code>, the allocation pointer. Objects between <code>scan</code> and <code>to.top</code> are copied but not yet scanned: they are the grey ones.",
      codeWalkthrough: [
        { line: "if o.fwd: return o.fwd", note: "Returns the already-evacuated address immediately so shared objects are never duplicated." },
        { line: "while scan < to.top: to[scan].refs = map(copy); scan++", note: "Cheney’s algorithm: to-space itself acts as the Grey queue—zero extra queue memory needed." }
      ],
      flip: "Add a second root pointing straight at B. Still one copy. Now add garbage objects between A and B in from-space: the holes vanish from to-space because nothing copies them. Cost is paid per live byte, never per dead one.",
      transfer: {
        q: "Held-out case: a 100 MB from-space with 5 MB live. Mark-sweep walks all 100 MB. The copying collector touches how much?",
        options: ["100 MB: it must find the live objects", "About 5 MB: it copies live bytes and never reads garbage", "50 MB: half the heap"],
        answer: 1,
        why: 'Copying is proportional to the live set. The empty 95 MB is reclaimed by flipping which half is "to-space". That is also why young generations are copying collectors: almost nothing survives, so almost nothing is copied.'
      },
      takeaway: {
        summary: "Copying evacuation packs live objects into to-space with zero fragmentation, using forwarding pointers so shared targets copy once.",
        next: "Lesson 9 brings everything together in a live stress arena pitting hostile mutators against pause budgets and write barriers."
      }
    },
    {
      id: "capstone",
      act: "Act III · Lesson 9 of 9",
      navLabel: "9 · Stress Capstone",
      title: "9. Capstone: pause budget, floating garbage and a hostile mutator",
      subtitle: "Put pause budgets, slice interleaving, and Dijkstra vs. Yuasa barriers under adversarial stress across 40 seeds.",
      hook: `<p>Everything together. A heap of 40 objects. The collector runs in slices: it scans a few grey objects, then the mutator gets a turn. The slice length is the <b>pause budget</b>.</p>
<p>The mutator is written to be hostile. Every turn it copies a pointer to a white object into a black object, then deletes the old path to that object: the lesson 1 move, repeated.</p>`,
      teach: `<p>Real runtimes balance a three-way tug-of-war: <strong>low pause latency</strong> (short marking slices), <strong>correctness</strong> (zero lost live objects), and <strong>memory overhead</strong> (keeping floating garbage small).</p>
<p>When your <strong>pause budget</strong> is tight—say <code>0.1 ms</code> per slice—the collector marks only 2 objects at a time before handing the CPU back to your app. That gives a hostile mutator dozens of chances to create Black→White pointers and break old Grey paths.</p>
<p>With no write barrier, short slices lose live objects on every seed. Raise the pause budget high enough (<code>2.0 ms</code>) to mark the whole 40-object heap in one shot, and you've quietly reverted to stop-the-world! Only a write barrier lets you have <em>both</em> sub-millisecond pauses and 100% memory safety.</p>`,
      worked: {
        title: "Worked Example: 0.1 ms Slice Budget vs. 2.0 ms Budget on 40 Objects",
        steps: [
          "Each object scan costs <code>0.05 ms</code>. A <code>0.1 ms</code> budget scans <code>0.1 ÷ 0.05 = 2</code> objects per pause, leaving ~20 hostile mutator turns.",
          "<strong>Barrier OFF at 0.1 ms:</strong> Multiple live objects lose their grey paths and are freed (red rings appear in the heap).",
          "<strong>Dijkstra or Yuasa ON at 0.1 ms:</strong> Longest pause stays <code>0.10 ms</code>, and <code>lost live objects = 0</code> across all 40 random seeds.",
          "<strong>Raise Pause budget to 2.0 ms:</strong> <code>2.0 ÷ 0.05 = 40</code> objects scanned in one shot—back to stop-the-world (0 mutator turns, 0 lost, 2.0 ms pause)."
        ],
        result: "A write barrier is the exact price you pay to shrink pauses from seconds to sub-millisecond slices safely."
      },
      predict: {
        q: "Barrier off, 30 hostile turns, pause budget 0.1 ms. How many live objects does the sweep free?",
        options: ["Zero: the collector finishes before the mutator does much", "Several: each turn can lose one object", "All 40"],
        answer: 1,
        reveal: "Each turn, the newly black-held object loses its grey path. The collector never revisits black. A short budget means many turns before marking ends, and every turn is a chance to lose an object. Switch either barrier on and the count is zero, every seed."
      },
      lab: "capstone",
      labIntro: "Each pause is one <b>slice</b>: the collector scans budget ÷ 0.05 ms objects (2 at 0.1 ms, 40 at 2 ms), then the mutator takes one turn. The <b>seed</b> picks which random hostile stores the mutator makes. Change barrier, pause budget and seed. The readout shows lost live objects, floating garbage, longest pause and the invariant check after the last write.",
      labSteps: [
        "Start with <strong>OFF</strong> and <strong>Pause budget = 0.10 ms</strong>: notice thick red rings showing multiple lost live objects.",
        "Flip <strong>Write barrier</strong> to <strong>Dijkstra</strong> or <strong>Yuasa</strong> and drag <strong>Mutator seed</strong> across 1..40: confirm <code>lost live objects: 0</code> on every seed.",
        "Switch back to <strong>OFF</strong> and drag <strong>Pause budget</strong> all the way to <code>2.00 ms</code>: watch lost objects hit 0 because the collector stopped yielding."
      ],
      code: [
        "while not marker.done:",
        "  pause(budget): marker.step() x N",
        "  mutator.turn()  // hostile store pair",
        "sweep()",
        "// lost = freed and still reachable"
      ],
      codeNote: "Each iteration slices marking to stay under the pause budget while yielding to mutator writes.",
      codeWalkthrough: [
        { line: "pause(budget): marker.step() x N", note: "Caps each pause at N = budget / 0.05 ms objects before yielding to the application." },
        { line: "mutator.turn() // hostile store pair", note: "Without a write barrier, each mutator slice can break invariants and orphan live objects." }
      ],
      flip: "Raise the pause budget to 2 ms. The collector finishes in one slice: no turns for the mutator, no lost objects even with the barrier off, and no floating garbage either. That is stop-the-world from lesson 3, rediscovered. The barrier is the price of a short pause.",
      transfer: {
        q: "Held-out case: a runtime promises pauses under 1 ms on a 4 GB heap and uses no write barrier at all. Which statement must be true?",
        options: ["It cannot be correct: the mutator can hide pointers from the marker", "It is fine if the heap is mostly garbage", "It is fine if it uses reference counting with a cycle collector that also runs concurrently with no barrier"],
        answer: 0,
        why: "Short pauses mean the mutator runs during marking. Any store into a black object can break the strong invariant, and any deletion can break the weak one. Without a barrier on at least one of those, a live object can be lost. Concurrent counting has the same interleaving problem."
      },
      takeaway: {
        summary: "Concurrent garbage collectors achieve sub-millisecond pauses by combining tri-color slicing, Dijkstra/Yuasa write barriers, card tables, and copying compaction.",
        next: "You now understand the core mechanics behind Go’s GC, Java’s G1/ZGC, and V8’s Orinoco—run all 21 local Node collector tests anytime from the course repo."
      }
    }
  ];

  // 3d-stage.js
  var locations = {
    root: [-2.65, 0.02, -0.48],
    A: [-1.32, 0.46, 0.9],
    B: [0.25, 1.13, -0.87],
    C: [2.15, 0.26, 0.55]
  }, palette = {
    black: [0.2, 0.23, 0.22],
    grey: [0.58, 0.6, 0.55],
    white: [0.99, 0.96, 0.85],
    freed: [0.82, 0.35, 0.25],
    root: [0.56, 0.34, 0.18],
    beam: [0.4, 0.42, 0.36],
    frontier: [0.14, 0.49, 0.38],
    rootBeam: [0.69, 0.46, 0.26]
  }, floor = -0.69, tau = Math.PI * 2, radius = 0.38, clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v)), add = (a, b) => a.map((v, i) => v + b[i]), sub = (a, b) => a.map((v, i) => v - b[i]), mul = (v, scale) => v.map((n) => n * scale), dot = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (v) => mul(v, 1 / (Math.hypot(...v) || 1));
  function buildMesh(heap) {
    let faces = [];
    function tri(a, b, c, color, lit = !1) {
      let normal = unit(cross(sub(b, a), sub(c, a))), light = lit ? 0.76 + 0.27 * dot(normal, [-0.4, 0.81, 0.42]) : 1;
      faces.push({ points: [a, b, c], rgb: mul(color, light) });
    }
    function quad(a, b, c, d, color, lit) {
      tri(a, b, c, color, lit), tri(a, c, d, color, lit);
    }
    function tube(start, end, r1, r2, color, sides = 8) {
      let dir = unit(sub(end, start)), axis = Math.abs(dir[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], u = unit(cross(dir, axis)), v = cross(dir, u), rim = (i) => add(mul(u, Math.cos(i * tau / sides)), mul(v, Math.sin(i * tau / sides)));
      for (let i = 0; i < sides; i++) {
        let p = rim(i), q = rim(i + 1);
        quad(
          add(start, mul(p, r1)),
          add(start, mul(q, r1)),
          add(end, mul(q, r2)),
          add(end, mul(p, r2)),
          color,
          !0
        );
      }
    }
    function sphere(center, r, color) {
      let point = (row, col) => {
        let lat = Math.PI * (row / 8 - 0.5), lon = tau * (col + row % 2 / 2) / 16;
        return add(center, mul([Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon)], r));
      };
      for (let row = 0; row < 8; row++)
        for (let col = 0; col < 16; col++) {
          let a = point(row, col), b = point(row + 1, col), c = point(row + 1, col + 1), d = point(row, col + 1);
          tri(a, b, c, color, !0), tri(a, c, d, color, !0);
        }
    }
    function arrow(from, to, color) {
      let a = locations[from], b = locations[to], dir = unit(sub(b, a)), tip = sub(b, mul(dir, radius + 0.04)), shoulder = sub(tip, mul(dir, 0.22));
      tube(a, shoulder, 0.032, 0.032, color), tube(shoulder, tip, 0.112, 0, color);
    }
    let corners = [[-3.22, floor, -1.65], [3.22, floor, -1.65], [3.22, floor, 1.65], [-3.22, floor, 1.65]];
    quad(...corners, [0.91, 0.89, 0.82]), corners.forEach((p, i) => {
      let q = corners[(i + 1) % 4];
      quad(p, q, add(q, [0, -0.08, 0]), add(p, [0, -0.08, 0]), [0.74, 0.71, 0.63]);
    });
    let grid = [0.79, 0.78, 0.7], y = floor + 6e-3;
    for (let x = -3; x <= 3; x += 0.5)
      quad([x, y, -1.65], [x + 9e-3, y, -1.65], [x + 9e-3, y, 1.65], [x, y, 1.65], grid);
    for (let z = -1.5; z <= 1.5; z += 0.5)
      quad([-3.22, y, z], [3.22, y, z], [3.22, y, z + 9e-3], [-3.22, y, z + 9e-3], grid);
    arrow("root", "A", palette.rootBeam);
    for (let [id, pos] of Object.entries(locations)) {
      let node = heap.get(id), state = node?.freed ? "freed" : node?.color ?? "root", [x, , z] = pos, foot = [x, floor + 0.014, z], circle = (i, r, h) => [x + r * Math.cos(i * tau / 36), h, z + r * Math.sin(i * tau / 36)];
      for (let i = 0; i < 36; i++)
        if (tri(foot, circle(i, radius * 1.08, foot[1]), circle(i + 1, radius * 1.08, foot[1]), [0.76, 0.75, 0.68]), state === "grey") {
          let h = pos[1] - radius * 0.55;
          quad(circle(i, 0.46, h), circle(i, 0.51, h), circle(i + 1, 0.51, h), circle(i + 1, 0.46, h), palette.frontier);
        }
      tube(foot, pos, 0.019, 0.019, [0.66, 0.65, 0.57]), sphere(pos, id === "root" ? 0.24 : radius, palette[state]);
      for (let dest of node?.refs ?? [])
        arrow(id, dest, heap.get(dest).freed ? palette.freed : dest === "C" && id === "A" ? palette.frontier : palette.beam);
    }
    return faces;
  }
  function gpu(canvas) {
    let gl = canvas.getContext("webgl", { alpha: !0, antialias: !0 });
    if (!gl) return null;
    let program = gl.createProgram();
    function attach(type, source) {
      let shader = gl.createShader(type);
      gl.shaderSource(shader, source), gl.compileShader(shader), gl.attachShader(program, shader), gl.deleteShader(shader);
    }
    if (attach(gl.VERTEX_SHADER, `
    attribute vec3 position, color;
    uniform vec3 right, up, depth;
    uniform vec2 scale;
    varying lowp vec3 tint;
    void main() {
      gl_Position = vec4(dot(position,right)*scale.x, (dot(position,up)-0.16)*scale.y, -dot(position,depth)/12., 1.);
      tint = color;
    }`), attach(gl.FRAGMENT_SHADER, "varying lowp vec3 tint; void main(){ gl_FragColor=vec4(tint,1.); }"), gl.linkProgram(program), !gl.getProgramParameter(program, gl.LINK_STATUS))
      return gl.deleteProgram(program), null;
    let buffer = gl.createBuffer();
    gl.useProgram(program), gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    for (let [name, offset] of [["position", 0], ["color", 12]]) {
      let index = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(index), gl.vertexAttribPointer(index, 3, gl.FLOAT, !1, 24, offset);
    }
    let uniforms = Object.fromEntries(["right", "up", "depth", "scale"].map((name) => [name, gl.getUniformLocation(program, name)]));
    return gl.enable(gl.DEPTH_TEST), gl.clearColor(0, 0, 0, 0), {
      setMesh(faces) {
        let vertices = faces.flatMap((f) => f.points.flatMap((p) => [...p, ...f.rgb]));
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
      },
      draw(view, count) {
        gl.viewport(0, 0, canvas.width, canvas.height), gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        for (let name of ["right", "up", "depth"]) gl.uniform3fv(uniforms[name], view[name]);
        gl.uniform2f(uniforms.scale, 2 * view.unit / view.width, 2 * view.unit / view.height), gl.drawArrays(gl.TRIANGLES, 0, count * 3);
      },
      destroy() {
        gl.deleteBuffer(buffer), gl.deleteProgram(program), gl.getExtension("WEBGL_lose_context")?.loseContext();
      }
    };
  }
  function paintFallback(ctx, faces, project) {
    let sorted = faces.map(({ points, rgb }) => {
      let p = points.map(project);
      return { p, depth: p[0][2] + p[1][2] + p[2][2], rgb };
    }).sort((a, b) => a.depth - b.depth);
    for (let { p, rgb } of sorted)
      ctx.fillStyle = "rgb(" + rgb.map((v) => Math.round(v * 255)).join(",") + ")", ctx.beginPath(), ctx.moveTo(p[0][0], p[0][1]), ctx.lineTo(p[1][0], p[1][1]), ctx.lineTo(p[2][0], p[2][1]), ctx.closePath(), ctx.fill();
  }
  function paintLabels(ctx, view, project, heap) {
    let placed = [];
    ctx.font = "bold 12px Helvetica, Arial, sans-serif", ctx.textAlign = "center";
    for (let [id, pos] of Object.entries(locations)) {
      let n = heap.get(id), label = n ? id + " · " + (n.freed ? "freed" : n.color) : "Root", [sx, sy] = project(pos), width = Math.ceil(ctx.measureText(label).width) + 16, left = clamp(sx - width / 2, 4, view.width - width - 4), above = sy - (id === "root" ? 0.24 : radius) * view.unit - 31, below = sy + radius * view.unit + 9, fits = (top2) => !placed.some((r) => left < r.right + 3 && left + width + 3 > r.left && top2 < r.top + 26 && top2 + 26 > r.top), top = [above, below, ...Array.from({ length: Math.floor(view.height / 26) }, (_, i) => 4 + 26 * i)].map((v) => clamp(v, 4, view.height - 26)).find(fits);
      placed.push({ left, right: left + width, top }), ctx.strokeStyle = "#817b68", ctx.lineWidth = 1, ctx.beginPath(), ctx.moveTo(sx, sy + Math.sign(top - sy) * radius * view.unit * 0.88), ctx.lineTo(left + width / 2, top < sy ? top + 22 : top), ctx.stroke(), ctx.fillStyle = n?.freed ? "#fbe0d5" : "#fffdf6", ctx.beginPath(), ctx.roundRect(left, top, width, 22, 11), ctx.fill(), ctx.stroke(), ctx.fillStyle = "#282b25", ctx.fillText(label, left + width / 2, top + 15);
    }
  }
  var make = (tag, className, text) => {
    let element = document.createElement(tag);
    return className && (element.className = className), text && (element.textContent = text), element;
  };
  function mountGcTricolor3dStage(container, initialState = {}) {
    let stage = make("section", "heap-stage");
    stage.setAttribute("aria-label", "Heap object graph");
    let viewport = make("div", "heap-viewport"), meshCanvas = make("canvas", "heap-gl"), hud = make("canvas", "heap-hud");
    meshCanvas.setAttribute("aria-hidden", "true"), hud.setAttribute("aria-hidden", "true"), viewport.tabIndex = 0, viewport.setAttribute("aria-label", "Heap graph. Drag or use the arrow keys to turn the view."), viewport.append(meshCanvas, hud);
    let renderer = gpu(meshCanvas);
    stage.dataset.renderer = renderer ? "webgl" : "canvas2d";
    let ctx = hud.getContext("2d"), buttons = make("div", "toggle");
    buttons.setAttribute("role", "group"), buttons.setAttribute("aria-label", "Write barrier");
    let status = make("p", "heap-status");
    status.setAttribute("role", "status");
    let queue = make("div", "heap-frontier"), controls = make("div", "stepper heap-stepper"), button = (text, callback, parent) => {
      let b = make("button", "", text);
      return b.type = "button", b.addEventListener("click", callback), parent.append(b), b;
    }, mode = initialState.barrier ?? "off", index = initialState.step ?? 1, frames = lostObjectScenario(mode).frames, faces = [], frameRequest = 0, yaw = -0.26, pitch = 0.42;
    function render2() {
      frameRequest = 0;
      let width = viewport.clientWidth, height = viewport.clientHeight;
      if (!width || !height) return;
      let ratio = Math.min(devicePixelRatio || 1, 2);
      for (let canvas of [meshCanvas, hud])
        canvas.width !== Math.round(width * ratio) && (canvas.width = Math.round(width * ratio)), canvas.height !== Math.round(height * ratio) && (canvas.height = Math.round(height * ratio));
      let right = [Math.cos(yaw), 0, -Math.sin(yaw)], depth = [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)], up = cross(depth, right), view = { right, up, depth, width, height, unit: Math.min(width / 7.6, height / 4.1) }, project = (p) => [width / 2 + dot(p, right) * view.unit, height / 2 - (dot(p, up) - 0.16) * view.unit, dot(p, depth)];
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0), ctx.clearRect(0, 0, width, height), renderer ? renderer.draw(view, faces.length) : paintFallback(ctx, faces, project), paintLabels(ctx, view, project, frames[index].heap);
    }
    function schedule() {
      frameRequest || (frameRequest = requestAnimationFrame(render2));
    }
    function refresh() {
      let { heap } = frames[index];
      faces = buildMesh(heap), renderer?.setMesh(faces);
      let grey = heap.live().filter((n) => n.color === "grey").map((n) => n.id);
      queue.textContent = "Waiting to scan  ·  " + (grey.join(" + ") || "none");
      let captions = [
        "The app holds A directly. Cleanup will scan A first. Press Step to see which object it finds.",
        "A has been scanned. B is waiting. C is still untouched. What happens if the app changes its arrows now?",
        "A.ref = C. The app replaces A’s link to B with a link to C. " + (mode === "dijkstra" ? "Dijkstra marks the new target C grey." : "C stays white. B still points to it."),
        "B.ref = null. The app clears B’s link. " + (mode === "yuasa" ? "Yuasa marks the old target C grey before the link disappears." : mode === "dijkstra" ? "C is already waiting to be scanned." : "A now holds the only link to C."),
        "Cleanup scans the remaining grey objects. " + (heap.get("C").color === "white" ? "A was already scanned, so cleanup misses C." : "C has been scanned and marked black."),
        heap.get("C").freed ? "C was swept while live! Cleanup freed C even though the app can still reach it through A." : "C survives the sweep. The barrier put C on the waiting list in time."
      ];
      status.textContent = captions[index], count.textContent = `Step ${index + 1} of ${frames.length}`, prev.disabled = index === 0, next.disabled = index === frames.length - 1;
      for (let b of buttons.children) b.setAttribute("aria-pressed", String(b.value === mode));
      schedule();
    }
    function setBarrier(value) {
      mode = value, frames = lostObjectScenario(mode).frames, index = 0, refresh(), initialState.onBarrierChange?.(mode);
    }
    for (let value of BARRIERS) {
      let b = button({ off: "OFF", dijkstra: "Dijkstra (new link)", yuasa: "Yuasa (old link)" }[value], () => setBarrier(value), buttons);
      b.value = value;
    }
    let prev = button("Back", () => {
      index--, refresh();
    }, controls), next = button("Step", () => {
      index++, refresh();
    }, controls);
    button("Restart", () => {
      index = 0, refresh();
    }, controls);
    let count = make("span", "heap-count");
    controls.append(count);
    let viewTools = make("div", "heap-view-tools");
    viewTools.append(make("span", "", "Drag to orbit · Arrow keys to turn")), button("Reset view", () => {
      yaw = -0.26, pitch = 0.42, schedule();
    }, viewTools), stage.append(
      make("h3", "", "Follow the collector through memory"),
      make("p", "heap-explainer", "The root is the app’s starting point. Arrows link the objects it can reach. Black means scanned, grey means waiting, and white means unseen."),
      viewport,
      viewTools,
      queue,
      status,
      controls
    ), initialState.fixedBarrier || stage.append(make("span", "toggle-label heap-barrier-label", "Write barrier · rule for a changed link"), buttons), container.append(stage);
    let pointer = null;
    viewport.addEventListener("pointerdown", (e) => {
      pointer || e.button !== 0 || (pointer = { id: e.pointerId, x: e.clientX, y: e.clientY }, viewport.setPointerCapture(e.pointerId));
    }), viewport.addEventListener("pointermove", (e) => {
      pointer?.id === e.pointerId && (yaw -= (e.clientX - pointer.x) * 0.01, pitch = clamp(pitch + (e.clientY - pointer.y) * 0.01, 0.1, 1.3), pointer.x = e.clientX, pointer.y = e.clientY, schedule());
    }), viewport.addEventListener("lostpointercapture", () => {
      pointer = null;
    }), viewport.addEventListener("keydown", (e) => {
      ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key) && (e.preventDefault(), e.key === "ArrowLeft" && (yaw -= 0.12), e.key === "ArrowRight" && (yaw += 0.12), e.key === "ArrowUp" && (pitch = clamp(pitch + 0.12, 0.1, 1.3)), e.key === "ArrowDown" && (pitch = clamp(pitch - 0.12, 0.1, 1.3)), schedule());
    });
    let disposed = !1;
    meshCanvas.addEventListener("webglcontextlost", () => {
      disposed || (renderer = null, stage.dataset.renderer = "canvas2d", schedule());
    });
    let resize = new ResizeObserver(schedule);
    return resize.observe(viewport), refresh(), {
      destroy() {
        disposed = !0, resize.disconnect(), cancelAnimationFrame(frameRequest), renderer?.destroy();
      }
    };
  }

  // <stdin>
  var activeHeapStage;
  function heapStage(options) {
    let host = el("div");
    return activeHeapStage = mountGcTricolor3dStage(host, options), host;
  }
  var el = (tag, attrs = {}, children = []) => {
    let n = document.createElement(tag);
    for (let [k, v] of Object.entries(attrs))
      k === "html" ? n.innerHTML = v : k === "text" ? n.textContent = v : k.startsWith("on") ? n.addEventListener(k.slice(2), v) : n.setAttribute(k, v);
    for (let c of children) n.append(c);
    return n;
  }, svgNS = "http://www.w3.org/2000/svg", svg = (tag, attrs = {}, text) => {
    let n = document.createElementNS(svgNS, tag);
    for (let [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    return text !== void 0 && (n.textContent = text), n;
  };
  function toggle(label, options, value, onchange) {
    let wrap = el("div", { class: "toggle", role: "group", "aria-label": label }), buttons = options.map(([v, text]) => {
      let btn = el("button", { type: "button", text, "aria-pressed": String(v === value), "data-toggle": label });
      return btn.addEventListener("click", () => {
        for (let o of buttons) o.setAttribute("aria-pressed", "false");
        btn.setAttribute("aria-pressed", "true"), onchange(v);
      }), btn;
    });
    return wrap.append(...buttons), el("div", {}, [el("span", { class: "toggle-label", text: label }), wrap]);
  }
  function slider(label, min, max, step2, value, oninput, show = (v) => String(v)) {
    let input = el("input", { type: "range", min, max, step: step2, value, "data-slider": label }), val = el("b", { text: show(value) });
    return input.addEventListener("input", () => {
      val.textContent = show(+input.value), oninput(+input.value);
    }), el("label", {}, [el("span", {}, [document.createTextNode(label + ": "), val]), input]);
  }
  var barrierToggle = (value, on) => toggle("Write barrier", [["off", "OFF"], ["dijkstra", "Dijkstra"], ["yuasa", "Yuasa"]], value, on);
  function drawHeap(pic, heap, pos, { highlightNew = [], gone = [], lost = [], onNode } = {}) {
    pic.replaceChildren();
    let defs = svg("defs"), mk = svg("marker", { id: "arrow", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" });
    mk.append(svg("path", { d: "M0 0 L10 5 L0 10 z", fill: "#1d1b16" })), defs.append(mk), pic.append(defs);
    let R = 30, arrow = (x1, y1, x2, y2, cls) => {
      let dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, sx = x1 + dx / len * R, sy = y1 + dy / len * R, ex = x2 - dx / len * (R + 2), ey = y2 - dy / len * (R + 2);
      pic.append(svg("line", { x1: sx, y1: sy, x2: ex, y2: ey, class: "edge " + cls, "marker-end": "url(#arrow)" }));
    };
    for (let id of heap.roots) {
      let p = pos[id];
      p && pic.append(svg("line", { x1: p[0] - 90, y1: p[1], x2: p[0] - R - 2, y2: p[1], class: "edge root", "marker-end": "url(#arrow)" }), svg("text", { x: p[0] - 92, y: p[1] - 8, class: "lbl muted" }, "root"));
    }
    for (let n of heap.nodes.values())
      n.freed || n.refs.forEach((r) => {
        let a = pos[n.id], b = pos[r];
        if (!a || !b) return;
        let isNew = highlightNew.some(([s, t]) => s === n.id && t === r);
        arrow(a[0], a[1], b[0], b[1], heap.get(r)?.freed ? "gone" : isNew ? "new" : "");
      });
    for (let [s, t] of gone) {
      let a = pos[s], b = pos[t];
      a && b && arrow(a[0], a[1], b[0], b[1], "gone");
    }
    for (let n of heap.nodes.values()) {
      let p = pos[n.id];
      if (!p) continue;
      let g = svg("g", { class: `node ${n.freed ? "freed" : n.color}${lost.includes(n.id) ? " lost" : ""}`, "data-node": n.id, role: onNode ? "button" : "img", "aria-label": `${n.id}: ${n.freed ? "freed" : n.color}` });
      g.append(svg("circle", { cx: p[0], cy: p[1], r: R, "stroke-width": 2 }), svg("text", { x: p[0], y: p[1] + 6, "text-anchor": "middle", class: "lbl" }, n.id)), onNode && g.addEventListener("click", () => onNode(n.id)), pic.append(g);
    }
  }
  var diffEdges = (before, after) => {
    let set = (h) => {
      let s = /* @__PURE__ */ new Set();
      for (let n of h.nodes.values()) for (let r of n.refs) s.add(n.id + ">" + r);
      return s;
    }, a = set(before), b = set(after);
    return { added: [...b].filter((e) => !a.has(e)).map((e) => e.split(">")), removed: [...a].filter((e) => !b.has(e)).map((e) => e.split(">")) };
  };
  function timeline(root, build, pos, viewBox = "0 0 640 220") {
    let pic = svg("svg", { viewBox, role: "img", "aria-label": "Heap graph" }), caption = el("div", { class: "caption", "aria-live": "polite" }), readout = el("div", { class: "readout" }), prev = el("button", { type: "button", text: "Back" }), next = el("button", { type: "button", text: "Step" }), reset = el("button", { type: "button", text: "Restart" }), counter = el("span", { class: "toggle-label" }), frames = [], i = 0, result, show = () => {
      let f = frames[i], d = i ? diffEdges(frames[i - 1].heap, f.heap) : { added: [], removed: [] }, last = i === frames.length - 1;
      drawHeap(pic, f.heap, pos, { highlightNew: d.added, gone: d.removed, lost: last ? result.lostLive : [] }), caption.textContent = `${i + 1}. ${f.t}`, counter.textContent = `step ${i + 1} of ${frames.length}`, prev.disabled = i === 0, next.disabled = last;
      let colors = [...f.heap.nodes.values()].map((n) => `${n.id}=${n.freed ? "FREED" : n.color}`).join(" ");
      readout.innerHTML = `${colors}<br>` + (last ? (result.lostLive.length ? `<b>lost live objects: ${result.lostLive.join(", ")}</b>` : '<span class="ok">lost live objects: none</span>') + (result.floating.length ? `, floating garbage: ${result.floating.join(", ")}` : "") : "marking in progress");
    }, load = () => {
      let r = build();
      frames = r.frames, result = r.result, i = 0, show();
    };
    return prev.addEventListener("click", () => {
      i--, show();
    }), next.addEventListener("click", () => {
      i++, show();
    }), reset.addEventListener("click", () => {
      i = 0, show();
    }), root.append(pic, caption, el("div", { class: "stepper" }, [prev, next, reset, counter]), readout), { load, pic };
  }
  var POS2 = { A: [200, 110], B: [420, 110] }, labs = {
    "lost-object"(root) {
      root.append(heapStage({ step: 0 }));
    },
    reachability(root) {
      let pic = svg("svg", { viewBox: "0 0 640 220", role: "img", "aria-label": "Objects X, Y, Z" }), readout = el("div", { class: "readout" }), cycle = !0, z = !1, rootCut = !1, draw = () => {
        let rc = new RefCountHeap().add("X").add("Y");
        z && rc.add("Z"), rc.link("root", "X"), rc.link("X", "Y"), cycle && rc.link("Y", "X"), z && rc.link("Y", "Z"), rootCut && rc.unlink("root", "X");
        let heap = new Heap().add("X", ["Y"]).add("Y", [...cycle ? ["X"] : [], ...z ? ["Z"] : []]);
        z && heap.add("Z", []), rootCut || heap.root("X");
        let reach = heap.reachable();
        for (let n of heap.nodes.values()) n.color = reach.has(n.id) ? BLACK : WHITE;
        drawHeap(pic, heap, { X: [200, 110], Y: [400, 110], Z: [560, 110] });
        let counts = [...rc.count.entries()].map(([k, v]) => `${k}:${rc.freed.includes(k) ? "freed" : v}`).join("  "), leaked = rc.leaked();
        readout.innerHTML = `counting   ${counts}<br>counting frees: ${rc.freed.join(", ") || "nothing"}${leaked.length ? `  <b>leaked: ${leaked.join(", ")}</b>` : ""}<br>reachable  ${[...reach].join(", ") || "nothing"}  → garbage: <span class="ok">${[...heap.nodes.keys()].filter((k) => !reach.has(k)).join(", ") || "nothing"}</span>`;
      };
      root.append(pic, el("div", { class: "controls" }, [
        toggle("Y → X back-pointer (cycle)", [[!0, "On"], [!1, "Off"]], cycle, (v) => {
          cycle = v, draw();
        }),
        toggle("Z held only by Y", [[!1, "No Z"], [!0, "Add Z"]], z, (v) => {
          z = v, draw();
        }),
        toggle("Root variable", [[!1, "Points to X"], [!0, "Set to null"]], rootCut, (v) => {
          rootCut = v, draw();
        }),
        readout
      ])), draw();
    },
    "stop-the-world"(root) {
      let pic = svg("svg", { viewBox: "0 0 640 150", role: "img", "aria-label": "Pause time bar" }), sample = svg("svg", { viewBox: "0 0 640 120", role: "img", "aria-label": "Sample heap of 24 objects" }), readout = el("div", { class: "readout" }), millions = 10, live = 0.5, draw = () => {
        let n = millions * 1e6, mark = stwPause({ liveObjects: n * live, heapObjects: 0 }), swp = stwPause({ liveObjects: 0, heapObjects: n }), total = mark + swp, scale = 560 / Math.max(total, 120);
        pic.replaceChildren(
          svg("rect", { x: 40, y: 30, width: mark * scale, height: 40, class: "bar" }),
          svg("rect", { x: 40 + mark * scale, y: 30, width: swp * scale, height: 40, class: "bar ok" }),
          svg("line", { x1: 40 + 16.7 * scale, y1: 20, x2: 40 + 16.7 * scale, y2: 80, class: "axis", "stroke-width": 2 }),
          svg("text", { x: 44 + 16.7 * scale, y: 100, class: "lbl muted" }, "one 60 Hz frame"),
          svg("text", { x: 40, y: 130, class: "lbl" }, `mark ${mark.toFixed(0)} ms + sweep ${swp.toFixed(0)} ms = ${total.toFixed(0)} ms pause`)
        );
        let h = buildRandomHeap(24, live), m = new Marker(h).start();
        m.finish(), sample.replaceChildren(), [...h.nodes.values()].forEach((o, i) => {
          sample.append(svg("rect", { x: 20 + i % 12 * 50, y: 10 + Math.floor(i / 12) * 50, width: 40, height: 40, class: "cell " + (o.color === BLACK ? "live" : "dead") }));
        });
        let r = sweep(h);
        readout.innerHTML = `${millions} M objects, ${Math.round(live * 100)} % live<br>sample of 24: marked <b>${m.scanned}</b>, swept <b>${r.freed.length}</b>, lost live: <span class="ok">${r.lostLive.length}</span> (the world is stopped: nothing can change under the marker)`;
      };
      root.append(pic, sample, el("div", { class: "controls" }, [
        slider("Heap size, millions of objects", 1, 50, 1, millions, (v) => {
          millions = v, draw();
        }),
        slider("Live fraction", 0.05, 0.95, 0.05, live, (v) => {
          live = v, draw();
        }, (v) => Math.round(v * 100) + " %"),
        readout
      ])), draw();
    },
    "tri-color"(root) {
      let pos = { A: [140, 70], B: [140, 170], C: [360, 120], D: [560, 120] }, heap = new Heap().add("A", ["C"]).add("B", ["C"]).add("C", ["D"]).add("D", []).root("A", "B");
      heap.get("A").color = BLACK, heap.get("B").color = GREY;
      let pic = svg("svg", { viewBox: "0 0 640 240", role: "img", "aria-label": "Editable heap graph" }), readout = el("div", { class: "readout" }), cycle = { white: GREY, grey: BLACK, black: WHITE }, draw = () => {
        drawHeap(pic, heap, pos, { onNode: (id) => {
          heap.get(id).color = cycle[heap.get(id).color], draw();
        } });
        let inv = invariants(heap);
        readout.innerHTML = `strong (no black → white): ${inv.strong ? '<span class="ok">holds</span>' : `<b>broken</b> ${inv.blackToWhite.map((e) => e.join("→")).join(" ")}`}<br>weak (grey path to every such white): ${inv.weak ? '<span class="ok">holds</span>' : `<b>broken</b> ${inv.weakBroken.map((e) => e.join("→")).join(" ")}`}<br>click a node to repaint it`;
      }, edgeBtn = (s, t) => toggle(`${s} → ${t}`, [[!0, "pointer"], [!1, "no pointer"]], heap.get(s).refs.includes(t), (v) => {
        let n = heap.get(s);
        v && !n.refs.includes(t) && n.refs.push(t), v || (n.refs = n.refs.filter((x) => x !== t)), draw();
      });
      root.append(pic, el("div", { class: "controls" }, [edgeBtn("A", "C"), edgeBtn("B", "C"), edgeBtn("C", "D"), readout])), draw();
    },
    dijkstra(root) {
      root.append(heapStage({ step: 0, barrier: "dijkstra", fixedBarrier: !0 })), root.append(el("h3", { text: "Second timeline: store, then un-store" }));
      let box = el("div"), barrier = "dijkstra", t2 = timeline(box, () => insertThenDeleteScenario(barrier), { A: [200, 110], C: [420, 110] });
      root.append(box, el("div", { class: "controls" }, [barrierToggle(barrier, (v) => {
        barrier = v, t2.load();
      })])), t2.load();
    },
    yuasa(root) {
      let barrier = "yuasa", box = el("div"), t2 = timeline(box, () => deleteDuringMarkScenario(barrier), POS2), first = heapStage({ step: 0, barrier, onBarrierChange(value) {
        barrier = value, t2.load();
      } });
      root.append(first, el("h3", { text: "Second timeline: an object dies during marking" }), box), t2.load();
    },
    "card-table"(root) {
      let pic = svg("svg", { viewBox: "0 0 640 230", role: "img", "aria-label": "Old generation cards and young objects" }), readout = el("div", { class: "readout" }), barrierOn = !0, gh, lastResult = null, fresh = () => {
        gh = new GenHeap(128, 64);
        for (let i = 0; i < 8; i++) gh.alloc("O" + i, "old");
        for (let i = 0; i < 4; i++) gh.alloc("Y" + i);
        gh.roots = ["O0", "Y0"], gh.store("Y0", "Y3"), lastResult = null;
      }, draw = () => {
        pic.replaceChildren();
        for (let c = 0; c < 4; c++)
          pic.append(svg("rect", { x: 20 + c * 150, y: 20, width: 140, height: 70, class: "card" + (gh.cards.get(c) ? " dirty" : "") }), svg("text", { x: 24 + c * 150, y: 15, class: "lbl muted" }, `card ${c}${gh.cards.get(c) ? " dirty" : ""}`));
        gh.old.forEach((id, i) => {
          pic.append(svg("circle", { cx: 55 + i * 75 + (i % 2, 0), cy: 55, r: 22, class: "cell live" }), svg("text", { x: 55 + i * 75, y: 61, "text-anchor": "middle", class: "lbl" }, id));
        }), ["Y0", "Y1", "Y2", "Y3"].forEach((id, i) => {
          let alive = gh.young.includes(id);
          pic.append(svg("circle", { cx: 95 + i * 150, cy: 170, r: 22, class: "cell " + (alive ? "" : "dead") }), svg("text", { x: 95 + i * 150, y: 176, "text-anchor": "middle", class: "lbl" }, alive ? id : id + " ✕"));
        });
        for (let [from, tos] of gh.refs) for (let to of tos) {
          let fi = gh.old.indexOf(from), ti = +to.slice(1);
          fi >= 0 && to[0] === "Y" && pic.append(svg("line", { x1: 55 + fi * 75, y1: 77, x2: 95 + ti * 150, y2: 148, class: "edge" + (barrierOn ? "" : " gone") }));
        }
        pic.append(svg("text", { x: 20, y: 215, class: "lbl muted" }, "old gen: 2 objects per 128-byte card"), svg("text", { x: 440, y: 215, class: "lbl muted" }, "young gen"));
        let stores = [...gh.refs].filter(([f]) => f[0] === "O").flatMap(([f, t]) => t.map((x) => `${f}→${x}`)).join(" ") || "none";
        readout.innerHTML = `old → young stores: ${stores}<br>dirty cards: <b>${gh.dirtyCards().join(", ") || "none"}</b><br>` + (lastResult ? `minor collection scanned <b>${lastResult.scannedOld}</b> old objects, skipped ${lastResult.skippedOld}; freed ${lastResult.freed.join(", ") || "nothing"}; ${lastResult.lostLive.length ? `<b>lost live: ${lastResult.lostLive.join(", ")}</b>` : '<span class="ok">lost live: none</span>'}` : "no minor collection yet");
      }, store = (from, to) => {
        gh.store(from, to), barrierOn || gh.cards.clear(), draw();
      }, b = (text, fn) => {
        let btn = el("button", { type: "button", text });
        return btn.addEventListener("click", fn), btn;
      };
      root.append(pic, el("div", { class: "controls" }, [
        toggle("Card-marking barrier", [[!0, "On"], [!1, "Off"]], barrierOn, (v) => {
          barrierOn = v, fresh(), draw();
        }),
        el("div", { class: "stepper" }, [b("Store O3 → Y1", () => store("O3", "Y1")), b("Store O6 → Y2", () => store("O6", "Y2")), b("Run minor collection", () => {
          lastResult = gh.minorCollect(), draw();
        }), b("Reset heap", () => {
          fresh(), draw();
        })]),
        readout
      ])), fresh(), draw();
    },
    copying(root) {
      let pic = svg("svg", { viewBox: "0 0 640 215", role: "img", "aria-label": "From-space and to-space" }), caption = el("div", { class: "caption", "aria-live": "polite" }), readout = el("div", { class: "readout" }), secondRoot = !1, garbage = !1, step2 = 0, run, build = () => {
        let h = new Heap().add("A", ["B", "B"]);
        garbage && h.add("G1", []).add("G2", ["G1"]), h.add("B", []).add("D", []).root("A"), secondRoot && h.root("B"), run = { heap: h, ...copyCollect(h) }, step2 = 0;
      }, draw = () => {
        pic.replaceChildren();
        let ids = [...run.heap.nodes.keys()], done = run.trace.slice(0, step2), copied = new Set(done.filter((t2) => t2.op === "copy").map((t2) => t2.id));
        ids.forEach((id, i) => {
          let reach = run.heap.reachable().has(id);
          pic.append(svg("rect", { x: 20 + i * 105, y: 30, width: 95, height: 40, class: "cell " + (copied.has(id) ? "copied" : reach ? "live" : "dead") }), svg("text", { x: 67 + i * 105, y: 57, "text-anchor": "middle", class: "lbl" }, copied.has(id) ? `${id}→@${run.forward.get(id)}` : id));
        }), pic.append(svg("text", { x: 20, y: 22, class: "lbl muted" }, "from-space"), svg("text", { x: 20, y: 112, class: "lbl muted" }, "to-space")), [...copied].forEach((id, i) => pic.append(svg("rect", { x: 20 + i * 105, y: 120, width: 95, height: 40, class: "cell live" }), svg("text", { x: 67 + i * 105, y: 147, "text-anchor": "middle", class: "lbl" }, `${id}@${run.forward.get(id)}`)));
        let scanned = done.filter((t2) => t2.op === "scan").length;
        pic.append(svg("text", { x: 20 + scanned * 105, y: 185, class: "lbl" }, "↑ scan"), svg("text", { x: 20 + copied.size * 105, y: 208, class: "lbl muted" }, "↑ alloc"));
        let t = run.trace[step2 - 1];
        caption.textContent = step2 === 0 ? "Press Step. Roots are copied first." : t.op === "copy" ? `copy ${t.id} to address ${t.to}, leave a forwarding pointer behind` : t.op === "forward" ? `${t.id} already copied: read its forwarding pointer (${t.to}), copy nothing` : `scan ${t.id}: fix up its pointers through the forwarding table`;
        let finished = step2 === run.trace.length;
        readout.innerHTML = `steps ${step2}/${run.trace.length}; copies ${done.filter((t2) => t2.op === "copy").length}, forwards ${done.filter((t2) => t2.op === "forward").length}<br>` + (finished ? `bytes copied <b>${run.bytesCopied}</b>, never copied (garbage): ${run.freed.join(", ") || "none"}; holes before: ${run.holesBefore} bytes, after: <span class="ok">0</span>` : "A's two slots → " + (finished ? "" : run.toSpace[0]?.refs.join(", "))), next.disabled = finished;
      }, next = el("button", { type: "button", text: "Step" });
      next.addEventListener("click", () => {
        step2++, draw();
      });
      let reset = el("button", { type: "button", text: "Restart" });
      reset.addEventListener("click", () => {
        build(), draw();
      }), root.append(pic, caption, el("div", { class: "stepper" }, [next, reset]), el("div", { class: "controls" }, [
        toggle("Second root → B", [[!1, "Off"], [!0, "On"]], secondRoot, (v) => {
          secondRoot = v, build(), draw();
        }),
        toggle("Garbage between A and B", [[!1, "Off"], [!0, "On"]], garbage, (v) => {
          garbage = v, build(), draw();
        }),
        readout
      ])), build(), draw();
    },
    capstone(root) {
      let pic = svg("svg", { viewBox: "0 0 640 330", role: "img", "aria-label": "Final heap after sweep" }), readout = el("div", { class: "readout" }), barrier = "off", budget = 0.1, seed = 7, draw = () => {
        let r = stress({ barrier, pauseBudgetMs: budget, seed }), pos = {};
        [...r.heap.nodes.keys()].forEach((id, i) => {
          pos[id] = [120 + i % 8 * 70, 40 + Math.floor(i / 8) * 65];
        }), drawHeap(pic, r.heap, pos, { lost: r.lostLive }), readout.innerHTML = `barrier <b>${barrier}</b>, pause budget ${budget} ms, seed ${seed}<br>lost live objects: ${r.lostLive.length ? `<b>${r.lostLive.length}</b> (${r.lostLive.join(", ")})` : '<span class="ok">0</span>'}<br>floating garbage: ${r.floating.length}, freed: ${r.freed}, longest pause <b>${r.maxPauseMs.toFixed(2)} ms</b>, hostile turns ${r.dangerousWrites}<br>after last write: strong ${r.invariants.strong ? "held" : "<b>broken</b>"}, weak ${r.invariants.weak ? "held" : "<b>broken</b>"}`;
      };
      root.append(pic, el("div", { class: "controls" }, [
        barrierToggle(barrier, (v) => {
          barrier = v, draw();
        }),
        slider("Pause budget, ms", 0.05, 2, 0.05, budget, (v) => {
          budget = v, draw();
        }, (v) => v.toFixed(2)),
        slider("Mutator seed", 1, 40, 1, seed, (v) => {
          seed = v, draw();
        }),
        readout
      ])), draw();
    }
  };
  function workedDiagram(id) {
    let pic = svg("svg", { viewBox: "0 0 640 155", role: "img", "aria-label": `Worked example diagram for ${id}` });
    return id === "lost-object" ? pic.append(
      svg("text", { x: 18, y: 24, class: "lbl" }, "Two-Move Lost Object Bug: A.ref = C then B.ref = null"),
      svg("circle", { cx: 80, cy: 78, r: 24, fill: "#1d1b16", stroke: "#1d1b16", "stroke-width": 2 }),
      svg("text", { x: 80, y: 84, "text-anchor": "middle", class: "lbl", fill: "#fff" }, "A"),
      svg("circle", { cx: 260, cy: 78, r: 24, fill: "#9a948a", stroke: "#1d1b16", "stroke-width": 2 }),
      svg("text", { x: 260, y: 84, "text-anchor": "middle", class: "lbl" }, "B"),
      svg("circle", { cx: 450, cy: 78, r: 24, fill: "#fff", stroke: "#8a1c1c", "stroke-width": 2.5, "stroke-dasharray": "4 3" }),
      svg("text", { x: 450, y: 84, "text-anchor": "middle", class: "lbl bad" }, "C"),
      svg("path", { d: "M 98 58 Q 265 18 432 58", fill: "none", stroke: "#1a6b2f", "stroke-width": 2.5 }),
      svg("text", { x: 265, y: 34, "text-anchor": "middle", class: "lbl ok" }, "1. A.ref = C (new)"),
      svg("line", { x1: 284, y1: 78, x2: 424, y2: 78, stroke: "#8a1c1c", "stroke-width": 2, "stroke-dasharray": "5 4" }),
      svg("text", { x: 354, y: 98, "text-anchor": "middle", class: "lbl bad" }, "2. B.ref = null (cut)"),
      svg("text", { x: 18, y: 138, class: "lbl muted" }, "Barrier OFF: Black A is never re-scanned; C stays White and gets swept!")
    ) : id === "reachability" ? pic.append(
      svg("text", { x: 18, y: 24, class: "lbl" }, "Cycle X <-> Y After root = null"),
      svg("rect", { x: 18, y: 42, width: 284, height: 88, rx: 6, fill: "#fdf2f2", stroke: "#8a1c1c" }),
      svg("text", { x: 32, y: 66, class: "lbl bad" }, "Reference Counting: LEAKED"),
      svg("text", { x: 32, y: 90, class: "lbl mono" }, "X.count = 1 (from Y)"),
      svg("text", { x: 32, y: 112, class: "lbl mono" }, "Y.count = 1 (from X) -> 0 freed"),
      svg("rect", { x: 332, y: 42, width: 290, height: 88, rx: 6, fill: "#eef6ef", stroke: "#1a6b2f" }),
      svg("text", { x: 346, y: 66, class: "lbl ok" }, "Reachability: BOTH FREED"),
      svg("text", { x: 346, y: 90, class: "lbl mono" }, "Trace from roots = {}"),
      svg("text", { x: 346, y: 112, class: "lbl ok" }, "Neither visited -> reclaimed")
    ) : id === "stop-the-world" ? pic.append(
      svg("text", { x: 18, y: 24, class: "lbl" }, "10M Objects: 10% Live (70 ms) vs. 90% Live (230 ms)"),
      svg("text", { x: 18, y: 58, class: "lbl muted" }, "10% live:"),
      svg("rect", { x: 110, y: 42, width: 42, height: 24, fill: "#8a1c1c" }),
      svg("rect", { x: 152, y: 42, width: 105, height: 24, fill: "#1a6b2f" }),
      svg("text", { x: 268, y: 60, class: "lbl mono" }, "20ms mark + 50ms sweep = 70ms"),
      svg("text", { x: 18, y: 102, class: "lbl muted" }, "90% live:"),
      svg("rect", { x: 110, y: 86, width: 378, height: 24, fill: "#8a1c1c" }),
      svg("rect", { x: 488, y: 86, width: 105, height: 24, fill: "#1a6b2f" }),
      svg("text", { x: 110, y: 134, class: "lbl bad" }, "180ms mark + 50ms sweep = 230ms (~3.3x slower!)")
    ) : id === "tri-color" ? pic.append(
      svg("text", { x: 18, y: 24, class: "lbl" }, "Strong vs. Weak Tri-Color Invariants"),
      svg("rect", { x: 18, y: 42, width: 290, height: 90, rx: 6, fill: "#fdf2f2", stroke: "#8a1c1c" }),
      svg("text", { x: 32, y: 66, class: "lbl bad" }, "Strong: NO Black -> White"),
      svg("text", { x: 32, y: 90, class: "lbl mono" }, "A (Black) -> C (White)"),
      svg("text", { x: 32, y: 114, class: "lbl bad" }, "Status: BROKEN"),
      svg("rect", { x: 332, y: 42, width: 290, height: 90, rx: 6, fill: "#eef6ef", stroke: "#1a6b2f" }),
      svg("text", { x: 346, y: 66, class: "lbl ok" }, "Weak: Grey -> ... -> White exists"),
      svg("text", { x: 346, y: 90, class: "lbl mono" }, "B (Grey) -> C (White)"),
      svg("text", { x: 346, y: 114, class: "lbl ok" }, "Status: HOLDS (until B->C cut)")
    ) : id === "dijkstra" ? pic.append(
      svg("text", { x: 18, y: 24, class: "lbl" }, "Dijkstra Barrier: Store Shades Target Grey -> Un-store Leaves Floating Garbage"),
      svg("rect", { x: 18, y: 42, width: 186, height: 60, rx: 6, fill: "#eef6ef", stroke: "#1a6b2f" }),
      svg("text", { x: 111, y: 66, "text-anchor": "middle", class: "lbl mono" }, "1. A.ref = C"),
      svg("text", { x: 111, y: 88, "text-anchor": "middle", class: "lbl ok" }, "Barrier: C = GREY"),
      svg("line", { x1: 204, y1: 72, x2: 234, y2: 72, stroke: "#1d1b16", "stroke-width": 2 }),
      svg("rect", { x: 236, y: 42, width: 186, height: 60, rx: 6, fill: "#fff", stroke: "#b45309" }),
      svg("text", { x: 329, y: 66, "text-anchor": "middle", class: "lbl mono" }, "2. A.ref = null"),
      svg("text", { x: 329, y: 88, "text-anchor": "middle", class: "lbl muted" }, "C stays GREY"),
      svg("line", { x1: 422, y1: 72, x2: 452, y2: 72, stroke: "#1d1b16", "stroke-width": 2 }),
      svg("rect", { x: 454, y: 42, width: 168, height: 60, rx: 6, fill: "#fef3c7", stroke: "#b45309" }),
      svg("text", { x: 538, y: 66, "text-anchor": "middle", class: "lbl" }, "3. Sweep"),
      svg("text", { x: 538, y: 88, "text-anchor": "middle", class: "lbl muted" }, "Floating garbage"),
      svg("text", { x: 18, y: 134, class: "lbl muted" }, "C survives this cycle and is freed cleanly on the very next cycle.")
    ) : id === "yuasa" ? pic.append(
      svg("text", { x: 18, y: 24, class: "lbl" }, "Yuasa SATB Barrier: Shades Old Overwritten Slot on Delete"),
      svg("rect", { x: 18, y: 42, width: 288, height: 84, rx: 6, fill: "#eef4ff", stroke: "#1d4ed8" }),
      svg("text", { x: 32, y: 66, class: "lbl cobalt" }, "Yuasa: A.ref = null"),
      svg("text", { x: 32, y: 90, class: "lbl mono" }, "old = B (White) -> B = GREY"),
      svg("text", { x: 32, y: 112, class: "lbl ok" }, "Kept this cycle (snapshot)"),
      svg("rect", { x: 332, y: 42, width: 290, height: 84, rx: 6, fill: "#fff", stroke: "#9a948a" }),
      svg("text", { x: 346, y: 66, class: "lbl" }, "Dijkstra: A.ref = null"),
      svg("text", { x: 346, y: 90, class: "lbl mono" }, "target = null (nothing to shade)"),
      svg("text", { x: 346, y: 112, class: "lbl muted" }, "Dead B freed immediately")
    ) : id === "card-table" ? pic.append(
      svg("text", { x: 18, y: 24, class: "lbl" }, "512-Byte Cards: 3 Dirty Cards = At Most 24 of 10,000 Old Objects Scanned"),
      svg("rect", { x: 18, y: 42, width: 136, height: 58, rx: 4, fill: "#fff", stroke: "#1d1b16" }),
      svg("text", { x: 86, y: 66, "text-anchor": "middle", class: "lbl muted" }, "Card 0: Clean"),
      svg("text", { x: 86, y: 86, "text-anchor": "middle", class: "lbl ok" }, "SKIPPED"),
      svg("rect", { x: 172, y: 42, width: 136, height: 58, rx: 4, fill: "#f6e6e6", stroke: "#8a1c1c", "stroke-width": 2 }),
      svg("text", { x: 240, y: 66, "text-anchor": "middle", class: "lbl bad" }, "Card 1: DIRTY"),
      svg("text", { x: 240, y: 86, "text-anchor": "middle", class: "lbl mono" }, "8 objs scanned"),
      svg("rect", { x: 326, y: 42, width: 136, height: 58, rx: 4, fill: "#fff", stroke: "#1d1b16" }),
      svg("text", { x: 394, y: 66, "text-anchor": "middle", class: "lbl muted" }, "Card 2: Clean"),
      svg("text", { x: 394, y: 86, "text-anchor": "middle", class: "lbl ok" }, "SKIPPED"),
      svg("rect", { x: 480, y: 42, width: 142, height: 58, rx: 4, fill: "#f6e6e6", stroke: "#8a1c1c", "stroke-width": 2 }),
      svg("text", { x: 551, y: 66, "text-anchor": "middle", class: "lbl bad" }, "Card 3: DIRTY"),
      svg("text", { x: 551, y: 86, "text-anchor": "middle", class: "lbl mono" }, "8 objs scanned"),
      svg("text", { x: 18, y: 132, class: "lbl muted" }, "addr(src) >> 9 finds the 512-byte card in 1 bitshift instruction.")
    ) : id === "copying" ? pic.append(
      svg("text", { x: 18, y: 24, class: "lbl" }, "Forwarding Pointer: A[B, B] Copies 32-Byte B Once"),
      svg("rect", { x: 18, y: 42, width: 274, height: 74, rx: 6, fill: "#fff", stroke: "#1d1b16" }),
      svg("text", { x: 32, y: 66, class: "lbl" }, "From-space (with garbage)"),
      svg("text", { x: 32, y: 92, class: "lbl mono" }, "[A] [G1] [B->@32] [D]"),
      svg("line", { x1: 292, y1: 79, x2: 338, y2: 79, stroke: "#1a6b2f", "stroke-width": 2.5 }),
      svg("rect", { x: 340, y: 42, width: 282, height: 74, rx: 6, fill: "#eef6ef", stroke: "#1a6b2f" }),
      svg("text", { x: 354, y: 66, class: "lbl ok" }, "To-space (compacted, 0 holes)"),
      svg("text", { x: 354, y: 92, class: "lbl mono" }, "[A@0: 32,32] [B@32]"),
      svg("text", { x: 18, y: 142, class: "lbl muted" }, "64 live bytes copied; G1 and D are never even touched.")
    ) : pic.append(
      svg("text", { x: 18, y: 24, class: "lbl" }, "Pause Budget (0.1 ms = 2 objs/slice) vs. Barrier Safety"),
      svg("rect", { x: 18, y: 42, width: 290, height: 84, rx: 6, fill: "#fdf2f2", stroke: "#8a1c1c" }),
      svg("text", { x: 32, y: 66, class: "lbl bad" }, "0.1 ms + Barrier OFF"),
      svg("text", { x: 32, y: 90, class: "lbl mono" }, "20+ hostile mutator turns"),
      svg("text", { x: 32, y: 112, class: "lbl bad" }, "Live objects LOST every seed"),
      svg("rect", { x: 332, y: 42, width: 290, height: 84, rx: 6, fill: "#eef6ef", stroke: "#1a6b2f" }),
      svg("text", { x: 346, y: 66, class: "lbl ok" }, "0.1 ms + Dijkstra / Yuasa"),
      svg("text", { x: 346, y: 90, class: "lbl mono" }, "Max pause 0.10 ms"),
      svg("text", { x: 346, y: 112, class: "lbl ok" }, "0 lost objects across 40 seeds")
    ), pic;
  }
  var main = document.getElementById("main"), nav = document.getElementById("nav"), initialIdx = location.hash === "" || location.hash === "#start-here" ? -1 : lessons.findIndex((l) => "#" + l.id === location.hash), current = initialIdx >= 0 ? initialIdx : -1;
  function quiz(p, kind) {
    let box = el("div", { class: "predict" }, [el("div", { class: "q", html: p.q })]), reveal = el("div", { class: "reveal", html: p.reveal || p.why, hidden: "" }), opts = el("div", { class: "options" }), buttons = p.options.map((o, i) => {
      let btn = el("button", { type: "button", html: o, "data-quiz": kind });
      return btn.addEventListener("click", () => {
        buttons.forEach((x, j) => x.setAttribute("data-state", j === p.answer ? "right" : j === i ? "wrong" : "none")), reveal.removeAttribute("hidden");
      }), btn;
    });
    return opts.append(...buttons), box.append(opts, reveal), box;
  }
  function step(label, ...children) {
    return el("section", { class: "step" }, [el("span", { class: "label", text: label }), ...children]);
  }
  function renderNav() {
    let startBtn = el("button", {
      type: "button",
      text: startHere.navLabel,
      "aria-current": String(current === -1),
      onclick: () => {
        current = -1, render(), window.scrollTo(0, 0);
      }
    }), lessonBtns = lessons.map((x, i) => el("button", {
      type: "button",
      text: x.navLabel,
      "aria-label": x.title,
      "aria-current": String(i === current),
      onclick: () => {
        current = i, render(), window.scrollTo(0, 0);
      }
    }));
    nav.replaceChildren(startBtn, ...lessonBtns);
  }
  function renderStartHere() {
    isSideHash(location.hash) || history.replaceState(null, "", "#start-here");
    let archSvg = svg("svg", { viewBox: "0 0 640 150", role: "img", "aria-label": "Application thread, write barrier, and concurrent tri-color garbage collector" });
    archSvg.append(
      svg("rect", { x: 16, y: 24, width: 174, height: 80, rx: 6, fill: "#fff", stroke: "#1d1b16", "stroke-width": 2 }),
      svg("text", { x: 103, y: 56, "text-anchor": "middle", class: "lbl" }, "Your App (60 fps)"),
      svg("text", { x: 103, y: 80, "text-anchor": "middle", class: "lbl muted" }, "updates pointers"),
      svg("line", { x1: 190, y1: 64, x2: 226, y2: 64, stroke: "#1d1b16", "stroke-width": 2 }),
      svg("rect", { x: 228, y: 24, width: 166, height: 80, rx: 6, fill: "#eef4ff", stroke: "#1d4ed8", "stroke-width": 2 }),
      svg("text", { x: 311, y: 56, "text-anchor": "middle", class: "lbl cobalt" }, "Write Barrier"),
      svg("text", { x: 311, y: 80, "text-anchor": "middle", class: "lbl muted" }, "2-line color guard"),
      svg("line", { x1: 394, y1: 64, x2: 430, y2: 64, stroke: "#1a6b2f", "stroke-width": 2 }),
      svg("rect", { x: 432, y: 24, width: 192, height: 80, rx: 6, fill: "#eef6ef", stroke: "#1a6b2f", "stroke-width": 2 }),
      svg("text", { x: 528, y: 56, "text-anchor": "middle", class: "lbl ok" }, "Background GC"),
      svg("text", { x: 528, y: 80, "text-anchor": "middle", class: "lbl muted" }, "White / Grey / Black"),
      svg("text", { x: 18, y: 136, class: "lbl muted" }, "Used in Go, Java (G1/ZGC), JavaScript (V8), and C# so memory frees without freezing apps.")
    );
    let part1 = el("section", { class: "primer-section" }, [
      el("span", { class: "primer-kicker", text: "Part 1 · What Is This System & Where Does It Run?" }),
      el("h3", { text: "What a Concurrent Garbage Collector Actually Does" }),
      el("p", { html: "When you write code in <strong>Go</strong>, <strong>Java</strong>, <strong>JavaScript (V8)</strong>, or <strong>C#</strong>, your app constantly creates temporary objects in memory—JSON payloads, UI nodes, request buffers—and drops them moments later. A <strong>garbage collector (GC)</strong> finds objects your code can no longer reach and frees their RAM automatically." }),
      el("p", { html: "A simple collector freezes your entire app (<strong>Stop-the-World</strong>) while scanning memory. On a live web server or 60 fps game, freezing for hundreds of milliseconds stalls user requests and drops frames. A <strong>concurrent</strong> collector marks unused memory in the background <em>while</em> your app keeps changing pointers—using a three-color tracker and tiny <strong>write barriers</strong> so it never deletes live objects." }),
      archSvg
    ]), mode = "stw", liveMillions = 25, pauseSvg = svg("svg", { viewBox: "0 0 640 155", role: "img", "aria-label": "Stop-the-World freeze vs Concurrent collector frame timeline" }), pauseVerdict = el("div", { class: "verdict-box" }), drawPause = () => {
      let stwMs = Math.round(liveMillions * 20 + liveMillions / 0.8 * 5), framesDropped = Math.max(1, Math.round(stwMs / 16.7));
      if (pauseSvg.replaceChildren(), pauseSvg.append(
        svg("text", { x: 20, y: 24, class: "lbl" }, mode === "stw" ? `Stop-the-World Pause at ${liveMillions}M Live Objects: ${stwMs} ms Freeze` : `Concurrent Collector at ${liveMillions}M Live Objects: < 1 ms Slices`)
      ), mode === "stw") {
        let freezeW = Math.min(460, Math.max(90, Math.round(stwMs / 1200 * 460)));
        pauseSvg.append(
          svg("rect", { x: 20, y: 42, width: 60, height: 38, rx: 4, fill: "#eef6ef", stroke: "#1a6b2f" }),
          svg("text", { x: 50, y: 66, "text-anchor": "middle", class: "lbl ok" }, "Run"),
          svg("rect", { x: 84, y: 42, width: freezeW, height: 38, rx: 4, fill: "#f6e6e6", stroke: "#8a1c1c", "stroke-width": 2 }),
          svg("text", { x: 84 + freezeW / 2, y: 66, "text-anchor": "middle", class: "lbl bad" }, "FROZEN"),
          svg("text", { x: 20, y: 108, class: "lbl bad" }, `Stalled ${stwMs} ms (${framesDropped} video frames dropped) while marking & sweeping finish.`)
        ), pauseVerdict.className = "verdict-box danger", pauseVerdict.innerHTML = `<strong>APP STALLED (${stwMs} ms):</strong> Tracing <b>${liveMillions}M</b> live objects (~20 ns each) freezes the app for <b>${framesDropped}</b> consecutive 60 fps frames. Users see stutter and timed-out requests.`;
      } else {
        for (let k = 0; k < 10; k++) {
          let x = 20 + k * 60;
          pauseSvg.append(
            svg("rect", { x, y: 42, width: 48, height: 38, rx: 4, fill: "#eef6ef", stroke: "#1a6b2f" }),
            svg("text", { x: x + 24, y: 66, "text-anchor": "middle", class: "lbl ok" }, "16ms"),
            svg("rect", { x: x + 49, y: 42, width: 7, height: 38, rx: 2, fill: "#1d4ed8" })
          );
        }
        pauseSvg.append(
          svg("text", { x: 20, y: 112, class: "lbl ok" }, "Tiny < 1 ms GC slices + write barriers keep every 16.7 ms frame smooth.")
        ), pauseVerdict.className = "verdict-box safe", pauseVerdict.innerHTML = "<strong>SMOOTH 60 FPS (< 1 ms pauses):</strong> Background marking runs alongside your app in tiny slices. Write barriers add ~2 instructions on pointer updates so live objects are never lost.";
      }
    }, part2 = el("section", { class: "primer-section" }, [
      el("span", { class: "primer-kicker", text: "Part 2 · Why Anyone Cares (Interactive Pause Visualizer)" }),
      el("h3", { text: "Stop-the-World Pause Freeze vs. Concurrent Background Collector" }),
      el("div", { class: "controls" }, [
        toggle("Collector Strategy", [["stw", "Stop-the-World (Freezes App)"], ["concurrent", "Concurrent + Write Barrier (Smooth)"]], mode, (v) => {
          mode = v, drawPause();
        }),
        slider("Live Objects Kept in Memory (millions)", 5, 50, 5, liveMillions, (v) => {
          liveMillions = v, drawPause();
        }, (v) => `${v}M`)
      ]),
      pauseSvg,
      pauseVerdict
    ]);
    drawPause();
    let part3 = el("section", { class: "primer-section" }, [
      el("span", { class: "primer-kicker", text: "Part 3 · Plain-English Visual Glossary" }),
      el("h3", { text: "The 4 Building Blocks of Modern Garbage Collection" }),
      el("div", { class: "primer-grid" }, startHere.glossary.map(
        (g) => el("div", { class: `primer-card ${g.cls}`, html: `<strong>${g.title}</strong>${g.desc}` })
      ))
    ]), part4 = el("section", { class: "primer-section" }, [
      el("span", { class: "primer-kicker", text: "Your 9-Lesson Roadmap" }),
      el("h3", { text: "What You Will Build Across Three Acts" }),
      el("div", { class: "primer-grid three" }, startHere.acts.map(
        (a) => el("div", { class: "primer-card info", html: `<strong>${a.kicker}</strong><p><b>${a.title}</b></p><p>${a.desc}</p>` })
      )),
      el("div", { class: "cta-row" }, [
        el("button", {
          type: "button",
          class: "cta-btn",
          text: "Start Lesson 1: Lose a Live Box →",
          onclick: () => {
            current = 0, render(), window.scrollTo(0, 0);
          }
        })
      ])
    ]);
    main.replaceChildren(el("article", {}, [
      el("span", { class: "act-kicker", text: "Start Here · 3-Minute Visual Primer" }),
      el("h2", { text: startHere.title }),
      heapStage(),
      part1,
      part2,
      part3,
      part4
    ]));
  }
  function renderLesson() {
    let l = lessons[current];
    history.replaceState(null, "", "#" + l.id);
    let labRoot = el("div", { class: "lab" }), workedCard = el("div", { class: "worked-card" }, [
      workedDiagram(l.id),
      el("div", { class: "worked-title", text: l.worked.title }),
      el("ol", { class: "worked-steps" }, l.worked.steps.map((s) => el("li", { html: s }))),
      el("div", { class: "worked-result", html: `<strong>Result:</strong> ${l.worked.result}` })
    ]), tryBox = el("div", { class: "try-box" }, [
      el("h3", { text: "Try This 20-Second Experiment" }),
      el("ol", { class: "try-steps" }, l.labSteps.map((s) => el("li", { html: s })))
    ]), codeWalk = el("ul", { class: "code-walkthrough" }, l.codeWalkthrough.map(
      (w) => el("li", { html: `<code>${w.line}</code> — ${w.note}` })
    )), takeawayBox = el("div", { class: "takeaway-box" }, [
      el("h3", { text: "Key Takeaway & Next Up" }),
      el("p", { text: l.takeaway.summary }),
      el("p", { html: `<strong>Next:</strong> ${l.takeaway.next}` })
    ]), art = el("article", {}, [
      el("span", { class: "act-kicker", text: l.act }),
      el("h2", { text: l.title }),
      el("p", { class: "lesson-subtitle", text: l.subtitle }),
      step("1 · The Big Idea", el("div", { class: "teach-prose", html: l.hook + l.teach })),
      step("2 · Worked Step-by-Step Example", workedCard),
      step("3 · Hands-On Lab: See It Live", tryBox, el("p", { html: l.labIntro }), labRoot),
      step("4 · Check Your Understanding", quiz(l.predict, "predict")),
      step("5 · The Code That Matters", el("pre", { text: l.code.join(`
`) }), ...l.codeNote ? [el("p", { class: "note", html: l.codeNote })] : [], codeWalk, el("p", { class: "note", html: l.flip })),
      step("6 · Apply It to a Fresh Case", quiz(l.transfer, "transfer"), takeawayBox),
      el("div", { class: "pager" }, [
        el("button", { type: "button", text: current === 0 ? "← Back to Start Here" : "← Previous lesson", onclick: () => {
          current--, render(), window.scrollTo(0, 0);
        } }),
        el("button", { type: "button", text: "Next lesson →", ...current === lessons.length - 1 ? { disabled: "" } : {}, onclick: () => {
          current++, render(), window.scrollTo(0, 0);
        } })
      ])
    ]);
    main.replaceChildren(art), labs[l.lab](labRoot);
  }
  function render() {
    activeHeapStage?.destroy(), activeHeapStage = null, renderNav(), current === -1 ? renderStartHere() : renderLesson(), syncBookView(current !== -1);
  }
  render();
  isSideHash(location.hash) && showSideTarget();
  function onBookHashChange() {
    if (isSideHash(location.hash)) {
      syncBookView(!1), showSideTarget();
      return;
    }
    current = lessons.findIndex((l) => "#" + l.id === location.hash), render(), window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", onBookHashChange);
  function isSideHash(hash) {
    return /^#(explorer|studio|rung-[1-5])$/.test(hash);
  }
  function setBookView(side, inLesson) {
    let sideEl = document.getElementById("explorer") || document.getElementById("studio");
    if (sideEl) {
      sideEl.hidden = !side;
      for (let node of document.querySelectorAll("[data-book-chapter]")) node.hidden = side;
      document.body.classList.toggle("in-lesson", !side && inLesson);
    }
  }
  function buildChapterMenu(navEl) {
    document.getElementById("chapter-menu")?.remove();
    let buttons = [...navEl.querySelectorAll("button")];
    if (!buttons.length) return;
    let active = buttons.find((b) => b.getAttribute("aria-current") === "true") || buttons[0], menu = document.createElement("details");
    menu.id = "chapter-menu", menu.className = "chapter-menu", menu.setAttribute("data-book-chapter", "");
    let summary = document.createElement("summary");
    summary.textContent = active.textContent + " ▾";
    let list = document.createElement("div");
    list.className = "chapter-menu-list";
    for (let b of buttons) list.append(chapterMenuItem(menu, b));
    menu.append(summary, list), navEl.before(menu);
  }
  function chapterMenuItem(menu, original) {
    let item = document.createElement("button");
    return item.type = "button", item.textContent = original.textContent, item.setAttribute("aria-current", original.getAttribute("aria-current") || "false"), item.addEventListener("click", () => {
      menu.open = !1, original.click();
    }), item;
  }
  function syncBookView(inLesson) {
    setBookView(isSideHash(location.hash), inLesson), buildChapterMenu(nav);
  }
  function showSideTarget() {
    let target = document.getElementById(location.hash.slice(1));
    target && target.scrollIntoView();
  }
})();
