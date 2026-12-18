// The track and the square steering buttons use browser pixels.
const minimum = 48

function buttonSize(width, protect, floor = minimum) {
  const scaled = Math.max(24, Math.round(width * 0.08))
  return protect ? Math.max(floor, scaled) : scaled
}

// The left and top edges belong to a square. The right and bottom edges do not.
function inside({ x, y }, size) {
  const half = size / 2
  return x >= -half && x < half && y >= -half && y < half
}

function steer(gate, tap, size) {
  const hit = tap !== null && inside(tap, size)
  const requested = gate.from + (hit ? tap.direction : 0)
  const lane = Math.max(0, Math.min(2, requested))
  return { hit, lane, through: lane === gate.to }
}
