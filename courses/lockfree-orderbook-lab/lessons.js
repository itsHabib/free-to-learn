// The browser lessons and the Ivy reading copies share this text.
(function () {
  const lessons = [
    {
      name: "False sharing",
      title: "Two cores, one cache line.",
      group: "Memory layout",
      intro:
        "Trading engines pass orders between threads without pausing for locks: one core writes into a fixed ring (head counter) while another core reads out (tail counter). Here Core A adds 1 to head when work goes in, and Core B adds 1 to tail when work comes out. Each counter takes 8 bytes. The cores never write the same variable. You’ll predict whether the two can write at full speed.",
      caption:
        "Each cell is one byte. The CPU keeps these 64 bytes together in a block called a cache line.",
      question: "Can both cores keep writing their own counter at full speed?",
      choices: [
        "Yes. They write different variables.",
        "No. They share one block of bytes.",
      ],
      answer: 1,
      reason:
        "A core must own the whole line to write even one byte. When B writes tail after A writes head, A loses its writable copy. The next write by A brings the line back. This is false sharing.",
      task: "Step through two writes. Move tail by adding 56 unused bytes, then repeat the same two writes. Compare the ownership changes and the time for 100 writes.",
      rule: "Start with head at byte 0 of a 64-byte line. Eight bytes for head plus 56 bytes of padding put tail at byte 64. Each writer can now keep its own line. In the C++ sketch, alignas starts the structure on a line boundary. An atomic counter lets other threads read a whole value in one operation.",
      code: "struct alignas(64) Cursors {\n  std::atomic<std::uint64_t> head;  // bytes 0–7 here\n  std::byte pad[56];\n  std::atomic<std::uint64_t> tail;  // starts at byte 64\n};\nstatic_assert(offsetof(Cursors, tail) == 64);",
      transfer:
        "Two counters are already on separate lines. Now both cores increment head. Would more padding remove those transfers?",
      fixes: ["Yes, double the gap.", "No, both need the same bytes."],
      fix: 1,
      why: "Both writers need the line containing head. Moving tail again only helps when the writers need different data.",
      source: "cache-sim.js",
    },
    {
      name: "Ring buffer",
      title: "Make four slots go round.",
      group: "Queue mechanics",
      intro:
        "Four slots carry work from one writer to one reader. A ticket counts each item the writer adds. The first four tickets use slots 0, 1, 2 and 3. The reader has already taken ticket 0. You’ll choose where ticket 4 goes.",
      caption:
        "The slot number repeats every four tickets. The ticket itself keeps counting up.",
      question: "Where can the writer put ticket 4?",
      choices: [
        "Slot 0, which is free again.",
        "Slot 3, beside the last ticket.",
      ],
      answer: 0,
      reason:
        "Ticket 4 wraps to slot 0. With four slots, the bottom two bits of a ticket give its slot. The ticket count still distinguishes an empty queue from a full one.",
      task: "Fill the ring. Try one more write, read one item, then write again. Watch the ticket and its slot take different paths.",
      rule: "A single-producer, single-consumer ring (SPSC) gives each counter one writer. With N slots, ticket & (N − 1) keeps the low bits when N is a power of two. Here head is the next write ticket and tail is the next read ticket. Their distance is the number of occupied slots. In JavaScript, >>> 0 turns that distance into an unsigned 32-bit count, even when the counters wrap.",
      code: "if (((head - tail) >>> 0) === capacity) return false;\nslots[head & (capacity - 1)] = value;\n// Publish the new head after the slot is ready.\nhead = (head + 1) >>> 0;",
      transfer:
        "A teammate sets capacity to 6. Ticket 2 should use slot 2. What does 2 & (6 − 1) actually give?",
      fixes: [
        "2, so six slots are safe.",
        "0, so two tickets can name the same slot.",
      ],
      fix: 1,
      why: "In binary, 010 AND 101 gives 000. Reject six at setup or use a different wrap rule. A mask of consecutive low bits needs a power-of-two capacity.",
      source: "ring-buffer.js",
    },
    {
      name: "Memory ordering",
      title: "Publish the goods first.",
      group: "Queue mechanics",
      intro:
        "A writer puts 42 in a slot, then raises a ready flag. A reader sees the flag and looks in the slot. Both fields are atomic in this example, so each can be read or written in one piece. You’ll decide what the flag proves about the other field.",
      caption:
        "The writer issues two stores. The reader uses the flag as permission to inspect the slot.",
      question:
        "With no ordering between the fields, can the reader see ready and still read the old 0?",
      choices: [
        "No. The writer put 42 there first.",
        "Yes. The fields can become visible in a different order.",
      ],
      answer: 1,
      reason:
        "Relaxed atomics give each field its own order. Seeing the new flag alone does not establish that the reader sees the earlier write to the slot.",
      task: "Run the same handoff with each ordering. Find the step that makes the published value safe to use.",
      rule: "A release store publishes earlier writes. An acquire load that reads that store brings those writes into view. The reader also sends a signal back. Once it finishes with a slot, it uses release to advance tail, the count of slots it has read. The writer acquires that update before it reuses the slot. JavaScript Atomics uses a stronger order. This trace teaches the C++ choices.",
      code: "slot.store(42, std::memory_order_relaxed);\nready.store(true, std::memory_order_release);\n// On the reader:\nif (ready.load(std::memory_order_acquire))\n  use(slot.load(std::memory_order_relaxed));",
      transfer:
        "Each core sets its own flag with release and reads the other flag with acquire. Can both reads see the initial zero?",
      fixes: [
        "Yes, neither read has to see the other store.",
        "No, every acquire waits for the new flag.",
      ],
      fix: 0,
      why: "An acquire can read the initial value. With both reads at zero, neither has taken the other core’s release, so this store-then-load test allows both zeros.",
      source: "ring-buffer.js",
    },
    {
      name: "Competing writers",
      title: "Claim the next ticket.",
      group: "Shared ownership",
      intro:
        "Two writers both see ticket 7 as the next free ticket. Each wants to change it to 8. A compare-and-swap (CAS) changes a value only if it still equals the value the writer saw. You’ll predict which claims can succeed.",
      caption:
        "Both writers expect 7. Once a claim succeeds, the next free ticket is 8.",
      question:
        "A changes 7 to 8 first. What happens when B tries its original claim?",
      choices: [
        "B also owns ticket 7.",
        "B misses and must read the current ticket.",
      ],
      answer: 1,
      reason:
        "B expected 7, but the shared value is now 8. The failed comparison leaves it alone. A new attempt can claim the next ticket.",
      task: "Compare immediate retries with spaced retries. Count failed attempts until both writers finish. With spacing on, a losing writer skips its next two turns.",
      rule: "Backoff means waiting before another try. Spacing retries can reduce wasted work when writers collide. Claiming a slot is only the first step. Each producer must publish its own completed slot before a consumer can read it.",
      code: "auto ticket = next.load();\nwhile (!next.compare_exchange_weak(ticket, ticket + 1)) {\n  pause_before_retry();  // ticket now holds the observed value\n}\n// Claim won. Fill the slot, then publish it.",
      transfer:
        "Writer A wins a claim and pauses before it fills the slot. Can a reader treat the advanced claim counter as proof of a ready item?",
      fixes: [
        "Yes, the claim is atomic.",
        "No, check whether this slot has been published.",
      ],
      fix: 1,
      why: "An atomic claim assigns one writer. Each slot can carry the ticket number of its last finished write. The reader waits for the number it expects.",
      source: "ring-buffer.js",
    },
    {
      name: "ABA & safe reuse",
      title: "The same slot, twice.",
      group: "Shared ownership",
      intro:
        "One worker wants to take free slot A and make B the new front. It reads the two names and pauses. Another worker removes both, then puts A back. The first slot is called A again. You’ll decide whether the old note is safe to use.",
      caption:
        "A → B → A names the changes at the front. The final A can belong to a new use of the slot.",
      question:
        "Is seeing A at the front enough to install the reader’s saved next slot B?",
      choices: [
        "Yes, the front still matches.",
        "No, B may already be in use.",
      ],
      answer: 1,
      reason:
        "A changed to B and back to A while the reader paused. An address-only check misses that history. This is the ABA problem.",
      task: "Replay the pause. Compare checking a slot alone, checking a slot with a version, and delaying reuse until readers leave.",
      rule: "A tag counts changes to the front. Compare both slot and tag in one atomic operation. To protect a reader still using the storage, retire the removed slot and wait. An epoch marks a group of active readers. Reuse waits for every reader who could still hold the old slot. A later reader cannot reach that retired slot. Another approach uses a hazard pointer. A reader announces the address and checks it is still current before using it. The remover waits until no reader lists that address.",
      code: "// Reader enters before it takes the pointer.\nenter_epoch();\nuse_current_slot();\nleave_epoch();\n// Remover retires the slot and checks for older readers\n// before giving its storage to a new owner.",
      transfer:
        "A stalled reader stays in its epoch. Other workers keep removing slots. What can happen if the pool has a fixed number of slots?",
      fixes: [
        "Retired slots pile up until the pool runs out.",
        "A faster version counter frees those slots.",
      ],
      fix: 0,
      why: "The stalled reader can delay reuse. A version check detects a changed head but cannot make dereferencing reclaimed storage safe. Finite tags can also wrap.",
      source: "ring-buffer.js",
    },
    {
      name: "The order book",
      title: "Match price, then time.",
      group: "Matching engine",
      intro:
        "Three sellers are waiting. Ada asks 101 per unit. Ben and Cy each ask 100, and Ben came first. A buyer wants three units at the best prices available. You’ll choose the seller who trades first.",
      caption:
        "Each card gives a price and an amount. Each seller offers two units. The smaller ask is cheaper for the buyer.",
      question: "Who should sell the buyer the first unit?",
      choices: [
        "Ada, the oldest seller overall.",
        "Ben, the oldest seller at the lowest price.",
      ],
      answer: 1,
      reason:
        "Price comes first. Within the best price, the oldest order goes first. A trade at a waiting order’s price is a fill. A partly filled order keeps its place.",
      task: "A limit order sets the worst price you will take. A market order takes the best prices available now. Submit two limits at the same price, then a market order. Inspect the fills and cancel a waiting order to free its slot.",
      rule: "A limit sets the worst price the buyer or seller accepts. A market order takes the best available prices and drops any remainder here. The book keeps waiting orders in a pool, a set of slots reserved before orders arrive. Each slot stores the numbers of the slots before and after it. A depth ladder adds up waiting units at each price.",
      code: "const book = new LockfreeLab.OrderBook(4);\n// submit(kind, side, order ID, price, units)\nbook.submit('limit', 'sell', 11, 100, 2);\nbook.submit('limit', 'sell', 12, 100, 3);\nbook.submit('market', 'buy', 13, 0, 3);\n// Fills: 2 from order 11, then 1 from order 12.",
      transfer:
        "A sell order has two units left after a partial fill. A new seller joins at the same price. Which order leads?",
      fixes: [
        "The older order with two units left.",
        "The new order because it has its full size.",
      ],
      fix: 0,
      why: "A partial fill changes the amount left in place. Orders keep their positions. A cancel removes the order and frees its slot.",
      source: "orderbook.js",
    },
    {
      name: "Matching pipeline",
      title: "Give each order one turn.",
      group: "Matching engine",
      intro:
        "One queue brings orders in. A single worker updates the book, the list of orders still waiting to trade. A second queue carries the replies out. The next order could trade, but the reply queue is full. You’ll decide where to stop the work.",
      caption:
        "One input produces one reply holding the result and all its fills. The output has a fixed number of slots.",
      question:
        "What should the worker do while there is no room for the reply?",
      choices: [
        "Leave the command in the input queue.",
        "Trade now and drop the reply.",
      ],
      answer: 0,
      reason:
        "Check output space before taking a command. Otherwise the book can record a trade that its client never hears about. Letting a full stage slow the stage before it is backpressure.",
      task: "Enqueue orders and step the worker until the output fills. Try another step. Drain a reply, then step once and inspect the book.",
      rule: "A single worker applies commands in arrival order. The same starting book and input sequence give the same fills. A bounded ring at either end makes a slow stage visible. Lock-free means that, as workers keep taking steps, some operation finishes. An individual writer may have to retry. A full ring can return “full” at once.",
      code: "const pipe = new LockfreeLab.MatchingPipeline(book, 4, 2);\npipe.enqueue('limit', 'sell', 21, 100, 2);\npipe.step();      // apply one command, publish its reply\npipe.receive();   // release one outbound slot",
      transfer:
        "The reply queue fills during a replay. After draining it, which command should the worker run next?",
      fixes: [
        "The most recent command, to catch up.",
        "The oldest command still waiting at the input.",
      ],
      fix: 1,
      why: "A blocked step leaves the input position and the book unchanged. Resuming at the oldest command preserves price-time order and avoids a duplicate fill.",
      source: "orderbook.js",
    },
    {
      name: "The latency exam",
      title: "Find the slow hundredth.",
      group: "Performance exam",
      intro:
        "A queue handles 100 messages. Most take ten CPU clock cycles. Four wait for another core to give up a shared block of 64 bytes, a cache line. Sort the times from fastest to slowest. P99 here is the 99th time in that list. You’ll choose a repair and test it against those same messages.",
      caption:
        "Ninety-six messages take the short path. Four cross to the other core for a line.",
      question: "Which group sets P99 in this batch?",
      choices: [
        "The 96 fast messages.",
        "The four messages that transfer a line.",
      ],
      answer: 1,
      reason:
        "Sorted positions 97 through 100 all contain slow messages. Position 99 lands inside that group, even though the middle message still looks fast.",
      task: "One core writes head and another writes tail. Choose where to add 56 bytes, either between those counters or after the order slots. Replay the same messages and compare the middle and 99th times.",
      rule: "Measure the same sequence before and after a change. A flat middle with a high tail points to a rare path. Here the trace names ownership transfers and the writers use separate counters. Changing their layout removes that particular cost.",
      code: "const rank = Math.ceil(0.99 * samples.length);\nconst p99 = sortedSamples[rank - 1];\n// For 100 samples, inspect index 98.",
      transfer:
        "A different run has 99 messages at 10 cycles and one at 90. Can P99 alone reveal that slow message?",
      fixes: [
        "Yes, P99 always shows the slowest message.",
        "No, inspect the maximum or the trace as well.",
      ],
      fix: 1,
      why: "The 99th sorted time is still 10. Only the 100th is 90. Keep the count, the rank rule and the individual events beside a tail claim.",
      source: "cache-sim.js",
    },
  ];
  if (typeof module !== "undefined" && module.exports) module.exports = lessons;
  else globalThis.labLessons = lessons;
})();
