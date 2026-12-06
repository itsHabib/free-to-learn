import test from "node:test";
import assert from "node:assert/strict";
import { Model, PROBE_BW_GAINS, PROBE_RTT_CWND } from "./solution.mjs";

// Drives a new flow through Startup and Drain into ProbeBW on a pathMs path whose
// bottleneck carries 4 packets per ms. The clock reads 8 x pathMs when it returns.
function cruising(pathMs = 40) {
  const model = new Model();
  const trail = [];
  let now = 0;
  for (const [rate, inflight] of [[1, 300], [2, 300], [4, 300], [4, 300], [4, 300], [4, 300], [4, 300], [4, 4 * pathMs]]) {
    trail.push(model.state);
    model.step({ now, rttMs: pathMs, rate, inflight });
    now += pathMs;
  }
  trail.push(model.state);
  return { model, now, trail };
}

// One network-limited round per RTT on a steady path until ProbeRTT begins; returns the entry time.
function cruiseUntilProbe(model, now, rttMs) {
  for (let guard = 0; guard < 2000; guard++) {
    model.step({ now, rttMs, rate: 4, inflight: 4 * rttMs });
    if (model.state === "ProbeRTT") return now;
    now += rttMs;
  }
  assert.fail("the model never entered ProbeRTT");
}

// Drained ProbeRTT rounds: 4 packets in flight, one app-limited RTT sample every gapMs.
function holdDrained(model, now, samples, gapMs) {
  for (const rttMs of samples) {
    now += gapMs;
    model.step({ now, rttMs, rate: 0.03, inflight: PROBE_RTT_CWND, appLimited: true });
  }
  return now;
}

// The flow cruises on the fromMs path until 2 s, then every packet takes the toMs path.
// Its ProbeRTT hold sees the listed RTT samples with the queue drained, one per round trip,
// and the list is sized so the 200 ms hold completes exactly on the last one.
function throughProbe({ fromMs, toMs, hold }) {
  let { model, now } = cruising(fromMs);
  for (; now < 2000; now += fromMs) model.step({ now, rttMs: fromMs, rate: 4, inflight: 4 * fromMs });
  const entered = cruiseUntilProbe(model, now, toMs);
  const beforeLast = holdDrained(model, entered, hold.slice(0, -1), toMs);
  assert.equal(model.state, "ProbeRTT", `${fromMs} -> ${toMs} ms: the hold ended before its last sample`);
  const exited = holdDrained(model, beforeLast, hold.slice(-1), toMs);
  let floor = Infinity;
  for (const rttMs of hold) if (rttMs < floor) floor = rttMs;
  return { model, entered, exited, floor };
}

// Reroutes onto longer paths. The smallest sample of each hold sits first, in the middle or
// last, and three of the six floors are above 120 ms.
const REROUTES = [
  { fromMs: 40, toMs: 120, hold: [131, 120, 124], floorMs: 120 },
  { fromMs: 40, toMs: 150, hold: [150, 163, 158], floorMs: 150 },
  { fromMs: 40, toMs: 185, hold: [197, 191, 185], floorMs: 185 },
  { fromMs: 40, toMs: 90, hold: [96, 104, 99, 90], floorMs: 90 },
  { fromMs: 40, toMs: 75, hold: [83, 75, 92, 88], floorMs: 75 },
  { fromMs: 25, toMs: 140, hold: [140, 146, 152], floorMs: 140 },
];

test("[INV-1] Startup exits through Drain into an 8-phase ProbeBW cycle where every 1.25x probe is followed by a 0.75x drain", () => {
  const fresh = new Model();
  assert.equal(fresh.cwnd, 10);
  assert.ok(Math.abs(fresh.gain - 2.77) < 1e-12);
  let { model, now, trail } = cruising();
  assert.deepEqual(trail, ["Startup", "Startup", "Startup", "Startup", "Startup", "Startup", "Drain", "Drain", "ProbeBW"]);
  assert.equal(model.baseMs, 40);
  assert.equal(model.bandwidth, 4);
  assert.equal(model.cwnd, 320);
  assert.equal(model.pacingRate, 5);
  const gains = [];
  for (let i = 0; i < 16; i++) {
    gains.push(model.gain);
    model.step({ now, rttMs: 40, rate: 4, inflight: 160 });
    now += 40;
  }
  assert.deepEqual(gains, [1.25, 0.75, 1, 1, 1, 1, 1, 1, 1.25, 0.75, 1, 1, 1, 1, 1, 1]);
  assert.deepEqual(PROBE_BW_GAINS, [1.25, 0.75, 1, 1, 1, 1, 1, 1]);
});

