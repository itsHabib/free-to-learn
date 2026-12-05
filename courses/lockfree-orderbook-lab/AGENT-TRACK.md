# Agent track: build a matching engine with your coding agent

A stock exchange matches buyers with sellers millions of times a day. The part that does it is a matching engine. If it picks the wrong order, charges the wrong price or loses an order in a crash, real people lose money. In this track you steer a coding agent (Claude Code, Codex, Cursor or similar) through five rungs, from a fair order book to crash recovery.

Each rung gives you three things:

- **A prompt** that states the rules and data layout before your agent writes code.
- **A trap**: a realistic bug that unguided agents often write on that rung, kept as a working file so you can see it fail.
- **A test suite** that passes on the reference and fails on the trap. Point it at your agent's code for an objective result.

You need Node.js 22 or later and some JavaScript. The browser course in `index.html` explains the ideas. You can start here without it.

## Run the tests

From this folder:

```sh
node --test agent-track/test/*.test.mjs
```

All five suites should pass. Plain `node --test` from this folder also runs them, along with the browser course's engine tests. Each suite runs its checks on `agent-track/src/reference/` and confirms that the matching file in `agent-track/src/traps/` fails the key check.

## The five rungs

| Rung | You build | The trap | The check that catches it |
| --- | --- | --- | --- |
| 1. [Fair order book](agent-track/prompts/rung-01.md) | Limit, market and IOC orders with partial fills, best price first, then earliest arrival | A crossing limit order trades at its own limit instead of the resting order's price | `trades execute at the resting maker price` |
| 2. [One-step cancel](agent-track/prompts/rung-02.md) | Fixed slots linked to their neighbours, cancel without a search, modify rules | A size increase or price change keeps its place in line | `increasing size moves the order to the back`, `changing price moves the order to the back of the new level` |
| 3. [Ring with no lock](agent-track/prompts/rung-03.md) | A single-producer single-consumer ring over shared memory, with a real worker thread | The write counter is published before the order fields; a full ring accepts one extra push | `consumer never sees a published record with stale fields`, `a full ring refuses the next push` |
| 4. [Padding and safe handles](agent-track/prompts/rung-04.md) | Counters on separate 64-byte lines; order handles tagged with a generation | A recycled slot keeps its old generation, so a late cancel hits the new order | `a stale handle cannot cancel the order that reused its slot` |
| 5. [Replayable tape](agent-track/prompts/rung-05.md) | A numbered input journal, replay from zero, snapshot plus tail recovery | Recovery re-applies the event the snapshot already holds and fills an order twice | `snapshot + tail recovery equals the live engine` |

## How to work a rung with your agent

1. Open the rung's prompt file. Read the rules yourself first. Predict which one your agent will get wrong.
2. Paste the architect prompt. Ask for the tests before the implementation, and read them. A missing invariant test is the first bug.
3. Let the agent implement. Save its code in a new file, for example `agent-track/src/mine/rung-01.mjs`.
4. Ask the review-gate question from the prompt. Compare the agent's answer with the code it wrote.
5. Copy the rung's test file, change the `reference` import to your file and run it. Fix failures by pointing your agent at the exact failing check.
6. Open the trap file and find the `BUG` comment. Explain to yourself why the test catches it.

The reference is a known-good answer, not the only one. Your agent may choose another layout, as long as the same checks pass.

## Files

| Path | Purpose |
| --- | --- |
| `agent-track/prompts/rung-01.md` … `rung-05.md` | Architect prompt, review gate and verify command per rung |
| `agent-track/src/reference/` | Working implementations, plus the worker used by rung 3 |
| `agent-track/src/traps/` | The same modules with one realistic bug each, marked `BUG` |
| `agent-track/test/rung-01.test.mjs` … `rung-05.test.mjs` | Checks run on the reference and on the trap |

## Limits

These are teaching models in JavaScript. Real engines add risk checks, many instruments, network gateways and hardware-specific tuning. The rung 3 worker test proves the handoff on your machine's Node.js, not on every CPU. Cache-line size is 64 bytes on most current x86 and many Arm cores; check your hardware before relying on it.
