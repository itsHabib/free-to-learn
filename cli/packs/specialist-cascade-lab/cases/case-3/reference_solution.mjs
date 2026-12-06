// Each sample comes from a separate calibration split. Its margin is the gap
// between two eligible scores. An agreement is a match to the planner's label.
export function calibrateMargin(samples, maxErrorsPerHundred, minAccepted) {
  if (!Number.isInteger(maxErrorsPerHundred) || maxErrorsPerHundred < 0 ||
      maxErrorsPerHundred > 100 || !Number.isSafeInteger(minAccepted) || minAccepted < 1) {
    throw new RangeError("Invalid calibration policy");
  }
  const bins = Array.from({ length: 101 }, () => ({ count: 0, errors: 0 }));
  for (const { margin, agreed } of samples) {
    if (!Number.isInteger(margin) || margin < 0 || margin > 100 || typeof agreed !== "boolean") {
      throw new RangeError("Expected a whole score gap and a recorded agreement");
    }
    bins[margin].count++;
    if (!agreed) bins[margin].errors++;
  }
  let accepted = 0;
  let errors = 0;
  let cutoff = null;
  // A tie never authorizes a learned choice. Include each positive gap as a unit.
  for (let gap = 100; gap >= 1; gap--) {
    if (!bins[gap].count) continue;
    accepted += bins[gap].count;
    errors += bins[gap].errors;
    if (accepted >= minAccepted && errors * 100 <= maxErrorsPerHundred * accepted) {
      cutoff = gap;
    }
  }
  return cutoff;
}

function positiveWhole(value) {
  return Number.isSafeInteger(value) && value > 0;
}

// A manifest gives a certified lower bound. The actual weight arrives later.
export function preMaskCandidates(lanes, minimum) {
  if (!positiveWhole(minimum)) throw new RangeError("Invalid minimum load");
  return lanes.filter(lane => lane.open === true && Number.isSafeInteger(lane.free) &&
    lane.free >= minimum).map(lane => lane.id);
}

// A caller supplies current eligibility, a score dictionary, and a frozen cutoff.
export function routeCascadeDecision(eligible, scores, cutoff) {
  if (eligible.length === 0) return { tier: "hold", lane: null };
  if (eligible.length === 1) return { tier: "forced", lane: eligible[0] };
  const handoff = { tier: "cloud", lane: null };
  if (!Number.isInteger(cutoff) || cutoff < 1 || cutoff > 100) return handoff;
  if (scores === null || typeof scores !== "object") return handoff;
  for (const id of eligible) {
    if (!Object.hasOwn(scores, id) || !Number.isInteger(scores[id]) ||
        scores[id] < 0 || scores[id] > 100) return handoff;
  }
  const ranked = [...eligible].sort((a, b) => scores[b] - scores[a]);
  const gap = scores[ranked[0]] - scores[ranked[1]];
  return gap >= cutoff ? { tier: "local", lane: ranked[0] } : handoff;
}

function commit(lanes, eligible, id, parcel) {
  if (!eligible.includes(id)) return false;
  const lane = lanes.find(candidate => candidate.id === id);
  if (!lane.open || !positiveWhole(parcel.measured) || parcel.measured < parcel.minimum ||
      lane.free < parcel.measured) return false;
  lane.free -= parcel.measured;
  return true;
}

// One call to this synchronous entry point owns one batch and its allowance.
// The planner receives a parcel id and a list of lanes it can propose.
export function verifyAndBudgetBatch(initial, parcels, cutoff, allowance, planner) {
  if (!Number.isSafeInteger(allowance) || allowance < 0) throw new RangeError("Invalid call allowance");
  const lanes = initial.map(lane => ({ ...lane }));
  if (new Set(lanes.map(lane => lane.id)).size !== lanes.length ||
      lanes.some(lane => typeof lane.id !== "string" || !lane.id || typeof lane.open !== "boolean" ||
        !Number.isSafeInteger(lane.free) || lane.free < 0)) throw new RangeError("Invalid lanes");
  const tickets = [];
  let calls = 0;
  for (const parcel of parcels) {
    const eligible = preMaskCandidates(lanes, parcel.minimum);
    const proposal = routeCascadeDecision(eligible, parcel.scores, cutoff);
    if (proposal.lane !== null && commit(lanes, eligible, proposal.lane, parcel)) {
      tickets.push({ id: parcel.id, ...proposal });
      continue;
    }
    const remaining = eligible.filter(id => id !== proposal.lane);
    if (remaining.length && calls < allowance) {
      calls++;
      let answer;
      try {
        answer = planner(parcel.id, [...remaining]);
      } catch {
        answer = null;
      }
      if (commit(lanes, remaining, answer, parcel)) {
        tickets.push({ id: parcel.id, tier: "cloud", lane: answer });
        continue;
      }
    }
    tickets.push({ id: parcel.id, tier: "hold", lane: null });
  }
  return { tickets, lanes, calls };
}
