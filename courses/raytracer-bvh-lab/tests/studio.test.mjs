import test from 'node:test';
import assert from 'node:assert/strict';
import { traceCrates, shadowPixels, splitRoom, glassSamples } from '../studio-model.js';

test('crate filtering preserves the visible surface at every selectable camera position', () => {
  for (let height = 48; height <= 204; height++) {
    const all = traceCrates(false, 'all', height);
    const boxes = traceCrates(false, 'boxes', height);
    assert.equal(boxes.nearest, all.nearest);
    assert.equal(all.tested.length, 8);
    assert.ok([0, 4].includes(boxes.tested.length));
  }
  assert.equal(traceCrates(false, 'boxes', 132).tested.length, 0);
  assert.equal(traceCrates(false, 'boxes', 80).tested.length, 4);
});

test('a normal offset clears false shadows under each available lighting direction', () => {
  for (const tilt of [-60, 0, 32, 60]) {
    const surface = shadowPixels('surface', tilt), outside = shadowPixels('outside', tilt);
    assert.equal(surface.lit, outside.lit);
    assert.ok(surface.blocked > surface.lit / 3 && surface.blocked < 2 * surface.lit / 3);
    assert.equal(outside.blocked, 0);
  }
});

test('area and midpoint splits wrap the actual props with different costs', () => {
  for (const length of [180, 260, 354, 400]) {
    const midpoint = splitRoom('middle', length), area = splitRoom('area', length);
    assert.equal(midpoint.overlap, true);
    assert.equal(area.overlap, false);
    assert.ok(area.work < midpoint.work);
    for (const {x, y, w, h} of area.props) {
      assert.ok(area.boxes.some(box => box.min.x <= x && box.min.y <= y && box.max.x >= x+w && box.max.y >= y+h));
    }
  }
});

test('front-to-back traversal prunes on a surface hit and continues through the gap', () => {
  const far = traceCrates(true, 'far', 136), near = traceCrates(true, 'near', 136);
  assert.deepEqual(far.visited, [0, 1]);
  assert.deepEqual(near.visited, [1]);
  assert.equal(far.nearest, near.nearest);
  const gap = traceCrates(true, 'near', 96);
  assert.deepEqual(gap.visited, [1, 0]);
  assert.ok(gap.nearest >= 307);
});

test('dielectric reflection changes with angle and sample variance falls at fixed angle', () => {
  const direct = glassSamples(1, 0), glancing = glassSamples(1, 84), many = glassSamples(64, 84);
  assert.ok(Math.abs(direct.reflection - 0.04) < 1e-8);
  assert.ok(glancing.reflection > 0.5);
  assert.equal(glancing.reflection, many.reflection);
  const error = result => result.tiles.reduce((sum, value) => sum+(value-result.reflection)**2, 0);
  assert.ok(error(many) < error(glancing)/20);
});
