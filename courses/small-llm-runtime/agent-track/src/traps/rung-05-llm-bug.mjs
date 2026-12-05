// Rung 5 trap: on rejection, resample from the target distribution p
// instead of the leftover normalize(max(0, p - q)). It sounds right ("fall back
// to the big model") and every token is still a plausible word, but tokens the
// draft already over-proposed get counted twice, so the output no longer
// follows the target model. Only a statistical test sees it.
import { sampleFrom } from '../reference/rung-05-serving.mjs';
export { sampleFrom, residual, ContinuousBatcher } from '../reference/rung-05-serving.mjs';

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
    tokens.push(sampleFrom(p, rng)); // BUG: should sample from residual(p, q)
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
