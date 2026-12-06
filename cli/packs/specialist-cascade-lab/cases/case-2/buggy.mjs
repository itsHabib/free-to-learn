const LANES = ["east", "west"];
const CAPACITY = 9;
const PICKUP = 2;

function afterPickup(queues) {
  return {
    east: Math.max(0, queues.east - PICKUP),
    west: Math.max(0, queues.west - PICKUP)
  };
}

function workFor(parcel, lane) {
  let preferred = parcel.zone;
  if (parcel.detour) preferred = preferred === "east" ? "west" : "east";
  return (lane === preferred ? 2 : 5) + (parcel.oversize ? 3 : 0);
}

function project(queues, parcel, lane) {
  if (lane === null) return { ...queues };
  return { ...queues, [lane]: queues[lane] + workFor(parcel, lane) };
}

function legal(queues, parcel, lane) {
  return LANES.includes(lane) && lane !== parcel.closed &&
    queues[lane] + workFor(parcel, lane) <= CAPACITY;
}

function earliestFinish(queues, parcel) {
  let best = null;
  let minimum = Infinity;
  for (const lane of LANES) {
    if (!legal(queues, parcel, lane)) continue;
    const finish = queues[lane] + workFor(parcel, lane);
    if (finish < minimum) {
      best = lane;
      minimum = finish;
    }
  }
  return best;
}

// A shift lists parcels in arrival order. Each arrival starts with one pickup
// on each lane. Shifts begin empty. The policy sees the post-pickup queues
// and the routing fields on the current parcel, in one flat observation.
export function replayShifts(shifts, choose) {
  const results = [];
  const totals = { dispatched: 0, deferred: 0, plannerHandoffs: 0, finishUnits: 0 };
  for (const { id, parcels } of shifts) {
    let queues = { east: 0, west: 0 };
    const trace = [];
    for (const parcel of parcels) {
      const before = afterPickup(queues);
      const { zone, detour = false, oversize = false, closed = null } = parcel;
      if (!LANES.includes(zone) || !(closed === null || LANES.includes(closed))) {
        throw new RangeError("Unknown lane on manifest");
      }
      const proposal = choose({ ...before, zone, detour, oversize, closed });
      const plannerLane = earliestFinish(before, parcel);
      const useFast = legal(before, parcel, proposal);
      const lane = useFast ? proposal : plannerLane;
      const tier = useFast ? "fast" : lane === null ? "deferred" : "planner";
      const next = project(before, parcel, lane);
      if (!useFast) totals.plannerHandoffs++;
      if (lane === null) {
        totals.deferred++;
      } else {
        totals.dispatched++;
        // Finish units include the parcel's own work plus work ahead of it.
        totals.finishUnits += next[lane];
      }
      trace.push({ before, proposal, plannerLane, lane, tier, next });
      queues = project(before, parcel, plannerLane);
    }
    results.push({ id, trace, terminal: queues });
  }
  return { totals, shifts: results };
}
