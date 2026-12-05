// Five tiny crash models for the Watch & Poke studio. Each takes the learner's
// switch (is the safe line kept?) and returns what survives the power cut.
// Pure functions: the page draws them, tests/studio.test.mjs checks them.

// Rung 1: a full leaf of 8 keys splits. Steps: write right page, shrink left
// page, write parent pointer. Power dies after `cutAfter` steps.
export function splitCrash({ journal, cutAfter }) {
  const all = [10, 20, 30, 40, 50, 60, 70, 80];
  if (journal || cutAfter >= 3) return { reachable: all, lost: [], finished: true };
  const left = cutAfter >= 2 ? all.slice(0, 4) : all;
  const lost = all.filter((k) => !left.includes(k));
  return { reachable: left, lost, finished: false };
}

// Rung 2: one update tears the page mid-write. Without a receipt written
// first, recovery has nothing to finish the job with.
export function tornWrite({ receiptFirst }) {
  const page = { before: 'balance 100', torn: 'balance 1##', after: 'balance 150' };
  if (receiptFirst) return { onDisk: page.torn, recovered: page.after, repaired: true };
  return { onDisk: page.torn, recovered: page.torn, repaired: false };
}

// Rung 3: a slotted page. Slots point at record offsets; delete B, compact.
export function compactPage({ updateSlots }) {
  const records = [
    { key: 'A', offset: 0 },
    { key: 'B', offset: 1 },
    { key: 'C', offset: 2 },
    { key: 'D', offset: 3 },
  ];
  const kept = records.filter((r) => r.key !== 'B');
  const packed = kept.map((r, i) => ({ key: r.key, offset: i }));
  const slots = updateSlots ? packed : kept;
  const read = (key) => {
    const slot = slots.find((s) => s.key === key);
    return packed[slot.offset]?.key ?? 'empty';
  };
  return { packed, slots, reads: { A: read('A'), C: read('C'), D: read('D') } };
}

// Rung 4: A had +10 committed (lost from memory); B had +5 from a transaction
// that never committed (already on disk). A second crash hits during undo.
export function recoverTwice({ compensation }) {
  const disk = { A: 100, B: 105 };
  const redo = { A: disk.A + 10, B: disk.B };
  const firstUndo = { ...redo, B: redo.B - 5 };
  const secondPass = compensation ? firstUndo : { ...firstUndo, B: firstUndo.B - 5 };
  return { redo, firstUndo, final: secondPass, correct: secondPass.B === 100 };
}

// Rung 5: receipts 1..8. Page P was changed at receipt 3 and never written to
// disk; a background checkpoint ran at receipt 5.
export function checkpointRedo({ startAtOldest }) {
  const receipts = [1, 2, 3, 4, 5, 6, 7, 8];
  const start = startAtOldest ? 3 : 5;
  const replayed = receipts.filter((n) => n >= start);
  return { start, replayed, pageSurvives: replayed.includes(3) };
}
