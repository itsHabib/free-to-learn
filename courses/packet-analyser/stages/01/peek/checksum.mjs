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
  throw new Error('inetSum: not written yet');
}
// endregion: inetSum

// region: transportStatus
export function transportStatus(packet, data) {
  throw new Error('transportStatus: not written yet');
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
