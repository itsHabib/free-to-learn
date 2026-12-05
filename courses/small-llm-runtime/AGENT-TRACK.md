# Agent track: build a small LLM runtime with your coding agent

A chatbot slows down on long chats, runs out of memory under a crowd, and can quietly give wrong answers when one line of its runtime is off. This track has you build the five pieces that fix those problems. You steer a coding agent such as Claude Code, Cursor or another assistant; a test suite tells you both, without opinion, whether the result is right.

The project is a ladder of five **rungs**, each one step deeper. Each rung comes with three things:

- an **architect prompt** that states the invariants, memory layout and test contract *before* your agent writes code;
- a **trap**: the subtle bug an unguided agent usually writes on that rung, kept as real code in `agent-track/src/traps/`;
- a **verification suite** that must pass for your code *and* must catch the trap.

Everything is plain Node.js 22 or newer. There is nothing to install, no GPU and no model download. The model is a tiny one-layer decoder with seeded random weights, so every number is reproducible.

## The ladder

| Rung | You build | Trap the tests catch | Matching 40-second video | Matching browser experiment |
| --- | --- | --- | --- | --- |
| 1 | Re-reading loop with a causal mask | Mask `j < seqLen` lets prompt rows read later tokens | Part 1: the re-reading trap | 1. Saved Bookmarks |
| 2 | Saved keys and values (KV cache) with rotary positions | New token rotated at position 0 instead of the cache length | Part 1 → Part 2 | 1. Saved Bookmarks |
| 3 | Shared key/value heads (GQA) and signed 4-bit storage | Unsigned unpack turns −7 into +9; an all-zero group divides by zero | Part 3: four-bit packing | 3. 4-Bit Packing |
| 4 | Paged blocks, shared prompt with copy-on-write, LRU eviction | Writing a shared, half-full block in place | Parts 2 and 4: empty shelves, paged memory | 2. Wasted Shelf Space, 4. On-Demand Pages |
| 5 | Continuous batching and draft-and-check (speculative) decoding | Drawing the replacement from the target instead of the leftover | Part 5: draft and verify | 5. Draft & Check |

Terms are defined in each rung's prompt where they first matter.

## Start

From the repository root, run the reference suite once. All tests pass, including the ones that prove each trap is caught:

```sh
node --test courses/small-llm-runtime/agent-track/test/*.test.mjs
```

One rung at a time:

```sh
node --test courses/small-llm-runtime/agent-track/test/rung-01.test.mjs
```

## Build your own with an agent

1. Make a folder for your code and copy the given helpers into it:

   ```sh
   cd courses/small-llm-runtime/agent-track
   mkdir work
   cp src/reference/core.mjs work/
   ```

2. Open `prompts/rung-01.md`. Read the goal and the trap section yourself. Paste the architect prompt into your agent.
3. Before accepting code, ask the agent to answer the prompt's warm-up question in plain words. If the answer is vague, the code will be too.
4. Run the rung against your folder. `AGENT_TRACK_IMPL` tells the tests which folder to load:

   ```sh
   AGENT_TRACK_IMPL=work node --test test/rung-01.test.mjs
   ```

   You will see `reference:`, `yours (work):` and `trap:` results. Your rung is done when every `yours` test passes.
5. Answer the rung's review question yourself, then move up.

Your files use the same names as the reference: `rung-01-attention.mjs`, `rung-02-kv-cache.mjs`, `rung-03-gqa-int4.mjs`, `rung-04-paged-blocks.mjs`, `rung-05-serving.mjs`. Do not open the rung files in `src/reference/` until your rung passes; they are the answer key. `core.mjs`, which you copied, is only shared helpers.

## Using the traps

The `trap:` tests run each invariant against `src/traps/rung-0N-llm-bug.mjs` and require it to fail with a specific message. That proves the suite has teeth. Use them three ways:

- **Before coding**, read the trap file's top comment. It names the mistake your agent is most likely to make.
- **When reviewing**, search your agent's code for the same shape as the trap.
- **To test the tests**, point `AGENT_TRACK_IMPL` at a folder where one of your files contains the trap's bug, and watch which test turns red and what it says.

## What each test proves

- Rung 1: a later token never changes an earlier row; each prompt row equals its own single step; each row reads exactly its own past.
- Rung 2: every cached step equals a full recompute; rotary scores depend only on distance; cache size grows linearly.
- Rung 3: shared heads equal duplicated heads; 4-bit round trips stay within half a step; negatives keep their sign; all-zero groups stay zero.
- Rung 4: fifty users who share one prompt each read only their own tokens; block counts are conserved; eviction is least recently used and never touches a live block; identical prompts reuse cached blocks.
- Rung 5: the draft-and-check output matches the target model's distribution (a seeded statistical test); the target scores all guesses in one call; batches stay in budget, nobody starves, and a late short request finishes before an early long one.

## Limits

This is a teaching runtime. It has one layer, tiny dimensions and token ids standing in for cached vectors in rung 4. It shows the invariants that production runtimes rely on; it is not fast and it does not load real checkpoints. The main course (`README.md`) covers loading a real trained model.
