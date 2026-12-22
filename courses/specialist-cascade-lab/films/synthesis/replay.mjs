import { fitSpecialist, makeEpisodes, preview } from '../../agent-track/src/desk.mjs';
import { calibrate, decide, fitBaselines, guardDispatch, logEpisodes, replay, splitEpisodes } from '../../agent-track/src/reference/index.mjs';

const episodes = makeEpisodes();
const folds = splitEpisodes(logEpisodes(episodes));
const score = fitSpecialist(folds.train);
const settings = calibrate(folds.calibration, score);
const testIds = new Set(folds.test.rows.map(row => row.episodeId));
const sealed = episodes.filter(episode => testIds.has(episode.episodeId));
const policies = { ...fitBaselines(folds.train), specialist: input => decide(score(input), settings) };
const results = {};
for (const [name, policy] of Object.entries(policies)) {
  const { dispatched, totalWait, shifts } = replay(sealed, policy, guardDispatch);
  results[name] = { dispatched, totalWait, trace: shifts[0].trace.slice(0, 5) };
}
const parcel = { zone: 'east', detour: false, closed: null, oversize: false };
const queues = { east: 8, west: 0 };
console.log(JSON.stringify({
  results,
  shifts: Object.fromEntries(Object.entries(folds).map(([name, fold]) =>
    [name, new Set(fold.rows.map(row => row.episodeId)).size])),
  guard: { before: queues.east, projected: preview(queues, parcel, 'east').east,
    ...guardDispatch(queues, parcel, 'east') }
}));
