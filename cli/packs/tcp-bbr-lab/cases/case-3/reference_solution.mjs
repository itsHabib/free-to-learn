// BBR-style sender core for one connection. The transport calls
//   nextSendSchedule(ctrl, now)  before every transmission attempt,
//   onPacketSent(ctrl, event)    when a packet leaves the host, and
//   onAckReceived(ctrl, event)   when the peer acknowledges that packet.
// Rates are packets per millisecond, times are milliseconds, sizes are packets.

const STARTUP_GAIN = 2.77
const DRAIN_GAIN = 1 / 2.77
const CYCLE_GAINS = [1.25, 0.75, 1, 1, 1, 1, 1, 1]
const CWND_GAIN = 2
const PROBE_RTT_PACKETS = 4
const BW_WINDOW_ROUNDS = 10
const FULL_PIPE_GROWTH = 1.25
const FULL_PIPE_ROUNDS = 3

export function createController(options = {}) {
  const { minRttWindowMs = 10000, probeRttHoldMs = 200, initialWindow = 10 } = options
  for (const value of [minRttWindowMs, probeRttHoldMs, initialWindow]) {
    if (!(Number.isFinite(value) && value > 0)) throw new RangeError('Controller options must be positive and finite')
  }
  return {
    minRttWindowMs,
    probeRttHoldMs,
    initialWindow,
    mode: 'STARTUP',
    nextSeq: 1,
    outstanding: new Map(), // seq -> what the sender knew when the packet left
    delivered: 0, // packets acknowledged so far
    deliveredAtMs: 0, // clock reading when `delivered` last changed
    firstSentAtMs: 0, // send time of the packet that opened the current sampling window
    appLimitedMark: 0, // delivered count that ends the app-limited bubble; 0 means not limited
    bwPeaks: [], // one { round, rate } per round, newest last
    btlBw: 0,
    round: 0,
    roundEndsAt: 0, // delivered count that closes the current round
    minRttMs: Infinity,
    minRttStampMs: 0,
    pipeFilled: false,
    fullBw: 0,
    fullBwRounds: 0,
    cycleIndex: 0,
    cycleStampMs: 0,
    holdUntilMs: null, // end of the PROBE_RTT hold timer; null until in-flight reaches the floor
    probeRttRoundTarget: null, // delivered count when in-flight reached the floor
    probeRttRoundDone: false, // a packet sent at the floor has been ACKed
    nextSendAtMs: 0,
  }
}

function pacingGain(ctrl) {
  if (ctrl.mode === 'STARTUP') return STARTUP_GAIN
  if (ctrl.mode === 'DRAIN') return DRAIN_GAIN
  return ctrl.mode === 'PROBE_BW' ? CYCLE_GAINS[ctrl.cycleIndex] : 1
}

// In-flight ceiling: twice the pipe (rate x base round trip), or 4 packets while probing the base delay.
function inflightCap(ctrl) {
  if (ctrl.mode === 'PROBE_RTT') return PROBE_RTT_PACKETS
  if (!(ctrl.btlBw > 0) || !Number.isFinite(ctrl.minRttMs)) return ctrl.initialWindow
  return Math.max(ctrl.initialWindow, Math.ceil(CWND_GAIN * ctrl.btlBw * ctrl.minRttMs))
}

export function nextSendSchedule(ctrl, now) {
  if (!Number.isFinite(now) || now < 0) throw new RangeError('The clock must be a nonnegative finite time')
  const cap = inflightCap(ctrl)
  const inflight = ctrl.outstanding.size
  return {
    canSend: inflight < cap,
    sendAt: Math.max(now, ctrl.nextSendAtMs),
    pacingRate: pacingGain(ctrl) * ctrl.btlBw,
    inflightCap: cap,
    inflight,
    mode: ctrl.mode,
  }
}

export function onPacketSent(ctrl, { now, appLimited = false }) {
  if (!Number.isFinite(now) || now < 0) throw new RangeError('The clock must be a nonnegative finite time')
  if (ctrl.outstanding.size === 0) {
    // Nothing was in flight, so restart the sampling window: idle time is not slow delivery.
    ctrl.firstSentAtMs = now
    ctrl.deliveredAtMs = now
  }
  // The application ran dry at this packet. Everything sent until the pipe has flushed
  // past this mark measures the application, not the link.
  if (appLimited) ctrl.appLimitedMark = ctrl.delivered + ctrl.outstanding.size + 1
  const record = {
    seq: ctrl.nextSeq++,
    sentAtMs: now,
    deliveredAtSend: ctrl.delivered,
    deliveredAtMsAtSend: ctrl.deliveredAtMs,
    firstSentAtMs: ctrl.firstSentAtMs,
    appLimited: ctrl.appLimitedMark > 0,
  }
  ctrl.outstanding.set(record.seq, record)
  const rate = pacingGain(ctrl) * ctrl.btlBw
  // Pacing credit is never banked: time spent idle or held back by the cap is gone.
  ctrl.nextSendAtMs = Math.max(now, ctrl.nextSendAtMs) + (rate > 0 ? 1 / rate : 0)
  return { seq: record.seq, sentAtMs: now, appLimited: record.appLimited, inflight: ctrl.outstanding.size }
}

