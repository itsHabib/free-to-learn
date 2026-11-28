// Layers: one decoder per protocol header. Each decoder reads its
// header from the length the header states, records Wireshark-named
// fields, and names the next layer by the type number it carries
// (EtherType, IP protocol, IPv6 next header). The chain stops at a
// layer it does not know, at the transport header, or at a frame that
// ends early, which is marked malformed and never read past.

export const ETHERTYPES = {
  0x0800: 'ip', 0x0806: 'arp', 0x8100: 'vlan', 0x86dd: 'ipv6',
};
export const PROTOCOLS = { 6: 'tcp', 17: 'udp' };
export const LINK = { ETHERNET: 1, RAW: 101 };
export const FLAG = {
  FIN: 0x01, SYN: 0x02, RST: 0x04, PSH: 0x08, ACK: 0x10, URG: 0x20,
};

const DECODERS = { eth: ethernet, vlan, arp, ip: ipv4, ipv6, tcp, udp };

// region: dissect
export function dissect(rec) {
  const packet = framePacket(rec);
  return resume(packet, rec.data, firstLayer(rec));
}
// endregion: dissect

// Runs the chain from one step, `{ layer, at }`. The pipeline calls it
// again on a rebuilt IP datagram to decode what the fragments carried.
export function resume(packet, data, step) {
  let next = step;
  while (next && DECODERS[next.layer]) {
    packet.layers.push(next.layer);
    addField(packet, next.layer, true);
    next = DECODERS[next.layer](packet, data, next.at);
  }
  return packet;
}

// A raw-IP record (link type 101) has no link header: byte 0 is the
// IP header, whose first four bits are the IP version.
function firstLayer(rec) {
  if (rec.link === LINK.ETHERNET) return { layer: 'eth', at: 0 };
  if (rec.link !== LINK.RAW || rec.data.length === 0) return null;
  const version = rec.data[0] >> 4;
  return { layer: version === 6 ? 'ipv6' : 'ip', at: 0 };
}

// The packet before any layer is decoded: what the capture file said.
export function framePacket(rec) {
  const packet = {
    number: rec.number,
    time: rec.time,
    len: rec.origlen,
    caplen: rec.caplen,
    iface: rec.iface,
    layers: [],
    fields: {},
    ip: null,
    transport: null,
    payload: new Uint8Array(0),
    malformed: null,
    data: rec.data,
  };
  addField(packet, 'frame', true);
  addField(packet, 'frame.number', rec.number);
  addField(packet, 'frame.time_epoch', rec.time);
  addField(packet, 'frame.len', rec.origlen);
  addField(packet, 'frame.cap_len', rec.caplen);
  addField(packet, 'frame.interface_id', rec.iface);
  if (rec.comment !== null) {
    addField(packet, 'frame.comment', rec.comment);
  }
  return packet;
}

// ---------------------------------------------------------- link layer

// region: ethernet
function ethernet(packet, data, at) {
  if (!fits(packet, data, at, 14, 'eth')) return null;
  const type = u16(data, at + 12);
  addField(packet, 'eth.dst', macText(data, at));
  addField(packet, 'eth.src', macText(data, at + 6));
  addField(packet, 'eth.type', type);
  return { layer: ETHERTYPES[type], at: at + 14 };
}
// endregion: ethernet

// An 802.1Q tag: three bits of priority, one drop bit, twelve bits of
// VLAN id, then the EtherType the untagged frame would have carried.
function vlan(packet, data, at) {
  if (!fits(packet, data, at, 4, 'vlan')) return null;
  const tci = u16(data, at);
  const type = u16(data, at + 2);
  addField(packet, 'vlan.priority', tci >> 13);
  addField(packet, 'vlan.id', tci & 0x0fff);
  addField(packet, 'vlan.etype', type);
  return { layer: ETHERTYPES[type], at: at + 4 };
}

// region: arp
function arp(packet, data, at) {
  return null; // not written yet: lesson 3, "Use it on a new case"
}
// endregion: arp

// ------------------------------------------------------- network layer

// region: ipv4
function ipv4(packet, data, at) {
  if (!fits(packet, data, at, 20, 'ip')) return null;
  const hdrLen = (data[at] & 0x0f) * 4;
  const total = u16(data, at + 2);
  if (hdrLen < 20 || total < hdrLen) {
    return malformed(packet, `ip lengths ${hdrLen} and ${total}`);
  }
  if (!fits(packet, data, at, hdrLen, 'ip')) return null;
  const head = ipv4Fields(packet, data, at);
  const payloadStart = at + hdrLen;
  const end = at + total;
  packet.ip = {
    version: 4, src: head.src, dst: head.dst, proto: head.proto,
    start: at, payloadStart, end,
  };
  packet.payload = captured(data, payloadStart, end);
  if (head.more || head.offset > 0) return null; // a fragment: wait
  return { layer: PROTOCOLS[head.proto], at: payloadStart };
}
// endregion: ipv4

