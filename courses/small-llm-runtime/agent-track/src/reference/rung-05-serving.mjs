// Rung 5 reference: serving a crowd.
// Part A: iteration-level continuous batching. Requests join and leave between
// steps instead of waiting for a whole batch to finish.
// Part B: lossless speculative decoding. A small draft model guesses k tokens,
// the target model scores all k + 1 positions in one call, and a rejection
// sampler keeps the output distribution exactly equal to the target's.

/** Draw an index from a probability vector. */
export function sampleFrom(probs, rng) {
  const u = rng();
  let acc = 0;
  for (let i = 0; i < probs.length; i++) {
    acc += probs[i];
    if (u < acc) return i;
  }
  for (let i = probs.length - 1; i >= 0; i--) if (probs[i] > 0) return i;
  throw new Error('cannot sample from an all-zero distribution');
}

/** The leftover distribution after a rejection: normalize(max(0, p - q)). */
export function residual(p, q) {
  const r = p.map((pi, i) => Math.max(0, pi - q[i]));
  const total = r.reduce((s, v) => s + v, 0);
  if (total === 0) return p.slice(); // p equals q: rejection cannot happen, keep p for safety
  return r.map((v) => v / total);
}

/**
 * One speculative step.
 * draft(context) -> probabilities for the next token.
 * target(contexts) -> one probability vector per context, scored in a single call.
 */
export function speculativeStep({ target, draft, context, k, rng }) {
  const drafted = [];
  const draftProbs = [];
  let ctx = context.slice();
  for (let i = 0; i < k; i++) {
    const q = draft(ctx);
    const x = sampleFrom(q, rng);
    drafted.push(x);
    draftProbs.push(q);
    ctx = [...ctx, x];
  }
  const contexts = Array.from({ length: k + 1 }, (_, i) => [...context, ...drafted.slice(0, i)]);
  const targetProbs = target(contexts);
  const tokens = [];
  for (let i = 0; i < k; i++) {
    const x = drafted[i];
    const p = targetProbs[i];
    const q = draftProbs[i];
    if (rng() < Math.min(1, p[x] / q[x])) {
      tokens.push(x);
      continue;
    }
    tokens.push(sampleFrom(residual(p, q), rng));
    return { tokens, accepted: i };
  }
  tokens.push(sampleFrom(targetProbs[k], rng));
  return { tokens, accepted: k };
}

export function speculativeGenerate({ target, draft, context, k, rng, maxTokens }) {
  const out = [];
  let steps = 0;
  while (out.length < maxTokens) {
    const { tokens } = speculativeStep({ target, draft, context: [...context, ...out], k, rng });
    out.push(...tokens);
    steps += 1;
  }
  return { tokens: out.slice(0, maxTokens), steps };
}

/**
 * Iteration-level scheduler. Each step:
 * 1. every running sequence that finished prefill decodes one token;
 * 2. sequences still prefilling get chunks of the remaining budget, oldest first;
 * 3. waiting requests are admitted first-in first-out while a running slot is free.
 * A sequence that reaches maxNewTokens leaves before the next step.
 */
export class ContinuousBatcher {
  constructor({ maxBatchTokens, maxRunning }) {
    if (!(maxRunning >= 1 && maxRunning <= maxBatchTokens)) {
      throw new Error('maxRunning must be between 1 and maxBatchTokens so every running sequence can decode each step');
    }
    this.maxBatchTokens = maxBatchTokens;
    this.maxRunning = maxRunning;
    this.waiting = [];
    this.running = [];
    this.stepCount = 0;
  }

  submit({ id, promptTokens, maxNewTokens }) {
    if (!(promptTokens >= 1 && maxNewTokens >= 1)) throw new Error(`request ${id} needs a prompt and at least one new token`);
    this.waiting.push({ id, prefillLeft: promptTokens, generated: 0, maxNewTokens });
  }

  hasWork() {
    return this.waiting.length > 0 || this.running.length > 0;
  }

  step() {
    while (this.waiting.length && this.running.length < this.maxRunning) this.running.push(this.waiting.shift());
    let budget = this.maxBatchTokens;
    const batch = [];
    for (const seq of this.running) {
      if (seq.prefillLeft > 0) continue;
      batch.push({ id: seq.id, kind: 'decode', tokens: 1 });
      seq.generated += 1;
      budget -= 1;
    }
    for (const seq of this.running) {
      if (seq.prefillLeft === 0 || budget === 0) continue;
      const chunk = Math.min(seq.prefillLeft, budget);
      seq.prefillLeft -= chunk;
      budget -= chunk;
      batch.push({ id: seq.id, kind: 'prefill', tokens: chunk });
      if (seq.prefillLeft === 0) seq.generated += 1; // the last prefill chunk yields the first token
    }
    const finished = this.running.filter((s) => s.generated >= s.maxNewTokens).map((s) => s.id);
    this.running = this.running.filter((s) => s.generated < s.maxNewTokens);
    this.stepCount += 1;
    return { batch, finished };
  }
}
