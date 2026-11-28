// Capture files: classic pcap and pcapng. Both become one shape, a
// Capture, so nothing after this file knows which format it read.
//
// Times are BigInt nanoseconds since 1970. A Number holds integers
// exactly only up to 2^53, and today's nanosecond count is past that.

export const NS = 1_000_000_000n;

const PCAP_HEADER = 24;
const RECORD_HEADER = 16;

// The pcap magic number is written in the writer's byte order, so
// reading it big-endian tells the byte order and the time unit at once.
const MAGICS = new Map([
  [0xa1b2c3d4, { little: false, nano: false }],
  [0xd4c3b2a1, { little: true, nano: false }],
  [0xa1b23c4d, { little: false, nano: true }],
  [0x4d3cb2a1, { little: true, nano: true }],
]);

// pcapng block types. The section header's type reads the same in
// either byte order, so a reader can find it before it knows the order.
const SECTION_HEADER = 0x0a0d0d0a;
const INTERFACE = 1;
const ENHANCED_PACKET = 6;
const BYTE_ORDER_MAGIC = 0x1a2b3c4d;
const OPT = { END: 0, COMMENT: 1, IF_NAME: 2, IF_TSRESOL: 9 };

// region: readCapture
export function readCapture(bytes) {
  const view = viewOf(bytes);
  if (bytes.length >= 4 && view.getUint32(0) === SECTION_HEADER) {
    return readPcapng(bytes);
  }
  return readPcap(bytes);
}
// endregion: readCapture

// ---------------------------------------------------------------- pcap

// region: pcapHeader
export function pcapHeader(view) {
  if (view.byteLength < PCAP_HEADER) {
    throw new Error(`not a pcap file: only ${view.byteLength} bytes`);
  }
  const magic = view.getUint32(0);
  const kind = MAGICS.get(magic);
  if (!kind) {
    throw new Error(`not a pcap file: magic 0x${hex32(magic)}`);
  }
  const snaplen = view.getUint32(16, kind.little);
  const link = view.getUint32(20, kind.little);
  return { little: kind.little, nano: kind.nano, snaplen, link };
}
// endregion: pcapHeader

// region: readPcap
export function readPcap(bytes) {
  const view = viewOf(bytes);
  const head = pcapHeader(view);
  const unitNs = head.nano ? 1n : 1000n;
  const iface = pcapInterface(head, NS / unitNs);
  const capture = newCapture('pcap', [iface]);
  let at = PCAP_HEADER;
  while (at < bytes.length) {
    if (at + RECORD_HEADER > bytes.length) return cutShort(capture, at);
    const seconds = view.getUint32(at, head.little);
    const fraction = view.getUint32(at + 4, head.little);
    const caplen = view.getUint32(at + 8, head.little);
    const origlen = view.getUint32(at + 12, head.little);
    const start = at + RECORD_HEADER;
    if (start + caplen > bytes.length) return cutShort(capture, at);
    const time = BigInt(seconds) * NS + BigInt(fraction) * unitNs;
    const data = bytes.subarray(start, start + caplen);
    addRecord(capture, { time, caplen, origlen, iface: 0, data });
    at = start + caplen;
  }
  return capture;
}
// endregion: readPcap

function pcapInterface(head, unitsPerSecond) {
  const { link, snaplen } = head;
  return { link, snaplen, unitsPerSecond, name: null };
}

// -------------------------------------------------------------- pcapng

// region: resolution
export function resolution(tsresol) {
  const exponent = BigInt(tsresol & 0x7f);
  return tsresol & 0x80 ? 2n ** exponent : 10n ** exponent;
}
// endregion: resolution

// region: readPcapng
export function readPcapng(bytes) {
  const view = viewOf(bytes);
  const capture = newCapture('pcapng', []);
  let section = null;
  let at = 0;
  while (at < bytes.length) {
    if (at + 12 > bytes.length) return blockCutShort(capture, at, null);
    if (view.getUint32(at) === SECTION_HEADER) {
      section = { little: sectionOrder(view, at), ifaces: [] };
    }
    if (!section) throw new Error('not pcapng: no section header');
    const type = view.getUint32(at, section.little);
    const length = view.getUint32(at + 4, section.little);
    if (length < 12 || at + length > bytes.length) {
      return blockCutShort(capture, at, type);
    }
    const block = { view, at, end: at + length - 4, ...section };
    if (type === INTERFACE) {
      section.ifaces.push(capture.interfaces.length);
      capture.interfaces.push(readInterface(block));
    }
    if (type === ENHANCED_PACKET) {
      addRecord(capture, readPacket(block, capture.interfaces));
    }
    at += length;
  }
  return capture;
}
// endregion: readPcapng

