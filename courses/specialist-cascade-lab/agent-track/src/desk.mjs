// A tick is one pickup interval. Both lanes clear two work units per tick.
export const LANES = ['east', 'west'];
export const LIMIT = 9;
export const emptyDesk = () => ({ east: 0, west: 0 });

export function advance(queues) {
  return Object.fromEntries(LANES.map(lane => [lane, Math.max(0, queues[lane] - 2)]));
}

export function makeEpisodes(count = 15) {
  return Array.from({ length: count }, (_, episode) => ({
    episodeId: `shift-${String(episode + 1).padStart(3, '0')}`,
    parcels: Array.from({ length: 50 }, (_, index) => {
      // 17 is coprime to 50: every shift visits each manifest position once.
      const position = (17 * index + 7 * episode) % 50;
      return {
        zone: (index + episode) % 2 ? 'west' : 'east',
        detour: position < 9,
        closed: null,
        oversize: false,
      };
    }),
  }));
}

// Only the fields listed here were visible at dispatch time.
export function observe(queues, parcel) {
  return { east: queues.east, west: queues.west, zone: parcel.zone,
    detour: parcel.detour, closed: parcel.closed, oversize: parcel.oversize };
}

export function preview(queues, parcel, lane) {
  if (!LANES.includes(lane)) throw new Error('Unknown dispatch lane');
  const preferred = parcel.detour ? LANES.find(side => side !== parcel.zone) : parcel.zone;
  const work = (lane === preferred ? 2 : 5) + (parcel.oversize ? 3 : 0);
  return { ...queues, [lane]: queues[lane] + work };
}

export function candidates(queues, parcel) {
  return LANES.map(lane => {
    const next = preview(queues, parcel, lane);
    return { lane, legal: lane !== parcel.closed && next[lane] <= LIMIT,
      finish: next[lane] };
  });
}

export function planner(queues, parcel) {
  const options = candidates(queues, parcel).filter(item => item.legal);
  options.sort((a, b) => a.finish - b.finish);
  return options[0]?.lane ?? null;
}

// A tiny fitted classifier. The crossed feature lets it learn a detour can
// send each zone in a different direction. Labels never enter features.
function vector(x) {
  const zone = x.zone === 'west' ? 1 : -1;
  const detour = x.detour ? 1 : 0;
  return [1, zone, detour, zone * detour, (x.east - x.west) / LIMIT];
}

export function dispatchTrainingRows(train) {
  if (train.name !== 'train') throw new Error('Expected training rows');
  const rows = train.rows.filter(row => row.label !== null);
  if (!rows.length || rows.some(row => !LANES.includes(row.label))) throw new Error('Expected dispatch labels');
  return rows;
}

export function fitSpecialist(train) {
  const rows = dispatchTrainingRows(train);
  const weights = Array(5).fill(0);
  for (let epoch = 0; epoch < 20; epoch++) {
    for (const { input, label } of rows) {
      const features = vector(input);
      const score = features.reduce((total, f, i) => total + f * weights[i], 0);
      const residual = Number(label === 'west') - 1 / (1 + Math.exp(-score));
      features.forEach((f, i) => { weights[i] += 0.04 * residual * f; });
    }
  }
  return input => vector(input).reduce((total, f, i) => total + weights[i] * f, 0);
}
