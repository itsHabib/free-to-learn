// Star centres and rocket positions share an 800 by 500 map.
const radius = 30
const routes = [
  [
    { x: 160, y: 322 },
    { x: 400, y: 232 },
    { x: 640, y: 142 },
  ],
  [
    { x: 160, y: 358 },
    { x: 400, y: 291 },
    { x: 640, y: 298 },
  ],
  [
    { x: 160, y: 308 },
    { x: 400, y: 294 },
    { x: 640, y: 191 },
  ],
]

function position(frame, moves, climb) {
  return { x: 80 + (640 * frame) / moves, y: 352 - (climb * frame) / moves }
}

// Find the closest point to a star on this one move.
// A fraction of 0 means the start, 1 means the end.
function closest(start, end, star, path) {
  if (!path) return end
  const dx = end.x - start.x
  const dy = end.y - start.y
  const length2 = dx * dx + dy * dy
  if (length2 === 0) return end
  const along = (star.x - start.x) * dx + (star.y - start.y) * dy
  const fraction = Math.max(0, Math.min(1, along / length2))
  return { x: start.x + fraction * dx, y: start.y + fraction * dy }
}

function flight(stars, moves, climb, path, frame = moves) {
  const dots = Array.from({ length: frame + 1 }, (_, i) => position(i, moves, climb))
  const catches = stars.map((star) =>
    dots.findIndex((end, i) => {
      const start = dots[Math.max(0, i - 1)]
      const near = closest(start, end, star, path)
      return Math.hypot(star.x - near.x, star.y - near.y) <= radius
    }),
  )
  const count = catches.filter((move) => move >= 0).length
  return { dots, catches, count }
}
