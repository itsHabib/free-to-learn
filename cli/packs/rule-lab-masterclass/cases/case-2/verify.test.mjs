import test from "node:test";
import assert from "node:assert/strict";
import { evaluateHoldout } from "./solution.mjs";

const firms = ["Alder", "Birch", "Cedar", "Pine"];
const single = firms.map((firm, i) => ({
  id: firm, firm, queue: "interactive", route: i < 2 ? "batch" : "stream"
}));
const revisions = single.flatMap(row => Array.from({ length: 6 }, (_, revision) =>
  ({ ...row, id: row.firm + "-" + revision })));

test("[INV-1] A single submission per firm gives a deterministic queue vote on unseen firms", () => {
  const result = evaluateHoldout(single);
  assert.deepEqual(result.trainIds, ["Alder", "Birch"]);
  assert.deepEqual(result.predictions, [
    { id: "Cedar", route: "batch", source: "queue-table" },
    { id: "Pine", route: "batch", source: "queue-table" }
  ]);
  assert.equal(result.hits, 0);
  assert.equal(result.total, 2);
});

test("[INV-2] Every revision of a firm stays on one side of every holdout", () => {
  const owners = new Map(revisions.map(row => [row.id, row.firm]));
  const scored = [];
  for (let heldOut = 0; heldOut < 3; heldOut++) {
    const result = evaluateHoldout(revisions, { folds: 3, heldOut });
    const trainFirms = new Set(result.trainIds.map(id => owners.get(id)));
    for (const { id } of result.predictions) {
      assert.ok(!trainFirms.has(owners.get(id)), id + " has a sibling in training");
      scored.push(id);
    }
  }
  assert.deepEqual(scored.sort(), revisions.map(r => r.id).sort());
});

test("[INV-3] A new-firm score counts all twelve revisions and cannot use that firm's history", () => {
  const { predictions, hits, total } = evaluateHoldout(revisions);
  assert.deepEqual({ hits, total }, { hits: 0, total: 12 });
  assert.ok(predictions.every(p => p.source === "queue-table" && p.route === "batch"));
});

test("[INV-4] Reissuing record ids and reversing arrival order leave held-out firms and votes stable", () => {
  const replay = revisions.map(row => ({ ...row, id: "v2/" + row.id })).reverse();
  const before = evaluateHoldout(revisions);
  const after = evaluateHoldout(replay);
  assert.deepEqual(after.trainIds.map(id => id.slice(3)).sort(), [...before.trainIds].sort());
  assert.deepEqual(after.predictions.map(p => ({ ...p, id: p.id.slice(3) })).reverse(), before.predictions);
});

test("[INV-5] Changing held-out answer labels changes grading and leaves the recorded votes intact", () => {
  const rows = single.map(row => ({ ...row, route: row.firm === "Birch" ? "zoned" : row.route }));
  const regraded = rows.map(row => ["Cedar", "Pine"].includes(row.firm) ? { ...row, route: "batch" } : row);
  const before = evaluateHoldout(rows.reverse());
  const after = evaluateHoldout(regraded.reverse());
  assert.deepEqual(before.predictions, after.predictions);
  assert.equal(before.hits, 0);
  assert.equal(after.hits, 2);
});

test("[INV-6] Unseen firms inherit each queue's majority or have no history in a new queue", () => {
  const rows = [
    ["Alder", "fast", "stream"], ["Alder", "slow", "batch"],
    ["Birch", "fast", "batch"], ["Birch", "slow", "stream"],
    ["Birch", "fast", "stream"], ["Birch", "slow", "batch"],
    ["Cedar", "fast", "batch"], ["Cedar", "slow", "batch"], ["Pine", "new", "stream"]
  ].map(([firm, queue, route], i) => ({ id: String(i), firm, queue, route }));
  const { predictions, hits, total } = evaluateHoldout(rows);
  assert.deepEqual(predictions, [
    { id: "6", route: "stream", source: "queue-table" },
    { id: "7", route: "batch", source: "queue-table" },
    { id: "8", route: null, source: "no-history" }
  ]);
  assert.deepEqual({ hits, total }, { hits: 1, total: 3 });
});

test("[INV-7] Invalid fold requests, incomplete records and duplicate ids are rejected", () => {
  for (const options of [{ folds: 1 }, { folds: 2.5 }, { heldOut: -1 }, { heldOut: 3 }, { heldOut: 1.5 }]) {
    assert.throws(() => evaluateHoldout(single, options), RangeError);
  }
  for (const field of ["id", "firm", "queue", "route"]) {
    for (const value of ["", 17]) {
      assert.throws(() => evaluateHoldout([{ ...single[0], [field]: value }]), TypeError);
    }
  }
  assert.throws(() => evaluateHoldout([single[0], { ...single[1], id: single[0].id }]), /duplicate/i);
});
