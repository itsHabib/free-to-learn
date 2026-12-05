import { dispatchTrainingRows } from '../desk.mjs';

function majority(rows) {
  const west = rows.filter(row => row.label === 'west').length;
  return west > rows.length / 2 ? 'west' : 'east';
}

export function fitBaselines(train) {
  const training = dispatchTrainingRows(train);
  const fallback = majority(training);
  const byZone = new Map();
  for (const zone of new Set(training.map(row => row.input.zone))) {
    byZone.set(zone, majority(training.filter(row => row.input.zone === zone)));
  }
  const lookup = x => byZone.get(x.zone) ?? fallback;
  // The stump fits one question and a majority dispatch for each answer.
  const features = [x => Number(x.zone === 'west'), x => Number(x.detour), x => x.east, x => x.west];
  let stump = () => fallback;
  let best = stumpErrors(training, stump);
  for (const feature of features) {
    const values = [...new Set(training.map(row => feature(row.input)))].sort((a,b) => a-b);
    for (const split of values.slice(0,-1)) {
      const left = training.filter(row => feature(row.input) <= split);
      const right = training.filter(row => feature(row.input) > split);
      const lanes = [majority(left), majority(right)];
      const choose = x => lanes[Number(feature(x) > split)];
      const errors = stumpErrors(training, choose);
      if (errors < best) { best = errors; stump = choose; }
    }
  }
  return { lookup, stump };
}

function stumpErrors(rows, choose) {
  return rows.filter(row => choose(row.input) !== row.label).length;
}

export function compare(fold, policies) {
  for (const name of ['lookup','stump','specialist']) {
    if (typeof policies[name] !== 'function') throw new Error(`Missing baseline or specialist: ${name}`);
  }
  return Object.fromEntries(Object.entries(policies).map(([name, choose]) => {
    const hits = fold.rows.filter(row => choose(row.input) === row.label).length;
    return [name, { hits, total: fold.rows.length }];
  }));
}
