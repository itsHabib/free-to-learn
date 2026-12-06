import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { createController, nextSendSchedule, onPacketSent, onAckReceived } from "./solution.mjs";

// Test-owned model constants. The solution's own tables are never imported.
const GAINS = [1.25, 0.75, 1, 1, 1, 1, 1, 1];
const STARTUP = 2.77;
const FLOOR_WINDOW = 10;

// A FIFO bottleneck serving `rate` packets/ms followed by `delayMs` of propagation (`delayAfter`
// replaces it for packets sent at or after `switchAt`). ACKs come back in order.
function makeLink(ctrl, rate, delayMs, extra = {}) {
  return { ctrl, rate, delayMs, now: 0, lastDepart: 0, acks: [], head: 0, sent: 0, acked: 0, dupEvery: 0, ...extra };
}

function send(link, appLimited = false) {
  const pkt = onPacketSent(link.ctrl, { now: link.now, appLimited });
  link.sent++;
  link.lastDepart = Math.max(link.now, link.lastDepart) + 1 / link.rate;
  const delay = link.switchAt !== undefined && link.now >= link.switchAt ? link.delayAfter : link.delayMs;
  link.acks.push({ seq: pkt.seq, at: link.lastDepart + delay });
  return pkt;
}

function deliver(link) {
  const ack = link.acks[link.head++];
  link.now = Math.max(link.now, ack.at);
  const sample = onAckReceived(link.ctrl, { seq: ack.seq, now: link.now });
  link.acked++;
  if (link.dupEvery && link.acked % link.dupEvery === 0) {
    assert.equal(onAckReceived(link.ctrl, { seq: ack.seq, now: link.now }), null, "a repeated ACK must be ignored");
  }
  return sample;
}

// Every step is one send or one ACK. The link delivers at most rate x time packets and the in-flight
// cap bounds the sends ahead of them, so the longest scenario here needs fewer than 9,000 steps.
// A schedule that never advances the clock or never caps in-flight hits this bound within milliseconds.
const MAX_STEPS = 12000;

// Greedy sender: transmit whenever the schedule allows, otherwise take the next ACK.
function run(link, untilMs, onAck) {
  let steps = 0;
  while (link.now < untilMs) {
    if (++steps > MAX_STEPS) throw new Error(`simulation made no progress within ${MAX_STEPS} steps`);
    const plan = nextSendSchedule(link.ctrl, link.now);
    const nextAckAt = link.head < link.acks.length ? link.acks[link.head].at : Infinity;
    if (plan && plan.canSend === true && plan.sendAt <= nextAckAt && plan.sendAt < untilMs) {
      assert.ok(plan.sendAt >= link.now, "a send cannot be scheduled in the past");
      link.now = plan.sendAt;
      send(link);
    } else if (nextAckAt !== Infinity) {
      const sample = deliver(link);
      if (onAck) onAck(sample, link);
    } else break;
  }
}

const near = (actual, expected, rel, label) =>
  assert.ok(Math.abs(actual - expected) <= rel * expected, `${label}: got ${actual}, expected ${expected} within ${rel * 100}%`);

const LINKS = [
  { rate: 0.5, delayMs: 40 },
  { rate: 2, delayMs: 10 },
  { rate: 1, delayMs: 25 },
];

test("[INV-1] A fresh controller starts in STARTUP, releases its 10-packet window and reports each RTT", () => {
  const ctrl = createController();
  const first = nextSendSchedule(ctrl, 0);
  assert.equal(first.mode, "STARTUP");
  assert.equal(first.canSend, true);
  assert.equal(first.sendAt, 0);
  assert.equal(first.inflight, 0);
  const seqs = [];
  for (let i = 0; i < FLOOR_WINDOW; i++) {
    assert.equal(nextSendSchedule(ctrl, i).canSend, true, `packet ${i + 1} of the initial window`);
    seqs.push(onPacketSent(ctrl, { now: i }).seq);
  }
  assert.equal(new Set(seqs).size, FLOOR_WINDOW, "every packet gets its own sequence number");
  const full = nextSendSchedule(ctrl, 10);
  assert.equal(full.inflight, FLOOR_WINDOW);
  assert.equal(full.canSend, false, "the initial window is 10 packets");
  const sample = onAckReceived(ctrl, { seq: seqs[0], now: 50 });
  assert.equal(sample.rttMs, 50);
  assert.equal(sample.inflight, FLOOR_WINDOW - 1);
  assert.equal(sample.mode, "STARTUP");
  assert.equal(nextSendSchedule(ctrl, 50).canSend, true);
  assert.throws(() => createController({ minRttWindowMs: 0 }), RangeError);
});

