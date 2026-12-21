// State k is the position BEFORE input k. Valid indices are nonnegative
// integers with target >= start. Keep all supplied arrays unchanged.
export function replayInputs({ start, target }) {
  const ids = [];
  for (let i = start; i <= target; i++) ids.push(i);
  return ids;
}

// A single-axis teaching trace. Each steps[k] is the signed change in x
// for input k. Index by absolute input number. Return positions from
// state start (initial x) through state target, including both endpoints.
export function rebuild({ start, target, x, steps }) {
  const positions = [];
  for (const k of replayInputs({ start, target })) {
    x += steps[k];
    positions.push(x);
  }
  return positions;
}

// Equal-length position traces starting at the same state. Return the
// first absolute state number with a mismatch, or null when identical.
export function firstDifference({ start, before, after }) {
  const i = before.findIndex((x, index) => x !== after[index]);
  return i === -1 ? null : i;
}

// Gaps and budget are milliseconds. Count only gaps over the limit.
export function missed({ gaps, budget }) {
  return gaps.filter(ms => ms >= budget).length;
}
