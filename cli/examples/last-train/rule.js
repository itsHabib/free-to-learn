// One ideal callback for each delivered frame, starting one interval after zero.
const duration = 2000
const assumedRate = 60

function progress(frames, elapsed, byTime) {
  const milliseconds = byTime ? elapsed : frames * 1000 / assumedRate
  return Math.max(0, Math.min(1, milliseconds / duration))
}

// The demo simulates 30, 60 or 120 callbacks per second. A stall drops all
// callbacks from 600 ms up to, but excluding, the callback at 900 ms.
function preview(clock, rate, stall, byTime) {
  const at = Math.floor(clock * rate / 1000)
  const first = 0.6 * rate
  const resume = 0.9 * rate
  const lost = stall ? Math.max(0, Math.min(at + 1, resume) - first) : 0
  const last = stall && at >= first && at < resume ? first - 1 : at
  const frames = at - lost
  const timestamp = last * 1000 / rate
  return {
    frames,
    timestamp,
    train: progress(frames, timestamp, byTime),
    marker: progress(0, clock, true)
  }
}
