# Agent track: build a GPU core with your coding agent

In this track you and your coding agent (Claude Code, Cursor or a similar tool) build the core of a GPU in plain JavaScript. It has 32 workers that step together, take different sides of a branch, share fast memory, draw triangles and hide slow memory reads. Every phone and game console GPU runs these same mechanics. Once you have built them, a profiler warning about "bank conflicts" or "divergence" will tell you what to change.

You write the code by steering your agent through five rungs, one mechanism each. Each rung gives you the instructions to paste, a test suite that checks the result, and the subtle bug your agent is likely to write. Your job is to catch that bug before the tests do.

You need Node.js 22 or newer. Nothing to install: the code uses only Node's built-in modules.

## How each rung works

1. **Paste the architect prompt.** It tells the agent the rules the code must keep, how the data is laid out, the file name and the exact functions the tests call. It asks the agent to restate the rules before writing any code. Read that restatement. If it is wrong, correct it now.
2. **Run the tests** against your agent's code (see below).
3. **Inspect the trap.** Each prompt names the bug an agent tends to write. Ask your agent its three audit questions and check the answers against the code. Then find the bug in the trap module in `agent-track/src/traps/`.

## Run the tests

From the repository root:

```sh
node --test courses/tiny-gpu/agent-track/test/
```

Each rung's test file runs three tests:

- the reference solution passes every check,
- the trap module fails, and the check meant to catch it is among the failures,
- your own code passes every check. This one is skipped until you point the tests at your code.

Keep your files in one directory, named as the prompts say (`rung-01-warp.mjs` and so on), and set `AGENT_TRACK_IMPL` to its absolute path:

```sh
AGENT_TRACK_IMPL=$HOME/tiny-gpu-agent node --test courses/tiny-gpu/agent-track/test/
```

A rung whose file does not exist yet is skipped, so you can work up one rung at a time. The random cases use fixed seeds, so a failure repeats on every run until you fix it.

## The five rungs

| Rung | You build | The trap |
| --- | --- | --- |
| [1](agent-track/prompts/rung-01.md) | a warp and its shuffle | a shuffle that reads values written in the same step |
| [2](agent-track/prompts/rung-02.md) | branches inside branches | an ELSE that wakes lanes the outer IF switched off |
| [3](agent-track/prompts/rung-03.md) | shared memory banks | one word read by many lanes charged as a conflict |
| [4](agent-track/prompts/rung-04.md) | a tile rasterizer | a shared horizontal edge drawn twice |
| [5](agent-track/prompts/rung-05.md) | a latency-hiding scheduler | an add that reads a register before its load lands |

## Words you will meet

**Rung 1.** A **lane** is one worker: it has its own registers, small numbered slots that hold one number each. A **warp** is 32 lanes that run the same instruction at the same moment, in **lockstep**, each on its own registers. The **active mask** is a 32-bit number with one bit per lane; a lane whose bit is 0 sits out the instruction and keeps its values. A **shuffle** lets each lane read a register from another lane in one step. Summing 32 numbers with shuffles of distance 16, 8, 4, 2 and 1 is a **butterfly reduction**; afterwards every lane holds the total.

**Rung 2.** When lanes disagree at an IF, they have **diverged**. The warp still has one instruction pointer, so it runs the THEN side with some lanes masked off, then the ELSE side with the others. A **mask stack** remembers the mask from before each IF. Switching those lanes back on at ENDIF is **reconvergence**. Divergence costs time: the warp pays for both sides.

**Rung 3.** **Shared memory** is a small, fast memory the lanes share. It is split into 32 **banks**, and each bank delivers one word per cycle. When several lanes need different words from the same bank, those reads wait in line: a **bank conflict**. When many lanes want the same word, the bank sends it once to all of them: a **broadcast**.

**Rung 4.** A **rasterizer** decides which pixels a triangle covers. An **edge function** is a formula that is positive on the inside of one triangle edge and zero on the edge itself. The **top-left rule** decides who owns a pixel exactly on a shared edge, so it is drawn once. A **tile** is an 8 by 8 block of pixels tested as a group. **Barycentric weights** are three numbers that say how much each corner contributes at a pixel.

**Rung 5.** **Latency** is the number of cycles before a result can be used; a memory load takes 20 here. A **scheduler** picks which warp issues its next instruction each cycle. A **scoreboard** marks registers still waiting for a result, and blocks any instruction that would read one too early or overwrite it out of order. With several warps, one warp works while another waits: **latency hiding**.

## What the tests can and cannot tell you

The checks compare your code with independent models, such as one lane running alone or a brute-force bank count. They catch every trap in this track. They cannot show that you understand why a rule exists; answer the audit questions in your own words before moving on.

The reference solutions are in `agent-track/src/reference/`. Read one after your own code passes, not before.
