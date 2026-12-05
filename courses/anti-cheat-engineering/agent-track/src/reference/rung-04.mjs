// One independent observation is four equally spaced headings from one shot.
// The example model is synthetic. Its per-shot probabilities are teaching inputs.
export const model = Object.freeze({ ordinary: 0.10, repeatedSnap: 0.40, alpha: 0.0001, beta: 0.10 });

export function snap(headings, intervalMs = 20) {
  if (!Array.isArray(headings) || headings.length !== 4 || !headings.every(Number.isFinite) ||
      !headings.every(h => h >= 0 && h < 360) || !Number.isFinite(intervalMs) || intervalMs <= 0) {
    throw new RangeError('expected four headings in degrees and a positive sample interval');
  }
  const steps = headings.slice(1).map((h, i) => ((h - headings[i] + 540) % 360) - 180);
  const change = Math.abs(steps[2] - 2 * steps[1] + steps[0]);
  // Compare in milliseconds to keep the inclusive boundary exact for whole-ms samples.
  return change > 0 && change * 1000 >= intervalMs ** 3;
}

export function assess(observations) {
  let logRatio = 0;
  let used = 0;
  const upper = -Math.log(model.alpha);
  const lower = Math.log(model.beta);
  for (const marked of observations) {
    if (typeof marked !== 'boolean') throw new TypeError('expected a classified shot');
    used++;
    const human = marked ? model.ordinary : 1 - model.ordinary;
    const alternate = marked ? model.repeatedSnap : 1 - model.repeatedSnap;
    logRatio += Math.log(alternate / human);
    if (logRatio >= upper) return { decision: 'review', used, logRatio };
    if (logRatio <= lower) return { decision: 'close', used, logRatio };
  }
  return { decision: 'wait', used, logRatio };
}
