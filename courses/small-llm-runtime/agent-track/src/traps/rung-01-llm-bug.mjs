// Rung 1 trap: the mask an unguided agent often writes.
// It bounds keys by the sequence length instead of the query position,
// so during prefill every row can read tokens that come after it.
// Greedy generation still looks right, because the last row has no future.
import { argmax, attend, finish, logits, project } from '../reference/core.mjs';
export { forwardLast } from '../reference/rung-01-attention.mjs';

export function isVisible(j, pos, seqLen) {
  return j < seqLen; // BUG: should also require j <= pos
}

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

export function generate(model, prompt, steps) {
  const tokens = [...prompt];
  for (let s = 0; s < steps; s++) {
    const { hidden } = prefill(model, tokens);
    tokens.push(argmax(logits(model, hidden[hidden.length - 1])));
  }
  return tokens.slice(prompt.length);
}
