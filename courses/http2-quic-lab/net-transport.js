// net-transport.js — pure simulation models for the HTTP/2 & QUIC lab.
// No DOM. Imported by course.js (browser) and tests (node --test).
// Every number is a model, not a measurement: one RTT per request,
// one recovery delay (3 x RTT) per lost packet, connections already open.

export const PACKETS_PER_ASSET = 8;
export const RECOVERY_RTTS = 3;

export function makeRng(seed = 1) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

export function lossCount(lossPct, assets = 6) {
  if (lossPct <= 0) return 0;
  const total = assets * PACKETS_PER_ASSET;
  return Math.max(1, Math.round(total * lossPct / 100));
}

export function pickLostStreams(count, assets, seed = 1) {
  const rng = makeRng(seed);
  const lost = new Set();
  while (lost.size < Math.min(count, assets)) {
    lost.add(Math.floor(rng() * assets));
  }
  return [...lost].sort((a, b) => a - b);
}

// transport: 'h1' | 'h2' | 'h3'
export function simulatePageLoad(opts = {}) {
  const {
    transport = 'h2', lossPct = 0, rttMs = 100, assets = 6,
    connections = transport === 'h1' ? 6 : 1, seed = 1,
  } = opts;
  const losses = lossCount(lossPct, assets);
  const lostStreams = pickLostStreams(losses, assets, seed);
  const recovery = RECOVERY_RTTS * rttMs;
  const streams = [];
  if (transport === 'h1') {
    const nextFree = new Array(connections).fill(0);
    for (let i = 0; i < assets; i++) {
      const conn = i % connections;
      const start = nextFree[conn];
      const lost = lostStreams.includes(i);
      const end = start + rttMs + (lost ? recovery : 0);
      nextFree[conn] = end;
      streams.push({ id: i + 1, conn: conn + 1, start, end, lost, stalled: lost });
    }
  } else {
    const anyLoss = lostStreams.length > 0;
    for (let i = 0; i < assets; i++) {
      const lost = lostStreams.includes(i);
      const stalled = transport === 'h2' ? anyLoss : lost;
      streams.push({
        id: i + 1, conn: 1, start: 0,
        end: rttMs + (stalled ? recovery : 0), lost, stalled,
      });
    }
  }
  const pageComplete = Math.max(...streams.map(s => s.end));
  const stalledCount = streams.filter(s => s.stalled).length;
  return {
    transport, lossPct, rttMs, assets, connections,
    losses, lostStreams: lostStreams.map(i => i + 1),
    streams, pageComplete, stalledCount,
    firstAssetDone: Math.min(...streams.map(s => s.end)),
  };
}

// Lesson 2: HTTP/1.1 connection strategies.
// keepAlive=false: every request pays a fresh TCP handshake (1 RTT).
// pipelining=true (1 connection): requests go out together, responses
// must come back in order, so a slow response holds the rest.
export function h1Timeline(opts = {}) {
  const {
    assets = 6, connections = 1, keepAlive = true, pipelining = false,
    rttMs = 100, slowIndex = -1, slowExtraMs = 300,
  } = opts;
  const streams = [];
  if (pipelining) {
    let ready = 0;
    for (let i = 0; i < assets; i++) {
      const serverDone = rttMs + (i === slowIndex ? slowExtraMs : 0);
      ready = Math.max(ready, serverDone);
      streams.push({ id: i + 1, conn: 1, start: 0, end: ready, held: ready > serverDone });
    }
  } else {
    const nextFree = new Array(connections).fill(0);
    for (let i = 0; i < assets; i++) {
      const conn = i % connections;
      let start = nextFree[conn];
      const firstOnConn = start === 0 && i < connections;
      const handshake = (!keepAlive || firstOnConn) ? rttMs : 0;
      const extra = i === slowIndex ? slowExtraMs : 0;
      const end = start + handshake + rttMs + extra;
      nextFree[conn] = end;
      streams.push({ id: i + 1, conn: conn + 1, start, end, handshake, held: false });
    }
  }
  return { streams, pageComplete: Math.max(...streams.map(s => s.end)) };
}

// Lesson 3: HTTP/2 binary framing.
export const FRAME_TYPES = { DATA: 0x0, HEADERS: 0x1, WINDOW_UPDATE: 0x8 };
const TYPE_NAMES = Object.fromEntries(Object.entries(FRAME_TYPES).map(([k, v]) => [v, k]));

export function encodeFrame({ type, streamId, payload = [], flags = 0 }) {
  if (streamId < 0 || streamId > 0x7fffffff) throw new RangeError('stream id');
  const len = payload.length;
  if (len > 0xffffff) throw new RangeError('payload too long');
  return [
    (len >> 16) & 0xff, (len >> 8) & 0xff, len & 0xff,
    type & 0xff, flags & 0xff,
    (streamId >>> 24) & 0x7f, (streamId >> 16) & 0xff,
    (streamId >> 8) & 0xff, streamId & 0xff,
    ...payload,
  ];
}

