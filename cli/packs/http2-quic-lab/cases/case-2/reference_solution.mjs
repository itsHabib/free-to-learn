// Sender-side packet log for one QUIC packet-number space.
// One ACK-eliciting frame per packet, one packet number per ACK, zero ACK delay.
// The caller supplies a monotonic clock in milliseconds. A call whose clock value is
// rejected throws before any state changes.
export const PACKET_THRESHOLD = 3;
export const GRANULARITY_MS = 1;
export const INITIAL_RTT_MS = 333;

export class PacketLog {
  nextNumber = 0;
  outstanding = new Map();
  largestAcked = -1;
  smoothed = null;
  variance = null;
  minRtt = Infinity;

  // Put a frame on the wire. Returns the packet number that carries it.
  send(frame, now) {
    if (!Number.isFinite(now)) throw new RangeError("clock must be finite");
    const number = this.nextNumber++;
    this.outstanding.set(number, { frame, sent: now, retried: false });
    return number;
  }

  // Resend the frame carried by an unacknowledged packet.
  // Returns the packet number to watch for the resent copy.
  retry(number, now) {
    const original = this.outstanding.get(number);
    if (!original) throw new RangeError("unknown transmission");
    if (!Number.isFinite(now)) throw new RangeError("clock must be finite");
    if (now < original.sent) throw new RangeError("retry precedes send");
    original.retried = true;
    return this.send(original.frame, now);
  }

  // The peer acknowledged one packet number. Returns null for unknown or repeated ACKs.
  ack(number, now) {
    if (!Number.isFinite(now)) throw new RangeError("clock must be finite");
    const packet = this.outstanding.get(number);
    if (!packet) return null;
    const sample = now - packet.sent;
    if (sample < 0) throw new RangeError("ACK precedes send");
    this.outstanding.delete(number);
    this.largestAcked = Math.max(this.largestAcked, number);
    this.minRtt = Math.min(this.minRtt, sample);
    if (this.smoothed === null) {
      this.smoothed = sample;
      this.variance = sample / 2;
    } else {
      this.variance = (3 * this.variance + Math.abs(this.smoothed - sample)) / 4;
      this.smoothed = (7 * this.smoothed + sample) / 8;
    }
    return { frame: packet.frame, sample, smoothed: this.smoothed };
  }

  // Unacknowledged packets that have not been resent yet and sit at least
  // PACKET_THRESHOLD numbers below the largest acknowledged packet.
  lostCandidates() {
    const lost = [];
    for (const [number, packet] of this.outstanding) {
      if (!packet.retried && number <= this.largestAcked - PACKET_THRESHOLD) lost.push(number);
    }
    return lost.sort((a, b) => a - b);
  }

  // Probe timeout: how long to wait for an ACK before sending a probe packet.
  pto() {
    if (this.smoothed === null) return 3 * INITIAL_RTT_MS;
    return this.smoothed + Math.max(4 * this.variance, GRANULARITY_MS);
  }
}
