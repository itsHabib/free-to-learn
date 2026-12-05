// Rung 2 trap: the decode step rotates the new query and key at position 0.
// A single-token step "looks like" the start of a sequence, so an agent reuses
// rope(x, 0). Prefill stays correct, which is why short tests pass.
import { argmax, attend, finish, logits, project } from '../reference/core.mjs';
import { rope, prefill, createCache } from '../reference/rung-02-kv-cache.mjs';
export { ROPE_BASE, rope, forwardFull, createCache, prefill, kvCacheBytes } from '../reference/rung-02-kv-cache.mjs';

export function decodeStep(model, cache, token) {
  const p = project(model, token);
  const q = rope(p.q, 0, model.headDim); // BUG: should be cache.len
  cache.keys.push(rope(p.k, 0, model.headDim)); // BUG: should be cache.len
  cache.values.push(p.v);
  cache.len += 1;
  const a = attend(model, q, cache.keys, cache.values);
  return finish(model, p.x, a.out);
}

export function generate(model, prompt, steps) {
  const cache = createCache();
  const rows = prefill(model, cache, prompt);
  let hidden = rows[rows.length - 1];
  const out = [];
  for (let s = 0; s < steps; s++) {
    const token = argmax(logits(model, hidden));
    out.push(token);
    if (s < steps - 1) hidden = decodeStep(model, cache, token);
  }
  return out;
}
