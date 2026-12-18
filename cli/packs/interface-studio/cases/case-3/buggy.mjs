// The ten-second clip plays at normal speed. Each call is
// a drawing or a button press. lastMs and nowMs are clock
// readings in milliseconds (1000 per second). Time never
// goes backwards. state.paused covered the interval that
// just ended. pause is the new setting. Stop at 10 seconds
// and set paused to true there. Leave the input unchanged.
export function advance(state, nowMs, pause) {
  const seconds = Math.min(10, state.seconds + 1 / 60);
  return { seconds, lastMs: nowMs, paused: pause };
}

// Use the clip time to draw the same moment on any phone.
// The handle moves from 0 to barWidth pixels over the clip.
// The shoulder starts at 150 and travels 90 units per second.
// A tree covers it from 740 up to but excluding 820.
// Show "Wait" under cover and "Snap" otherwise.
// Pulse the Snap button only during play with reduced motion
// off (reduced is false). Always keep the words.
export function screen({ seconds, paused }, barWidth, reduced) {
  const shoulder = 150 + 90 * seconds;
  const handle = 600 * seconds / 10;
  const cue = "Snap";
  const pulse = true;
  return { shoulder, handle, cue, pulse };
}
