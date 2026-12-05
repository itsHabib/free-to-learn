import { fitSpecialist, makeEpisodes } from './src/desk.mjs';
const implementation = process.argv[2] ?? 'learner';
if (!['learner', 'reference'].includes(implementation)) throw new Error('Choose learner or reference');
const track = await import(implementation === 'reference' ? './src/reference/index.mjs' : './src/learner.mjs');

const episodes = makeEpisodes();
const folds = track.splitEpisodes(track.logEpisodes(episodes));
const used = new Set();
for (const name of ['train', 'calibration', 'test']) {
  const ids = new Set(folds[name].rows.map(row => row.episodeId));
  if (!ids.size) throw new Error(`Empty shift fold: ${name}`);
  for (const id of ids) {
    if (used.has(id)) throw new Error(`Shift ${id} occurs in more than one fold. See rung 1.`);
    used.add(id);
  }
}
const sealedIds = new Set(folds.test.rows.map(row => row.episodeId));
const score = fitSpecialist(folds.train);
const settings = track.calibrate(folds.calibration, score);
const specialist = input => track.decide(score(input), settings);
const policies = { ...track.fitBaselines(folds.train), specialist };
console.log('Calibration (accepted risk is measured on this sample)', settings,
  track.measureRisk(folds.calibration.rows, specialist));
console.log('Calibration dispatches matching the recorded planner', track.compare(folds.calibration, policies));
const sealed = episodes.filter(ep => sealedIds.has(ep.episodeId));
for (const [name, choose] of Object.entries(policies)) {
  const { shifts, ...metrics } = track.replay(sealed, choose, track.guardDispatch);
  const first = shifts[0]?.trace.find(step => step.input.east + step.input.west > 0);
  console.log(name, metrics, 'first queued parcel', first ?? 'none');
}
