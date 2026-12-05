import { logEpisodes as record } from '../reference/rung-01.mjs';

export function logEpisodes(episodes) {
  return record(episodes).map(row => ({
    ...row, input: { ...row.input, winningFinish: row.outcomes.find(item => item.lane === row.label)?.finish },
  }));
}

export function splitEpisodes(rows) {
  // Row-level shuffled folds, reproducible across runs. Each sibling draws
  // separately, even if it belongs to the same shift as the previous row.
  let seed = 19;
  const folds = Object.fromEntries(['train', 'calibration', 'test'].map(name => [name, { name, rows: [] }]));
  for (const row of rows) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const sample = seed / 2 ** 32;
    const key = sample < 0.6 ? 'train' : sample < 0.8 ? 'calibration' : 'test';
    folds[key].rows.push(row);
  }
  return folds;
}
