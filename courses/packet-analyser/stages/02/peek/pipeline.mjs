// The analysis, in lesson order: decode each frame's layers, put IP
// fragments back together and decode what they carried, verify every
// checksum, rebuild each TCP stream, then decode the applications from
// UDP payloads and from rebuilt streams.
//
// A learner function that is still a hole throws "NAME: not written
// yet". The stage that needs it is skipped and listed; the rest runs.

import {
  addField, dissect, framePacket, resume, FLAG, PROTOCOLS,
} from './layers.mjs';
import { checksums } from './checksum.mjs';
import { Defrag } from './ipfrag.mjs';
import { Direction } from './tcp.mjs';
import {
  classify, endpoint, newStreamTable, streamFor, tupleKey,
} from './conv.mjs';
import { optionalImport } from './fields.mjs';

const APP_FILES = ['dns', 'http', 'gauge'];
const APPS = await loadDecoders(APP_FILES);

const LESSON = {
  pcapHeader: 1, readPcap: 1, resolution: 2, readPcapng: 2,
  readInterface: 2, readPacket: 2, packetComment: 2, ipv4: 3, tcp: 3,
  arp: 3, inetSum: 4, transportStatus: 4, fill: 5, push: 6,
  classify: 7, streamFor: 7, dns: 8, http: 8, readName: 8,
  bodyLength: 8, mx: 8, parseExpr: 9, compare: 9, ether: 9, gauge: 10,
  crc: 10,
};

// region: analyse
export function analyse(capture, { policy = 'first' } = {}) {
  const skipped = [];
  const packets = capture.records.map((rec) =>
    attempt(skipped, () => dissect(rec), () => framePacket(rec)));
  const datagrams = reassemble(packets, policy, skipped);
  for (const packet of packets) {
    const rec = { data: packet.data };
    attempt(skipped, () => checksums(packet, rec));
  }
  const streams = rebuildStreams(packets, policy, skipped);
  decodeDatagrams(packets, skipped);
  decodeStreams(packets, streams, skipped);
  return { packets, streams, datagrams, skipped };
}
// endregion: analyse

// ----------------------------------------------------------- fragments

function reassemble(packets, policy, skipped) {
  const defrag = new Defrag({ policy });
  const datagrams = [];
  for (const packet of packets.filter(isFragment)) {
    const rec = { data: packet.data };
    const result = attempt(skipped, () => defrag.add(packet, rec));
    if (!result) continue;
    noteConflicts(packet, result.conflicts);
    if (!result.datagram) continue;
    decodeDatagram(packet, result.datagram);
    datagrams.push(completed(packet, result));
    for (const number of result.frames.slice(0, -1)) {
      addField(packets[number - 1], 'ip.reassembled_in', packet.number);
    }
  }
  for (const open of defrag.pending()) datagrams.push(incomplete(open));
  return datagrams;
}

function isFragment(packet) {
  const f = packet.fields;
  if (packet.ip?.version !== 4 || packet.malformed) return false;
  return f['ip.flags.mf'][0] || f['ip.frag_offset'][0] > 0;
}

// The datagram goes after the completing fragment's own headers, so
// every offset the layers recorded still points at the right byte.
function decodeDatagram(packet, datagram) {
  const { ip } = packet;
  const data = new Uint8Array(ip.payloadStart + datagram.length);
  data.set(packet.data.subarray(0, ip.payloadStart));
  data.set(datagram, ip.payloadStart);
  packet.data = data;
  ip.end = ip.payloadStart + datagram.length;
  packet.payload = datagram;
  const step = { layer: PROTOCOLS[ip.proto], at: ip.payloadStart };
  resume(packet, data, step);
}

function completed(packet, result) {
  return {
    ...keyParts(result.key),
    frames: result.frames,
    bytes: result.datagram,
    conflicts: result.total,
    complete: true,
    reassembledIn: packet.number,
  };
}

function incomplete(open) {
  const { frames, holes } = open;
  return { ...keyParts(open.key), frames, holes, complete: false };
}

function keyParts(key) {
  const [src, dst, proto, id] = key.split(' ');
  return { key, src, dst, proto: Number(proto), id: Number(id) };
}

