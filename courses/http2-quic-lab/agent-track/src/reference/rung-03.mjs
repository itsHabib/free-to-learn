// One packet-number space, one ACK-eliciting transmission per packet,
// one number per ACK, zero ACK delay. The caller supplies a monotonic clock in ms.
export class PacketLog {
  nextNumber = 0;
  outstanding = new Map();
  smoothed = null;

  send(frame, now) {
    const number = this.nextNumber++;
    this.outstanding.set(number, { frame, sent: now });
    return number;
  }

  retry(number, now) {
    const original = this.outstanding.get(number);
    if (!original) throw new RangeError('unknown transmission');
    return this.send(original.frame, now);
  }

  ack(number, now) {
    const packet = this.outstanding.get(number);
    if (!packet) return null;
    const sample = now - packet.sent;
    if (sample < 0) throw new RangeError('ACK precedes send');
    this.outstanding.delete(number);
    this.smoothed = this.smoothed === null ? sample : (7 * this.smoothed + sample) / 8;
    return { frame: packet.frame, sample, smoothed: this.smoothed };
  }
}
