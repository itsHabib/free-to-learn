// bbr.js — BBR: Bottleneck Bandwidth and Round-trip propagation time.
// Two measurements (max_bw over the last 10 round trips, min_rtt over the
// last 10 s) and a small state machine set a pacing rate. Loss is ignored.
export const STARTUP_GAIN = 2 / Math.LN2;                 // 2.885: doubles sent rate every RTT
export const DRAIN_GAIN = 1 / STARTUP_GAIN;
export const PROBE_BW_GAINS = [1.25, 0.75, 1, 1, 1, 1, 1, 1]; // the 8-phase cycle
export const PROBE_RTT_CWND = 4;
export const PROBE_RTT_MS = 200;

// Keeps the largest value seen inside a window measured in rounds.
export class WindowedMax {
  constructor(windowRounds = 10) { this.window = windowRounds; this.samples = []; }
  update(value, round) {
    this.samples.push({ value, round });
    this.samples = this.samples.filter((s) => s.round > round - this.window);
    return this.get();
  }
  get() { return this.samples.reduce((m, s) => Math.max(m, s.value), 0); }
}

export class BBR {
  constructor({ initialCwnd = 10, minRttWindowMs = 10000, bwWindowRounds = 10 } = {}) {
    this.name = 'bbr';
    this.state = 'startup'; this.pacingGain = STARTUP_GAIN; this.cwndGain = 2;
    this.maxBwFilter = new WindowedMax(bwWindowRounds);
    this.maxBw = 0;                                        // packets per ms
    this.minRtt = Infinity; this.minRttStamp = 0; this.minRttWindowMs = minRttWindowMs;
    this.round = 0; this.nextRoundDelivered = 0;
    this.fullBw = 0; this.fullBwRound = 0; this.reachedFull = false;
    this.cycleIdx = 0; this.cycleStamp = 0;
    this.probeRttDoneStamp = null; this.priorState = null;
    this.initialCwnd = initialCwnd; this.history = [];     // [{now, state}] for the lab
  }
  get bdp() { return this.maxBw * (this.minRtt === Infinity ? 0 : this.minRtt); }
  get cwnd() {
    if (this.state === 'probe_rtt') return PROBE_RTT_CWND;
    return Math.max(Math.ceil(this.cwndGain * this.bdp), this.initialCwnd);
  }
  get pacingRate() {
    const bw = this.maxBw || this.initialCwnd / (this.minRtt === Infinity ? 100 : this.minRtt);
    return this.pacingGain * bw;
  }
  enter(state, now) {
    this.state = state; this.history.push({ now, state });
    if (state === 'startup') { this.pacingGain = STARTUP_GAIN; this.cwndGain = 2; }
    if (state === 'drain') { this.pacingGain = DRAIN_GAIN; this.cwndGain = 2; }
    if (state === 'probe_bw') { this.cycleIdx = 0; this.cycleStamp = now; this.pacingGain = PROBE_BW_GAINS[0]; this.cwndGain = 2; }
    if (state === 'probe_rtt') { this.pacingGain = 1; this.cwndGain = 1; this.probeRttDoneStamp = null; this.probeMin = Infinity; }
  }
  onAck({ now, rttSample, rateSample, delivered, inflight, pkt }) {
    // Round trips: one round ends when the packet sent at the last round's
    // delivered count is itself acked.
    if (pkt.deliveredAtSend >= this.nextRoundDelivered) { this.round++; this.nextRoundDelivered = delivered; }
    this.maxBw = this.maxBwFilter.update(rateSample, this.round);
    if (rttSample <= this.minRtt) { this.minRtt = rttSample; this.minRttStamp = now; }
    if (this.state === 'probe_rtt') this.probeMin = Math.min(this.probeMin, rttSample);
    this.step(now, inflight);
  }
  step(now, inflight) {
    const bdp = this.bdp;
    if (this.state === 'startup') {
      // Still growing? "full" after 3 rounds with < 25 % bandwidth growth.
      if (this.maxBw >= this.fullBw * 1.25) { this.fullBw = this.maxBw; this.fullBwRound = this.round; }
      else if (this.round >= this.fullBwRound + 3) { this.reachedFull = true; this.enter('drain', now); }
    } else if (this.state === 'drain') {
      if (inflight <= bdp) this.enter('probe_bw', now);
    } else if (this.state === 'probe_bw') {
      // 1.25: push extra packets in until inflight shows the pipe is fuller.
      // 0.75: pull back until the queue we just made has drained.
      // 1.00 x6: cruise at the measured rate.
      const elapsed = now - this.cycleStamp >= this.minRtt;
      const gain = this.pacingGain;
      const advance = gain > 1 ? (elapsed && (inflight >= 1.25 * bdp || now - this.cycleStamp > 3 * this.minRtt))
        : gain < 1 ? (elapsed || inflight <= bdp) : elapsed;
      if (advance) {
        this.cycleIdx = (this.cycleIdx + 1) % PROBE_BW_GAINS.length;
        this.cycleStamp = now; this.pacingGain = PROBE_BW_GAINS[this.cycleIdx];
      }
    } else if (this.state === 'probe_rtt') {
      if (this.probeRttDoneStamp === null && inflight <= PROBE_RTT_CWND) this.probeRttDoneStamp = now + PROBE_RTT_MS;
      if (this.probeRttDoneStamp !== null && now >= this.probeRttDoneStamp) {
        this.minRtt = Math.min(this.probeMin, this.minRtt); this.minRttStamp = now; // fresh min_rtt
        this.enter(this.reachedFull ? 'probe_bw' : 'startup', now);
      }
    }
    // min_rtt is stale after the window: go measure it with an almost-empty pipe.
    if (this.state !== 'probe_rtt' && now - this.minRttStamp > this.minRttWindowMs) this.enter('probe_rtt', now);
  }
  onLoss() { /* BBR does not react to a single loss. */ }
}
