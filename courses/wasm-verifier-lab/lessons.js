// The program describes a small, structured instruction stream. Each repair
// constructs another real input to the same verifier and sandbox.
const op = (name, fields = {}) => ({ op: name, ...fields });
const literal = (type, value) => op(type + '.const', { value });
const i32 = value => literal('i32', value);
const drop = () => op('drop');
const end = () => op('end');
const branch = depth => op('br', { depth });
const call32 = () => op('call_indirect', { params: ['i32'], results: ['i32'] });

function opening(offset = 1, align = 4, base = 65532) {
  return { code: [
    op('block'), branch(0), op('i32.add'), drop(), end(),
    i32(base), i32(42), op('i32.store', { offset, align }),
  ] };
}

function sum(extra = []) {
  return { results: ['i32'], code: [
    literal('f32', 1.5), literal('f32', 2.25), op('f32.add'), drop(),
    i32(7), ...extra, op('i32.add'),
  ] };
}

function route(falseArm = [branch(2)]) {
  return { results: ['i32'], code: [
    op('block', { results: ['i32'] }), op('loop'),
    i32(0), op('if'), i32(12), branch(2),
    op('else'), ...falseArm, end(), end(), i32(99), end(),
  ] };
}

function deadTail(type = 'f32', jump = 'br') {
  return { results: ['i32'], code: [
    i32(11), op('block'), literal('i64', 9),
    jump === 'br' ? branch(0) : op(jump),
    literal(type, 1), op('i32.add'), drop(), end(),
    op('return'), op('i32.add'), drop(),
  ] };
}

function memory(base = -1, offset = 1, align = 4) {
  return { code: [i32(base), i32(42), op('i32.store', { offset, align })] };
}

function indirect(slot = 0, address = 65532) {
  return { results: ['i32'], table: ['echo64', 'echo32'], code: [
    i32(address), op('i32.load'), i32(slot), call32(),
  ] };
}

function join(falseType = 'f64', result = 'i32', condition = 1) {
  return { results: ['i32'], code: [
    i32(condition), op('if', { results: [result] }),
    i32(7), op('else'), literal(falseType, 8), end(),
    i32(1), op('i32.add'),
  ] };
}

function transfer(slot = 1, offset = 3) {
  return { table: ['echo32', 'echo64'], code: [
    i32(65530), i32(42), i32(slot), call32(),
    op('i32.store', { offset, align: 1 }),
  ] };
}

export const startHere = {
  navLabel: 'Start Here: What & Why',
  title: 'What Is WebAssembly (Wasm) & Bytecode Verification?',
  subtitle:
    'A 3-minute, zero-jargon guide to how browsers, Cloudflare Workers, and plugin sandboxes run compiled C++ and Rust safely at near-native speed.',
  stackSteps: [
    {
      label: '0. Empty Tray',
      op: 'Ready',
      stack: [],
      ok: true,
      note: 'WebAssembly uses a push/pop tray (called the operand stack) instead of CPU register names. Right now the tray is empty.',
    },
    {
      label: '1. Push 10',
      op: 'i32.const 10',
      stack: ['10 (i32)'],
      ok: true,
      note: 'i32.const 10 puts one 32-bit whole number (i32) onto the right end (top) of the tray.',
    },
    {
      label: '2. Push 20',
      op: 'i32.const 20',
      stack: ['10 (i32)', '20 (i32)'],
      ok: true,
      note: 'i32.const 20 places 20 on top of 10. Now the tray holds two i32 whole numbers.',
    },
    {
      label: '3. Add (i32.add)',
      op: 'i32.add',
      stack: ['30 (i32)'],
      ok: true,
      note: 'i32.add pops the top two i32 values (10 and 20), adds them, and pushes one i32 result (30) back onto the tray.',
    },
    {
      label: '4. Bad Add (Rejected!)',
      op: 'i32.add (with only 1 item)',
      stack: ['30 (i32)'],
      ok: false,
      note: 'REJECTED BEFORE RUNNING! If the code tries another i32.add with only 30 on the tray, the verifier spots the missing second i32 in one fast scan and refuses to load the module.',
    },
  ],
  glossary: [
    {
      term: 'WebAssembly (Wasm)',
      kind: 'info',
      desc: 'A compact, portable binary instruction format that lets C++, Rust, and Go run inside browsers and edge workers at near-native speed.',
    },
    {
      term: 'Operand Stack',
      kind: 'safe',
      desc: 'A push/pop tray of typed values. Instructions pop their inputs from the right (top) and push their result back on top.',
    },
    {
      term: 'Value Types (i32 / i64 / f32 / f64)',
      kind: 'info',
      desc: 'i means whole integer, f means decimal floating-point, and 32/64 is the bit width. Every slot on the stack carries its exact type tag.',
    },
    {
      term: 'Bytecode Verifier',
      kind: 'safe',
      desc: 'A fast pre-flight checker that scans every instruction once BEFORE execution, proving no instruction ever underflows or mismatches stack types.',
    },
    {
      term: '64 KiB Memory Wall',
      kind: 'danger',
      desc: 'Each plugin receives its own isolated array of bytes (1 page = 65,536 bytes, indices 0..65535). Any read or write hitting 65536+ traps immediately.',
    },
    {
      term: 'Block & Jump (br 0)',
      kind: 'info',
      desc: 'block...end groups instructions; br 0 jumps cleanly out of the nearest enclosing group, skipping any leftover instructions behind it.',
    },
  ],
  acts: [
    {
      kicker: 'Chapters 1–4',
      title: 'Stack Types, Jumps & Unreachable Floors',
      desc: 'See why Wasm accepts unreachable code behind br 0 while trapping bad writes, enforce i32/f32 stack types, and trace nested loop/block targets.',
    },
    {
      kicker: 'Chapters 5–6',
      title: '64 KB Memory Walls & Indirect Calls',
      desc: 'Prevent 32-bit wraparound bugs from sneaking past page bounds, and verify host function signatures at indirect call tables.',
    },
    {
      kicker: 'Chapters 7–8',
      title: 'Verifier Architecture & Audit Exam',
      desc: 'Compare single-pass streaming validation against two-pass control-flow graphs, then audit and patch a real plugin before sign-off.',
    },
  ],
};