test("[INV-2] STARTUP at 2.77x exits through DRAIN into PROBE_BW holding the link's rate and base round trip", () => {
  for (const { rate, delayMs } of LINKS) {
    const baseRtt = delayMs + 1 / rate;
    const link = makeLink(createController(), rate, delayMs);
    const modes = ["STARTUP"];
    let enteredWith = null;
    run(link, 2000, (sample, l) => {
      const plan = nextSendSchedule(l.ctrl, l.now);
      assert.equal(plan.mode, sample.mode);
      if (sample.mode === "STARTUP") near(plan.pacingRate, STARTUP * sample.btlBw, 1e-9, "startup pacing");
      if (sample.mode === "DRAIN") near(plan.pacingRate, sample.btlBw / STARTUP, 1e-9, "drain pacing");
      if (sample.mode !== modes[modes.length - 1]) {
        modes.push(sample.mode);
        if (sample.mode === "PROBE_BW") enteredWith = sample;
      }
    });
    assert.deepEqual(modes, ["STARTUP", "DRAIN", "PROBE_BW"]);
    assert.ok(enteredWith.inflight <= Math.ceil(rate * baseRtt) + 1, "DRAIN ends only once in-flight fits one pipe");
    const last = deliver(link);
    near(last.btlBw, rate, 0.03, "bandwidth estimate");
    near(last.minRttMs, baseRtt, 0.02, "base round trip");
  }
});

test("[INV-3] PROBE_BW paces at gain x estimate through 1.25, 0.75, then six phases at 1, one base round trip each", () => {
  for (const { rate, delayMs } of LINKS) {
    const baseRtt = delayMs + 1 / rate;
    const link = makeLink(createController(), rate, delayMs);
    const phases = [];
    run(link, 2000 + 20 * baseRtt, (sample, l) => {
      if (sample.mode !== "PROBE_BW") return;
      const plan = nextSendSchedule(l.ctrl, l.now);
      near(plan.pacingRate, GAINS[sample.cycleIndex] * sample.btlBw, 1e-9, `pacing in phase ${sample.cycleIndex}`);
      const open = phases[phases.length - 1];
      if (!open || open.index !== sample.cycleIndex) phases.push({ index: sample.cycleIndex, from: l.now });
    });
    assert.ok(phases.length >= 17, `expected at least two full gain cycles, saw ${phases.length} phases`);
    for (let i = 1; i < phases.length; i++) {
      assert.equal(phases[i].index, (phases[i - 1].index + 1) % GAINS.length, "phases advance one step at a time");
      const lasted = phases[i].from - phases[i - 1].from;
      if (i > 1) assert.ok(lasted >= baseRtt * 0.98 && lasted <= baseRtt * 1.3, `phase ${phases[i - 1].index} lasted ${lasted} ms on a ${baseRtt} ms path`);
    }
  }
});