// Names every IPv4 header field. Flags are the top three bits of byte
// 6; the fragment offset is the low 13 bits, counted in 8-byte units.
function ipv4Fields(packet, data, at) {
  const flags = data[at + 6] >> 5;
  const offset = (u16(data, at + 6) & 0x1fff) * 8;
  const proto = data[at + 9];
  const src = ipv4Text(data, at + 12);
  const dst = ipv4Text(data, at + 16);
  addField(packet, 'ip.version', data[at] >> 4);
  addField(packet, 'ip.hdr_len', (data[at] & 0x0f) * 4);
  addField(packet, 'ip.len', u16(data, at + 2));
  addField(packet, 'ip.id', u16(data, at + 4));
  addField(packet, 'ip.flags.df', (flags & 2) !== 0);
  addField(packet, 'ip.flags.mf', (flags & 1) !== 0);
  addField(packet, 'ip.frag_offset', offset);
  addField(packet, 'ip.ttl', data[at + 8]);
  addField(packet, 'ip.proto', proto);
  addField(packet, 'ip.src', src);
  addField(packet, 'ip.dst', dst);
  addField(packet, 'ip.addr', src);
  addField(packet, 'ip.addr', dst);
  return { src, dst, proto, offset, more: (flags & 1) !== 0 };
}

// IPv6 headers that may sit between the fixed header and the payload.
// All but the fragment header state their own length in 8-byte units.
const HOP_BY_HOP = 0;
const ROUTING = 43;
const FRAGMENT = 44;
const DESTINATION = 60;
const EXTENSIONS = new Set([
  HOP_BY_HOP, ROUTING, FRAGMENT, DESTINATION,
]);

// region: ipv6
function ipv6(packet, data, at) {
  if (!fits(packet, data, at, 40, 'ipv6')) return null;
  const { src, dst } = ipv6Fields(packet, data, at);
  const end = at + 40 + u16(data, at + 4);
  let next = data[at + 6];
  let from = at + 40;
  while (EXTENSIONS.has(next)) {
    if (!fits(packet, data, from, 8, 'ipv6')) return null;
    if (next === FRAGMENT && isPartial(data, from)) return null;
    const length = next === FRAGMENT ? 8 : (data[from + 1] + 1) * 8;
    if (!fits(packet, data, from, length, 'ipv6')) return null;
    next = data[from];
    from += length;
  }
  packet.ip = {
    version: 6, src, dst, proto: next,
    start: at, payloadStart: from, end,
  };
  packet.payload = captured(data, from, end);
  return { layer: PROTOCOLS[next], at: from };
}
// endregion: ipv6

// peek reassembles IPv4 only, so an IPv6 fragment that is part of a
// larger datagram (an offset, or more to come) ends the chain here.
function isPartial(data, at) {
  const offsetAndMore = u16(data, at + 2);
  return (offsetAndMore & 0xfff9) !== 0;
}

function ipv6Fields(packet, data, at) {
  const first = u32(data, at);
  const src = ipv6Text(data, at + 8);
  const dst = ipv6Text(data, at + 24);
  addField(packet, 'ipv6.version', first >>> 28);
  addField(packet, 'ipv6.tclass', (first >>> 20) & 0xff);
  addField(packet, 'ipv6.flow', first & 0xfffff);
  addField(packet, 'ipv6.plen', u16(data, at + 4));
  addField(packet, 'ipv6.nxt', data[at + 6]);
  addField(packet, 'ipv6.hlim', data[at + 7]);
  addField(packet, 'ipv6.src', src);
  addField(packet, 'ipv6.dst', dst);
  addField(packet, 'ipv6.addr', src);
  addField(packet, 'ipv6.addr', dst);
  return { src, dst };
}

// ----------------------------------------------------- transport layer

// region: tcp
function tcp(packet, data, at) {
  if (!fits(packet, data, at, 20, 'tcp')) return null;
  const hdrLen = (data[at + 12] >> 4) * 4;
  const end = packet.ip.end;
  const payloadStart = at + hdrLen;
  if (hdrLen < 20 || payloadStart > end) {
    return malformed(packet, `tcp header length ${hdrLen}`);
  }
  if (!fits(packet, data, at, hdrLen, 'tcp')) return null;
  packet.transport = {
    proto: 'tcp',
    sport: u16(data, at),
    dport: u16(data, at + 2),
    start: at,
    payloadStart,
    end,
    seq: u32(data, at + 4),
    ack: u32(data, at + 8),
    flags: u16(data, at + 12) & 0x0fff,
    window: u16(data, at + 14),
  };
  packet.payload = captured(data, payloadStart, end);
  tcpFields(packet, data, at);
  return null; // applications are read later, from rebuilt streams
}
// endregion: tcp

