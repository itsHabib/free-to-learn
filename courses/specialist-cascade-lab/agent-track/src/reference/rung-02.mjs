import { LANES, LIMIT, planner, preview } from '../desk.mjs';

function attempt(queues, parcel, lane, simulate) {
  // Precheck the published minimum cost before touching the transition.
  if (!LANES.includes(lane) || lane === parcel.closed || queues[lane] + 2 > LIMIT) return null;
  const next = simulate({ ...queues }, { ...parcel }, lane);
  const other = LANES.find(side => side !== lane);
  if (!next || !Number.isSafeInteger(next[lane]) || next[lane] < queues[lane] + 2 ||
      next[lane] > LIMIT || next[other] !== queues[other]) return null;
  return { east: next.east, west: next.west };
}

export function guardDispatch(queues, parcel, lane, simulate = preview) {
  if (LANES.some(side => !Number.isSafeInteger(queues[side]) || queues[side] < 0 || queues[side] > LIMIT)) {
    throw new Error('Invalid starting queue');
  }
  const next = attempt(queues, parcel, lane, simulate);
  if (next) return { lane, tier: 'fast', next };
  const fallback = planner(queues, parcel);
  const checked = attempt(queues, parcel, fallback, simulate);
  if (checked) return { lane: fallback, tier: 'planner', next: checked };
  return { lane: null, tier: 'deferred', next: { ...queues } };
}
