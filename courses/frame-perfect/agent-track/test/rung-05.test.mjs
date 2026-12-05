// Rung 5: rollback-safe sound and effect ledger.
import assert from 'node:assert/strict';
import { runChecks, rng } from './harness.mjs';

// A fake mixer: counts plays and cancels per (frame, id) key.
function mixer(ledgerRef = {}) {
  const plays = new Map();
  const cancels = new Map();
  const bump = (map, fx) => map.set(`${fx.frame}:${fx.id}`, (map.get(`${fx.frame}:${fx.id}`) ?? 0) + 1);
  return {
    plays,
    cancels,
    early: [],
    play(fx) {
      bump(plays, fx);
      if (fx.critical && ledgerRef.ledger && ledgerRef.ledger.confirmedFrame < fx.frame) this.early.push(fx);
    },
    cancel(fx) {
      bump(cancels, fx);
    },
    net(key) {
      return (plays.get(key) ?? 0) - (cancels.get(key) ?? 0);
    },
  };
}

const hit = { id: 'hit:0>1', kind: 'hit' };
const ko = { id: 'ko:1', kind: 'ko', critical: true };

// A seeded stand-in for the simulation: the events of a frame depend on
// how much remote input was known (`known`) when it was simulated.
function eventsFor(frame, known) {
  const rand = rng(frame * 7919 + (frame <= known ? 0 : 104729 * (known + 2)));
  const out = [];
  if (rand() < 0.35) out.push({ id: `hit:${Math.floor(rand() * 2)}`, kind: 'hit' });
  if (rand() < 0.15) out.push({ id: 'whiff', kind: 'whiff' });
  if (rand() < 0.04) out.push({ id: 'ko', kind: 'ko', critical: true });
  return out;
}

const checks = {
  'a speculative sound plays once across five resimulations': (m) => {
    const mix = mixer();
    const ledger = new m.FxLedger(mix);
    for (let pass = 0; pass < 5; pass++) ledger.record(10, [hit]);
    assert.equal(mix.plays.get('10:hit:0>1'), 1, 'stacked sounds');
    ledger.record(11, [hit]);
    assert.equal(mix.plays.get('11:hit:0>1'), 1, 'the same id on another frame is another sound');
  },

  'a sound whose cause vanished is cancelled': (m) => {
    const mix = mixer();
    const ledger = new m.FxLedger(mix);
    ledger.record(10, [hit]);
    ledger.record(10, []);
    assert.equal(mix.cancels.get('10:hit:0>1'), 1);
    assert.equal(mix.net('10:hit:0>1'), 0);
    ledger.record(10, []);
    assert.equal(mix.cancels.get('10:hit:0>1'), 1, 'cancelled twice');
  },

  'a vanished sound that comes back plays exactly once more': (m) => {
    const mix = mixer();
    const ledger = new m.FxLedger(mix);
    ledger.record(10, [hit]);
    ledger.record(10, []);
    ledger.record(10, [hit]);
    ledger.record(10, [hit]);
    assert.equal(mix.net('10:hit:0>1'), 1);
  },

  'critical events wait for confirmation and fire once': (m) => {
    const ref = {};
    const mix = mixer(ref);
    const ledger = (ref.ledger = new m.FxLedger(mix));
    for (let pass = 0; pass < 4; pass++) ledger.record(20, [ko]);
    assert.equal(mix.plays.get('20:ko:1') ?? 0, 0, 'a KO played before its frame was confirmed');
    ledger.confirm(19);
    assert.equal(mix.plays.get('20:ko:1') ?? 0, 0);
    ledger.confirm(20);
    ledger.confirm(25);
    assert.equal(mix.plays.get('20:ko:1'), 1);
    assert.deepEqual(mix.early, []);
  },

  'a critical event that vanished before confirmation never fires': (m) => {
    const mix = mixer();
    const ledger = new m.FxLedger(mix);
    ledger.record(20, [ko, hit]);
    ledger.record(20, [hit]);
    ledger.confirm(30);
    assert.equal(mix.plays.get('20:ko:1') ?? 0, 0);
    assert.equal(mix.net('20:hit:0>1'), 1);
  },

  'recording a confirmed frame is refused': (m) => {
    const ledger = new m.FxLedger(mixer());
    ledger.record(5, [hit]);
    ledger.confirm(5);
    assert.throws(() => ledger.record(5, [hit]), RangeError);
  },

  'six hundred frames of rollbacks leave exactly the true sounds': (m) => {
    for (const seed of [1, 2, 3, 4]) {
      const rand = rng(seed);
      const ref = {};
      const mix = mixer(ref);
      const ledger = (ref.ledger = new m.FxLedger(mix));
      let known = -1;
      for (let present = 1; present <= 600; present++) {
        ledger.record(present - 1, eventsFor(present - 1, known));
        const before = known;
        if (rand() < 0.4) known = Math.min(present - 1, known + 1 + Math.floor(rand() * 4));
        const from = rand() < 0.2 ? Math.max(ledger.confirmedFrame + 1, present - 8) : known + 1;
        for (let f = Math.min(from, before + 1); f < present; f++) ledger.record(f, eventsFor(f, known));
        ledger.confirm(known);
      }
      for (let f = known + 1; f < 600; f++) ledger.record(f, eventsFor(f, 599));
      ledger.confirm(599);
      assert.deepEqual(mix.early, [], `seed ${seed}: a critical sound fired before its frame was confirmed`);
      const trueKeys = new Set();
      for (let f = 0; f < 600; f++) for (const e of eventsFor(f, f)) trueKeys.add(`${f}:${e.id}`);
      for (const key of new Set([...mix.plays.keys(), ...trueKeys])) {
        const critical = key.endsWith(':ko');
        const want = trueKeys.has(key) ? 1 : 0;
        const got = critical ? mix.plays.get(key) ?? 0 : mix.net(key);
        assert.equal(got, want, `seed ${seed}: ${key} sounded ${got} times, want ${want}`);
      }
    }
  },
};

await runChecks('rung-05', 'fxledger.mjs', checks, [
  'a speculative sound plays once across five resimulations',
  'six hundred frames of rollbacks leave exactly the true sounds',
]);