// ------------------------------------------------------------- streams

function rebuildStreams(packets, policy, skipped) {
  const table = newStreamTable();
  const plain = new Map();
  const streams = [];
  for (const packet of packets) {
    if (packet.transport?.proto !== 'tcp') continue;
    const index = attempt(skipped, () => streamFor(table, packet))
      ?? plainIndex(plain, packet);
    streams[index] ??= newStream(index, packet, policy);
    addField(packet, 'tcp.stream', index);
    track(streams[index], packet, skipped);
  }
  return streams;
}

// Streams by four-tuple alone, for when streamFor is not written yet.
function plainIndex(plain, packet) {
  const key = tupleKey(packet);
  if (!plain.has(key)) plain.set(key, plain.size);
  return plain.get(key);
}

// The client is the side that sent the SYN. With no SYN in sight it is
// a guess: the side with the higher port, since servers listen on
// low, well-known ports.
function newStream(index, packet, policy) {
  const { flags, sport, dport } = packet.transport;
  const handshake = flags & (FLAG.SYN | FLAG.ACK);
  const syn = handshake === FLAG.SYN;
  const synAck = handshake === (FLAG.SYN | FLAG.ACK);
  const fromServer = synAck || (!syn && sport < dport);
  const src = endpoint(packet, 'src');
  const dst = endpoint(packet, 'dst');
  return {
    index,
    client: fromServer ? dst : src,
    server: fromServer ? src : dst,
    c2s: new Direction({ policy }),
    s2c: new Direction({ policy }),
    frames: [],
  };
}

function track(stream, packet, skipped) {
  const t = packet.transport;
  const fromClient = endpoint(packet, 'src') === stream.client;
  const dir = fromClient ? stream.c2s : stream.s2c;
  const other = fromClient ? stream.s2c : stream.c2s;
  const segment = {
    frame: packet.number, seq: t.seq, flags: t.flags,
    payload: packet.payload,
  };
  const kind = attempt(skipped, () => classify(dir, segment));
  const result = attempt(skipped, () => dir.push(segment));
  stream.frames.push(packet.number);
  if (kind) noteClass(packet, kind);
  if (!result) return;
  addField(packet, 'peek.stream_bytes', result.delivered.length);
  noteConflicts(packet, result.conflicts);
  relativeNumbers(packet, dir, other);
}

function noteClass(packet, kind) {
  addField(packet, 'peek.segment_class', kind);
  if (kind === 'retransmission' || kind === 'partial') {
    addField(packet, 'tcp.analysis.retransmission', true);
  }
  if (kind === 'keep-alive') {
    addField(packet, 'tcp.analysis.keep_alive', true);
  }
}

// Wireshark's default: numbers relative to each direction's base. An
// ACK sent before the other side's first segment is seen uses ack - 1
// as that side's base, as the other side's first segment would.
function relativeNumbers(packet, dir, other) {
  const t = packet.transport;
  addField(packet, 'tcp.seq', (t.seq - dir.isn) >>> 0);
  if ((t.flags & FLAG.ACK) === 0) return;
  const base = other.isn ?? (t.ack - 1) >>> 0;
  addField(packet, 'tcp.ack', (t.ack - base) >>> 0);
}

function noteConflicts(packet, conflicts) {
  if (conflicts > 0) addField(packet, 'peek.conflict_bytes', conflicts);
}

// -------------------------------------------------------- applications

function decodeDatagrams(packets, skipped) {
  for (const packet of packets) {
    const t = packet.transport;
    if (t?.proto !== 'udp' || packet.malformed) continue;
    const app = APPS.find((d) => listens(d.udp, t));
    if (!app) continue;
    const fields = run(packet, app, skipped,
      () => app.datagram(packet.payload));
    if (fields) addAppFields(packet, app.name, fields);
  }
}

// A message's fields go on the frame that delivered its last byte.
function decodeStreams(packets, streams, skipped) {
  for (const stream of streams.filter(Boolean)) {
    const first = packets[stream.frames[0] - 1];
    const app = APPS.find((d) => listens(d.tcp, first.transport));
    if (!app) continue;
    for (const dir of [stream.c2s, stream.s2c]) {
      decodeDirection(packets, dir, app, skipped);
    }
  }
}

