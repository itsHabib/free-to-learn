const SQRT_TWO = Math.sqrt(2);

export const SCENARIO = Object.freeze({
  capacity: 4,
  prefix: Object.freeze([2, 4, 1]),
  branches: Object.freeze({
    A: Object.freeze([3, 5]),
    B: Object.freeze([6, 0]),
  }),
});

function requireInteger(value, name) {
  if (!Number.isInteger(value) || value < 0) {
    throw new Error(`${name} must be a non-negative integer`);
  }
}

function requireCapacity(capacity) {
  if (!Number.isInteger(capacity) || capacity < 2) {
    throw new Error('capacity must be an integer of at least 2');
  }
}

export function makeRow(token, position) {
  requireInteger(token, 'token');
  requireInteger(position, 'position');
  return {
    token,
    position,
    key: [0.25 * (token + 1), 0.5 * (position + 1)],
    value: [0.3 * token - 0.4, 0.2 * position + 0.1],
  };
}

export function makePrefixCache(tokens, capacity) {
  requireCapacity(capacity);
  if (!Array.isArray(tokens) || tokens.length >= capacity) {
    throw new Error('prefix must be a token array shorter than capacity');
  }
  const cache = { capacity, nextPosition: tokens.length, slots: Array(capacity).fill(null) };
  tokens.forEach((token, position) => writeRow(cache, token, position));
  return cache;
}

export function cloneCache(cache) {
  requireCapacity(cache?.capacity);
  return {
    capacity: cache.capacity,
    nextPosition: cache.nextPosition,
    slots: cache.slots.map(row => row ? structuredClone(row) : null),
  };
}

export function writeRow(cache, token, position) {
  requireInteger(position, 'position');
  const slot = position % cache.capacity;
  cache.slots[slot] = makeRow(token, position);
  cache.nextPosition = Math.max(cache.nextPosition, position + 1);
  return slot;
}

export function visibleRows(cache, position) {
  const first = Math.max(0, position - cache.capacity + 1);
  return cache.slots
    .filter(row => row && row.position >= first && row.position <= position)
    .sort((a, b) => a.position - b.position);
}

function softmax(scores) {
  if (!scores.length) throw new Error('attention needs at least one visible row');
  const max = Math.max(...scores);
  const exp = scores.map(score => Math.exp(score - max));
  const total = exp.reduce((sum, value) => sum + value, 0);
  return exp.map(value => value / total);
}

export function evaluateStep(token, position, rows, slot) {
  const query = [0.35 * (token + 1), 0.45 * (position + 1)];
  const scores = rows.map(row => (
    query[0] * row.key[0] + query[1] * row.key[1]
  ) / SQRT_TWO);
  const weights = softmax(scores);
  const context = [0, 0];
  rows.forEach((row, index) => {
    context[0] += weights[index] * row.value[0];
    context[1] += weights[index] * row.value[1];
  });
  const logits = [
    context[0] + 0.2 * context[1],
    -0.4 * context[0] + 0.7 * context[1],
    0.3 * context[0] - 0.5 * context[1],
  ];
  const nextToken = logits.indexOf(Math.max(...logits));
  return {
    inputToken: token,
    position,
    slot,
    visiblePositions: rows.map(row => row.position),
    logits,
    nextToken,
  };
}

export function recomputeBranch(prefix, branchTokens, capacity) {
  requireCapacity(capacity);
  const tokens = [...prefix, ...branchTokens];
  return branchTokens.map((token, index) => {
    const position = prefix.length + index;
    const first = Math.max(0, position - capacity + 1);
    const rows = tokens.slice(first, position + 1)
      .map((rowToken, offset) => makeRow(rowToken, first + offset));
    return evaluateStep(token, position, rows, position % capacity);
  });
}

export function maxError(left, right) {
  if (!Array.isArray(left) || !Array.isArray(right) || left.length !== right.length) {
    return Infinity;
  }
  return Math.max(...left.map((value, index) => Math.abs(value - right[index])));
}

export function sameStep(left, right, tolerance = 1e-12) {
  if (!left || !right) return false;
  return left.position === right.position
    && left.slot === right.slot
    && left.nextToken === right.nextToken
    && JSON.stringify(left.visiblePositions) === JSON.stringify(right.visiblePositions)
    && maxError(left.logits, right.logits) <= tolerance;
}
