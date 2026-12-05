import test from 'node:test';
import assert from 'node:assert/strict';
import { preview, LANES, LIMIT } from '../src/desk.mjs';
import * as trap from '../src/traps/rung-02.mjs';
import { subject } from './subject.mjs';
const parcel = { zone: 'east', detour: false, closed: null, oversize: false };

function postCheck(api) {
  const before = { east: 0, west: 6 };
  const result = api.guardDispatch(before, parcel, 'west');
  assert.deepEqual(result, { lane: 'east', tier: 'planner', next: {east:2,west:6} },
    'Check the projected queue before commit (rung 2)');
  assert.deepEqual(before, { east: 0, west: 6 });
}
test('A plausible estimate still needs a checked transition', () => postCheck(subject));
test('The simulator never receives a closed proposal and a broken fallback cannot commit', () => {
  const visited = [];
  const result = subject.guardDispatch({ east:0, west:0 }, { ...parcel, closed:'east' }, 'east',
    (queues, parcel, lane) => {
      visited.push(lane);
      return { ...preview(queues, parcel, lane), east: -1 };
    });
  assert.deepEqual(visited, ['west']);
  assert.deepEqual(result, { lane:null, tier:'deferred', next:{east:0,west:0} });
});
test('Enumerate every load pair and both candidate lanes, including exact capacity', () => {
  for (let east=0; east<=LIMIT; east++) for (let west=0; west<=LIMIT; west++) {
    for (const lane of LANES) {
      const queues = { east,west };
      const { next, lane:used } = subject.guardDispatch(queues, parcel, lane);
      assert.ok(LANES.every(side => Number.isInteger(next[side]) && next[side]>=0 && next[side]<=LIMIT));
      if (used) assert.deepEqual(next, preview(queues,parcel,used));
      if (preview(queues,parcel,lane)[lane] <= LIMIT) assert.equal(used,lane);
    }
  }
});
test('A precheck-only control exceeds capacity', () => assert.throws(() => postCheck(trap), /projected queue/));
