// Compass angles are in degrees. Positive turns go clockwise.
function heading(degrees) {
  return ((degrees % 360) + 360) % 360
}

function shortTurn(from, to) {
  const clockwise = heading(to - from)
  return clockwise > 180 ? clockwise - 360 : clockwise
}

// Two fixed receivers. Start at the first and aim for the second.
const left = 330
const right = 30
const speed = 120 // degrees per second

function aim(from, to, seconds, useShortTurn) {
  const turn = useShortTurn ? shortTurn(from, to) : to - from
  const distance = Math.abs(turn)
  const covered = Math.min(distance, speed * seconds)
  const angle = heading(from + Math.sign(turn) * covered)
  return { angle, turn, leftToGo: distance - covered, lit: covered === distance }
}
