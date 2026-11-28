// Tools for working out an undocumented binary protocol from
// examples of its messages. Most take `messages`: an array of
// Uint8Array, one whole message each (for instance the UDP
// payloads of a capture when every datagram carries one message).
// None of them knows any protocol: they only count and compare.
import { readFileSync } from 'node:fs';

// The table of published CRC parameter sets, with the numbers
// turned from hex text into integers.
// region: params
export function params() {
  const url = new URL('./crc-params.json', import.meta.url);
  const rows = JSON.parse(readFileSync(url, 'utf8'));
  const num = (row, key) => Number(row[key]);
  return rows.map((row) => ({
    ...row,
    poly: num(row, 'poly'),
    init: num(row, 'init'),
    xorout: num(row, 'xorout'),
    check: num(row, 'check'),
  }));
}
// endregion: params

// The low `width` bits of `value` in reverse order.
// region: reflect
export function reflect(value, width) {
  let out = 0;
  for (let i = 0; i < width; i++) {
    out = ((out << 1) | ((value >>> i) & 1)) >>> 0;
  }
  return out;
}
// endregion: reflect

// A CRC of any width from 8 to 32 bits, from its parameter set:
// shift each byte through a register, most significant bit
// first, and fold the polynomial in whenever a 1 falls off the top.
// region: crc
export function crc(params, bytes) {
  const { width, poly, init, refin, refout, xorout } = params;
  if (width < 8 || width > 32) {
    throw new Error(`crc: width ${width} is not 8 to 32`);
  }
  const mask = width === 32 ? 0xffffffff : (1 << width) - 1;
  const top = 2 ** (width - 1);
  let reg = init;
  for (const byte of bytes) {
    const b = refin ? reflect(byte, 8) : byte;
    reg = (reg ^ (b << (width - 8))) >>> 0;
    for (let bit = 0; bit < 8; bit++) {
      const carry = reg >= top;
      const shifted = ((reg << 1) & mask) >>> 0;
      reg = carry ? (shifted ^ poly) >>> 0 : shifted;
    }
  }
  if (refout) reg = reflect(reg, width);
  return (reg ^ xorout) >>> 0;
}
// endregion: crc

// One value at `at` in one of the encodings the tools try, with
// how many bytes it took; null when the message is too short.
// region: read
export function read(bytes, at, enc) {
  const fixed = { u8: 1, u16be: 2, u16le: 2, u32be: 4, u32le: 4 };
  if (enc === 'uleb128') return uleb128(bytes, at);
  const width = fixed[enc];
  if (!width) throw new Error(`read: unknown encoding ${enc}`);
  if (at + width > bytes.length) return null;
  const view = new DataView(bytes.buffer, bytes.byteOffset + at);
  const little = enc.endsWith('le');
  const readers = {
    1: () => view.getUint8(0),
    2: () => view.getUint16(0, little),
    4: () => view.getUint32(0, little),
  };
  return { value: readers[width](), width };
}
// endregion: read

// Unsigned LEB128: seven bits per byte, low group first, the top
// bit set on every byte but the last. At most four bytes here.
function uleb128(bytes, at) {
  let value = 0;
  for (let i = 0; i < 4; i++) {
    if (at + i >= bytes.length) return null;
    const b = bytes[at + i];
    value += (b & 0x7f) * 2 ** (7 * i);
    if (!(b & 0x80)) return { value, width: i + 1 };
  }
  return null;
}

const hex = (n) => '0x' + n.toString(16).padStart(2, '0');

// For each byte offset: is it the same in every message
// (constant), one more than in the message before (counter), or
// neither (varying)? Shows the first few distinct values.
// region: offsetTable
export function offsetTable(messages, { limit = 24 } = {}) {
  const longest = Math.max(...messages.map((m) => m.length));
  const rows = [];
  for (let at = 0; at < Math.min(limit, longest); at++) {
    const values = messages.filter((m) => m.length > at)
      .map((m) => m[at]);
    const distinct = [...new Set(values)];
    rows.push({
      offset: at,
      kind: kindOf(values, distinct),
      present: values.length,
      distinct: distinct.length,
      sample: distinct.slice(0, 6).map(hex).join(' '),
    });
  }
  return rows;
}
// endregion: offsetTable

function kindOf(values, distinct) {
  if (distinct.length === 1) return 'constant';
  if (stepShare(values, 256) >= 0.9) return 'counter';
  return 'varying';
}

// The share of neighbouring values that go up by exactly one,
// counting a wrap from the largest value back to 0.
function stepShare(values, modulus) {
  if (values.length < 3) return 0;
  let ones = 0;
  for (let i = 1; i < values.length; i++) {
    const step = (values[i] - values[i - 1] + modulus) % modulus;
    if (step === 1) ones++;
  }
  return ones / (values.length - 1);
}

// Which offset and encoding holds the length of what follows?
// For each candidate, `extra` is the message length minus the end
// of the field minus its value. A real length field gives the same
// extra in every message (the bytes it does not count, such as a
// trailer). Lists candidates that fit at least half the messages.
// region: lengthFields
export function lengthFields(messages, { limit = 12 } = {}) {
  const encodings = ['u8', 'u16be', 'u16le', 'uleb128'];
  const offsets = [...Array(limit).keys()];
  const half = messages.length / 2;
  return offsets.flatMap((at) => encodings.map((enc) =>
    ({ offset: at, enc, ...lengthFit(messages, at, enc) })))
    .filter((f) => f.matched >= half)
    .sort((a, b) => b.matched - a.matched || a.offset - b.offset);
}
// endregion: lengthFields