test("[INV-4] Duplicate and unknown ACKs move nothing: the estimate and the 2 x pipe in-flight cap hold", () => {
  for (const [i, { rate, delayMs }] of LINKS.entries()) {
    const baseRtt = delayMs + 1 / rate;
    const link = makeLink(createController(), rate, delayMs, { dupEvery: 2 + i });
    let last = null;
    run(link, 2000, (sample, l) => {
      last = sample;
      const plan = nextSendSchedule(l.ctrl, l.now);
      assert.equal(sample.inflight, l.sent - l.acked, "in-flight equals packets sent minus packets ACKed once");
      assert.equal(plan.inflight, l.sent - l.acked);
      const cap = Math.max(FLOOR_WINDOW, Math.ceil(2 * sample.btlBw * sample.minRttMs));
      assert.equal(plan.inflightCap, cap, "cap is twice the estimated pipe, never under 10 packets");
      assert.equal(plan.canSend, plan.inflight < cap);
    });
    assert.equal(onAckReceived(link.ctrl, { seq: 987654321, now: link.now }), null, "an ACK for a packet never sent");
    near(last.btlBw, rate, 0.03, "bandwidth estimate with repeated ACKs");
    // The return path goes silent: a greedy sender must stop at twice the true pipe.
    let guard = 0;
    for (let plan = nextSendSchedule(link.ctrl, link.now); plan.canSend; plan = nextSendSchedule(link.ctrl, link.now)) {
      if (++guard > 5000) throw new Error("the in-flight cap never engaged");
      link.now = plan.sendAt;
      send(link);
    }
    const stalled = link.sent - link.acked;
    assert.ok(Math.abs(stalled - 2 * rate * baseRtt) <= 2, `stalled with ${stalled} in flight, twice the pipe is ${2 * rate * baseRtt}`);
  }
});

test("[INV-5] A 12-round application lull keeps the proven estimate and the restart is paced, not a saved-up burst", () => {
  for (const { rate, delayMs } of LINKS) {
    const baseRtt = delayMs + 1 / rate;
    const link = makeLink(createController(), rate, delayMs);
    run(link, 2000);
    while (link.head < link.acks.length) deliver(link);
    for (let round = 0; round < 12; round++) {
      link.now += 1.5 * baseRtt;
      assert.equal(nextSendSchedule(link.ctrl, link.now).canSend, true);
      assert.equal(send(link, true).appLimited, true);
      const sample = deliver(link);
      assert.equal(sample.appLimited, true);
      near(sample.btlBw, rate, 0.03, `estimate in lull round ${round + 1}`);
    }
    link.now += 300;
    const sentAt = [];
    for (let i = 0; i < 8; i++) {
      const plan = nextSendSchedule(link.ctrl, link.now);
      assert.equal(plan.canSend, true);
      assert.ok(plan.pacingRate <= 1.25 * rate * 1.03 && plan.pacingRate >= 0.75 * rate * 0.97, "restart pacing stays within the gain cycle");
      link.now = plan.sendAt;
      sentAt.push(link.now);
      send(link);
    }
    for (let i = 1; i < sentAt.length; i++) {
      const gap = sentAt[i] - sentAt[i - 1];
      assert.ok(gap >= 0.97 / (1.25 * rate), `restart packets ${i} and ${i + 1} left ${gap} ms apart`);
    }
    let floor = Infinity;
    let last = null;
    run(link, link.now + 30 * baseRtt, sample => {
      floor = Math.min(floor, sample.btlBw);
      last = sample;
    });
    assert.ok(floor >= 0.72 * rate, `the restart dragged the estimate down to ${floor} on a ${rate} packets/ms link`);
    near(last.btlBw, rate, 0.03, "estimate after the transfer resumes");
    assert.equal(last.mode, "PROBE_BW");
  }
});