function tcpFields(packet, data, at) {
  const t = packet.transport;
  addField(packet, 'tcp.srcport', t.sport);
  addField(packet, 'tcp.dstport', t.dport);
  addField(packet, 'tcp.port', t.sport);
  addField(packet, 'tcp.port', t.dport);
  addField(packet, 'tcp.seq_raw', t.seq);
  if (t.flags & FLAG.ACK) addField(packet, 'tcp.ack_raw', t.ack);
  addField(packet, 'tcp.hdr_len', t.payloadStart - at);
  addField(packet, 'tcp.flags', t.flags);
  for (const [name, bit] of TCP_FLAG_FIELDS) {
    addField(packet, `tcp.flags.${name}`, (t.flags & bit) !== 0);
  }
  addField(packet, 'tcp.window_size_value', t.window);
  addField(packet, 'tcp.len', t.end - t.payloadStart);
  const options = tcpOptions(data, at + 20, t.payloadStart);
  const mss = options.get(2);
  const scale = options.get(3);
  if (mss?.length === 2) {
    addField(packet, 'tcp.options.mss_val', u16(mss, 0));
  }
  if (scale?.length === 1) {
    addField(packet, 'tcp.options.wscale.shift', scale[0]);
  }
}

const TCP_FLAG_FIELDS = [
  ['fin', FLAG.FIN], ['syn', FLAG.SYN], ['reset', FLAG.RST],
  ['push', FLAG.PSH], ['ack', FLAG.ACK], ['urg', FLAG.URG],
];

// TCP options are kind, length, value; kinds 0 (end of list) and 1
// (no-op padding) are a single byte with no length.
function tcpOptions(data, from, to) {
  const options = new Map();
  let at = from;
  while (at < to && data[at] !== 0) {
    if (data[at] === 1) {
      at += 1;
      continue;
    }
    const length = data[at + 1];
    if (length < 2 || at + length > to) break;
    options.set(data[at], data.subarray(at + 2, at + length));
    at += length;
  }
  return options;
}

function udp(packet, data, at) {
  if (!fits(packet, data, at, 8, 'udp')) return null;
  const length = u16(data, at + 4);
  const end = at + length;
  if (length < 8 || end > packet.ip.end) {
    return malformed(packet, `udp length ${length} does not fit`);
  }
  const sport = u16(data, at);
  const dport = u16(data, at + 2);
  const t = { proto: 'udp', sport, dport };
  packet.transport = { ...t, start: at, payloadStart: at + 8, end };
  packet.payload = captured(data, at + 8, end);
  addField(packet, 'udp.srcport', t.sport);
  addField(packet, 'udp.dstport', t.dport);
  addField(packet, 'udp.port', t.sport);
  addField(packet, 'udp.port', t.dport);
  addField(packet, 'udp.length', length);
  return null;
}

// ------------------------------------------------------------- helpers

// True when `length` bytes from `at` were captured. Otherwise marks the
// packet malformed, so no decoder reads past the end of the frame.
function fits(packet, data, at, length, layer) {
  if (at + length <= data.length) return true;
  const where = `inside the ${layer} header`;
  packet.malformed = `frame ends at byte ${data.length} ${where}`;
  return false;
}

// The bytes from `from` to `end` that the capture holds: fewer than
// that when the snapshot length cut the frame.
function captured(data, from, end) {
  return data.subarray(from, Math.min(end, data.length));
}

function malformed(packet, why) {
  packet.malformed = why;
  return null;
}

// Every field is a list: a field can occur more than once in a packet
// (ip.addr holds the source and the destination).
export function addField(packet, name, value) {
  const list = packet.fields[name] ?? (packet.fields[name] = []);
  list.push(value);
}

export function u16(data, at) {
  return (data[at] << 8) | data[at + 1];
}

export function u32(data, at) {
  return (u16(data, at) * 0x10000) + u16(data, at + 2);
}

function hex2(n) {
  return n.toString(16).padStart(2, '0');
}

export function macText(data, at) {
  return [...data.subarray(at, at + 6)].map(hex2).join(':');
}

export function ipv4Text(data, at) {
  return [...data.subarray(at, at + 4)].join('.');
}

// RFC 5952: lower-case hex without leading zeros, and the longest run
// of two or more zero groups (the first, on a tie) written as "::".
export function ipv6Text(data, at) {
  const groups = [];
  for (let i = 0; i < 16; i += 2) groups.push(u16(data, at + i));
  const run = longestZeroRun(groups);
  const text = groups.map((g) => g.toString(16));
  if (run.length < 2) return text.join(':');
  const head = text.slice(0, run.start).join(':');
  const tail = text.slice(run.start + run.length).join(':');
  return `${head}::${tail}`;
}