function lengthFit(messages, at, enc) {
  const extras = new Map();
  const values = new Set();
  for (const m of messages) {
    const r = read(m, at, enc);
    if (!r) continue;
    values.add(r.value);
    const extra = m.length - (at + r.width) - r.value;
    extras.set(extra, (extras.get(extra) ?? 0) + 1);
  }
  if (values.size < 2) return { matched: 0 };
  const best = [...extras].sort((a, b) => b[1] - a[1])[0];
  if (best[0] < 0) return { matched: 0 };
  return { extra: best[0], matched: best[1], total: messages.length };
}

// Fields that count up by one from message to message, in any of
// five widths and byte orders. A wide counter's low byte shows up
// as a u8 counter too.
// region: counters
export function counters(messages, { limit = 12 } = {}) {
  const widths = { u8: 8, u16be: 16, u16le: 16, u32be: 32, u32le: 32 };
  const offsets = [...Array(limit).keys()];
  const tries = offsets.flatMap((at) =>
    Object.keys(widths).map((enc) => ({ at, enc })));
  const found = [];
  for (const { at, enc } of tries) {
    const values = messages.map((m) => read(m, at, enc))
      .filter(Boolean).map((r) => r.value);
    const share = stepShare(values, 2 ** widths[enc]);
    if (share < 0.9) continue;
    found.push({ offset: at, enc, share, first: values[0],
      last: values.at(-1), wraps: wraps(values, 2 ** widths[enc]) });
  }
  return found.sort((a, b) => widths[b.enc] - widths[a.enc]);
}
// endregion: counters

// How many times a counter steps from its largest value back to 0.
const wraps = (values, modulus) => values
  .filter((v, i) => i > 0 && v === 0 && values[i - 1] === modulus - 1)
  .length;

// The checksum algorithms the tester tries: every CRC in the table,
// two 8-bit ones and the Internet checksum.
function algorithms() {
  const sum8 = (b) => b.reduce((s, x) => (s + x) & 0xff, 0);
  const xor8 = (b) => b.reduce((s, x) => s ^ x, 0);
  const crcs = params().map((p) => ({
    name: p.name, width: p.width, fn: (b) => crc(p, b) }));
  return [
    ...crcs,
    { name: 'sum8', width: 8, fn: sum8 },
    { name: 'xor8', width: 8, fn: xor8 },
    { name: 'internet', width: 16, fn: internet },
  ];
}

function internet(bytes) {
  let sum = 0;
  for (let i = 0; i < bytes.length; i += 2) {
    sum += (bytes[i] << 8) | (bytes[i + 1] ?? 0);
  }
  while (sum > 0xffff) sum = (sum & 0xffff) + (sum >>> 16);
  return ~sum & 0xffff;
}

// The trailer as a number, read in either byte order.
function trailer(m, size, order) {
  const t = m.subarray(m.length - size);
  const bytes = order === 'le' ? [...t].reverse() : [...t];
  return bytes.reduce((n, b) => n * 256 + b, 0);
}

// How many messages end in the checksum that `alg` gives over
// bytes from `start` up to the trailer.
function fits(messages, { alg, order, start }, size) {
  return messages.filter((m) =>
    alg.fn(m.subarray(start, m.length - size)) ===
      trailer(m, size, order)).length;
}

// Which algorithm, over bytes from `start` up to the trailer, gives
// the last `trailerBytes` bytes of every message? Tries both byte
// orders for the trailer and starts 0 to 3 (a checksum may skip a
// marker). Lists every combination that fits any message.
// region: checksumCandidates
export function checksumCandidates(messages, trailerBytes = 2) {
  const orders = trailerBytes === 1 ? ['be'] : ['be', 'le'];
  const algs = algorithms().filter((a) => a.width === trailerBytes * 8);
  const tries = algs.flatMap((alg) => orders.flatMap((order) =>
    [0, 1, 2, 3].map((start) => ({ alg, order, start }))));
  return tries.map((t) => ({
    name: t.alg.name, order: t.order, start: t.start,
    matched: fits(messages, t, trailerBytes), total: messages.length,
  })).filter((f) => f.matched > 0)
    .sort((a, b) => b.matched - a.matched);
}
// endregion: checksumCandidates

// Two-byte samples of one reading, in time order: which byte order
// makes them change smoothly? Returns the mean step size of each
// reading as a signed 16-bit number; the smaller is the smoother.
// region: byteOrder
export function byteOrder(samples) {
  const as = (little) => samples.map((b) =>
    new DataView(b.buffer, b.byteOffset, 2).getInt16(0, little));
  const rough = (vals) => vals.slice(1)
    .reduce((s, v, i) => s + Math.abs(v - vals[i]), 0) /
    Math.max(1, vals.length - 1);
  const little = rough(as(true));
  const big = rough(as(false));
  return { little, big, smoother: little < big ? 'little' : 'big' };
}
// endregion: byteOrder
