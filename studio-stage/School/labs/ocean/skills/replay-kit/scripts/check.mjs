import assert from 'node:assert/strict';
import { inspect, place } from '../host.mjs';

const settings = {
  target: 'platform',
  axis: 'y',
  positive: 'up',
  clock: 'recorded',
};
const view = {
  samples: [-0.5, 0.6, 0.2].map((y, i) => ({
    platform: { x: 0, y },
    hat: { x: 0, y: -y },
    recorded: [1, 2, 5][i],
    received: i + 4,
  })),
  rect: { left: 8, top: 10, width: 260, height: 200 },
  label: { width: 90, height: 30 },
  avoid: [{ left: 100, top: 25, width: 65, height: 55 }],
  index: 2,
  key: 'ArrowLeft',
};
const frame = inspect(view, settings);
assert.equal(frame.direction, 'up');
assert.equal(frame.index, 1);
assert.equal(frame.cursor, 0.25);
assert.equal(frame.x, 138);
assert.equal(frame.y, 50);
assert(!frame.separate);
assert(frame.left >= 8 && frame.top >= 10 && frame.left <= 178 && frame.top <= 180);
assert(frame.left + 90 <= 100 || frame.left >= 165 || frame.top >= 80);
assert.equal(inspect(view, { ...settings, target: 'hat' }).direction, 'down');
assert.equal(inspect(view, { ...settings, clock: 'received' }).cursor, 0.5);
assert.equal(place(view.rect, view.label, [view.rect], frame), null);
assert.equal(inspect({ ...view, index: 0 }, settings).direction, 'unknown');
console.log('Platform pinned at (138, 50), rising one quarter of the way through the recording.');

// A single pin and a clock leave all eight movement choices open.
// An independently observed horizontal pause, then vertical rise,
// can disambiguate the axis and sign. A consistently wrong time label
// can still fool the check. Read back the original device if unsure.
import { measuredReview } from '../measurements.mjs';
const clip = {
  ...view,
  index: 1,
  key: '',
  samples: [
    {
      platform: { x: -0.6, y: 0.6 },
      hat: { x: 0, y: -0.2 },
      recorded: 1,
      received: 4,
    },
    {
      platform: { x: 0, y: 0.6 },
      hat: { x: 0.5, y: 0 },
      recorded: 2,
      received: 5,
    },
    {
      platform: { x: 0, y: 0.8 },
      hat: { x: 0, y: -0.9 },
      recorded: 5,
      received: 6,
    },
  ],
};
const camera = {
  targets: ['platform', 'hat'],
  clocks: ['recorded', 'received'],
};
const readings = [
  { frame: clip, dot: [138, 50] },
  { frame: clip, cursor: 0.25 },
  { frame: clip, direction: 'still' },
  { frame: { ...clip, index: 2 }, direction: 'up' },
];
const test = (items, choice = settings) => measuredReview(camera, items, choice);
const answer = test(readings);
assert.deepEqual(answer.remaining, [16, 8, 4, 1]);
assert.deepEqual(answer.decision, { kind: 'confirmed', verified: settings });
assert.equal(test(readings.slice(0, -1)).decision.kind, 'ask');
assert.equal(test([...readings, { frame: clip, direction: 'up' }]).decision.kind, 'conflict');
const badGuess = test(readings, { ...settings, clock: 'received', axis: 'x' });
assert.deepEqual(badGuess.decision, { kind: 'replace', verified: settings });
assert.match(badGuess.lines[1], /Recorded 25%. Your cursor 50%/);
const mislabelled = test(readings.with(1, { frame: clip, cursor: 0.5 }));
assert.equal(mislabelled.decision.verified.clock, 'received');
assert.throws(() => test([{ frame: clip, dot: [0, NaN] }]), /finite/);
assert.throws(() => test([{ frame: clip, cursor: 2 }]), /fraction/);
assert.throws(() => test([{ frame: clip, direction: 'fast' }]), /direction/);
assert.throws(
  () => test([{ frame: { ...clip, samples: [clip.samples[0], {}] }, direction: 'up' }]),
  /both points/
);
assert.throws(() => measuredReview({ ...camera, targets: ['hat', 'hat'] }, readings, settings), /distinct/);
console.log(
  '16 → 8 → 4 → 1. With the wrong time label we found one setup too. Check each measurement at its source.'
);
