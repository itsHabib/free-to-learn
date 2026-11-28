// IPv4 fragment reassembly. Fragments of one datagram share a key:
// source, destination, protocol and identification. Each datagram
// keeps a list of holes, the byte ranges still missing (RFC 815); it
// is whole when that list is empty. Where two fragments overlap, the
// policy says whose bytes win, and every byte that differs is counted.

import { u16 } from './layers.mjs';

export class Defrag {
  constructor({ policy = 'first' } = {}) {
    this.policy = policy;
    this.open = new Map(); // key → datagram still missing bytes
  }

  // region: add
  add(packet, rec) {
    const { ip } = packet;
    const key = fragmentKey(packet, rec.data);
    const dg = this.open.get(key) ?? this.start(key);
    const word = u16(rec.data, ip.start + 6);
    const offset = (word & 0x1fff) * 8; // counted in 8-byte units
    const more = (word & 0x2000) !== 0;
    const end = Math.min(ip.end, rec.data.length);
    const bytes = rec.data.subarray(ip.payloadStart, end);
    const cut = end < ip.end; // the snap length cut this fragment
    reserve(dg, offset + bytes.length);
    const conflicts = fill(dg, offset, bytes, more || cut, this.policy);
    if (cut && !more) {
      // The header still says where the datagram ends: the bytes not
      // captured stay a hole that a whole copy can fill later.
      const last = offset + ip.end - ip.payloadStart;
      dg.holes = dg.holes.filter(([from]) => from < last)
        .map(([from, to]) => [from, Math.min(to, last)]);
      dg.length = last;
    }
    dg.frames.push(packet.number);
    dg.conflicts += conflicts;
    const frames = [...dg.frames];
    if (dg.holes.length > 0) {
      return { datagram: null, key, conflicts, frames };
    }
    this.open.delete(key);
    const datagram = dg.bytes.slice(0, dg.length);
    return { datagram, key, conflicts, frames, total: dg.conflicts };
  }
  // endregion: add

  start(key) {
    const dg = {
      key,
      bytes: new Uint8Array(0),
      holes: [[0, Infinity]],
      length: null,
      frames: [],
      conflicts: 0,
    };
    this.open.set(key, dg);
    return dg;
  }

  pending() {
    return [...this.open.values()].map((dg) => ({
      key: dg.key, holes: dg.holes, frames: dg.frames,
    }));
  }
}

// region: fill
export function fill(dg, offset, bytes, more, policy) {
  const end = offset + bytes.length;
  let conflicts = 0;
  for (let i = 0; i < bytes.length; i++) {
    const at = offset + i;
    if (inHole(dg.holes, at)) {
      dg.bytes[at] = bytes[i];
      continue;
    }
    if (dg.bytes[at] !== bytes[i]) conflicts += 1;
    if (policy === 'last') dg.bytes[at] = bytes[i];
  }
  const holes = [];
  for (const [from, to] of dg.holes) {
    if (to <= offset || from >= end) {
      holes.push([from, to]);
      continue;
    }
    if (from < offset) holes.push([from, offset]);
    if (end < to && more) holes.push([end, to]);
  }
  dg.holes = holes;
  if (!more) dg.length = end;
  return conflicts;
}
// endregion: fill

function inHole(holes, at) {
  return holes.some(([from, to]) => at >= from && at < to);
}

export function fragmentKey(packet, data) {
  const { src, dst, proto, start } = packet.ip;
  return `${src} ${dst} ${proto} ${u16(data, start + 4)}`;
}

// Grows the datagram's buffer to hold `length` bytes, doubling so that
// a datagram of n bytes is copied only about log n times.
function reserve(dg, length) {
  if (dg.bytes.length >= length) return;
  const bigger = new Uint8Array(Math.max(length, dg.bytes.length * 2));
  bigger.set(dg.bytes);
  dg.bytes = bigger;
}

export const FIELDS = {
  'ip.reassembled_in': { type: 'uint', title: 'Reassembled in frame' },
  'peek.conflict_bytes': {
    type: 'uint', title: 'Bytes that differ from an earlier copy',
  },
};
