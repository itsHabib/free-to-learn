// net-sim.js — one bottleneck link, a drop-tail queue, and senders that
// react to ACKs. Time runs in 1 ms ticks. Packets are 1500 bytes.
import { BBR } from './bbr.js';

export const PKT_BYTES = 1500;
export const pktsPerMs = (mbps) => (mbps * 1e6) / 8 / PKT_BYTES / 1000;
export const mbpsFromPkts = (pkts, ms) => (pkts * PKT_BYTES * 8) / (ms / 1000) / 1e6;
// Bandwidth-delay product: packets the pipe itself holds with no queue.
export const bdpPackets = (mbps, rttMs) => pktsPerMs(mbps) * rttMs;

// ---------- loss-based controllers ----------
export class Reno {
  constructor({ initialCwnd = 10 } = {}) {
    this.name = 'reno'; this.cwnd = initialCwnd; this.ssthresh = Infinity;
    this.lastLoss = -Infinity; this.rttEst = 100; this.pacingRate = null;
  }
  onAck({ rttSample }) {
    this.rttEst = rttSample;
    if (this.cwnd < this.ssthresh) this.cwnd += 1;        // slow start: +1 per ACK
    else this.cwnd += 1 / this.cwnd;                      // avoidance: +1 per round trip
  }
  onLoss(now) {
    if (now - this.lastLoss < this.rttEst) return;        // one cut per round trip
    this.lastLoss = now;
    this.ssthresh = Math.max(Math.floor(this.cwnd / 2), 2);
    this.cwnd = this.ssthresh;                            // multiplicative decrease
  }
}

export class Cubic {
  constructor({ initialCwnd = 10, C = 0.4, beta = 0.7 } = {}) {
    this.name = 'cubic'; this.cwnd = initialCwnd; this.ssthresh = Infinity;
    this.C = C; this.beta = beta; this.wMax = 0; this.K = 0; this.epoch = -1;
    this.lastLoss = -Infinity; this.rttEst = 100; this.pacingRate = null;
  }
  // W(t) = C * (t - K)^3 + Wmax, with t in seconds since the last loss.
  static window(t, wMax, C = 0.4, beta = 0.7) {
    const K = Math.cbrt((wMax * (1 - beta)) / C);
    return C * (t - K) ** 3 + wMax;
  }
  onAck({ now, rttSample }) {
    this.rttEst = rttSample;
    if (this.cwnd < this.ssthresh) { this.cwnd += 1; return; }
    if (this.epoch < 0) { this.epoch = now; this.wMax = this.cwnd; this.K = 0; }
    const t = (now - this.epoch) / 1000;
    const target = Math.max(Cubic.window(t, this.wMax, this.C, this.beta), this.cwnd);
    this.cwnd += (target - this.cwnd) / this.cwnd;        // step toward the curve
  }
  onLoss(now) {
    if (now - this.lastLoss < this.rttEst) return;
    this.lastLoss = now;
    this.wMax = this.cwnd; this.epoch = now;
    this.K = Math.cbrt((this.wMax * (1 - this.beta)) / this.C);
    this.cwnd = Math.max(this.cwnd * this.beta, 2);
    this.ssthresh = this.cwnd;
  }
}

export function makeController(name, opts = {}) {
  if (name === 'reno') return new Reno(opts);
  if (name === 'cubic') return new Cubic(opts);
  if (name === 'bbr') return new BBR(opts);
  throw new Error(`unknown controller ${name}`);
}

// ---------- pacing micro-lab (lesson 5): one burst into the bottleneck ----------
// n packets released in one go versus spread evenly over the RTT.
export function burstQueueTrace(n, rateMbps, rttMs, mode) {
  const rate = pktsPerMs(rateMbps);
  const trace = []; let q = 0, drain = 1, sendCredit = 0;  // idle link: one packet leaves at once
  const pace = n / rttMs;                                  // packets per ms when paced
  for (let t = 0; t < rttMs; t++) {
    if (mode === 'burst') { if (t === 0) q += n; }
    else { sendCredit += pace; while (sendCredit >= 1 && n > 0) { sendCredit -= 1; q += 1; n -= 1; } }
    drain += rate; while (drain >= 1 && q > 0) { drain -= 1; q -= 1; }
    if (q === 0) drain = Math.min(drain, 1);
    trace.push(q);
  }
  return trace;
}

