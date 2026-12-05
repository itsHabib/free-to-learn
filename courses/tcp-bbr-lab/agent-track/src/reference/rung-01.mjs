// slots counts the packet in service. Every packet has the same wire size.
export class Bottleneck {
  constructor({ packetMs, slots }) {
    if (!(Number.isFinite(packetMs) && packetMs > 0 && Number.isInteger(slots) && slots > 0)) {
      throw new RangeError('Use a positive packet time and a positive integer slot count')
    }
    this.packetMs = packetMs
    this.slots = slots
    this.finishes = []
    this.lastArrival = -Infinity
  }

  serviceStart(arrivalMs) {
    return Math.max(arrivalMs, this.finishes.at(-1) ?? arrivalMs)
  }

  arrive(arrivalMs) {
    if (!Number.isFinite(arrivalMs) || arrivalMs < this.lastArrival) {
      throw new RangeError('Arrivals must use finite, nondecreasing times')
    }
    this.lastArrival = arrivalMs
    while (this.finishes.length && this.finishes[0] <= arrivalMs) this.finishes.shift()
    if (this.finishes.length === this.slots) return { dropped: true }
    const start = this.serviceStart(arrivalMs)
    const finishMs = start + this.packetMs
    this.finishes.push(finishMs)
    return { dropped: false, waitMs: start - arrivalMs, finishMs }
  }
}
