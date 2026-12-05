import { deskTraces } from '../../fixtures/desk-traces.mjs';

// Each row is a recorded walk through numbered blocks of a finite model.
// Retain directed edges, including repeats of a block. No target executes.
export function edges(blocks) {
  if (!Array.isArray(blocks) || !blocks.length ||
      !blocks.every(id => Number.isInteger(id) && id >= 0 && id <= 65535)) {
    throw new TypeError('a trace needs unsigned 16-bit block IDs');
  }
  return new Set(blocks.slice(1).map((to, i) => blocks[i] * 65536 + to));
}

export function selectCorpus(rows) {
  const seenIds = new Set();
  const traces = rows.map(({ id, blocks }) => {
    if (typeof id !== 'string' || !id || seenIds.has(id)) throw new TypeError('unique trace ID required');
    seenIds.add(id);
    return { id, edges: edges(blocks) };
  });
  // Deterministic greedy set cover. Prefer an earlier record on an equal gain.
  const covered = new Set();
  const kept = [];
  for (;;) {
    let best;
    let gain = 0;
    for (const trace of traces) {
      const novel = [...trace.edges].filter(edge => !covered.has(edge)).length;
      if (novel > gain) { best = trace; gain = novel; }
    }
    if (!best) return { kept, edges: [...covered].sort((a, b) => a - b) };
    kept.push(best.id);
    for (const edge of best.edges) covered.add(edge);
  }
}

export function exploreDesk() {
  const queue = [0];
  const tried = new Set([0]);
  const covered = edges(deskTraces[0]);
  const rows = [{ id: 'slip-0', blocks: [...deskTraces[0]] }];
  for (let i = 0; i < queue.length; i++) {
    for (const bit of [1, 2, 4]) {
      const candidate = queue[i] ^ bit;
      if (tried.has(candidate)) continue;
      tried.add(candidate);
      const blocks = deskTraces[candidate];
      const route = edges(blocks);
      if (![...route].some(edge => !covered.has(edge))) continue;
      for (const edge of route) covered.add(edge);
      queue.push(candidate);
      rows.push({ id: 'slip-' + candidate, blocks: [...blocks] });
    }
  }
  return { tried: [...tried], rows };
}
