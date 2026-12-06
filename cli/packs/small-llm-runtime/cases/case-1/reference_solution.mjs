// Each input row holds one token's projected query, key and value for one head.
// append() accepts a prompt segment or a single decode row and returns the
// attention output at each new position. Keep the cache between calls.
function checkVector(vector, width) {
  if (vector?.length !== width) throw new RangeError("unexpected head width");
  for (const value of vector) {
    if (!Number.isFinite(value)) throw new RangeError("expected a finite coordinate");
  }
}

function rotate(vector, position) {
  const result = new Float64Array(vector.length);
  for (let i = 0; i < vector.length; i += 2) {
    const angle = position * 10000 ** (-i / vector.length);
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    result[i] = c * vector[i] - s * vector[i + 1];
    result[i + 1] = s * vector[i] + c * vector[i + 1];
  }
  return result;
}

function attend(query, keys, values) {
  const scores = keys.map(key => {
    let score = 0;
    for (let i = 0; i < query.length; i++) score += query[i] * key[i];
    return score / Math.sqrt(query.length);
  });
  const maximum = scores.reduce((a, b) => Math.max(a, b), -Infinity);
  const weights = scores.map(score => Math.exp(score - maximum));
  const sum = weights.reduce((a, b) => a + b, 0);
  const output = new Float64Array(query.length);
  for (let row = 0; row < values.length; row++) {
    const weight = weights[row] / sum;
    for (let i = 0; i < output.length; i++) output[i] += weight * values[row][i];
  }
  return output;
}

export class AttentionCache {
  #width;
  #keys = [];
  #values = [];

  constructor(width) {
    if (!Number.isSafeInteger(width) || width < 2 || width % 2 !== 0) {
      throw new RangeError("head width must be a positive even integer");
    }
    this.#width = width;
  }

  get length() {
    return this.#keys.length;
  }

  append(rows) {
    for (const { query, key, value } of rows) {
      for (const vector of [query, key, value]) checkVector(vector, this.#width);
    }
    const start = this.length;
    return rows.map(({ query, key, value }, index) => {
      const position = start + index;
      const rotatedQuery = rotate(query, position);
      this.#keys.push(rotate(key, position));
      this.#values.push(Float64Array.from(value));
      return attend(rotatedQuery, this.#keys, this.#values);
    });
  }
}