test("[INV-2] a min RTT that is 10 s old triggers ProbeRTT: cwnd drops to 4 and the 200 ms hold starts only once in-flight has drained", () => {
  let { model, now } = cruising();
  for (; now < 10000; now += 40) {
    model.step({ now, rttMs: 40, rate: 4, inflight: 160 });
    assert.notEqual(model.state, "ProbeRTT", `entered ProbeRTT early at ${now} ms`);
  }
  model.step({ now, rttMs: 40, rate: 4, inflight: 160 });
  assert.equal(model.state, "ProbeRTT", "the 40 ms sample taken at 0 ms is 10 s old at 10000 ms");
  assert.equal(model.cwnd, 4);
  assert.equal(model.gain, 1);
  for (let i = 0; i < 10; i++) {
    now += 40;
    model.step({ now, rttMs: 40, rate: 0.1, inflight: 150 - 14 * i, appLimited: true });
    assert.equal(model.state, "ProbeRTT", "the hold cannot finish while more than 4 packets are in flight");
  }
  now = holdDrained(model, now, [40, 40, 40, 40, 40], 40);
  assert.equal(model.state, "ProbeRTT", "only 160 ms of the hold have passed");
  now = holdDrained(model, now, [40], 40);
  assert.equal(model.state, "ProbeBW");
  assert.equal(model.gain, 1.25);
  assert.equal(model.baseMs, 40);
  assert.equal(model.bandwidth, 4);
  assert.equal(model.cwnd, 320);
});

test("[INV-3] after a reroute to a longer path a completed ProbeRTT leaves baseMs equal to the smallest RTT sampled during the hold, wherever in the hold it fell", () => {
  for (const route of REROUTES) {
    const label = `${route.fromMs} -> ${route.toMs} ms, hold ${route.hold.join("/")}`;
    const { model, entered, floor } = throughProbe(route);
    assert.equal(floor, route.floorMs, `${label}: fixture floor`);
    assert.ok(entered >= 10000 && entered < 10000 + route.toMs, `${label}: ProbeRTT began at ${entered} ms`);
    assert.equal(model.state, "ProbeBW", label);
    assert.equal(model.baseMs, floor, `${label}: the drained path measured ${floor} ms; no packet can cross it faster`);
  }
});

test("[INV-4] the refreshed delay resizes cwnd to 2 x bandwidth x baseMs and restarts the 10 s expiry clock", () => {
  for (const route of REROUTES) {
    const label = `${route.fromMs} -> ${route.toMs} ms, hold ${route.hold.join("/")}`;
    const { model, exited, floor } = throughProbe(route);
    assert.equal(model.bandwidth, 4, `${label}: app-limited ProbeRTT rounds must not lower the bandwidth estimate`);
    assert.equal(model.cwnd, 8 * floor, `${label}: cwnd`);
    const again = cruiseUntilProbe(model, exited + route.toMs, route.toMs);
    assert.ok(again - exited >= 10000 && again - exited < 10000 + route.toMs, `${label}: next ProbeRTT came ${again - exited} ms after the last one`);
    assert.equal(model.baseMs, floor, label);
  }
});

test("[INV-5] a shorter path lowers baseMs on the very next round and postpones ProbeRTT to 10 s after that sample", () => {
  let { model, now } = cruising();
  for (; now < 2000; now += 40) model.step({ now, rttMs: 40, rate: 4, inflight: 160 });
  model.step({ now, rttMs: 25, rate: 4, inflight: 100 });
  assert.equal(model.baseMs, 25);
  assert.equal(model.cwnd, 200);
  const entered = cruiseUntilProbe(model, now + 25, 25);
  assert.ok(entered >= 12000 && entered < 12025, `ProbeRTT began at ${entered} ms`);
  assert.throws(() => model.step({ now: entered + 25, rttMs: 0, rate: 4, inflight: 4 }), RangeError);
});

test("[INV-6] a flow that only ever sampled 55 ms behind a standing queue leaves its drained hold with the hold's 40 ms floor", () => {
  const { model, floor } = throughProbe({ fromMs: 55, toMs: 55, hold: [48, 44, 40, 43, 46] });
  assert.equal(floor, 40);
  assert.equal(model.state, "ProbeBW");
  assert.equal(model.baseMs, 40);
  assert.equal(model.bandwidth, 4);
  assert.equal(model.cwnd, 320);
});
