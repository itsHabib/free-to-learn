// Rung 1: fixed-point arena, FNV-1a checksum and snapshot ring.
import assert from 'node:assert/strict';
import { runChecks, inputScript } from './harness.mjs';

const FRAMES = 600;
const enc = (s) => new TextEncoder().encode(s);

function run(m, script) {
  const s = m.initialState();
  const sums = [m.checksum(s)];
  for (const inputs of script) sums.push(m.checksum(m.step(s, inputs)));
  return { state: s, sums };
}

const checks = {
  'fnv1a matches the published 32-bit test vectors': (m) => {
    assert.equal(m.fnv1a(enc('')), 0x811c9dc5);
    assert.equal(m.fnv1a(enc('a')), 0xe40c292c);
    assert.equal(m.fnv1a(enc('foobar')), 0xbf9cf968);
  },

  'step is deterministic over 600 seeded frames': (m) => {
    for (const seed of [1, 2, 3, 4, 5]) {
      const script = inputScript(seed, FRAMES);
      const a = run(m, script);
      const b = run(m, script);
      assert.deepEqual(a.sums, b.sums, `seed ${seed}: two runs disagree`);
      assert.equal(a.state.frame, FRAMES);
      const hits = a.state.fighters[0].hits + a.state.fighters[1].hits;
      assert.ok(hits > 0, `seed ${seed}: script never lands a hit, so the check proves little`);
    }
  },

  'state keeps no hidden memory between steps': (m) => {
    const script = inputScript(11, FRAMES);
    const straight = run(m, script);
    const s = m.initialState();
    for (let f = 0; f < FRAMES; f++) {
      const copy = JSON.parse(JSON.stringify(s));
      Object.assign(s, copy);
      m.step(s, script[f]);
      assert.equal(m.checksum(s), straight.sums[f + 1], `frame ${f + 1}`);
    }
  },

  'state stays whole-number fixed point': (m) => {
    const s = m.initialState();
    for (const inputs of inputScript(7, FRAMES)) {
      m.step(s, inputs);
      for (const f of s.fighters) {
        for (const [k, v] of Object.entries(f)) assert.ok(Number.isInteger(v), `frame ${s.frame}: ${k}=${v}`);
      }
    }
    const bad = m.initialState();
    bad.fighters[0].x += 0.5;
    assert.throws(() => m.checksum(bad), 'checksum must refuse a fractional field');
  },

  'checksum moves when any field moves by one sub-unit': (m) => {
    const base = m.initialState();
    m.step(base, [2, 1]);
    const sum = m.checksum(base);
    for (let i = 0; i < 2; i++) {
      for (const k of Object.keys(base.fighters[i])) {
        const s = JSON.parse(JSON.stringify(base));
        s.fighters[i][k] += 1;
        assert.notEqual(m.checksum(s), sum, `fighter ${i} ${k}`);
      }
    }
    const reordered = { fighters: base.fighters.map((f) => Object.fromEntries(Object.entries(f).reverse())), frame: base.frame };
    assert.equal(m.checksum(reordered), sum, 'key order must not change the checksum');
    const swapped = { frame: base.frame, fighters: [base.fighters[1], base.fighters[0]] };
    assert.notEqual(m.checksum(swapped), sum, 'fighter order is part of the state');
  },

  'ring snapshots survive later live mutation': (m) => {
    const script = inputScript(21, FRAMES);
    const ring = new m.SnapshotRing(16);
    const s = m.initialState();
    const sums = [];
    for (let f = 0; f < FRAMES; f++) {
      ring.save(f, s);
      sums[f] = m.checksum(s);
      m.step(s, script[f]);
      for (let back = 0; back < 16 && back <= f; back++) {
        const snap = ring.load(f - back);
        assert.equal(m.checksum(snap), sums[f - back], `frame ${f}: snapshot of ${f - back} changed`);
      }
    }
  },

  'loaded snapshots are independent copies': (m) => {
    const ring = new m.SnapshotRing(4);
    const s = m.initialState();
    ring.save(0, s);
    const want = m.checksum(s);
    const first = ring.load(0);
    m.step(first, [2, 2]);
    first.fighters[1].hp = 1;
    assert.equal(m.checksum(ring.load(0)), want, 'editing a loaded state changed the ring');
  },

  'ring holds exactly its capacity': (m) => {
    const ring = new m.SnapshotRing(8);
    const s = m.initialState();
    for (let f = 0; f < 20; f++) {
      ring.save(f, s);
      m.step(s, [0, 0]);
    }
    for (let f = 0; f < 12; f++) assert.equal(ring.load(f), undefined, `frame ${f} should be evicted`);
    for (let f = 12; f < 20; f++) assert.equal(ring.load(f).frame, f, `frame ${f} should be held`);
    assert.equal(ring.load(25), undefined);
    assert.throws(() => new m.SnapshotRing(0));
  },

  'rewind and resimulate reproduces the straight run': (m) => {
    for (const seed of [31, 32, 33]) {
      const script = inputScript(seed, FRAMES);
      const truth = run(m, script).sums;
      const ring = new m.SnapshotRing(12);
      let s = m.initialState();
      for (let f = 0; f < FRAMES; f++) {
        ring.save(f, s);
        m.step(s, script[f]);
        if (f % 7 !== 6) continue;
        const back = f - (f % 11);
        if (!ring.has(back)) continue;
        s = ring.load(back);
        for (let g = back; g <= f; g++) {
          ring.save(g, s);
          m.step(s, script[g]);
        }
        assert.equal(m.checksum(s), truth[f + 1], `seed ${seed}: replay from ${back} to ${f + 1}`);
      }
      assert.equal(m.checksum(s), truth[FRAMES]);
    }
  },
};

await runChecks('rung-01', 'arena.mjs', checks, [
  'ring snapshots survive later live mutation',
  'rewind and resimulate reproduces the straight run',
]);
