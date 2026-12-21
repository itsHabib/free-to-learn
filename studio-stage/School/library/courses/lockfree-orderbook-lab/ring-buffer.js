// Classic script for file:// reading; CommonJS exposes the same API to node --test.
(() => {
  'use strict';

  // One producer owns head, one consumer owns tail. Separate counters by 64 bytes.
  // All N slots are usable. Unsigned distance distinguishes wrapped full and empty.
  // A shared backing store supports two agents; the private fallback powers the lab.
  const HEAD = 0;
  const TAIL = 16;
  const PAYLOAD_OFFSET = 128;

  class SpscRing {
    constructor(capacity, backing) {
      if (!Number.isInteger(capacity) || capacity < 1 || capacity > 0x40000000 ||
          (capacity & (capacity - 1)) !== 0) throw new RangeError('Capacity must be a power of two');
      const bytes = PAYLOAD_OFFSET + capacity * Int32Array.BYTES_PER_ELEMENT;
      const BufferType = typeof SharedArrayBuffer === 'function' ? SharedArrayBuffer : ArrayBuffer;
      this.buffer = backing === undefined ? new BufferType(bytes) : backing;
      this.shared = typeof SharedArrayBuffer === 'function' && this.buffer instanceof SharedArrayBuffer;
      if ((!this.shared && !(this.buffer instanceof ArrayBuffer)) || this.buffer.byteLength !== bytes) {
        throw new RangeError('Backing store must match capacity');
      }
      this.capacity = capacity;
      this.mask = capacity - 1;
      this.counters = new Uint32Array(this.buffer, 0, PAYLOAD_OFFSET / 4);
      this.slots = new Int32Array(this.buffer, PAYLOAD_OFFSET, capacity);
    }

    get head() { return this.shared ? Atomics.load(this.counters, HEAD) : this.counters[HEAD]; }
    get tail() { return this.shared ? Atomics.load(this.counters, TAIL) : this.counters[TAIL]; }
    // Intended for the single-threaded inspector or a paused queue.
    get size() { return (this.head - this.tail) >>> 0; }

    push(value) {
      if (!Number.isInteger(value) || value < -2147483648 || value > 2147483647) {
        throw new RangeError('Ring payload must fit in a signed 32-bit slot');
      }
      const head = this.head;
      if (((head - this.tail) >>> 0) === this.capacity) return false;
      this.slots[head & this.mask] = value;
      if (this.shared) Atomics.store(this.counters, HEAD, head + 1);
      else this.counters[HEAD] = head + 1;
      return true;
    }

    peek() {
      const tail = this.tail;
      return tail === this.head ? null : this.slots[tail & this.mask];
    }

    pop() {
      const tail = this.tail;
      if (tail === this.head) return null;
      const value = this.slots[tail & this.mask];
      if (this.shared) Atomics.store(this.counters, TAIL, tail + 1);
      else this.counters[TAIL] = tail + 1;
      return value;
    }
  }

  // A C++ message-passing witness with two atomic cells, payload and flag.
  // Each step describes what the consumer can see, not global instruction time.
  function publicationTrace(order) {
    if (!['relaxed', 'release-acquire'].includes(order)) throw new RangeError('Unknown memory order');
    const ordered = order === 'release-acquire';
    return [
      { actor: 'Both', text: 'The slot and its ready flag start at zero.', flag: 0, value: 0 },
      { actor: 'Producer', text: 'Write 42 into the slot. The reader has yet to observe this write.', flag: 0, value: 0 },
      { actor: 'Producer', text: ordered ? 'Publish ready with a release store.' : 'Publish ready with a relaxed store.', flag: 0, value: 0 },
      { actor: 'Consumer', text: ordered ? 'An acquire load sees ready = 1. The payload write now happens before the next read.'
        : 'A relaxed load sees ready = 1. The earlier write to a different cell can still be unseen.', flag: 1, value: ordered ? 42 : 0 },
      { actor: 'Consumer', text: ordered ? 'Read slot 42. Observing this release rules out the old value.'
        : 'Read slot 0. This is one allowed outcome with both cells atomic.', flag: 1, value: ordered ? 42 : 0 }
    ];
  }

  function contentionTrace(backoff) {
    // Two producers have three reservations each. At a tie both snapshot head;
    // A wins the scheduled CAS, then B tries against the same old value.
    const remaining = [3, 3];
    const ready = [0, 0];
    const steps = [];
    let head = 0, attempts = 0, failures = 0;
    function record(text) { steps.push({ text, head, attempts, failures }); }
    record('A and B each need three tickets. The next ticket is 0.');
    for (let tick = 0; remaining[0] || remaining[1]; tick++) {
      const snapshot = head;
      for (let p = 0; p < 2; p++) {
        if (!remaining[p] || tick < ready[p]) continue;
        const name = p === 0 ? 'A' : 'B';
        attempts++;
        if (snapshot === head) {
          head++;
          remaining[p]--;
          record(name + ' sees ' + snapshot + ' and claims ticket ' + snapshot + '.');
          continue;
        }
        failures++;
        ready[p] = tick + (backoff ? 3 : 1);
        record(name + ' expected ' + snapshot + ', but sees ' + head + '. ' +
          (backoff ? 'Skip the next two turns before rereading.' : 'Reread on the next turn.'));
      }
    }
    return { steps, head, attempts, failures };
  }

  class EpochGuard {
    constructor() {
      this.epoch = 1;
      this.readers = new Map();
    }
    enter(reader) {
      if (this.readers.has(reader)) throw new Error('Reader already pinned');
      this.readers.set(reader, this.epoch);
    }
    retire() { return this.epoch++; }
    leave(reader) {
      if (!this.readers.delete(reader)) throw new Error('Reader is not pinned');
    }
    canReuse(retiredAt) {
      for (const epoch of this.readers.values()) if (epoch <= retiredAt) return false;
      return true;
    }
  }

  function reclamationTrace(mode) {
    if (!['unsafe', 'tag', 'epoch'].includes(mode)) throw new RangeError('Unknown reuse policy');
    const guard = new EpochGuard();
    const steps = [];
    let head = 'A', tag = 0, pinned = false, retired = false;
    function record(text) { steps.push({ text, head, tag, pinned, retired }); }
    function changeHead(slot) { head = slot; tag++; }
    record('Free list A → B → C. The first reader wants A.');
    if (mode === 'epoch') { guard.enter(1); pinned = true; }
    const oldHead = head, oldTag = tag, oldNext = 'B';
    record(pinned ? 'Reader 1 enters the current epoch before reading A and its next slot B.'
      : 'Reader 1 saves A and its next slot B, then pauses.');
    changeHead('B');
    const retiredAt = guard.retire();
    retired = true;
    record('Reader 2 removes A. It sets A aside for reuse.');
    changeHead('C');
    record('Reader 2 takes B for live work. The free list now starts at C.');
    const reused = guard.canReuse(retiredAt);
    if (reused) { changeHead('A'); retired = false; }
    record(reused ? 'Reader 2 reuses A and puts it back before C. B is still busy.'
      : 'Reader 1 is still pinned. A stays out of the free list.');
    const accepted = head === oldHead && (mode !== 'tag' || tag === oldTag);
    if (accepted) changeHead(oldNext);
    record(accepted ? 'The address matches. The stale swap puts busy B on the free list.'
      : 'The saved head or tag differs. The stale swap fails and must retry.');
    if (pinned) {
      guard.leave(1); pinned = false;
      if (guard.canReuse(retiredAt)) { changeHead('A'); retired = false; }
      record('Reader 1 leaves. A can now be reused after the old read has ended.');
    }
    return { steps, accepted, reused, safe: head !== 'B' };
  }

  const api = { SpscRing, publicationTrace, contentionTrace, EpochGuard, reclamationTrace };
  Object.assign(globalThis.LockfreeLab ||= {}, api);
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
