import { Bottleneck } from './rung-01.mjs'
import { deliveryRate } from './rung-02.mjs'
import { Model } from './rung-03.mjs'
import { Pacer } from './rung-04.mjs'
import { Events, generator } from '../experiments.mjs'

// Independent FIFO senders. Only the link knows the capacity and the loss coin.
export function shareWith(Controller, {
  seed = 19, loss = 0.01, starts = [0, 650], durationMs = 36000,
  packetMs = 1, propagationMs = 49, slots = 300,
} = {}) {
  if (!starts.length || starts.some(t => !Number.isFinite(t) || t < 0 || t >= durationMs)) {
    throw new RangeError('Every sender must start inside the run')
  }
  if (!(loss >= 0 && loss <= 1)) throw new RangeError('Loss probability must be between zero and one')
  const random = generator(seed)
  const link = new Bottleneck({ packetMs, slots })
  const events = new Events()
  const flows = starts.map(start => ({
    model: new Controller(), pacer: new Pacer(),
    inflight: 0, delivered: 0, measured: 0, sent: 0, wireLoss: 0, tailLoss: 0,
    lastAck: start, lastAckedSend: start, nextRoundDelivered: 0,
    minSample: Infinity, peakSample: 0, roundLimited: true, pending: false, history: [],
  }))
  const overlapStart = Math.max(...starts)
  const measureFrom = overlapStart + (durationMs - overlapStart) / 2
  const waits = []
  function schedule(id, now) {
    const f = flows[id]
    if (f.pending || f.inflight >= f.model.cwnd) return
    f.pending = true
    events.add(Math.max(now, f.pacer.nextMs), { kind: 'send', id })
  }
  starts.forEach((start, id) => schedule(id, start))
  for (let e = events.next(); e && e.time < durationMs; e = events.next()) {
    const now = e.time
    const f = flows[e.id]
    const m = f.model
    if (e.kind === 'send') {
      f.pending = false
      if (f.inflight >= m.cwnd) continue
      const pacingRate = m.gain * (m.bandwidth || 0.1)
      f.pacer.release({ now, untilMs: now + 1 / pacingRate, cwnd: 1, inflight: 0, packetsPerMs: pacingRate })
      const packet = link.arrive(now)
      const erased = !packet.dropped && random() < loss
      if (erased) f.wireLoss++
      if (packet.dropped) f.tailLoss++
      if (!packet.dropped && now >= measureFrom) waits.push(packet.waitMs)
      const returnAt = packet.dropped ? now + (Number.isFinite(m.baseMs) ? m.baseMs : 100) : packet.finishMs + propagationMs
      f.sent++
      f.inflight++
      events.add(returnAt, {
        kind: erased || packet.dropped ? 'loss' : 'ack', id: e.id, sent: now,
        priorDelivered: f.delivered, priorAck: f.lastAck, priorSend: f.lastAckedSend,
        limited: m.state === 'ProbeRTT',
      })
    } else {
      f.inflight--
      if (e.kind === 'ack') {
        f.delivered++
        if (now >= measureFrom) f.measured++
        const rtt = now - e.sent
        const rate = deliveryRate({
          packets: f.delivered - e.priorDelivered, sendMs: e.sent - e.priorSend,
          ackMs: now - e.priorAck,
        })
        f.lastAck = now
        f.lastAckedSend = e.sent
        f.minSample = Math.min(f.minSample, rtt)
        f.peakSample = Math.max(f.peakSample, rate)
        f.roundLimited &&= e.limited
        if (e.priorDelivered >= f.nextRoundDelivered) {
          m.step({ now, rttMs: f.minSample, rate: f.peakSample, inflight: f.inflight, appLimited: f.roundLimited })
          f.history.push({ now, state: m.state, baseMs: m.baseMs, rtt: f.minSample, bandwidth: m.bandwidth })
          f.minSample = Infinity
          f.peakSample = 0
          f.roundLimited = true
          f.nextRoundDelivered = f.delivered
        }
      }
    }
    schedule(e.id, now)
  }
  const rates = flows.map(f => f.measured / (durationMs - measureFrom))
  const total = rates.reduce((sum, x) => sum + x, 0)
  const squares = rates.reduce((sum, x) => sum + x * x, 0)
  return {
    rates, fairness: squares ? total ** 2 / (rates.length * squares) : 0,
    meanWait: waits.length ? waits.reduce((sum, x) => sum + x, 0) / waits.length : 0,
    flows: flows.map(({ history, sent, delivered, wireLoss, tailLoss, inflight }) => ({
      history, sent, delivered, wireLoss, tailLoss, inflight,
    })),
  }
}

export const share = options => shareWith(Model, options)
