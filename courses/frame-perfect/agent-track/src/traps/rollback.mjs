// Rung 3: a rollback session for one local and one remote player.
// Each frame runs at once with a predicted remote input. When real remote
// inputs arrive (late, out of order, several at a time), the session finds
// the earliest frame it guessed wrong, loads the snapshot taken before that
// frame and replays every frame up to the present.

// Imports the reference arena and inputs so this file carries only its own trap.
import { initialState, step, checksum, SnapshotRing } from '../reference/arena.mjs';
import { InputBuffer } from '../reference/inputs.mjs';

export class RollbackSession {
  constructor({ localPlayer = 0, maxRollback = 12 } = {}) {
    if (localPlayer !== 0 && localPlayer !== 1) throw new RangeError('localPlayer must be 0 or 1');
    this.localPlayer = localPlayer;
    this.maxRollback = maxRollback;
    this.state = initialState();
    this.ring = new SnapshotRing(maxRollback + 2);
    this.remote = new InputBuffer(maxRollback * 4 + 8);
    this.local = new Map();
    this.used = new Map();
    this.pending = [];
    this.stats = { rollbacks: 0, resimFrames: 0, lastRollbackFrame: -1 };
  }

  get frame() {
    return this.state.frame;
  }

  receiveRemote(frame, held) {
    if (frame < this.frame - this.maxRollback) {
      throw new RangeError(`remote frame ${frame} is older than the rollback window`);
    }
    this.pending.push({ frame, held });
  }

  // Apply every pending remote input, then roll back once if needed.
  sync() {
    let target = -1;
    this.pending.sort((a, b) => a.frame - b.frame);
    for (const { frame, held } of this.pending) {
      this.remote.confirm(frame, held);
      if (frame >= this.frame || held === this.used.get(frame)) continue;
      // TRAP: keeps the last mispredicted frame it saw, not the earliest, so
      // frames between the earliest miss and this one keep the wrong input.
      target = frame;
    }
    this.pending = [];
    if (target >= 0) this.rollbackTo(target);
  }

  rollbackTo(target) {
    const end = this.frame;
    const snapshot = this.ring.load(target);
    if (!snapshot) throw new RangeError(`no snapshot for frame ${target}`);
    this.state = snapshot;
    this.stats.rollbacks += 1;
    this.stats.lastRollbackFrame = target;
    this.stats.resimFrames += end - target;
    while (this.frame < end) this.simulateFrame();
  }

  simulateFrame() {
    const f = this.frame;
    this.ring.save(f, this.state);
    const remoteHeld = this.remote.input(f).held;
    const localHeld = this.local.get(f);
    this.used.set(f, remoteHeld);
    const inputs = this.localPlayer === 0 ? [localHeld, remoteHeld] : [remoteHeld, localHeld];
    step(this.state, inputs);
  }

  advance(localHeld) {
    this.sync();
    this.local.set(this.frame, localHeld);
    this.simulateFrame();
    const old = this.frame - this.maxRollback - 3;
    this.local.delete(old);
    this.used.delete(old);
    return this.frame;
  }

  checksum() {
    return checksum(this.state);
  }
}
