// Samples are ordered by strictly increasing time. There are at least two.
export function select(samples, index, key = '') {
  const move = key === 'ArrowRight' ? 1 : key === 'ArrowLeft' ? -1 : 0;
  const i = Math.max(0, Math.min(samples.length - 1, index + move));
  const current = samples[i];
  const previous = i > 0 ? samples[i - 1] : null;
  const change = previous ? current.height - previous.height : null;
  const start = samples[0].time,
    end = samples.at(-1).time;
  return { index: i, current, previous, change, cursor: (current.time - start) / (end - start) };
}
