// Rung 2 reference: an incremental key/value (KV) cache with rotary positions (RoPE).
// Each finished token's key and value are saved once, already rotated to their position.
import { argmax, attend, finish, logits, project } from './core.mjs';

export const ROPE_BASE = 10000;

/**
 * Rotary position embedding. Inside each head, numbers (2i, 2i+1) form a pair
 * that is rotated by angle pos * ROPE_BASE^(-2i / headDim).
 */
export function rope(vec, pos, headDim) {
  const out = Float64Array.from(vec);
  for (let base = 0; base < vec.length; base += headDim) {
    for (let i = 0; i < headDim; i += 2) {
      const angle = pos * Math.pow(ROPE_BASE, -i / headDim);
      const c = Math.cos(angle);
      const s = Math.sin(angle);
      const a = vec[base + i];
      const b = vec[base + i + 1];
      out[base + i] = a * c - b * s;
      out[base + i + 1] = a * s + b * c;
    }
  }
  return out;
}

/** Ground truth: recompute everything, rotating each token at its absolute position. */
export function forwardFull(model, tokens) {
  const proj = tokens.map((t) => project(model, t));
  const qs = proj.map((p, i) => rope(p.q, i, model.headDim));
  const ks = proj.map((p, i) => rope(p.k, i, model.headDim));
  return proj.map((p, pos) => {
    const a = attend(model, qs[pos], ks.slice(0, pos + 1), proj.slice(0, pos + 1).map((x) => x.v));
    return finish(model, p.x, a.out);
  });
}

export function createCache() {
  return { len: 0, keys: [], values: [] };
}

/** Prefill a batch of tokens into the cache. Token i sits at position cache.len + i. */
export function prefill(model, cache, tokens) {
  const start = cache.len;
  const proj = tokens.map((t) => project(model, t));
  proj.forEach((p, i) => {
    cache.keys.push(rope(p.k, start + i, model.headDim));
    cache.values.push(p.v);
  });
  cache.len += tokens.length;
  return proj.map((p, i) => {
    const pos = start + i;
    const q = rope(p.q, pos, model.headDim);
    const a = attend(model, q, cache.keys.slice(0, pos + 1), cache.values.slice(0, pos + 1));
    return finish(model, p.x, a.out);
  });
}

/** Decode one token: rotate its query and key at the next free position, then read the cache. */
export function decodeStep(model, cache, token) {
  const pos = cache.len;
  const p = project(model, token);
  const q = rope(p.q, pos, model.headDim);
  cache.keys.push(rope(p.k, pos, model.headDim));
  cache.values.push(p.v);
  cache.len += 1;
  const a = attend(model, q, cache.keys, cache.values);
  return finish(model, p.x, a.out);
}

/** Bytes a cache of `len` tokens holds: one key and one value per KV head per token. */
export function kvCacheBytes(model, len, bytesPerNumber = 8) {
  return len * 2 * model.nKvHeads * model.headDim * bytesPerNumber;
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
