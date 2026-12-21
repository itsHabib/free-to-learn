import { advance, clamp, reach, HZ } from './model.mjs';
import { stride } from './replay.mjs';

// Give the editable project a test case taken from the exact view under
// inspection. Never export arbitrary learner code, local files or answers.
export function capture(state, trace, config, fish, trial) {
  const { step, count } = state;
  const frame = trace.frames[step] ?? null;
  const { watch } = advance(state, frame, config, 'grid', fish);
  const { radius, cell } = config;
  const ordered = [];
  for (let i = 0; i < count; i++) {
    const dx = state.x[i] - state.x[fish - 1],
      dy = state.y[i] - state.y[fish - 1];
    const input = { self: fish, id: i + 1, dx, dy, radius };
    const expected = watch.neighbours.some((n) => n.id === i + 1);
    ordered.push({ gap: Math.abs(Math.hypot(dx, dy) - radius), input, expected });
  }
  ordered.sort((a, b) => a.gap - b.gap);
  const neighbours = [
    ordered.find((x) => x.expected),
    ordered.find((x) => !x.expected && x.input.id !== fish),
    ordered.find((x) => x.input.id === fish),
  ]
    .filter(Boolean)
    .map((x) => [x.input, x.expected]);
  const axes = [0, 1].map((i) => {
    const speed = watch.old[i],
      changes = Object.values(watch.force).map((pair) => pair[i]);
    return [{ speed, changes }, clamp(speed + watch.delta[i], -3, 3)];
  });
  const target = Math.min(step + 1, trace.frames.length),
    start = step - (step % stride);
  const gaps = trial?.grid.gaps ?? [17, 25, 30, 36, 41];
  const budget = 1000 / HZ;
  return {
    format: 'ftl-coast-step-v1',
    step,
    fish,
    count,
    timing: trial ? 'measured grid gaps' : 'sample gaps',
    cases: [
      neighbours,
      axes,
      [[{ radius, cell }, reach(radius, cell)]],
      [[{ count }, count * (count - 1)]],
      [[{ start, target }, Array.from({ length: target - start }, (_, i) => start + i)]],
      [[{ gaps, budget }, gaps.filter((ms) => ms > budget).length]],
    ],
  };
}
