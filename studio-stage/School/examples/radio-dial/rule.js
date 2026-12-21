// Positions can be frequencies, pixels or any other single numeric value.
function position(move, time) {
  const progress = Math.max(0, Math.min(1, (time - move.start) / move.duration))
  return move.from + (move.to - move.from) * progress
}

function redirect(move, time, target, useLive) {
  const from = useLive ? position(move, time) : move.to
  return { from, to: target, start: time, duration: move.duration }
}