export const lessons = [
  {
    title: 'A skipped add and a four-byte write',
    shortTitle: 'Jump or trap?',
    teach: `<p>When a browser or plugin host loads a WebAssembly module, it runs two separate stages: first a <strong>verifier</strong> (type checker) scans every instruction once without executing anything; only if verification passes does the <strong>runner</strong> execute instructions inside an isolated <strong>linear memory page</strong> of <code>65,536</code> bytes (addresses <code>0</code> through <code>65535</code>).</p>
<p>In WebAssembly, <code>block ... end</code> wraps a group of instructions, <code>br 0</code> means “branch (jump) immediately to the end of the nearest group,” and <code>drop</code> <strong>discards the top value on the stack</strong>. Anything sitting between <code>br 0</code> and <code>end</code> is <strong>unreachable dead code</strong>.</p>
<p>Here is the famous surprise: <code>i32.add</code> normally requires two 32-bit integers on the <strong>stack</strong> (the push/pop value tray), and every block records its entry height <code>h</code> (for example, <code>h=0</code> means the stack height when the block opened). After <code>br 0</code>, the stack is empty—yet the verifier enters a <strong>polymorphic unreachable state</strong> where missing inputs match any required type, so the module loads cleanly! Then the runner skips the dead add, reaches <code>i32.store</code> (which writes 4 bytes starting at <code>base + offset</code>, where <code>offset</code> is added to the base address), checks whether all 4 bytes fit inside <code>0..65535</code>, and <strong>traps</strong> before modifying a single byte.</p>`,
    worked: {
      title: 'Worked Example: Tracing Verifier vs. Runner Step by Step',
      steps: [
        '<strong>Step 0–1 (Verifier):</strong> Enter <code>block</code>, then hit <code>br 0</code>. Verifier jumps its model to unreachable mode at stack height <code>0</code>.',
        '<strong>Step 2–3 (Verifier):</strong> Sees <code>i32.add</code> then <code>drop</code> on an empty unreachable stack → supplies placeholder <code>i32</code> types and accepts the program!',
        '<strong>Step 1 (Runner):</strong> Executes <code>br 0</code> and skips right over <code>i32.add</code> and <code>drop</code> straight to <code>end</code>.',
        '<strong>Step 4–6 (Runner):</strong> Pushes base <code>65532</code> + value <code>42</code>, adds <code>offset=1</code> → needs 4 bytes <code>[65533, 65534, 65535, 65536]</code>. Byte <code>65536</code> hits the page wall → <strong>trap! 0 bytes written.</strong>',
      ],
      result: 'Verification passes (dead add is behind br 0), then runtime traps cleanly on the out-of-bounds store with zero memory corrupted.',
    },
    takeaway: {
      summary: 'WebAssembly accepts unreachable instructions with an empty polymorphic stack after br 0, then traps at runtime before any out-of-bounds write touches memory.',
      next: 'Next, we inspect how the verifier checks reachable i32 and f32 types on the stack.',
    },
    intro: 'Browsers and servers close to their users read WebAssembly instructions from strangers once before running them, so they can catch mistakes quickly. Here the program gets 65,536 bytes of its own memory (one 64 KiB page) to keep a bad write from changing anyone else’s data.\n\nYour app gives a plug-in that page, a row of numbered bytes. The plug-in wants to write four bytes. You get to check its instructions before it runs. Its jump, br 0, goes to the end of the innermost block of instructions, numbered 0. That jump skips an add. The add, i32.add, needs two whole numbers from a pile called the stack. That pile is empty. After the jump, the write starts three bytes from the end.',
    figure: { title: 'Four bytes at the page edge', lines: [
      'Empty stack → jump over add → write',
      'Inside: 65533 · 65534 · 65535 | Outside: 65536',
    ] },
    question: 'Where does the plug-in first stop, and how many bytes does it change?',
    choices: [
      { text: 'While checking the skipped add · 0 bytes', correct: false, feedback: 'Step past br in the checker. The add will be skipped, so the checker accepts the two missing numbers without creating any values. The runner jumps over the add and reaches the write.' },
      { text: 'While running the write · 3 bytes', correct: false, feedback: 'Look at the last four addresses. The runner checks all four before it writes the first. Byte 65536 is outside, so the three inside stay unchanged.' },
      { text: 'While running the write · 0 bytes', correct: true, feedback: 'The checker accepts both missing input types after the jump. The runner skips the add, reaches the write, and stops before changing any byte.' },
    ],
    program: opening(),
    rule: 'The verifier checks the kinds of values each instruction takes. A block groups instructions up to its end. Here br 0 jumps out of that group. drop removes the top value. i32.const puts a 32-bit whole number on top, and i32.store writes one to memory. After br, the rest of that block is unreachable. Its empty stack is polymorphic: a missing input can match any required type. The runner follows the jump. A failed memory check stops execution with a trap.',
    repairPrompt: 'Keep all four bytes of 42 inside the page. The write starts at the base address plus its offset, the extra distance in bytes. Alignment is a hint about address spacing. For example, align=4 suggests a multiple of four. The hint leaves the address alone. Which edit fits?',
    repairs: [
      { text: 'Set the offset to 0', correct: true, program: opening(0), feedback: 'The write now occupies 65532 through 65535. Open “Step through this edit”, select Run values, and go to the last step. In Linear memory, each number labels an address. Above 65532 you will see 2A, which is 42 in base sixteen.' },
      { text: 'Keep offset 1 and change alignment to 1', correct: false, program: opening(1, 1), feedback: 'Alignment describes the expected spacing of addresses. It leaves the start at 65533. The fourth byte still falls outside.' },
      { text: 'Move the base to 65533', correct: false, program: opening(1, 4, 65533), feedback: 'The offset still adds one. Count four from 65534 and you reach 65537.' },
    ],
    build: {
      task: 'In lab.mjs, write the first check for a one-page memory. Let end name the first byte after the write. Run your file with node lab.mjs.',
      code: 'function fits(start, width, size) {\n  const end = start + width\n  return start >= 0 && end <= size\n}\nconsole.log(fits(65533, 4, 65536))',
      explain: 'Expect false. Change 65533 to 65532. The last byte used is 65535, so an end equal to size must pass.',
    },
  },
  {
    title: 'What does the add take?',
    shortTitle: 'Stack types',
    teach: `<p>Unlike assembly languages that name CPU registers, WebAssembly is a <strong>stack machine</strong>: values sit on an ordered tray (top at the right). Every value carries an explicit type tag: <code>i32</code> or <code>i64</code> for whole integers (32 or 64 bits), and <code>f32</code> or <code>f64</code> for floating-point decimals.</p>
<p>Every instruction declares exact input and output types. For example, <code>f32.add</code> pops two <code>f32</code> values and pushes one <code>f32</code>; <code>drop</code> discards the top item; <code>i32.add</code> pops two <code>i32</code> values and pushes one <code>i32</code>.</p>
<p>If a reachable instruction asks for an <code>i32</code> when the stack holds only one item (<strong>stack underflow</strong>) or holds an <code>f64</code> (<strong>type mismatch</strong>), the verifier rejects the entire program before a single line runs.</p>`,
    worked: {
      title: 'Worked Example: Watching the Stack Through f32.add, drop, i32.add',
      steps: [
        '<code>f32.const 1.5</code>, <code>f32.const 2.25</code> → stack is <code>[f32, f32]</code>.',
        '<code>f32.add</code> pops two <code>f32</code>s and pushes their sum → stack is <code>[f32]</code>.',
        '<code>drop</code> removes the top value → stack is empty <code>[]</code>.',
        '<code>i32.const 7</code> pushes one <code>i32</code> → <code>[i32]</code>. Next, <code>i32.add</code> tries to pop two <code>i32</code>s: 1st pop gets <code>i32</code>, 2nd pop hits empty stack → <strong>rejected!</strong>',
      ],
      result: 'Pushing i32.const 3 gives [i32, i32] so both pops succeed and runtime returns 10.',
    },
    takeaway: {
      summary: 'Stack typing catches missing operands (underflow) and wrong bit-widths/types (like f64 vs. i32) statically before execution.',
      next: 'Next, we trace how jumps (br) count nested blocks and loops outward.',
    },
    intro: 'Build the input check for an add. Picture a stack as a list you fill and empty at the right. The label on a value is its type. In i32 and i64, i means whole number and the number gives its width in bits. In f32 and f64, f means a floating-point number, which can represent fractions. Each add takes two values of its own type.',
    figure: { title: 'Top of stack is on the right', lines: [
      '[1.5 f32, 2.25 f32] → f32.add → [3.75 f32]',
      'drop removes 3.75 → []',
      'push 7 → [7 i32] → i32.add needs two',
    ] },
    question: 'The first sum was removed. What happens when i32.add looks for its other input?',
    choices: [
      { text: 'It reuses the earlier sum', correct: false, feedback: 'drop removed the sum. Move to the final add and count what remains on the stack.' },
      { text: 'The checker rejects the missing input', correct: true, feedback: 'The first pop can take 7. The second finds an empty, reachable stack. The runner never starts.' },
      { text: 'The add uses zero for the missing input', correct: false, feedback: 'There is no value below 7. To add zero here, the program must first put an i32 zero on the stack.' },
    ],
    program: sum(),
    rule: 'Arity is the number of inputs. An add has arity two. Too few inputs cause stack underflow. Two inputs with the wrong labels cause a type mismatch. Both are errors the verifier can catch before running the code.',
    repairPrompt: 'Make the final i32.add return the whole number 10. Choose the value to push after 7.',
    repairs: [
      { text: 'Push i64.const 3', correct: false, program: sum([literal('i64', 3)]), feedback: 'The top value is a 64-bit integer. i32.add asks for a 32-bit integer on each pop.' },
      { text: 'Push f64.const 3', correct: false, program: sum([literal('f64', 3)]), feedback: 'Three can be represented as a floating-point value. Its f64 label still fails the i32 input check.' },
      { text: 'Push i32.const 3', correct: true, program: sum([i32(3)]), feedback: 'Both pops now find i32. Inspect the last runner step for the i32 result 10.' },
    ],
    build: {
      task: 'Add a type check to lab.mjs. Call it twice for an add. Which call fails with only one i32?',
      code: 'function take(stack, want) {\n  if (!stack.length) throw Error("underflow")\n  if (stack.pop() !== want) throw Error("type mismatch")\n}\nconst inputs = ["i32"]\ntake(inputs, "i32")\ntake(inputs, "i32")',
      explain: 'The second call throws. Start with two i32 labels and both calls pass. Change the top label to i64 to exercise the other error. Remove the throwing calls before the next trial.',
    },
  },
  {
    title: 'Which label receives the jump?',
    shortTitle: 'Branch targets',
    teach: `<p>WebAssembly has no arbitrary <code>goto</code> to random byte offsets—every jump targets a structured surrounding container (<code>block</code>, <code>loop</code>, or <code>if</code>) counted <strong>outward from the inside</strong> starting at depth <code>0</code>. When <code>if</code> pops its condition off the stack, <code>0</code> chooses <code>else</code>; any non-zero value chooses <code>then</code>.</p>
<p>Each container pushes a <strong>control label</strong> onto a label stack. Here is the key difference between <code>block</code> and <code>loop</code>:</p>
<p>Jumping to a <code>block</code> or <code>if</code> exits <strong>forward</strong> past its <code>end</code>, so the jump must carry that block’s promised <strong>result</strong> types. Jumping to a <code>loop</code> jumps <strong>backward</strong> to the loop’s start, so it must carry the loop’s <strong>input parameter</strong> types.</p>`,
    worked: {
      title: 'Worked Example: Counting Depths Inside block → loop → if/else',
      steps: [
        'Program: <code>block (→ i32) { loop { i32.const 0; if { i32.const 12; br 2 } else { br 2 } } i32.const 99 }</code>. Inside the <code>else</code> arm, count enclosing labels outward: <code>0 = if</code>, <code>1 = loop</code>, <code>2 = block (results: i32)</code>.',
        '<code>br 1</code> would jump back to the start of <code>loop</code> (takes 0 inputs, loops forever).',
        '<code>br 2</code> jumps past the outer <code>block</code>’s <code>end</code>, which promises <code>[i32]</code>.',
        'With an empty stack at <code>br 2</code>, the verifier rejects! Pushing <code>i32.const 23</code> before <code>br 2</code> satisfies the outer block and skips <code>i32.const 99</code>.',
      ],
      result: 'Depth 0 = innermost container; blocks/ifs check results on exit, while loops check params on repeat.',
    },
    takeaway: {
      summary: 'Structured branch depths count outward from 0; forward jumps carry exit results while backward loop jumps carry entry parameters.',
      next: 'Next, we explore the exact boundary of unreachable stack checking when a block starts with data already on the stack.',
    },
    intro: 'Trace a jump inside three nested regions. A block groups instructions, a loop gives them a place to repeat, and an if chooses a path. A zero chooses else. Each region supplies a label, a destination you can count outward from the current instruction. br 0 chooses the closest label.',
    figure: { title: 'From inside the else arm', lines: [
      'Depth 0 · if → after its end',
      'Depth 1 · loop → back to its start, carrying no inputs',
      'Depth 2 · block → after its end, carrying one i32 result',
    ] },
    question: 'The else arm executes br 2 with an empty stack. What does its destination require?',
    choices: [
      { text: 'One i32 for the outer block’s exit', correct: true, feedback: 'Count if, loop, block as depths 0, 1, 2. The outer block promises an i32 at its exit, so the jump must supply one.' },
      { text: 'No values for the loop’s start', correct: false, feedback: 'The loop is depth 1 from inside else. br 2 counts one more label outward.' },
      { text: 'The zero used to select else', correct: false, feedback: 'if already took the condition off the stack. The target block describes the value needed now.' },
    ],
    program: route(),
    rule: 'A branch to a block or if carries its result values to the exit. A branch to a loop carries its input values back to the beginning. This loop takes zero inputs. Its enclosing block returns one i32.',
    repairPrompt: 'Make the zero condition leave the outer block with 23. Choose the replacement for the else arm.',
    repairs: [
      { text: 'Push i32 23, then br 1', correct: false, program: route([i32(23), branch(1)]), feedback: 'The jump targets the loop start, which takes zero inputs. It discards 23 and repeats. The runner stops at its lab step limit.' },
      { text: 'Push i32 23, then br 2', correct: true, program: route([i32(23), branch(2)]), feedback: 'The branch carries 23 out of the block. The runner skips the later 99 and finishes with 23.' },
      { text: 'Push i64 23, then br 2', correct: false, program: route([literal('i64', 23), branch(2)]), feedback: 'The destination is correct. Its exit requires an i32, but the branch supplies an i64.' },
    ],
    build: {
      task: 'Add a label selector. Store labels from outermost to innermost. Try depths 2 and 1 with the three labels from the sketch.',
      code: 'function target(labels, depth) {\n  if (!Number.isInteger(depth) || depth < 0 || depth >= labels.length)\n    throw Error("unknown label")\n  return labels[labels.length - 1 - depth]\n}\nconsole.log(target(["block", "loop", "if"], 2))',
      explain: 'Depth 2 returns block. Give each label its input and result lists. When you check a branch, use the loop’s inputs for a loop and the results for an exit.',
    },
  },
  {
    title: 'How far can an empty stack reach?',
    shortTitle: 'Unreachable code',
    teach: `<p>In Chapter 1, an empty stack after <code>br 0</code> let <code>i32.add</code> pass validation. Does that mean <em>anything</em> after <code>br</code>, <code>return</code>, or <code>unreachable</code> is blindly accepted?</p>
<p><strong>No!</strong> Every container records its <strong>entry stack height</strong> (the number of values sitting below it when the container opened). Instructions inside that block can never pop below that saved floor, and any concrete value pushed <em>above</em> the floor still carries its real type!</p>
<p>Only when the stack sits right at the unreachable floor does a missing operand turn polymorphic (matching whatever type is asked). If the dead code pushes a real <code>f32</code> and then runs <code>i32.add</code>, the concrete <code>f32</code> on top still fails the <code>i32</code> check!</p>`,
    worked: {
      title: 'Worked Example: Protected i32 (11) Below the Block Floor',
      steps: [
        'Push <code>i32.const 11</code> → stack is <code>[i32]</code> (height = <code>1</code>). Open <code>block</code> (floor saved at height <code>1</code>).',
        'Inside block: push <code>i64.const 9</code>, then execute <code>br 0</code>. Verifier resets the block’s stack back to floor <code>1</code> and marks it <code>unreachable</code>.',
        'Next dead instruction pushes <code>f32.const 1</code> → stack is <code>[i32 | f32]</code> (1 concrete item above the floor!).',
        'Dead <code>i32.add</code> pops top item: it finds concrete <code>f32</code> instead of <code>i32</code> → <strong>verifier rejects!</strong> Replacing <code>f32.const 1</code> with <code>i32.const 1</code> pops <code>i32</code> + polymorphic placeholder and passes.',
      ],
      result: 'Unreachable polymorphism only invents missing inputs at the block’s floor—it never ignores known concrete types pushed after the jump.',
    },
    takeaway: {
      summary: 'Block entry heights act as a protective floor: unreachable code cannot pop below it, and any concrete types pushed above it are still strictly type-checked.',
      next: 'Next, we inspect how WebAssembly enforces 64 KiB linear-memory walls without 32-bit wraparound exploits.',
    },
    intro: 'Find the limit of the skipped-add rule. The stack holds 11 when a block begins. Inside, the program pushes 9 and jumps to the exit. The verifier keeps reading the skipped instructions. One of them puts a floating-point 1 on the stack before an integer add.',
    figure: { title: 'The block’s entry height is one', lines: [
      'On entry: [11 i32] | block starts here',
      'Before jump: [11 i32] | [9 i64]',
      'After jump in the checker: [11 i32] | []',
      'Next push in skipped code: [11 i32] | [1 f32]',
    ] },
    question: 'Can the skipped i32.add accept the f32 that the verifier has just seen?',
    choices: [
      { text: 'Yes, every instruction after a jump passes', correct: false, feedback: 'The checker has a concrete top type. Pop f32 and compare its label with the requested i32.' },
      { text: 'Yes, it can reach below the line and use 11', correct: false, feedback: 'The line is the height on entry. Pops in this block cannot cross it. The first pop sees the f32 above it.' },
      { text: 'No, the known f32 conflicts with i32', correct: true, feedback: 'Only a missing input at the entry height can match any type. A real f32 above that height must match the requested type.' },
    ],
    program: deadTail(),
    rule: 'br and return transfer control. The instruction named unreachable traps if executed. All three reset the verifier’s stack to the current region’s entry height and mark the remaining path unreachable. A later push still supplies a concrete type. At end, the enclosing region’s rules resume.',
    repairPrompt: 'Keep the value 11 for the function to return. Make the skipped add pass its type check.',
    repairs: [
      { text: 'Push i32 1 in the skipped code', correct: true, program: deadTail('i32'), feedback: 'The add takes the concrete i32, then a missing i32 at the line. The runner skips both. Return sends the preserved 11 back to the caller.' },
      { text: 'Replace br with unreachable', correct: false, program: deadTail('f32', 'unreachable'), feedback: 'unreachable also resets the height. The next push still supplies f32 and the verifier still rejects the add.' },
      { text: 'Push i64 1 in the skipped code', correct: false, program: deadTail('i64'), feedback: 'A whole number of a different width is still a known type. The add requests i32.' },
    ],
    build: {
      task: 'Add the reset rule. Give it a stack containing the protected i32 and a temporary i64. Inspect both the shortened stack and the frame, the record for this block.',
      code: 'function markDead(stack, frame) {\n  stack.length = frame.height\n  frame.unreachable = true\n}\nconst types = ["i32", "i64"]\nconst frame = { height: 1, unreachable: false }\nmarkDead(types, frame)\nconsole.log(types, frame)',
      explain: 'The i32 survives. When adapting take, return the requested type without popping only when the stack is exactly at the height and the frame is unreachable. Check every concrete value above the height.',
    },
  },
  {
    title: 'Will the address wrap?',
    shortTitle: 'Page bounds',
    teach: `<p>In C or C++, a bad pointer can read secrets or corrupt neighboring code. WebAssembly prevents this with <strong>linear memory</strong>: a single isolated byte array starting at index <code>0</code>. One standard memory page is <code>65,536</code> bytes (<code>64 KiB</code>), covering addresses <code>0</code> through <code>65535</code>.</p>
<p>A store instruction like <code>i32.store offset=1</code> takes a 32-bit base address from the stack and writes <code>4</code> bytes starting at <code>base + offset</code>. What if a malicious plugin passes <code>base = -1</code>?</p>
<p>WebAssembly treats <code>base</code> as an <strong>unsigned 32-bit integer</strong> (<code>-1 >>> 0 = 4,294,967,295</code>), then widens the arithmetic to 64-bit precision <em>before</em> adding <code>offset</code> and width. That stops <code>4,294,967,295 + 1</code> from wrapping around 32 bits back to byte <code>0</code>!</p>`,
    worked: {
      title: 'Worked Example: Widened Addition vs. 32-Bit Wraparound',
      steps: [
        'Plugin pushes base <code>-1</code> and runs <code>i32.store offset=1</code> (4 bytes wide).',
        'Convert base to unsigned 32-bit: <code>(-1) >>> 0 = 4,294,967,295</code>.',
        'Add offset in widened arithmetic (NO 32-bit wrap!): <code>start = 4,294,967,295 + 1 = 4,294,967,296</code>, <code>end = 4,294,967,300</code>.',
        'Compare <code>end <= 65536</code> → false! Traps immediately with <code>0</code> bytes modified.',
      ],
      result: 'Widening before adding offset guarantees huge addresses never wrap around into valid page 0.',
    },
    takeaway: {
      summary: 'Linear-memory bounds checks widen unsigned base + offset + width before comparing against page size, defeating integer-wrap escapes.',
      next: 'Next, we verify indirect function calls through a plugin’s host call table.',
    },
    intro: 'Build the guard for a write near the edge of an address. Linear memory is one row of numbered bytes. A page contains 65,536 bytes, also called 64 KiB. For an address, the runner reads the 32 bits of −1 as the unsigned number 4,294,967,295. This write adds one byte of offset and needs four bytes.',
    figure: { title: 'Count on the full number line', lines: [
      'Page 0 covers 0 through 65535',
      'Base 4294967295 + offset 1 = start 4294967296',
      'Start + width 4 = end 4294967300, first byte beyond the write',
    ] },
    question: 'Does adding the offset send this write back to byte zero?',
    choices: [
      { text: 'Yes, the address wraps to zero', correct: false, feedback: 'The runner widens the arithmetic before adding the offset. Inspect the attempted start and end at the trap.' },
      { text: 'No, the requested range lies beyond the page', correct: true, feedback: 'The start is 4294967296. Comparing the full end with 65536 rejects the write before it touches memory.' },
      { text: 'Yes, when the alignment is four', correct: false, feedback: 'Alignment gives a spacing hint. It changes neither the address nor the width of the write.' },
    ],
    program: memory(),
    rule: 'Convert the base to unsigned once. Add offset and width without narrowing the sum to 32 bits. Trap when end exceeds the memory’s byte length. A valid alignment hint can be larger than the actual address alignment: an ordinary unaligned store still works when every byte fits.',
    repairPrompt: 'Place the four bytes at 65531 through 65534. Keep the ordinary four-byte store.',
    repairs: [
      { text: 'Base −1, offset 0, alignment 1', correct: false, program: memory(-1, 0, 1), feedback: 'Removing the offset leaves an unsigned start of 4294967295. Four bytes there still exceed one page.' },
      { text: 'Base 65531, offset 2, alignment 1', correct: false, program: memory(65531, 2, 1), feedback: '65531 plus 2 starts at 65533. Its fourth byte falls outside.' },
      { text: 'Base 65529, offset 2, alignment 4', correct: true, program: memory(65529, 2, 4), feedback: '65529 plus 2 starts at 65531. It is unaligned, and all four bytes still fit. Find 42 at 65531.' },
    ],
    build: {
      task: 'Extend fits with the unsigned base and the offset. JavaScript’s >>> 0 reads a number as an unsigned 32-bit integer.',
      code: 'function fits32(base, offset, width, size) {\n  const start = (base >>> 0) + offset\n  return fits(start, width, size)\n}\nconsole.log(fits32(-1, 1, 4, 65536))',
      explain: 'Expect false. If you apply >>> 0 after adding the offset, the large start becomes zero. Keep the sum wide enough to compare its full value.',
    },
  },
  {
    title: 'Which host function can run?',
    shortTitle: 'Indirect calls',
    teach: `<p>To do useful work (like printing text or sending a network reply), a sandboxed plugin calls functions supplied by the host app—called <strong>host imports</strong>. When calling through a dynamic index (like a function pointer in C or virtual method in C++/Rust), WebAssembly uses <code>call_indirect</code>.</p>
<p><code>call_indirect</code> looks up a numbered slot inside a fixed <strong>function table</strong> and checks two things in order: first, the verifier checks statically that the stack has the argument types and an <code>i32</code> slot index; second, at runtime the runner checks that the slot exists and that the target function’s actual <strong>signature</strong> (inputs → outputs) matches the requested signature.</p>
<p>Even if the stack passes verification, calling slot <code>0</code> when slot <code>0</code> expects <code>i64</code> while the caller requested <code>i32</code> traps cleanly before entering the host function.</p>`,
    worked: {
      title: 'Worked Example: Reading Slot 0 From Memory and Calling Table[0]',
      steps: [
        'Load 4 zero bytes from address <code>65532</code> → pushes argument <code>0 (i32)</code>, then push slot <code>0 (i32)</code>.',
        '<strong>Verifier:</strong> Sees <code>[i32 arg, i32 slot]</code> matching requested <code>(i32) → (i32)</code> → passes!',
        '<strong>Runner:</strong> Looks up table slot <code>0</code>, which holds <code>echo64 (i64 → i64)</code>.',
        'Actual signature <code>i64 → i64</code> ≠ requested <code>i32 → i32</code> → <strong>traps before calling!</strong> Switching to slot <code>1</code> (<code>echo32</code>) succeeds.',
      ],
      result: 'Indirect calls enforce both static argument types and exact runtime signature matching on the target table slot.',
    },
    takeaway: {
      summary: 'call_indirect pairs static stack checking with runtime table bounds and signature checks so plugins can never jump into functions with mismatched arguments.',
      next: 'Next, we compare two classic ways to implement the bytecode verifier itself: one-pass streaming vs. two-pass graphs.',
    },
    intro: 'Your plug-in may call one of two functions supplied by the app. Such a function is a host import. The sandbox limits the plug-in to the listed functions. A table stores them in numbered slots. call_indirect takes a slot number from the stack and requests a signature, the input and result types it expects. Both functions here return their input.',
    figure: { title: 'A call through a numbered slot', lines: [
      'Read four bytes at 65532 → i32 value 0',
      'Slot 0 · echo64 · i64 in, i64 out',
      'Slot 1 · echo32 · i32 in, i32 out',
      'Request · slot 0 · i32 in, i32 out',
    ] },
    question: 'The read fits. Does the checker or the runner stop this call?',
    choices: [
      { text: 'The checker rejects the slot number’s type', correct: false, feedback: 'The slot number is i32, exactly the required type. The checker also sees an i32 argument for the requested signature.' },
      { text: 'The runner calls echo64 with a wider zero', correct: false, feedback: 'A table call checks the selected function’s signature before calling it. It cannot change an i32 argument into i64.' },
      { text: 'The runner stops before entering echo64', correct: true, feedback: 'The selected slot exists, but echo64 takes and returns i64. Its signature differs from the requested i32 input and result.' },
    ],
    program: indirect(),
    rule: 'First check the stack against the requested signature. At runtime, look up the slot, check that it exists and holds a function, then compare the function’s signature. Only a match permits the call. The earlier memory read has its own bounds check.',
    repairPrompt: 'Read the last four bytes of the page and complete one host call with the resulting i32.',
    repairs: [
      { text: 'Use slot 1 and read at 65532', correct: true, program: indirect(1), feedback: 'The read fits exactly. Slot 1 names echo32, which accepts the i32 and returns it.' },
      { text: 'Use slot 2 and read at 65532', correct: false, program: indirect(2), feedback: 'Only slots 0 and 1 exist. Lookup at slot 2 stops before a function is entered.' },
      { text: 'Use slot 1 and read at 65533', correct: false, program: indirect(1, 65533), feedback: 'The function would match. The read crosses the page edge first, so the runner never reaches the call.' },
    ],
    build: {
      task: 'Build the lookup for this table. Each entry here stands for one signature. Try slot 0 and then slot 1.',
      code: 'function requireSlot(table, slot, signature) {\n  const actual = table[slot >>> 0]\n  if (actual == null) throw Error("missing function")\n  if (actual !== signature) throw Error("wrong signature")\n  return actual\n}\nconsole.log(requireSlot(["i64→i64", "i32→i32"], 1, "i32→i32"))',
      explain: 'Slot 1 passes. In the supplied engine, a signature is a pair of type lists. Match both lists in order before the host call count goes up.',
    },
  },
  {
    title: 'Two paths, one result',
    shortTitle: 'Two verifier designs',
    teach: `<p>Why is WebAssembly verification fast enough to run on every browser page load? Because WebAssembly’s structured control flow (<code>block</code>, <code>loop</code>, <code>if/else/end</code>) lets a browser verify an entire module in a <strong>single linear pass</strong>—reading each byte once and throwing it away!</p>
<p>Traditional compilers (and Java’s JVM verifier) often use a <strong>two-pass control-flow graph (CFG)</strong>: Pass 1 maps every branch arrow between basic blocks; Pass 2 propagates type stacks along every arrow and checks that paths meeting at a <strong>join point</strong> agree on the exact same types.</p>
<p>Crucially, both designs check <strong>every</strong> possible path—even an <code>else</code> arm that a constant condition <code>1</code> would skip at runtime!</p>`,
    worked: {
      title: 'Worked Example: Condition = 1, Then = i32, Else = f64',
      steps: [
        'Condition <code>i32.const 1</code> enters <code>if (results: i32)</code>.',
        '<strong>Then arm:</strong> pushes <code>7 (i32)</code> → matches promised <code>[i32]</code>.',
        '<strong>Else arm:</strong> pushes <code>8 (f64)</code> → verifier checks <code>[f64]</code> against promised <code>[i32]</code> → <strong>rejected!</strong>',
        'Even though runtime condition <code>1</code> would never enter <code>else</code>, static verification checks all paths before running.',
      ],
      result: 'Both single-pass and two-pass CFG verifiers reject the mismatched else arm before execution begins.',
    },
    takeaway: {
      summary: 'WebAssembly’s structured labels enable fast single-pass verification that catches type mismatches on every reachable path—including untaken if/else arms.',
      next: 'Finally, put everything together to audit and patch a brand-new plugin before sign-off!',
    },
    intro: 'Check both paths through an if. The test value is 1, so a run would choose the first path. The if promises one i32 where the paths meet. A control-flow graph, or CFG, is a drawing of where execution can go. Each arrow carries the types a path leaves on the stack.',
    figure: { title: 'Two arrows into the same join', lines: [
      'Condition 1 → then: push 7 i32 → join',
      'Condition 0 → else: push 8 f64 → join',
      'Join requires [i32] → push 1 → i32.add',
    ] },
    question: 'A run would take the then path. Can this program pass the verifier?',
    choices: [
      { text: 'Yes, the then path carries an i32', correct: false, feedback: 'The checker reads both arms. The else path carries f64 to an exit that promises i32.' },
      { text: 'No, the else path breaks the result promise', correct: true, feedback: 'At end, the else arm must leave one i32. Its f64 fails even though the constant condition selects the other arm.' },
      { text: 'No, two incoming arrows leave two values', correct: false, feedback: 'Only one arm runs on a given path. The checker compares each arm’s result shape with the same promise.' },
    ],
    program: join(),
    rule: 'A single-pass validator reads each instruction once. It checks the first arm at else and the second at end, using the saved label. A two-pass CFG design first builds the arrows. It then carries type lists along them and checks that incoming lists agree at each join. Both designs find the bad else path in this example.',
    repairPrompt: 'Make both arms keep their numeric values and satisfy the join. The final add must produce an i32.',
    repairs: [
      { text: 'Set the condition to 0', correct: false, program: join('f64', 'i32', 0), feedback: 'Changing the chosen arrow leaves the else path’s type unchanged. Both paths still face the same check.' },
      { text: 'Make the if promise f64', correct: false, program: join('f64', 'f64'), feedback: 'Now the first arm fails at else: 7 has type i32. The instruction after the join also needs an integer.' },
      { text: 'Push the else arm’s 8 as i32', correct: true, program: join('i32'), feedback: 'Both arrows now carry a single i32. At runtime the condition chooses 7, then the add returns 8.' },
    ],
    build: {
      task: 'Model the second pass for this join. Run the check with both incoming lists. Change the else list to make it pass.',
      code: 'function agrees(incoming, expected) {\n  return incoming.every(path =>\n    path.length === expected.length &&\n    path.every((type, i) => type === expected[i]))\n}\nconsole.log(agrees([["i32"], ["f64"]], ["i32"]))',
      explain: 'The comparison returns false. In a streaming checker, use the same comparison on each arm as it closes. The surrounding label already holds the expected list, so this check can run without storing the arrows.',
    },
  },
  {
    title: 'Sign off on a new plug-in',
    shortTitle: 'Transfer exam',
    teach: `<p>In a real plugin audit, a broken module often has <strong>more than one bug</strong>—and the first runtime trap hides the second defect right behind it!</p>
<p>To sign off safely, trace two gates independently: first check the <strong>indirect call</strong> (does the table slot hold a function matching the requested <code>(i32) → (i32)</code> signature?); second check the <strong>linear-memory store</strong> (does <code>base + offset</code> plus 4 bytes fit strictly inside <code>0..65535</code>?).</p>
<p>Remember how <code>i32.store</code> uses stack items: it expects <code>[address, value]</code> underneath, so leaving <code>65530</code> on the stack while <code>call_indirect</code> transforms <code>42</code> through <code>echo32</code> sets up the exact inputs needed by the final store.</p>`,
    worked: {
      title: 'Worked Example: Tracing Both Defects in the Plugin Under Review',
      steps: [
        'Stack before call: <code>[65530 (addr), 42 (arg), 1 (slot)]</code>. Table: <code>0 → echo32</code>, <code>1 → echo64</code>.',
        '<strong>Defect 1 (Call):</strong> Slot <code>1</code> points to <code>echo64</code>, which rejects requested <code>(i32) → (i32)</code> → traps with <code>0</code> calls and <code>0</code> writes!',
        '<strong>Partial fix (Slot 0, keep offset 3):</strong> <code>echo32</code> returns <code>42</code> (<code>1</code> call), then <code>65530 + 3 = 65533</code> tries writing <code>65533..65536</code> → traps on byte <code>65536</code> (<code>0</code> writes)!',
        '<strong>Complete fix (Slot 0, offset 2):</strong> <code>echo32</code> runs (<code>1</code> call) and store writes <code>42</code> into <code>65532..65535</code> (<code>1</code> write, status <code>done</code>).',
      ],
      result: 'Fixing both the table slot (0) and store offset (2) achieves 1 call, 1 write, and clean completion.',
    },
    takeaway: {
      summary: 'Auditing sandboxed Wasm code requires verifying static stack shapes, indirect call signatures, and widened memory bounds end to end.',
      next: 'Experiment with your own decoded instruction streams in the Edit Bytecode console below!',
    },
    intro: 'A new plug-in must get 42 back from a host function and save it in the last four bytes of a page. Audit the instructions before approving the change. Predict the first failure. Then choose a patch that completes exactly one call and puts 42 at the promised address.',
    figure: { title: 'The change under review', lines: [
      'Stack before call: [65530 address, 42 argument, 1 slot]',
      'Table: 0 → echo32, 1 → echo64',
      'Requested signature: i32 in, i32 out',
      'Store: base 65530, offset 3, width 4, page size 65536',
    ] },
    question: 'Which check stops the original program first?',
    choices: [
      { text: 'Runtime signature check, before any call or write', correct: true, feedback: 'The stack satisfies the requested signature. Slot 1 supplies echo64, so the runner stops at the call. Inspect whether the later write would fit before choosing a patch.' },
      { text: 'Static type check, because the address is below the argument', correct: false, feedback: 'call_indirect takes the slot and argument from the top. The address can stay underneath for the store.' },
      { text: 'Runtime bounds check, after one host call', correct: false, feedback: 'The store would cross the page edge, but execution reaches the table lookup first. Find which function occupies slot 1.' },
    ],
    program: transfer(),
    rule: 'An earlier stop can hide a second defect. Trace the call count and the memory range separately. The accepted patch has to deliver the result to the caller’s promised address.',
    repairPrompt: 'Choose a patch. Verify the call, the exact byte range, and the value left in the last four bytes.',
    repairs: [
      { text: 'Select slot 0 and keep offset 3', correct: false, program: transfer(0, 3), feedback: 'echo32 returns 42. The store then requests bytes 65533 through 65536. One call completed and zero writes completed.' },
      { text: 'Select slot 0 and set offset 2', correct: true, program: transfer(0, 2), feedback: 'echo32 runs once. The store writes 65532 through 65535. Read 2a 00 00 00 from low to high address, the four-byte encoding of 42.' },
      { text: 'Keep slot 1 and set offset 2', correct: false, program: transfer(1, 2), feedback: 'The proposed range fits. Execution still stops at the incompatible echo64 function, before the corrected store can run.' },
    ],
    build: {
      task: 'Test your sign-off against the supplied engine. Save this as audit.mjs next to lessons.js and wasm-verifier.js. Run node audit.mjs.',
      code: 'import { analyze } from "./wasm-verifier.js"\nimport { lessons } from "./lessons.js"\nconst exam = lessons[7]\nfor (const patch of exam.repairs) {\n  const { validation, runtime } = analyze(patch.program)\n  console.log(validation.ok, runtime.status, runtime.calls, runtime.writes)\n}',
      explain: 'Find the only row with a completed run, one call and one write. Inside the loop, when runtime.status equals "done", make a copy with const changed = structuredClone(patch.program). Increase changed.code[0].value by one. Pass changed to analyze. Predict which count changes and whether the run finishes, then run your test again.',
    },
  },
];
