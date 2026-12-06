import test from "node:test";
import assert from "node:assert/strict";
import { createHash, randomInt } from "node:crypto";
import {
  createSession, advanceFrameWithPrediction, ingestRemoteInput, verifyConfirmedChecksum
} from "./solution.mjs";

function packet(frame, direction) {
  return { frame, direction };
}

// Independent score sheet: keep a running total of travel before wrapping the final mark.
function scoreSheet(start, locals, remoteInputs) {
  let distance = start;
  let velocity = 0;
  let held = 0;
  return locals.map((local, frame) => {
    held = remoteInputs[frame] ?? held;
    velocity += local + held;
    if (velocity > 6) velocity = 6;
    if (velocity < -6) velocity = -6;
    distance += velocity;
    const mark = ((distance % 256) + 256) % 256;
    const digest = createHash("sha256").update(
      JSON.stringify([frame, mark, velocity, held])
    ).digest("hex");
    return { state: { mark, speed: velocity, remoteHeld: held }, digest };
  });
}

function checkDigest(session, frame, expected) {
  const peerDigest = createHash("sha256").update(`another race, turn ${frame}`).digest("hex");
  assert.notEqual(peerDigest, expected);
  assert.deepEqual(verifyConfirmedChecksum(session, frame, peerDigest),
    { status: "desync", frame, digest: expected });
  assert.deepEqual(verifyConfirmedChecksum(session, frame, expected),
    { status: "match", frame, digest: expected });
}

test("[INV-1] On-time tilts produce the agreed cart and a frame-specific receipt", () => {
  for (const start of [0, 17, 254]) {
    const s = createSession(3, start);
    assert.deepEqual(s.state, { mark: start, speed: 0, remoteHeld: 0 });
    assert.equal(s.slots.length, 3);
    const mine = [-1, 0, 1, 1, 1, -1, 1, 1];
    const theirs = [0, -1, -1, 1, 1, 1, 1, 1];
    const rows = scoreSheet(start, mine, theirs);
    for (const [f, row] of rows.entries()) {
      assert.deepEqual(ingestRemoteInput(s, [packet(f, theirs[f])]),
        { status: "applied", rewindFrom: null, replayed: 0 });
      assert.deepEqual(advanceFrameWithPrediction(s, mine[f]),
        { status: "advanced", frame: f, ...row.state });
      checkDigest(s, f, row.digest);
    }
  }
});

test("[INV-2] Burst order leaves the repair boundary and every confirmed receipt unchanged", () => {
  const mine = [1, 1, -1, 0, -1, 1];
  const theirs = [0, 1, 0, -1, 1, 0];
  const rows = scoreSheet(9, mine, theirs);
  for (const order of [[0, 1, 2, 3, 4, 5], [5, 4, 3, 2, 1, 0], [3, 1, 0, 5, 4, 2]]) {
    const s = createSession(6, 9);
    for (const local of mine) advanceFrameWithPrediction(s, local);
    const result = ingestRemoteInput(s, order.map(f => packet(f, theirs[f])));
    assert.deepEqual(result, { status: "applied", rewindFrom: 1, replayed: 5 });
    rows.forEach((row, f) => checkDigest(s, f, row.digest));
    assert.deepEqual(s.state, rows.at(-1).state);
  }
});

test("[INV-3] A receipt on the far side of a hole waits for contiguous input", () => {
  const s = createSession(4);
  const mine = [0, 1, 1, -1];
  mine.forEach(local => advanceFrameWithPrediction(s, local));
  ingestRemoteInput(s, [packet(0, 0), packet(2, 1), packet(3, -1)]);
  const provisional = scoreSheet(0, mine, [0, undefined, 1, -1]);
  assert.deepEqual(verifyConfirmedChecksum(s, 3, provisional[3].digest), { status: "pending", frame: 3 });
  assert.deepEqual(verifyConfirmedChecksum(s, 3, ""), { status: "pending", frame: 3 });
  const rows = scoreSheet(0, mine, [0, -1, 1, -1]);
  ingestRemoteInput(s, [packet(1, -1)]);
  checkDigest(s, 3, rows[3].digest);
  assert.deepEqual(verifyConfirmedChecksum(s, 2, rows[3].digest),
    { status: "desync", frame: 2, digest: rows[2].digest });
});

