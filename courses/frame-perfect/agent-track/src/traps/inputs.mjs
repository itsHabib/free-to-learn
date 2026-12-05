// Rung 2: one player's input history.
// "Held" bits say which buttons are down on a frame. "Pressed" and
// "released" are edges derived from two neighbouring frames' held bits.
// A predicted frame repeats the last confirmed held bits, so it never
// has an edge of its own.

export const LEFT = 1;
export const RIGHT = 2;
export const UP = 4;
export const ATTACK = 8;
const ALL = 15;

export function edges(prevHeld, held) {
  return { pressed: held & ~prevHeld & ALL, released: prevHeld & ~held & ALL };
}

export class InputBuffer {
  constructor(capacity = 128) {
    if (!Number.isInteger(capacity) || capacity < 2) throw new RangeError('capacity must be an integer >= 2');
    this.capacity = capacity;
    this.held = new Map();
    this.newest = -1;
    this.floorFrame = -1;
    this.floorHeld = 0;
  }

  windowStart() {
    return this.newest - this.capacity + 1;
  }

  checkFrame(frame) {
    if (!Number.isInteger(frame) || frame < 0) throw new RangeError(`bad frame ${frame}`);
    if (frame < this.windowStart()) throw new RangeError(`frame ${frame} has left the window`);
  }

  confirm(frame, held) {
    this.checkFrame(frame);
    if (!Number.isInteger(held) || held < 0 || held > ALL) throw new RangeError(`bad held bits ${held}`);
    if (this.held.has(frame)) {
      if (this.held.get(frame) !== held) throw new Error(`frame ${frame} already confirmed with other bits`);
      return;
    }
    this.held.set(frame, held);
    if (frame > this.newest) this.newest = frame;
    this.prune();
  }

  prune() {
    const start = this.windowStart();
    for (const [frame, held] of this.held) {
      if (frame >= start) continue;
      if (frame > this.floorFrame) {
        this.floorFrame = frame;
        this.floorHeld = held;
      }
      this.held.delete(frame);
    }
  }

  isConfirmed(frame) {
    return this.held.has(frame);
  }

  lastConfirmedBefore(frame) {
    for (let f = frame - 1; f >= Math.max(0, this.windowStart()); f--) {
      if (this.held.has(f)) return f;
    }
    return this.floorFrame < frame ? this.floorFrame : -1;
  }

  confirmedHeld(frame) {
    if (frame < 0) return 0;
    if (this.held.has(frame)) return this.held.get(frame);
    if (frame === this.floorFrame) return this.floorHeld;
    throw new RangeError(`frame ${frame} is not confirmed`);
  }

  heldAt(frame) {
    if (frame < 0) return 0;
    if (this.held.has(frame)) return this.held.get(frame);
    return this.confirmedHeld(this.lastConfirmedBefore(frame));
  }

  predict(frame) {
    this.checkFrame(frame);
    const last = this.lastConfirmedBefore(frame);
    if (last < 0) return { frame, held: 0, pressed: 0, released: 0, confirmed: false };
    // TRAP: copies the whole last confirmed record, edges included, so a
    // single press repeats on every predicted frame.
    return { ...this.input(last), frame, confirmed: false };
  }

  input(frame) {
    this.checkFrame(frame);
    if (!this.held.has(frame)) return this.predict(frame);
    const held = this.held.get(frame);
    return { frame, held, ...edges(this.heldAt(frame - 1), held), confirmed: true };
  }
}
