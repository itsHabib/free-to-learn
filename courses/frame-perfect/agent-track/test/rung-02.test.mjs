// Rung 2: input buffer with held bits, derived edges and prediction.
import assert from 'node:assert/strict';
import { runChecks, rng, shuffle } from './harness.mjs';

const FRAMES = 400;

function heldScript(seed, frames) {
  const rand = rng(seed);
  const out = [];
  let held = 0;
  for (let f = 0; f < frames; f++) {
    if (rand() < 0.3) held = Math.floor(rand() * 16);
    out.push(held);
  }
  return out;
}

const truthEdges = (script, f) => {
  const prev = f === 0 ? 0 : script[f - 1];
  return { pressed: script[f] & ~prev & 15, released: prev & ~script[f] & 15 };
};

const checks = {
  'edges derive pressed and released from two held frames': (m) => {
    for (let prev = 0; prev < 16; prev++) {
      for (let held = 0; held < 16; held++) {
        assert.deepEqual(m.edges(prev, held), { pressed: held & ~prev & 15, released: prev & ~held & 15 });
      }
    }
  },

  'in-order confirmation reproduces held bits and edges': (m) => {
    const script = heldScript(1, FRAMES);
    const buf = new m.InputBuffer(64);
    for (let f = 0; f < FRAMES; f++) {
      buf.confirm(f, script[f]);
      const got = buf.input(f);
      assert.equal(got.confirmed, true);
      assert.equal(got.held, script[f], `frame ${f}`);
      const e = truthEdges(script, f);
      assert.equal(got.pressed, e.pressed, `frame ${f} pressed`);
      assert.equal(got.released, e.released, `frame ${f} released`);
    }
  },

  'out-of-order delivery converges to the same history': (m) => {
    for (const seed of [2, 3, 4, 5]) {
      const rand = rng(seed * 101);
      const script = heldScript(seed, 120);
      const buf = new m.InputBuffer(256);
      const order = shuffle(rand, script.map((_, f) => f));
      const known = new Set();
      for (const f of order) {
        buf.confirm(f, script[f]);
        known.add(f);
        const probe = Math.floor(rand() * 120);
        let last = probe - 1;
        while (last >= 0 && !known.has(last)) last--;
        const want = known.has(probe) ? script[probe] : last < 0 ? 0 : script[last];
        assert.equal(buf.input(probe).held, want, `seed ${seed}: probe ${probe}`);
      }
      for (let f = 0; f < 120; f++) {
        const got = buf.input(f);
        assert.deepEqual([got.held, got.pressed, got.released], [script[f], ...Object.values(truthEdges(script, f))]);
      }
    }
  },

  'a single press is never repeated on predicted frames': (m) => {
    const buf = new m.InputBuffer(512);
    for (let f = 0; f < 10; f++) buf.confirm(f, 0);
    buf.confirm(10, m.UP | m.RIGHT);
    assert.equal(buf.input(10).pressed, m.UP | m.RIGHT, 'the confirmed frame keeps its press');
    let presses = 0;
    for (let f = 0; f <= 310; f++) {
      const got = buf.input(f);
      if (got.pressed & m.UP) presses += 1;
      if (f <= 10) continue;
      assert.equal(got.confirmed, false);
      assert.equal(got.held, m.UP | m.RIGHT, `frame ${f}: held bits repeat`);
      assert.equal(got.pressed, 0, `frame ${f}: predicted frame carries a press`);
      assert.equal(got.released, 0, `frame ${f}: predicted frame carries a release`);
    }
    assert.equal(presses, 1, 'one jump press, one jump');
  },

  'every unconfirmed frame has no edges, whatever arrived around it': (m) => {
    for (const seed of [6, 7, 8]) {
      const rand = rng(seed);
      const script = heldScript(seed, 200);
      const buf = new m.InputBuffer(256);
      for (let f = 0; f < 200; f++) {
        if (rand() < 0.6) buf.confirm(f, script[f]);
      }
      for (let f = 0; f < 260; f++) {
        if (buf.isConfirmed(f)) continue;
        const got = buf.predict(f);
        assert.equal(got.pressed, 0, `seed ${seed} frame ${f}`);
        assert.equal(got.released, 0, `seed ${seed} frame ${f}`);
        assert.deepEqual(buf.input(f), got);
      }
    }
  },

  'frames that left the window are refused, prediction still works': (m) => {
    const buf = new m.InputBuffer(8);
    buf.confirm(0, m.LEFT);
    buf.confirm(30, m.ATTACK);
    assert.throws(() => buf.input(5), RangeError);
    assert.throws(() => buf.confirm(3, 0), RangeError);
    assert.equal(buf.input(29).held, m.LEFT, 'prediction from an evicted frame');
    assert.equal(buf.input(30).pressed, m.ATTACK);
    assert.equal(buf.input(30).released, m.LEFT);
    assert.equal(buf.input(31).held, m.ATTACK);
  },

  'a conflicting second confirmation is refused, a repeat is fine': (m) => {
    const buf = new m.InputBuffer(16);
    buf.confirm(4, m.UP);
    buf.confirm(4, m.UP);
    assert.throws(() => buf.confirm(4, m.LEFT));
    assert.throws(() => buf.confirm(5, 16), RangeError);
  },
};

await runChecks('rung-02', 'inputs.mjs', checks, [
  'a single press is never repeated on predicted frames',
  'every unconfirmed frame has no edges, whatever arrived around it',
]);
