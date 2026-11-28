// Connections: which TCP stream each segment belongs to, what kind of
// segment it is, and per-connection totals.
//
// Segments are classed by sequence space alone. Wireshark's
// out-of-order test also uses a timing threshold, so its answer can
// change with the capture's timing; this one depends only on which
// sequence numbers the direction has already seen.

import { FLAG } from './layers.mjs';

// region: streamFor
export function streamFor(table, packet) {
  const { flags } = packet.transport;
  const key = tupleKey(packet);
  const last = table.byTuple.get(key);
  const opening = (flags & FLAG.SYN) !== 0 && (flags & FLAG.ACK) === 0;
  const fresh = !last || (opening && last.closed);
  const stream = fresh ? openStream(table, key) : last;
  if (flags & FLAG.RST) stream.closed = true;
  if (flags & FLAG.FIN) stream.fins.add(endpoint(packet, 'src'));
  if (stream.fins.size === 2) stream.closed = true;
  return stream.index;
}
// endregion: streamFor

export function newStreamTable() {
  return { byTuple: new Map(), count: 0 };
}

function openStream(table, key) {
  const stream = { index: table.count, closed: false, fins: new Set() };
  table.count += 1;
  table.byTuple.set(key, stream);
  return stream;
}

// The same key for both directions: the two endpoints, sorted.
export function tupleKey(packet) {
  const ends = [endpoint(packet, 'src'), endpoint(packet, 'dst')];
  return ends.sort().join(' ');
}

export function endpoint(packet, side) {
  const { ip, transport } = packet;
  const address = ip.version === 6 ? `[${ip[side]}]` : ip[side];
  const port = side === 'src' ? transport.sport : transport.dport;
  return `${address}:${port}`;
}

// region: classify
export function classify(dir, segment) {
  const { seq, flags, payload } = segment;
  if (dir.isn === null) return 'new';
  const rel = (seq - dir.isn) >>> 0;
  const control = flags & (FLAG.SYN | FLAG.FIN | FLAG.RST);
  if (!control && payload.length <= 1 && rel === dir.top - 1) {
    return 'keep-alive';
  }
  if (payload.length === 0) {
    const repeat = flags & (FLAG.SYN | FLAG.FIN) && rel < dir.top;
    return repeat ? 'retransmission' : 'new';
  }
  const at = rel - 1 + (flags & FLAG.SYN ? 1 : 0);
  const seen = dir.knownIn(at, at + payload.length);
  if (seen === payload.length) return 'retransmission';
  if (seen > 0) return 'partial';
  return rel < dir.top ? 'out-of-order' : 'new';
}
// endregion: classify

// region: conversations
export function conversations(packets) {
  const rows = [];
  const zero = packets.length > 0 ? packets[0].time : 0n;
  for (const packet of packets) {
    const index = packet.fields['tcp.stream']?.[0];
    if (index === undefined) continue;
    rows[index] ??= newRow(index, packet, zero);
    const row = rows[index];
    const fromA = endpoint(packet, 'src') === row.a;
    const side = fromA ? row.aToB : row.bToA;
    side.frames += 1;
    side.bytes += packet.len;
    side.streamBytes += packet.fields['peek.stream_bytes']?.[0] ?? 0;
    row.duration = packet.time - zero - row.start;
  }
  return rows.filter(Boolean);
}
// endregion: conversations

function newRow(index, packet, zero) {
  const side = () => ({ frames: 0, bytes: 0, streamBytes: 0 });
  return {
    stream: index,
    a: endpoint(packet, 'src'),
    b: endpoint(packet, 'dst'),
    aToB: side(),
    bToA: side(),
    start: packet.time - zero, // ns after the capture's first packet
    duration: 0n,
  };
}

// region: follow
export function follow(analysis, index) {
  const stream = analysis.streams[index];
  if (!stream) throw new Error(`no tcp stream ${index}`);
  const chunks = [];
  for (const dir of ['c2s', 's2c']) {
    const bytes = stream[dir].bytes();
    for (const { frame, from, to } of stream[dir].deliveries) {
      chunks.push({ frame, dir, bytes: bytes.subarray(from, to) });
    }
  }
  chunks.sort((x, y) => x.frame - y.frame);
  const { client, server } = stream;
  const ordered = chunks.map(({ dir, bytes }) => ({ dir, bytes }));
  return { client, server, chunks: ordered };
}
// endregion: follow

const presence = (title) => ({ type: 'proto', title });

export const FIELDS = {
  'tcp.stream': { type: 'uint', title: 'Stream index' },
  'tcp.seq': { type: 'uint', title: 'Sequence number (relative)' },
  'tcp.ack': { type: 'uint', title: 'Acknowledgment (relative)' },
  'tcp.analysis.retransmission': presence('Retransmission'),
  'tcp.analysis.keep_alive': presence('Keep-alive'),
  'peek.segment_class': { type: 'string', title: 'Segment class' },
  'peek.stream_bytes': {
    type: 'uint', title: 'Stream bytes this segment delivered',
  },
};