test("[INV-6] A base round trip older than the window forces PROBE_RTT: cap 4, a 200 ms hold, then the new path's floor", () => {
  for (const windowMs of [1500, 2600]) {
    const link = makeLink(createController({ minRttWindowMs: windowMs }), 0.5, 40, { switchAt: 800, delayAfter: 70 });
    let entered = null;
    let drainedAt = null;
    let exited = null;
    let last = null;
    run(link, windowMs + 2200, (sample, l) => {
      last = sample;
      const plan = nextSendSchedule(l.ctrl, l.now);
      if (sample.mode === "PROBE_RTT") {
        if (entered === null) entered = l.now;
        assert.equal(plan.inflightCap, 4);
        assert.equal(plan.canSend, plan.inflight < 4);
        near(plan.pacingRate, sample.btlBw, 1e-9, "PROBE_RTT pacing gain is 1");
        if (drainedAt === null && sample.inflight <= 4) drainedAt = l.now;
      } else if (entered !== null && exited === null) exited = l.now;
    });
    assert.ok(entered !== null, "PROBE_RTT never started");
    assert.ok(entered >= windowMs + 41 && entered <= 842 + windowMs + 160, `PROBE_RTT began at ${entered} ms with a ${windowMs} ms window`);
    assert.ok(drainedAt !== null && exited !== null, "PROBE_RTT must drain to 4 packets and then end");
    assert.ok(exited - drainedAt >= 200 && exited - drainedAt <= 200 + 2 * 72, `held ${exited - drainedAt} ms after draining`);
    assert.equal(last.mode, "PROBE_BW");
    near(last.minRttMs, 72, 0.02, "base round trip after the reroute");
    near(last.btlBw, 0.5, 0.03, "bandwidth estimate after PROBE_RTT");
  }
});

test("[INV-7] On a 610 ms path PROBE_RTT outlasts its 200 ms hold until a packet sent at the 4-packet floor is ACKed", () => {
  for (const rtt of [610, 320, 1250]) {
    // One packet learns a base round trip 10 ms shorter than the path shows from then on.
    const ctrl = createController({ minRttWindowMs: rtt + 390 });
    const first = onPacketSent(ctrl, { now: 0 });
    assert.equal(onAckReceived(ctrl, { seq: first.seq, now: rtt - 10 }).minRttMs, rtt - 10);
    // Two packets leave before that estimate expires. On the 610 ms path they leave at 1000 and 1220 ms.
    const sentAt = rtt + 390;
    const early = onPacketSent(ctrl, { now: sentAt });
    const late = onPacketSent(ctrl, { now: sentAt + 220 });
    // The first returns (1610 ms) with the estimate expired and one packet in flight: the hold starts here.
    const holdFrom = sentAt + rtt;
    const entered = onAckReceived(ctrl, { seq: early.seq, now: holdFrom });
    assert.equal(entered.mode, "PROBE_RTT", `${rtt} ms path: an expired base round trip must start PROBE_RTT`);
    assert.equal(entered.inflight, 1);
    assert.equal(nextSendSchedule(ctrl, holdFrom).inflightCap, 4);
    // A packet sent during the hold is the first one that can time a round at the floor.
    assert.equal(nextSendSchedule(ctrl, holdFrom + 30).canSend, true);
    const probe = onPacketSent(ctrl, { now: holdFrom + 30 });
    // 220 ms into the hold (1830 ms) the timer has run out, but this ACK is for a packet sent before the hold.
    const stale = onAckReceived(ctrl, { seq: late.seq, now: holdFrom + 220 });
    assert.equal(stale.mode, "PROBE_RTT", `${rtt} ms path: an ACK for a packet sent before the hold ended PROBE_RTT after 220 ms`);
    const held = nextSendSchedule(ctrl, holdFrom + 220);
    assert.equal(held.mode, "PROBE_RTT");
    assert.equal(held.inflightCap, 4);
    // The packet sent at the floor returns one full round trip later. Timer and round are now both complete.
    const done = onAckReceived(ctrl, { seq: probe.seq, now: holdFrom + 30 + rtt });
    assert.notEqual(done.mode, "PROBE_RTT", `${rtt} ms path: PROBE_RTT must end after the hold and one full round at the floor`);
    assert.equal(done.minRttMs, rtt, "the base round trip is the one measured during the probe");
    assert.ok(nextSendSchedule(ctrl, holdFrom + 30 + rtt).inflightCap >= FLOOR_WINDOW, "the normal in-flight cap returns");
  }
});

