import test from "node:test";
import assert from "node:assert/strict";
import { BandwidthFilter, DeliveryEstimator, deliveryRate } from "./solution.mjs";

// Every sample spans 100 ms on both clocks, so its rate is packets / 100 (packets per ms).
const sample = (round, packets, appLimited = false) => ({ round, packets, sendMs: 100, ackMs: 100, appLimited });

function lcg(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

// Three bulk rounds at 5 packets per ms: the link rate the sender has actually proven.
function afterBulk() {
  const estimator = new DeliveryEstimator(10);
  for (let round = 0; round < 3; round++) estimator.observe(sample(round, 500));
  return estimator;
}

// 80 samples with gaps of 0 to 3 rounds. Intervals are powers of two, so every rate is an
// exact binary fraction. Most app-limited samples are a trickle; a few outrun the link estimate.
function generatedTrace(seed) {
  const random = lcg(seed);
  const trace = [];
  let round = 0;
  for (let i = 0; i < 80; i++) {
    round += Math.floor(random() * 4);
    const appLimited = random() < 0.6;
    const sendMs = 64 << Math.floor(random() * 2);
    const ackMs = 32 << Math.floor(random() * 3);
    const burst = random() < 0.15;
    const packets = appLimited && !burst ? Math.floor(random() * 160) : 128 + Math.floor(random() * 512);
    trace.push({ round, packets, sendMs, ackMs, appLimited });
  }
  return trace;
}

// The estimate the invariants require, computed from the whole history with no filter state:
// a sample counts unless it is app-limited and slower than the estimate that stood before it,
// and the estimate is the fastest counted sample less than windowRounds rounds older than the
// newest counted one.
function expectedTrace(trace, windowRounds) {
  const counted = [];
  let estimate = 0;
  return trace.map(s => {
    const rate = s.packets / Math.max(s.sendMs, s.ackMs);
    if (!(s.appLimited && rate < estimate)) {
      counted.push([s.round, rate]);
      estimate = 0;
      for (const [round, seen] of counted) {
        if (s.round - round < windowRounds && seen > estimate) estimate = seen;
      }
    }
    return { rate, best: estimate };
  });
}

test("[INV-1] network-limited samples report the highest rate of the last windowRounds rounds (10 by default, 4 or 1 when configured) and older peaks age out", () => {
  const estimator = new DeliveryEstimator(10);
  const seen = [200, 500, 300, 400, 300].map((packets, round) => estimator.observe(sample(round, packets)).best);
  assert.deepEqual(seen, [2, 5, 5, 5, 5]);
  for (let round = 5; round <= 10; round++) assert.equal(estimator.observe(sample(round, 300)).best, 5);
  assert.equal(estimator.observe(sample(11, 300)).best, 4, "the round-1 peak is 10 rounds old at round 11");
  assert.equal(estimator.observe(sample(12, 300)).best, 4);
  assert.equal(estimator.observe(sample(13, 300)).best, 3, "the round-3 peak is 10 rounds old at round 13");
  assert.equal(estimator.pacingRate(1.25), 3.75);

  const narrow = new DeliveryEstimator(4);
  const narrowSeen = [600, 200, 500, 100, 100, 100, 100, 100].map((packets, round) => narrow.observe(sample(round, packets)).best);
  assert.deepEqual(narrowSeen, [6, 6, 6, 6, 5, 5, 1, 1], "a 4-round window drops the round-0 peak at round 4 and the round-2 peak at round 6");
  assert.equal(narrow.pacingRate(1.25), 1.25);
  const single = new BandwidthFilter(1);
  assert.equal(single.observe(0, 5), 5);
  assert.equal(single.observe(1, 2), 2, "a 1-round window remembers only the current round");
});

test("[INV-2] a delivery-rate sample divides by the longer of the send and ACK intervals and rejects impossible input", () => {
  assert.equal(deliveryRate({ packets: 40, sendMs: 10, ackMs: 2 }), 4, "40 ACKs bunched into 2 ms are still 4 packets per ms");
  assert.equal(deliveryRate({ packets: 40, sendMs: 2, ackMs: 10 }), 4);
  assert.equal(deliveryRate({ packets: 0, sendMs: 0, ackMs: 0 }), 0);
  assert.throws(() => deliveryRate({ packets: -1, sendMs: 10, ackMs: 10 }), RangeError);
  const filter = new BandwidthFilter(10);
  filter.observe(4, 2);
  assert.throws(() => filter.observe(3, 2), RangeError);
  assert.throws(() => filter.observe(5, -1), RangeError);
  const estimator = new DeliveryEstimator();
  assert.deepEqual(estimator.observe({ round: 0, packets: 40, sendMs: 10, ackMs: 2 }), { rate: 4, best: 4 });
});

test("[INV-3] a 3-round app-limited lull leaves the estimate alone and a faster app-limited sample still raises it", () => {
  const estimator = afterBulk();
  for (let round = 3; round < 6; round++) assert.equal(estimator.observe(sample(round, 4, true)).best, 5);
  assert.equal(estimator.observe(sample(6, 700, true)).best, 7);
  assert.equal(estimator.pacingRate(), 7);
});

test("[INV-4] an app-limited lull longer than the window keeps the proven 5 packets/ms estimate and pacing rate", () => {
  const estimator = afterBulk();
  for (let round = 3; round <= 40; round++) {
    const { rate, best } = estimator.observe(sample(round, 4, true));
    assert.equal(rate, 0.04);
    assert.equal(best, 5, `round ${round}: the idle trickle replaced the link estimate`);
  }
  assert.equal(estimator.pacingRate(1.25), 6.25);
});

test("[INV-5] across 200 seeded traces and window sizes 4 and 10 the estimate after every sample equals an independently computed windowed maximum", () => {
  for (const windowRounds of [4, 10]) {
    for (let seed = 1; seed <= 200; seed++) {
      const trace = generatedTrace(seed);
      const expected = expectedTrace(trace, windowRounds);
      const estimator = new DeliveryEstimator(windowRounds);
      trace.forEach((s, i) => {
        const where = `window ${windowRounds}, seed ${seed}, sample ${i} (round ${s.round}${s.appLimited ? ", app-limited" : ""})`;
        const { rate, best } = estimator.observe(s);
        assert.equal(rate, expected[i].rate, `${where}: delivery rate`);
        assert.equal(best, expected[i].best, `${where}: estimate`);
        if (s.appLimited && i > 0) assert.ok(best >= expected[i - 1].best, `${where}: an app-limited sample lowered the estimate`);
      });
      assert.equal(estimator.pacingRate(1.25), 1.25 * expected.at(-1).best, `window ${windowRounds}, seed ${seed}: final pacing rate`);
    }
  }
});

test("[INV-6] after a long lull the first network-limited sample retires the stale peak and becomes the estimate", () => {
  const estimator = afterBulk();
  for (let round = 3; round <= 30; round++) estimator.observe(sample(round, 4, true));
  assert.equal(estimator.observe(sample(31, 300)).best, 3);
  assert.equal(estimator.observe(sample(32, 250)).best, 3);
  assert.equal(estimator.samples, 33);
});
