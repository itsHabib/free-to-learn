// Copy approach for each frame. The two times use seconds.
// halfTime is positive. elapsed is the time since the previous frame.
function approach(value, target, elapsed, halfTime) {
  const fractionLeft = 0.5 ** (elapsed / halfTime)
  return target + (value - target) * fractionLeft
}

// In this replay, every tick of the slider spans 1/30 second.
// Both simulated screens draw a frame at each tick.
const halfSeconds = 0.5

function gapAt(tick, fps, useTime) {
  const frames = tick * fps / 30
  const elapsed = useTime ? 1 / fps : 1 / 60
  let gap = 16 // metres from the stop
  for (let frame = 0; frame < frames; frame++) {
    gap = approach(gap, 0, elapsed, halfSeconds)
  }
  return gap
}