function recordBandwidth(ctrl, rate, appLimited) {
  // An app-limited sample may confirm a higher rate. It never lowers the estimate or ages out the proven peak.
  if (appLimited && rate < ctrl.btlBw) return
  const peaks = ctrl.bwPeaks.filter(peak => peak.round > ctrl.round - BW_WINDOW_ROUNDS)
  const newest = peaks[peaks.length - 1]
  if (newest && newest.round === ctrl.round) newest.rate = Math.max(newest.rate, rate)
  else peaks.push({ round: ctrl.round, rate })
  ctrl.bwPeaks = peaks
  ctrl.btlBw = Math.max(...peaks.map(peak => peak.rate))
}

function trackMinRtt(ctrl, rttMs, now) {
  const expired = Number.isFinite(ctrl.minRttMs) && now - ctrl.minRttStampMs >= ctrl.minRttWindowMs
  if (rttMs <= ctrl.minRttMs || expired) {
    ctrl.minRttMs = rttMs
    ctrl.minRttStampMs = now
  }
  return expired
}

function holdProbeRtt(ctrl, now, record) {
  // Samples taken while the pipe is deliberately starved say nothing about the link's rate.
  ctrl.appLimitedMark = Math.max(1, ctrl.delivered + ctrl.outstanding.size)
  if (ctrl.holdUntilMs === null) {
    if (ctrl.outstanding.size > PROBE_RTT_PACKETS) return
    // In-flight has reached the floor: start the hold timer and a packet-timed round together.
    ctrl.holdUntilMs = now + ctrl.probeRttHoldMs
    ctrl.probeRttRoundTarget = ctrl.delivered
    ctrl.probeRttRoundDone = false
    return
  }
  // Only a packet that left after in-flight reached the floor can close that round.
  // An ACK for an older packet measured the path while it was still loaded.
  if (record.deliveredAtSend >= ctrl.probeRttRoundTarget) ctrl.probeRttRoundDone = true
  // Leaving takes both: the hold timer and one full round at the floor.
  if (now < ctrl.holdUntilMs || !ctrl.probeRttRoundDone) return
  ctrl.minRttStampMs = now
  ctrl.mode = ctrl.pipeFilled ? 'PROBE_BW' : 'STARTUP'
  ctrl.cycleIndex = 0
  ctrl.cycleStampMs = now
}

function advanceMode(ctrl, { now, roundStart, expired, record }) {
  const appLimited = record.appLimited
  if (expired && ctrl.mode !== 'PROBE_RTT') {
    ctrl.mode = 'PROBE_RTT'
    ctrl.holdUntilMs = null
    ctrl.probeRttRoundTarget = null
    ctrl.probeRttRoundDone = false
  }
  if (ctrl.mode === 'PROBE_RTT') return holdProbeRtt(ctrl, now, record)
  if (ctrl.mode === 'STARTUP') {
    if (!roundStart || appLimited) return
    if (ctrl.btlBw >= ctrl.fullBw * FULL_PIPE_GROWTH) {
      ctrl.fullBw = ctrl.btlBw
      ctrl.fullBwRounds = 0
    } else if (++ctrl.fullBwRounds >= FULL_PIPE_ROUNDS) {
      ctrl.pipeFilled = true
      ctrl.mode = 'DRAIN'
    }
    return
  }
  if (ctrl.mode === 'DRAIN') {
    if (ctrl.outstanding.size > ctrl.btlBw * ctrl.minRttMs) return
    ctrl.mode = 'PROBE_BW'
    ctrl.cycleIndex = 0
    ctrl.cycleStampMs = now
    return
  }
  // PROBE_BW: every gain phase lasts one base round trip, then the next phase starts its own clock.
  if (now - ctrl.cycleStampMs >= ctrl.minRttMs) {
    ctrl.cycleIndex = (ctrl.cycleIndex + 1) % CYCLE_GAINS.length
    ctrl.cycleStampMs = now
  }
}

export function onAckReceived(ctrl, { seq, now }) {
  const record = ctrl.outstanding.get(seq)
  // A duplicate or unknown ACK delivers nothing new, so it must not move any counter.
  if (!record) return null
  if (!Number.isFinite(now) || now < record.sentAtMs) throw new RangeError('An ACK cannot arrive before its packet left')
  ctrl.outstanding.delete(seq)
  ctrl.delivered += 1
  ctrl.deliveredAtMs = now
  if (ctrl.appLimitedMark > 0 && ctrl.delivered > ctrl.appLimitedMark) ctrl.appLimitedMark = 0

  // Delivery rate: packets delivered since this packet left, over the longer of the send and ACK intervals.
  const rttMs = now - record.sentAtMs
  const interval = Math.max(record.sentAtMs - record.firstSentAtMs, now - record.deliveredAtMsAtSend)
  const rate = interval > 0 ? (ctrl.delivered - record.deliveredAtSend) / interval : 0
  ctrl.firstSentAtMs = record.sentAtMs

  const roundStart = record.deliveredAtSend >= ctrl.roundEndsAt
  if (roundStart) {
    ctrl.round += 1
    ctrl.roundEndsAt = ctrl.delivered
  }
  recordBandwidth(ctrl, rate, record.appLimited)
  const expired = trackMinRtt(ctrl, rttMs, now)
  advanceMode(ctrl, { now, roundStart, expired, record })
  return {
    seq,
    rttMs,
    rate,
    appLimited: record.appLimited,
    mode: ctrl.mode,
    cycleIndex: ctrl.cycleIndex,
    btlBw: ctrl.btlBw,
    minRttMs: ctrl.minRttMs,
    inflight: ctrl.outstanding.size,
  }
}