function longestZeroRun(groups) {
  let best = { start: 0, length: 0 };
  let start = 0;
  for (let i = 0; i <= groups.length; i++) {
    if (i < groups.length && groups[i] === 0) continue;
    if (i - start > best.length) best = { start, length: i - start };
    start = i + 1;
  }
  return best;
}

// ---------------------------------------------------------- the fields

const proto = (title) => ({ type: 'proto', title });
const uint = (title, hex) => ({ type: 'uint', title, hex });
const bool = (title) => ({ type: 'bool', title });

export const FIELDS = {
  frame: proto('Frame'),
  'frame.number': uint('Frame number'),
  'frame.time_epoch': { type: 'time', title: 'Seconds since 1970' },
  'frame.len': uint('Frame length on the wire'),
  'frame.cap_len': uint('Frame length captured'),
  'frame.interface_id': uint('Interface id'),
  'frame.comment': { type: 'string', title: 'Comment' },
  eth: proto('Ethernet'),
  'eth.dst': { type: 'ether', title: 'Destination' },
  'eth.src': { type: 'ether', title: 'Source' },
  'eth.type': uint('EtherType', 4),
  vlan: proto('802.1Q VLAN'),
  'vlan.priority': uint('Priority'),
  'vlan.id': uint('VLAN id'),
  'vlan.etype': uint('EtherType', 4),
  arp: proto('ARP'),
  'arp.hw.type': uint('Hardware type'),
  'arp.proto.type': uint('Protocol type', 4),
  'arp.hw.size': uint('Hardware size'),
  'arp.proto.size': uint('Protocol size'),
  'arp.opcode': uint('Opcode'),
  'arp.src.hw_mac': { type: 'ether', title: 'Sender MAC address' },
  'arp.src.proto_ipv4': { type: 'ipv4', title: 'Sender IP address' },
  'arp.dst.hw_mac': { type: 'ether', title: 'Target MAC address' },
  'arp.dst.proto_ipv4': { type: 'ipv4', title: 'Target IP address' },
  ip: proto('IPv4'),
  'ip.version': uint('Version'),
  'ip.hdr_len': uint('Header length'),
  'ip.len': uint('Total length'),
  'ip.id': uint('Identification', 4),
  'ip.flags.df': bool("Don't fragment"),
  'ip.flags.mf': bool('More fragments'),
  'ip.frag_offset': uint('Fragment offset'),
  'ip.ttl': uint('Time to live'),
  'ip.proto': uint('Protocol'),
  'ip.src': { type: 'ipv4', title: 'Source address' },
  'ip.dst': { type: 'ipv4', title: 'Destination address' },
  'ip.addr': { type: 'ipv4', title: 'Source or destination address' },
  ipv6: proto('IPv6'),
  'ipv6.version': uint('Version'),
  'ipv6.tclass': uint('Traffic class', 2),
  'ipv6.flow': uint('Flow label', 5),
  'ipv6.plen': uint('Payload length'),
  'ipv6.nxt': uint('Next header'),
  'ipv6.hlim': uint('Hop limit'),
  'ipv6.src': { type: 'ipv6', title: 'Source address' },
  'ipv6.dst': { type: 'ipv6', title: 'Destination address' },
  'ipv6.addr': { type: 'ipv6', title: 'Source or destination address' },
  tcp: proto('TCP'),
  'tcp.srcport': uint('Source port'),
  'tcp.dstport': uint('Destination port'),
  'tcp.port': uint('Source or destination port'),
  'tcp.seq_raw': uint('Sequence number (raw)'),
  'tcp.ack_raw': uint('Acknowledgment number (raw)'),
  'tcp.hdr_len': uint('Header length'),
  'tcp.flags': uint('Flags', 4),
  'tcp.flags.fin': bool('FIN'),
  'tcp.flags.syn': bool('SYN'),
  'tcp.flags.reset': bool('RST'),
  'tcp.flags.push': bool('PSH'),
  'tcp.flags.ack': bool('ACK'),
  'tcp.flags.urg': bool('URG'),
  'tcp.window_size_value': uint('Window'),
  'tcp.len': uint('Segment length'),
  'tcp.options.mss_val': uint('Maximum segment size'),
  'tcp.options.wscale.shift': uint('Window scale shift'),
  udp: proto('UDP'),
  'udp.srcport': uint('Source port'),
  'udp.dstport': uint('Destination port'),
  'udp.port': uint('Source or destination port'),
  'udp.length': uint('Length'),
};
