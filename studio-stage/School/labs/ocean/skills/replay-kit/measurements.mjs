import { inspect } from './host.mjs';
import { candidates, useIfVerified } from './calibrate.mjs';

// Translate one human-labelled practice clip. Never include the later
// recording on which you plan to judge the assistant.
export function measuredReview(camera, observations, proposed) {
  const possibilities = candidates(camera, observations);
  const decision = useIfVerified(proposed, possibilities);
  const remaining = [];
  const lines = [];
  for (const [i, item] of observations.entries()) {
    const { frame, dot, cursor, direction } = item;
    const value = inspect(frame, proposed);
    const n = value.index + 1;
    if (dot) {
      const locations = camera.targets.map((target) => {
        const { x, y } = inspect(frame, { ...proposed, target });
        return target + ' (' + fmt(x) + ', ' + fmt(y) + ')';
      });
      lines.push(
        'Frame ' +
          n +
          ' positions in pixels. ' +
          locations.join(', ') +
          '. Required pin (' +
          dot.map(fmt).join(', ') +
          '). Your pin (' +
          fmt(value.x) +
          ', ' +
          fmt(value.y) +
          ').'
      );
    }
    if (cursor != null) {
      const times = camera.clocks.map(
        (clock) => clock + ' ' + pct(inspect(frame, { ...proposed, clock }).cursor)
      );
      lines.push(
        'Frame ' +
          n +
          ' elapsed fractions. ' +
          times.join(', ') +
          '. Recorded ' +
          pct(cursor) +
          '. Your cursor ' +
          pct(value.cursor) +
          '.'
      );
    }
    if (direction != null && n === 1)
      lines.push(
        'No earlier frame. Your label is ' + value.direction + '. The observation is ' + direction + '.'
      );
    if (direction != null && n > 1) {
      const changes = camera.targets.map((target) => {
        const motion = ['x', 'y'].map((axis) => {
          const change = frame.samples[n - 1][target][axis] - frame.samples[n - 2][target][axis];
          return axis + (change === 0 ? ' still' : change > 0 ? ' increases' : ' decreases');
        });
        return target + ' ' + motion.join(', ');
      });
      lines.push(
        'Frame ' +
          (n - 1) +
          ' to ' +
          n +
          '. ' +
          changes.join('. ') +
          '. Real motion ' +
          direction +
          '. Your label ' +
          value.direction +
          '.'
      );
    }
    remaining.push(candidates(camera, observations.slice(0, i + 1)).length);
  }
  return { decision, remaining, lines };
}
const fmt = (number) => Number(number.toFixed(3)).toString();
const pct = (fraction) => fmt(100 * fraction) + '%';
