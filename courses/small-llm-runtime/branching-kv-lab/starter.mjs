import { evaluateStep, visibleRows, writeRow } from './core.mjs';

// This is the lab's intentionally broken implementation. Repair it in place.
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
    const rows = visibleRows(cache, position);
    steps.push(evaluateStep(token, position, rows, slot));
  }

  return { cache, steps };
}
