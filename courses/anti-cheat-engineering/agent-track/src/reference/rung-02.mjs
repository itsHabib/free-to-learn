// Times come from the match clock. Each teleport or respawn begins a new life.
const validTime = value => Number.isSafeInteger(value) && value >= 0;
const point = value => value && Number.isFinite(value.x) && Number.isFinite(value.y);

export function rewind(history, now, requestedAge) {
  if (!validTime(now) || !Number.isFinite(requestedAge)) throw new RangeError('invalid query time');
  if (!Array.isArray(history)) throw new TypeError('expected history');
  const at = now - Math.max(0, Math.min(200, requestedAge));
  let before;
  let after;
  let previous = -1;
  for (const sample of history) {
    if (!point(sample) || !validTime(sample.ms) || sample.ms <= previous || sample.ms > now ||
        !Number.isSafeInteger(sample.life) || sample.life < 0) throw new RangeError('invalid history');
    previous = sample.ms;
    if (sample.ms <= at) before = sample;
    if (!after && sample.ms >= at) after = sample;
  }
  if (!before || !after || before.life !== after.life) return null;
  const t = after.ms === before.ms ? 0 : (at - before.ms) / (after.ms - before.ms);
  return { x: before.x + t * (after.x - before.x), y: before.y + t * (after.y - before.y) };
}

// The server supplies the aim segment and the target's hit radius in metres.
export function hitscan(history, now, age, from, to, radius) {
  if (!point(from) || !point(to) || !Number.isFinite(radius) || radius < 0) throw new RangeError('invalid shot');
  const target = rewind(history, now, age);
  if (!target) return false;
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const spanSquared = dx * dx + dy * dy;
  if (spanSquared === 0) return false;
  const fraction = ((target.x - from.x) * dx + (target.y - from.y) * dy) / spanSquared;
  const nearest = Math.min(1, Math.max(0, fraction));
  return Math.hypot(target.x - (from.x + nearest * dx), target.y - (from.y + nearest * dy)) <= radius;
}
