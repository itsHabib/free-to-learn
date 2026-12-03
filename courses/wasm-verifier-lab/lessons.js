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

export const lessons = [
  {
    title: 'A skipped add and a four-byte write',
    shortTitle: 'Jump or trap?',
    intro: 'Your app gives a plug-in one page of memory, a row of numbered bytes. The plug-in wants to write four bytes. You get to check its instructions before it runs. Its jump, br, skips an add. The add, i32.add, needs two whole numbers from a pile called the stack. That pile is empty. After the jump, the write starts three bytes from the end.',
    figure: { title: 'Four bytes at the page edge', lines: [
      'Empty stack → jump over add → write',
      'Inside: 65533 · 65534 · 65535 | Outside: 65536',
    ] },
    question: 'Where does the plug-in first stop, and how many bytes does it change?',
    choices: [
      { text: 'While checking the skipped add · 0 bytes', correct: false, feedback: 'Step past br in the checker. At the empty stack it can supply either missing input type. The runner jumps over the add and reaches the write.' },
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
