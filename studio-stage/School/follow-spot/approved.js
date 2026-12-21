// This editor's version calls the shared helper in rule.js.
function useRadio(position) {
  return function cue(leg, now, destination) {
    const move = {
      from: leg.left,
      to: leg.right,
      start: leg.begin,
      duration: leg.span,
    };
    return {
      left: position(move, now),
      right: destination,
      begin: now,
      span: leg.span,
    };
  };
}
const sharedCue = useRadio(position);

// A new brief for the encore. The beam eases in with a quadratic curve.
function softStart(move, time) {
  const t = Math.max(0, Math.min(1, (time - move.start) / move.duration));
  return move.from + (move.to - move.from) * t * t;
}
