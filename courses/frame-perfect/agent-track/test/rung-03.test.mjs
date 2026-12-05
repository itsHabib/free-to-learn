// Rung 3: rollback session against a never-mispredicted ground truth.
import assert from 'node:assert/strict';
import { runChecks, inputScript, rng, shuffle } from './harness.mjs';

// Ground truth: the same folder's arena run with every input known on time.
function truth(arena, script) {
  const s = arena.initialState();
  const sums = [arena.checksum(s)];
  for (const inputs of script) sums.push(arena.checksum(arena.step(s, inputs)));
  return sums;
}

// Play a whole match. delayOf(frame) says how many ticks the remote input
// for that frame spends on the wire. Inputs that land on the same tick are
// delivered in a seeded random order.
function play(m, arena, { seed, frames, localPlayer = 0, delayOf, flushEvery = 0, duplicate = false }) {
  const script = inputScript(seed, frames);
  const sums = truth(arena, script);
  const rand = rng(seed ^ 0x5eed);
  const session = new m.RollbackSession({ localPlayer, maxRollback: 12 });
  const remotePlayer = 1 - localPlayer;
  const inbox = new Map();
  const post = (tick, frame) => {
    if (!inbox.has(tick)) inbox.set(tick, []);
    inbox.get(tick).push(frame);
  };
  let delivered = -1;
  const arrived = new Set();
  for (let f = 0; f < frames; f++) {
    post(f + delayOf(f, rand), f);
    if (duplicate) post(f + delayOf(f, rand) + 2, f);
    const due = flushEvery && f % flushEvery === 0 ? [...inbox.keys()].filter((t) => t <= f + 12) : [f];
    for (const tick of due) {
      for (const g of shuffle(rand, inbox.get(tick) ?? [])) {
        if (g >= session.frame - 12) session.receiveRemote(g, script[g][remotePlayer]);
        arrived.add(g);
      }
      inbox.delete(tick);
    }
    while (arrived.has(delivered + 1)) delivered += 1;
    session.sync();
    if (delivered >= f - 1) assert.equal(session.checksum(), sums[f], `seed ${seed}: frame ${f} with every input known`);
    session.advance(script[f][localPlayer]);
  }
  for (const [, list] of inbox) for (const g of list) session.receiveRemote(g, script[g][remotePlayer]);
  session.sync();
  assert.equal(session.frame, frames);
  assert.equal(session.checksum(), sums[frames], `seed ${seed}: final checksum differs from ground truth`);
  return session;
}

const checks = {
  'instant delivery never rolls back and matches ground truth': (m, d) => {
    const s = play(m, d.arena, { seed: 1, frames: 300, delayOf: () => 0 });
    assert.equal(s.stats.rollbacks, 0);
  },

  'a constant remote input never triggers a rollback': (m, d) => {
    const session = new m.RollbackSession();
    for (let f = 0; f < 200; f++) {
      if (f >= 5) session.receiveRemote(f - 5, 0);
      session.advance(f % 3 === 0 ? 2 : 8);
    }
    session.sync();
    assert.equal(session.stats.rollbacks, 0);
  },

  'rewinds to the earliest mispredicted frame, not the latest received': (m, d) => {
    const remote = [0, 0, 0, 0, 0, 2, 2, 2, 4, 4, 1, 1];
    const local = [2, 2, 2, 2, 8, 8, 0, 0, 0, 2, 2, 2];
    const session = new m.RollbackSession();
    for (let f = 0; f < 12; f++) session.advance(local[f]);
    for (const f of [9, 2, 11, 5, 0, 7, 3, 10, 1, 8, 4, 6]) session.receiveRemote(f, remote[f]);
    session.sync();
    assert.equal(session.stats.lastRollbackFrame, 5, 'frame 5 is the first wrong guess');
    assert.equal(session.stats.resimFrames, 7);
    const sums = truth(d.arena, local.map((l, f) => [l, remote[f]]));
    assert.equal(session.checksum(), sums[12]);
  },

  'steady three-frame delay matches ground truth': (m, d) => {
    for (const seed of [2, 3]) play(m, d.arena, { seed, frames: 400, delayOf: () => 3 });
  },

  'out-of-order bursts converge to the never-mispredicted run': (m, d) => {
    for (let seed = 10; seed < 30; seed++) {
      play(m, d.arena, { seed, frames: 400, delayOf: (_, rand) => Math.floor(rand() * 9) });
    }
  },

  'whole bursts delivered at once still converge': (m, d) => {
    for (let seed = 40; seed < 50; seed++) {
      play(m, d.arena, { seed, frames: 300, flushEvery: 6, delayOf: (_, rand) => 1 + Math.floor(rand() * 5) });
    }
  },

  'duplicate deliveries are harmless': (m, d) => {
    for (const seed of [60, 61, 62]) {
      play(m, d.arena, { seed, frames: 300, duplicate: true, delayOf: (_, rand) => Math.floor(rand() * 6) });
    }
  },

  'local player 1 is handled the same way': (m, d) => {
    for (const seed of [70, 71]) {
      play(m, d.arena, { seed, frames: 300, localPlayer: 1, delayOf: (_, rand) => Math.floor(rand() * 7) });
    }
  },

  'inputs older than the rollback window are refused': (m, d) => {
    const session = new m.RollbackSession({ maxRollback: 8 });
    for (let f = 0; f < 30; f++) session.advance(0);
    assert.throws(() => session.receiveRemote(10, 2), RangeError);
    session.receiveRemote(22, 2);
    session.sync();
    assert.equal(session.stats.lastRollbackFrame, 22);
  },
};

await runChecks('rung-03', 'rollback.mjs', checks, [
  'rewinds to the earliest mispredicted frame, not the latest received',
  'out-of-order bursts converge to the never-mispredicted run',
], ['arena.mjs']);
