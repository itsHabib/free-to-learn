import test from "node:test";
import assert from "node:assert/strict";
import { positionAt, ruleCheckpoint } from "./solution.mjs";

const history = [
  { ms: 800, life: 4, x: -100, y: 0 },
  { ms: 900, life: 4, x: 0, y: 0 },
  { ms: 1000, life: 5, x: 2000, y: 0 },
];
const ring = { x: 1000, y: 0, radius: 10 };

const turn = [
  { ms: 2415, life: 16, x: 84, y: -32 },
  { ms: 2475, life: 17, x: -40, y: 48 },
  { ms: 2555, life: 17, x: 24, y: -16 },
];

test("[INV-1] Within one life, the interpolated position decides contact, including the ring edge", () => {
  assert.deepEqual(positionAt(history, 1000, 160), { x: -60, y: 0 });
  assert.equal(ruleCheckpoint(history, 1000, 160, { x: -57, y: 4, radius: 5 }), "inside");
  assert.equal(ruleCheckpoint(history, 1000, 160, { x: -57, y: 4, radius: 4 }), "outside");
  assert.deepEqual(positionAt(turn, 2560, 65), { x: -24, y: 32 });
  assert.equal(ruleCheckpoint(turn, 2560, 65, { x: -24, y: 38, radius: 5 }), "outside");
});

test("[INV-2] Identical coordinates and times can support different rulings across a respawn", () => {
  const continuous = history.map(point => ({ ...point, life: 4 }));
  assert.equal(ruleCheckpoint(continuous, 1000, 50, ring), "inside");
  assert.equal(ruleCheckpoint(history, 1000, 50, ring), "unknown");
  for (const age of [1, 25, 99]) assert.equal(positionAt(history, 1000, age), null);
  const checkpoint = { x: 22, y: 8, radius: 0 };
  assert.equal(ruleCheckpoint(turn, 2560, 115, checkpoint), "unknown");
  const sameLife = turn.map(sample => ({ ...sample, life: 16 }));
  assert.equal(ruleCheckpoint(sameLife, 2560, 115, checkpoint), "inside");
});

test("[INV-3] Both observed endpoints survive a respawn and the rewind window is closed", () => {
  const withOlderSample = [{ ms: 700, life: 4, x: -200, y: 0 }, ...history];
  for (const [age, x] of [[-20, 2000], [0, 2000], [100, 0], [200, -100], [350, -100]]) {
    assert.deepEqual(positionAt(withOlderSample, 1000, age), { x, y: 0 });
  }
});

test("[INV-4] Missing brackets give an unknown ruling and corrupt chronology raises an error", () => {
  for (const samples of [[], history.slice(1), history.slice(0, 1)]) {
    assert.equal(ruleCheckpoint(samples, 1000, 150, ring), "unknown");
  }
  for (const bad of [history[2], history[1], { ...history[2], ms: 1001 }]) {
    assert.throws(() => positionAt([...history, bad], 1000, 150), RangeError);
  }
});