export function decodeFrames(bytes) {
  const frames = [];
  let i = 0;
  while (i + 9 <= bytes.length) {
    const len = (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2];
    const type = bytes[i + 3];
    const flags = bytes[i + 4];
    const streamId = ((bytes[i + 5] & 0x7f) << 24) | (bytes[i + 6] << 16)
      | (bytes[i + 7] << 8) | bytes[i + 8];
    const payload = bytes.slice(i + 9, i + 9 + len);
    frames.push({ type, typeName: TYPE_NAMES[type] || 'UNKNOWN', flags, streamId, payload });
    i += 9 + len;
  }
  return frames;
}

// Round-robin interleave of per-stream byte arrays into DATA frames.
export function interleave(streams, chunk = 4) {
  const cursors = streams.map(() => 0);
  const frames = [];
  let progress = true;
  while (progress) {
    progress = false;
    streams.forEach((s, k) => {
      if (cursors[k] >= s.bytes.length) return;
      const payload = s.bytes.slice(cursors[k], cursors[k] + chunk);
      cursors[k] += chunk;
      frames.push({ type: FRAME_TYPES.DATA, streamId: s.id, payload });
      progress = true;
    });
  }
  return frames;
}

export function reassemble(frames) {
  const out = {};
  for (const f of frames) {
    if (f.type !== FRAME_TYPES.DATA) continue;
    out[f.streamId] = (out[f.streamId] || []).concat([...f.payload]);
  }
  return out;
}

// Lesson 4: HPACK (simplified). Static table excerpt, dynamic table
// indexed from 62 upward, newest entry first (as in RFC 7541).
export const HPACK_STATIC = [
  null,
  [':authority', ''], [':method', 'GET'], [':method', 'POST'],
  [':path', '/'], [':path', '/index.html'], [':scheme', 'http'],
  [':scheme', 'https'], [':status', '200'],
];

export function makeHpackTable() {
  return { dynamic: [] };
}

function staticIndex(name, value) {
  for (let i = 1; i < HPACK_STATIC.length; i++) {
    const [n, v] = HPACK_STATIC[i];
    if (n === name && v === value) return i;
  }
  return 0;
}

// Returns a list of ops; mutates table (encoder side).
export function hpackEncode(headers, table) {
  const ops = [];
  for (const [name, value] of headers) {
    const si = staticIndex(name, value);
    if (si) { ops.push({ kind: 'indexed', index: si }); continue; }
    const di = table.dynamic.findIndex(([n, v]) => n === name && v === value);
    if (di >= 0) { ops.push({ kind: 'indexed', index: 62 + di }); continue; }
    ops.push({ kind: 'literal-indexed', name, value });
    table.dynamic.unshift([name, value]);
  }
  return ops;
}

// Decoder side: mutates its own table. Throws if an index is missing.
export function hpackDecode(ops, table) {
  const headers = [];
  for (const op of ops) {
    if (op.kind === 'indexed') {
      let entry;
      if (op.index < 62) entry = HPACK_STATIC[op.index];
      else entry = table.dynamic[op.index - 62];
      if (!entry) throw new Error(`HPACK index ${op.index} not in table`);
      headers.push([...entry]);
      continue;
    }
    headers.push([op.name, op.value]);
    table.dynamic.unshift([op.name, op.value]);
  }
  return headers;
}

// Decode blocks in the given order; report which block broke and why.
export function hpackDecodeSequence(blocks, order) {
  const table = makeHpackTable();
  const results = [];
  for (const i of order) {
    try {
      results.push({ block: i, ok: true, headers: hpackDecode(blocks[i], table) });
    } catch (e) {
      results.push({ block: i, ok: false, error: e.message });
    }
  }
  return results;
}

// QPACK: each block states the insert count it needs. A block whose
// requirement is not met waits instead of mis-decoding.
export function qpackDecode(block, insertCount) {
  if (block.requiredInsertCount > insertCount) {
    return { blocked: true, waitingFor: block.requiredInsertCount };
  }
  return { blocked: false, headers: block.headers };
}

// Lesson 5: flow control.
export function flowControl(opts = {}) {
  const {
    connectionWindow = 65535, streamWindow = 65535,
    streams = [], updates = [], chunk = 16384, maxRounds = 64,
  } = opts;
  let conn = connectionWindow;
  const win = Object.fromEntries(streams.map(s => [s.id, streamWindow]));
  const left = Object.fromEntries(streams.map(s => [s.id, s.bytes]));
  const sent = Object.fromEntries(streams.map(s => [s.id, 0]));
  const log = [];
  const pending = [...updates];
  for (let round = 0; round < maxRounds; round++) {
    let moved = false;
    for (const s of streams) {
      const n = Math.min(left[s.id], win[s.id], conn, chunk);
      if (n <= 0) continue;
      left[s.id] -= n; win[s.id] -= n; conn -= n; sent[s.id] += n;
      moved = true;
      log.push({ round, streamId: s.id, bytes: n, conn });
    }
    const remaining = streams.filter(s => left[s.id] > 0);
    if (remaining.length === 0) {
      return { done: true, deadlock: false, sent, log, rounds: round + 1, stalled: [] };
    }
    if (!moved) {
      const u = pending.shift();
      if (!u) {
        const stalled = remaining.map(s => ({
          id: s.id, left: left[s.id],
          reason: conn <= 0 ? 'connection window 0' : 'stream window 0',
        }));
        return { done: false, deadlock: true, sent, log, rounds: round + 1, stalled };
      }
      if (u.streamId == null) conn += u.increment;
      else win[u.streamId] = (win[u.streamId] || 0) + u.increment;
      log.push({ round, update: u });
    }
  }
  return { done: false, deadlock: false, sent, log, rounds: maxRounds, stalled: [] };
}

