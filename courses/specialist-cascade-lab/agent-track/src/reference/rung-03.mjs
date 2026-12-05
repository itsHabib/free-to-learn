export function decide(logit, { temperature, threshold }) {
  if (!Number.isFinite(logit)) return null;
  const confidence = 1 / (1 + Math.exp(-Math.abs(logit) / temperature));
  if (confidence < threshold) return null;
  return logit > 0 ? 'west' : 'east';
}

export function measureRisk(rows, choose) {
  let accepted = 0;
  let wrong = 0;
  for (const row of rows) {
    const lane = choose(row.input);
    if (lane === null) continue;
    accepted++;
    if (lane !== row.label) wrong++;
  }
  return { total: rows.length, accepted, wrong, coverage: rows.length ? accepted / rows.length : 0,
    risk: accepted ? wrong / accepted : null };
}

export function calibrate(fold, score, maxRisk = 0.05) {
  if (fold.name !== 'calibration' || !fold.rows.length) throw new Error('Expected calibration rows');
  if (!(maxRisk >= 0 && maxRisk <= 1)) throw new Error('Expected a risk fraction');
  const observations = fold.rows.map(row => ({ logit: score(row.input), label: row.label }));
  if (observations.some(o => !Number.isFinite(o.logit) || !['east','west'].includes(o.label))) {
    throw new Error('Calibration requires finite scores and dispatch labels');
  }
  let temperature = 1;
  let bestLoss = Infinity;
  for (const scale of [0.25, 0.5, 1, 2, 4, 8]) {
    let loss = 0;
    for (const { logit, label } of observations) {
      const z = (label === 'west' ? -logit : logit) / scale;
      loss += Math.max(z, 0) + Math.log1p(Math.exp(-Math.abs(z)));
    }
    if (loss < bestLoss) { bestLoss = loss; temperature = scale; }
  }
  // Score ties stay together. Infinity also rejects scores rounded to 1.
  const groups = new Map();
  for (const { logit, label } of observations) {
    const confidence = 1 / (1 + Math.exp(-Math.abs(logit) / temperature));
    const group = groups.get(confidence) ?? { n: 0, wrong: 0 };
    group.n++;
    if ((logit > 0 ? 'west' : 'east') !== label) group.wrong++;
    groups.set(confidence, group);
  }
  let threshold = Infinity;
  let accepted = 0;
  let wrong = 0;
  for (const [confidence, group] of [...groups].sort(([a], [b]) => b - a)) {
    accepted += group.n;
    wrong += group.wrong;
    if (wrong / accepted <= maxRisk) threshold = confidence;
  }
  return Object.freeze({ temperature, threshold });
}
