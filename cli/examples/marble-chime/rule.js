// The track runs from 0 to 6 spaces. A switch sits at each odd space.
function frame(seconds, secondsPerSpace, fromRight, onContact) {
  const duration = 6 * secondsPerSpace
  const time = Math.max(0, Math.min(seconds, duration))
  const travelled = time / secondsPerSpace
  const position = fromRight ? 6 - travelled : travelled
  const chimes = [1, 3, 5].map(space => {
    const distance = fromRight ? 6 - space : space
    // The broken diagram sends every chime the first switch's time.
    const at = (onContact ? distance : 1) * secondsPerSpace
    return { space, at, lit: time >= at }
  })
  return { time, duration, position, chimes }
}
