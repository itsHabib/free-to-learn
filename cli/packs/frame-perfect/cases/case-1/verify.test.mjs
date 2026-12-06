import test from "node:test";
import assert from "node:assert/strict";
import { RollbackSession } from "./solution.mjs";

function onTime(home, away) {
  const session = new RollbackSession();
  for (let frame = 0; frame < home.length; frame++) {
    session.deliver([{ frame, axis: away[frame] }]);
    session.tick(home[frame]);
  }
  return session.read();
}

const home = [1, 1, 1, 0, -1, 0, 1, -1, -1];
const away = [0, 0, 1, 1, 1, 0, -1, -1, 0];
const packets = away.map((axis, frame) => ({ axis, frame }));

test("[INV-1] On-time movement advances both fighters in integer subunits", () => {
  assert.deepEqual(onTime([1, 1, 0], [-1, 0, 1]), {
    frame: 3, home: { x: 256, v: 64 }, away: { x: 0, v: 64 }
  });
});

test("[INV-2] A burst repairs the same nine-frame drill in every delivery order", () => {
  const expected = { frame: 9, home: { x: 576, v: -64 }, away: { x: 576, v: 0 } };
  assert.deepEqual(onTime(home, away), expected);
  for (const order of [packets, [...packets].reverse(), [2, 7, 3, 8, 1, 4, 6, 0, 5].map(i => packets[i])]) {
    const session = new RollbackSession();
    for (const axis of home) session.tick(axis);
    const replay = session.deliver(order);
    assert.deepEqual(session.read(), expected, "fighter state after the burst");
    assert.deepEqual(replay, { from: 2, count: 7 });
  }
});

test("[INV-3] A matching prediction or duplicate confirmation costs zero replay frames", () => {
  const session = new RollbackSession();
  for (let i = 0; i < 5; i++) session.tick(0);
  assert.deepEqual(session.deliver([{ frame: 1, axis: 1 }]), { from: 1, count: 4 });
  assert.deepEqual(session.deliver([{ frame: 3, axis: 1 }, { frame: 1, axis: 1 }]), { from: null, count: 0 });
  assert.deepEqual(session.read(), { frame: 5, home: { x: 0, v: 0 }, away: { x: 640, v: 256 } });
});

test("[INV-4] The oldest retained frame can repair a burst after old snapshots expire", () => {
  const session = new RollbackSession(3);
  for (let frame = 0; frame < 9; frame++) session.tick(0);
  assert.throws(() => session.deliver([{ frame: 5, axis: -1 }]), RangeError);
  assert.deepEqual(session.deliver([{ frame: 7, axis: -1 }, { frame: 6, axis: 1 }]), { from: 6, count: 3 });
  assert.deepEqual(session.read(), { frame: 9, home: { x: 0, v: 0 }, away: { x: 0, v: -64 } });
});

test("[INV-5] A future confirmation first affects movement on its own frame", () => {
  const session = new RollbackSession();
  assert.deepEqual(session.deliver([{ frame: 2, axis: -1 }]), { from: null, count: 0 });
  session.tick(0);
  session.tick(0);
  assert.deepEqual(session.read().away, { x: 0, v: 0 });
  session.tick(0);
  assert.deepEqual(session.read().away, { x: -64, v: -64 });
});
