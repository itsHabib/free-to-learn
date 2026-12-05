import { makeController } from '../../net-sim.js'

export function generator(seed) {
  let state = seed >>> 0
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0
    return state / 4294967296
  }
}

// Stable insertion preserves arrival order for simultaneous events.
export class Events {
  items = []
  add(time, payload) {
    let lo = 0
    let hi = this.items.length
    while (lo < hi) {
      const mid = (lo + hi) >>> 1
      if (this.items[mid].time <= time) lo = mid + 1
      else hi = mid
    }
    this.items.splice(lo, 0, { time, ...payload })
  }
  next() { return this.items.shift() }
}

export function lossExperiment(Link, { name, slots, baseMs = 40, packetMs = 1, durationMs = 16000, loss = 0, seed = 19 }) {
  const link = new Link({ packetMs, slots })
  const random = generator(seed)
  const sender = makeController(name)
  const events = new Events()
  const waits = []
  const reductions = []
  let inflight = 0
  let drops = 0
  let delivered = 0
  let erased = 0
  function send(now) {
    while (inflight < Math.floor(sender.cwnd)) {
      const packet = link.arrive(now)
      inflight++
      if (packet.dropped) drops++
      const reply = packet.dropped ? now + Math.max(baseMs, sender.rttEst) : packet.finishMs + baseMs
      const wireLoss = !packet.dropped && random() < loss
      if (wireLoss) erased++
      events.add(reply, { packet, sent: now, wireLoss })
    }
  }
  send(0)
  for (let event = events.next(); event && event.time <= durationMs; event = events.next()) {
    inflight--
    if (event.packet.dropped || event.wireLoss) {
      const before = sender.cwnd
      sender.onLoss(event.time)
      if (sender.cwnd < before) reductions.push({ before, after: sender.cwnd })
    } else {
      delivered++
      if (event.time >= durationMs / 2) waits.push(event.packet.waitMs)
      sender.onAck({ now: event.time, rttSample: event.time - event.sent })
    }
    send(event.time)
  }
  waits.sort((a, b) => a - b)
  return { delivered, drops, erased, reductions, medianWaitMs: waits[Math.floor(waits.length / 2)] }
}
