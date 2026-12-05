import { endOffset } from '../byte-range.mjs';

// Indexed bytes represent the union of outstanding ranges. A map lets this small lab
// show exact byte ownership without allocating the empty space before a distant offset.
export class Receiver {
  constructor(mode) {
    if (!['tcp', 'quic'].includes(mode)) throw new RangeError('mode');
    this.mode = mode;
    this.buffers = new Map();
  }

  arrive(stream, offset, bytes) {
    endOffset(offset, bytes.length);
    for (const byte of bytes) {
      if (!Number.isInteger(byte) || byte < 0 || byte > 255) throw new RangeError('byte');
    }
    const key = this.mode === 'tcp' ? 'connection' : stream;
    const state = this.buffers.get(key) ?? { next: 0, pending: new Map() };
    this.buffers.set(key, state);
    for (const [index, byte] of bytes.entries()) {
      const position = offset + index;
      if (position >= state.next) state.pending.set(position, { stream, byte });
    }
    const ready = [];
    while (state.pending.has(state.next)) {
      ready.push(state.pending.get(state.next));
      state.pending.delete(state.next++);
    }
    return ready;
  }
}
