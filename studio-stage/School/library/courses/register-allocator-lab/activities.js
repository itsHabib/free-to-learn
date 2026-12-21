// Each lesson describes the printed example as well as the browser activity.
// Index lessons from zero. render(host, index, context) only replaces host's children.
(function () {
  'use strict';

  const startHere = {
    navLabel: 'Start Here: What & Why',
    title: 'What Are CPU Registers & Compiler Register Allocation?',
    subtitle:
      'A 3-minute, zero-jargon guide to why every C, Rust, Go, and JavaScript JIT compiler plays high-speed Tetris with a tiny handful of CPU slots.',
    glossary: [
      {
        term: 'CPU Register',
        kind: 'safe',
        desc: 'One of a tiny handful of 1-cycle storage slots built directly inside the processor chip (here R1–R4). All arithmetic happens here.',
      },
      {
        term: 'Main Memory (RAM)',
        kind: 'danger',
        desc: 'Huge storage sitting outside the CPU core, roughly 100x slower than a register. Reading or writing RAM stalls hot loops.',
      },
      {
        term: 'Spill (Store + Load)',
        kind: 'danger',
        desc: 'When too many variables are needed at once, the compiler evicts one to RAM (a store) and fetches it back later (a load).',
      },
      {
        term: 'Live Variable',
        kind: 'info',
        desc: 'A variable holding a value that will still be read by a later line before anything overwrites it.',
      },
      {
        term: 'Interference Graph',
        kind: 'info',
        desc: 'A map where each dot is a variable and each line connects two variables that are live together and must use different registers.',
      },
      {
        term: 'Coloring vs. Linear Scan',
        kind: 'safe',
        desc: 'Graph coloring packs variables carefully for minimal spills (used by GCC and LLVM compilers); linear scan assigns in one fast pass (used by V8 Just-In-Time (JIT) compilers).',
      },
    ],
    acts: [
      {
        kicker: 'Lessons 1–3',
        title: 'Liveness & Conflict Graphs',
        desc: 'See one extra variable triple RAM trips in a loop, trace backward liveness across branches, and draw who cannot share a register.',
      },
      {
        kicker: 'Lessons 4–6',
        title: 'Coloring, Loop Costs & Coalescing',
        desc: 'Pack graphs onto 4 registers with Chaitin coloring, charge spills by loop depth, and eliminate redundant copies safely.',
      },
      {
        kicker: 'Lessons 7–8',
        title: 'Linear Scan & Range Splitting',
        desc: 'Compare fast JIT linear scan against graph coloring, then rescue a spilled variable by splitting its live range around a quiet gap.',
      },
    ],
  };

  const lessons = [
    {
      name: 'One harmless variable',
      shortName: 'One harmless variable',
      heading: 'One harmless variable',
      category: 'Prediction lab',
      teach: `<p>Your processor can only do math on numbers sitting inside a tiny handful of 1-cycle slots called <strong>registers</strong> (here <code>R1</code>, <code>R2</code>, <code>R3</code>, <code>R4</code>). Main memory (<strong>RAM</strong>) sits outside the core and is roughly 100× slower.</p>
<p>Values needed at the same moment are called <strong>live</strong> values. When a program has more live values at one <strong>busy moment</strong> than there are registers, the compiler must <strong>spill</strong> one variable: it emits a <strong>store</strong> (write to RAM) and later a <strong>load</strong> (read back from RAM). Inside a loop that repeats 10 times, a single spilled variable costs 20 extra trips to RAM!</p>`,
      worked: {
        title: 'Worked Example: 4 Registers Handling 4 vs. 5 Live Variables',
        steps: [
          '<strong>Baseline (4 variables):</strong> The loop holds <code>sample</code> and <code>total</code>, plus <code>head + mask</code> in row 1 and <code>tail + step</code> in row 2. Peak live count = <code>4</code>, so all 4 fit in <code>R1–R4</code> (0 spill trips; only 2 explicit sample-read + result-write trips/lap).',
          '<strong>Add 1 debug flag:</strong> Keeping <code>debug</code> alive across both rows raises peak live count from <code>4</code> to <code>5</code> at BOTH busy moments.',
          'First <code>mask</code> spills to RAM (1 store + 1 load = 2 trips), then <code>step</code> spills to RAM (1 store + 1 load = 2 trips).',
          'Total per lap jumps from <code>2</code> explicit trips to <code>2 + 4 = 6</code> memory trips (3× slower!).',
        ],
        result: 'Even a variable you never compute with steals a register if it stays live across busy moments.',
      },
      takeaway: {
        summary: 'Every live variable occupies a register. Pushing simultaneous demand from 4 to 5 forces spills (store + load) that multiply by every loop lap.',
        next: 'Next, we learn how the compiler knows exactly which variables are live at each line.',
      },
      intro:
        'A loop that runs millions of times keeps reaching for the same few numbers, and the processor reaches numbers held inside itself many times faster than numbers kept in main memory. It has only a handful of those inside slots, so the compiler, the program that turns your code into machine instructions, works hard to keep the busiest loop numbers there. Your loop reads a sample and writes a result on each lap. It has four fast places to hold numbers, called registers. You keep one extra number for debugging. Predict how many trips to memory the loop will make.',
      diagramTitle: 'Four places to keep a number',
      example: ['Before the edit', '4 registers', '1 read + 1 write each lap'],
      question: 'Keep the debug value. How much memory traffic do you expect?',
      choices: [
        { id: 'same', label: 'Same: 2 trips per lap' },
        { id: 'double', label: 'Twice: 4 trips per lap' },
        { id: 'triple', label: 'Three times: 6 trips per lap' },
      ],
      answer: 'triple',
      explanation:
        'At the two busy moments, five values need four registers. First mask spills to memory, then step does. Each spill costs a write to memory and a read back. That gives six trips per lap, up from two.',
      diagnose: {
        same: 'The extra number does no arithmetic. Keeping it available still takes a register.',
        double: 'One extra value can displace a different value at each busy point.',
      },
      rule: 'A write to save a value is a spill store. Reading it back is a spill load. Count both, each time the loop runs.',
      tryIt:
        'Switch the debug value off and on. Find the two values sent to memory, then match their stores and loads to the change in the counter.',
    },
    {
      name: 'Liveness analysis',
      shortName: 'Liveness',
      heading: 'Which values must survive?',
      category: 'Liveness analysis',
      teach: `<p>A compiler cannot waste a register on a variable whose value will never be read again. A value is <strong>live</strong> at a point in the code if there is some path forward that reads it before anything overwrites it.</p>
<p>Programs split into <strong>blocks</strong>—straight-line groups of instructions with one exit jump at the bottom. To find live sets, the compiler walks <strong>backward</strong> from exits toward the start:</p>
<p>At each block, <code>USE</code> lists names read before being written there, and <code>DEF</code> lists names written there. <code>LIVE_OUT</code> collects everything needed by any next block, and <code>LIVE_IN = USE ∪ (LIVE_OUT − DEF)</code> removes overwritten names while keeping anything read first (here <code>∪</code> means <strong>union</strong> — combine all names from every next block). Repeating this backward sweep until another pass adds zero new names reaches a <strong>fixed point</strong>.</p>`,
      worked: {
        title: 'Worked Example: Tracing One Loop Lap Backward',
        steps: [
          'Consider <code>count = add count step</code> inside a loop that can either repeat or exit and return <code>count</code>.',
          'At exit: <code>count</code> is returned, so <code>exit.LIVE_IN = {count}</code>.',
          'At loop bottom: <code>loop.LIVE_OUT</code> joins next blocks (<code>loop</code> and <code>exit</code>), so it includes <code>count</code>.',
          'Walking backward across <code>count = add count step</code>: <code>DEF = {count}</code>, <code>USE = {count, step}</code> → <code>LIVE_IN = {count, step}</code>.',
        ],
        result: 'Both count and step must sit in registers before the add runs, and repeating until nothing changes reaches the fixed point.',
      },
      takeaway: {
        summary: 'Backward liveness analysis tracks USE, DEF, LIVE_OUT, and LIVE_IN across loops until a full pass adds zero new names.',
        next: 'Next, we turn those live sets into an interference graph showing which variables cannot share a register.',
      },
      intro:
        'A register can be reused once its number has had its last read. Trace one lap backwards to find what the next lap still needs. A value with a read ahead of it, before anyone replaces it, is live.',
      diagramTitle: 'Two values cross into the next lap',
      example: ['count = add count step', 'repeat this line or return count'],
      question: 'Which values must be available just before the addition?',
      choices: [
        { id: 'count', label: 'count only' },
        { id: 'both', label: 'count and step' },
        { id: 'step', label: 'step only' },
      ],
      answer: 'both',
      explanation:
        'The addition reads the old count and step before it writes the new count. Both inputs are live on entry. Another lap can read both again.',
      diagnose: {
        count:
          'Read the right side of the addition. The program needs step even though it never changes here.',
        step: 'The name count appears on both sides. The right side reads its old value.',
      },
      rule: 'USE holds the names a line reads. DEF holds the names it writes. LIVE_OUT joins (∪) the LIVE_IN sets of all possible next blocks. LIVE_IN adds USE to the names left in LIVE_OUT after removing DEF.',
      tryIt:
        'Follow the loop’s arrow back to its own start. Work backwards again when a set changes. Stop when a whole pass adds nothing. This stable answer is the fixed point.',
    },
    {
      name: 'The interference graph',
      shortName: 'Interference',
      heading: 'Who can share a register?',
      category: 'Interference graph',
      teach: `<p>Once we know which variables are live at every line, we can draw an <strong>interference graph</strong> (a conflict map): each variable is a dot, and a line (an <strong>edge</strong>) connects two dots whenever they must hold different values at the same instant.</p>
<p>When a line writes a new value <code>sum = add left right</code>, look at the moment right <em>before</em> the add: <code>left</code> and <code>right</code> are both waiting to be read, so they interfere and need separate registers.</p>
<p>Look right <em>after</em> the add: if <code>left</code> is never read again, <code>left</code> is dead! That means <code>sum</code> does NOT interfere with <code>left</code> and can immediately reuse <code>left</code>’s register.</p>`,
      worked: {
        title: 'Worked Example: sum = add left right; return sum',
        steps: [
          'Before <code>sum = add left right</code>: <code>LIVE_IN = {left, right}</code> → <code>left</code> and <code>right</code> overlap, so add edge <code>left—right</code>.',
          'The instruction defines <code>sum</code>; <code>LIVE_OUT = {sum}</code> (neither <code>left</code> nor <code>right</code> is needed afterward).',
          'Because neither <code>left</code> nor <code>right</code> is in <code>LIVE_OUT</code>, <code>sum</code> has zero edges to either input!',
        ],
        result: 'Only 1 edge (left—right). Two registers suffice for all three variables because sum reuses left’s or right’s slot.',
      },
      takeaway: {
        summary: 'Two variables interfere only when both must stay alive at the same time; once an input has its last read, the result can reuse its register.',
        next: 'Next, we learn how Chaitin’s algorithm colors that conflict graph using just 4 registers.',
      },
      intro:
        'An addition reads two numbers, left and right. Both must survive until it starts. Its result, sum, needs a place after it finishes. Draw a line between names that must keep different values at the same time.',
      diagramTitle: 'Two inputs meet at one addition',
      example: ['sum = add left right', 'return sum'],
      question: 'Both inputs have their last read here. Which pair needs a line?',
      choices: [
        { id: 'inputs', label: 'left and right' },
        { id: 'leftsum', label: 'left and sum' },
        { id: 'rightsum', label: 'right and sum' },
      ],
      answer: 'inputs',
      explanation:
        'Left and right need different places just before the addition. Either input can give its place to sum after the read. The lines and names form the interference graph. Each line, or edge, forbids sharing.',
      diagnose: {
        leftsum: 'Left gives up its place once the addition reads it. Sum can take that register.',
        rightsum:
          'Right has its last read before sum needs storage. Follow the two inputs into the addition.',
      },
      rule: 'Add an edge for each pair of different values that must coexist. When a line writes a new value, check what else must survive the write.',
      tryIt:
        'Select left in the graph. Locate its neighbor, then find both names in the same row of the live-value table.',
    },
    {
      name: 'Simplify and select',
      shortName: 'Simplify and select',
      heading: 'Find a place on the way back',
      category: 'Optimistic coloring',
      teach: `<p>Think of the <code>K = 4</code> registers as 4 colors. Assigning registers is <strong>graph coloring</strong>: connected dots must get different colors.</p>
<p>Chaitin–Briggs coloring works in two phases using a stack. In <strong>Simplify</strong>, whenever a dot has fewer than 4 remaining neighbors (<code>degree &lt; K</code>), we know a color will always be left over for it later—so we remove it and push it onto a stack.</p>
<p>What if every dot still has 4 or more neighbors? We mark one dot as a <strong>possible spill</strong>, push it anyway, and keep simplifying. Then in <strong>Select</strong>, we pop dots back off in reverse order and pick colors. Often, two neighbors of a marked dot end up sharing a color, leaving a free register after all—that is <strong>optimistic coloring</strong>!</p>`,
      worked: {
        title: 'Worked Example: 6 Dots, 4 Colors, Every Dot Has Degree 4',
        steps: [
          'Every dot touches 4 neighbors, so Simplify finds zero dots with <code>degree &lt; 4</code>. Mark <code>a</code> as a <strong>possible spill</strong> and push <code>a</code> onto the stack.',
          'Removing <code>a</code> drops its 4 neighbors to <code>degree 3</code>! Now Simplify pops all remaining dots smoothly onto the stack.',
          'Select phase: color the neighbors back first. Because two opposite neighbors do not touch each other, they share the same color (say <code>R1</code>).',
          'Finally <code>a</code> pops off the stack: its 4 neighbors only use 3 distinct colors, so <code>a</code> gets the 4th color—0 real spills!',
        ],
        result: 'A possible spill only becomes a real RAM spill if all 4 distinct colors surround the dot during Select.',
      },
      takeaway: {
        summary: 'Simplify pushes low-degree dots (and optimistic possible-spill candidates) onto a stack; Select colors them in reverse order so non-touching neighbors can share colors.',
        next: 'Next, when a real spill IS unavoidable, how does the compiler decide WHO goes to RAM?',
      },
      intro:
        'Give each register a color. Joined dots need different colors. To solve a busy graph, take dots off one at a time and keep them on a stack. You will put the last dot back first.',
      diagramTitle: 'Six dots with four neighbors each',
      example: ['6 dots, 4 colors', 'each dot touches 4 other dots', 'mark a as a possible spill'],
      question: 'Every dot has four neighbors. If you take a off first, must it go to memory?',
      choices: [
        { id: 'always', label: 'Yes, four neighbors block it' },
        { id: 'maybe', label: 'Only if four colors block it' },
        { id: 'none', label: 'No, the first dot is always safe' },
      ],
      answer: 'maybe',
      explanation:
        'Two neighbors can use the same color if they do not touch. When a returns to this graph, its neighbors leave a color free. The first mark was only a possible spill. Zero values end in memory.',
      diagnose: {
        always:
          'Count the different colors a touches when it returns. Two neighbors can have one color.',
        none: 'The first dot can lose its place if all four colors surround it when it returns.',
      },
      rule: 'A dot’s degree counts its remaining neighbors. K is the register count. A dot with degree < K has fewer neighbors than colors, so one color must remain. Simplify takes these dots off and puts them on a stack. If none qualify, mark a possible spill and continue. Select puts dots back in reverse order. Trying a color even for a marked dot is the optimistic step in Chaitin–Briggs coloring.',
      tryIt:
        'Step through the stack. Find the first possible spill, then follow that same dot until it returns. Which of its neighbors share a color?',
    },
    {
      name: 'The price of a spill',
      shortName: 'Spill cost',
      heading: 'Count trips where they happen',
      category: 'Spill cost',
      teach: `<p>When 5 variables clash on a 4-register machine and one really must spill to RAM, choosing the wrong variable can make your program 5× slower.</p>
<p>A compiler estimates each variable’s <strong>spill cost</strong> by counting its reads and writes weighted by loop nesting: a line outside loops (depth 0) runs <code>10⁰ = 1</code> time; a line inside a single loop (depth 1) runs ~<code>10¹ = 10</code> times; a nested loop (depth 2) runs ~<code>10² = 100</code> times.</p>
<p>It divides that weighted cost by the variable’s neighbor count (<strong>score = cost / degree</strong>) and spills the variable with the lowest score—keeping hot loop variables in fast registers while moving cold outer variables to RAM.</p>`,
      worked: {
        title: 'Worked Example: receipt (Outside Loop) vs. a (Inside 10-Lap Loop)',
        steps: [
          '<code>receipt</code> has 4 memory operations, all at loop depth 0 → <code>cost = 4 × 1 = 4</code>.',
          '<code>a</code> has 2 operations per lap (1 write + 1 read) at loop depth 1 → <code>cost = 2 × 10 = 20</code>.',
          'Both have the same degree (same conflict neighbors), so <code>receipt</code> has the much smaller score.',
          'Spilling <code>receipt</code> costs <code>4</code> trips; spilling <code>a</code> would cost <code>20</code> trips!',
        ],
        result: 'Loop-depth weighting saves 16 RAM trips by keeping the hot-loop variable a in a register.',
      },
      takeaway: {
        summary: 'Spill heuristics weight accesses by 10^(loop depth) so cold outer variables spill instead of hot inner-loop variables.',
        next: 'Next, we see how to erase redundant copy instructions (mov) without accidentally triggering new spills.',
      },
      intro:
        'A receipt must survive ten laps of a loop. It has four reads and writes in total, all outside the loop. A value named a has one write and one read inside each lap. Decide which one should give up its register.',
      diagramTitle: 'Two places to pay for a read',
      example: ['receipt     4 trips outside the loop', 'a           2 trips each lap', '10 laps'],
      question: 'With the same number of neighbors, which value is cheaper to spill?',
      choices: [
        { id: 'outer', label: 'receipt' },
        { id: 'inner', label: 'a' },
        { id: 'tie', label: 'They cost the same' },
      ],
      answer: 'outer',
      explanation:
        'Spilling receipt costs four trips. Spilling a costs 20. A line’s depth counts the loops around it. The weight here is 10 raised to that depth. A line at depth two represents 100 visits.',
      diagnose: {
        inner: 'Each lap needs one write and one read for a. Multiply both trips by ten laps.',
        tie: 'The two values have the same number of neighbors, but their reads run at different frequencies.',
      },
      rule: 'Add weighted reads and writes for each value. Divide by its remaining degree to estimate cost per conflict removed. A cheaper choice can keep a frequently used value in a register.',
      tryIt:
        'Change the loop depth. Compare the spill choice and its traffic with the unweighted choice. A depth is an estimate of visits, so real loop counts can change the decision.',
    },
    {
      name: 'Coalesce a copy',
      shortName: 'Coalescing',
      heading: 'Can one register do both jobs?',
      category: 'Register coalescing',
      teach: `<p>Compilers generate lots of copy instructions like <code>kept = mov seed</code>. If <code>seed</code> and <code>kept</code> never conflict and get assigned the exact same register, that <code>mov</code> disappears completely (<strong>register coalescing</strong>)!</p>
<p>There is a catch: merging two dots merges all of their conflict edges into one big dot. If you merge blindly, you can turn a 4-colorable graph into a 5-way jam and cause a brand-new RAM spill!</p>
<p>Call a neighbor <strong>crowded</strong> if it has <code>K = 4</code> or more neighbors of its own. The <strong>Briggs check</strong> safely merges two copy partners only if their combined dot has fewer than <code>4</code> crowded neighbors. The <strong>George check</strong> safely merges if every crowded neighbor of one dot already touches the other.</p>`,
      worked: {
        title: 'Worked Example: Guarded Coalescing vs. Forced Join',
        steps: [
          '<code>kept = mov seed</code>: merging <code>seed</code> and <code>kept</code> creates a combined dot with <code>4</code> crowded neighbors.',
          'Because 4 crowded neighbors could eat all 4 registers, the <strong>Briggs check</strong> declines the join (<code>accepted: false</code>).',
          '<code>final = mov kept</code> (with fewer crowded neighbors) passes Briggs cleanly (<code>accepted: true</code>).',
          'If you force the unsafe join on <code>kept = mov seed</code>, variable <code>a</code> spills to RAM (adding <code>4</code> memory trips)!',
        ],
        result: 'Guarded coalescing deletes safe copies while protecting the graph from new spills.',
      },
      takeaway: {
        summary: 'Coalescing removes mov copies by merging non-conflicting nodes, guarded by Briggs/George rules so merged nodes do not cause spills.',
        next: 'Next, we compare slower graph coloring against the fast Linear Scan allocator used in JIT compilers.',
      },
      intro:
        'A copy moves a number from one name to another. Give the two names one register and the copy can disappear. Call a neighbor crowded when it has at least four neighbors of its own (K = 4 registers). The Briggs check allows a join with fewer than four crowded neighbors.',
      diagramTitle: 'One copy, one proposed join',
      example: [
        'copy destination from source',
        '4 colors available',
        '4 merged neighbors each have at least 4 neighbors',
      ],
      question:
        'Joining seed and kept would give one dot four crowded neighbors. What should the Briggs check do?',
      choices: [
        { id: 'join', label: 'Join the names' },
        { id: 'wait', label: 'Keep the copy for now' },
        { id: 'spill', label: 'Spill the source now' },
      ],
      answer: 'wait',
      explanation:
        'The four crowded neighbors could take all four colors. Keeping the copy leaves two smaller choices. The Briggs check allows a join if fewer than K distinct neighbors of the merged dot have degree at least K.',
      diagnose: {
        join: 'Merging combines both sets of conflicts. Four crowded neighbors could block all four registers.',
        spill:
          'Failure of this check only rules out this guaranteed-safe join. The original names can still receive registers.',
      },
      rule: 'Coalescing gives copy partners one home. Never join partners that conflict. The George check lets one dot join another when each of its crowded neighbors already touches the other dot. Low-degree neighbors can still find room as the stack returns.',
      tryIt:
        'Compare guarded and forced joins. Count copies removed and memory trips separately. In the program, kept = mov seed copies seed into kept. Removing a copy can cost extra trips if the forced join causes a spill.',
    },
    {
      name: 'Linear scan or coloring?',
      shortName: 'Linear scan',
      heading: 'What does a faster pass miss?',
      category: 'Allocator comparison',
      teach: `<p>Web browsers and <strong>just-in-time (JIT)</strong> compilers (like V8 in Chrome) compile code while the user is waiting, so compile speed matters. Instead of building a full interference graph, many JITs use <strong>linear scan</strong>.</p>
<p>Linear scan flattens the program into numbered line positions, records one single span from each variable’s first appearance to its last, and walks top-to-bottom assigning registers. When all 4 registers are full, it <strong>evicts</strong> (spills) the active span that ends furthest in the future.</p>
<p>The trade-off: if the same variable name <code>tag</code> is used early, goes completely idle across the middle, and is overwritten by a brand-new <code>tag</code> later, a single first-to-last interval hides that idle gap! Renaming each write uniquely (<strong>static single assignment (SSA)</strong>, e.g. <code>tag1</code> and <code>tag2</code>) closes the gap.</p>`,
      worked: {
        title: 'Worked Example: Idle Gap Inside tag (Graph Coloring vs. Linear Scan)',
        steps: [
          'Program reads <code>tag</code> early, uses <code>a, b, c, d</code> in the middle (4 variables!), then assigns a fresh <code>tag = input</code> at the end.',
          '<strong>Graph coloring:</strong> Sees <code>tag</code> is dead in the middle, adds zero conflict edges to <code>a, b, c, d</code> → <code>0</code> spills!',
          '<strong>Linear scan:</strong> Sees one merged span <code>[first tag .. last tag]</code> covering all 4 middle variables → <code>5</code> spans active → evicts <code>tag</code> (<code>4</code> memory trips)!',
          'Renaming the two writes to <code>tag1</code> and <code>tag2</code> (SSA) splits the span and drops linear scan spills back to <code>0</code>.',
        ],
        result: 'Linear scan trades some precision for speed, while SSA names eliminate false span overlaps.',
      },
      takeaway: {
        summary: 'Linear scan is fast because it tracks single start-to-end spans instead of full conflict graphs, but single spans can hide idle gaps unless split or written in SSA form.',
        next: 'Finally, put everything together in the Transfer Exam: rescue a loop spill by splitting a live range!',
      },
      intro:
        'The program reads tag, finishes using it, then writes a new tag much later. Four other values need registers in the gap. Compare two ways to decide whether tag blocks a register there.',
      diagramTitle: 'A gap inside one interval',
      example: ['read tag       use a, b, c, d       replace tag', 'tag is idle between its two values'],
      question: 'A scan keeps one interval from first use to last. Which method can see the gap?',
      choices: [
        { id: 'scan', label: 'Single-interval scan' },
        { id: 'color', label: 'Graph coloring' },
        { id: 'neither', label: 'Neither method' },
      ],
      answer: 'color',
      explanation:
        'Tag has had its last read before the four other values arrive. The graph gives it no edges to those values. This scan treats both values named tag as one interval from first appearance to last and evicts tag. The graph needs zero spill trips.',
      diagnose: {
        scan: 'This scan remembers two endpoints. Those endpoints hide the gap between them.',
        neither:
          'Inspect the live sets in the middle of the program. Tag is absent, so the graph can reuse its register.',
      },
      rule: 'Linear scan sorts intervals, frees those that already ended, and assigns a register at each start. With every register full, it evicts the interval that ends last. A just-in-time compiler (JIT) builds code as the program runs, so time spent allocating matters. Building and simplifying a graph adds work but can reduce the traffic of the resulting code.',
      tryIt:
        'Switch allocators on the same code. Compare the spilled names and load/store totals. These are counts of memory operations. Measuring compile speed would require timing the allocator.',
    },
    {
      name: 'Split the live range',
      shortName: 'Transfer exam',
      heading: 'Repair a loop you have not seen',
      category: 'Transfer exam',
      teach: `<p>Every variable has a <strong>live range</strong>—the stretch of program points from its definition through its last needed read. Sometimes one quiet variable (like <code>ticket</code>) is created before a 10-lap loop, never touched inside the loop, and read again after the loop.</p>
<p>Because <code>ticket</code> stays live across the loop, it hogs 1 of the 4 registers for all 10 laps—forcing an active loop variable (<code>amber</code>) to spill on every single lap (<code>20</code> memory trips)!</p>
<p><strong>Live-range splitting</strong> fixes this cleanly: store <code>ticket</code> to RAM once right before the loop (<code>1</code> store), let all 4 registers run the loop with zero spills, and reload <code>ticket</code> once right after the loop (<code>1</code> load)—dropping total trips from <code>20</code> down to <code>2</code>!</p>`,
      worked: {
        title: 'Worked Example: Splitting ticket Around the 10-Lap mix Loop',
        steps: [
          '<strong>Original:</strong> <code>ticket</code> sits idle in <code>R4</code> across 10 laps of <code>mix</code> while <code>red, blue, green, amber</code> fight for 3 remaining registers → <code>amber</code> spills 10 times = <code>20</code> RAM trips.',
          '<strong>Linear scan alone:</strong> Evicts <code>ticket</code> across the whole program, causing extra reloads in a later loop.',
          '<strong>Split live range:</strong> Store <code>ticket</code> once before <code>mix</code> (<code>1</code> trip) and reload it once after <code>mix</code> (<code>1</code> trip). Inside <code>mix</code>, all 4 colors fit cleanly (<code>0</code> trips).',
        ],
        result: 'Total RAM trips plummet from 20 down to 2 (90% reduction), verified directly by the live counter.',
      },
      takeaway: {
        summary: 'Splitting a dormant variable’s live range around a hot loop trades two outer boundary trips for freeing a register across every inner lap.',
        next: 'Try editing any IR block in the Program tab to test your own allocator intuition!',
      },
      intro:
        'The mix loop needs registers for red, blue, green and amber. A ticket number must survive all ten laps for a later check. With ticket still in a register, amber spills to memory. Count the cost, then try a repair.',
      diagramTitle: 'A ticket must survive the work',
      example: [
        'before the loop     keep ticket',
        'mix × 10            use red, blue, green, amber',
        'after the loop      read ticket',
      ],
      question:
        'Amber must be saved once and read back once each lap. Over ten laps, how many trips does that add?',
      choices: [
        { id: 'two', label: '2 trips' },
        { id: 'ten', label: '10 trips' },
        { id: 'twenty', label: '20 trips' },
      ],
      answer: 'twenty',
      explanation:
        'Spilling a value read and written in the loop adds trips on each visit. The ticket has a different shape. Its first and last reads enclose many laps in which it does no work.',
      diagnose: {
        two: 'Two trips cover just one lap. Count all ten visits to the mix block.',
        ten: 'Ten counts only one direction. Each saved value also comes back from memory.',
      },
      rule: 'A live range lasts from a value’s definition through its last needed read on a path. Lesson 7’s interval spans its first and last position. Splitting makes smaller ranges. Save the value at one boundary and restore it at the other. Include both trips when comparing repairs.',
      tryIt:
        'Find the save before the loop and the reload after it. Verify that ticket survives the change and compare the full count, including those two boundary trips.',
    },
  ];

  const repairQuestion = 'Which change will keep the ticket and cost fewer than 20 trips?';
  const repairChoices = [
    { id: 'keep', label: 'Keep the same allocation' },
    { id: 'scan', label: 'Use a single-interval scan' },
    { id: 'split', label: 'Save ticket across mix' },
  ];

  // Grade the original exam trace with measured totals from the executed repair.
  function gradeExam({ prediction, repair, baseline, total } = {}) {
    const predictionCorrect = prediction === 'twenty';
    const repairCorrect = repair === 'split' && baseline === 20 && total === 2;
    return { predictionCorrect, repairCorrect, passed: predictionCorrect && repairCorrect };
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function note(host, heading, body, className = 'activity-feedback') {
    const box = el('div', className);
    box.append(el('strong', 'activity-feedback-title', heading), el('p', '', body));
    host.append(box);
  }

  function choiceForm(host, index, stage, prompt, choices, submitLabel, onSubmit, previous) {
    const form = el('form', 'activity-form');
    const set = el('fieldset', 'activity-fieldset');
    const legend = el('legend', 'activity-prompt', prompt);
    const options = el('div', 'activity-choices');
    const submit = el('button', 'activity-submit', submitLabel);
    submit.type = 'submit';
    set.append(legend);
    for (const choice of choices) {
      const label = el('label', 'activity-choice');
      const input = el('input');
      input.type = 'radio';
      input.name = 'choice';
      input.value = choice.id;
      input.id = 'answer-' + index + '-' + stage + '-' + choice.id;
      input.checked = previous === choice.id;
      input.required = true;
      label.append(input, el('span', '', choice.label));
      options.append(label);
    }
    set.append(options);
    form.append(set, submit);
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const selected = new FormData(form).get('choice');
      if (choices.some((choice) => choice.id === selected)) onSubmit(selected);
    });
    host.append(form);
  }

  function latest(state, stage) {
    return (state.attempts || []).filter((attempt) => attempt.stage === stage).at(-1);
  }

  // Preserve the question, submitted choice, and evidence available at submission.
  function record(state, lessonIndex, stage, question, choice, label, correct, evidence) {
    const attempt = {
      lessonIndex,
      stage,
      question,
      choice,
      label,
      correct,
      time: new Date().toISOString(),
      evidence: { ...evidence },
      revised: Boolean(latest(state, stage)),
    };
    (state.attempts ||= []).push(attempt);
    return attempt;
  }

  function renderRepair(host, context, lesson, index) {
    const { state } = context;
    const repair = latest(state, 'repair');
    const panel = el('div', 'activity-repair');
    panel.append(el('p', 'activity-kicker', 'Test a repair'));
    const apply = (choice) => {
      let outcome;
      try {
        outcome = context.onRepair?.(choice);
        if (!Number.isFinite(outcome?.baseline) || !Number.isFinite(outcome?.total)) {
          throw Error('The trace did not return a pair of traffic counts.');
        }
      } catch (error) {
        note(panel, 'The repair could not run', error.message);
        return;
      }
      const prediction = latest(state, 'prediction');
      const grade = gradeExam({ prediction: prediction?.choice, repair: choice, ...outcome });
      state.examPassed = grade.passed;
      const label = repairChoices.find((item) => item.id === choice).label;
      const attempt = record(
        state,
        index,
        'repair',
        repairQuestion,
        choice,
        label,
        grade.repairCorrect,
        outcome,
      );
      render(host, index, context);
      context.onCommit?.({ ...attempt, passed: grade.passed });
      host.querySelector('.repair-result')?.focus({ preventScroll: true });
    };
    choiceForm(
      panel,
      index,
      'repair',
      repairQuestion,
      repairChoices,
      'Run this repair',
      apply,
      repair?.choice,
    );
    if (repair) {
      const { baseline, total } = repair.evidence;
      const box = el('div', 'activity-feedback repair-result');
      box.tabIndex = -1;
      const title = repair.correct
        ? 'The repair saves ' + (baseline - total) + ' trips.'
        : 'This run costs ' + total + ' trips.';
      let detail = 'The original loop costs ' + baseline + ' trips. ';
      if (repair.correct) {
        detail +=
          'One store before mix and one load after it pay for the ticket. All four colors now fit during the loop.';
      } else if (repair.choice === 'scan') {
        detail +=
          'The scan spills ticket for its whole range. The later verify loop reloads it on each of 100 visits. Find a way to keep those later reads in a register.';
      } else {
        detail +=
          'Amber still leaves its register on every lap. Find a value that mix can do without for all ten laps.';
      }
      box.append(el('strong', 'activity-feedback-title', title), el('p', '', detail));
      if (repair.correct) box.append(el('p', '', lesson.rule), el('p', '', lesson.tryIt));
      panel.append(box);
    }
    host.append(panel);
  }

  const ruleCases = {
    branch: {
      description:
        'The fork writes x, then takes one of two paths. The left path reads x and y. The right path reads z. Both y and z arrive from the caller.',
      program: 'fork [0] -> left, right\n  x = const\nleft [0] ->\n  use x y\nright [0] ->\n  return z',
      focus: 'fork',
    },
    loop: {
      description:
        'A fresh loop updates seed using pace. The exit returns receipt. Pace and receipt arrive from the caller. Follow the arrow back to mix until the sets stop changing.',
      program:
        'entry [0] -> mix\n  seed = input\nmix [1] -> mix, exit\n  seed = add seed pace\nexit [0] ->\n  return receipt',
      focus: 'mix',
    },
  };

  function sameNames(a, b) {
    return a.length === b.length && a.every((value, i) => value === b[i]);
  }

  // Apply the learner's two selected set operations until the loop closes.
  // Check against the allocator's ordinary liveness analysis on the same IR.
  function runRuleCheck(engine, caseName, join, carry) {
    if (!['all', 'common'].includes(join) || !['subtract', 'include'].includes(carry)) {
      throw Error('Choose an operation for each line.');
    }
    const specimen = ruleCases[caseName];
    if (!specimen) throw Error('Choose the branch or the loop check.');
    const model = engine.analyzeLiveness(engine.parseIR(specimen.program));
    const states = new Map(model.blocks.map((b) => [b.name, { input: [], output: [] }]));
    let changed;
    let passes = 0;
    do {
      changed = false;
      passes++;
      for (let i = model.blocks.length - 1; i >= 0; i--) {
        const block = model.blocks[i];
        const next = block.successors.map((name) => states.get(name).input);
        const everyName = Array.from(new Set(next.flat())).sort();
        const output =
          join === 'all' ? everyName : everyName.filter((n) => next.every((names) => names.includes(n)));
        const remaining =
          carry === 'subtract'
            ? output.filter((n) => !block.def.includes(n))
            : [...output, ...block.def];
        const input = Array.from(new Set([...block.use, ...remaining])).sort();
        const previous = states.get(block.name);
        if (!sameNames(previous.input, input) || !sameNames(previous.output, output)) changed = true;
        states.set(block.name, { input, output });
      }
    } while (changed);

    const focus = model.blocks.find((b) => b.name === specimen.focus);
    const ordered = [focus, ...model.blocks.filter((b) => b !== focus)];
    for (const block of ordered) {
      const computed = states.get(block.name);
      for (const [set, actual, expected] of [
        ['LIVE_OUT', computed.output, block.liveOut],
        ['LIVE_IN', computed.input, block.liveIn],
      ]) {
        if (!sameNames(actual, expected))
          return { ok: false, block: block.name, set, actual, expected, passes };
      }
    }
    return {
      ok: true,
      block: focus.name,
      set: 'LIVE_IN',
      actual: states.get(focus.name).input,
      expected: focus.liveIn,
      passes,
    };
  }

  function selectOperation(form, labelText, name, options, previous) {
    const label = el('label', 'rule-field');
    const select = el('select');
    select.name = name;
    select.required = true;
    select.append(new Option('Choose an operation', ''));
    for (const [value, text] of options) select.append(new Option(text, value));
    select.value = previous || '';
    label.append(el('span', '', labelText), select);
    form.append(label);
    return select;
  }

  function renderRuleBuilder(host, context) {
    const { state } = context;
    const previous = latest(state, 'rule');
    const details = el('details', 'rule-builder');
    details.open = Boolean(previous);
    details.append(el('summary', '', 'Build the backward pass'));
    const panel = el('div', 'rule-form');
    panel.append(
      el(
        'p',
        '',
        'Pick the two operations your pass will run on each block, a group of lines with the same ways out. Test it on a fork, then use it on a fresh loop.',
      ),
    );
    const form = el('form', 'rule-form');
    const join = selectOperation(
      form,
      'To build LIVE_OUT from the next blocks',
      'join',
      [
        ['all', 'Keep any name needed on a path'],
        ['common', 'Keep only names needed on every path'],
      ],
      previous?.evidence.join,
    );
    const carry = selectOperation(
      form,
      'For LIVE_IN, start with LIVE_OUT and',
      'carry',
      [
        ['include', 'Add DEF, then add USE'],
        ['subtract', 'Remove DEF, then add USE'],
      ],
      previous?.evidence.carry,
    );
    const run = el('button', 'small-button', 'Test on the fork');
    run.type = 'submit';
    form.append(run);
    const check = (caseName) => {
      const result = runRuleCheck(globalThis.AllocatorLab, caseName, join.value, carry.value);
      const evidence = { caseName, join: join.value, carry: carry.value, ...result };
      const attempt = record(
        state,
        1,
        'rule',
        'Build LIVE_OUT and LIVE_IN',
        join.value + '/' + carry.value,
        caseName,
        result.ok,
        evidence,
      );
      render(host, 1, context);
      context.onCommit?.(attempt);
      host.querySelector('.rule-result')?.focus({ preventScroll: true });
    };
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      check('branch');
    });
    const example = el('details', 'rule-example');
    example.append(
      el('summary', '', 'Read the fork'),
      el('p', '', ruleCases.branch.description),
      el('pre', 'rule-code', ruleCases.branch.program),
    );
    panel.append(example, form);
    if (previous) {
      const result = previous.evidence;
      const display = (names) => '{' + names.join(', ') + '}';
      const box = el('div', 'rule-result');
      box.tabIndex = -1;
      const summary = result.ok
        ? 'Your sets match on every block.'
        : 'The sets disagree at ' + result.block + '.';
      box.append(
        el('strong', '', summary),
        el(
          'p',
          '',
          result.block +
            ' ' +
            result.set +
            ' · calculated ' +
            display(result.actual) +
            ' · expected ' +
            display(result.expected),
        ),
      );
      if (!result.ok) {
        const clues = {
          branch: {
            LIVE_OUT:
              'A name read on either path must survive the fork. Compare y on the left with z on the right.',
            LIVE_IN:
              'A write replaces the old value. Check whether x needs to arrive at the fork before it writes x.',
          },
          loop: {
            LIVE_OUT:
              'Mix can repeat or exit. Keep what each path needs, including the receipt read at the exit.',
            LIVE_IN:
              'Entry writes seed from scratch, so no older seed needs to arrive. Pace and receipt come from the caller and must arrive.',
          },
        };
        box.append(el('p', '', clues[result.caseName][result.set]));
      }
      if ((result.ok && result.caseName === 'branch') || (!result.ok && result.caseName === 'loop')) {
        box.append(
          el('p', '', ruleCases.loop.description),
          el('pre', 'rule-code', ruleCases.loop.program),
        );
        const fresh = el('button', 'small-button', 'Test this rule on the loop');
        fresh.type = 'button';
        fresh.addEventListener('click', () => {
          if (form.reportValidity()) check('loop');
        });
        box.append(fresh);
      }
      if (result.ok && result.caseName === 'loop') {
        box.append(
          el(
            'p',
            '',
            'Mix needs seed, pace and receipt on entry. Receipt survives every lap because a later path reads it. Your sets settled in ' +
              result.passes +
              ' passes.',
          ),
        );
      }
      panel.append(box);
    }
    details.append(panel);
    host.append(details);
  }

  const graphExercise =
    'entry [0] ->\n  price = input\n  rate = input\n  fee = mul price rate\n  due = add fee price\n  return due';
  const graphPairs = ['price/rate', 'fee/price', 'due/price', 'fee/rate', 'due/rate', 'due/fee'];
  const graphPrompt = 'Which pairs of values need separate registers?';
  const pairLabel = (pair) => pair.split('/').join(' and ');

  function testGraphEdges(engine, selected) {
    const { rows } = engine.analyzeLiveness(engine.parseIR(graphExercise));
    const expected = engine.buildGraph(rows).edges.map((names) => names.join('/'));
    const missing = expected.find((pair) => !selected.includes(pair));
    const extra = selected.find((pair) => !expected.includes(pair));
    if (!missing && !extra) return { ok: true, expected, selected: [...selected] };

    // Every interference in this straight-line example has a simultaneous live witness.
    const pair = extra || missing;
    const [first, second] = pair.split('/');
    const boundary = rows.flatMap((row) => [
      { line: row.line, text: row.text, set: 'LIVE_IN', names: row.liveIn },
      { line: row.line, text: row.text, set: 'LIVE_OUT', names: row.liveOut },
    ]);
    if (!extra) {
      const witness = boundary.find(
        (b) => b.set === 'LIVE_IN' && b.names.includes(first) && b.names.includes(second),
      );
      return { ok: false, kind: 'missing', pair, witness: [witness], expected, selected: [...selected] };
    }

    // On a spurious edge, show both sides of the nearest boundary with disjoint lifetimes.
    const firstUses = boundary.filter((b) => b.names.includes(first));
    const secondUses = boundary.filter((b) => b.names.includes(second));
    const firstEndsEarlier = boundary.indexOf(firstUses.at(-1)) < boundary.indexOf(secondUses[0]);
    const witness = firstEndsEarlier
      ? [firstUses.at(-1), secondUses[0]]
      : [secondUses.at(-1), firstUses[0]];
    return { ok: false, kind: 'extra', pair, witness, expected, selected: [...selected] };
  }

  function renderGraphBuilder(host, context) {
    const { state } = context;
    const previous = latest(state, 'edges');
    const details = el('details', 'rule-builder');
    details.open = Boolean(previous);
    details.append(el('summary', '', 'Build the interference graph'));
    const panel = el('div', 'rule-form');
    panel.append(
      el(
        'p',
        '',
        'A till multiplies price by rate to get a fee. It adds the fee to the price to find the amount due. Draw an edge wherever two values need their own registers at the same time.',
      ),
      el('pre', 'rule-code', graphExercise),
    );
    const form = el('form', 'rule-form');
    const group = el('fieldset', 'activity-fieldset');
    group.append(el('legend', 'activity-prompt', graphPrompt));
    const options = el('div', 'activity-choices');
    for (const pair of graphPairs) {
      const label = el('label', 'activity-choice');
      const checkbox = el('input');
      checkbox.type = 'checkbox';
      checkbox.name = 'edge';
      checkbox.value = pair;
      checkbox.checked = previous?.evidence.selected.includes(pair) || false;
      label.append(checkbox, el('span', '', pairLabel(pair)));
      options.append(label);
    }
    group.append(options);
    const submit = el('button', 'small-button', 'Test my edges');
    submit.type = 'submit';
    form.append(group, submit);
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const selected = new FormData(form).getAll('edge');
      const result = testGraphEdges(globalThis.AllocatorLab, selected);
      const attempt = record(
        state,
        2,
        'edges',
        graphPrompt,
        selected.join(','),
        selected.map(pairLabel).join(' / ') || 'No edges',
        result.ok,
        result,
      );
      render(host, 2, context);
      context.onCommit?.(attempt);
      host.querySelector('.graph-check-result')?.focus({ preventScroll: true });
    });
    panel.append(form);
    if (previous) {
      const result = previous.evidence;
      const feedback = el('div', 'rule-result graph-check-result');
      feedback.tabIndex = -1;
      if (result.ok) {
        feedback.append(
          el('strong', '', 'Both edges match the program.'),
          el(
            'p',
            '',
            'Price must survive the multiplication. It needs its own register beside rate before the line and beside fee after it. Due can take a register once the addition has read both inputs.',
          ),
        );
      } else {
        const instruction =
          result.kind === 'extra' ? 'Remove the edge between ' : 'Add an edge between ';
        feedback.append(
          el('strong', '', instruction + pairLabel(result.pair) + '.'),
          el(
            'p',
            '',
            result.kind === 'extra'
              ? 'Their live sets never overlap. Follow the last boundary for one name and the first for the other.'
              : 'Both values are waiting to be read here. They need separate registers.',
          ),
        );
        for (const b of result.witness) {
          feedback.append(
            el(
              'p',
              'rule-code',
              'Line ' + b.line + ' · ' + b.text + ' · ' + b.set + ' = {' + b.names.join(', ') + '}',
            ),
          );
        }
      }
      panel.append(feedback);
    }
    details.append(panel);
    host.append(details);
  }

  // context.state is owned by the shell. onCommit receives each new submission.
  // onRepair(choice) must execute the original exam case and return {baseline,total}.
  function render(host, index, context) {
    const lesson = lessons[index];
    if (!lesson) throw new RangeError('Choose a lesson from 0 through 7.');
    const { state, evidence = {} } = context;
    if (index === 0 && evidence.debug && state.committed) state.seenDebug = true;
    const previous = latest(state, 'prediction');
    host.replaceChildren();
    host.append(el('p', 'activity-kicker', index === 7 ? 'Transfer check' : 'Your prediction'));
    const predict = (choice) => {
      const answer = lesson.choices.find((item) => item.id === choice);
      state.committed = true;
      const attempt = record(
        state,
        index,
        'prediction',
        lesson.question,
        choice,
        answer.label,
        choice === lesson.answer,
        { version: 1, sawFeedback: Boolean(previous && (index !== 0 || state.seenDebug)) },
      );
      if (index === 7) {
        const repair = latest(state, 'repair');
        state.examPassed = gradeExam({
          prediction: choice,
          repair: repair?.choice,
          ...repair?.evidence,
        }).passed;
      }
      render(host, index, context);
      context.onCommit?.({ ...attempt, passed: state.examPassed });
      host.querySelector('.prediction-result')?.focus({ preventScroll: true });
    };
    choiceForm(
      host,
      index,
      'prediction',
      lesson.question,
      lesson.choices,
      previous ? 'Update prediction' : 'Check prediction',
      predict,
      previous?.choice,
    );
    if (!previous) return;
    const result = el('div', 'prediction-result');
    result.tabIndex = -1;
    if (index === 0 && !state.seenDebug) {
      note(
        result,
        'Prediction recorded',
        'You chose “' +
          previous.label +
          '”. Turn on the debug value in the workbench, then check which names moved to memory.',
      );
      host.append(result);
      return;
    }
    const title = previous.correct ? 'Your prediction matches the trace.' : 'Follow the trace again.';
    const cause = previous.correct ? '' : (lesson.diagnose[previous.choice] || '') + ' ';
    note(result, title, cause + lesson.explanation);
    host.append(result);
    if (index === 7) {
      renderRepair(host, context, lesson, index);
      return;
    }
    note(host, 'Trace it yourself', lesson.rule + ' ' + lesson.tryIt, 'activity-note');
    if (index === 1) renderRuleBuilder(host, context);
    if (index === 2) renderGraphBuilder(host, context);
  }

  globalThis.Activities = Object.freeze({ startHere, lessons, render, gradeExam, runRuleCheck, testGraphEdges });
})();
