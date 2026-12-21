// Case 1 Reference Solution: Canonical Ring Signatures & Monotonic Window Invariants.
// Pure self-contained ESM (zero external imports).

function compareTuples(a, b) {
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) {
    if (a[i] !== b[i]) return a[i] - b[i];
  }
  return a.length - b.length;
}

export function dedupeTelemetryRings(rings) {
  if (!Array.isArray(rings) || rings.length === 0) {
    throw new RangeError("rings must be a non-empty array");
  }
  const k = rings[0]?.length;
  if (!Number.isInteger(k) || k < 1) {
    throw new RangeError("each ring must be a non-empty integer array");
  }
  for (const r of rings) {
    if (!Array.isArray(r) || r.length !== k || !r.every((v) => Number.isInteger(v) && v >= 0)) {
      throw new RangeError("all rings must share equal length with non-negative integer spokes");
    }
  }

  const firstByKey = new Map();
  const countByKey = new Map();
  let duplicatePair = null;

  for (let idx = 0; idx < rings.length; idx++) {
    const ring = rings[idx];
    let best = null;
    for (let shift = 0; shift < k; shift++) {
      const fwd = new Array(k);
      const rev = new Array(k);
      for (let j = 0; j < k; j++) {
        fwd[j] = ring[(shift + j) % k];
        rev[j] = ring[(shift - j + k) % k];
      }
      if (best === null || compareTuples(fwd, best) < 0) best = fwd;
      if (compareTuples(rev, best) < 0) best = rev;
    }
    const key = best.join(",");
    if (firstByKey.has(key)) {
      if (duplicatePair === null) duplicatePair = [firstByKey.get(key), idx];
      countByKey.set(key, countByKey.get(key) + 1);
    } else {
      firstByKey.set(key, idx);
      countByKey.set(key, 1);
    }
  }

  return {
    duplicatePair,
    distinctBuckets: firstByKey.size,
    bucketSizes: [...countByKey.values()],
  };
}

export function shortestLatencyBurst(nums, target) {
  if (!Number.isInteger(target) || target < 1) {
    throw new RangeError("target must be a positive integer");
  }
  if (!Array.isArray(nums) || !nums.every((v) => Number.isInteger(v) && v >= 1)) {
    throw new RangeError("nums must be an array of strictly positive integers");
  }

  let left = 0;
  let windowSum = 0;
  let bestLen = Infinity;
  let bestRange = null;

  for (let right = 0; right < nums.length; right++) {
    windowSum += nums[right];
    while (left <= right && windowSum >= target) {
      const len = right - left + 1;
      if (len < bestLen) {
        bestLen = len;
        bestRange = [left, right];
      }
      windowSum -= nums[left];
      left++;
    }
  }

  return bestRange ? { minLen: bestLen, range: bestRange } : { minLen: null, range: null };
}
