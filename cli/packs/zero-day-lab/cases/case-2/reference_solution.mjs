// Each record is a saved walk through numbered blocks of one receiver build.
// A transition (from, to) fits exactly in a JavaScript number.
const BLOCK_COUNT = 65536;

function transitionSet(blocks) {
  if (!Array.isArray(blocks) || blocks.length === 0) {
    throw new TypeError("expected at least one recorded block");
  }

  const transitions = new Set();
  let previous;
  for (const block of blocks) {
    if (!Number.isInteger(block) || block < 0 || block >= BLOCK_COUNT) {
      throw new RangeError("block ID outside the unsigned 16-bit range");
    }
    if (previous !== undefined) transitions.add(previous * BLOCK_COUNT + block);
    previous = block;
  }
  return transitions;
}

export function reduceArchive(rows) {
  const ids = new Set();
  const representatives = new Map();
  for (const { id, blocks } of rows) {
    if (typeof id !== "string" || !id.length || ids.has(id)) {
      throw new TypeError("each trace needs a unique record ID");
    }
    ids.add(id);
    const transitions = transitionSet(blocks);
    const key = blocks.join(",");
    if (!representatives.has(key)) representatives.set(key, { id, transitions });
  }

  const kept = [];
  const covered = new Set();
  for (;;) {
    let best;
    let bestGain = 0;
    for (const record of representatives.values()) {
      let gain = 0;
      for (const edge of record.transitions) {
        if (!covered.has(edge)) gain += 1;
      }
      if (gain > bestGain) {
        best = record;
        bestGain = gain;
      }
    }
    if (!best) break;
    kept.push(best.id);
    for (const edge of best.transitions) covered.add(edge);
  }

  const transitions = [...covered].sort((a, b) => a - b).map(edge => [
    Math.floor(edge / BLOCK_COUNT),
    edge % BLOCK_COUNT,
  ]);
  return { kept, transitions };
}
