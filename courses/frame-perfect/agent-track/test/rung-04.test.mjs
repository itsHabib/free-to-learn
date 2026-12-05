// Rung 4: time sync. Averaged rift, threshold of half a round trip, at most
// one tick of stall, and no stall from a spike.
import assert from 'node:assert/strict';
import { runChecks, rng } from './harness.mjs';

const RTT = 100; // ms; half of it is 3 frames at 60 frames a second

// Feed one sample whose rift is exactly `rift` frames.
function feed(ts, frame, rift, rtt = RTT) {
  const half = Math.ceil(rtt / 2 / (1000 / 60));
  ts.sample({ localFrame: frame, remoteFrame: frame - half - rift, remoteAdvantage: -rift, rttMs: rtt });
  const r = ts.recommend();
  assert.ok(r === 0 || r === 1, `frame ${frame}: recommended ${r} ticks; the most is 1`);
  return r;
}

function countStalls(ts, rifts) {
  return rifts.reduce((n, rift, f) => n + feed(ts, f, rift), 0);
}

const checks = {
  'half a round trip and frame advantage are whole frames': (m) => {
    assert.equal(m.halfRttFrames(100), 3);
    assert.equal(m.halfRttFrames(0), 0);
    assert.equal(m.halfRttFrames(34), 2);
    assert.equal(m.frameAdvantage(100, 95, 100), 2);
    assert.equal(m.frameAdvantage(100, 99, 0), 1);
  },

  'rift is half the difference of the two advantages': (m) => {
    const ts = new m.TimeSync({ window: 4 });
    const got = ts.sample({ localFrame: 50, remoteFrame: 40, remoteAdvantage: -3, rttMs: 100 });
    assert.equal(got.localAdvantage, 7);
    assert.equal(got.rift, 5);
  },

  'no stall before the window is full': (m) => {
    const ts = new m.TimeSync({ window: 30 });
    for (let f = 0; f < 29; f++) assert.equal(feed(ts, f, 10), 0, `frame ${f}`);
  },

  'a single spike sample never stalls': (m) => {
    const ts = new m.TimeSync({ window: 30 });
    const rifts = Array.from({ length: 300 }, (_, f) => (f === 150 ? 20 : 0));
    assert.equal(countStalls(ts, rifts), 0);
  },

  'a six-frame lag burst never stalls': (m) => {
    const ts = new m.TimeSync({ window: 30 });
    const rifts = Array.from({ length: 300 }, (_, f) => (f >= 120 && f < 126 ? 8 : 0));
    assert.equal(countStalls(ts, rifts), 0);
  },

  'a jittery but balanced link never stalls in 3000 frames': (m) => {
    const rand = rng(404);
    const ts = new m.TimeSync({ window: 30 });
    const rifts = Array.from({ length: 3000 }, () => {
      if (rand() < 0.02) return 6 + Math.floor(rand() * 10);
      return Math.floor(rand() * 5) - 2;
    });
    assert.equal(countStalls(ts, rifts), 0);
  },

  'a sustained lead stalls, one tick at a time, at most once a window': (m) => {
    const ts = new m.TimeSync({ window: 30 });
    const stalls = [];
    for (let f = 0; f < 300; f++) if (feed(ts, f, 6)) stalls.push(f);
    assert.ok(stalls.length >= 1, 'a steady 6-frame rift above a 3-frame threshold must stall');
    assert.ok(stalls.length <= 10, `stalled ${stalls.length} times in 300 frames`);
    for (let i = 1; i < stalls.length; i++) assert.ok(stalls[i] - stalls[i - 1] >= 30, 'two stalls inside one window');
  },

  'the threshold is strict and follows the round trip': (m) => {
    const level = new m.TimeSync({ window: 10 });
    assert.equal(countStalls(level, Array(50).fill(3)), 0, 'an average equal to half the round trip is not a stall');
    const slow = new m.TimeSync({ window: 10 });
    let n = 0;
    for (let f = 0; f < 50; f++) n += feed(slow, f, 6, 300);
    assert.equal(n, 0, 'with a 300 ms round trip the threshold is 9 frames');
  },
};

await runChecks('rung-04', 'timesync.mjs', checks, [
  'a single spike sample never stalls',
  'a six-frame lag burst never stalls',
  'a jittery but balanced link never stalls in 3000 frames',
]);
