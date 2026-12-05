import test from 'node:test';
import assert from 'node:assert/strict';
import { experiments, snapshot } from '../studio/model.js';

const statuses = (part, rule, tick) => snapshot(part, rule, tick).map(row => row.status);

test('interleaving gives the one-piece headline its own send turn', () => {
  assert.deepEqual(statuses(1, 0, 2), ['1 of 4', 'Complete']);
  assert.deepEqual(statuses(1, 1, 2), ['2 of 4', 'Queued']);
  assert.deepEqual(statuses(1, 1, 5), ['Complete', 'Complete']);
});

test('switching from a single ordered byte stream to per-file ordering releases arrived files', () => {
  assert.deepEqual(statuses(2, 0, 3), ['Missing', 'Arrived · held', 'Arrived · held']);
  assert.deepEqual(statuses(3, 0, 3), ['Missing', 'Delivered', 'Delivered']);
  assert.deepEqual(statuses(2, 1, 3), statuses(3, 0, 3));
  for (const part of [2, 3]) assert.deepEqual(statuses(part, 0, 4), ['Delivered', 'Delivered', 'Delivered']);
});

test('the first request and accepted early data have distinct setup requirements', () => {
  assert.deepEqual(statuses(4, 0, 1), ['Securing', 'Request ready']);
  assert.deepEqual(statuses(4, 0, 2), ['Request ready', 'Request ready']);
  assert.deepEqual(statuses(4, 1, 0), ['Opening', 'Early request ready']);
  assert.deepEqual(snapshot(4, 1, 0)[1].tiles, ['queued', 'saved']);
  assert.deepEqual(statuses(4, 2, 0), ['Opening', 'Wait for fresh keys']);
  assert.deepEqual(statuses(4, 2, 1), ['Wait for fresh keys', 'Payment ready']);
  assert.deepEqual(statuses(4, 2, 2), ['Payment ready', 'Payment ready']);
  assert.deepEqual(snapshot(4, 2, 1)[1].tiles, ['ready', 'ready']);
});

test('a move to cellular shows a path check before resuming on the QUIC connection', () => {
  assert.deepEqual(statuses(5, 0, 1), ['Disconnected', 'Checking path']);
  assert.deepEqual(statuses(5, 0, 2), ['Disconnected', 'Complete']);
  assert.deepEqual(statuses(5, 1, 1), ['Downloading', 'Downloading']);
});

test('each rule editor option and slider step can render a complete board', () => {
  for (const [i, exp] of experiments.entries()) {
    assert.equal(exp.code.length, exp.modes.length);
    for (let mode = 0; mode < exp.modes.length; mode++) {
      for (let tick = 0; tick <= exp.max; tick++) {
        const rows = snapshot(i + 1, mode, tick);
        assert.deepEqual(rows.map(row => row.tiles.length), exp.sizes);
        assert.equal(rows.length, exp.labels.length);
      }
    }
  }
});
