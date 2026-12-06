// Two fighters run a movement drill in separate lanes; 256 units equal one pixel.
// A packet is { frame, axis }. No remote packet means the last direction is held.
function checkAxis(axis) {
  if (!Number.isInteger(axis) || Math.abs(axis) > 1) {
    throw new RangeError("axis must be -1, 0, or 1");
  }
}

function move(fighter, axis) {
  const target = axis * 256;
  const change = Math.max(-64, Math.min(64, target - fighter.v));
  const v = fighter.v + change;
  return { x: fighter.x + v, v };
}

export class RollbackSession {
  #state = { frame: 0, home: { x: 0, v: 0 }, away: { x: 0, v: 0 }, lastAxis: 0 };
  #history = new Map();
  #confirmed = new Map();
  #depth;

  constructor(depth = 12) {
    if (!Number.isSafeInteger(depth) || depth < 1) throw new RangeError("bad history depth");
    this.#depth = depth;
  }

  read() {
    const { frame, home, away } = this.#state;
    return { frame, home: { ...home }, away: { ...away } };
  }

  #simulate(localAxis) {
    const before = this.#state;
    const usedAxis = this.#confirmed.get(before.frame) ?? before.lastAxis;
    this.#history.set(before.frame, { before, localAxis, usedAxis });
    this.#state = {
      frame: before.frame + 1,
      home: move(before.home, localAxis),
      away: move(before.away, usedAxis),
      lastAxis: usedAxis
    };
  }

  tick(localAxis) {
    checkAxis(localAxis);
    this.#simulate(localAxis);
    const expired = this.#state.frame - this.#depth - 1;
    this.#history.delete(expired);
    this.#confirmed.delete(expired);
  }

  // Return a replay receipt. The present is the next frame to simulate.
  deliver(packets) {
    const present = this.#state.frame;
    const batch = new Map();
    for (const { frame, axis } of packets) {
      if (!Number.isSafeInteger(frame) || frame < Math.max(0, present - this.#depth) ||
          frame > present + this.#depth) throw new RangeError("packet outside input window");
      checkAxis(axis);
      const known = batch.get(frame) ?? this.#confirmed.get(frame);
      if (known !== undefined && known !== axis) throw new Error("conflicting confirmation");
      batch.set(frame, axis);
    }

    let from = present;
    const byFrame = [...batch].sort(([left], [right]) => left - right);
    for (const [frame, axis] of byFrame) {
      this.#confirmed.set(frame, axis);
      if (frame < present && this.#history.get(frame).usedAxis !== axis) {
        from = frame;
      }
    }

    if (from === present) return { from: null, count: 0 };
    this.#state = this.#history.get(from).before;
    for (let frame = from; frame < present; frame++) {
      this.#simulate(this.#history.get(frame).localAxis);
    }
    return { from, count: present - from };
  }
}
