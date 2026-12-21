import { inspect } from './host.mjs';

// Filter configurations using measurements a person supplied independently.
// A partial observation can leave multiple answers. Do not guess between them.
export function candidates({ targets, clocks }, observations) {
  if (
    ![targets, clocks].every(
      (group) =>
        Array.isArray(group) &&
        group.length === 2 &&
        group.every((name) => typeof name === 'string' && name.trim())
    ) ||
    new Set([...targets, ...clocks]).size !== 4
  ) {
    throw Error('Name two distinct points and two distinct clocks.');
  }
  for (const { frame, dot, cursor, direction } of observations) {
    if (dot == null && cursor == null && direction == null)
      throw Error('Each observation needs a result.');
    if (dot != null && (!Array.isArray(dot) || dot.length !== 2 || !dot.every(Number.isFinite)))
      throw Error('Use two finite pixel coordinates for the pin.');
    if (cursor != null && !(Number.isFinite(cursor) && cursor >= 0 && cursor <= 1))
      throw Error('Use a fraction from 0 to 1.');
    if (direction != null && !['up', 'down', 'left', 'right', 'still', 'unknown'].includes(direction))
      throw Error('Use a real direction, still or unknown.');
    const rect = frame.rect;
    if (
      ![rect.left, rect.top, rect.width, rect.height].every(Number.isFinite) ||
      rect.width <= 0 ||
      rect.height <= 0
    )
      throw Error('The picture must have a finite, positive width and height.');
    if (
      frame.samples.length < 2 ||
      frame.samples.some(
        (sample) =>
          clocks.some((name) => !Number.isFinite(sample[name])) ||
          targets.some((name) => ![sample[name]?.x, sample[name]?.y].every(Number.isFinite))
      )
    )
      throw Error('Check that every frame has both points and both clock readings.');
  }
  const list = [];
  for (const target of targets)
    for (const clock of clocks)
      for (const axis of ['x', 'y'])
        for (const positive of ['up', 'down', 'left', 'right']) {
          const choice = { target, clock, axis, positive };
          const agrees = observations.every(({ frame, dot, cursor, direction }) => {
            const value = inspect(frame, choice);
            if (dot && Math.hypot(dot[0] - value.x, dot[1] - value.y) > 0.51) return false;
            if (cursor != null && Math.abs(cursor - value.cursor) >= 0.0001) return false;
            return direction == null || value.direction === direction;
          });
          if (agrees) list.push(choice);
        }
  return list;
}

export function useIfVerified(proposed, choices) {
  if (!choices.length) return { kind: 'conflict' };
  if (choices.length !== 1) return { kind: 'ask' };
  const verified = choices[0];
  const same = Object.keys(verified).every((k) => verified[k] === proposed?.[k]);
  return { kind: same ? 'confirmed' : 'replace', verified };
}
