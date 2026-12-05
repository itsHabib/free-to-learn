// lessons.js — From-zero visual primer + 9 progressive Concurrent Garbage Collector lessons.
// Existing hook/predict/labIntro/code/codeNote/flip/transfer fields stay compatible with tests/gc-tricolor.test.mjs.

export const startHere = {
  id: 'start-here',
  navLabel: '0 · Start Here: What & Why',
  title: 'How does a program clean up memory it no longer uses?',
  subtitle: 'A 3-minute, zero-jargon guide to automatic memory cleanup in Go, Java, JavaScript, and C#—and how runtimes reclaim gigabytes without freezing your app.',
  pauseModes: [
    {
      id: 'stw',
      label: 'Stop-the-World (Freezes App)',
      title: 'The naive collector freezes your entire program until cleanup finishes',
      badge: 'Danger: At 25 million live objects, a single pause stalls your app for ~625 ms (37 dropped video frames).',
    },
    {
      id: 'concurrent',
      label: 'Concurrent + Write Barrier (Smooth)',
      title: 'A background collector works in tiny slices while your app keeps running',
      badge: 'Safe: Tiny < 1 ms slices keep 60 fps smooth, while write barriers stop live objects from being deleted.',
    },
  ],
  glossary: [
    {
      title: '1. Reachability & Roots',
      cls: 'info',
      desc: 'Active variables on the stack (fast temporary call-frame slots holding active local variables) and global variables are roots. Any object reachable by following pointers from a root is alive; anything unreachable is garbage—even circular reference loops.',
    },
    {
      title: '2. Tri-Color Scoreboard',
      cls: 'info',
      desc: 'During a mark pass, every object wears one of three colors: White (untouched—freed if still white at the end), Grey (seen, pointers queued to inspect), or Black (done, never revisited).',
    },
    {
      title: '3. Write Barriers (Dijkstra & Yuasa)',
      cls: 'safe',
      desc: 'Tiny 2-line checks inserted when your program overwrites a pointer during background marking. Dijkstra and Yuasa are two classic pointer-tracking rules that paint endangered White objects Grey so live data never disappears.',
    },
    {
      title: '4. Generational Cards & Copying',
      cls: 'danger',
      desc: 'Because most objects die young, runtimes split young vs. old memory, track old-to-young edits in a card table (a 512-byte dirty-region map), and compact survivors cleanly using forwarding pointers (moved-object redirect addresses).',
    },
  ],
  acts: [
    {
      kicker: 'Act I · Lessons 1–4',
      title: 'The Bug & Why Collectors Went Concurrent',
      desc: 'Watch a live object vanish mid-mark, see why reference counting leaks circular loops, measure the stop-the-world pause cliff, and learn the two tri-color safety rules.',
    },
    {
      kicker: 'Act II · Lessons 5–6',
      title: 'The Two Write Barriers (Dijkstra & Yuasa)',
      desc: 'Compare shading the new target on write (Dijkstra incremental update) vs. shading the overwritten old pointer (Yuasa snapshot-at-the-beginning) and see why floating garbage (objects that died mid-scan and wait one cycle) happens.',
    },
    {
      kicker: 'Act III · Lessons 7–9',
      title: 'Production Collectors Under Stress',
      desc: 'Build a 512-byte generational card table, compact fragmented heaps with forwarding pointers, and pit a hostile mutator (your running application code) against pause budgets.',
    },
  ],
};

