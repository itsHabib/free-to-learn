// Rung 4: keep two peers' clocks close.
// Frame advantage: how many frames this peer is ahead of where the other
// peer is now (its last reported frame plus the frames its message spent
// on the wire). Rift: half the difference of the two advantages. If the
// rift, averaged over a window of samples, stays above half the round
// trip in frames, the peer that is ahead waits one tick.

export const FRAME_MS = 1000 / 60;

export function halfRttFrames(rttMs, frameMs = FRAME_MS) {
  return Math.ceil(rttMs / 2 / frameMs);
}

export function frameAdvantage(localFrame, remoteFrame, rttMs, frameMs = FRAME_MS) {
  return localFrame - (remoteFrame + halfRttFrames(rttMs, frameMs));
}

export class TimeSync {
  constructor({ window = 30, frameMs = FRAME_MS } = {}) {
    if (!Number.isInteger(window) || window < 1) throw new RangeError('window must be a positive integer');
    this.window = window;
    this.frameMs = frameMs;
    this.rifts = [];
    this.threshold = 1;
  }

  sample({ localFrame, remoteFrame, remoteAdvantage, rttMs }) {
    const localAdvantage = frameAdvantage(localFrame, remoteFrame, rttMs, this.frameMs);
    const rift = (localAdvantage - remoteAdvantage) / 2;
    this.rifts.push(rift);
    if (this.rifts.length > this.window) this.rifts.shift();
    this.threshold = Math.max(1, halfRttFrames(rttMs, this.frameMs));
    return { localAdvantage, rift };
  }

  averageRift() {
    if (this.rifts.length === 0) return 0;
    return this.rifts.reduce((a, b) => a + b, 0) / this.rifts.length;
  }

  // Ticks to stall this frame: 0 or 1.
  recommend() {
    // TRAP: reacts to the latest instantaneous sample, with no averaging, so
    // every frame of a lag spike asks for another stall.
    const latest = this.rifts[this.rifts.length - 1];
    if (latest === undefined || latest <= this.threshold) return 0;
    return 1;
  }
}
