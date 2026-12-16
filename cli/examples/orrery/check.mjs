import assert from 'node:assert/strict';
import './optics.js';

const { layout, observe, cover, project } = globalThis.Optics;
const screen = layout(810, 450);
const behind = observe(0, 0, screen);
const side = observe(0, Math.PI / 2, screen);
const near = observe(0, Math.PI, screen);
assert.deepEqual([behind.hidden, side.hidden, near.hidden], [true, false, false]);
assert.equal(side.front, null);
assert.equal(behind.point.z.toFixed(2), '-2.10');
assert.equal(behind.front.toFixed(2), '0.85');
assert.equal(near.point.z.toFixed(2), '2.10');
assert.deepEqual(near.world, behind.world);

// A pair that fools any check based only on the position on screen.
const pair = [
  { x: 0, y: 0, z: -2 },
  { x: 0, y: 0, z: 2 },
];
assert.deepEqual(project(pair[0], screen), project(pair[1], screen));
assert.deepEqual(
  pair.map((p) => cover(p).hidden),
  [true, false]
);

const small = observe(0, Math.PI / 2, layout(270, 150));
assert.equal(small.pixel.x * 3, side.pixel.x);
assert.equal(small.hidden, side.hidden);
console.log('0° hidden · 90° clear · 180° in front. One world point, three views.');
