// Measure pointer positions in CSS pixels, before converting to artwork units.
const dragDistance = 8

function begin(point) {
  return { start: point, dx: 0, dy: 0, farthest: 0 }
}

function move(press, point) {
  const dx = point.x - press.start.x
  const dy = point.y - press.start.y
  return { start: press.start, dx, dy, farthest: Math.max(press.farthest, Math.hypot(dx, dy)) }
}

function decide(press, useDistance, cancelled = false) {
  if (cancelled) return 'cancel'
  const dragging = useDistance ? press.farthest >= dragDistance : press.farthest > 0
  return dragging ? 'drag' : 'tap'
}