// Small deterministic generator, so a failing draw can be replayed from the printed seed.
function makeRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Three links drawn from the seed, each checked against the test's own model of the link.
function checkDrawnLinks(seed) {
  const random = makeRandom(seed);
  for (let draw = 0; draw < 3; draw++) {
    const rate = Math.round((0.4 + 1.2 * random()) * 100) / 100;
    const delayMs = Math.round(12 / rate + 30 * random());
    const dupEvery = 2 + Math.floor(4 * random());
    const idleMs = 200 + Math.floor(400 * random());
    const baseRtt = delayMs + 1 / rate;
    const where = `link ${rate} packets/ms, ${delayMs} ms delay`;
    const link = makeLink(createController(), rate, delayMs, { dupEvery });
    const modes = ["STARTUP"];
    const phases = [];
    let last = null;
    run(link, 2000 + 12 * baseRtt, (sample, l) => {
      last = sample;
      const plan = nextSendSchedule(l.ctrl, l.now);
      assert.equal(plan.mode, sample.mode);
      assert.equal(sample.inflight, l.sent - l.acked, `${where}: in-flight equals packets sent minus packets ACKed once`);
      assert.equal(plan.inflightCap, Math.max(FLOOR_WINDOW, Math.ceil(2 * sample.btlBw * sample.minRttMs)), `${where}: in-flight cap`);
      if (sample.mode !== modes[modes.length - 1]) modes.push(sample.mode);
      if (sample.mode === "STARTUP") near(plan.pacingRate, STARTUP * sample.btlBw, 1e-9, `${where}: startup pacing`);
      if (sample.mode === "DRAIN") near(plan.pacingRate, sample.btlBw / STARTUP, 1e-9, `${where}: drain pacing`);
      if (sample.mode !== "PROBE_BW") return;
      near(plan.pacingRate, GAINS[sample.cycleIndex] * sample.btlBw, 1e-9, `${where}: pacing in phase ${sample.cycleIndex}`);
      const open = phases[phases.length - 1];
      if (!open || open.index !== sample.cycleIndex) phases.push({ index: sample.cycleIndex, from: l.now });
    });
    assert.deepEqual(modes, ["STARTUP", "DRAIN", "PROBE_BW"], where);
    near(last.btlBw, rate, 0.03, `${where}: bandwidth estimate`);
    near(last.minRttMs, baseRtt, 0.02, `${where}: base round trip`);
    assert.ok(phases.length >= 9, `${where}: expected a full gain cycle, saw ${phases.length} phases`);
    for (let i = 2; i < phases.length; i++) {
      assert.equal(phases[i].index, (phases[i - 1].index + 1) % GAINS.length, `${where}: phases advance one step at a time`);
      const lasted = phases[i].from - phases[i - 1].from;
      assert.ok(lasted >= baseRtt * 0.98 && lasted <= baseRtt * 1.3 + 2 / rate, `${where}: phase ${phases[i - 1].index} lasted ${lasted} ms on a ${baseRtt} ms path`);
    }
    // Everything is delivered, the connection sits idle, then six packets restart the transfer.
    while (link.head < link.acks.length) deliver(link);
    link.now += idleMs;
    let previous = null;
    for (let i = 0; i < 6; i++) {
      const plan = nextSendSchedule(link.ctrl, link.now);
      assert.equal(plan.canSend, true, `${where}: restart packet ${i + 1} is inside the window`);
      link.now = plan.sendAt;
      if (previous !== null) {
        assert.ok(link.now - previous >= 0.97 / (1.25 * rate), `${where}: restart packets left ${link.now - previous} ms apart after ${idleMs} ms idle`);
      }
      previous = link.now;
      send(link);
    }
  }
}

test("[INV-8] Three links drawn at run time settle on the drawn rate and base round trip with paced restarts", () => {
  const seed = crypto.randomInt(1, 0x7fffffff);
  try {
    checkDrawnLinks(seed);
  } catch (err) {
    console.log(`seed=${seed}`);
    throw new Error(`seed=${seed}: ${err.message}`, { cause: err });
  }
});
