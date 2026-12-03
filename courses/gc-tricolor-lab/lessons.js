// lessons.js — the nine lessons. Each one: hook -> predict -> lab -> code -> flip -> transfer.
// Keep every code line at or under 44 characters so a 390 px phone shows it whole.
export const lessons = [
  {
    id: 'lost-object',
    title: '1. Why concurrent marking frees live objects',
    hook: `<p>A program keeps objects on the <b>heap</b>, the memory it allocates at run time. A <b>garbage collector</b> finds objects the program can no longer reach and frees their memory. The program itself, while the collector runs, is called the <b>mutator</b>: it mutates the heap.</p>
<p>Three objects: <b>A</b> points to <b>B</b>, <b>B</b> points to <b>C</b>. <b>A</b> is a <b>root</b>: a pointer the program holds directly, in a variable. The collector paints each object <b>black</b> once it has looked at its pointers, <b>grey</b> when it is queued to look, <b>white</b> when untouched. It never revisits black.</p>
<p>The collector has painted A black and B grey. Now the mutator runs two stores: <code>A.ref = C</code> and <code>B.ref = null</code>.</p>`,
    predict: {
      q: 'The collector resumes, scans B, finds no pointers, and then the <i>sweep</i> frees every object still white. What happens to C?',
      options: ['C is marked through A, survives', 'C is freed while A still points to it', 'C is freed, but A was updated to null first'],
      answer: 1,
      reveal: 'A is black, so the collector never looks at A again and never sees A.ref = C. B was the only other path to C, and it is gone. C stays white and the sweep frees it. A now holds a pointer into freed memory: the next read of A.ref is a use-after-free: it reads memory that may already hold a different object.',
    },
    lab: 'lost-object',
    labIntro: 'Step the timeline. Then switch the barrier to Dijkstra or Yuasa (the two barriers lessons 5 and 6 build) and step again. Watch which store <b>shades</b> C: paints it grey, so the collector will still scan it.',
    code: [
      'store(src, slot, target):',
      '  // the mutator, with no barrier:',
      '  src.refs[slot] = target',
      '  // A is black. Nobody checks.',
    ],
    codeNote: 'A <b>write barrier</b> is a few extra instructions the runtime runs on every pointer store while marking. <code>src.refs</code> is the list of pointer slots in object <code>src</code>; <code>A.ref</code> is the single slot of A, so <code>A.ref = C</code> replaces its pointer to B. With the barrier off, the store above is all that happens.',
    flip: 'Switch to <b>Dijkstra</b>: the store <code>A.ref = C</code> shades C grey, so C is scanned and survives. Switch to <b>Yuasa</b>: the store <code>B.ref = null</code> shades the overwritten C grey. Same rescue, triggered by the other store.',
    transfer: {
      q: 'Held-out case: A black, B grey, C white, barrier off. The mutator runs only A.ref = C and leaves B.ref = C in place. After sweep?',
      options: ['C freed: A is black', 'C survives: B is grey and still points to it', 'Both B and C freed'],
      answer: 1,
      why: 'The bug needs both moves. A black-to-white pointer alone is safe as long as some grey object still reaches the white one. Deleting that grey path is the second half of the bug.',
    },
  },
  {
    id: 'reachability',
    title: '2. Reachability versus reference counting',
    hook: `<p>Two ways to decide what is garbage. <b>Reference counting</b>: every object stores how many pointers point at it. A store adds one, an overwrite subtracts one, zero means free now.</p>
<p><b>Reachability</b>: start from the roots, follow every pointer, and anything you never arrive at is garbage. Roots anchor everything.</p>
<p>Objects <b>X</b> and <b>Y</b>. A variable points to X. X points to Y and Y points back to X. That loop is a <b>cycle</b>. Now the variable is set to null.</p>`,
    predict: {
      q: 'With reference counting, what happens to X and Y after the variable is cleared?',
      options: ['Both freed: nothing reaches them', 'Both kept: each still has count 1', 'X freed, Y kept'],
      answer: 1,
      reveal: 'X loses the variable and drops to 1, because Y still points at it. Y has count 1 from X. Neither reaches zero, so neither is freed, yet no root reaches either. The cycle leaks forever. Reachability frees both at once: no root, no path, garbage.',
    },
    lab: 'reachability',
    labIntro: 'Build links, cut the root, and compare the two verdicts side by side.',
    code: [
      'dec(obj):  obj.count -= 1',
      '  if obj.count == 0: free(obj)',
      '// X <-> Y: both stay at 1 forever',
      'reach(root): seen += root; recurse',
      '// X, Y never seen => garbage',
    ],
    flip: 'Add a third object Z pointed to only by Y. Under counting, Z leaks along with the cycle. Under reachability, cutting the root frees all three in one pass.',
    transfer: {
      q: 'Held-out case: a doubly linked list of 1,000 nodes (each node points to the next and the previous), head held by a variable. The variable is cleared. Reference counting frees how many?',
      options: ['All 1,000', 'Only the head', 'None'],
      answer: 2,
      why: 'The head drops from 2 to 1 (the second node still points back). Every node keeps count 2 or 1. Nothing hits zero. Every pair of neighbours is a tiny cycle.',
    },
  },
  {
    id: 'stop-the-world',
    title: '3. Stop-the-world mark-sweep and the pause-time cliff',
    hook: `<p><b>Mark-sweep</b> is reachability done in two phases. <b>Mark</b>: walk from the roots and flag every object you reach. <b>Sweep</b>: walk the whole heap and free anything unflagged.</p>
<p>The simplest version is <b>stop-the-world</b>: the mutator is frozen for the entire mark and sweep, so the heap cannot change under the collector. No barrier needed. The freeze is the <b>pause</b>.</p>
<p>Mark costs about 20 ns (nanoseconds, billionths of a second) per live object. Sweep costs about 5 ns per heap object, live or dead.</p>`,
    predict: {
      q: 'A heap of 10 million objects, 90 % garbage. A second heap, same size, 90 % live. Which pause is longer, and by about how much?',
      options: ['Same: same heap size', 'The 90 % live heap, about 3× longer', 'The 90 % garbage heap: more to free'],
      answer: 1,
      reveal: 'Sweep is the same for both: 10 M × 5 ns = 50 ms. Mark is 1 M × 20 ns = 20 ms versus 9 M × 20 ns = 180 ms. Totals: 70 ms versus 230 ms, about 3.3×. Pauses grow with the live set, not with the garbage. Freeing is nearly free. Keeping is what costs.',
    },
    lab: 'stop-the-world',
    labIntro: 'Slide the heap size and the live fraction. The bar is the pause. Marking really walks the sample heap below it.',
    code: [
      'mark():  for r in roots: visit(r)',
      'visit(o): if o.marked: return',
      '  o.marked = true',
      '  for c in o.refs: visit(c)',
      'sweep(): for o in heap:',
      '  o.marked ? o.marked = false : free(o)',
    ],
    flip: 'Set the heap to 50 M objects at 80 % live: 40 M × 20 ns + 50 M × 5 ns ≈ 1 s, about sixty video frames of 16 ms each. A game or a trading service cannot hide it. That cliff is why collectors went <b>incremental</b> (mark in small slices between program steps) and <b>concurrent</b> (mark on another thread while the program runs), and why lesson 1 exists.',
    transfer: {
      q: 'Held-out case: 4 M objects, 25 % live. Pause with the same costs?',
      options: ['About 20 ms', 'About 40 ms', 'About 100 ms'],
      answer: 1,
      why: 'Mark 1 M × 20 ns = 20 ms. Sweep 4 M × 5 ns = 20 ms. Total 40 ms.',
    },
  },
  {
    id: 'tri-color',
    title: '4. The tri-color abstraction and its two invariants',
    hook: `<p>Lesson 1 used three colours without naming the rules. Here they are. <b>White</b>: not yet seen; if still white at the end, freed. <b>Grey</b>: seen, pointers not yet scanned. <b>Black</b>: seen, pointers scanned, done.</p>
<p>Marking moves objects white → grey → black and never backwards. It ends when no grey remains. An <b>invariant</b> is a rule that must hold at every step. Two different rules both make marking safe.</p>
<p><b>Strong</b>: no black object points to a white object. <b>Weak</b>: every white object that a black object points to is also reachable from some grey object through white objects.</p>`,
    predict: {
      q: 'Black A points to white C. Grey B also points to C. Which invariants hold?',
      options: ['Strong holds, weak holds', 'Strong broken, weak holds', 'Both broken'],
      answer: 1,
      reveal: 'A black-to-white edge exists, so the strong rule is broken. But grey B will be scanned and will shade C, so C is safe: the weak rule holds. Lesson 1 broke the weak rule the moment B.ref was cleared. That is the exact instant the live object was lost.',
    },
    lab: 'tri-color',
    labIntro: 'Click a node to cycle its colour, click an edge pair to add or remove a pointer. The checker evaluates both rules live.',
    code: [
      'strong: for b in black:',
      '  assert no c in b.refs is white',
      'weak:   for b in black, c in b.refs:',
      '  if c.white: assert greyReaches(c)',
    ],
    codeNote: '<code>greyReaches(c)</code> is true when some grey object reaches <code>c</code> through a path of white objects only.',
    flip: 'Make C black by hand. Both rules hold again, and the checker goes green. A barrier is just a rule for which colour to repaint on every store so that one of the invariants can never break.',
    transfer: {
      q: 'Held-out case: black P points to white Q, and the only other pointer to Q is from white R, which is pointed to by grey S. Weak invariant?',
      options: ['Broken: R is white, not grey', 'Holds: S (grey) → R (white) → Q is a grey-through-white path', 'Holds only if P is repainted grey'],
      answer: 1,
      why: 'The weak rule allows a chain of white objects between the grey object and the endangered one. S will shade R, then R will shade Q.',
    },
  },
  {
    id: 'dijkstra',
    title: '5. The Dijkstra barrier: shade the target grey on write',
    hook: `<p>A barrier that protects the <b>strong</b> invariant must stop any black-to-white pointer from being created. The only moment one can appear is a pointer store. So the barrier intercepts the store and looks at the <b>target</b>, the object the new pointer points to.</p>
<p>If the target is white, paint it grey. The grey set grows, the collector will scan it, nothing is lost. This is the <b>Dijkstra</b> barrier, also called <b>incremental update</b>: the collector's view is updated as the mutator changes the graph.</p>`,
    predict: {
      q: 'Black A, white C, barrier on. The mutator stores A.ref = C, then immediately stores A.ref = null. After sweep?',
      options: ['C freed: nothing points to it', 'C kept this cycle: it was shaded grey and nobody un-shades', 'C freed, A freed'],
      answer: 1,
      reveal: 'The first store shaded C grey. The second store removes the pointer, but the barrier only ever paints darker. C is scanned and kept although it is garbage. It is freed next cycle. Garbage kept past the cycle it died in is called floating garbage. The barrier buys safety at that price.',
    },
    lab: 'dijkstra',
    labIntro: 'Same timeline as lesson 1, Dijkstra forced on. Then an extra store that makes C garbage after it was shaded.',
    code: [
      'store(src, slot, target):',
      '  if marking and target.white:',
      '    target.color = GREY',
      '  src.refs[slot] = target',
    ],
    codeNote: '<code>marking</code> is true while a collection cycle is in progress; <code>GREY</code> is the colour constant. Outside marking the barrier does nothing.',
    flip: 'Turn the barrier off in the second timeline. C is freed, correctly, because it really is garbage. The barrier cannot tell a rescue from a false alarm. It shades on every store to be safe.',
    transfer: {
      q: 'Held-out case: Dijkstra barrier, white D. A black object stores a pointer to D, then a grey object also stores a pointer to D. How many times is D painted?',
      options: ['Twice: once per store', 'Once: the second store sees D already grey', 'Zero: grey sources never trigger it'],
      answer: 1,
      why: 'The rule is "if white, paint grey". After the first store D is grey, so the second store changes nothing. A barrier that only moves colours darker is cheap exactly because most stores do nothing.',
    },
  },
  {
    id: 'yuasa',
    title: '6. The Yuasa snapshot barrier: shade the overwritten slot',
    hook: `<p>The other way to be safe is the <b>weak</b> invariant. Lesson 1 broke it by deleting the grey path, <code>B.ref = null</code>. So intercept deletions instead of insertions.</p>
<p>On every store, before the slot is overwritten, look at the <b>old value</b>, the pointer about to be lost. If it is white, paint it grey. This is the <b>Yuasa</b> barrier, also called <b>snapshot at the beginning</b> (<b>SATB</b>): every object reachable when marking started will be marked, no matter what the mutator deletes.</p>`,
    predict: {
      q: 'Root → A → B. A is grey, not yet scanned. Before the collector scans A, the mutator clears A.ref. Barrier is Yuasa. After sweep?',
      options: ['B freed: A had no pointers when scanned', 'B kept this cycle: it was in the snapshot', 'B kept forever'],
      answer: 1,
      reveal: 'B was reachable at the start, so the snapshot promises to keep it. The clearing store shades B grey. B is freed in the next cycle. Dijkstra would free B now, because no store ever pointed at B as a target. Yuasa keeps everything that dies during marking; Dijkstra keeps everything that gets pointed at during marking.',
    },
    lab: 'yuasa',
    labIntro: 'Two timelines: the lesson 1 rescue, and an object that dies during marking. Compare all three barrier settings on both.',
    code: [
      'store(src, slot, target):',
      '  old = src.refs[slot]',
      '  if marking and old and old.white:',
      '    old.color = GREY',
      '  src.refs[slot] = target',
    ],
    flip: 'Flip the second timeline to Dijkstra: B is freed now. The Go language runtime has used a hybrid of both barriers since version 1.8. Java\'s G1 collector leans on the snapshot rule: the barrier only reads the old value already in the slot, and objects allocated during marking are coloured black so the barrier never has to watch them.',
    transfer: {
      q: 'Held-out case: Yuasa barrier, marking has started. The mutator allocates a brand-new object N and stores a root pointer to it. N was never a target of a barrier shade. What colour must the allocator give N?',
      options: ['White: it will be marked from the root', 'Black: new objects were not in the snapshot and nothing will shade them', 'Grey: so the collector scans it'],
      answer: 1,
      why: 'Yuasa only shades overwritten values, never new targets. If the root slot holding N was already scanned, nothing will ever revisit it, and a white N would be swept while live. So snapshot collectors allocate black during marking: new objects are kept until the next cycle.',
    },
  },
  {
    id: 'card-table',
    title: '7. Card tables, remembered sets and cross-generation pointers',
    hook: `<p>Most objects die young. So split the heap into a small <b>young generation</b> (new objects) and a large <b>old generation</b> (survivors). A <b>minor collection</b> scans only the young side and frees most of it in a short pause.</p>
<p>One problem: an old object may point into the young side. The minor collection never scans old objects, so a young object held only by an old one would be freed while live. Lesson 1 again, in a different costume.</p>
<p>Fix: a barrier on stores into old objects. Divide old memory into 512-byte <b>cards</b> and keep one byte per card: the <b>card table</b>. A store into an old object marks its card <b>dirty</b>.</p>`,
    predict: {
      q: '10,000 old objects, 64 bytes each. During the last second, 3 of them received pointers to young objects. At the minor collection, how many old objects get scanned?',
      options: ['All 10,000', 'Exactly 3', 'At most 24: every object sharing a dirty card'],
      answer: 2,
      reveal: 'A card covers 512 bytes, so 8 objects of 64 bytes. Three dirty cards means up to 24 objects scanned instead of 10,000. The card table is a coarse remembered set: it remembers roughly where cross-generation pointers were written, not exactly which objects.',
    },
    lab: 'card-table',
    labIntro: 'Store pointers from old objects into young ones. Watch cards flip dirty, then run a minor collection and count what was scanned.',
    code: [
      'store(src, slot, target):',
      '  src.refs[slot] = target',
      '  if src.gen == OLD:',
      '    card[addr(src) >> 9] = DIRTY',
      '// minor: roots + objects in dirty cards',
    ],
    codeNote: '<code>addr(src) &gt;&gt; 9</code> divides the address by 512: one card per 512-byte region of the old generation. <code>DIRTY</code> marks that card so the next minor collection scans the objects in it.',
    flip: 'Turn the card barrier off and store an old → young pointer. The minor collection frees the young object while the old one still points at it. Same lost-object bug, no colours involved.',
    transfer: {
      q: 'Held-out case: card size changed to 4,096 bytes with 64-byte objects. One dirty card. How many old objects are scanned at most, and why might that be the wrong trade?',
      options: ['64: finer cards cost more table bytes, coarser cards scan more objects', '8: card size does not change scanning', '1: only the written object'],
      answer: 0,
      why: '4,096 ÷ 64 = 64 objects per card. The table is 8× smaller, but every dirty card drags 64 objects into the pause. Card size is a dial between table memory and pause time.',
    },
  },
  {
    id: 'copying',
    title: '8. Evacuation, forwarding pointers and compaction',
    hook: `<p>Mark-sweep leaves freed objects as holes between live ones. Over time the heap looks like Swiss cheese: lots of free bytes, no gap big enough for a large object. That is <b>fragmentation</b>.</p>
<p>A <b>copying collector</b> avoids it. The heap is split into two halves, <b>from-space</b> and <b>to-space</b>. Reachable objects are copied, one after another, into to-space. Garbage is simply never copied. Afterwards the live objects sit packed together: the heap is <b>compacted</b>.</p>
<p>One snag: an object with two incoming pointers must be copied once, not twice. So the old copy stores a <b>forwarding pointer</b>, the new address, and every later pointer to it reads that instead.</p>`,
    predict: {
      q: 'Root → A. A has two slots, both pointing to B. B is 32 bytes. How many bytes does the collector copy for B, and what do A\'s two new slots hold?',
      options: ['64 bytes, two different copies of B', '32 bytes, both slots hold the same new address', '32 bytes, one slot still points into from-space'],
      answer: 1,
      reveal: 'The first slot copies B and leaves a forwarding pointer in the old B. The second slot finds the forwarding pointer and takes the address. One copy, two identical slots. Without forwarding, B would be duplicated and the program would see two objects where it had one.',
    },
    lab: 'copying',
    labIntro: 'Step the copy. To-space is the grey queue itself: the scan pointer chases the allocation pointer until they meet.',
    code: [
      'copy(o): if o.fwd: return o.fwd',
      '  o.fwd = alloc(to, o); return o.fwd',
      'scan = 0',
      'while scan < to.top:',
      '  to[scan].refs = map(copy); scan++',
    ],
    codeNote: '<code>o.fwd</code> is the forwarding pointer left in the old copy. <code>alloc(to, o)</code> copies <code>o</code> to the end of to-space and bumps <code>to.top</code>, the allocation pointer. Objects between <code>scan</code> and <code>to.top</code> are copied but not yet scanned: they are the grey ones.',
    flip: 'Add a second root pointing straight at B. Still one copy. Now add garbage objects between A and B in from-space: the holes vanish from to-space because nothing copies them. Cost is paid per live byte, never per dead one.',
    transfer: {
      q: 'Held-out case: a 100 MB from-space with 5 MB live. Mark-sweep walks all 100 MB. The copying collector touches how much?',
      options: ['100 MB: it must find the live objects', 'About 5 MB: it copies live bytes and never reads garbage', '50 MB: half the heap'],
      answer: 1,
      why: 'Copying is proportional to the live set. The empty 95 MB is reclaimed by flipping which half is "to-space". That is also why young generations are copying collectors: almost nothing survives, so almost nothing is copied.',
    },
  },
  {
    id: 'capstone',
    title: '9. Capstone: pause budget, floating garbage and a hostile mutator',
    hook: `<p>Everything together. A heap of 40 objects. The collector runs in slices: it scans a few grey objects, then the mutator gets a turn. The slice length is the <b>pause budget</b>.</p>
<p>The mutator is written to be hostile. Every turn it copies a pointer to a white object into a black object, then deletes the old path to that object: the lesson 1 move, repeated.</p>`,
    predict: {
      q: 'Barrier off, 30 hostile turns, pause budget 0.1 ms. How many live objects does the sweep free?',
      options: ['Zero: the collector finishes before the mutator does much', 'Several: each turn can lose one object', 'All 40'],
      answer: 1,
      reveal: 'Each turn, the newly black-held object loses its grey path. The collector never revisits black. A short budget means many turns before marking ends, and every turn is a chance to lose an object. Switch either barrier on and the count is zero, every seed.',
    },
    lab: 'capstone',
    labIntro: 'Each pause is one <b>slice</b>: the collector scans budget ÷ 0.05 ms objects (2 at 0.1 ms, 40 at 2 ms), then the mutator takes one turn. The <b>seed</b> picks which random hostile stores the mutator makes. Change barrier, pause budget and seed. The readout shows lost live objects, floating garbage, longest pause and the invariant check after the last write.',
    code: [
      'while not marker.done:',
      '  pause(budget): marker.step() x N',
      '  mutator.turn()  // hostile store pair',
      'sweep()',
      '// lost = freed and still reachable',
    ],
    flip: 'Raise the pause budget to 2 ms. The collector finishes in one slice: no turns for the mutator, no lost objects even with the barrier off, and no floating garbage either. That is stop-the-world from lesson 3, rediscovered. The barrier is the price of a short pause.',
    transfer: {
      q: 'Held-out case: a runtime promises pauses under 1 ms on a 4 GB heap and uses no write barrier at all. Which statement must be true?',
      options: ['It cannot be correct: the mutator can hide pointers from the marker', 'It is fine if the heap is mostly garbage', 'It is fine if it uses reference counting with a cycle collector that also runs concurrently with no barrier'],
      answer: 0,
      why: 'Short pauses mean the mutator runs during marking. Any store into a black object can break the strong invariant, and any deletion can break the weak one. Without a barrier on at least one of those, a live object can be lost. Concurrent counting has the same interleaving problem.',
    },
  },
];
