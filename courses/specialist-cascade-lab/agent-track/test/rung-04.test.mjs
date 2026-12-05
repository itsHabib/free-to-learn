import test from 'node:test';
import assert from 'node:assert/strict';
import * as trap from '../src/traps/rung-04.mjs';
import { makeEpisodes, fitSpecialist } from '../src/desk.mjs';
import { logEpisodes, splitEpisodes } from '../src/reference/rung-01.mjs';
import { subject } from './subject.mjs';

function compareDesk(api) {
  const folds = splitEpisodes(logEpisodes(makeEpisodes()));
  const score = fitSpecialist(folds.train);
  const policies = api.fitBaselines(folds.train);
  assert.ok(typeof policies.lookup === 'function' && typeof policies.stump === 'function',
    'Fit the lookup and stump on training shifts (rung 4)');
  const report = api.compare(folds.calibration, { ...policies, specialist:x => score(x)>0 ? 'west':'east' });
  assert.deepEqual(report.lookup, {hits:123,total:150});
  assert.deepEqual(report.stump, report.lookup);
  assert.deepEqual(report.specialist, {hits:150,total:150});
  assert.throws(() => api.compare(folds.calibration, {specialist:policies.lookup}), /baseline/);
}
test('Compare all policies on the same 150 parcels', () => compareDesk(subject));
test('A different manifest changes the learned rule of the stump', () => {
  const rows = [0,1,4,5].map(east => ({
    input:{ east,west:0,zone:'east',detour:false }, label:east<2?'west':'east',
  }));
  const { stump,lookup } = subject.fitBaselines({ name:'train',rows });
  assert.deepEqual(rows.map(r => stump(r.input)), ['west','west','east','east']);
  assert.ok(['west','east'].includes(lookup({zone:'unseen'})));
  assert.throws(() => subject.fitBaselines({ name:'test',rows }), /train/);
});
test('A random-only comparison misses both competitors', () =>
  assert.throws(() => compareDesk(trap), /lookup and stump/));