// ---------- the main simulation ----------
export function simulate({
  bw = 10, rtt = 80, buffer = 512, durationMs = 10000,
  flows = [{ cc: 'reno' }], sampleEvery = 10, startBw = null,
} = {}) {
  const rate = pktsPerMs(bw);
  const queue = [];
  const senders = flows.map((f, i) => ({
    id: i, cc: makeController(f.cc, f.opts || {}), paced: f.paced ?? (f.cc === 'bbr'),
    startAt: f.startAt || 0, inflight: 0, delivered: 0, drops: 0, sent: 0,
    credit: 0, lossEvents: [], lastAckTime: 0, sentOfLastAcked: 0, lastRtt: rtt, maxRtt: 0, rttSum: 0, rttN: 0,
    trace: { cwnd: [], inflight: [], rtt: [], delivered: [], state: [], gain: [] },
  }));
  const acks = [];                                           // FIFO: constant delay after queue
  const trace = { t: [], queue: [], drops: [] };
  let drain = 0, totalDrops = 0, maxQueue = 0, queueSum = 0, now = 0;

  for (now = 0; now < durationMs; now++) {
    // 1. ACKs that have arrived.
    while (acks.length && acks[0].ackAt <= now) {
      const p = acks.shift(); const s = p.s;
      s.inflight--; s.delivered++;
      const rttSample = now - p.sent;
      s.lastRtt = rttSample; s.maxRtt = Math.max(s.maxRtt, rttSample); s.rttSum += rttSample; s.rttN++;
      // Delivery rate the BBR way: packets delivered since this one left,
      // over the longer of the send gap and the ACK gap.
      const interval = Math.max(p.sent - p.sentOfLastAcked, now - p.ackTimeAtSend, 1);
      const rateSample = (s.delivered - p.deliveredAtSend) / interval;
      s.lastAckTime = now; s.sentOfLastAcked = p.sent;
      s.cc.onAck({ now, rttSample, rateSample, delivered: s.delivered, inflight: s.inflight, pkt: p });
    }
    // 2. Loss notices (the sender learns of a drop about one round trip later).
    for (const s of senders) {
      while (s.lossEvents.length && s.lossEvents[0] <= now) { s.lossEvents.shift(); s.inflight--; s.cc.onLoss(now); }
    }
    // 3. Senders put packets on the link.
    for (const s of senders) {
      if (now < s.startAt) continue;
      const cwnd = s.cc.cwnd;
      let budget = 1000;                                      // sender's own link is fast
      if (s.paced && s.cc.pacingRate) { s.credit = Math.min(s.credit + s.cc.pacingRate, cwnd); budget = Math.floor(s.credit); }
      while (budget > 0 && s.inflight < cwnd) {
        budget--; if (s.paced && s.cc.pacingRate) s.credit -= 1;
        const p = { s, sent: now, deliveredAtSend: s.delivered, ackTimeAtSend: s.lastAckTime, sentOfLastAcked: s.sentOfLastAcked };
        s.inflight++; s.sent++;
        if (queue.length >= buffer) { s.drops++; totalDrops++; s.lossEvents.push(now + s.lastRtt); continue; }
        queue.push(p);
      }
    }
    // 4. The bottleneck drains at its fixed rate.
    drain += rate;
    while (drain >= 1 && queue.length) { drain -= 1; const p = queue.shift(); p.ackAt = now + rtt; acks.push(p); }
    if (!queue.length) drain = Math.min(drain, 1);      // an idle link stores no credit
    maxQueue = Math.max(maxQueue, queue.length); queueSum += queue.length;
    // 5. Record.
    if (now % sampleEvery === 0) {
      trace.t.push(now); trace.queue.push(queue.length); trace.drops.push(totalDrops);
      for (const s of senders) {
        s.trace.cwnd.push(s.cc.cwnd); s.trace.inflight.push(s.inflight); s.trace.rtt.push(s.lastRtt);
        s.trace.delivered.push(s.delivered); s.trace.state.push(s.cc.state || s.cc.name); s.trace.gain.push(s.cc.pacingGain ?? 1);
      }
    }
  }
  const bdp = bdpPackets(bw, rtt);
  return {
    bw, rtt, buffer, bdp, durationMs, trace, drops: totalDrops, maxQueue, avgQueue: queueSum / durationMs,
    maxQueueDelayMs: maxQueue / rate,
    flows: senders.map((s) => ({
      id: s.id, cc: s.cc.name, delivered: s.delivered, drops: s.drops, trace: s.trace,
      throughputMbps: mbpsFromPkts(s.delivered, durationMs - s.startAt),
      avgRtt: s.rttN ? s.rttSum / s.rttN : rtt, maxRtt: s.maxRtt, controller: s.cc,
      // steady-state numbers: the last half of the run
      steady: steadyStats(s, durationMs, sampleEvery),
    })),
    utilisation: senders.reduce((a, s) => a + s.delivered, 0) / (rate * durationMs),
  };
}
function steadyStats(s, durationMs, sampleEvery) {
  const half = Math.floor(s.trace.rtt.length / 2);
  const rtts = s.trace.rtt.slice(half);
  const delivered = s.trace.delivered;
  const pkts = delivered[delivered.length - 1] - delivered[half];
  const ms = (delivered.length - 1 - half) * sampleEvery;
  return { avgRtt: rtts.reduce((a, b) => a + b, 0) / rtts.length, maxRtt: Math.max(...rtts), throughputMbps: mbpsFromPkts(pkts, ms) };
}
