# Find the write that spent the last ticket

A game shows an empty ticket counter after a player collects a ticket. Rerunning the game gives the player a different pickup. You and your coding agent will build a debugger that keeps the first run, finds the instruction that changed the counter, and tries a fix on a second copy of the run.

Start with a smaller mystery. The counter holds seven tickets. Save the game, spend five, then open the save. How many tickets should you see? Write down your prediction. The first test asks the machine to prove it.

## Start a build

Use Node 22 or later and a terminal in the directory containing this guide. You should be comfortable editing JavaScript modules and following a loop. The project runs offline with Node's built-in test runner.

```sh
cd agent-track
mkdir my-debugger
cp -n src/starter.mjs my-debugger/engine.mjs
TTD_IMPL=./my-debugger/engine.mjs node --test test/rung-01.test.mjs
```

The starter stops at its first unfinished method. Give your agent the [first prompt](agent-track/prompts/rung-01.md) and the named test. Keep your code in `my-debugger`. Set `TTD_IMPL` in every check of your own engine. With that setting absent, the tests check the worked example and five deliberately faulty versions.

| Build | Question your debugger will answer |
| --- | --- |
| [1 · Save a moment](agent-track/prompts/rung-01.md) | Can I spend a ticket and still reopen the original save? |
| [2 · Record the outside world](agent-track/prompts/rung-02.md) | Which answer did the game receive on its first run? |
| [3 · Seek to an instruction](agent-track/prompts/rung-03.md) | Can I get back to just before the write without copying every byte? |
| [4 · Find the last writer](agent-track/prompts/rung-04.md) | Which instruction changed this byte, and where did its value come from? |
| [5 · Keep two futures](agent-track/prompts/rung-05.md) | Can I compare a patch with the failure while old saves expire? |

Before you ask for a patch, keep a dated entry in your own notes with the prompt, your prediction, the first test output and any help. Append the revised explanation and output after you try again. The test runner prints results to your terminal.

## Read the machine

An instruction is a row such as `['store', 3, 0]`. It copies the byte in register zero to memory address three. The four registers are small, numbered slots for work in progress. Memory holds 64 bytes by default. All start at zero. Every completed instruction counts as one step. At boundary four, steps zero through three have run and step four is next.

| Row | Effect |
| --- | --- |
| `['set', r, n]` | Put the low eight bits of integer n into register r. |
| `['add', r, s]` | Add register s to r, wrapping at 256. |
| `['load', r, a]` | Read byte a into register r. |
| `['store', a, r]` | Write register r into byte a. |
| `['sys', r, name]` | Ask for an input, clock or random byte and place the answer in r. Use the names `input`, `clock` or `rng`. |
| `['jnz', r, p]` | Jump to program row p if register r holds a nonzero byte. |
| `['nop']` | Advance one step without changing a value. |

The program counter (`pc`) names the next **row**. A loop can visit row two many times, each at a different **step**. Memory access outside the machine throws a range error before the step completes.

## Trace a new case

A pickup should add two tickets to a balance of seven. Address three holds the displayed balance. The game executes these five rows in order.

| Step | Row | What happens |
| --- | --- | --- |
| 0 | `['set', 0, 7]` | Put seven in register zero. |
| 1 | `['store', 3, 0]` | Copy that register to the counter. |
| 2 | `['sys', 1, 'input']` | Read the pickup into register one. |
| 3 | `['set', 0, 0]` | Clear register zero. |
| 4 | `['store', 3, 0]` | Copy register zero to the counter again. |

At boundary three, fork the run. Replace step three with `['add', 0, 1]` so the pickup adds to the balance. At boundary five, which step last changed address three in each run? What balances will you see? Write your predictions, then run the case against your own engine.

```sh
TTD_IMPL=./my-debugger/engine.mjs node src/reference/demo.mjs 2
TTD_IMPL=./my-debugger/engine.mjs node --test test/*.test.mjs
```

Now predict what changes when the pickup is zero. Compare both watchpoints at boundary five again. Which branch executes the final store without changing the counter? Try the same command with `0` in place of `2`.

For comparison with the [worked engine](agent-track/src/reference/index.mjs), run `node src/reference/demo.mjs 2` with `TTD_IMPL` unset.
