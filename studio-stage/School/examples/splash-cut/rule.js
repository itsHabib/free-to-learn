// One second of drawings, including both endpoints, numbered 0 to 240.
const lastFrame = 240
const stride = 12

function scrub(coarse, ticks, fine) {
  const step = fine ? 1 : stride
  const wanted = coarse + ticks * step
  const frame = Math.max(0, Math.min(lastFrame, wanted))
  return { frame, step, atLimit: wanted !== frame }
}
