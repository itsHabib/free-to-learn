const rewindLimitMs = 200;

function isTick(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

function isPoint(value) {
  return value && Number.isSafeInteger(value.x) && Number.isSafeInteger(value.y);
}

// A server sample records map coordinates in millimetres. Its life changes on respawn.
export function positionAt(history, nowMs, requestedAgeMs) {
  if (!Array.isArray(history) || !isTick(nowMs) || !Number.isSafeInteger(requestedAgeMs)) {
    throw new TypeError("expected server history, clock and integral age");
  }
  const ageMs = Math.min(rewindLimitMs, Math.max(0, requestedAgeMs));
  const at = nowMs - ageMs;
  let left;
  let right;
  let previousTick = -1;

  for (const sample of history) {
    if (!isPoint(sample) || !isTick(sample.ms) || !isTick(sample.life)) {
      throw new RangeError("invalid server sample");
    }
    if (sample.ms <= previousTick || sample.ms > nowMs) {
      throw new RangeError("history must be ordered and available at ruling time");
    }
    previousTick = sample.ms;
    if (sample.ms <= at) left = sample;
    if (sample.ms >= at && !right) right = sample;
  }

  if (!left || !right || left.life !== right.life) return null;
  if (left.ms === right.ms) return { x: left.x, y: left.y };

  const elapsed = (at - left.ms) / (right.ms - left.ms);
  return {
    x: left.x + elapsed * (right.x - left.x),
    y: left.y + elapsed * (right.y - left.y),
  };
}

// An unknown ruling leaves a checkpoint claim unscored for lack of evidence.
export function ruleCheckpoint(history, nowMs, requestedAgeMs, ring) {
  if (!isPoint(ring) || !Number.isSafeInteger(ring.radius) || ring.radius < 0) {
    throw new RangeError("expected a circular checkpoint in millimetres");
  }
  const point = positionAt(history, nowMs, requestedAgeMs);
  if (point === null) return "unknown";
  const distance = Math.hypot(point.x - ring.x, point.y - ring.y);
  return distance <= ring.radius ? "inside" : "outside";
}