// Lesson 6: QUIC per-stream delivery over UDP packets.
// packets: [{pn, streamId, bytes}], lost: Set of pn.
export function quicDeliver(packets, lost = new Set(), rttMs = 100) {
  const perStream = {};
  for (const p of packets) {
    const s = perStream[p.streamId] || (perStream[p.streamId] = { readable: 0, waiting: 0, done: rttMs });
    if (lost.has(p.pn)) {
      s.waiting += p.bytes.length;
      s.done = rttMs + RECOVERY_RTTS * rttMs;
      s.hole = true;
    } else if (s.hole) {
      s.waiting += p.bytes.length;
    } else {
      s.readable += p.bytes.length;
    }
  }
  return perStream;
}

// TCP view of the same packets: one in-order buffer for everything.
export function tcpDeliver(packets, lost = new Set(), rttMs = 100) {
  let hole = false;
  const perStream = {};
  for (const p of packets) {
    const s = perStream[p.streamId] || (perStream[p.streamId] = { readable: 0, waiting: 0, done: rttMs });
    if (lost.has(p.pn)) hole = true;
    if (hole) { s.waiting += p.bytes.length; s.done = rttMs + RECOVERY_RTTS * rttMs; }
    else s.readable += p.bytes.length;
  }
  return perStream;
}

// Packet-number protection: XOR with a mask derived from the packet's
// own ciphertext sample. The wire shows the masked value only.
export function protectPacketNumber(pn, mask) {
  return (pn ^ mask) & 0xffff;
}
export function unprotectPacketNumber(wire, mask) {
  return (wire ^ mask) & 0xffff;
}

// Lesson 7: handshakes. Returns RTTs until the first request byte
// can leave the client.
export function handshakeRtts({ stack, resumed = false }) {
  if (stack === 'tcp+tls13') return resumed ? 1 : 2; // TCP 1 + TLS 1 (or 0-RTT TLS)
  if (stack === 'quic') return resumed ? 0 : 1;
  throw new Error('unknown stack');
}

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);
// 0-RTT data can be replayed by anyone who captured it. The server
// only acts on requests that are harmless to repeat.
export function zeroRttGuard(request) {
  if (!request.zeroRtt) return { accepted: true, reason: '1-RTT data: fresh keys' };
  if (SAFE_METHODS.has(request.method)) {
    return { accepted: true, reason: `${request.method} is safe to repeat` };
  }
  return { accepted: false, reason: `${request.method} rejected in 0-RTT: replay would repeat it`, retryAfter1Rtt: true };
}

// Replay detector: a captured 0-RTT request sent twice.
export function replay(requests) {
  const effects = [];
  for (const r of requests) {
    const g = zeroRttGuard(r);
    if (g.accepted && !SAFE_METHODS.has(r.method)) effects.push(r.method + ' ' + r.path);
    if (g.accepted && SAFE_METHODS.has(r.method)) effects.push('read ' + r.path);
  }
  return { sideEffects: effects.filter(e => !e.startsWith('read ')).length, effects };
}

// Lesson 8: connection migration.
export function migrate({ transport, from, to, connectionId = 'c0ffee', rttMs = 100, inFlight = 6 }) {
  const samePath = from.ip === to.ip && from.port === to.port;
  if (samePath) return { survives: true, restarted: 0, delayMs: 0, connectionId };
  if (transport === 'h3') {
    return { survives: true, restarted: 0, delayMs: rttMs, connectionId, pathValidation: true };
  }
  // TCP identifies the connection by the 4-tuple, which just changed.
  return {
    survives: false, restarted: inFlight,
    delayMs: transport === 'h1' ? 2 * rttMs : 2 * rttMs, // TCP + TLS 1.3 again
    connectionId: null, reset: true,
  };
}

export function capstone({ lossPct = 2, rttMs = 100, assets = 6, switchAtMs = 50, seed = 1 } = {}) {
  const out = {};
  for (const transport of ['h1', 'h2', 'h3']) {
    const base = simulatePageLoad({ transport, lossPct, rttMs, assets, seed });
    const mig = migrate({ transport, from: { ip: 'wifi', port: 1 }, to: { ip: 'cell', port: 2 }, rttMs });
    let streams;
    if (mig.survives) {
      streams = base.streams.map(s => ({ ...s, end: s.end + mig.delayMs }));
    } else {
      streams = base.streams.map(s => ({ ...s, start: switchAtMs + mig.delayMs, end: switchAtMs + mig.delayMs + s.end, restarted: true }));
    }
    out[transport] = { ...base, migration: mig, streams, pageComplete: Math.max(...streams.map(s => s.end)) };
  }
  return out;
}
