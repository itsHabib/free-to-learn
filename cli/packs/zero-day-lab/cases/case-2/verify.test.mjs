import test from "node:test";
import assert from "node:assert/strict";
import { reduceArchive } from "./solution.mjs";

test("[INV-1] Duplicate walks keep their first witness and independent exits survive", () => {
  const rows = [
    { id: "normal", blocks: [10, 11, 15] },
    { id: "normal-copy", blocks: [10, 11, 15] },
    { id: "deferred", blocks: [10, 20] },
  ];
  assert.deepEqual(reduceArchive(rows), {
    kept: ["normal", "deferred"], transitions: [[10, 11], [10, 20], [11, 15]],
  });
});

test("[INV-2] Every source transition has a retained witness even at a shared exit", () => {
  const rows = [
    { id: "direct", blocks: [1, 2, 5] },
    { id: "retry", blocks: [1, 2, 2, 5] },
    { id: "detour", blocks: [1, 4, 5] },
  ];
  const wanted = [[1, 2], [1, 4], [2, 2], [2, 5], [4, 5]];
  const result = reduceArchive(rows);
  for (const [from, to] of wanted) {
    const witnessed = rows.some(row => result.kept.includes(row.id)
      && row.blocks.some((block, i) => block === from && row.blocks[i + 1] === to));
    assert.ok(witnessed, `missing retained witness for ${from} -> ${to}`);
  }
  assert.deepEqual(result.transitions, wanted);
  assert.deepEqual(result.kept, ["retry", "detour"]);

  // Each pair needs both witnesses even though common summaries of the walks coincide.
  for (const [left, right, transitions] of [
    [[1, 23, 4], [12, 3, 4], [[1, 23], [3, 4], [12, 3], [23, 4]]],
    [[1, 2, 5], [1, 3, 4], [[1, 2], [1, 3], [2, 5], [3, 4]]],
  ]) {
    assert.deepEqual(reduceArchive([{ id: "left", blocks: left }, { id: "right", blocks: right }]),
      { kept: ["left", "right"], transitions });
  }
});

test("[INV-3] Direction and self-transitions survive at the highest block ID", () => {
  const rows = [{ id: "loop", blocks: [65535, 65535, 0, 65535] }];
  assert.deepEqual(reduceArchive(rows), {
    kept: ["loop"], transitions: [[0, 65535], [65535, 0], [65535, 65535]],
  });
});

test("[INV-4] Selection recomputes uncovered gain and breaks ties by input order", () => {
  const common = { id: "common", blocks: [10, 11, 12, 13, 14] };
  const nearby = { id: "nearby", blocks: [10, 11, 12, 13, 15] };
  const farther = { id: "farther", blocks: [16, 17, 18] };
  const rows = [common, nearby, farther];
  assert.deepEqual(reduceArchive(rows).kept, ["common", "farther", "nearby"]);
  assert.deepEqual(reduceArchive([nearby, common, farther]).kept, ["nearby", "farther", "common"]);
  assert.deepEqual(reduceArchive(rows).kept, ["common", "farther", "nearby"]);
});

test("[INV-5] Single-block records add no evidence and invalid archives are refused", () => {
  assert.deepEqual(reduceArchive([{ id: "idle", blocks: [0] }]), { kept: [], transitions: [] });
  assert.deepEqual(reduceArchive([]), { kept: [], transitions: [] });
  assert.throws(() => reduceArchive([{ id: "same", blocks: [1] }, { id: "same", blocks: [2] }]));
  for (const blocks of [[], [1, -1], [65536], [5.5]]) {
    assert.throws(() => reduceArchive([{ id: "invalid", blocks }]));
  }
});