export const lessons = [
  {
    id: 'lost-object',
    act: 'Act I · Lesson 1 of 9',
    navLabel: '1 · Lost Live Box',
    title: '1. Why concurrent marking frees live objects',
    subtitle: 'A photo app that stops to clear unused memory can freeze just as you swipe. Here you’ll change how the app finds a photo and see whether the cleanup running alongside it keeps that photo.',
    hook: `<p>A program keeps objects on the <b>heap</b>, the memory it allocates at run time. A <b>garbage collector</b> finds objects the program can no longer reach and frees their memory. The running program is the <b>mutator</b> because it changes the heap.</p>
<p>The <b>root</b> is a link held in a variable. It points to A. A points to B, and B points to C, the picture. The collector paints each object <b>black</b> once it has looked at its pointers, <b>grey</b> when it is queued to look, <b>white</b> when untouched. It never revisits black.</p>
<p>The collector has painted A black and B grey. Now the mutator runs two stores: <code>A.ref = C</code> and <code>B.ref = null</code>.</p>`,
    teach: `<p>When a garbage collector pauses your program completely, scanning pointers is easy because nothing moves. The moment the collector runs <em>at the same time</em> as your program (the <strong>mutator</strong>), your program can move pointers behind the collector's back.</p>
<p>To keep track of progress, the collector paints objects three colors: <strong>White</strong> (not seen yet—will be deleted during the <strong>sweep</strong>, the freeing pass at the end), <strong>Grey</strong> (found, waiting to have its outgoing pointers scanned), and <strong>Black</strong> (already scanned—assumed finished for this cycle).</p>
<p>Watch what goes wrong when <strong>A</strong> is already Black, <strong>B</strong> is Grey, and <strong>C</strong> is White. Your program swings the pointer to C onto Black A (<code>A.ref = C</code>) and erases Grey B's pointer to C (<code>B.ref = null</code>). Since A is Black, the collector never looks at A again, and B no longer mentions C—so C stays White and gets freed while A still points to it! Reading A's pointer afterward is a <strong>use-after-free</strong> (reading memory after it was freed). To stop this, runtimes attach a <strong>write barrier</strong> (a tiny check run whenever your code updates a pointer) using one of two write-barrier rules: <strong>Dijkstra</strong> or <strong>Yuasa</strong>.</p>`,
    worked: {
      title: 'Worked Example: How Live Object C Gets Deleted Behind the Collector’s Back',
      steps: [
        'Start: <code>Root → A → B → C</code>. Collector scans A, painting <code>A = Black</code> and queueing <code>B = Grey</code> (<code>C</code> is still <code>White</code>).',
        'Mutator executes <code>A.ref = C</code>: now Black A points directly to White C, while A will never be scanned again.',
        'Mutator executes <code>B.ref = null</code>: Grey B drops its only pointer to C.',
        'Collector finishes scanning B (finds zero pointers) and sweeps every White object—freeing <code>C</code> even though live Black <code>A</code> points straight at it!',
      ],
      result: 'With the write barrier OFF, C is freed (a use-after-free bug). Turning on the Dijkstra rule shades C Grey on step 2; the Yuasa rule shades C Grey on step 3.',
    },
    predict: {
      q: 'The collector resumes, scans B, finds no pointers, and then the <i>sweep</i> frees every object still white. What happens to C?',
      options: ['C is marked through A, survives', 'C is freed while A still points to it', 'C is freed, but A was updated to null first'],
      answer: 1,
      reveal: 'A is black, so the collector never looks at A again and never sees A.ref = C. B was the only other path to C, and it is gone. C stays white and the sweep frees it. A now holds a pointer into freed memory: the next read of A.ref is a use-after-free: it reads memory that may already hold a different object.',
    },
    lab: 'lost-object',
    labIntro: 'Step the timeline. Then switch the barrier to Dijkstra or Yuasa (the two barriers lessons 5 and 6 build) and step again. Watch which store <b>shades</b> C: paints it grey, so the collector will still scan it.',
    labSteps: [
      'Leave <strong>Write barrier</strong> on <strong>OFF</strong> and click <strong>Step</strong> through all 6 steps. At the sweep, find the red object marked “C · freed” and follow the arrow from A to C.',
      'Switch <strong>Write barrier</strong> to <strong>Dijkstra</strong> and step again: watch step 3 paint C grey the moment <code>A.ref = C</code> executes.',
      'Switch to <strong>Yuasa</strong> and step again: watch step 4 paint C grey the moment <code>B.ref = null</code> erases the old pointer.',
    ],
    code: [
      'store(src, slot, target):',
      '  // the mutator, with no barrier:',
      '  src.refs[slot] = target',
      '  // A is black. Nobody checks.',
    ],
    codeNote: 'A <b>write barrier</b> is a few extra instructions the runtime runs on every pointer store while marking. <code>src.refs</code> is the list of pointer slots in object <code>src</code>; <code>A.ref</code> is the single slot of A, so <code>A.ref = C</code> replaces its pointer to B. With the barrier off, the store above is all that happens.',
    codeWalkthrough: [
      { line: 'src.refs[slot] = target', note: 'Overwrites a pointer slot in memory with zero notification to the background collector.' },
      { line: '// A is black. Nobody checks.', note: 'Because A is already marked Black, the new target C is invisible unless a write barrier intercepts this store.' },
    ],
    flip: 'Switch to <b>Dijkstra</b>: the store <code>A.ref = C</code> shades C grey, so C is scanned and survives. Switch to <b>Yuasa</b>: the store <code>B.ref = null</code> shades the overwritten C grey. Same rescue, triggered by the other store.',
    transfer: {
      q: 'Held-out case: A black, B grey, C white, barrier off. The mutator runs only A.ref = C and leaves B.ref = C in place. After sweep?',
      options: ['C freed: A is black', 'C survives: B is grey and still points to it', 'Both B and C freed'],
      answer: 1,
      why: 'The bug needs both moves. A black-to-white pointer alone is safe as long as some grey object still reaches the white one. Deleting that grey path is the second half of the bug.',
    },
    takeaway: {
      summary: 'Losing a live object requires two moves at once: hiding a White object behind a Black object AND erasing every remaining Grey path to it.',
      next: 'Before fixing concurrent marking, Lesson 2 answers a common question: why not skip tracing altogether and just count pointers per object?',
    },
  },
  {
    id: 'reachability',
    act: 'Act I · Lesson 2 of 9',
    navLabel: '2 · Loops vs. Roots',
    title: '2. Reachability versus reference counting',
    subtitle: 'Why counting pointers per object leaks circular loops forever, while tracing from roots reclaims them in one pass.',
    hook: `<p>Two ways to decide what is garbage. <b>Reference counting</b>: every object stores how many pointers point at it. A store adds one, an overwrite subtracts one, zero means free now.</p>
<p><b>Reachability</b>: start from the roots, follow every pointer, and anything you never arrive at is garbage. Roots anchor everything.</p>
<p>Objects <b>X</b> and <b>Y</b>. A variable points to X. X points to Y and Y points back to X. That loop is a <b>cycle</b>. Now the variable is set to null.</p>`,
    teach: `<p>Why do Go, Java, V8, and C# trace graphs with colors instead of simply keeping a reference counter on every object? Both strategies sound simple on paper, yet they behave completely differently on loops.</p>
<p>In <strong>reference counting</strong>, each object maintains an integer tally of incoming pointers. When a pointer goes away, the tally drops by 1; when it hits <code>0</code>, the object is freed immediately. The problem is a <strong>cycle</strong>: if <code>X</code> points to <code>Y</code> and <code>Y</code> points back to <code>X</code>, both have count <code>1</code> from each other even after your program drops every variable reaching them.</p>
<p>In <strong>reachability</strong>, the collector ignores internal counts and starts strictly from live program variables (<strong>roots</strong>). Anything not reachable from a root—even a 1,000-node circular cluster—is never visited and gets reclaimed cleanly.</p>`,
    worked: {
      title: 'Worked Example: Cutting the Root to Cycle X ↔ Y',
      steps: [
        'Initial state: <code>root → X</code>, <code>X → Y</code>, and <code>Y → X</code>. Reference counts: <code>X = 2</code> (root + Y), <code>Y = 1</code> (from X).',
        'Program runs <code>root = null</code>. Reference counting subtracts 1 from X: <code>X</code> drops from <code>2</code> to <code>1</code>.',
        'Neither <code>X</code> (count 1) nor <code>Y</code> (count 1) reaches zero—so reference counting frees <code>0</code> objects and leaks both forever.',
        '<strong>Reachability:</strong> Start from active roots (none). Neither X nor Y is visited—both are freed at once.',
      ],
      result: 'Reference counting leaks cycles (and anything reachable from them); tracing reachability frees entire isolated islands in one pass.',
    },
    predict: {
      q: 'With reference counting, what happens to X and Y after the variable is cleared?',
      options: ['Both freed: nothing reaches them', 'Both kept: each still has count 1', 'X freed, Y kept'],
      answer: 1,
      reveal: 'X loses the variable and drops to 1, because Y still points at it. Y has count 1 from X. Neither reaches zero, so neither is freed, yet no root reaches either. The cycle leaks forever. Reachability frees both at once: no root, no path, garbage.',
    },
    lab: 'reachability',
    labIntro: 'Build links, cut the root, and compare the two verdicts side by side.',
    labSteps: [
      'Toggle <strong>Root variable</strong> to <strong>Set to null</strong> while <code>Y → X</code> is On: watch counting show <code>X:1 Y:1 leaked: X, Y</code> while reachability marks both as garbage.',
      'Click <strong>Add Z</strong> so Y points to Z, and notice Z leaks too under counting even though Z is not in the cycle itself.',
      'Toggle <strong>Y → X back-pointer (cycle)</strong> to <strong>Off</strong> and watch counting immediately free X, Y, and Z.',
    ],
    code: [
      'dec(obj):  obj.count -= 1',
      '  if obj.count == 0: free(obj)',
      '// X <-> Y: both stay at 1 forever',
      'reach(root): seen += root; recurse',
      '// X, Y never seen => garbage',
    ],
    codeNote: 'Reference counting reacts to local edge deletions; reachability computes global truth starting from roots.',
    codeWalkthrough: [
      { line: 'if obj.count == 0: free(obj)', note: 'Only checks local incoming count—blind to whether any path leads back to a root.' },
      { line: 'reach(root): seen += root; recurse', note: 'Traces only from live roots, so unreachable loops are never added to seen.' },
    ],
    flip: 'Add a third object Z pointed to only by Y. Under counting, Z leaks along with the cycle. Under reachability, cutting the root frees all three in one pass.',
    transfer: {
      q: 'Held-out case: a doubly linked list of 1,000 nodes (each node points to the next and the previous), head held by a variable. The variable is cleared. Reference counting frees how many?',
      options: ['All 1,000', 'Only the head', 'None'],
      answer: 2,
      why: 'The head drops from 2 to 1 (the second node still points back). Every node keeps count 2 or 1. Nothing hits zero. Every pair of neighbours is a tiny cycle.',
    },
    takeaway: {
      summary: 'Tracing reachability from roots solves reference cycles automatically without extra cycle-detector passes.',
      next: 'If tracing from roots is so clean, why not just pause the app briefly to trace? Lesson 3 measures how big those pauses actually get.',
    },
  },
  {
    id: 'stop-the-world',
    act: 'Act I · Lesson 3 of 9',
    navLabel: '3 · Frame Pause Cliff',
    title: '3. Stop-the-world mark-sweep and the pause-time cliff',
    subtitle: 'Discover why garbage-collector pauses scale with how much memory you KEEP, not how much garbage you free.',
    hook: `<p><b>Mark-sweep</b> is reachability done in two phases. <b>Mark</b>: walk from the roots and flag every object you reach. <b>Sweep</b>: walk the whole heap and free anything unflagged.</p>
<p>The simplest version is <b>stop-the-world</b>: the mutator is frozen for the entire mark and sweep, so the heap cannot change under the collector. No barrier needed. The freeze is the <b>pause</b>.</p>
<p>Mark costs about 20 ns (nanoseconds, billionths of a second) per live object. Sweep costs about 5 ns per heap object, live or dead.</p>`,
    teach: `<p>A <strong>stop-the-world</strong> collector solves Lesson 1's concurrency race by brute force: it freezes every application thread while running <strong>mark</strong> (tracing from roots) and <strong>sweep</strong> (clearing unmarked slots).</p>
<p>Intuition tricks many engineers here: people assume a heap full of garbage takes longest to clean up. In reality, <strong>marking</strong> requires chasing pointers across memory (~<code>20 ns</code> per live object), whereas <strong>sweeping</strong> dead slots is linear scanning (~<code>5 ns</code> per object).</p>
<p>That means pause duration grows primarily with the <strong>live set</strong>—the objects you keep! On a 50-million-object server heap at 80% live, one stop-the-world pause takes nearly a full second—freezing ~60 consecutive 16 ms video frames.</p>`,
    worked: {
      title: 'Worked Example: 10M Objects (10% Live vs. 90% Live)',
      steps: [
        '<strong>Heap A (90% garbage, 1M live):</strong> Mark = <code>1M × 20 ns = 20 ms</code>. Sweep = <code>10M × 5 ns = 50 ms</code>. Total pause = <code>70 ms</code>.',
        '<strong>Heap B (90% live, 9M live):</strong> Mark = <code>9M × 20 ns = 180 ms</code>. Sweep = <code>10M × 5 ns = 50 ms</code>. Total pause = <code>230 ms</code>.',
        'Compare totals: <code>230 ms / 70 ms ≈ 3.3×</code> longer—even though Heap B freed 9× <em>fewer</em> objects!',
        'Compare against a <code>16.7 ms</code> 60 Hz frame budget: both heaps blow past 1 frame, forcing apps to stutter.',
      ],
      result: 'Keeping objects alive costs 4× more per object than sweeping dead ones—large live heaps create multi-hundred-millisecond freezes.',
    },
    predict: {
      q: 'A heap of 10 million objects, 90 % garbage. A second heap, same size, 90 % live. Which pause is longer, and by about how much?',
      options: ['Same: same heap size', 'The 90 % live heap, about 3× longer', 'The 90 % garbage heap: more to free'],
      answer: 1,
      reveal: 'Sweep is the same for both: 10 M × 5 ns = 50 ms. Mark is 1 M × 20 ns = 20 ms versus 9 M × 20 ns = 180 ms. Totals: 70 ms versus 230 ms, about 3.3×. Pauses grow with the live set, not with the garbage. Freeing is nearly free. Keeping is what costs.',
    },
    lab: 'stop-the-world',
    labIntro: 'Slide the heap size and the live fraction. The bar is the pause. Marking really walks the sample heap below it.',
    labSteps: [
      'Keep <strong>Heap size</strong> at <code>10 M</code> and drag <strong>Live fraction</strong> from <code>10 %</code> (<code>70 ms</code>) up to <code>90 %</code> (<code>230 ms</code>). Watch the red Mark bar dominate.',
      'Compare the pause bar against the thin <code>one 60 Hz frame</code> (16.7 ms) marker on the left.',
      'Drag <strong>Heap size</strong> to <code>50 M</code> and <strong>Live fraction</strong> to <code>80 %</code> to see the ~1,050 ms (1-second) freeze cliff.',
    ],
    code: [
      'mark():  for r in roots: visit(r)',
      'visit(o): if o.marked: return',
      '  o.marked = true',
      '  for c in o.refs: visit(c)',
      'sweep(): for o in heap:',
      '  o.marked ? o.marked = false : free(o)',
    ],
    codeNote: 'Marking visits each live object once and chases every pointer; sweeping scans the entire heap linearly.',
    codeWalkthrough: [
      { line: 'for c in o.refs: visit(c)', note: 'Pointer chasing across RAM causes cache misses (~20 ns per live object).' },
      { line: 'o.marked ? o.marked = false : free(o)', note: 'Linear sweep resets flags on survivors and reclaims unmarked slots (~5 ns per slot).' },
    ],
    flip: 'Set the heap to 50 M objects at 80 % live: 40 M × 20 ns + 50 M × 5 ns ≈ 1 s, about sixty video frames of 16 ms each. A game or a trading service cannot hide it. That cliff is why collectors went <b>incremental</b> (mark in small slices between program steps) and <b>concurrent</b> (mark on another thread while the program runs), and why lesson 1 exists.',
    transfer: {
      q: 'Held-out case: 4 M objects, 25 % live. Pause with the same costs?',
      options: ['About 20 ms', 'About 40 ms', 'About 100 ms'],
      answer: 1,
      why: 'Mark 1 M × 20 ns = 20 ms. Sweep 4 M × 5 ns = 20 ms. Total 40 ms.',
    },
    takeaway: {
      summary: 'Stop-the-world pauses scale with live objects (20 ns/object); big heaps force runtimes to mark incrementally or concurrently.',
      next: 'To make concurrent marking provably safe, Lesson 4 formalizes the two tri-color rules that a collector must never break.',
    },
  },
  {
    id: 'tri-color',
    act: 'Act I · Lesson 4 of 9',
    navLabel: '4 · Two Safety Rules',
    title: '4. The tri-color abstraction and its two invariants',
    subtitle: 'Master the exact Strong and Weak tri-color rules that tell you whether a concurrent heap state is safe or doomed.',
    hook: `<p>Lesson 1 used three colours without naming the rules. Here they are. <b>White</b>: not yet seen; if still white at the end, freed. <b>Grey</b>: seen, pointers not yet scanned. <b>Black</b>: seen, pointers scanned, done.</p>
<p>Marking moves objects white → grey → black and never backwards. It ends when no grey remains. An <b>invariant</b> is a rule that must hold at every step. Two different rules both make marking safe.</p>
<p><b>Strong</b>: no black object points to a white object. <b>Weak</b>: every white object that a black object points to is also reachable from some grey object through white objects.</p>`,
    teach: `<p>Why did Lesson 1 lose object C? Because the mutator violated a mathematical safety rule—an <strong>invariant</strong>—that must stay true throughout marking. There are two different invariants, and keeping <em>either</em> one guarantees zero live objects are ever swept:</p>
<p><strong>1. The Strong Tri-Color Invariant:</strong> Never allow any Black object to point directly to a White object. (If Black never points to White, a live White object can never hide behind a finished Black node.)</p>
<p><strong>2. The Weak Tri-Color Invariant:</strong> Black objects <em>are</em> allowed to point to White objects, <strong>provided</strong> every such White object is still reachable along a path of White objects starting from at least one Grey object. As long as that Grey backup path exists, the collector will still reach the White object before sweep.</p>`,
    worked: {
      title: 'Worked Example: Black A → White C While Grey B → White C Still Exists',
      steps: [
        'State: <code>A = Black</code>, <code>B = Grey</code>, <code>C = White</code>, with pointers <code>A → C</code> and <code>B → C</code>.',
        'Check <strong>Strong invariant</strong>: Does any Black node point to a White node? Yes (<code>A → C</code>). So Strong is <strong>broken</strong>.',
        'Check <strong>Weak invariant</strong>: Can some Grey node reach White <code>C</code> through White nodes? Yes—Grey <code>B</code> points directly to <code>C</code>! So Weak <strong>holds</strong>.',
        'Now delete <code>B → C</code>: suddenly Weak breaks too—the exact instant C becomes lost.',
      ],
      result: 'Strong forbids Black→White completely; Weak allows Black→White as long as a Grey→...→White lifeline remains intact.',
    },
    predict: {
      q: 'Black A points to white C. Grey B also points to C. Which invariants hold?',
      options: ['Strong holds, weak holds', 'Strong broken, weak holds', 'Both broken'],
      answer: 1,
      reveal: 'A black-to-white edge exists, so the strong rule is broken. But grey B will be scanned and will shade C, so C is safe: the weak rule holds. Lesson 1 broke the weak rule the moment B.ref was cleared. That is the exact instant the live object was lost.',
    },
    lab: 'tri-color',
    labIntro: 'Click a node to cycle its colour, click an edge pair to add or remove a pointer. The checker evaluates both rules live.',
    labSteps: [
      'Start with Black A → White C and Grey B → White C: confirm the readout says <code>strong: broken, weak: holds</code>.',
      'Toggle <strong>B → C</strong> to <strong>no pointer</strong>: watch <code>weak</code> immediately flip to <strong>broken</strong> (C is now stranded!).',
      'Click node <strong>C</strong> once in the diagram to paint it Grey (or restore B → C) and watch Weak turn green again.',
    ],
    code: [
      'strong: for b in black:',
      '  assert no c in b.refs is white',
      'weak:   for b in black, c in b.refs:',
      '  if c.white: assert greyReaches(c)',
    ],
    codeNote: '<code>greyReaches(c)</code> is true when some grey object reaches <code>c</code> through a path of white objects only.',
    codeWalkthrough: [
      { line: 'assert no c in b.refs is white', note: 'Strong rule: forbids any Black → White edge anywhere in the heap.' },
      { line: 'if c.white: assert greyReaches(c)', note: 'Weak rule: permits Black → White only while some Grey node still reaches c.' },
    ],
    flip: 'Make C black by hand. Both rules hold again, and the checker goes green. A barrier is just a rule for which colour to repaint on every store so that one of the invariants can never break.',
    transfer: {
      q: 'Held-out case: black P points to white Q, and the only other pointer to Q is from white R, which is pointed to by grey S. Weak invariant?',
      options: ['Broken: R is white, not grey', 'Holds: S (grey) → R (white) → Q is a grey-through-white path', 'Holds only if P is repainted grey'],
      answer: 1,
      why: 'The weak rule allows a chain of white objects between the grey object and the endangered one. S will shade R, then R will shade Q.',
    },
    takeaway: {
      summary: 'To keep concurrent marking safe, a write barrier just needs to enforce EITHER the Strong invariant OR the Weak invariant on every pointer store.',
      next: 'Act II builds the two famous write barriers: Lesson 5 protects the Strong invariant (Dijkstra), and Lesson 6 protects the Weak invariant (Yuasa).',
    },
  },
  {
    id: 'dijkstra',
    act: 'Act II · Lesson 5 of 9',
    navLabel: '5 · Target Guard (Dijkstra)',
    title: '5. The Dijkstra barrier: shade the target grey on write',
    subtitle: 'Protect the Strong invariant by intercepting every new pointer write—and see the floating-garbage price it pays.',
    hook: `<p>A barrier that protects the <b>strong</b> invariant must stop any black-to-white pointer from being created. The only moment one can appear is a pointer store. So the barrier intercepts the store and looks at the <b>target</b>, the object the new pointer points to.</p>
<p>If the target is white, paint it grey. The grey set grows, the collector will scan it, nothing is lost. This is the <b>Dijkstra</b> barrier, also called <b>incremental update</b>: the collector's view is updated as the mutator changes the graph.</p>`,
    teach: `<p>To uphold the <strong>Strong invariant</strong> ("no Black object ever points to a White object"), you only need to guard one operation: creating a pointer. Whenever your program executes <code>src.refs[slot] = target</code> while marking is active, the <strong>Dijkstra write barrier</strong> checks the target object.</p>
<p>If <code>target</code> is still White, the barrier immediately shades <code>target</code> Grey before storing the pointer. Because Black can now only point to Grey or Black objects, the Strong invariant is unbreakable.</p>
<p>Notice the trade-off: barriers only paint darker (White → Grey → Black), never lighter. If your program writes <code>A.ref = C</code> and then immediately overwrites <code>A.ref = null</code>, C was already shaded Grey on the first write—so C survives this collection cycle as harmless <strong>floating garbage</strong> and gets freed on the next cycle.</p>`,
    worked: {
      title: 'Worked Example: Store A.ref = C Followed by A.ref = null',
      steps: [
        'Start: <code>A = Black</code>, <code>C = White</code>, Dijkstra barrier active.',
        'Mutator runs <code>A.ref = C</code>: Dijkstra sees White target <code>C</code> and paints <code>C = Grey</code>.',
        'Mutator immediately runs <code>A.ref = null</code>: C is now completely unreachable garbage, yet its color stays Grey (barriers never un-shade).',
        'Collector scans Grey C and marks it Black: C survives this cycle as <strong>floating garbage</strong> and is reclaimed next cycle.',
      ],
      result: 'Dijkstra guarantees zero lost live objects by keeping the Strong invariant intact, at the minor cost of temporary floating garbage.',
    },
    predict: {
      q: 'Black A, white C, barrier on. The mutator stores A.ref = C, then immediately stores A.ref = null. After sweep?',
      options: ['C freed: nothing points to it', 'C kept this cycle: it was shaded grey and nobody un-shades', 'C freed, A freed'],
      answer: 1,
      reveal: 'The first store shaded C grey. The second store removes the pointer, but the barrier only ever paints darker. C is scanned and kept although it is garbage. It is freed next cycle. Garbage kept past the cycle it died in is called floating garbage. The barrier buys safety at that price.',
    },
    lab: 'dijkstra',
    labIntro: 'Same timeline as lesson 1, Dijkstra forced on. Then an extra store that makes C garbage after it was shaded.',
    labSteps: [
      'Step through the top timeline to confirm Dijkstra shades C grey on <code>A.ref = C</code> and rescues it.',
      'In the second timeline (<code>store, then un-store</code>), keep <strong>Dijkstra</strong> on and step to the end: observe <code>floating garbage: C</code>.',
      'Switch the second timeline barrier to <strong>OFF</strong> and step again: C is freed immediately because nothing points to it.',
    ],
    code: [
      'store(src, slot, target):',
      '  if marking and target.white:',
      '    target.color = GREY',
      '  src.refs[slot] = target',
    ],
    codeNote: '<code>marking</code> is true while a collection cycle is in progress; <code>GREY</code> is the colour constant. Outside marking the barrier does nothing.',
    codeWalkthrough: [
      { line: 'if marking and target.white:', note: 'Runs in 2–3 fast CPU instructions and does zero work when target is already Grey/Black or GC is idle.' },
      { line: 'target.color = GREY', note: 'Ensures no Black → White pointer can ever exist (Strong invariant).' },
    ],
    flip: 'Turn the barrier off in the second timeline. C is freed, correctly, because it really is garbage. The barrier cannot tell a rescue from a false alarm. It shades on every store to be safe.',
    transfer: {
      q: 'Held-out case: Dijkstra barrier, white D. A black object stores a pointer to D, then a grey object also stores a pointer to D. How many times is D painted?',
      options: ['Twice: once per store', 'Once: the second store sees D already grey', 'Zero: grey sources never trigger it'],
      answer: 1,
      why: 'The rule is "if white, paint grey". After the first store D is grey, so the second store changes nothing. A barrier that only moves colours darker is cheap exactly because most stores do nothing.',
    },
    takeaway: {
      summary: 'Dijkstra’s incremental-update barrier shades the new target Grey on write, upholding the Strong invariant with minimal CPU overhead.',
      next: 'What if instead of guarding new pointers, we guard deleted pointers? Lesson 6 builds Yuasa’s snapshot barrier.',
    },
  },
  {
    id: 'yuasa',
    act: 'Act II · Lesson 6 of 9',
    navLabel: '6 · Old-Target Guard (Yuasa)',
    title: '6. The Yuasa snapshot barrier: shade the overwritten slot',
    subtitle: 'Protect the Weak invariant by rescuing overwritten pointers—and discover why new objects must be allocated Black.',
    hook: `<p>The other way to be safe is the <b>weak</b> invariant. Lesson 1 broke it by deleting the grey path, <code>B.ref = null</code>. So intercept deletions instead of insertions.</p>
<p>On every store, before the slot is overwritten, look at the <b>old value</b>, the pointer about to be lost. If it is white, paint it grey. This is the <b>Yuasa</b> barrier, also called <b>snapshot at the beginning</b> (<b>SATB</b>): every object reachable when marking started will be marked, no matter what the mutator deletes.</p>`,
    teach: `<p>Lesson 4 proved a second way to stay safe: the <strong>Weak invariant</strong>. Remember, creating <code>Black → White</code> doesn't break the Weak invariant on its own—deleting the remaining Grey path to that White object is what causes the bug.</p>
<p>The <strong>Yuasa barrier</strong> (also called <strong>snapshot at the beginning</strong> or <strong>SATB</strong>) intercepts the <em>old</em> pointer sitting inside a slot right before it gets overwritten. If the old value is White, Yuasa shades it Grey. That preserves a conceptual snapshot of every object alive when marking began.</p>
<p>Watch the subtle edge case: because Yuasa only watches <em>overwritten</em> old values and ignores <em>newly written</em> targets, what happens to brand-new objects allocated mid-mark? Nothing will shade them—so snapshot collectors (like Java's G1) allocate new objects <strong>Black</strong> during marking so they survive until the next cycle!</p>`,
    worked: {
      title: 'Worked Example: Object B Dies Mid-Mark (Root → A → B, Then A.ref = null)',
      steps: [
        'At mark start, <code>Root → A → B</code>. <code>A</code> is Grey (not yet scanned); <code>B</code> is White.',
        'Mutator executes <code>A.ref = null</code> before the collector scans A.',
        '<strong>Under Yuasa:</strong> Before overwriting <code>A.ref</code>, the barrier reads old value <code>B</code> (White) and shades <code>B = Grey</code>. B survives as floating garbage until next cycle.',
        '<strong>Under Dijkstra:</strong> Target is <code>null</code> (not a White object), so nothing is shaded and dead <code>B</code> is freed immediately.',
      ],
      result: 'Yuasa preserves everything alive at mark start (easy to combine with thread-local stacks); Dijkstra frees mid-mark deaths immediately.',
    },
    predict: {
      q: 'Root → A → B. A is grey, not yet scanned. Before the collector scans A, the mutator clears A.ref. Barrier is Yuasa. After sweep?',
      options: ['B freed: A had no pointers when scanned', 'B kept this cycle: it was in the snapshot', 'B kept forever'],
      answer: 1,
      reveal: 'B was reachable at the start, so the snapshot promises to keep it. The clearing store shades B grey. B is freed in the next cycle. Dijkstra would free B now, because no store ever pointed at B as a target. Yuasa keeps everything that dies during marking; Dijkstra keeps everything that gets pointed at during marking.',
    },
    lab: 'yuasa',
    labIntro: 'Two timelines: the lesson 1 rescue, and an object that dies during marking. Compare all three barrier settings on both.',
    labSteps: [
      'With <strong>Yuasa</strong> selected, step through the top timeline: notice C stays white on <code>A.ref = C</code> and only turns grey when <code>B.ref = null</code> overwrites the old pointer.',
      'Step through the second timeline (<code>an object dies during marking</code>): confirm Yuasa keeps B as floating garbage.',
      'Flip the toggle to <strong>Dijkstra</strong>: notice the top timeline still rescues C, while the second timeline frees dead B immediately.',
    ],
    code: [
      'store(src, slot, target):',
      '  old = src.refs[slot]',
      '  if marking and old and old.white:',
      '    old.color = GREY',
      '  src.refs[slot] = target',
    ],
    codeNote: 'Reading the old slot value before overwriting preserves the initial reachability snapshot.',
    codeWalkthrough: [
      { line: 'old = src.refs[slot]', note: 'Loads the pointer about to be destroyed before writing target.' },
      { line: 'if marking and old and old.white: old.color = GREY', note: 'Protects the Weak invariant by keeping any snapshot-alive object grey.' },
    ],
    flip: 'Flip the second timeline to Dijkstra: B is freed now. The Go language runtime has used a hybrid of both barriers since version 1.8. Java\'s G1 collector leans on the snapshot rule: the barrier only reads the old value already in the slot, and objects allocated during marking are coloured black so the barrier never has to watch them.',
    transfer: {
      q: 'Held-out case: Yuasa barrier, marking has started. The mutator allocates a brand-new object N and stores a root pointer to it. N was never a target of a barrier shade. What colour must the allocator give N?',
      options: ['White: it will be marked from the root', 'Black: new objects were not in the snapshot and nothing will shade them', 'Grey: so the collector scans it'],
      answer: 1,
      why: 'Yuasa only shades overwritten values, never new targets. If the root slot holding N was already scanned, nothing will ever revisit it, and a white N would be swept while live. So snapshot collectors allocate black during marking: new objects are kept until the next cycle.',
    },
    takeaway: {
      summary: 'Yuasa’s snapshot barrier shades overwritten old pointers to uphold the Weak invariant, and pairs with allocate-Black for new allocations.',
      next: 'Act III shows how real runtimes make collection even faster by splitting young vs. old objects (Lesson 7) and compacting memory (Lesson 8).',
    },
  },
  {
    id: 'card-table',
    act: 'Act III · Lesson 7 of 9',
    navLabel: '7 · Remembered Cards',
    title: '7. Card tables, remembered sets and cross-generation pointers',
    subtitle: 'How runtimes clean short-lived young objects in sub-millisecond pauses without scanning gigabytes of old memory.',
    hook: `<p>Most objects die young. So split the heap into a small <b>young generation</b> (new objects) and a large <b>old generation</b> (survivors). A <b>minor collection</b> scans only the young side and frees most of it in a short pause.</p>
<p>One problem: an old object may point into the young side. The minor collection never scans old objects, so a young object held only by an old one would be freed while live. Lesson 1 again, in a different costume.</p>
<p>Fix: a barrier on stores into old objects. Divide old memory into 512-byte <b>cards</b> and keep one byte per card: the <b>card table</b>. A store into an old object marks its card <b>dirty</b>.</p>`,
    teach: `<p>In almost every real program, 90%+ of newly allocated objects become garbage within milliseconds. Scanning gigabytes of long-lived objects every time you want to clean up recent temporary objects would waste huge time.</p>
<p>To exploit this, runtimes like Java, V8, and .NET split memory into a small <strong>young generation</strong> and a big <strong>old generation</strong>, running frequent fast <strong>minor collections</strong> on the young half alone.</p>
<p>There is one catch: what if an old object points to a young object? If a minor collection ignores the old generation completely, it would think that young object is unreachable and delete it! Rather than scanning all old objects or keeping huge pointer lists, runtimes divide the old heap into 512-byte blocks called <strong>cards</strong> tracked by a compact byte array—the <strong>card table</strong>. Writing any pointer inside an old object marks its card <strong>dirty</strong> (just 1 bitshift + 1 byte write), so minor GC only inspects dirty cards.</p>`,
    worked: {
      title: 'Worked Example: 10,000 Old Objects (64 B Each), 3 Cross-Generation Stores',
      steps: [
        'Each card covers <code>512 bytes</code>. Since each old object is <code>64 bytes</code>, <code>512 ÷ 64 = 8</code> old objects share each card.',
        'During 1 second, <code>3</code> old objects receive pointers to young objects—dirtying at most <code>3</code> cards.',
        'At the next minor collection, the GC ignores all clean cards and scans only the <code>3</code> dirty cards.',
        'At 8 objects per card, at most <code>3 × 8 = 24</code> old objects get scanned instead of all <code>10,000</code> (a 400× speedup!).',
      ],
      result: 'A 512-byte card table trades tiny coarseness (scanning 8 neighbors per dirty card) for an ultra-fast 2-instruction write barrier.',
    },
    predict: {
      q: '10,000 old objects, 64 bytes each. During the last second, 3 of them received pointers to young objects. At the minor collection, how many old objects get scanned?',
      options: ['All 10,000', 'Exactly 3', 'At most 24: every object sharing a dirty card'],
      answer: 2,
      reveal: 'A card covers 512 bytes, so 8 objects of 64 bytes. Three dirty cards means up to 24 objects scanned instead of 10,000. The card table is a coarse remembered set: it remembers roughly where cross-generation pointers were written, not exactly which objects.',
    },
    lab: 'card-table',
    labIntro: 'Store pointers from old objects into young ones. Watch cards flip dirty, then run a minor collection and count what was scanned.',
    labSteps: [
      'Click <strong>Store O3 → Y1</strong> and <strong>Store O6 → Y2</strong>. Watch cards <code>1</code> and <code>3</code> turn red (dirty), while cards <code>0</code> and <code>2</code> stay white.',
      'Click <strong>Run minor collection</strong>: notice it scans root <code>O0</code> + dirty cards 1 and 3 (<code>5</code> old objects), skipping <code>3</code> clean old objects, with <code>0</code> lost young objects.',
      'Switch <strong>Card-marking barrier</strong> to <strong>Off</strong>, repeat the stores, and run minor collection: watch <code>Y1</code> and <code>Y2</code> get freed while old objects still point to them!',
    ],
    code: [
      'store(src, slot, target):',
      '  src.refs[slot] = target',
      '  if src.gen == OLD:',
      '    card[addr(src) >> 9] = DIRTY',
      '// minor: roots + objects in dirty cards',
    ],
    codeNote: '<code>addr(src) &gt;&gt; 9</code> divides the address by 512: one card per 512-byte region of the old generation. <code>DIRTY</code> marks that card so the next minor collection scans the objects in it.',
    codeWalkthrough: [
      { line: 'card[addr(src) >> 9] = DIRTY', note: 'Right-shifting by 9 bits divides by 512—finding the exact card index in 1 CPU cycle.' },
      { line: '// minor: roots + objects in dirty cards', note: 'Clean cards are skipped completely, keeping minor pauses tiny.' },
    ],
    flip: 'Turn the card barrier off and store an old → young pointer. The minor collection frees the young object while the old one still points at it. Same lost-object bug, no colours involved.',
    transfer: {
      q: 'Held-out case: card size changed to 4,096 bytes with 64-byte objects. One dirty card. How many old objects are scanned at most, and why might that be the wrong trade?',
      options: ['64: finer cards cost more table bytes, coarser cards scan more objects', '8: card size does not change scanning', '1: only the written object'],
      answer: 0,
      why: '4,096 ÷ 64 = 64 objects per card. The table is 8× smaller, but every dirty card drags 64 objects into the pause. Card size is a dial between table memory and pause time.',
    },
    takeaway: {
      summary: 'A card table lets minor GC scan only dirty 512-byte old regions, keeping young-generation pauses tiny.',
      next: 'Even with fast minor collections, freeing scattered objects leaves Swiss-cheese gaps in memory. Lesson 8 shows how copying collectors compact them cleanly.',
    },
  },
  {
    id: 'copying',
    act: 'Act III · Lesson 8 of 9',
    navLabel: '8 · Sliding Live Boxes Together',
    title: '8. Evacuation, forwarding pointers and compaction',
    subtitle: 'Eliminate memory holes completely by evacuating live objects tightly into a fresh space with forwarding pointers.',
    hook: `<p>Mark-sweep leaves freed objects as holes between live ones. Over time the heap looks like Swiss cheese: lots of free bytes, no gap big enough for a large object. That is <b>fragmentation</b>.</p>
<p>A <b>copying collector</b> avoids it. The heap is split into two halves, <b>from-space</b> and <b>to-space</b>. Reachable objects are copied, one after another, into to-space. Garbage is simply never copied. Afterwards the live objects sit packed together: the heap is <b>compacted</b>.</p>
<p>One snag: an object with two incoming pointers must be copied once, not twice. So the old copy stores a <b>forwarding pointer</b>, the new address, and every later pointer to it reads that instead.</p>`,
    teach: `<p>Standard mark-sweep frees objects in place, leaving empty gaps scattered between survivors—a problem called <strong>fragmentation</strong>. You might have 100 MB of total free RAM, yet fail to allocate a 1 MB array because no single gap is big enough.</p>
<p>A <strong>copying collector</strong> eliminates gaps by splitting memory into two halves: <strong>from-space</strong> (current objects) and <strong>to-space</strong> (empty). It copies only live objects tightly into to-space—never touching garbage—so survivors emerge perfectly <strong>compacted</strong> side-by-side.</p>
<p>What if two pointers both point to the same object <code>B</code>? The first pointer copies <code>B</code> to to-space and stamps a <strong>forwarding pointer</strong> (<code>o.fwd</code> = new address) onto the old copy in from-space. When the second pointer arrives at old <code>B</code>, it sees the forwarding pointer and reuses the exact same new address without making a duplicate copy.</p>`,
    worked: {
      title: 'Worked Example: Copying A (Which Holds Two Pointers to 32-Byte B)',
      steps: [
        'From-space holds <code>A</code> (pointing to <code>[B, B]</code>), garbage <code>G1</code>, live <code>B</code> (32 bytes), and garbage <code>D</code>.',
        'Copy root <code>A</code> to to-space address <code>0</code>. Next scan <code>A</code>\'s first slot (<code>B</code>): copy <code>B</code> (32 bytes) to to-space address <code>32</code> and stamp <code>B.fwd = 32</code>.',
        'Scan <code>A</code>\'s second slot (also <code>B</code>): see <code>B.fwd = 32</code> already exists! Copy 0 bytes and point the second slot to <code>32</code> too.',
        'Result: <code>64</code> live bytes copied total (<code>A + B</code>), <code>0</code> holes in to-space, and <code>G1, D</code> reclaimed automatically without ever reading them.',
      ],
      result: 'Forwarding pointers prevent duplicate copies, and work depends strictly on live bytes—never dead garbage.',
    },
    predict: {
      q: 'Root → A. A has two slots, both pointing to B. B is 32 bytes. How many bytes does the collector copy for B, and what do A\'s two new slots hold?',
      options: ['64 bytes, two different copies of B', '32 bytes, both slots hold the same new address', '32 bytes, one slot still points into from-space'],
      answer: 1,
      reveal: 'The first slot copies B and leaves a forwarding pointer in the old B. The second slot finds the forwarding pointer and takes the address. One copy, two identical slots. Without forwarding, B would be duplicated and the program would see two objects where it had one.',
    },
    lab: 'copying',
    labIntro: 'Step the copy. To-space is the grey queue itself: the scan pointer chases the allocation pointer until they meet.',
    labSteps: [
      'Click <strong>Step</strong> repeatedly and watch <code>B</code> get copied once (<code>B→@32</code>) while the second slot takes the forwarding pointer (<code>forwards 1</code>).',
      'Toggle <strong>Garbage between A and B</strong> to <strong>On</strong> and step through: notice garbage <code>G1, G2, D</code> vanish completely in to-space (<code>holes after: 0</code>).',
      'Toggle <strong>Second root → B</strong> to <strong>On</strong> and confirm B is still copied only once.',
    ],
    code: [
      'copy(o): if o.fwd: return o.fwd',
      '  o.fwd = alloc(to, o); return o.fwd',
      'scan = 0',
      'while scan < to.top:',
      '  to[scan].refs = map(copy); scan++',
    ],
    codeNote: '<code>o.fwd</code> is the forwarding pointer left in the old copy. <code>alloc(to, o)</code> copies <code>o</code> to the end of to-space and bumps <code>to.top</code>, the allocation pointer. Objects between <code>scan</code> and <code>to.top</code> are copied but not yet scanned: they are the grey ones.',
    codeWalkthrough: [
      { line: 'if o.fwd: return o.fwd', note: 'Returns the already-evacuated address immediately so shared objects are never duplicated.' },
      { line: 'while scan < to.top: to[scan].refs = map(copy); scan++', note: 'Cheney’s algorithm: to-space itself acts as the Grey queue—zero extra queue memory needed.' },
    ],
    flip: 'Add a second root pointing straight at B. Still one copy. Now add garbage objects between A and B in from-space: the holes vanish from to-space because nothing copies them. Cost is paid per live byte, never per dead one.',
    transfer: {
      q: 'Held-out case: a 100 MB from-space with 5 MB live. Mark-sweep walks all 100 MB. The copying collector touches how much?',
      options: ['100 MB: it must find the live objects', 'About 5 MB: it copies live bytes and never reads garbage', '50 MB: half the heap'],
      answer: 1,
      why: 'Copying is proportional to the live set. The empty 95 MB is reclaimed by flipping which half is "to-space". That is also why young generations are copying collectors: almost nothing survives, so almost nothing is copied.',
    },
    takeaway: {
      summary: 'Copying evacuation packs live objects into to-space with zero fragmentation, using forwarding pointers so shared targets copy once.',
      next: 'Lesson 9 brings everything together in a live stress arena pitting hostile mutators against pause budgets and write barriers.',
    },
  },
  {
    id: 'capstone',
    act: 'Act III · Lesson 9 of 9',
    navLabel: '9 · Stress Capstone',
    title: '9. Capstone: pause budget, floating garbage and a hostile mutator',
    subtitle: 'Put pause budgets, slice interleaving, and Dijkstra vs. Yuasa barriers under adversarial stress across 40 seeds.',
    hook: `<p>Everything together. A heap of 40 objects. The collector runs in slices: it scans a few grey objects, then the mutator gets a turn. The slice length is the <b>pause budget</b>.</p>
<p>The mutator is written to be hostile. Every turn it copies a pointer to a white object into a black object, then deletes the old path to that object: the lesson 1 move, repeated.</p>`,
    teach: `<p>Real runtimes balance a three-way tug-of-war: <strong>low pause latency</strong> (short marking slices), <strong>correctness</strong> (zero lost live objects), and <strong>memory overhead</strong> (keeping floating garbage small).</p>
<p>When your <strong>pause budget</strong> is tight—say <code>0.1 ms</code> per slice—the collector marks only 2 objects at a time before handing the CPU back to your app. That gives a hostile mutator dozens of chances to create Black→White pointers and break old Grey paths.</p>
<p>With no write barrier, short slices lose live objects on every seed. Raise the pause budget high enough (<code>2.0 ms</code>) to mark the whole 40-object heap in one shot, and you've quietly reverted to stop-the-world! Only a write barrier lets you have <em>both</em> sub-millisecond pauses and 100% memory safety.</p>`,
    worked: {
      title: 'Worked Example: 0.1 ms Slice Budget vs. 2.0 ms Budget on 40 Objects',
      steps: [
        'Each object scan costs <code>0.05 ms</code>. A <code>0.1 ms</code> budget scans <code>0.1 ÷ 0.05 = 2</code> objects per pause, leaving ~20 hostile mutator turns.',
        '<strong>Barrier OFF at 0.1 ms:</strong> Multiple live objects lose their grey paths and are freed (red rings appear in the heap).',
        '<strong>Dijkstra or Yuasa ON at 0.1 ms:</strong> Longest pause stays <code>0.10 ms</code>, and <code>lost live objects = 0</code> across all 40 random seeds.',
        '<strong>Raise Pause budget to 2.0 ms:</strong> <code>2.0 ÷ 0.05 = 40</code> objects scanned in one shot—back to stop-the-world (0 mutator turns, 0 lost, 2.0 ms pause).',
      ],
      result: 'A write barrier is the exact price you pay to shrink pauses from seconds to sub-millisecond slices safely.',
    },
    predict: {
      q: 'Barrier off, 30 hostile turns, pause budget 0.1 ms. How many live objects does the sweep free?',
      options: ['Zero: the collector finishes before the mutator does much', 'Several: each turn can lose one object', 'All 40'],
      answer: 1,
      reveal: 'Each turn, the newly black-held object loses its grey path. The collector never revisits black. A short budget means many turns before marking ends, and every turn is a chance to lose an object. Switch either barrier on and the count is zero, every seed.',
    },
    lab: 'capstone',
    labIntro: 'Each pause is one <b>slice</b>: the collector scans budget ÷ 0.05 ms objects (2 at 0.1 ms, 40 at 2 ms), then the mutator takes one turn. The <b>seed</b> picks which random hostile stores the mutator makes. Change barrier, pause budget and seed. The readout shows lost live objects, floating garbage, longest pause and the invariant check after the last write.',
    labSteps: [
      'Start with <strong>OFF</strong> and <strong>Pause budget = 0.10 ms</strong>: notice thick red rings showing multiple lost live objects.',
      'Flip <strong>Write barrier</strong> to <strong>Dijkstra</strong> or <strong>Yuasa</strong> and drag <strong>Mutator seed</strong> across 1..40: confirm <code>lost live objects: 0</code> on every seed.',
      'Switch back to <strong>OFF</strong> and drag <strong>Pause budget</strong> all the way to <code>2.00 ms</code>: watch lost objects hit 0 because the collector stopped yielding.',
    ],
    code: [
      'while not marker.done:',
      '  pause(budget): marker.step() x N',
      '  mutator.turn()  // hostile store pair',
      'sweep()',
      '// lost = freed and still reachable',
    ],
    codeNote: 'Each iteration slices marking to stay under the pause budget while yielding to mutator writes.',
    codeWalkthrough: [
      { line: 'pause(budget): marker.step() x N', note: 'Caps each pause at N = budget / 0.05 ms objects before yielding to the application.' },
      { line: 'mutator.turn() // hostile store pair', note: 'Without a write barrier, each mutator slice can break invariants and orphan live objects.' },
    ],
    flip: 'Raise the pause budget to 2 ms. The collector finishes in one slice: no turns for the mutator, no lost objects even with the barrier off, and no floating garbage either. That is stop-the-world from lesson 3, rediscovered. The barrier is the price of a short pause.',
    transfer: {
      q: 'Held-out case: a runtime promises pauses under 1 ms on a 4 GB heap and uses no write barrier at all. Which statement must be true?',
      options: ['It cannot be correct: the mutator can hide pointers from the marker', 'It is fine if the heap is mostly garbage', 'It is fine if it uses reference counting with a cycle collector that also runs concurrently with no barrier'],
      answer: 0,
      why: 'Short pauses mean the mutator runs during marking. Any store into a black object can break the strong invariant, and any deletion can break the weak one. Without a barrier on at least one of those, a live object can be lost. Concurrent counting has the same interleaving problem.',
    },
    takeaway: {
      summary: 'Concurrent garbage collectors achieve sub-millisecond pauses by combining tri-color slicing, Dijkstra/Yuasa write barriers, card tables, and copying compaction.',
      next: 'You now understand the core mechanics behind Go’s GC, Java’s G1/ZGC, and V8’s Orinoco—run all 21 local Node collector tests anytime from the course repo.',
    },
  },
];
