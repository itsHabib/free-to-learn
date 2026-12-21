// The browser lessons and Start Here primer.
(function () {
  const startHere = {
    navLabel: "Start Here: What & Why",
    title: "What Are Lock-Free Ring Buffers & Order Books, and Why Do Real-Time Systems Use Them?",
    subtitle:
      "A 3-minute, zero-jargon guide to why OS locks freeze fast threads, how CPU cores share 64-byte cache lines, and how an exchange order book works.",
    speedLadder: [
      {
        id: "l1",
        label: "1. Local L1 Cache (~1 ns)",
        ns: 1,
        cycles: "~4 cycles",
        title: "Data already sitting inside this CPU core’s private L1 cache",
        body: "Each CPU core has a tiny, ultra-fast private shelf called L1 cache. Reading or writing a counter that already lives exclusively in your own L1 cache takes about 1 nanosecond (~4 clock cycles).",
        verdict: "Fast path: millions of operations per second with zero waiting.",
      },
      {
        id: "bounce",
        label: "2. Cross-Core Cache Bounce (~50 ns)",
        ns: 50,
        cycles: "~42 cycles",
        title: "Two CPU cores fight over the same 64-byte chunk (false sharing)",
        body: "CPU cores do not fetch single variables—they fetch 64-byte blocks called cache lines. If Core A writes head at byte 0 and Core B writes tail at byte 8 on the same 64-byte line, the cores must ship that line back and forth on every write.",
        verdict: "Hidden tax: ~12× slower per write, even without any lock!",
      },
      {
        id: "ram",
        label: "3. Main RAM Trip (~100 ns)",
        ns: 100,
        cycles: "~250 cycles",
        title: "Going all the way out to main memory (RAM)",
        body: "When data is not in any CPU cache—or when heap allocations (new / malloc) scatter objects across memory—the core stalls waiting for main RAM, roughly 100× slower than L1 cache.",
        verdict: "Unpredictable: heap allocations also trigger garbage-collector (GC) pauses or allocator stalls.",
      },
      {
        id: "mutex",
        label: "4. OS Mutex Lock Sleep (~10,000 ns)",
        ns: 10000,
        cycles: "~25,000+ cycles",
        title: "Operating-system mutex lock puts a waiting thread to sleep",
        body: "A normal mutex lock asks the OS kernel to block a thread when another thread holds the lock. Saving registers, switching threads, and waking back up burns 5,000–20,000 nanoseconds (microseconds)—an eternity for audio or trading.",
        verdict: "Deadly for real-time: misses a 2.9 ms game audio buffer or loses exchange fills.",
      },
    ],
    workloads: [
      {
        id: "audio",
        label: "Game Audio Thread",
        desc: "Your speaker needs 128 samples every 2.9 milliseconds. A single OS mutex lock or heap allocation pause creates an audible click or crackle.",
      },
      {
        id: "uring",
        label: "Linux io_uring Kernel Queue",
        desc: "Your app and the Linux kernel share a fixed circular ring buffer in memory so millions of disk and network requests pass across without locking or thousands of slow OS kernel calls.",
      },
      {
        id: "exchange",
        label: "Financial Order Book",
        desc: "Market quotes arrive in bursts of hundreds of thousands per second. One lock contention spike or garbage-collector (GC) pause pushes 99th-percentile (P99) tail latency off a cliff.",
      },
    ],
    glossary: [
      {
        term: "Mutex Lock",
        kind: "danger",
        desc: "A software gatekeeper where only one thread enters at a time. Waiting threads are put to sleep by the OS kernel, costing microseconds to wake up.",
      },
      {
        term: "64-Byte Cache Line",
        kind: "info",
        desc: "The fixed 64-byte parcel CPU cores use to move memory between caches. Touching byte 0 and byte 8 moves the exact same parcel.",
      },
      {
        term: "Atomic Instruction",
        kind: "safe",
        desc: "A hardware CPU instruction (like Compare-And-Swap) that reads, checks, and updates an 8-byte number in one unbreakable step—no OS sleep needed.",
      },
      {
        term: "Ring Buffer (SPSC)",
        kind: "safe",
        desc: "A fixed preallocated array that wraps around like a clock face. One producer writes at head; one consumer reads at tail. Zero heap allocations.",
      },
      {
        term: "Bid & Ask",
        kind: "info",
        desc: "In an order book, a Bid is a buyer’s offer (highest price wins first). An Ask is a seller’s offer (lowest price wins first).",
      },
      {
        term: "Tail Latency (P99)",
        kind: "danger",
        desc: "The 99th-fastest request out of 100. Averages can look great while the slowest 1% stall on cache bounces or lock waits.",
      },
    ],
    acts: [
      {
        kicker: "Part 1 · Lessons 1–3",
        title: "Cache Lines & Single-Writer Rings",
        desc: "Separate 64-byte cursors to eliminate false sharing, wrap ring tickets with bitmasks, and publish payloads safely with release/acquire ordering.",
      },
      {
        kicker: "Part 2 · Lessons 4–5",
        title: "Multiple Writers Without Locks",
        desc: "Claim slots with Compare-And-Swap (CAS), cool down colliding retries with backoff, and stop ABA pointer reuse bugs with epoch guards.",
      },
      {
        kicker: "Part 3 · Lessons 6–8",
        title: "Fixed-Pool Order Book & Tail Exam",
        desc: "Match limit and market orders by best price then arrival time from preallocated slots, enforce ring backpressure, and fix P99 latency spikes.",
      },
    ],
  };

  const lessons = [
    {
      name: "False sharing",
      title: "Two cores, one cache line.",
      group: "Memory layout",
      teach: `<p>Every CPU core keeps a tiny, ultra-fast private scratchpad called its <strong>L1 cache</strong>, backed by a larger <strong>L3 (shared chip cache)</strong> that all cores can read. Cores do not move single 8-byte variables between caches—they move fixed 64-byte chunks called <strong>cache lines</strong>.</p>
<p>In a lock-free queue, Core A updates the write ticket (<code>head</code>) at bytes <code>0–7</code> while Core B updates the read ticket (<code>tail</code>) at bytes <code>8–15</code>. Even though the cores never touch each other’s variable, both 8-byte numbers sit inside the exact same 64-byte line (bytes <code>0–63</code>).</p>
<p>CPU hardware enforces a rule called <strong>MESI ownership</strong>, tracking four states for each cache line: <code>M</code> (<strong>Modified</strong> — one core owns the only writable, changed copy), <code>E</code> (<strong>Exclusive</strong> — clean on 1 core), <code>S</code> (<strong>Shared</strong> — clean on both cores), and <code>I</code> (<strong>Invalid</strong> — stale/unusable). Whenever Core B writes <code>tail</code>, Core A’s copy turns Invalid (<code>I</code>), forcing Core A to fetch the line back across cores on its next write—a slowdown called <strong>false sharing</strong>.</p>`,
      worked: {
        title: "Worked Example: Packing 0–15 vs. Adding 56 Bytes of Padding",
        steps: [
          "<strong>Packed (0 B gap):</strong> <code>head</code> lives at bytes <code>0–7</code> and <code>tail</code> lives at bytes <code>8–15</code>. Both lie inside Line 0 (bytes <code>0–63</code>).",
          "Core A writes <code>head</code> → Core A takes exclusive ownership of Line 0. Next, Core B writes <code>tail</code> → hardware invalidates Core A’s copy and ships Line 0 to Core B (<code>42</code> extra transfer cycles).",
          "<strong>Padded (56 B gap):</strong> Leave 56 unused bytes after <code>head</code> (bytes <code>8–63</code>). Now <code>tail</code> starts at byte <code>64</code>, inside Line 1 (bytes <code>64–127</code>).",
          "Core A keeps Line 0 in L1 forever; Core B keeps Line 1 in L1 forever. Zero cross-core bounces.",
        ],
        result: "Over 100 alternating writes, separating the two counters by 56 bytes cuts modeled time from 4,800 cycles down to 1,000 cycles (4.8× faster).",
      },
      intro:
        "Trading engines pass orders between threads without pausing for locks: one core writes into a fixed ring (head counter) while another core reads out (tail counter). Each counter takes 8 bytes. Explore the cache simulator below, then predict whether the two cores can write at full speed.",
      caption:
        "Each cell is one byte. The CPU keeps these 64 bytes together in a block called a cache line.",
      question: "With head at bytes 0–7 and tail at bytes 8–15, can both cores keep writing their own counter at full speed?",
      choices: [
        "Yes. They write different variables.",
        "No. They share one 64-byte block of bytes.",
      ],
      answer: 1,
      reason:
        "A core must own the whole 64-byte cache line to write even one byte. When Core B writes tail after Core A writes head, Core A loses its writable copy and must fetch the line back. This is false sharing.",
      task: "Step through two alternating writes with 0 B padding, then switch to 56 B padding and repeat the same two writes. Watch ownership bounces drop to zero.",
      rule: "Start with head at byte 0 of a 64-byte line. Eight bytes for head plus 56 bytes of padding put tail at byte 64. Each writer can now keep its own line. In the C++ sketch, alignas(64) starts the struct on a cache-line boundary.",
      code: "struct alignas(64) Cursors {\n  std::atomic<std::uint64_t> head;  // bytes 0–7 here\n  std::byte pad[56];\n  std::atomic<std::uint64_t> tail;  // starts at byte 64\n};\nstatic_assert(offsetof(Cursors, tail) == 64);",
      codeWalkthrough: [
        { line: "alignas(64)", note: "Forces the first field to start cleanly on a 64-byte cache-line boundary." },
        { line: "std::byte pad[56];", note: "Fills bytes 8–63 so the next counter cannot share Line 0." },
        { line: "offsetof(Cursors, tail) == 64", note: "Compile-time check guaranteeing tail lands at byte 64 (Line 1)." },
      ],
      transfer:
        "Two counters are already on separate cache lines. Now both cores increment head. Would adding even more padding remove those transfers?",
      fixes: ["Yes, double the gap.", "No, both cores need the same bytes."],
      fix: 1,
      why: "Both writers need the exact same cache line containing head. Moving tail again only helps when writers modify separate data.",
      takeaway: {
        summary: "False sharing happens when two cores write different variables inside the same 64-byte cache line. Padding independent counters to separate lines eliminates cross-core bounces.",
        next: "Next, we put head and tail to work driving a fixed-size circular ring buffer with zero heap allocations.",
      },
      source: "cache-sim.js",
    },
    {
      name: "Ring buffer",
      title: "Make four slots go round.",
      group: "Queue mechanics",
      teach: `<p>Allocating a new object with <code>new</code> or <code>malloc</code> on every incoming message can stall a thread for microseconds. Instead, high-speed queues preallocate one fixed array of <code>N</code> slots up front and reuse those slots forever like a clock face—a <strong>ring buffer</strong>.</p>
<p>To avoid two writers fighting or needing locks, a <strong>single-producer, single-consumer (SPSC)</strong> ring gives one thread ownership of <code>head</code> (the running count of pushed items, or <strong>tickets</strong>) and the other thread ownership of <code>tail</code> (the running count of popped items).</p>
<p>How do we turn an ever-growing ticket (<code>0, 1, 2, 3, 4, 5...</code>) into an array index inside <code>0..N-1</code> without slow division (<code>%</code>)? When <code>N</code> is a power of two (like <code>4 = 100₂</code>), subtracting 1 gives an all-ones binary <strong>bitmask</strong> (<code>3 = 011₂</code>). Bitwise AND (<code>ticket &amp; (N - 1)</code>) keeps only the bottom bits, wrapping cleanly around the ring—while <code>(head - tail) &gt;&gt;&gt; 0</code> performs <strong>unsigned 32-bit wrap-around subtraction</strong> to count occupied slots accurately even after 32-bit counters roll past zero!</p>`,
      worked: {
        title: "Worked Example: Mapping Tickets onto a 4-Slot Ring (Mask = 3)",
        steps: [
          "Capacity <code>N = 4</code>, so <code>mask = 4 - 1 = 3</code> (in binary: <code>011</code>). Start with <code>head = 0, tail = 0</code>.",
          "Push 4 items: tickets <code>0, 1, 2, 3</code> map to slots <code>0 &amp; 3 = 0</code>, <code>1 &amp; 3 = 1</code>, <code>2 &amp; 3 = 2</code>, <code>3 &amp; 3 = 3</code>. Now <code>(head - tail) &gt;&gt;&gt; 0 = 4 === capacity</code> (ring is full).",
          "Consumer pops 1 item at <code>tail = 0</code> (slot <code>0</code>) and sets <code>tail = 1</code>. Slot <code>0</code> is now free.",
          "Producer pushes ticket <code>4</code> (binary <code>100</code>): <code>4 &amp; 3 = 100 &amp; 011 = 0</code>. Ticket <code>4</code> lands cleanly in free slot <code>0</code>!",
        ],
        result: "Keeping ever-growing tickets lets (head - tail) >>> 0 (unsigned 32-bit wrap-around subtraction) distinguish empty (0) from full (N) in one operation.",
      },
      intro:
        "Four slots carry work from one writer to one reader. A ticket counts each item the writer adds. The first four tickets use slots 0, 1, 2 and 3. The reader has already taken ticket 0. Step the ring simulator below, then choose where ticket 4 goes.",
      caption:
        "The slot number repeats every four tickets. The ticket itself keeps counting up.",
      question: "After ticket 0 is read, where does the writer place ticket 4 in a 4-slot ring?",
      choices: [
        "Slot 0, which is free again.",
        "Slot 3, beside the last ticket.",
      ],
      answer: 0,
      reason:
        "Ticket 4 wraps around to slot 0 because 4 & 3 = 0. With four slots, the bottom two bits of a ticket give its slot, while the full ticket count distinguishes empty from full.",
      task: "Push 4 items to fill the ring, try one extra write (watch it return false), pop one item, then push again and watch head wrap back to slot 0.",
      rule: "A single-producer, single-consumer ring (SPSC) gives each counter one writer. With N slots (a power of two), ticket & (N − 1) keeps the low bits. In JavaScript, >>> 0 keeps (head - tail) as an unsigned 32-bit count even if the counter rolls past 2^32 − 1.",
      code: "if (((head - tail) >>> 0) === capacity) return false;\nslots[head & (capacity - 1)] = value;\n// Publish the new head after the slot is ready.\nhead = (head + 1) >>> 0;",
      codeWalkthrough: [
        { line: "((head - tail) >>> 0) === capacity", note: "Unsigned subtraction gives exact item count even across 32-bit integer wraparound." },
        { line: "slots[head & (capacity - 1)] = value;", note: "Bitwise AND with (N - 1) wraps any power-of-two ring index in 1 CPU cycle." },
        { line: "head = (head + 1) >>> 0;", note: "Advances the write ticket only after the payload is safely stored in slots." },
      ],
      transfer:
        "A teammate sets capacity to 6 (not a power of two). Ticket 2 should use slot 2. What does 2 & (6 − 1) actually give?",
      fixes: [
        "2, so six slots are safe.",
        "0, so two tickets collide on slot 0.",
      ],
      fix: 1,
      why: "In binary, 2 is 010 and 6 − 1 = 5 is 101. 010 AND 101 equals 000 (slot 0)—the exact same slot as ticket 0! Bitmask indexing requires power-of-two capacity.",
      takeaway: {
        summary: "A power-of-two SPSC ring maps growing tickets to slots with a 1-cycle bitwise mask (&) and uses unsigned subtraction to detect full vs. empty with zero allocations.",
        next: "Next, we ensure the consumer never reads half-written data before the producer finishes storing it.",
      },
      source: "ring-buffer.js",
    },
    {
      name: "Memory ordering",
      title: "Publish the goods first.",
      group: "Queue mechanics",
      teach: `<p>Modern CPU cores do not always execute memory writes in the exact order your code lists them—write buffers and compiler optimizations can reorder independent stores so another core sees them backwards.</p>
<p>Suppose a producer writes <code>slot = 42</code> and then sets <code>ready = 1</code>. If both writes use <strong>relaxed atomics</strong> (which only prevent torn half-bytes on one variable, with zero cross-variable ordering), Core B can observe <code>ready === 1</code> while still reading the stale initial <code>0</code> from <code>slot</code>!</p>
<p>To prevent that race without a lock, C++/Rust/hardware use a <strong>memory barrier (fence)</strong>—a rule forbidding the CPU and compiler from reordering memory operations across that line—packaged as a <strong>release-acquire pair</strong>: a <strong>release store</strong> on <code>ready = 1</code> guarantees all earlier writes (<code>slot = 42</code>) finish first; a matching <strong>acquire load</strong> on the reader guarantees a strict <strong>happens-before</strong> order so it sees everything published before that release.</p>`,
      worked: {
        title: "Worked Example: Relaxed Reordering vs. Release-Acquire Fence",
        steps: [
          "Initial state: <code>slot = 0</code>, <code>ready = 0</code>.",
          "Writer runs: (1) <code>slot = 42</code>, (2) <code>ready = 1</code>.",
          "<strong>Relaxed mode:</strong> Core A’s write buffer flushes <code>ready = 1</code> to cache before <code>slot = 42</code> arrives. Core B sees <code>ready === 1</code> and reads <code>slot === 0</code> (stale bug!).",
          "<strong>Release-Acquire mode:</strong> Writer’s <code>release</code> store forces <code>slot = 42</code> to become visible first. Reader’s <code>acquire</code> load synchronizes with it and always reads <code>slot === 42</code>.",
        ],
        result: "Release on the producer side paired with acquire on the consumer side guarantees a happens-before bridge (slot=42 happens before ready=1 is observed) with zero mutex locks.",
      },
      intro:
        "A writer puts 42 in a slot, then raises a ready flag. A reader sees the flag and looks in the slot. Both fields are atomic (no torn bytes). Step the handoff lab below, then decide what the flag proves when there is no cross-field ordering.",
      caption:
        "The writer issues two stores. The reader uses the flag as permission to inspect the slot.",
      question:
        "With relaxed ordering (no barrier between the two fields), can the reader see ready = 1 and still read the old 0 from slot?",
      choices: [
        "No. The writer wrote 42 in source order first.",
        "Yes. The two stores can become visible to Core B out of order.",
      ],
      answer: 1,
      reason:
        "Relaxed atomics only protect one variable at a time. Without a release store paired with an acquire load, Core B can see ready = 1 before the write to slot = 42 reaches its cache.",
      task: "Toggle between Relaxed and Release-Acquire ordering in the simulator below and step through the handoff to watch what value the reader loads.",
      rule: "A release store publishes all earlier writes by that thread. An acquire load that sees that release store brings all of those writes into view. The consumer uses the same pair in reverse when updating tail so the producer does not overwrite an unread slot.",
      code: "slot.store(42, std::memory_order_relaxed);\nready.store(true, std::memory_order_release);\n// On the reader:\nif (ready.load(std::memory_order_acquire))\n  use(slot.load(std::memory_order_relaxed));",
      codeWalkthrough: [
        { line: "ready.store(true, std::memory_order_release)", note: "Barrier: forbids slot.store(42) from drifting past this point." },
        { line: "ready.load(std::memory_order_acquire)", note: "Pairs with release: once true, the reader is guaranteed to see slot = 42." },
      ],
      transfer:
        "Each core sets its own flag with release and reads the other core’s flag with acquire. Can both reads still see the initial zero?",
      fixes: [
        "Yes, neither acquire is guaranteed to see the other core’s store yet.",
        "No, acquire always waits until the other core writes.",
      ],
      fix: 0,
      why: "Acquire only orders operations AFTER a release it actually observes—it does not block or wait. Both cores can complete their own reads before the other store propagates (classic store-buffering).",
      takeaway: {
        summary: "Release-acquire pairs publish multi-field payloads safely across cores without locks: release commits earlier writes, acquire makes them visible once observed.",
        next: "Next, what happens when TWO writers try to push into the queue at the exact same time?",
      },
      source: "ring-buffer.js",
    },
    {
      name: "Competing writers",
      title: "Claim the next ticket.",
      group: "Shared ownership",
      teach: `<p>When only one producer writes <code>head</code>, it never competes with anyone. As soon as <strong>two or more writers</strong> share the queue, both might read <code>next = 7</code> at the same instant and try to write <code>8</code>—overwriting each other’s item!</p>
<p>Hardware solves this with <strong>Compare-And-Swap (CAS)</strong>: a single unbreakable CPU instruction that says, <em>“Check if <code>next</code> still equals my expected <code>7</code>. If yes, replace it with <code>8</code> and return true. If someone else changed it first, leave memory untouched and return false.”</em></p>
<p>When writers collide, immediately hammering CAS in a tight loop wastes cache-line bounces. Adding <strong>backoff</strong> (waiting a short pause before retrying) cuts wasted failed CAS attempts dramatically.</p>`,
      worked: {
        title: "Worked Example: Two Writers Racing on Ticket 7",
        steps: [
          "Both Writer A and Writer B read <code>next = 7</code>.",
          "Writer A runs <code>CAS(expected=7, desired=8)</code> first → succeeds! <code>next</code> is now <code>8</code>, and A owns ticket <code>7</code>.",
          "Writer B runs <code>CAS(expected=7, desired=8)</code> → fails because <code>next</code> is <code>8</code>, not <code>7</code>. CAS updates B’s local variable to <code>8</code>.",
          "With backoff enabled, B pauses 2 turns instead of slamming the cache line repeatedly, then succeeds cleanly on <code>CAS(8, 9)</code>.",
        ],
        result: "Same number of successful tickets claimed (3 each), but spaced backoff slashes failed CAS retries from 3 down to 1.",
      },
      intro:
        "Two writers both see ticket 7 as the next free ticket. Each wants to change it to 8 using Compare-And-Swap (CAS). Run the contention simulator below, then predict what happens to Writer B’s original claim.",
      caption:
        "Both writers expect 7. Once a claim succeeds, the next free ticket is 8.",
      question:
        "Writer A changes 7 to 8 first. What happens when Writer B runs CAS expecting 7?",
      choices: [
        "B also owns ticket 7.",
        "B’s CAS fails, leaves 8 intact, and B must retry with the new ticket.",
      ],
      answer: 1,
      reason:
        "CAS checks memory against B’s expected 7. Because the value is now 8, the comparison fails without overwriting A’s claim, forcing B to read 8 and retry.",
      task: "Compare Tight Retry vs. Spaced Backoff in the simulator. Watch how both finish the same 6 tickets while backoff cuts failed CAS attempts.",
      rule: "Backoff means pausing briefly before retrying a failed CAS so colliding writers do not bounce the cache line nonstop. Remember: winning a ticket claim only reserves the slot—the writer must still fill it and publish a ready flag before a consumer can read it.",
      code: "auto ticket = next.load();\nwhile (!next.compare_exchange_weak(ticket, ticket + 1)) {\n  pause_before_retry();  // ticket now holds the observed value\n}\n// Claim won. Fill the slot, then publish it.",
      codeWalkthrough: [
        { line: "compare_exchange_weak(ticket, ticket + 1)", note: "Atomically swaps next to ticket+1 only if next still equals ticket; on failure, refreshes ticket." },
        { line: "pause_before_retry()", note: "Backs off briefly so cores stop fighting over the shared cache line." },
      ],
      transfer:
        "Writer A wins a CAS ticket claim and gets paused by the OS before filling the slot. Can a reader treat the advanced claim counter as proof the slot is ready?",
      fixes: [
        "Yes, the CAS claim was atomic.",
        "No, the reader must wait until the slot itself is marked published.",
      ],
      fix: 1,
      why: "CAS only assigned Writer A a ticket number; the payload bytes have not been written yet. Each slot needs its own sequence/ready stamp published after filling.",
      takeaway: {
        summary: "CAS lets multiple writers claim unique tickets without mutex locks, and backoff reduces cache-line thrashing when writers collide.",
        next: "Next, we uncover a subtle trap when slots are freed and reused: the ABA problem.",
      },
      source: "ring-buffer.js",
    },
    {
      name: "ABA & safe reuse",
      title: "The same slot, twice.",
      group: "Shared ownership",
      teach: `<p>Lock-free stacks and pools often store a pointer (or slot index) to the front free item. Suppose Reader 1 looks at the front: it sees slot <code>A</code>, whose next pointer is <code>B</code>, and Reader 1 pauses before executing its CAS.</p>
<p>While Reader 1 is asleep, another worker pops <code>A</code>, pops <code>B</code> (putting <code>B</code> into active use!), and later frees <code>A</code> back onto the front of the list. Now the front says <code>A</code> again!</p>
<p>When Reader 1 wakes up, its address-only CAS checks: <em>“Is the front still <code>A</code>?”</em> Yes! So CAS blindly installs stale <code>B</code> as the new free front—corrupting live data. This classic bug is the <strong>ABA problem</strong>. Defenses attach a monotonically increasing <strong>version tag</strong> to CAS, and delay freeing memory until active readers exit their <strong>epoch</strong> (a tracked active generation).</p>`,
      worked: {
        title: "Worked Example: Address-Only CAS vs. Tagged CAS & Epoch Guard",
        steps: [
          "Free list starts as <code>A → B</code>. Reader 1 reads <code>head = A</code> and <code>next = B</code>, then pauses.",
          "Worker pops <code>A</code> and <code>B</code> (<code>B</code> is now live!), then pushes <code>A</code> back. Head is <code>A</code> again, but tag changed <code>(A, v1) → (A, v3)</code>.",
          "<strong>Unsafe (no tag):</strong> Reader 1’s CAS checks <code>head === A</code> → passes! Sets <code>head = B</code> (corrupting live slot <code>B</code>!).",
          "<strong>Tagged CAS / Epoch:</strong> Tag <code>v1 !== v3</code> rejects the stale CAS, and an <strong>EpochGuard</strong> refuses to reuse retired slots until every pre-existing reader leaves.",
        ],
        result: "Version tags catch stale CAS swaps; epoch reclamation guarantees no reader is still dereferencing recycled storage.",
      },
      intro:
        "One worker reads free slot A (pointing to B) and pauses. Another worker removes both, then pushes A back to the front. Replay all three modes below, then decide whether seeing A again is safe.",
      caption:
        "A → B → A names the changes at the front. The final A can belong to a new use of the slot.",
      question:
        "After A → B → A happens behind its back, is seeing A at the front enough for the paused worker to install its saved next slot B?",
      choices: [
        "Yes, the front address still matches A.",
        "No, B may already be in active use elsewhere.",
      ],
      answer: 1,
      reason:
        "A changed to B and back to A while the worker paused. Checking only the slot name misses that history and can link live slot B back onto the free list—the ABA problem.",
      task: "Step through Unsafe CAS, Tagged CAS, and Epoch Guard in the simulator to compare how each handles the A → B → A pause.",
      rule: "A version tag counts changes at the head; CAS compares (slot, tag) together. To keep memory itself safe while a reader holds a reference, readers enter an epoch before reading and leave when done. A retired slot waits until every older epoch drains before reuse.",
      code: "// Reader enters before it takes the pointer.\nenter_epoch();\nuse_current_slot();\nleave_epoch();\n// Remover retires the slot and checks older epochs\n// before giving its storage to a new owner.",
      codeWalkthrough: [
        { line: "enter_epoch(); ... leave_epoch();", note: "Announces that this reader may still hold pointers from the current epoch." },
        { line: "canReuse(retiredAt)", note: "Returns true only after every reader with epoch <= retiredAt has left." },
      ],
      transfer:
        "A stalled reader stays inside an old epoch while other workers keep retiring slots from a fixed-size pool. What happens?",
      fixes: [
        "Retired slots pile up waiting for the stalled reader until the pool runs out.",
        "A faster version tag frees those retired slots immediately.",
      ],
      fix: 0,
      why: "A stalled reader pins its epoch, blocking safe reuse of retired slots. Version tags only catch pointer swaps; they cannot reclaim memory safely while a reader still reads it.",
      takeaway: {
        summary: "ABA happens when a recycled address fools a stale CAS. Tagged CAS detects head changes, while epoch reclamation delays memory reuse until active readers finish.",
        next: "Next, we apply zero-allocation pools to build the actual exchange Order Book.",
      },
      source: "ring-buffer.js",
    },
    {
      name: "The order book",
      title: "Match price, then time.",
      group: "Matching engine",
      teach: `<p>An exchange <strong>order book</strong> matches buyers and sellers using two simple priorities: <strong>price first, then arrival time (FIFO)</strong>. Waiting buy offers are called <strong>bids</strong> (highest price leads); waiting sell offers are called <strong>asks</strong> (lowest price leads).</p>
<p>A <strong>limit order</strong> names the worst price a trader accepts (for example, “sell at 100 or higher”); if nobody matches immediately, it rests in the book. A <strong>market order</strong> trades immediately against the best waiting prices (producing one or more trade events called <strong>fills</strong>) and drops any unfilled remainder.</p>
<p>To keep latency flat with zero garbage-collection pauses, our order book never calls <code>new</code> on trades. It preallocates a fixed <strong>slot pool</strong> at startup and links orders at each price using array indices (<code>prev</code>/<code>next</code>), while a <strong>depth ladder</strong> sums waiting quantity at each price.</p>`,
      worked: {
        title: "Worked Example: Price-Time Priority Across Three Sellers",
        steps: [
          "Waiting asks: Ada offers <code>2 @ 101</code> (arrived 1st); Ben offers <code>2 @ 100</code> (arrived 2nd); Cy offers <code>2 @ 100</code> (arrived 3rd).",
          "A market buyer arrives wanting <code>3</code> units. Best price comes first: <code>100</code> beats <code>101</code>, so Ada waits.",
          "Between Ben and Cy at <code>100</code>, arrival time breaks the tie: Ben arrived first, so Ben fills <code>2</code> units.",
          "The buyer still needs <code>1</code> unit, so Cy fills <code>1</code> unit and keeps <code>1</code> unit resting in place at the front of <code>100</code>.",
        ],
        result: "Fills: Ben (2 @ 100), then Cy (1 @ 100). Ada (101) stays untouched, and Cy keeps FIFO priority.",
      },
      intro:
        "Three sellers are waiting: Ada asks 101, while Ben and Cy each ask 100 (Ben arrived earlier). Try submitting orders in the book lab below, then predict which seller fills a buyer’s first unit.",
      caption:
        "Each card gives a price and an amount. Each seller offers two units. The smaller ask is cheaper for the buyer.",
      question: "A buyer sends a market order for 3 units. Who sells the buyer the very first unit?",
      choices: [
        "Ada, the oldest seller overall.",
        "Ben, the oldest seller at the lowest price (100).",
      ],
      answer: 1,
      reason:
        "Price always comes before arrival time. Within the best price (100), FIFO arrival order picks Ben ahead of Cy. A partial fill updates quantity in place.",
      task: "Submit two sell limits at price 100, then a market buy for 3 units. Inspect the fills and cancel a resting order to watch its slot return to the free pool.",
      rule: "A limit order sets a worst acceptable price and rests if unfilled; a market order sweeps best available prices and never rests. All orders live inside a fixed preallocated pool linked by slot indices, so matching and canceling trigger zero heap allocations.",
      code: "const book = new LockfreeLab.OrderBook(4);\n// submit(kind, side, order ID, price, units)\nbook.submit('limit', 'sell', 11, 100, 2);\nbook.submit('limit', 'sell', 12, 100, 3);\nbook.submit('market', 'buy', 13, 0, 3);\n// Fills: 2 from order 11, then 1 from order 12.",
      codeWalkthrough: [
        { line: "new LockfreeLab.OrderBook(4)", note: "Preallocates exactly 4 order slots upfront—never allocates during trades." },
        { line: "book.submit('market', 'buy', 13, 0, 3)", note: "Sweeps best-price asks in FIFO order (order 11 first, then 1 from order 12)." },
      ],
      transfer:
        "A sell order has two units left after a partial fill. A brand-new seller joins at the exact same price with 10 units. Which order trades next?",
      fixes: [
        "The older order with two units left.",
        "The new order because it has a larger size.",
      ],
      fix: 0,
      why: "A partial fill reduces remaining quantity in place without losing queue position. Price-time priority always favors older resting orders at the same price.",
      takeaway: {
        summary: "Fixed-pool order books match by best price first, then FIFO arrival time, using preallocated slot indices so hot-path trades never allocate memory.",
        next: "Next, we connect an inbound ring and outbound reply ring around the matching worker to handle backpressure cleanly.",
      },
      source: "orderbook.js",
    },
    {
      name: "Matching pipeline",
      title: "Give each order one turn.",
      group: "Matching engine",
      teach: `<p>Real matching engines isolate the order book on a <strong>single dedicated worker thread</strong> so the book itself needs zero locks. An <strong>inbound ring buffer</strong> brings orders in, the worker updates the book sequentially, and an <strong>outbound ring buffer</strong> sends reply reports (status + fills) back out.</p>
<p>Because the outbound ring has a fixed capacity, what happens if downstream clients read slowly and the outbound ring fills up? If the worker blindly pops the next order, matches it on the book, and drops the reply, the client never learns a trade happened!</p>
<p>Instead, the worker enforces <strong>backpressure</strong>: before touching the book or popping the inbound ring, it checks whether the outbound ring has space. If full, it leaves the inbound command untouched and returns <code>"blocked"</code>.</p>`,
      worked: {
        title: "Worked Example: Outbound Ring Full (Capacity = 2)",
        steps: [
          "Inbound ring holds orders <code>#11</code>, <code>#12</code>, <code>#13</code>. Outbound reply ring (capacity 2) already holds replies for <code>#11</code> and <code>#12</code>.",
          "Worker calls <code>step()</code> to process order <code>#13</code>.",
          "Worker checks <code>outbound.size === outbound.capacity</code> (<code>2 === 2</code>) → stops immediately and returns <code>'blocked'</code>!",
          "Order <code>#13</code> remains safely at the front of the inbound ring, and the order book is untouched. Once the client calls <code>receive()</code>, the next <code>step()</code> matches <code>#13</code> cleanly.",
        ],
        result: "Backpressure keeps inbound, book state, and outbound replies 100% consistent and replay-deterministic.",
      },
      intro:
        "One inbound ring feeds orders to a single matching worker, and a bounded outbound ring carries replies out. Step the pipeline lab below until the outbound ring fills, then decide what the worker must do on the next step.",
      caption:
        "One input produces one reply holding the result and all its fills. The output has a fixed number of slots.",
      question:
        "The outbound reply ring is full. What should the matching worker do on its next step?",
      choices: [
        "Leave the next order untouched in the inbound ring and wait.",
        "Match the order on the book now and drop the reply.",
      ],
      answer: 0,
      reason:
        "Checking outbound space before popping an order prevents silent dropped fills and ensures replaying the same input stream always produces the exact same book and replies—this is backpressure.",
      task: "Enqueue orders, step until outbound is full, try another step (observe 'blocked'), drain one reply with receive(), then step again.",
      rule: "A single matching worker applies commands in strict arrival order, making the engine deterministic on replay. Checking outbound capacity before taking an inbound command propagates backpressure upstream without losing trades.",
      code: "const pipe = new LockfreeLab.MatchingPipeline(book, 4, 2);\npipe.enqueue('limit', 'sell', 21, 100, 2);\npipe.step();      // apply one command, publish its reply\npipe.receive();   // release one outbound slot",
      codeWalkthrough: [
        { line: "pipe.step()", note: "Checks outbound capacity first; if room exists, pops one inbound order and pushes its reply." },
        { line: "pipe.receive()", note: "Frees one outbound slot so a blocked pipeline can resume cleanly." },
      ],
      transfer:
        "The reply queue fills up mid-replay. After the downstream reader drains one reply, which order must the worker run next?",
      fixes: [
        "Jump to the newest order to catch up.",
        "Run the oldest order still waiting at the front of the inbound ring.",
      ],
      fix: 1,
      why: "Because the blocked step left the inbound ring untouched, the oldest waiting command is still at its front—preserving exact price-time arrival order.",
      takeaway: {
        summary: "Single-worker ring pipelines stay lock-free and deterministic by checking outbound space before mutating the book, propagating backpressure cleanly.",
        next: "Finally, put all your skills together in the P99 Tail Latency Exam!",
      },
      source: "orderbook.js",
    },
    {
      name: "The latency exam",
      title: "Find the slow hundredth.",
      group: "Performance exam",
      teach: `<p>Average latency hides catastrophic pauses. Suppose 96 out of 100 messages finish in <code>10</code> CPU cycles, while 4 messages stall for <code>48</code> cycles because another core stole their cache line.</p>
<p>If you sort all 100 timings from fastest to slowest, the median (<strong>P50</strong>, item #50) is a fast <code>10</code> cycles. But the 99th percentile (<strong>P99</strong>, computed by nearest-rank <code>Math.ceil(0.99 × 100) = 99</code>th item, 0-based index <code>98</code>) lands right inside the slow <code>48</code>-cycle tail!</p>
<p>To fix a P99 spike in production, you must inspect the trace to find which rare path triggered those 4 stalls, apply a targeted layout fix, and replay the exact same 100 messages to verify P99 dropped.</p>`,
      worked: {
        title: "Worked Example: Why 4 Slow Messages Dominate P99",
        steps: [
          "Run 100 messages: 96 take <code>10</code> cycles; messages #25, #50, #75, #100 trigger a cache bounce and take <code>48</code> cycles.",
          "Sort all 100 timings ascending: indices <code>0..95</code> are <code>10</code>; indices <code>96..99</code> are <code>48</code>.",
          "Compute nearest-rank P50 (<code>ceil(0.50×100)-1 = 49</code>) → <code>10</code> cycles. Compute nearest-rank P99 (<code>ceil(0.99×100)-1 = 98</code>) → <code>48</code> cycles!",
          "Pad the shared counters by 56 bytes and replay: all 4 bounces vanish, and P99 drops from <code>48</code> down to <code>10</code> cycles.",
        ],
        result: "P50 never moved (10 → 10), while P99 plummeted 4.8× (48 → 10) once false sharing was removed.",
      },
      intro:
        "A queue handles 100 messages: 96 take 10 cycles and 4 wait for another core to release a shared 64-byte cache line (48 cycles). Inspect the latency workbench below, then diagnose what sets P99 and test a repair.",
      caption:
        "Ninety-six messages take the short path. Four cross to the other core for a line.",
      question: "Sorted from fastest to slowest, which group sets P99 (the 99th time out of 100)?",
      choices: [
        "The 96 fast messages.",
        "The four slow messages that transfer a cache line.",
      ],
      answer: 1,
      reason:
        "Sorted positions 97 through 100 all hold 48-cycle stalls. Position 99 (index 98) lands squarely inside that slow group, even though P50 (position 50) still reads 10.",
      task: "In the replay lab below, choose where to add 56 padding bytes—between head and tail, or after the order slots—and replay the 100 messages to verify P99.",
      rule: "Always replay the exact same workload before and after a change. A flat P50 alongside a high P99 points directly to a rare slowdown path—here, cross-core cache-line transfers on shared cursors.",
      code: "const rank = Math.ceil(0.99 * samples.length);\nconst p99 = sortedSamples[rank - 1];\n// For 100 samples, inspect index 98.",
      codeWalkthrough: [
        { line: "Math.ceil(0.99 * samples.length)", note: "Nearest-rank 99th percentile gives 99 for 100 samples." },
        { line: "sortedSamples[rank - 1]", note: "Converts 1-based rank 99 to 0-based array index 98." },
      ],
      transfer:
        "A different batch has 99 messages at 10 cycles and 1 extreme outlier at 90 cycles. Does P99 alone reveal that 90-cycle message?",
      fixes: [
        "Yes, P99 always shows the slowest message.",
        "No, inspect max (P100) or the trace as well.",
      ],
      fix: 1,
      why: "For 100 samples, sorted index 98 (99th item) is still 10 cycles—only index 99 (the 100th item, max) is 90. Always pair percentiles with sample counts and max/trace outliers.",
      takeaway: {
        summary: "Tail latency (P99) exposes rare cross-core stalls invisible to averages or medians. Separating contended cache lines and avoiding heap allocations keeps P99 flat.",
        next: "Try solving all 8 local TODO checks with node build-lab.cjs check!",
      },
      source: "cache-sim.js",
    },
  ];
  if (typeof module !== "undefined" && module.exports) module.exports = lessons;
  else {
    globalThis.labStartHere = startHere;
    globalThis.labLessons = lessons;
  }
})();
