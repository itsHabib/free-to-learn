// All times are milliseconds on one game clock.
const landing = 1000
const crossing = 1300
const bufferMs = 120

// A single press can start a single jump. An early press waits for the ground.
function takeoff(tap, saveEarly, limit = bufferMs) {
  if (tap === null) return null
  if (tap >= landing) return tap
  if (saveEarly && landing - tap <= limit) return landing
  return null
}

// Feet stay on the path at y = 362 unless the animal is falling or jumping.
function feet(time, jump) {
  const x = 126 + 0.36 * time
  const drop = 220 * (1 - (time / landing) ** 2)
  const phase = jump === null ? 0 : (time - jump) / 300
  const hop = phase > 0 ? 184 * Math.max(0, phase * (2 - phase)) : 0
  return { x, y: 362 - (time < landing ? drop : hop) }
}

// Test the head once, as it passes directly under the lantern.
function attempt(tap, saveEarly, limit = bufferMs) {
  const jump = takeoff(tap, saveEarly, limit)
  const head = feet(crossing, jump).y - 82
  return { jump, head, caught: head <= 136 }
}
