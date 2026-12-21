import { calculate, expressionText } from './expression.mjs';
import { pin as starter } from '../skills/replay-kit/project/label.mjs';
import { distance } from './project-picture.mjs';
import { firstMiss } from '../skills/replay-kit/project/trace.mjs';

export const sidebar = {
  ms: 0,
  point: { x: 0.5, y: 0 },
  rect: { left: 72, top: 0, width: 320, height: 240 },
  seen: { x: 312, y: 120 },
};
export const original = (frames) => frames.map((f) => ({ ...f, pin: starter(f.point, f.rect) }));

// Keep the arithmetic language narrower than JavaScript. In particular, a
// pair of minus signs in this editor must never export as a decrement.
export function expression(text) {
  const value = expressionText(text);
  calculate(value, { x: 0, left: 0, width: 600 });
  return value
    .replace(/([+*/()-])/g, ' $1 ')
    .replace(/\s+/g, ' ')
    .trim()
    .replaceAll('( ', '(')
    .replaceAll(' )', ')');
}
export function tryEdit(text, frames) {
  const value = expression(text);
  return frames.map((frame, i) => {
    const {
      point: { x },
      rect: { left, width },
    } = frame;
    try {
      const column = calculate(value, { x, left, width });
      if (!Number.isFinite(column) || Math.abs(column) > 1_000_000)
        throw Error('That column is outside the range of this screen test.');
      return { ...frame, pin: { ...frame.pin, x: column } };
    } catch (e) {
      throw Error('Frame ' + (i + 1) + ' · ' + e.message);
    }
  });
}
export function codeWith(text, source) {
  const value = expression(text);
  const search = 'const column = left + (x + 1) * 600 / 2;';
  if (!source.includes(search)) throw Error('Open the original label.mjs to make the edit there.');
  return source.replace(search, () => 'const column = ' + value + ';');
}

export function pairOutcome(start, frames) {
  const a = frames[start - 1],
    b = frames[start];
  return a.point.x === b.point.x && b.rect.width < a.rect.width;
}
const fmt = (x) => Number(x.toFixed(3));
export const xy = ({ x, y }) => fmt(x) + ', ' + fmt(y);
export function displacement({ seen, pin }) {
  if (!pin) return 'No reading';
  if (pin.x === seen.x && pin.y === seen.y) return '0 px';
  const terms = [];
  if (pin.x !== seen.x)
    terms.push(fmt(Math.abs(pin.x - seen.x)) + ' px ' + (pin.x > seen.x ? 'right' : 'left'));
  if (pin.y !== seen.y)
    terms.push(fmt(Math.abs(pin.y - seen.y)) + ' px ' + (pin.y > seen.y ? 'down' : 'up'));
  return terms.join(', ');
}
export const countMisses = (trace) => trace.frames.filter((f) => distance(f) > 0.51).length;
export function suggestion(trace) {
  const frames = trace.frames;
  const index = firstMiss(trace);
  if (index === -1)
    return 'All the recorded positions agree within 0.51 pixels. In your own project, pause the motion and resize the window. Record again. Then move the window without changing its size. A few matches cannot establish what will happen outside this recording.';
  const f = frames[index],
    p = frames[index - 1];
  const dx = f.pin.x - f.seen.x,
    dy = f.pin.y - f.seen.y;
  if (p && p.point.x === f.point.x && p.point.y === f.point.y) {
    const sameOutput = p.pin.x === f.pin.x && p.pin.y === f.pin.y;
    const sizes = [];
    for (const k of ['width', 'height', 'left', 'top']) {
      if (p.rect[k] !== f.rect[k]) sizes.push(k + ' ' + fmt(p.rect[k]) + ' → ' + fmt(f.rect[k]));
    }
    if (sizes.length)
      return `Between frames ${index} and ${index + 1}, the camera point stayed fixed. The rectangle changed (${sizes.join(', ')}). ${sameOutput ? 'The function returned the same pixel position both times. Does it read the current rectangle?' : 'Which of those changes should move the pin? Try changing just one dimension.'}`;
  }
  if ((f.rect.left || f.rect.top) && Math.hypot(dx + f.rect.left, dy + f.rect.top) <= 0.51)
    return 'Adding the window’s left and top offsets would close this gap. Do the pin and the measured point count pixels from the same corner? Move just the window to test that idea.';
  if (p && Math.hypot(f.pin.x - p.seen.x, f.pin.y - p.seen.y) <= 0.51)
    return 'That pin fits the preceding frame. Freeze the camera and compare a movement with a pause. Is the pin always a frame late?';
  if (Math.abs(dx) <= 0.51 && Math.abs(dy) > 0.51 && f.point.y === 0)
    return 'At y = 0 the mark should be halfway down the picture. Reversing up and down cannot change its centre. Did you add a constant instead of measuring the top edge?';
  if (Math.abs(dx) <= 0.51 && Math.abs(dy) > 0.51)
    return 'The column fits but the row misses. Camera y grows upwards. A screen row grows downwards. Compare a point above the centre with one below it.';
  return 'Hold the point still. Capture the same position at two display widths. If an offset changes with the width, which width does the function actually read?';
}
export function findings(before, after, index) {
  let helped = 0,
    broken = 0,
    first = -1;
  for (let i = 0; i < before.frames.length; i++) {
    const a = distance(before.frames[i]),
      b = distance(after.frames[i]);
    if (a > 0.51 && b <= 0.51) helped++;
    if (a <= 0.51 && b > 0.51) broken++;
    const p = before.frames[i].pin,
      q = after.frames[i].pin;
    if (first < 0 && (p.x !== q.x || p.y !== q.y)) first = i;
  }
  return `${helped} misses repaired · ${broken} new misses. ${first < 0 ? 'Every pin is identical.' : 'The first changed pin is in frame ' + (first + 1) + '.'} Frame ${index + 1} gap in pixels · ${fmt(distance(before.frames[index]))} → ${fmt(distance(after.frames[index]))}.`;
}
