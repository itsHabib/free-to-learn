const LANES = ["east", "west"];
const CAPACITY = 9;
const MIN_WORK = 2;

function validLoad(units) {
  return Number.isSafeInteger(units) && units >= 0 && units <= CAPACITY;
}

// Every dispatch starts from a stable pair of queue readings.
// A label names the preferred lane. A detour reverses that preference.
function validate(queues, parcel) {
  if (!LANES.every(lane => validLoad(queues[lane]))) {
    throw new RangeError("Expected whole queue loads from 0 to 9");
  }
  if (!LANES.includes(parcel.zone) || !(parcel.closed == null || LANES.includes(parcel.closed))) {
    throw new RangeError("Unknown lane on manifest");
  }
}

export function forecast(queues, parcel, lane) {
  const preferred = parcel.detour ? LANES.find(other => other !== parcel.zone) : parcel.zone;
  const work = (lane === preferred ? MIN_WORK : 5) + (parcel.oversize ? 3 : 0);
  return { ...queues, [lane]: queues[lane] + work };
}

function canAttempt(queues, parcel, lane) {
  return LANES.includes(lane) && lane !== parcel.closed && queues[lane] + MIN_WORK <= CAPACITY;
}

// Choose the open lane with the earliest forecast finish. Ties go east.
function plannerLane(queues, parcel) {
  let best = null;
  let bestFinish = Infinity;
  for (const lane of LANES) {
    if (!canAttempt(queues, parcel, lane)) continue;
    const finish = forecast(queues, parcel, lane)[lane];
    if (finish <= CAPACITY && finish < bestFinish) {
      best = lane;
      bestFinish = finish;
    }
  }
  return best;
}

// A scale may revise the estimate. Its result is a proposed pair of queue
// readings. A ticket authorizes one move, on exactly one lane.
function checkedProjection(queues, parcel, lane, weigh) {
  if (!canAttempt(queues, parcel, lane)) return null;
  const next = weigh({ ...queues }, { ...parcel }, lane);
  const other = lane === "east" ? "west" : "east";
  if (!next || !validLoad(next[lane]) || next[lane] < queues[lane] + MIN_WORK) return null;
  if (next[other] !== queues[other]) return null;
  return { east: next.east, west: next.west };
}

// A null proposal requests the planner. On deferral both queues keep their load.
export function issueTicket(queues, parcel, proposal, weigh = forecast) {
  validate(queues, parcel);
  const fast = checkedProjection(queues, parcel, proposal, weigh);
  if (fast) return { tier: "fast", lane: proposal, next: fast };

  const lane = plannerLane(queues, parcel);
  if (lane !== null) {
    const next = weigh({ ...queues }, { ...parcel }, lane);
    return { tier: "planner", lane, next };
  }
  return { tier: "deferred", lane: null, next: { ...queues } };
}
