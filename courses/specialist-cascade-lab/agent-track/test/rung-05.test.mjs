import test from 'node:test';
import assert from 'node:assert/strict';
import * as trap from '../src/traps/rung-05.mjs';
import { subject } from './subject.mjs';
import { makeEpisodes, fitSpecialist } from '../src/desk.mjs';
import { logEpisodes, splitEpisodes, calibrate, decide, fitBaselines } from '../src/reference/index.mjs';
const parcel = {zone:'east',detour:false,closed:null,oversize:false};
function auditFeedback(api) {
  const observed = [];
  const choose = input => { observed.push(input.west); return input.west>0 ? 'east' : 'west'; };
  const shifts = [{episodeId:'shift-001',parcels:[parcel,parcel,parcel]}, {episodeId:'shift-002',parcels:[parcel]}];
  const result = api.replay(shifts,choose);
  assert.deepEqual(observed,[0,3,1,0], 'Feed the dispatched parcel into the next decision and reset at each shift (rung 5)');
  assert.deepEqual(result.shifts[0].terminal,{east:2,west:1});
  assert.equal(result.totalWait,14);
  assert.equal(result.dispatched,4);
  assert.equal(result.mistaken,2);
}
test('After a wrong move, the next parcel sees the queue it actually inherits', () => auditFeedback(subject));
test('Escalations and deferrals both reach the final report', () => {
  const risky = { ...parcel, oversize:true, closed:'west' };
  const result = subject.replay([{episodeId:'rush',parcels:Array(5).fill(risky)}], () => null);
  assert.equal(result.plannerCalls, 5);
  assert.ok(result.deferred > 0);
  assert.equal(result.deferred + result.dispatched,5);
});
test('Frozen policies see identical sealed manifests and pay for their own queues', () => {
  const shifts = makeEpisodes();
  const folds = splitEpisodes(logEpisodes(shifts));
  const score = fitSpecialist(folds.train);
  const params = calibrate(folds.calibration,score);
  const { lookup,stump } = fitBaselines(folds.train);
  const sealedIds = new Set(folds.test.rows.map(row => row.episodeId));
  const sealed = shifts.filter(s => sealedIds.has(s.episodeId));
  const original = structuredClone(sealed);
  const results = [lookup,stump,x => decide(score(x),params)].map(choose => subject.replay(sealed,choose));
  assert.deepEqual(results.map(r => r.totalWait),[406,406,300]);
  assert.deepEqual(results.map(r => r.dispatched),[150,150,150]);
  assert.deepEqual(sealed,original);
});
test('Replacing the next queue with a teacher snapshot hides drift', () =>
  assert.throws(() => auditFeedback(trap), /next decision/));
