import test from 'node:test';
import assert from 'node:assert/strict';
import { implementation } from './implementation.mjs';
const { snap, assess } = await implementation('04');

test('angular jerk uses wrapped headings and the sample interval', () => {
  assert.equal(snap([358, 359, 0, 1]), false);
  assert.equal(snap([4, 3, 2, 1]), false);
  assert.equal(snap([0, 0, 12, 24], 20), true);
  assert.equal(snap([0, 0, 12, 24], 100), false);
  assert.throws(() => snap([0, 0, NaN, 0]), RangeError);
});

test('one lucky flick waits, later ordinary shots can close the case', () => {
  const lucky = [0, 0, 12, 24];
  const smooth = [0, 3, 6, 9];
  const first = assess([snap(lucky)]);
  assert.equal(first.decision, 'wait');
  assert.ok(Math.abs(first.logRatio - Math.log(4)) < 1e-12);
  const decision = assess([lucky, ...Array(12).fill(smooth)].map(window => snap(window)));
  assert.equal(decision.decision, 'close');
  assert.equal(decision.used, 11);
});

test('repeated independent evidence can open a review and the stop is final', () => {
  const marked = Array(7).fill(true);
  assert.equal(assess(marked.slice(1)).decision, 'wait');
  assert.deepEqual(assess([...marked, false, false]), assess(marked));
  assert.equal(assess(marked).decision, 'review');
  assert.equal(assess(marked).used, 7);
});

// Enumerate all surviving paths up to 14 shots under the synthetic ordinary model.
// A terminal path contributes its probability once, regardless of future samples.
test('finite-horizon false-review probability stays inside the model budget', () => {
  let reviewMass = 0;
  function visit(path, mass) {
    const result = assess(path).decision;
    if (result === 'review') reviewMass += mass;
    if (result !== 'wait' || path.length === 14) return;
    visit([...path, true], mass * 0.1);
    visit([...path, false], mass * 0.9);
  }
  visit([], 1);
  assert.ok(reviewMass > 0 && reviewMass <= 0.0001, String(reviewMass));
});

test('a small clean sample cannot certify a one-in-ten-thousand budget', async () => {
  const { audit } = await import('../audit-cohort.mjs');
  const shots = [{ yaw: [0, 3, 6, 9], intervalMs: 20 }];
  const first = { player: 'a', shots };
  const sample = audit([first]);
  assert.equal(sample.reviewed, 0);
  assert.equal(sample.meetsBudget, false);
  assert.ok(Math.abs(sample.upper95 - 0.95) < 1e-12);
  assert.throws(() => audit([first, first]), /per player/);
  assert.equal(audit(Array.from({ length: 30000 }, (_, i) => ({ player: String(i), shots }))).meetsBudget, true);
  const flagged = { player: 'b', shots: Array(8).fill({ yaw: [0, 0, 12, 24], intervalMs: 20 }) };
  const mixed = audit([first, flagged]);
  assert.equal(mixed.reviewed, 1);
  assert.ok(mixed.upper95 > 0.95 && mixed.upper95 < 1);
});

test('a shot exactly on the jerk threshold is marked', () => {
  assert.equal(snap([0, 0, 0, 8], 20), true);
  assert.equal(snap([0, 0, 0, 7.5], 20), false);
  assert.equal(snap([0, 0, 0, 0], Number.MIN_VALUE), false);
});
