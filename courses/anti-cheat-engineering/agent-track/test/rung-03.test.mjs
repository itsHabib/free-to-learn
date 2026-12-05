import test from 'node:test';
import assert from 'node:assert/strict';
import { implementation } from './implementation.mjs';
const { snapshot } = await implementation('03');
const eye = { x: 0, y: 0 };
const wall = { left: 4, right: 5, bottom: -1, top: 1 };
const rival = (id, x, y) => ({ id, x, y, inventory: 'server-private' });

test('the complete serialized message is identical when only a hidden rival changes', () => {
  const visible = rival('visible', 3, 0);
  const baseline = JSON.stringify(snapshot(eye, [visible], [wall]));
  for (const hidden of [rival('first', 9, 0), rival('second', 100, 2)]) {
    assert.equal(JSON.stringify(snapshot(eye, [hidden, visible], [wall])), baseline);
  }
  assert.deepEqual(JSON.parse(baseline), { rivals: [{ id: 'visible', x: 3, y: 0 }] });
});

test('closed edges block sight, a near miss and a wall beyond the rival do not', () => {
  const view = snapshot(eye, [rival('edge', 8, 2), rival('above', 8, 3), rival('before', 2, 0)], [wall]);
  assert.deepEqual(view.rivals.map(r => r.id), ['above', 'before']);
});

test('vertical sight, viewpoint inside a wall and invalid walls', () => {
  const north = rival('north', 0, 10);
  assert.deepEqual(snapshot(eye, [north], [{ left: -2, right: 2, bottom: 3, top: 4 }]), { rivals: [] });
  assert.deepEqual(snapshot(eye, [north], [{ left: 0, right: 2, bottom: 0, top: 4 }]), { rivals: [] });
  assert.throws(() => snapshot(eye, [north], [{ ...wall, left: 7 }]), RangeError);
});