// region: readInterface
function readInterface({ view, at, end, little }) {
  const options = readOptions(view, at + 16, end, little);
  const tsresol = optionValue(options, OPT.IF_TSRESOL)?.[0] ?? 6;
  return {
    link: view.getUint16(at + 8, little),
    snaplen: view.getUint32(at + 12, little),
    unitsPerSecond: resolution(tsresol),
    name: optionText(options, OPT.IF_NAME),
  };
}
// endregion: readInterface

// region: readPacket
function readPacket(block, interfaces) {
  const { view, at, end, little, ifaces } = block;
  const iface = ifaces[view.getUint32(at + 8, little)];
  if (iface === undefined) {
    throw new Error(`packet block at byte ${at}: no such interface`);
  }
  const high = BigInt(view.getUint32(at + 12, little));
  const low = BigInt(view.getUint32(at + 16, little));
  const units = (high << 32n) | low;
  const caplen = view.getUint32(at + 20, little);
  const origlen = view.getUint32(at + 24, little);
  if (at + 28 + caplen > end) {
    throw new Error(`packet block at byte ${at}: data overruns block`);
  }
  const time = (units * NS) / interfaces[iface].unitsPerSecond;
  const data = bytesOf(view, at + 28, caplen);
  const comment = packetComment(block, caplen);
  return { time, caplen, origlen, iface, data, comment };
}
// endregion: readPacket

// region: packetComment
function packetComment({ view, at, end, little }, caplen) {
  return null; // not written yet: lesson 2, "Use it on a new case"
}
// endregion: packetComment

// region: readOptions
export function readOptions(view, from, end, little) {
  const options = [];
  let at = from;
  while (at + 4 <= end) {
    const code = view.getUint16(at, little);
    const length = view.getUint16(at + 2, little);
    if (code === OPT.END) break;
    if (at + 4 + length > end) {
      throw new Error(`option at byte ${at} overruns its block`);
    }
    options.push({ code, value: bytesOf(view, at + 4, length) });
    at += 4 + length + pad4(length); // values are padded to 4 bytes
  }
  return options;
}
// endregion: readOptions

// The section header's own byte-order magic says how to read the rest
// of the section, including the length of the section header itself.
function sectionOrder(view, at) {
  const magic = view.getUint32(at + 8, true);
  if (magic === BYTE_ORDER_MAGIC) return true;
  if (magic === swap32(BYTE_ORDER_MAGIC)) return false;
  throw new Error(`section at byte ${at}: bad byte-order magic`);
}

function optionValue(options, code) {
  return options.find((option) => option.code === code)?.value;
}

function optionText(options, code) {
  const value = optionValue(options, code);
  return value ? new TextDecoder().decode(value) : null;
}

// -------------------------------------------------------------- shared

function newCapture(format, interfaces) {
  return { format, interfaces, records: [], problems: [] };
}

function addRecord(capture, rec) {
  const number = capture.records.length + 1;
  const { time, caplen, origlen, iface, data } = rec;
  const { link } = capture.interfaces[iface];
  const comment = rec.comment ?? null;
  if (caplen < origlen) {
    capture.problems.push(
      `record ${number}: caplen ${caplen} < origlen ${origlen}`,
    );
  }
  capture.records.push({
    number, time, caplen, origlen, iface, link, data, comment,
  });
}

// A record whose header or data runs past the end of the file. `at`
// is the byte where that record starts (B in the problem text); the
// records before it are kept.
function cutShort(capture, at) {
  const number = capture.records.length + 1;
  capture.problems.push(`record ${number} cut short at byte ${at}`);
  return capture;
}

function blockCutShort(capture, at, type) {
  if (type === ENHANCED_PACKET) return cutShort(capture, at);
  capture.problems.push(`block at byte ${at} cut short`);
  return capture;
}

function viewOf(bytes) {
  return new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
}

function bytesOf(view, at, length) {
  return new Uint8Array(view.buffer, view.byteOffset + at, length);
}

function pad4(n) {
  return (4 - (n % 4)) % 4;
}

function swap32(n) {
  const view = new DataView(new ArrayBuffer(4));
  view.setUint32(0, n, true);
  return view.getUint32(0, false);
}

function hex32(n) {
  return n.toString(16).padStart(8, '0');
}
