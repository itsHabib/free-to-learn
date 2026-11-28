// Checksums: the Internet checksum (RFC 1071) over the IPv4 header,
// and over TCP and UDP with the pseudo-header that ties a segment to
// its addresses. Each result is reported with Wireshark's numbering;
// a bad checksum is reported, never a reason to drop the packet.

import { addField, u16 } from './layers.mjs';

export const STATUS = {
  BAD: 0, GOOD: 1, UNVERIFIED: 2, NOT_PRESENT: 3, ILLEGAL: 4,
};

// The pseudo-header's addresses: IPv4 source and destination sit side
// by side at header bytes 12 to 20, IPv6 source and destination at 8
// to 40, so one sum over that span covers both.
const ADDRESSES = { 4: [12, 20], 6: [8, 40] };
const PROTOCOL = { tcp: 6, udp: 17 };
const CHECKSUM_AT = { tcp: 16, udp: 6 };

// region: inetSum
export function inetSum(bytes, start, end, init = 0) {
  let sum = init;
  for (let i = start; i + 1 < end; i += 2) {
    sum += (bytes[i] << 8) | bytes[i + 1];
  }
  if ((end - start) % 2 === 1) sum += bytes[end - 1] << 8;
  while (sum > 0xffff) sum = (sum & 0xffff) + (sum >>> 16);
  return sum;
}
// endregion: inetSum

// region: transportStatus
export function transportStatus(packet, data) {
  const { ip, transport } = packet;
  const at = transport.start + CHECKSUM_AT[transport.proto];
  if (transport.proto === 'udp' && u16(data, at) === 0) {
    // Zero means "none sent": allowed over IPv4, illegal over IPv6.
    return ip.version === 4 ? STATUS.NOT_PRESENT : STATUS.ILLEGAL;
  }
  if (transport.end > data.length) return STATUS.UNVERIFIED;
  const length = transport.end - transport.start;
  const [from, to] = ADDRESSES[ip.version];
  const pseudo = inetSum(data, ip.start + from, ip.start + to)
    + PROTOCOL[transport.proto] + (length >>> 16) + (length & 0xffff);
  const sum = inetSum(data, transport.start, transport.end, pseudo);
  return sum === 0xffff ? STATUS.GOOD : STATUS.BAD;
}
// endregion: transportStatus

// region: checksums
export function checksums(packet, rec) {
  const { ip, transport } = packet;
  if (ip?.version === 4) {
    const sum = inetSum(rec.data, ip.start, ip.payloadStart);
    const status = sum === 0xffff ? STATUS.GOOD : STATUS.BAD;
    addField(packet, 'ip.checksum', u16(rec.data, ip.start + 10));
    addField(packet, 'ip.checksum.status', status);
  }
  if (!transport) return;
  const name = transport.proto;
  const at = transport.start + CHECKSUM_AT[name];
  addField(packet, `${name}.checksum`, u16(rec.data, at));
  const status = transportStatus(packet, rec.data);
  addField(packet, `${name}.checksum.status`, status);
}
// endregion: checksums

const status = (title) => ({ type: 'uint', title });
const hex = (title) => ({ type: 'uint', title, hex: 4 });

export const FIELDS = {
  'ip.checksum': hex('Header checksum'),
  'ip.checksum.status': status('Header checksum status'),
  'tcp.checksum': hex('Checksum'),
  'tcp.checksum.status': status('Checksum status'),
  'udp.checksum': hex('Checksum'),
  'udp.checksum.status': status('Checksum status'),
};
