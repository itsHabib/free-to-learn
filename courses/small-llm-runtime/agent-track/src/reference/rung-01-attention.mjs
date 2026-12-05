// Rung 1 reference: a naive autoregressive loop with causal attention.
// Every new token re-reads the whole sequence. Correct, and slow on purpose.
import { argmax, attend, finish, logits, project } from './core.mjs';

/** The query at position `pos` may read key j only if j is not in its future. */
export function isVisible(j, pos, seqLen) {
  return j <= pos && j < seqLen;
}

/**
 * Process a whole prompt at once (prefill).
 * Returns one hidden row per position plus the attention weights each row used.
 */
export function prefill(model, tokens) {
  const proj = tokens.map((t) => project(model, t));
  const hidden = [];
  const weights = [];
  for (let pos = 0; pos < tokens.length; pos++) {
    const keys = [];
    const values = [];
    for (let j = 0; j < tokens.length; j++) {
      if (!isVisible(j, pos, tokens.length)) continue;
      keys.push(proj[j].k);
      values.push(proj[j].v);
    }
    const a = attend(model, proj[pos].q, keys, values);
    hidden.push(finish(model, proj[pos].x, a.out));
    weights.push(a.weights);
  }
  return { hidden, weights };
}

/** Compute only the last position, as a single decode step would. */
export function forwardLast(model, tokens) {
  const proj = tokens.map((t) => project(model, t));
  const last = proj[proj.length - 1];
  const a = attend(model, last.q, proj.map((p) => p.k), proj.map((p) => p.v));
  return finish(model, last.x, a.out);
}

/** Greedy generation: re-run the whole sequence for every new token. */
export function generate(model, prompt, steps) {
  const tokens = [...prompt];
  for (let s = 0; s < steps; s++) {
    const { hidden } = prefill(model, tokens);
    tokens.push(argmax(logits(model, hidden[hidden.length - 1])));
  }
  return tokens.slice(prompt.length);
}
