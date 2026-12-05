// Store one peak per eligible round. Round numbers still advance during idle traffic.
export class BandwidthFilter {
  constructor(windowRounds = 10) {
    this.windowRounds = windowRounds
    this.peaks = new Map()
    this.round = -1
  }
  observe(round, rate, appLimited = false) {
    if (!Number.isInteger(round) || round < this.round || !Number.isFinite(rate) || rate < 0) {
      throw new RangeError('Rates must be nonnegative, and rounds must advance monotonically')
    }
    this.round = round
    const best = Math.max(0, ...this.peaks.values())
    if (appLimited && rate < best) return best
    for (const key of this.peaks.keys()) {
      if (key <= round - this.windowRounds) this.peaks.delete(key)
    }
    this.peaks.set(round, Math.max(this.peaks.get(round) ?? 0, rate))
    return Math.max(0, ...this.peaks.values())
  }
}

export function deliveryRate({ packets, sendMs, ackMs }) {
  if (![packets, sendMs, ackMs].every(x => Number.isFinite(x) && x >= 0)) {
    throw new RangeError('Use nonnegative packet counts and elapsed milliseconds')
  }
  const interval = Math.max(sendMs, ackMs)
  return interval ? packets / interval : 0
}

export class DeliveryEstimator {
  constructor(windowRounds = 10) { this.filter = new BandwidthFilter(windowRounds) }
  observe(sample) {
    const rate = deliveryRate(sample)
    return { rate, best: this.filter.observe(sample.round, rate, sample.appLimited) }
  }
}
