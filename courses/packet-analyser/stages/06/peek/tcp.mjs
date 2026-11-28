// One direction of a TCP connection, rebuilt as the byte stream the
// sender's program wrote. Every byte has a home: its offset in the
// stream, worked out from the segment's sequence number. A byte that
// arrives early waits in its home; `next` is the first home still
// empty, and each push delivers the bytes that just became contiguous.
//
// Sequence numbers are 32 bits and wrap past 2^32, so they are made
// relative to the first one with `>>> 0`, which wraps the same way.

import { FLAG } from './layers.mjs';

// Data at relative number 0 or wrapped past 2^31 lies before the
// stream began: sent before the first segment this capture saw.
const BEFORE_START = 2 ** 31;

export class Direction {
  // region: Direction
  constructor({ policy = 'first' } = {}) {
    this.policy = policy;
    this.isn = null; // absolute sequence number just before byte 0
    this.next = 1; // relative number of the first byte not delivered
    this.top = 0; // relative number just past the highest one seen
    this.fin = null; // relative number the FIN took
    this.conflicts = 0;
    this.deliveries = []; // { frame, from, to } in stream offsets
    this.buffer = new Uint8Array(0); // the stream, by offset
    this.known = new Uint8Array(0); // 1 where a byte has arrived
  }
  // endregion: Direction

  // region: push
  push({ frame, seq, flags, payload }) {
    if (this.isn === null) {
      this.isn = flags & FLAG.SYN ? seq : (seq - 1) >>> 0;
    }
    let rel = (seq - this.isn) >>> 0;
    if (flags & FLAG.SYN) rel += 1; // the SYN takes one number
    if (rel < 1 || rel >= BEFORE_START) {
      return { delivered: EMPTY, conflicts: 0 };
    }
    const control = flags & FLAG.FIN ? 1 : 0; // and so does the FIN
    if (control) this.fin = rel + payload.length;
    this.top = Math.max(this.top, rel + payload.length + control);
    const before = this.conflicts;
    this.reserve(rel - 1 + payload.length);
    for (let i = 0; i < payload.length; i++) {
      this.place(rel - 1 + i, payload[i]);
    }
    const from = this.next - 1;
    while (this.known[this.next - 1] === 1) this.next += 1;
    const to = this.next - 1;
    if (to > from) this.deliveries.push({ frame, from, to });
    const delivered = this.buffer.slice(from, to);
    return { delivered, conflicts: this.conflicts - before };
  }
  // endregion: push

  // One byte at its stream offset. A copy of a byte already here is a
  // retransmission; if it differs, it is a conflict, and the policy
  // says which copy the stream keeps, until the byte is delivered.
  place(at, byte) {
    if (this.known[at] === 0) {
      this.buffer[at] = byte;
      this.known[at] = 1;
      return;
    }
    if (this.buffer[at] !== byte) this.conflicts += 1;
    if (at < this.next - 1) return; // delivered: it can't be taken back
    if (this.policy === 'last') this.buffer[at] = byte;
  }

  // region: finish
  finish() {
    const held = [];
    const gaps = [];
    const end = this.fin === null ? this.top - 1 : this.fin - 1;
    let at = this.next - 1;
    while (at < end) {
      const known = this.known[at] === 1;
      let to = at + 1;
      while (to < end && (this.known[to] === 1) === known) to += 1;
      if (known) held.push({ at, bytes: this.buffer.slice(at, to) });
      else gaps.push({ at, length: to - at });
      at = to;
    }
    return { held, gaps };
  }
  // endregion: finish

  // The contiguous stream delivered so far, as each push delivered it.
  bytes() {
    return this.buffer.subarray(0, this.next - 1);
  }

  // How many of the stream offsets [from, to) already hold a byte.
  // Offsets past the end of `known` have not been reserved, so none
  // of them holds one.
  knownIn(from, to) {
    let count = 0;
    const end = Math.min(to, this.known.length);
    for (let at = Math.max(from, 0); at < end; at++) {
      count += this.known[at];
    }
    return count;
  }

  reserve(length) {
    if (this.buffer.length >= length) return;
    const size = Math.max(length, this.buffer.length * 2, 1024);
    this.buffer = grown(this.buffer, size);
    this.known = grown(this.known, size);
  }
}

const EMPTY = new Uint8Array(0);

function grown(array, size) {
  const bigger = new Uint8Array(size);
  bigger.set(array);
  return bigger;
}
