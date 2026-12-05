// Distances are metres. Each accepted millisecond buys at most 1 cm of travel.
const rate = 0.01;
const maxCreditMs = 200;
const validTime = value => Number.isSafeInteger(value) && value >= 0;

export function spawn(serverMs = 0) {
  if (!validTime(serverMs)) throw new RangeError('invalid spawn time');
  return { x: 0, y: 0, serverMs, creditMs: 0, lastSeq: 0 };
}

export function move(state, request, serverMs) {
  if (!validTime(serverMs) || serverMs < state.serverMs) throw new RangeError('server clock moved backwards');
  if (!request || !Number.isSafeInteger(request.seq) || request.seq <= state.lastSeq) return state;
  const { dx, dy, clientDt, seq } = request;
  if (![dx, dy].every(Number.isFinite) || !validTime(clientDt)) return state;
  const length = Math.hypot(dx, dy);
  if (length > 1) return state;

  const earned = Math.min(maxCreditMs, serverMs - state.serverMs + state.creditMs);
  const spent = Math.min(clientDt, earned);
  return { x: state.x + dx * rate * spent, y: state.y + dy * rate * spent,
    serverMs, creditMs: earned - spent, lastSeq: seq };
}
