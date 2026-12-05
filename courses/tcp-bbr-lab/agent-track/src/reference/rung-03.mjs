import { STARTUP_GAIN, DRAIN_GAIN, PROBE_BW_GAINS, PROBE_RTT_CWND, PROBE_RTT_MS } from '../../../bbr.js'
import { BandwidthFilter } from './rung-02.mjs'

// One call per completed observation round, with the in-flight count after ACKs.
export class Model {
  constructor() {
    this.filter = new BandwidthFilter()
    this.state = 'Startup'
    this.bandwidth = 0
    this.baseMs = Infinity
    this.stamp = 0
    this.round = 0
    this.plateau = 0
    this.baseline = 0
    this.phase = 0
  }
  get minRttWindowMs() { return 10000 }
  get gain() {
    if (this.state === 'Startup') return STARTUP_GAIN
    if (this.state === 'Drain') return DRAIN_GAIN
    return this.state === 'ProbeBW' ? PROBE_BW_GAINS[this.phase] : 1
  }
  get cwnd() {
    if (this.state === 'ProbeRTT') return PROBE_RTT_CWND
    return this.bandwidth ? Math.max(10, Math.ceil(2 * this.bandwidth * this.baseMs)) : 10
  }
  step({ now, rttMs, rate, inflight, appLimited = false }) {
    this.bandwidth = this.filter.observe(this.round++, rate, appLimited)
    if (this.state === 'ProbeRTT') {
      if (inflight > PROBE_RTT_CWND) return
      if (this.probeStart === null) this.probeStart = now
      this.probeMin = Math.min(this.probeMin, rttMs)
      if (now - this.probeStart < PROBE_RTT_MS) return
      this.baseMs = this.probeMin
      this.stamp = now
      this.state = this.resume
      this.phase = 0
      return
    }
    if (rttMs < this.baseMs) { this.baseMs = rttMs; this.stamp = now }
    if (now - this.stamp >= this.minRttWindowMs) {
      this.resume = this.state === 'Startup' ? 'Startup' : 'ProbeBW'
      this.state = 'ProbeRTT'
      this.probeMin = Infinity
      this.probeStart = null
      return
    }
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
}
