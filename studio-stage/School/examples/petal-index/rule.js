// First and last layouts contain the same unique IDs and horizontal centers.
const lift = 116
function matchLayouts(first, last, byFlower) {
  const origins = new Map(first.map(item => [item.id, item.x]))
  return last.map((item, index) => {
    const from = byFlower ? origins.get(item.id) : first[index].x
    return { id: item.id, from, to: item.x }
  })
}

function ease(fraction) {
  const t = Math.max(0, Math.min(1, fraction))
  return t * t * (3 - 2 * t)
}

function place(move, phase, pinned) {
  const slide = ease((phase - 0.16) / 0.68)
  const clearance = ease(Math.min(phase, 1 - phase) / 0.24)
  const lane = move.id === pinned ? -lift : lift
  return {
    x: move.from + (move.to - move.from) * slide,
    y: move.from === move.to ? 0 : lane * clearance
  }
}
