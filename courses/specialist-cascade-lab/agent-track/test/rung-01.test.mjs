import test from 'node:test';
import assert from 'node:assert/strict';
import { makeEpisodes } from '../src/desk.mjs';
import * as trap from '../src/traps/rung-01.mjs';
import { subject } from './subject.mjs';

function auditLog(api) {
  const episodes = makeEpisodes(5);
  episodes[0].parcels[0].futureInvoice = 'a private outcome';
  const rows = api.logEpisodes(episodes);
  assert.equal(rows.length, 250, 'Record one decision per parcel');
  for (const row of rows) {
    assert.deepEqual(Object.keys(row.input).sort(), ['closed','detour','east','oversize','west','zone'],
      'Keep future results outside the inputs (rung 1)');
    assert.deepEqual(row.outcomes.map(x => x.lane).sort(), ['east','west'], 'Keep every alternative, including rejected lanes');
  }
  assert.deepEqual(rows[0].outcomes, [
    { lane: 'east', legal: true, finish: 5 }, { lane: 'west', legal: true, finish: 2 },
  ]);
  assert.equal(rows[0].label, 'west');
  assert.deepEqual([rows[0].input.east,rows[0].input.west], [0,0]);
  assert.deepEqual([rows[1].input.east,rows[1].input.west], [0,0], 'An unchosen path must not change the desk');
  const closed = api.logEpisodes([{ episodeId: 'one', parcels: [{ ...episodes[0].parcels[0], closed: 'west' }] }])[0];
  assert.equal(closed.outcomes.find(o => o.lane === 'west').legal, false);
  assert.equal(closed.label, 'east');
}

function auditSplit(api) {
  const rows = api.logEpisodes(makeEpisodes());
  const forward = api.splitEpisodes(rows);
  const reverse = api.splitEpisodes([...rows].reverse());
  const all = new Set();
  for (const name of ['train','calibration','test']) {
    assert.equal(forward[name].name, name);
    const ids = [...new Set(forward[name].rows.map(row => row.episodeId))].sort();
    assert.ok(ids.length > 0);
    for (const id of ids) {
      assert.ok(!all.has(id), 'Keep each shift in exactly one fold (rung 1)');
      all.add(id);
    }
    assert.deepEqual(ids, [...new Set(reverse[name].rows.map(row => row.episodeId))].sort(),
      'Reordering parcels must preserve which shifts belong together (rung 1)');
  }
  assert.deepEqual(Object.values(forward).map(f => f.rows.length), [450,150,150]);
  assert.equal(all.size, 15);
  const chronological = [...all].sort();
  assert.deepEqual([...all], chronological, 'Keep later whole shifts for evaluation');
  assert.deepEqual(Object.values(forward).flatMap(fold => fold.rows.map(row => row.episodeId + '/' + row.step)).sort(), [...rows].map(row => row.episodeId + '/' + row.step).sort(),
    'Carry every logged decision into its assigned fold exactly once');
  assert.throws(() => api.splitEpisodes(rows.filter(r => r.episodeId === 'shift-001')));
}

test('Snapshot the desk and measure both alternatives from that same snapshot', () => auditLog(subject));
test('Keep all siblings together, even after reordering the log', () => auditSplit(subject));
test('Controls expose a future input and split siblings', () => {
  assert.throws(() => auditLog(trap), /future results/);
  assert.throws(() => auditSplit(trap), /exactly one fold|Reordering parcels/);
});