test("[INV-4] The oldest needed start survives a full ring and a paused advance", () => {
  for (const capacity of [2, 5]) {
    const s = createSession(capacity, 1);
    const mine = Array(capacity).fill(-1);
    for (const local of mine) advanceFrameWithPrediction(s, local);
    assert.deepEqual(advanceFrameWithPrediction(s, 1), { status: "waiting", frame: 0 });
    assert.equal(s.head, capacity);
    assert.deepEqual(ingestRemoteInput(s, [packet(0, -1)]),
      { status: "applied", rewindFrom: 0, replayed: capacity });
    const rows = scoreSheet(1, [...mine, 1], [-1]);
    checkDigest(s, 0, rows[0].digest);
    assert.deepEqual(advanceFrameWithPrediction(s, 1),
      { status: "advanced", frame: capacity, ...rows[capacity].state });
    assert.deepEqual(verifyConfirmedChecksum(s, 0, rows[0].digest), { status: "expired", frame: 0 });
    assert.deepEqual(ingestRemoteInput(s, [packet(0, -1)]), { status: "expired" });
    assert.equal(s.slots.length, capacity);
  }
});

test("[INV-5] Future inputs, repeats and rejected batches preserve the published history", () => {
  for (const capacity of [0, 1025, 1.5, "4"]) {
    assert.throws(() => createSession(capacity), RangeError);
  }
  for (const mark of [-1, 256, 1.5]) {
    assert.throws(() => createSession(3, mark), RangeError);
  }
  const s = createSession(3, 30);
  for (const direction of [-2, 2, 0.5]) {
    assert.throws(() => advanceFrameWithPrediction(s, direction), RangeError);
  }
  for (const frame of [-1, 0.5, Number.MAX_SAFE_INTEGER + 1]) {
    assert.throws(() => verifyConfirmedChecksum(s, frame, ""), RangeError);
    assert.deepEqual(ingestRemoteInput(s, [packet(frame, 0)]), { status: "invalid" });
  }
  assert.deepEqual(ingestRemoteInput(s, [packet(0, 1), packet(0, -1)]), { status: "conflict" });
  assert.deepEqual(ingestRemoteInput(s, [packet(0, 1), packet(3, 1)]), { status: "too-far" });
  assert.deepEqual(ingestRemoteInput(s, [packet(0, 1), packet(1, 2)]), { status: "invalid" });
  assert.deepEqual(ingestRemoteInput(s, [packet(0, 1), null]), { status: "invalid" });
  assert.deepEqual(ingestRemoteInput(s, undefined), { status: "invalid" });
  ingestRemoteInput(s, [packet(2, -1)]);
  const rows = scoreSheet(30, [0, 1, 0], [0, 0, -1]);
  rows.forEach((row, f) => assert.deepEqual(advanceFrameWithPrediction(s, [0, 1, 0][f]),
    { status: "advanced", frame: f, ...row.state }));
  for (const batch of [[packet(1, 0), packet(0, 0)], [packet(0, 0)], []]) {
    assert.deepEqual(ingestRemoteInput(s, batch), { status: "applied", rewindFrom: null, replayed: 0 });
  }
  assert.deepEqual(ingestRemoteInput(s, [packet(0, 1)]), { status: "conflict" });
  rows.forEach((row, f) => checkDigest(s, f, row.digest));
});

test("[INV-6] Seeded deliveries converge to the score sheet across ring reuse", (t) => {
  const seed = randomInt(1, 2147483647);
  t.diagnostic(`Delivery seed: ${seed}`);
  let state = seed;
  function sample(limit) {
    state = (state * 48271) % 2147483647;
    return state % limit;
  }
  for (let trial = 0; trial < 10; trial++) {
    const start = sample(256);
    const capacity = 3 + sample(5);
    const length = capacity * 4;
    const s = createSession(capacity, start);
    const mine = Array.from({ length }, () => sample(3) - 1);
    const theirs = Array.from({ length }, () => sample(3) - 1);
    // Every trial starts with a real correction to the initial neutral guess.
    theirs[0] = sample(2) === 0 ? -1 : 1;
    const expected = scoreSheet(start, mine, theirs);
    for (let base = 0; base < length; base += capacity) {
      const end = base + capacity;
      const batch = [];
      for (let i = base; i < end; i++) {
        advanceFrameWithPrediction(s, mine[i]);
        batch.splice(sample(batch.length + 1), 0, packet(i, theirs[i]));
      }
      const held = theirs[base - 1] ?? 0;
      const firstChange = theirs.slice(base, end).findIndex(direction => direction !== held);
      const rewindFrom = firstChange < 0 ? null : base + firstChange;
      const replayed = rewindFrom === null ? 0 : end - rewindFrom;
      assert.deepEqual(ingestRemoteInput(s, batch), { status: "applied", rewindFrom, replayed });
      for (let i = base; i < end; i++) checkDigest(s, i, expected[i].digest);
      assert.deepEqual(s.state, expected[end - 1].state);
    }
  }
});
