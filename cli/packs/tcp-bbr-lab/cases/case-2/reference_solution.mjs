// BBR-style congestion model. The transport calls step() once per completed
// round trip with that round's smallest RTT sample, its best delivery-rate
// sample (packets per ms), and the packets still in flight after its ACKs.

export const STARTUP_GAIN = 2.77
export const DRAIN_GAIN = 1 / 2.77
export const PROBE_BW_GAINS = [1.25, 0.75, 1, 1, 1, 1, 1, 1]
export const PROBE_RTT_CWND = 4
export const PROBE_RTT_MS = 200
export const MIN_RTT_WINDOW_MS = 10000
const BW_WINDOW_ROUNDS = 10
const MIN_CWND = 10

// Highest delivery rate seen in the last BW_WINDOW_ROUNDS rounds.
class MaxFilter {
  peaks = new Map()
  observe(round, rate) {
    for (const key of this.peaks.keys()) {
      if (key <= round - BW_WINDOW_ROUNDS) this.peaks.delete(key)
    }
    this.peaks.set(round, Math.max(this.peaks.get(round) ?? 0, rate))
    return Math.max(...this.peaks.values())
  }
}

export class Model {
  constructor() {
    this.filter = new MaxFilter()
    this.state = 'Startup'
    this.bandwidth = 0 // packets per ms
    this.baseMs = Infinity // propagation-delay estimate
    this.stamp = 0 // clock reading when baseMs was established
    this.round = 0
    this.plateau = 0
    this.baseline = 0
    this.phase = 0
    this.resume = 'ProbeBW'
    this.probeMin = Infinity
    this.probeStart = null
  }

  get gain() {
    if (this.state === 'Startup') return STARTUP_GAIN
    if (this.state === 'Drain') return DRAIN_GAIN
    return this.state === 'ProbeBW' ? PROBE_BW_GAINS[this.phase] : 1
  }

  get cwnd() {
    if (this.state === 'ProbeRTT') return PROBE_RTT_CWND
    return this.bandwidth ? Math.max(MIN_CWND, Math.ceil(2 * this.bandwidth * this.baseMs)) : MIN_CWND
  }

  get pacingRate() {
    return this.gain * this.bandwidth
  }

  step({ now, rttMs, rate, inflight, appLimited = false }) {
    if (![now, rate, inflight].every(x => Number.isFinite(x) && x >= 0) || !(Number.isFinite(rttMs) && rttMs > 0)) {
      throw new RangeError('Use a finite clock, a positive RTT, and nonnegative rate and in-flight counts')
    }
    // An app-limited round may raise the bandwidth estimate but never lower it.
    if (!appLimited || rate >= this.bandwidth) this.bandwidth = this.filter.observe(this.round, rate)
    this.round++
    if (this.state === 'ProbeRTT') return this.holdProbe(now, rttMs, inflight)
    if (rttMs < this.baseMs) {
      this.baseMs = rttMs
      this.stamp = now
    }
    if (now - this.stamp >= MIN_RTT_WINDOW_MS) return this.enterProbe()
    if (this.state === 'ProbeBW') {
      this.phase = (this.phase + 1) % PROBE_BW_GAINS.length
      return
    }
    if (this.state === 'Drain') {
      if (inflight <= this.bandwidth * this.baseMs) this.state = 'ProbeBW'
      return
    }
    if (appLimited) return
    if (this.bandwidth >= this.baseline * 1.25) {
      this.baseline = this.bandwidth
      this.plateau = 0
    } else if (++this.plateau === 3) this.state = 'Drain'
  }

  enterProbe() {
    this.resume = this.state === 'Startup' ? 'Startup' : 'ProbeBW'
    this.state = 'ProbeRTT'
    this.probeMin = Infinity
    this.probeStart = null
  }

  // Hold at PROBE_RTT_CWND until the queue has drained and PROBE_RTT_MS has passed.
  holdProbe(now, rttMs, inflight) {
    if (inflight > PROBE_RTT_CWND) return
    if (this.probeStart === null) this.probeStart = now
    this.probeMin = Math.min(this.probeMin, rttMs)
    if (now - this.probeStart < PROBE_RTT_MS) return
    // The old estimate has expired: the drained-queue sample replaces it, even when it is higher.
    this.baseMs = this.probeMin
    this.stamp = now
    this.state = this.resume
    this.phase = 0
  }
}
