// Shared helpers for every rung. These are given; the rung files are what you build.
// Plain Float64 math, no dependencies, fully deterministic from a seed.

/** Small seeded pseudo-random generator (mulberry32). Returns numbers in [0, 1). */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomMatrix(rows, cols, rng, scale = 0.5) {
  return Array.from({ length: rows }, () => Float64Array.from({ length: cols }, () => (rng() * 2 - 1) * scale));
}

export function randomVector(length, rng, scale = 1) {
  return Float64Array.from({ length }, () => (rng() * 2 - 1) * scale);
}

export function dot(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += a[i] * b[i];
  return sum;
}

export function matVec(w, x) {
  const out = new Float64Array(w.length);
  for (let r = 0; r < w.length; r++) out[r] = dot(w[r], x);
  return out;
}

/** Numerically stable softmax over a plain array of scores. */
export function softmax(scores) {
  const max = Math.max(...scores);
  const exps = scores.map((s) => Math.exp(s - max));
  const sum = exps.reduce((acc, v) => acc + v, 0);
  return exps.map((v) => v / sum);
}

export function argmax(values) {
  let best = 0;
  for (let i = 1; i < values.length; i++) if (values[i] > values[best]) best = i;
  return best;
}

export function maxAbsDiff(a, b) {
  if (a.length !== b.length) return Infinity;
  let worst = 0;
  for (let i = 0; i < a.length; i++) worst = Math.max(worst, Math.abs(a[i] - b[i]));
  return worst;
}

/**
 * A one-layer toy decoder. Query heads: nHeads. Key/value heads: nKvHeads.
 * Every head has headDim = dim / nHeads numbers.
 */
export function makeModel({ vocab = 16, dim = 8, nHeads = 2, nKvHeads = nHeads, seed = 7 } = {}) {
  if (dim % nHeads !== 0) throw new Error(`dim ${dim} must split evenly across ${nHeads} heads`);
  if (nHeads % nKvHeads !== 0) throw new Error(`${nHeads} query heads must split evenly across ${nKvHeads} KV heads`);
  const headDim = dim / nHeads;
  if (headDim % 2 !== 0) throw new Error('headDim must be even so rotary pairs line up');
  const kvDim = nKvHeads * headDim;
  const rng = mulberry32(seed);
  return {
    vocab, dim, nHeads, nKvHeads, headDim,
    embed: randomMatrix(vocab, dim, rng, 1),
    wq: randomMatrix(dim, dim, rng),
    wk: randomMatrix(kvDim, dim, rng),
    wv: randomMatrix(kvDim, dim, rng),
    wo: randomMatrix(dim, dim, rng),
    wout: randomMatrix(vocab, dim, rng),
  };
}

/** Embed one token and project it to a query, key and value. */
export function project(model, token) {
  if (!Number.isInteger(token) || token < 0 || token >= model.vocab) {
    throw new RangeError(`token ${token} is outside vocabulary 0..${model.vocab - 1}`);
  }
  const x = model.embed[token];
  return { x, q: matVec(model.wq, x), k: matVec(model.wk, x), v: matVec(model.wv, x) };
}

export function headSlice(vec, head, headDim) {
  return vec.subarray(head * headDim, (head + 1) * headDim);
}

function sameHead(h) {
  return h;
}

/**
 * Attend one query over the keys/values it is allowed to see.
 * keys/values: arrays of Float64Array(nKvHeads * headDim), one per visible position.
 * kvHeadFor(h, nHeads, nKvHeads) picks which key/value head query head h reads.
 */
export function attend(model, q, keys, values, kvHeadFor = sameHead) {
  const { nHeads, nKvHeads, headDim } = model;
  if (keys.length === 0) throw new Error('attention needs at least one visible key');
  const out = new Float64Array(nHeads * headDim);
  const weights = [];
  for (let h = 0; h < nHeads; h++) {
    const kv = kvHeadFor(h, nHeads, nKvHeads);
    const qh = headSlice(q, h, headDim);
    const scores = keys.map((k) => dot(qh, headSlice(k, kv, headDim)) / Math.sqrt(headDim));
    const w = softmax(scores);
    for (let j = 0; j < values.length; j++) {
      const vj = headSlice(values[j], kv, headDim);
      for (let d = 0; d < headDim; d++) out[h * headDim + d] += w[j] * vj[d];
    }
    weights.push(w);
  }
  return { out, weights };
}

/** Output projection plus the residual connection. */
export function finish(model, x, attnOut) {
  const o = matVec(model.wo, attnOut);
  return Float64Array.from(x, (v, i) => v + o[i]);
}

export function logits(model, hidden) {
  return matVec(model.wout, hidden);
}
