// Server side of one QUIC connection whose client can change network address.
// Four pieces cooperate on every exchange:
//   receiveDatagram()       admits a packet, reassembles each stream on its own, checks
//                           stream and connection credit, and decides whether the send
//                           path moves to the packet's source address.
//   validatePathChallenge() matches an echoed challenge token to the path it was issued for.
//   flushResponseBytes()    sends queued response bytes to the active path.
//   sendOnPath()            the one place a datagram is charged to a path. Everything the
//                           endpoint emits goes through it: the challenge datagram as well
//                           as response bytes. An unvalidated address is held to three
//                           times the bytes it has sent us, summed over every send.
// Scope of the model: sizes are whole-datagram byte counts and stream payloads are strings,
// one character per byte. Tokens are symbolic, there is no wire serializer and no
// retransmission or validation timer, and the endpoint does not answer a peer's own
// PATH_CHALLENGE. Every arriving datagram is at least 40 bytes.
export const AMPLIFICATION_FACTOR = 3;
// A datagram that carries a PATH_CHALLENGE is padded to 1,200 bytes, or to whatever the
// path's remaining allowance permits when that is less.
export const CHALLENGE_DATAGRAM_BYTES = 1200;
// A packet made only of these frames probes a path. It never moves the send path.
const PROBING_FRAMES = new Set(["PATH_CHALLENGE", "PATH_RESPONSE", "NEW_CONNECTION_ID", "PADDING"]);

function openPath(address, validated) {
  return { address, validated, received: 0, sent: 0, token: null };
}

// Deterministic stand-in for eight unpredictable bytes: a 32-bit mix of seed and counter.
function mintToken(ep, address) {
  ep.minted += 1;
  let x = (ep.seed ^ Math.imul(ep.minted, 0x9e3779b1)) >>> 0;
  x = Math.imul(x ^ (x >>> 15), 0x85ebca6b) >>> 0;
  x = (x ^ (x >>> 13)) >>> 0;
  const token = x.toString(16).padStart(8, "0") + "-" + ep.minted;
  ep.issued.set(token, address);
  return token;
}

// Charge `wanted` datagram bytes to a path and return how many may actually be sent.
// A validated path sends freely. An unvalidated one may be sent three times what it has
// sent us, minus everything already sent to it, whatever kind of datagram that was.
function sendOnPath(path, wanted) {
  const allowance = path.validated
    ? Infinity
    : Math.max(0, AMPLIFICATION_FACTOR * path.received - path.sent);
  const sent = Math.min(wanted, allowance);
  path.sent += sent;
  return sent;
}

// The handshake already proved the client can receive at clientAddress.
export function createEndpoint(config) {
  const { clientAddress, streamWindow, connectionWindow, seed } = config;
  for (const limit of [streamWindow, connectionWindow]) {
    if (!Number.isSafeInteger(limit) || limit < 0) throw new RangeError("window must be a non-negative integer");
  }
  return {
    seed: seed >>> 0,
    minted: 0,
    issued: new Map(),
    paths: new Map([[clientAddress, openPath(clientAddress, true)]]),
    active: clientAddress,
    highestPacketNumber: -1,
    highestNonProbingPacketNumber: -1,
    seen: new Set(),
    streams: new Map(),
    streamWindow,
    connectionWindow,
    charged: 0,
    backlog: 0,
    closed: false,
  };
}

// Returns the newly readable in-order bytes of this stream, or null when the frame
// exceeds the stream window or the connection window.
function admitStreamFrame(ep, frame) {
  let stream = ep.streams.get(frame.id);
  if (!stream) {
    stream = { high: 0, next: 0, held: new Map() };
    ep.streams.set(frame.id, stream);
  }
  const end = frame.offset + frame.data.length;
  const growth = Math.max(0, end - stream.high);
  if (end > ep.streamWindow || ep.charged + growth > ep.connectionWindow) return null;
  ep.charged += growth;
  stream.high = Math.max(stream.high, end);
  for (let at = Math.max(frame.offset, stream.next); at < end; at++) {
    stream.held.set(at, frame.data[at - frame.offset]);
  }
  let ready = "";
  while (stream.held.has(stream.next)) {
    ready += stream.held.get(stream.next);
    stream.held.delete(stream.next);
    stream.next += 1;
  }
  return ready;
}

// datagram: { from, bytes, packetNumber, frames: [{ type, ... }] }
// Returns { status, active, readable: [{ id, data }], challenge: { to, token, bytes } | null }.
// challenge.bytes is the size of the challenge datagram actually sent to the new address.
export function receiveDatagram(ep, datagram) {
  const { from, bytes, packetNumber, frames } = datagram;
  const reply = (status, readable = [], challenge = null) => ({ status, active: ep.active, readable, challenge });
  if (ep.closed) return reply("closed");
  let path = ep.paths.get(from);
  if (!path) {
    path = openPath(from, false);
    ep.paths.set(from, path);
  }
  path.received += bytes; // every byte an address sends us earns allowance toward it
  if (ep.seen.has(packetNumber)) return reply("duplicate");
  ep.seen.add(packetNumber);

  const readable = [];
  let nonProbing = false;
  for (const frame of frames) {
    if (!PROBING_FRAMES.has(frame.type)) nonProbing = true;
    if (frame.type === "STREAM") {
      const ready = admitStreamFrame(ep, frame);
      if (ready === null) {
        ep.closed = true;
        return reply("flow_control_error");
      }
      if (ready.length > 0) readable.push({ id: frame.id, data: ready });
    } else if (frame.type === "PATH_RESPONSE") {
      validatePathChallenge(ep, frame.token);
    }
  }

  // highestPacketNumber covers every packet and is what acknowledgments report.
  // highestNonProbingPacketNumber covers only packets with a non-probing frame, and it
  // alone decides whether the send path moves: a probe with a higher number must not
  // make data that arrives after it look stale, and late or replayed data proves nothing
  // about where the client is now.
  ep.highestPacketNumber = Math.max(ep.highestPacketNumber, packetNumber);
  let challenge = null;
  if (nonProbing && packetNumber > ep.highestNonProbingPacketNumber) {
    ep.highestNonProbingPacketNumber = packetNumber;
    if (from !== ep.active) {
      ep.active = from;
      if (!path.validated) {
        path.token = mintToken(ep, from);
        const challengeBytes = sendOnPath(path, CHALLENGE_DATAGRAM_BYTES);
        challenge = { to: from, token: path.token, bytes: challengeBytes };
      }
    }
  }
  return reply("ok", readable, challenge);
}

// An echoed token validates the path the challenge was sent on, whichever path the
// echo arrived on. Returns the validated address, or null when the token matches no
// outstanding challenge.
export function validatePathChallenge(ep, token) {
  const address = ep.issued.get(token);
  const path = address === undefined ? undefined : ep.paths.get(address);
  if (!path || path.token === null || path.token !== token) return null;
  path.validated = true;
  path.token = null;
  ep.issued.delete(token);
  return path.address;
}

// Queue `queued` more response bytes, then send as much of the backlog as the active
// path allows. Returns { to, sent, backlog, validated }.
export function flushResponseBytes(ep, queued) {
  if (!Number.isSafeInteger(queued) || queued < 0) throw new RangeError("queued must be a non-negative integer");
  const path = ep.paths.get(ep.active);
  if (ep.closed) return { to: path.address, sent: 0, backlog: ep.backlog, validated: path.validated };
  ep.backlog += queued;
  const sent = sendOnPath(path, ep.backlog);
  ep.backlog -= sent;
  return { to: path.address, sent, backlog: ep.backlog, validated: path.validated };
}
