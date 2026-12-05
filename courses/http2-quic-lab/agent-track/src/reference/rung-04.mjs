import { count, endOffset } from '../byte-range.mjs';

// Offsets are absolute and exclusive at the right edge. Each stream high-water mark
// includes gaps. The sum of those marks consumes connection credit.
export class Credit {
  streams = new Map();

  constructor(streamWindow, connectionWindow) {
    this.window = count(streamWindow);
    this.connectionLimit = count(connectionWindow);
    this.used = 0;
  }

  state(id) {
    if (!this.streams.has(id)) this.streams.set(id, {
      high: 0, read: 0, pending: new Set(), limit: this.window
    });
    return this.streams.get(id);
  }

  accept(id, offset, length) {
    const end = endOffset(offset, length);
    const stream = this.state(id);
    const extra = Math.max(0, end - stream.high);
    if (end > stream.limit || this.used + extra > this.connectionLimit) return false;
    this.used += extra;
    stream.high = Math.max(stream.high, end);
    for (let i = Math.max(offset, stream.read); i < end; i++) stream.pending.add(i);
    return true;
  }

  consume(id, count) {
    const stream = this.state(id);
    const end = endOffset(stream.read, count);
    if (!Number.isSafeInteger(this.connectionLimit + count) || !Number.isSafeInteger(stream.limit + count)) {
      throw new RangeError('advertised limit exceeds model range');
    }
    for (let i = stream.read; i < end; i++) {
      if (!stream.pending.has(i)) return false;
    }
    for (let i = stream.read; i < end; i++) stream.pending.delete(i);
    stream.read = end;
    stream.limit += count;
    this.connectionLimit += count;
    return true;
  }

  limits(id) {
    return { stream: this.state(id).limit, connection: this.connectionLimit };
  }
}
