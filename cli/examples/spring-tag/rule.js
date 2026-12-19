// Distances use artwork pixels. Each update advances the spring by 1/120 second.
const ticksPerSecond = 120
const speedLimit = 40
const tolerance = 2

function atRest(offset, velocity, checkDistance) {
  const slow = Math.abs(velocity) <= speedLimit
  return slow && (!checkDistance || Math.abs(offset) <= tolerance)
}

function release(drag, checkDistance) {
  let offset = -124
  let velocity = 0
  const frames = [{ offset, velocity }]
  for (let i = 1; i <= 2 * ticksPerSecond; i++) {
    const acceleration = -169 * offset - drag * velocity
    velocity += acceleration / ticksPerSecond
    offset += velocity / ticksPerSecond
    frames.push({ offset, velocity })
    if (atRest(offset, velocity, checkDistance)) break
  }
  return frames
}