function decodeDirection(packets, dir, app, skipped) {
  const bytes = dir.bytes();
  const last = dir.deliveries.at(-1);
  if (bytes.length === 0 || !last) return;
  const messages = decodeLongest(packets, dir, app, skipped, bytes);
  for (const message of messages) {
    const frame = deliveredBy(dir, message.end - 1);
    addAppFields(packets[frame - 1], app.name, message.fields);
  }
}

// A decoder throws when it meets a malformed message, which would take
// the good messages before it down too. So after a throw, decode the
// longest start of the stream that ends where a frame's delivery ended
// and decodes cleanly, and mark the frame that delivered what follows.
function decodeLongest(packets, dir, app, skipped, bytes) {
  try {
    return app.stream(bytes);
  } catch (error) {
    if (noteUnwritten(skipped, error)) return [];
    return longestClean(packets, dir, app, bytes, error);
  }
}

function longestClean(packets, dir, app, bytes, error) {
  const ends = dir.deliveries.map((d) => d.to);
  for (let i = ends.length - 2; i >= -1; i--) {
    const start = i < 0 ? null : bytes.subarray(0, ends[i]);
    const kept = start ? tryStream(app, start) : [];
    if (!kept) continue;
    const bad = packets[dir.deliveries[i + 1].frame - 1];
    bad.malformed ??= `${app.name}: ${error.message}`;
    const from = i < 0 ? 0 : ends[i];
    return longestWithin(app, bytes, from, ends[i + 1]) ?? kept;
  }
  return [];
}

// The frame that brought the bad bytes may also have brought good
// messages before them. Search its bytes for the longest start that
// still decodes, and keep the messages from that.
function longestWithin(app, bytes, from, to) {
  let best = null;
  let lo = from + 1;
  let hi = to - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const kept = tryStream(app, bytes.subarray(0, mid));
    if (kept) [best, lo] = [kept, mid + 1];
    else hi = mid - 1;
  }
  return best;
}

function tryStream(app, bytes) {
  try {
    return app.stream(bytes);
  } catch {
    return null;
  }
}

function deliveredBy(dir, offset) {
  const found = dir.deliveries.find((d) => offset < d.to);
  return (found ?? dir.deliveries.at(-1)).frame;
}

function listens(ports, transport) {
  if (!ports) return false;
  const { sport, dport } = transport;
  return ports.includes(sport) || ports.includes(dport);
}

function addAppFields(packet, name, fields) {
  if (!packet.layers.includes(name)) {
    packet.layers.push(name);
    addField(packet, name, true);
  }
  for (const [field, value] of Object.entries(fields)) {
    const values = Array.isArray(value) ? value : [value];
    for (const one of values) addField(packet, field, one);
  }
}

// A decoder that fails on real data marks the packet malformed, as
// Wireshark does; a decoder still being written is skipped.
function run(packet, app, skipped, decode) {
  try {
    return decode();
  } catch (error) {
    if (noteUnwritten(skipped, error)) return null;
    packet.malformed ??= `${app.name}: ${error.message}`;
    return null;
  }
}

async function loadDecoders(names) {
  const modules = [];
  for (const name of names) {
    const module = await optionalImport(`./${name}.mjs`);
    if (module?.decoder) modules.push(module.decoder);
  }
  return modules;
}

// ------------------------------------------------------ skipped stages

const UNWRITTEN = /^(\w+): not written yet$/;

function attempt(skipped, work, fallback = () => null) {
  try {
    return work();
  } catch (error) {
    if (!noteUnwritten(skipped, error)) throw error;
    return fallback();
  }
}

function noteUnwritten(skipped, error) {
  const hole = unwritten(error);
  if (!hole) return false;
  if (!skipped.some((s) => s.name === hole.name)) skipped.push(hole);
  return true;
}

// { lesson, name } when the error comes from a hole, otherwise null.
export function unwritten(error) {
  const match = UNWRITTEN.exec(error?.message ?? '');
  if (!match) return null;
  return { lesson: LESSON[match[1]] ?? null, name: match[1] };
}
