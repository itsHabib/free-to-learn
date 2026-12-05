export class Pacer {
  nextMs = 0
  // Reserve departure slots strictly before untilMs. An ACK frees a window slot.
  release({ now, untilMs, cwnd, inflight, packetsPerMs }) {
    if (!(Number.isFinite(packetsPerMs) && packetsPerMs > 0 && Number.isFinite(untilMs))) {
      throw new RangeError('The pacing rate must be positive and the horizon finite')
    }
    let next = Math.max(now, this.nextMs)
    const times = []
    while (times.length < Math.floor(cwnd) - inflight && next < untilMs) {
      times.push(next)
      next += 1 / packetsPerMs
    }
    if (times.length) this.nextMs = next
    return times
  }
}
