import { BandwidthFilter } from '../reference/rung-02.mjs'

export class DeliveryEstimator {
  constructor(windowRounds = 10) { this.filter = new BandwidthFilter(windowRounds) }
  observe({ round, packets, ackMs, appLimited = false }) {
    // A burst of closely spaced ACKs looks like a burst of delivered data.
    const rate = ackMs > 0 ? packets / ackMs : 0
    return { rate, best: this.filter.observe(round, rate, appLimited) }
  }
}
