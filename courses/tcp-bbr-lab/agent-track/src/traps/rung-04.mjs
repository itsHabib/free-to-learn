export class Pacer {
  release({ now, untilMs, cwnd, inflight }) {
    if (now >= untilMs) return []
    return Array(Math.max(0, Math.floor(cwnd) - inflight)).fill(now)
  }
}
