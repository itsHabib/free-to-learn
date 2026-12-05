# Rung 5 — Serving a crowd: continuous batching and draft-and-check

**Matches:** Short part 5 (*draft and verify*) and Watch & Poke rung 5 (*Draft & Check*).

## Goal and stakes

A server answers many chats at once. If it waits for a whole batch to finish, a one-word answer queues behind an essay. *Continuous batching* rebuilds the batch every step: finished chats leave, new chats join, and the step stays inside a token budget.

*Speculative decoding* makes each chat faster. A small *draft* model guesses k tokens. The big *target* model scores all k + 1 positions in one call. Each guess x is kept with probability min(1, p(x) / q(x)), where p is the target's probability and q the draft's. At the first rejection, a replacement is drawn from the leftover distribution: normalize(max(0, p − q)). If every guess is kept, one bonus token is drawn from p. Done this way, the output follows the target model exactly. That is what *lossless* means.

You will build `rung-05-serving.mjs`: `sampleFrom`, `residual`, `speculativeStep`, `speculativeGenerate` and `ContinuousBatcher`.

## Architect prompt

> Build `work/rung-05-serving.mjs`, no dependencies.
> - `sampleFrom(probs, rng)`; `residual(p, q)` = normalize(max(0, p − q)).
> - `speculativeStep({ target, draft, context, k, rng })` → `{ tokens, accepted }`. `draft(context)` returns one distribution. `target(contexts)` receives all k + 1 contexts in **one** call.
> - `speculativeGenerate({ ..., maxTokens })` → `{ tokens, steps }`.
> - `new ContinuousBatcher({ maxBatchTokens, maxRunning })` with `submit({ id, promptTokens, maxNewTokens })`, `step()` → `{ batch, finished }`, `hasWork()`. Each step: running sequences decode one token each; prefilling sequences get budget chunks, oldest first (the last chunk yields the first token); waiting requests join first-in first-out; finished ones leave before the next step.
>
> Invariants before code:
> 1. For any p and q: min(p, q) + (rejection mass) × residual(p, q) equals p exactly.
> 2. Over many seeded runs, the emitted tokens' distribution matches the target's (total variation below 0.02).
> 3. A perfect draft is always fully accepted, plus a bonus token.
> 4. No step exceeds the token budget; every request finishes; a late short request can finish before an early long one.
>
> Before coding, explain in plain words why drawing the replacement from p would over-count the tokens the draft likes too much. Then code and run the rung-05 tests with `AGENT_TRACK_IMPL=work`.

## Subtle trap / review gate

On rejection, agents often "fall back to the big model" and draw from p. Every token still looks plausible, so no demo reveals it. But tokens the draft over-proposes have already been kept once through acceptance; drawing from p gives them a second chance. In the test's example, the output drifts from the target by about 0.15 in total variation.

The two statistical tests fail with "drifted from the target". Code: `src/traps/rung-05-llm-bug.mjs`.

**Review question:** why does a perfect draft hide this bug completely?

## Verify

```sh
AGENT_TRACK_IMPL=work node --test test/rung-05.test.mjs
```
