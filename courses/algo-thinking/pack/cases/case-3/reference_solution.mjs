// Case 3 Capstone Reference Solution: Budgeted Memoized DAG Scheduler + 1-Minimal Counterexample Shrinker.
// Pure self-contained ESM (zero external imports).

function compareIndexLists(a, b) {
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i++) {
    if (a[i] !== b[i]) return a[i] - b[i];
  }
  return a.length - b.length;
}

export function planIncidentSchedule(budget, items) {
  if (!Number.isInteger(budget) || budget < 0) {
    throw new RangeError("budget must be a non-negative integer");
  }
  if (
    !Array.isArray(items) ||
    !items.every((it) => it && Number.isInteger(it.cost) && it.cost >= 1 && Number.isInteger(it.gain) && it.gain >= 1)
  ) {
    throw new RangeError("items must have integer cost >= 1 and gain >= 1");
  }

  const memo = new Map();

  function solve(idx, rem) {
    const stateKey = `${idx}|${rem}`;
    if (memo.has(stateKey)) return memo.get(stateKey);
    if (idx === items.length) {
      const base = { gain: 0, pick: [] };
      memo.set(stateKey, base);
      return base;
    }

    const skip = solve(idx + 1, rem);
    let best = { gain: skip.gain, pick: skip.pick };

    if (items[idx].cost <= rem) {
      const sub = solve(idx + 1, rem - items[idx].cost);
      const take = { gain: items[idx].gain + sub.gain, pick: [idx, ...sub.pick] };
      if (
        take.gain > best.gain ||
        (take.gain === best.gain && compareIndexLists(take.pick, best.pick) < 0)
      ) {
        best = take;
      }
    }

    memo.set(stateKey, best);
    return best;
  }

  const ans = solve(0, budget);
  return {
    maxGain: ans.gain,
    chosenIndices: ans.pick,
    memoUniqueStates: memo.size,
  };
}

export function shrinkFailingBatch(xs, failsOracle) {
  if (!Array.isArray(xs) || xs.length === 0) {
    throw new RangeError("xs must be a non-empty array");
  }
  if (typeof failsOracle !== "function") {
    throw new TypeError("failsOracle must be a function");
  }

  if (!failsOracle(xs)) {
    return { triggersOriginal: false, shrunk: null, isOneMinimal: false };
  }

  let cur = [...xs];
  let progress = true;
  while (progress && cur.length > 1) {
    progress = false;
    for (let i = 0; i < cur.length; i++) {
      const cand = cur.filter((_, idx) => idx !== i);
      if (failsOracle(cand)) {
        cur = cand;
        progress = true;
        break;
      }
    }
  }

  const isOneMinimal =
    cur.length === 1 ||
    cur.every((_, idx) => !failsOracle(cur.filter((__, j) => j !== idx)));

  return {
    triggersOriginal: true,
    shrunk: cur,
    isOneMinimal,
  };
}
