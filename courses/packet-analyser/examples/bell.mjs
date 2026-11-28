// The bell buoy decoder: the worked example of lesson 10, written
// from what the inference tools found in bell.pcapng.
//
//   offset 0  type          1 byte: 1 ring, 2 note, 3 lamp
//   offset 1  sequence      1 byte, one more each message, wraps
//   offset 2  length        2 bytes, little-endian: payload bytes
//   offset 4  payload       `length` bytes
//   last      sum           1 byte: every byte before it, added,
//                           kept to 8 bits
//
// Same shape as peek's other decoders, so peek can load it.

import { TextDecoder } from 'node:util';
const utf8 = new TextDecoder();
const uint = (title) => ({ type: 'uint', title });

export const FIELDS = {
  bell: { type: 'proto', title: 'Bell buoy' },
  'bell.type': uint('Type'),
  'bell.seq': uint('Sequence'),
  'bell.length': uint('Payload length'),
  'bell.sum': uint('Sum'),
  'bell.sum.status': uint('Sum status'),
  'bell.strikes': uint('Strikes'),
  'bell.swell': uint('Swell, centimetres'),
  'bell.note': { type: 'string', title: 'Note' },
  'bell.lamp': uint('Lamp'),
};

// The 8-bit sum of bytes[from, to).
// region: sum8
function sum8(bytes, from, to) {
  let sum = 0;
  for (let i = from; i < to; i++) sum = (sum + bytes[i]) & 0xff;
  return sum;
}
// endregion: sum8

// The payload's fields for each type.
// region: payload
function payload(type, p) {
  if (type === 1 && p.length >= 3) {
    const swell = p[1] | (p[2] << 8);
    return { 'bell.strikes': [p[0]], 'bell.swell': [swell] };
  }
  if (type === 2) return { 'bell.note': [utf8.decode(p)] };
  if (type === 3 && p.length >= 1) return { 'bell.lamp': [p[0]] };
  return {};
}
// endregion: payload

// One datagram, one message.
// region: datagram
function datagram(bytes) {
  if (bytes.length < 5) throw new Error('bell: shorter than 5 bytes');
  const length = bytes[2] | (bytes[3] << 8);
  const end = 4 + length;
  if (end + 1 > bytes.length) {
    throw new Error(`bell: payload of ${length} runs past the end`);
  }
  const sum = bytes[end];
  return {
    bell: [true],
    'bell.type': [bytes[0]],
    'bell.seq': [bytes[1]],
    'bell.length': [length],
    ...payload(bytes[0], bytes.subarray(4, end)),
    'bell.sum': [sum],
    'bell.sum.status': [sum8(bytes, 0, end) === sum ? 1 : 0],
  };
}
// endregion: datagram

export const decoder = {
  name: 'bell',
  udp: [7300],
  tcp: [],
  datagram,
  stream() {
    throw new Error('bell: only sent over UDP');
  },
};
