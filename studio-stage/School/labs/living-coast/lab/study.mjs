import { advance, difference, makeSchool } from './model.mjs';
import { timing } from './replay.mjs';

export const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));

// Input i produces state i+1 in both methods. Each timed gap includes one
// search, one update and one canvas draw. Keep comparison work outside it.
async function trial(method, config, trace, paint, valid) {
  let state = makeSchool(config);
  const states = [],
    intervals = [],
    checks = [];
  const length = Math.min(15, trace.frames.length);
  const warm = advance(state, trace.frames[0], config, method);
  paint(warm.next);
  let before = await nextFrame();
  for (let t = 0; t < length; t++) {
    if (!valid()) return null;
    const record = advance(state, trace.frames[t], config, method);
    state = record.next;
    states.push(state);
    checks.push(record.checks);
    paint(state);
    const now = await nextFrame();
    intervals.push(now - before);
    before = now;
  }
  return { states, intervals, checks };
}

export async function measure(config, trace, paint, progress, valid) {
  progress('Full search');
  const all = await trial('all', config, trace, paint, valid);
  if (!all || !valid()) return null;
  progress('Grid search');
  const grid = await trial('grid', config, trace, paint, valid);
  if (!grid || !valid()) return null;
  const summarize = (run) => ({
    ...timing(run.intervals),
    gaps: run.intervals,
    checks: run.checks[0],
  });
  let mismatch = null;
  for (let i = 0; i < all.states.length && !mismatch; i++) {
    mismatch = difference(all.states[i], grid.states[i]);
  }
  return { mismatch, all: summarize(all), grid: summarize(grid) };
}
