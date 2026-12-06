// Each candidate proposes one reservation. The host stages a slot count
// privately. The caller commits only the reservation returned as selected.
export function chooseReservation(pool, offers, stage = offer => offer.slots) {
  const { used, limit, region, stepIndex } = pool;
  const isCount = n => Number.isSafeInteger(n) && n >= 0;
  if (![used, limit, stepIndex].every(isCount) || used > limit) {
    throw new RangeError("invalid starting pool");
  }

  const ranked = offers.filter(offer => offer.region === region);
  const seen = new Set();
  for (const offer of ranked) {
    if (!offer.id || seen.has(offer.id) || !Number.isFinite(offer.score)) {
      throw new TypeError("eligible offers need unique ids and finite scores");
    }
    if (!isCount(offer.slots) || !isCount(used + offer.slots)) {
      throw new RangeError("invalid proposed slot count");
    }
    seen.add(offer.id);
  }
  ranked.sort((a, b) => b.score - a.score);

  const rejections = [];
  for (const offer of ranked) {
    const intended = used + offer.slots;
    const stagedSlots = stage(offer);
    const observed = used + stagedSlots;
    if (!isCount(stagedSlots) || !isCount(observed)) {
      throw new RangeError("invalid staged slot count");
    }

    let origin, diff;
    if ((intended <= limit) !== (observed <= limit)) {
      origin = "HOST_APPLY_DEFECT";
      diff = { constraint_id: "STAGED_TOTAL_EQUALS_REQUEST", observed, limit: intended, step_index: stepIndex };
    } else if (observed > limit) {
      origin = "MODEL_RANKING_MISS";
      diff = { constraint_id: "POOL_CAPACITY", observed, limit, step_index: stepIndex };
    } else {
      const trainingPairs = rejections
        .filter(rejection => rejection.origin === "MODEL_RANKING_MISS")
        .map(rejection => ({ rejected: rejection.id, preferred: offer.id }));
      return { selected: offer.id, used: observed, rejections, trainingPairs };
    }
    rejections.push({ id: offer.id, origin, diff });
  }

  // An exhausted shortlist supplies no verified preference example.
  return { selected: null, used, rejections, trainingPairs: [] };
}
