// Receive-side flow control for one QUIC connection.
// Offsets are absolute and exclusive at the right edge. A stream's high-water mark
// includes any gaps below it. Every arriving STREAM frame has to fit inside the
// window advertised for its stream and inside the window advertised for the connection.
export const maxEventBytes = 65536;

function count(value, maximum = Number.MAX_SAFE_INTEGER) {
  if (!Number.isSafeInteger(value) || value < 0 || value > maximum) {
    throw new RangeError("count outside model range");
  }
  return value;
}

function endOffset(offset, length) {
  count(offset);
  count(length, maxEventBytes);
  return count(offset + length);
}

export class Credit {
  streams = new Map();

  constructor(streamWindow, connectionWindow) {
    this.window = count(streamWindow);
    this.connectionLimit = count(connectionWindow);
    this.used = 0;
  }

  state(id) {
    if (!this.streams.has(id)) {
      this.streams.set(id, { high: 0, read: 0, pending: new Set(), limit: this.window });
    }
    return this.streams.get(id);
  }

  // A STREAM frame carrying bytes [offset, offset + length) arrives on stream id.
  // Returns false when the peer has exceeded what we advertised (FLOW_CONTROL_ERROR).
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

  // The application reads the next contiguous bytes of a stream. Reading slides both
  // advertised limits forward by the same amount (MAX_STREAM_DATA and MAX_DATA).
  consume(id, bytes) {
    const stream = this.state(id);
    const end = endOffset(stream.read, bytes);
    if (!Number.isSafeInteger(this.connectionLimit + bytes) || !Number.isSafeInteger(stream.limit + bytes)) {
      throw new RangeError("advertised limit exceeds model range");
    }
    for (let i = stream.read; i < end; i++) {
      if (!stream.pending.has(i)) return false;
    }
    for (let i = stream.read; i < end; i++) stream.pending.delete(i);
    stream.read = end;
    stream.limit += bytes;
    this.connectionLimit += bytes;
    return true;
  }

  // Absolute limits currently advertised to the peer.
  limits(id) {
    return { stream: this.state(id).limit, connection: this.connectionLimit };
  }

  // Bytes the peer may still send before each limit is reached.
  headroom(id) {
    const stream = this.state(id);
    return { stream: stream.limit - stream.high, connection: this.connectionLimit - this.used };
  }
}
