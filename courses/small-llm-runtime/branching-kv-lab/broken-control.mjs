import { evaluateStep, visibleRows, writeRow } from './core.mjs';

// Immutable planted fault used to keep the lesson's broken trace reproducible.
export function decodeBranch(prefixCache, branchTokens) {
  const cache = {
    capacity: prefixCache.capacity,
    nextPosition: prefixCache.nextPosition,
    slots: prefixCache.slots,
  };
  const steps = [];
  for (const token of branchTokens) {
    const position = cache.slots.filter(Boolean).length;
    const slot = writeRow(cache, token, position);
    steps.push(evaluateStep(token, position, visibleRows(cache, position), slot));
  }
  return { cache, steps };
}
