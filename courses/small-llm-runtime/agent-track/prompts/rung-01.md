# Rung 1 — The re-reading loop: causal attention

**Matches:** Short part 1 (*the re-reading trap*) and Watch & Poke rung 1 (*Saved Bookmarks*).

## Goal and stakes

A language model writes one token at a time. A *token* is a small piece of text, often part of a word. To choose the next token, the model looks back at every earlier token. That look-back is *attention*.

The rule that matters here is the *causal mask*: a position may only look at itself and earlier positions, never at later ones. During training and when the model reads a whole prompt at once (*prefill*), every row is computed together, so the future is sitting right there in memory. If the mask lets a row peek, the model's scores for a prompt are wrong. Rung 2's saved cache is then built from wrong numbers.

You will build `rung-01-attention.mjs` with `isVisible`, `prefill`, `forwardLast` and `generate`, using the helpers in `src/reference/core.mjs`.

## Architect prompt (paste into your coding agent before it writes code)

> We are building rung 1 of a tiny decoder runtime in plain Node.js, no dependencies. Read `work/core.mjs` (a copy of the given `src/reference/core.mjs`) and import its `project`, `attend`, `finish`, `logits` and `argmax` from `./core.mjs`. Do not change core.mjs.
>
> Write `work/rung-01-attention.mjs` exporting:
> - `isVisible(j, pos, seqLen)`: true when the query at `pos` may read key `j`.
> - `prefill(model, tokens)` returning `{ hidden, weights }`: one hidden row per position, and for each row the attention weights per head.
> - `forwardLast(model, tokens)`: the hidden row for the last position only.
> - `generate(model, prompt, steps)`: greedy; re-run the whole sequence for each new token and return only the new tokens.
>
> Invariants, stated before any code:
> 1. Changing a token at position k must not change any row before k.
> 2. Row i of `prefill` must equal `forwardLast` on the first i + 1 tokens.
> 3. Row i attends over exactly i + 1 keys, and each head's weights sum to 1.
>
> First, explain in two sentences which keys row 0 may read and which row 5 of a 7-token prompt may read. Then write the code. Then run `AGENT_TRACK_IMPL=work node --test test/rung-01.test.mjs` and show me the output.

## Subtle trap / review gate

Agents often write the mask as `j < seqLen`. It reads like a bounds check and never crashes. It also lets row 0 read the whole prompt. Greedy generation still looks correct, because the last row has no future to leak. So a quick demo passes.

The tests catch it three ways: a changed future token moves an earlier row; a prefill row disagrees with its own single step; and a row's weight list is longer than its position allows. See `src/traps/rung-01-llm-bug.mjs` for the exact broken code.

**Review question for you, not the agent:** if row 2 can read row 4, which number in `weights[2]` gives it away?

## Verify

```sh
cd courses/small-llm-runtime/agent-track
AGENT_TRACK_IMPL=work node --test test/rung-01.test.mjs
```

Every `yours` test and both `trap` tests must pass.
