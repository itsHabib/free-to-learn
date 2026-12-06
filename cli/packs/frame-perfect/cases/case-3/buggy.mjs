import { createHash } from "node:crypto";

// Two players tilt a cart around a 256-mark circular track. Frame 0 starts at rest.
// A call is synchronous. Callers own the session and treat its records as read-only.
export function createSession(capacity, start = 0) {
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > 1024) {
    throw new RangeError("capacity must be between 1 and 1024");
  }
  if (!Number.isInteger(start) || start < 0 || start > 255) {
    throw new RangeError("start must be a track mark");
  }
  return {
    capacity,
    head: 0,
    confirmedThrough: -1,
    state: { mark: start, speed: 0, remoteHeld: 0 },
    slots: Array(capacity).fill(null),
    actual: new Map()
  };
}

function isDirection(value) {
  return value === -1 || value === 0 || value === 1;
}

function advanceCart(before, local, remote) {
  const speed = Math.min(6, Math.max(-6, before.speed + local + remote));
  const mark = (before.mark + speed + 256) % 256;
  return { mark, speed, remoteHeld: remote };
}

// A slot contains both boundaries of one numbered frame and the buttons actually used.
function writeFrame(session, frame, before, local) {
  const remote = session.actual.get(frame) ?? before.remoteHeld;
  const after = advanceCart(before, local, remote);
  session.slots[frame % session.capacity] = { frame, before, local, remote, after };
  return after;
}

function updateFrontier(session) {
  while (session.confirmedThrough + 1 < session.head &&
         session.actual.has(session.confirmedThrough + 1)) {
    session.confirmedThrough++;
  }
}

// Frames count from zero. A full ring may evict only a contiguous confirmed prefix.
export function advanceFrameWithPrediction(session, local) {
  if (!isDirection(local)) throw new RangeError("invalid local direction");
  const frame = session.head;
  const evicted = frame - session.capacity;
  if (evicted > session.confirmedThrough) {
    return { status: "waiting", frame: evicted };
  }
  if (evicted >= 0) session.actual.delete(evicted);
  session.state = writeFrame(session, frame, session.state, local);
  session.head++;
  updateFrontier(session);
  return { status: "advanced", frame, ...session.state };
}

// Input deliveries are atomic. A receipt can contain duplicates and arrive out of order.
// Retain at most capacity past and capacity future actuals, including the next frame.
export function ingestRemoteInput(session, packets) {
  if (!Array.isArray(packets)) return { status: "invalid" };
  const oldest = Math.max(0, session.head - session.capacity);
  const staged = new Map();
  let dirty = session.head;
  for (const packet of packets) {
    if (!packet || typeof packet !== "object") return { status: "invalid" };
    const { frame, direction } = packet;
    if (!Number.isSafeInteger(frame) || frame < 0 || !isDirection(direction)) {
      return { status: "invalid" };
    }
    if (frame < oldest) return { status: "expired" };
    if (frame >= session.head + session.capacity) return { status: "too-far" };
    const prior = staged.get(frame) ?? session.actual.get(frame);
    if (prior !== undefined && prior !== direction) return { status: "conflict" };
    staged.set(frame, direction);
    if (frame < session.head && session.slots[frame % session.capacity].remote !== direction) {
      dirty = frame;
    }
  }
  for (const [frame, direction] of staged) session.actual.set(frame, direction);

  if (dirty < session.head) {
    let before = session.slots[dirty % session.capacity].before;
    for (let frame = dirty; frame < session.head; frame++) {
      const { local } = session.slots[frame % session.capacity];
      before = writeFrame(session, frame, before, local);
    }
    session.state = before;
  }
  updateFrontier(session);
  return {
    status: "applied",
    rewindFrom: dirty === session.head ? null : dirty,
    replayed: session.head - dirty
  };
}

// Peers use the same rules and start mark. Hash the UTF-8 JSON array after the frame.
// The last held direction belongs to simulation state because the next guess reads it.
export function verifyConfirmedChecksum(session, frame, peerDigest) {
  if (!Number.isSafeInteger(frame) || frame < 0) throw new RangeError("invalid frame");
  if (frame >= session.head || !session.actual.has(frame)) return { status: "pending", frame };
  const slot = session.slots[frame % session.capacity];
  if (!slot || slot.frame !== frame) return { status: "expired", frame };
  const { mark, speed, remoteHeld } = slot.after;
  const bytes = JSON.stringify([frame, mark, speed, remoteHeld]);
  const digest = createHash("sha256").update(bytes).digest("hex");
  return { status: peerDigest === digest ? "match" : "desync", frame, digest };
}
