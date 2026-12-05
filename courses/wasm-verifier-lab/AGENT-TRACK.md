# Agent Track: Build a WebAssembly Verifier With Your Coding Agent

Every time you open a web page, your browser may run WebAssembly (Wasm) code that a stranger wrote, at close to native speed. It is safe only because a **verifier** reads every function once, before any of it runs, and refuses code that could misuse the stack, jump somewhere wild, or reach outside its memory. A coding agent can write a verifier in minutes. It will also, very often, slip in a bug that passes the happy-path tests and opens a hole an attacker can use.

In this track you steer your agent (Claude Code, Codex, Cursor or another) through five rungs, from a simple type check to a sealed call table. Each rung gives you a prompt that makes the agent state its rules before it writes code. It also names the **agent trap**: the subtle bug agents usually write on that rung. A test suite then runs the exact input that exposes it.

You need Node.js 22 or newer and basic JavaScript. No packages to install. If you have not met Wasm before, try the [browser lessons](index.html) first, or read the words below.

## Words you need

- **Operand stack:** Wasm instructions push values on top of a stack and pop them off. `i32.add` pops two 32-bit integers and pushes their sum. The verifier tracks only the **type** of each value: `i32`, `i64`, `f32` or `f64` (32- and 64-bit integers and floats).
- **Frame:** the verifier's record of one open block. It holds the block's kind, the types it takes (**params**) and leaves (**results**), and its **floor**: the stack height when it opened.
- **Branch and arity:** `br 0` jumps out of the innermost block, `br 1` out of the one around it. The **arity** is the list of value types a jump must carry.
- **Dead code:** instructions after an unconditional jump. They never run, but they must still be well formed.
- **Linear memory:** the program's one run of bytes, numbered from 0, sized in **pages** of 65,536 bytes.
- **Table and signature:** a **table** is a fixed list of functions a program can call by slot number. A **signature** is a function's parameter types and result types.
- **Wasm trap:** the engine stops the program with a run-time error. Do not confuse it with an **agent trap**, the bug this track teaches you to catch.

## How it works

You (and your agent) create `agent-track/src/mine/verifier.mjs` (rungs 1-3 and the static half of 5) and `agent-track/src/mine/runtime.mjs` (rungs 4-5). Instructions are plain lists such as `['i32.const', 7]` or `['block', { results: ['i32'] }]`, so no binary decoder is needed. The reference implementation lives in `src/reference/`; try not to read it until your rung passes.

```sh
cd courses/wasm-verifier-lab/agent-track
node --test test/*.test.mjs                           # reference implementation, all rungs
WASM_IMPL=src/mine node --test test/rung-01.test.mjs  # your code, one rung
```

`WASM_IMPL` names your folder. Any part you have not built yet falls back to the reference, so rung 1 runs before `runtime.mjs` exists.

Every suite does two things. It runs the correct-rule cases against an implementation: the reference by default, yours when `WASM_IMPL` is set. It also runs the matching agent trap from `src/traps/` and asserts that the trap **breaks**: it accepts code that should be refused, refuses valid code, or lets a write escape. A passing run ends with `ℹ fail 0`. If a trap ever starts passing its correct-rule cases, the test that should catch it has gone soft.

## The five rungs

| Rung | You build | The agent trap | What the test shows |
| --- | --- | --- | --- |
| [1](agent-track/prompts/rung-01.md) | A one-pass type stack for the four value types, with a floor per frame | Popping below the current block's floor into the parent's values | A block that drops its parent's value is accepted because the counts balance at `end` |
| [2](agent-track/prompts/rung-02.md) | `block`, `loop`, `if`/`else`, `br`, `br_if` | Checking a loop's results instead of its params on a branch back to its header | A valid loop back edge is refused and a wrong-typed one is accepted |
| [3](agent-track/prompts/rung-03.md) | Dead code after `unreachable`, `br` and `return` | Treating dead code as live, or letting "unknown" escape past `end` | `(block (result i32) (i32.const 7) (br 0) (i32.add))` is refused; an `i32` block is accepted as an `i64` |
| [4](agent-track/prompts/rung-04.md) | Overflow-safe memory bounds and a page cap on `memory.grow` | Checking the bound in wrapped 32-bit arithmetic | Address `0xFFFFFFFC` plus offset 8 wraps to 4 and the write lands inside the sandbox |
| [5](agent-track/prompts/rung-05.md) | `call_indirect`: table bounds and a structural signature check | Comparing type numbers, or skipping the check | A valid call through a duplicate type entry traps; an `(i64, i64) -> i64` function is called as `(i32) -> i32` |

## Working a rung

1. Open the rung prompt. Its **architect prompt** asks the agent to state its rules first; paste it to your agent. Do not let it write code until it has answered the questions in the prompt.
2. Compare its answers to the **contract**, the prompt's list of rules the code must keep. If a rule is missing or vague, push back before any code exists.
3. Let it implement. Run the rung's tests with `WASM_IMPL=src/mine`.
4. Ask the **review-gate question**, the prompt's one question about the trap, and make the agent point at the line that answers it.
5. Read the trap file for that rung. Explain to yourself, in one sentence, which case it gets wrong and why.

## Files

- `agent-track/src/reference/verifier.mjs`: reference one-pass verifier (rungs 1-3, static rules for memory and `call_indirect`).
- `agent-track/src/reference/runtime.mjs`: reference linear memory and indirect-call instance (rungs 4-5).
- `agent-track/src/traps/`: one file per realistic agent trap, each a small subclass of the reference.
- `agent-track/test/rung-01..05.test.mjs`: the suites; `test/subject.mjs` picks the implementation.
- `agent-track/prompts/rung-01..05.md`: architect prompt, contract, review gate and verify command per rung.

The rules follow the validation algorithm in the appendix of the WebAssembly core specification. The browser lessons in this course show each rule as a stepper you can poke. This track is where you make an implementation survive the inputs that break it.
