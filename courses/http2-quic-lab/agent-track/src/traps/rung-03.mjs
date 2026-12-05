import { PacketLog as Reference } from '../reference/rung-03.mjs';

// The draft keys delivery and timing by the same identifier. It overwrites the first send time.
export class PacketLog extends Reference {
  retry(number, now) {
    const packet = this.outstanding.get(number);
    if (!packet) throw new RangeError('unknown transmission');
    this.outstanding.set(number, { ...packet, sent: now });
    return number;
  }
}
