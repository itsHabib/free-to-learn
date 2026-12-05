import test from 'node:test';
import assert from 'node:assert/strict';
import * as trap from '../src/traps/rung-03.mjs';
import { subject } from './subject.mjs';
const fold = { name:'calibration', rows: [
  [8,'west'],[-8,'east'],[1,'west'],[1,'east'],
].map(([s,label]) => ({ input:{s}, label })) };
const score = x => x.s;
function protectTest(api) {
  assert.throws(() => api.calibrate({ ...fold, name:'test' }, score), /calibration/,
    'Keep both fitted settings off the test fold (rung 3)');
}
test('Temperature minimizes calibration log loss and the cutoff keeps ties together', () => {
  const params = subject.calibrate(fold, score, 0);
  const losses = [0.25,0.5,1,2,4,8].map(t => fold.rows.reduce((sum,row) => {
    const pWest = 1 / (1 + Math.exp(-score(row.input)/t));
    return sum - Math.log(row.label === 'west' ? pWest : 1-pWest);
  },0));
  assert.equal(params.temperature, [0.25,0.5,1,2,4,8][losses.indexOf(Math.min(...losses))]);
  assert.deepEqual(subject.measureRisk(fold.rows, x => subject.decide(score(x),params)),
    { total:4, accepted:2, wrong:0, coverage:0.5, risk:0 });
  const relaxed = subject.calibrate(fold,score,0.25);
  assert.equal(subject.measureRisk(fold.rows,x => subject.decide(score(x),relaxed)).accepted,4);
});
test('When every prediction fails the only allowed action is escalation', () => {
  const bad = { name:'calibration', rows:[{input:{s:1000}, label:'east'}] };
  const params = subject.calibrate(bad,score,0);
  assert.equal(subject.decide(1000,params),null);
  assert.equal(subject.decide(NaN,params),null);
  assert.deepEqual(subject.measureRisk(bad.rows, () => null), {total:1,accepted:0,wrong:0,coverage:0,risk:null});
});
test('Test data cannot fit a router', () => protectTest(subject));
test('A permissive fit adapter exposes test-label tuning', () =>
  assert.throws(() => protectTest(trap), /off the test fold/));
