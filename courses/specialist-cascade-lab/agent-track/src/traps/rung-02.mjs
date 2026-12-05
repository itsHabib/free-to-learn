import { LANES, LIMIT, planner, preview } from '../desk.mjs';

export function guardDispatch(queues, parcel, proposal, simulate = preview) {
  const accept = LANES.includes(proposal) && proposal !== parcel.closed && queues[proposal] + 2 <= LIMIT;
  const lane = accept ? proposal : planner(queues, parcel);
  if (!lane) return { lane: null, tier: 'deferred', next: { ...queues } };
  return { lane, tier: accept ? 'fast' : 'planner', next: simulate(queues, parcel, lane) };
}
