// Printing: field values the way `tshark -T fields` prints them, the
// tab-separated tables, and one summary line per packet.

import { FIELDS } from './fields.mjs';
import { NS } from './capture.mjs';
import { FLAG } from './layers.mjs';

// -------------------------------------------------------------- values

export function formatValue(name, value) {
  const type = FIELDS[name]?.type;
  if (type === 'time') return epoch(value);
  if (type === 'bool') return value ? 'True' : 'False';
  if (type === 'proto') return '1';
  if (type === 'bytes') return hexBytes(value);
  const digits = FIELDS[name]?.hex;
  if (digits && typeof value === 'number') {
    return `0x${value.toString(16).padStart(digits, '0')}`;
  }
  return String(value);
}

// Seconds since 1970 with nine decimals, from BigInt nanoseconds.
export function epoch(ns) {
  const fraction = String(ns % NS).padStart(9, '0');
  return `${ns / NS}.${fraction}`;
}

// A non-negative BigInt duration in seconds, to `places` decimals.
export function seconds(ns, places = 9) {
  const scale = 10n ** BigInt(9 - places);
  const fraction = String((ns % NS) / scale).padStart(places, '0');
  return `${ns / NS}.${fraction}`;
}

function hexBytes(bytes) {
  return [...bytes].map((b) => hex2(b)).join('');
}

function hex2(byte) {
  return byte.toString(16).padStart(2, '0');
}

// -------------------------------------------------------------- tables

// The layout of `tshark -T fields -E header=y -E separator=/t
// -E occurrence=a -E aggregator=,`: a header row, then one row per
// packet, every occurrence of a field joined with commas.
export function fieldsTable(packets, names) {
  const rows = [names.join('\t')];
  for (const packet of packets) {
    const cells = names.map((name) => cell(packet, name));
    rows.push(cells.join('\t'));
  }
  return rows.join('\n') + '\n';
}

function cell(packet, name) {
  const values = packet.fields[name] ?? [];
  return values.map((value) => formatValue(name, value)).join(',');
}

export const CONV_HEADER = [
  'tcp.stream', 'address_a', 'address_b',
  'frames_a_to_b', 'bytes_a_to_b', 'peek.stream_bytes_a_to_b',
  'frames_b_to_a', 'bytes_b_to_a', 'peek.stream_bytes_b_to_a',
  'rel_start', 'duration',
];

export function convTable(rows) {
  const lines = [CONV_HEADER.join('\t')];
  for (const row of rows) {
    const { aToB, bToA } = row;
    lines.push([
      row.stream, row.a, row.b,
      aToB.frames, aToB.bytes, aToB.streamBytes,
      bToA.frames, bToA.bytes, bToA.streamBytes,
      seconds(row.start), seconds(row.duration),
    ].join('\t'));
  }
  return lines.join('\n') + '\n';
}

export function recordLine(rec) {
  const { number, caplen, origlen, iface } = rec;
  return [number, epoch(rec.time), caplen, origlen, iface].join('\t');
}

// ------------------------------------------------------- summary lines

const NAMES = {
  eth: 'Ethernet', vlan: '802.1Q', arp: 'ARP', ip: 'IPv4',
  ipv6: 'IPv6', tcp: 'TCP', udp: 'UDP',
};

// region: summary
export function summary(packet, zero) {
  const time = seconds(packet.time - zero, 6).padStart(11);
  const [src, dst] = addresses(packet);
  const top = packet.layers.at(-1);
  const proto = NAMES[top] ?? top?.toUpperCase() ?? 'frame';
  const info = [infoText(packet), ...notes(packet)].join(' ');
  const number = String(packet.number).padStart(5);
  const where = `${src} → ${dst}`;
  const line = `${number} ${time} ${where} ${proto} ${packet.len}`;
  return `${line} ${info}`.trimEnd();
}
// endregion: summary

function addresses(packet) {
  if (packet.ip) return [packet.ip.src, packet.ip.dst];
  const f = packet.fields;
  return [f['eth.src']?.[0] ?? '?', f['eth.dst']?.[0] ?? '?'];
}

function infoText(packet) {
  const f = packet.fields;
  const t = packet.transport;
  if (t?.proto === 'tcp') return tcpInfo(packet);
  if (t?.proto === 'udp') {
    return `${t.sport} → ${t.dport} Len=${t.end - t.payloadStart}`;
  }
  if (f['arp.opcode']?.[0] === 1) {
    const asked = f['arp.dst.proto_ipv4'];
    const by = f['arp.src.proto_ipv4'];
    return `Who has ${asked}? Tell ${by}`;
  }
  if (f['arp.opcode']?.[0] === 2) {
    return `${f['arp.src.proto_ipv4']} is at ${f['arp.src.hw_mac']}`;
  }
  if (packet.ip?.version === 4 && !t) return fragmentInfo(packet);
  return '';
}

function tcpInfo(packet) {
  const f = packet.fields;
  const t = packet.transport;
  const flags = FLAG_NAMES.filter(([, bit]) => t.flags & bit)
    .map(([name]) => name).join(', ');
  const seq = f['tcp.seq']?.[0] ?? t.seq;
  const ack = f['tcp.ack']?.[0];
  const parts = [`${t.sport} → ${t.dport}`, `[${flags}]`, `Seq=${seq}`];
  if (ack !== undefined) parts.push(`Ack=${ack}`);
  parts.push(`Win=${t.window}`, `Len=${f['tcp.len'][0]}`);
  return parts.join(' ');
}

const FLAG_NAMES = [
  ['FIN', FLAG.FIN], ['SYN', FLAG.SYN], ['RST', FLAG.RST],
  ['PSH', FLAG.PSH], ['ACK', FLAG.ACK], ['URG', FLAG.URG],
];

function fragmentInfo(packet) {
  const f = packet.fields;
  const id = formatValue('ip.id', f['ip.id'][0]);
  const where = `proto=${f['ip.proto']}, off=${f['ip.frag_offset']}`;
  return `Fragmented IP protocol (${where}, ID=${id})`;
}

function notes(packet) {
  const f = packet.fields;
  const out = [];
  const kind = f['peek.segment_class']?.[0];
  if (kind && kind !== 'new') out.push(`[${kind}]`);
  for (const layer of ['ip', 'tcp', 'udp']) {
    const status = f[`${layer}.checksum.status`]?.[0];
    if (status === 0) out.push(`[bad ${layer} checksum]`);
    if (status === 4) out.push(`[illegal ${layer} checksum]`);
  }
  if (packet.malformed) out.push(`[malformed: ${packet.malformed}]`);
  return out;
}
