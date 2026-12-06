// Delivery-rate sampling and the windowed max-bandwidth filter that feed a
// BBR-style sender. Rates are packets per millisecond. A round is one round trip.

export function deliveryRate({ packets, sendMs, ackMs }) {
  if (![packets, sendMs, ackMs].every(x => Number.isFinite(x) && x >= 0)) {
    throw new RangeError('Use nonnegative packet counts and elapsed milliseconds')
  }
  // ACKs can bunch up on the return path, so the slower of the two clocks bounds the rate.
  const interval = Math.max(sendMs, ackMs)
  return interval ? packets / interval : 0
}

// Keeps one peak per round. Round numbers keep advancing while the sender is idle.
export class BandwidthFilter {
  constructor(windowRounds = 10) {
    if (!Number.isInteger(windowRounds) || windowRounds < 1) {
      throw new RangeError('The window must cover at least one round')
    }
    this.windowRounds = windowRounds
    this.peaks = new Map()
    this.round = -1
  }

  get best() {
    return Math.max(0, ...this.peaks.values())
  }

  expire(round) {
    for (const key of this.peaks.keys()) {
      if (key <= round - this.windowRounds) this.peaks.delete(key)
    }
  }

  observe(round, rate, appLimited = false) {
    if (!Number.isInteger(round) || round < this.round || !Number.isFinite(rate) || rate < 0) {
      throw new RangeError('Rates must be nonnegative, and rounds must advance monotonically')
    }
    this.round = round
    // A sender with nothing to send proves nothing about the link, so a slow
    // app-limited round leaves the window exactly as it was.
    if (appLimited && rate < this.best) return this.best
    this.expire(round)
    this.peaks.set(round, Math.max(this.peaks.get(round) ?? 0, rate))
    return this.best
  }
}

export class DeliveryEstimator {
  constructor(windowRounds = 10) {
    this.filter = new BandwidthFilter(windowRounds)
    this.samples = 0
    this.censored = 0
  }

  // sample: { round, packets, sendMs, ackMs, appLimited }
  observe(sample) {
    const rate = deliveryRate(sample)
    const best = this.filter.observe(sample.round, rate, Boolean(sample.appLimited))
    this.samples++
    if (sample.appLimited && rate < best) this.censored++
    return { rate, best }
  }

  // The sender paces at gain x the bottleneck estimate.
  pacingRate(gain = 1) {
    return gain * this.filter.best
  }
}
