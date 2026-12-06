import test from "node:test";
import assert from "node:assert/strict";
import { SoundLedger } from "./solution.mjs";

const skid = { id: "p1/skid", sample: "shoe" };
const land = { id: "p2/land", sample: "thud" };
const ko = { id: "round/end", sample: "bell", critical: true };
const cmd = (action, frame, { id, sample }) => ({ action, frame, id, sample });

test("[INV-1] An unchanged speculative pass plays each cue once", () => {
  const ledger = new SoundLedger();
  assert.deepEqual(ledger.record(184, [skid, land]), [cmd("play", 184, skid), cmd("play", 184, land)]);
  for (let replay = 0; replay < 3; replay++) {
    assert.deepEqual(ledger.record(184, [{ ...skid }, { ...land }]), []);
  }
});

test("[INV-2] Removing the first cue leaves the other sound uninterrupted", () => {
  const ledger = new SoundLedger();
  ledger.record(184, [skid, land]);
  assert.deepEqual(ledger.record(184, [land]), [cmd("cancel", 184, skid)]);
  assert.deepEqual(ledger.record(184, [land]), []);
  assert.deepEqual(ledger.record(184, [land, skid]), [cmd("play", 184, skid)]);
});

test("[INV-3] Reordering cues from different fighters produces no mixer commands", () => {
  const ledger = new SoundLedger();
  const otherLanding = { id: "p1/land", sample: "thud" };
  ledger.record(21, [otherLanding, land]);
  assert.deepEqual(ledger.record(21, [land, otherLanding]), []);
  assert.deepEqual(ledger.record(21, [land]), [cmd("cancel", 21, otherLanding)]);
});

test("[INV-4] Confirmation plays surviving critical cues in frame order once", () => {
  const ledger = new SoundLedger();
  assert.deepEqual(ledger.record(25, [ko]), []);
  assert.deepEqual(ledger.record(22, [ko]), []);
  assert.deepEqual(ledger.record(24, [ko]), []);
  assert.deepEqual(ledger.record(24, []), []);
  assert.deepEqual(ledger.confirm(21), []);
  assert.deepEqual(ledger.confirm(25), [cmd("play", 22, ko), cmd("play", 25, ko)]);
  assert.deepEqual(ledger.confirm(25), []);
  assert.deepEqual(ledger.confirm(26), []);
  assert.throws(() => ledger.record(22, [ko]), RangeError);
});

test("[INV-5] Equal cue ids on adjacent frames have independent lifetimes", () => {
  const ledger = new SoundLedger();
  assert.deepEqual(ledger.record(9, [skid]), [cmd("play", 9, skid)]);
  assert.deepEqual(ledger.record(10, [skid]), [cmd("play", 10, skid)]);
  assert.deepEqual(ledger.record(9, []), [cmd("cancel", 9, skid)]);
  assert.deepEqual(ledger.record(10, [skid]), []);
});
