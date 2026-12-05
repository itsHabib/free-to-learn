import { advance, candidates, emptyDesk, observe, planner, preview } from '../desk.mjs';

export function logEpisodes(episodes) {
  const rows = [];
  for (const { episodeId, parcels } of episodes) {
    let queues = emptyDesk();
    for (const [step, parcel] of parcels.entries()) {
      queues = advance(queues);
      const input = observe(queues, parcel);
      const outcomes = candidates(queues, parcel);
      const label = planner(queues, parcel);
      rows.push({ episodeId, step, input, outcomes, label });
      if (label !== null) queues = preview(queues, parcel, label);
    }
  }
  return rows;
}

export function splitEpisodes(rows) {
  // Shift IDs are chronological and zero-padded in this manifest.
  const ids = [...new Set(rows.map(row => row.episodeId))].sort();
  if (ids.length < 3) throw new Error('Three separate shifts required');
  const trainEnd = Math.max(1, Math.floor(ids.length * 0.6));
  const calEnd = Math.min(ids.length - 1, Math.max(trainEnd + 1, Math.floor(ids.length * 0.8)));
  const buckets = [ids.slice(0, trainEnd), ids.slice(trainEnd, calEnd), ids.slice(calEnd)];
  const folds = {};
  ['train', 'calibration', 'test'].forEach((name, i) => {
    const members = new Set(buckets[i]);
    folds[name] = { name, rows: rows.filter(row => members.has(row.episodeId)) };
  });
  return folds;
}
