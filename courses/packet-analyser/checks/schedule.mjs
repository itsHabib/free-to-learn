// Seeded schedules for the 1,000-schedule walls of lessons 5 and 6.
//
// A schedule is one run of bytes a sender wrote, and the copies of
// it that reached the receiver, in arrival order: reordered, some
// sent twice, some overlapping others with the same bytes, some
// overlapping with different bytes, and for IP often the last
// fragment first.
//
//   import { schedules } from './schedule.mjs';
//   for (const s of schedules(1, 1000, 'tcp')) { ... }
//
// kind 'tcp' yields
//   { seed, isn, items: [{ seq, flags, payload }], truth, last,
//     conflicts }
//   items: a SYN first (seq = isn), data segments, a FIN last.
// kind 'ip' yields
//   { seed, items: [{ offset, bytes, more }], truth, last,
//     conflicts }
//   offset in bytes, always a multiple of 8; more is the MF flag.
//
// truth: what the sender wrote, which policy 'first' rebuilds.
// last: what policy 'last' rebuilds (each byte from its last copy).
// conflicts: bytes that arrived again with a different value.
//
// Every conflicting copy arrives while the bytes it overlaps are
// still held behind a hole, so a reassembler that delivers bytes as
// soon as they are contiguous gets the same answer as a byte map.
// The same seed gives the same schedules on every machine:
// schedules(s.seed, 1, kind) gives schedule s again.

export const FLAGS = { FIN: 1, SYN: 2, PSH: 8, ACK: 16 };

// mulberry32: a small seeded random number generator.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}

function tools(seed) {
  const random = rng(seed);
  const int = (lo, hi) => lo + Math.floor(random() * (hi - lo + 1));
  const chance = (p) => random() < p;
  const pick = (list) => list[int(0, list.length - 1)];
  return { random, int, chance, pick };
}

export function* schedules(seed, count, kind) {
  if (kind !== 'tcp' && kind !== 'ip') {
    throw new Error(`kind must be 'tcp' or 'ip', not ${kind}`);
  }
  for (let i = 0; i < count; i++) {
    const s = (seed + i * 0x9e3779b9) >>> 0;
    yield kind === 'tcp' ? tcpSchedule(s) : ipSchedule(s);
  }
}

// ------------------------------------------------- shared steps

// Lowercase letters, so a changed copy (uppercase) is easy to see.
function letters(t, n) {
  const out = new Uint8Array(n);
  for (let i = 0; i < n; i++) out[i] = 97 + t.int(0, 25);
  return out;
}

// Cut [0, length) into pieces of `size` bytes (the last is shorter).
function cut(length, size) {
  const out = [];
  for (let from = 0; from < length; from += size) {
    out.push({ from, to: Math.min(from + size, length) });
  }
  return out;
}

const overlaps = (a, b) => a.from < b.to && b.from < a.to;

// Shuffle fully, or swap some neighbours, or leave in order.
function reorder(t, list) {
  const out = [...list];
  const style = t.int(0, 2);
  for (let i = out.length - 1; i > 0; i--) {
    const j = style === 0 ? t.int(0, i) : t.chance(0.3) ? i - 1 : i;
    if (style !== 2) [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Ranges inside `space` that miss `avoid` and each other.
// `align` rounds starts (and ends, unless at `length`) to 8.
function freeRanges(t, space, avoid, n, align, length) {
  const out = [];
  for (let k = 0; k < n * 4 && out.length < n; k++) {
    const r = randomRange(t, space, align, length);
    const clash = [...avoid, ...out].some((a) => overlaps(a, r));
    if (r && !clash) out.push(r);
  }
  return out;
}

function randomRange(t, space, align, length) {
  const step = align ? 8 : 1;
  const span = Math.floor((space.to - space.from) / step);
  if (span < 2) return null;
  const from = space.from + t.int(0, span - 2) * step;
  let to = from + t.int(1, Math.min(40, span - 1)) * step;
  if (to > length || (align && length - to < 8)) to = length;
  return { from, to };
}

// Put each forged copy after the last copy that overlaps it.
function insertForged(t, order, forged) {
  const out = [...order];
  for (const f of forged) {
    let after = -1;
    out.forEach((c, i) => {
      if (overlaps(c, f)) after = i;
    });
    out.splice(t.int(after + 1, out.length), 0, f);
  }
  return out;
}

// Rebuild by policy from copies { from, to, bytes } in order.
function rebuild(copies, length) {
  const first = new Int16Array(length).fill(-1);
  const last = new Int16Array(length).fill(-1);
  let conflicts = 0;
  for (const c of copies) {
    c.bytes.forEach((b, i) => {
      const at = c.from + i;
      if (first[at] >= 0 && first[at] !== b) conflicts++;
      if (first[at] < 0) first[at] = b;
      last[at] = b;
    });
  }
  return { first, last, conflicts };
}

function result(copies, truth, label) {
  const r = rebuild(copies, truth.length);
  const same = truth.every((b, i) => r.first[i] === b);
  if (!same) throw new Error(`${label}: policy first lost bytes`);
  return { last: Uint8Array.from(r.last), conflicts: r.conflicts };
}

// Copies of the sender's bytes, and changed copies.
const copy = (truth, r) => ({ ...r, bytes: truth.slice(r.from, r.to) });
const forge = (truth, r) => ({
  ...r,
  bytes: truth.slice(r.from, r.to).map((b) => b ^ 0x20),
});

// ------------------------------------------------- TCP

function tcpSchedule(seed) {
  const t = tools(seed);
  const length = t.int(200, 3000);
  const truth = letters(t, length);
  const nearWrap = t.chance(0.3);
  const isn = nearWrap
    ? (2 ** 32 - t.int(1, length)) >>> 0
    : Math.floor(t.random() * 2 ** 32) >>> 0;
  const pieces = cut(length, t.int(40, 400));
  const copies = tcpCopies(t, truth, pieces);
  const { last, conflicts } = result(copies, truth, `tcp ${seed}`);
  const segment = (c) => ({
    seq: (isn + 1 + c.from) >>> 0,
    flags: FLAGS.ACK | FLAGS.PSH,
    payload: c.bytes,
  });
  const items = [
    { seq: isn, flags: FLAGS.SYN, payload: new Uint8Array(0) },
    ...copies.map(segment),
    { seq: (isn + 1 + length) >>> 0, flags: FLAGS.FIN | FLAGS.ACK,
      payload: new Uint8Array(0) },
  ];
  return { seed, isn, items, truth, last, conflicts };
}

// One segment may be held back to arrive last; the extras and the
// forged copies avoid it, and forged copies lie after it, so they
// arrive while their bytes are held.
function tcpCopies(t, truth, pieces) {
  const inner = pieces.slice(1, -1);
  const late = inner.length && t.chance(0.6) ? t.pick(inner) : null;
  const rest = pieces.filter((p) => p !== late);
  const avoid = late ? [late] : [];
  const whole = { from: 0, to: truth.length };
  const dups = rest.filter(() => t.chance(0.12));
  const partial = freeRanges(t, whole, avoid, t.int(0, 3), false,
    truth.length);
  const extras = [...dups, ...partial].map((r) => copy(truth, r));
  const order = reorder(t, [...rest.map((r) => copy(truth, r)),
    ...extras]);
  const after = late ? { from: late.to, to: truth.length } : null;
  const forged = after
    ? freeRanges(t, after, [], t.int(0, 2), false, truth.length)
    : [];
  const placed = insertForged(t, order,
    forged.map((r) => forge(truth, r)));
  return late ? [...placed, copy(truth, late)] : placed;
}

// ------------------------------------------------- IP

function ipSchedule(seed) {
  const t = tools(seed);
  const length = t.int(300, 4000);
  const truth = letters(t, length);
  const pieces = cut(length, 8 * t.int(8, 100));
  const copies = ipCopies(t, truth, pieces);
  const { last, conflicts } = result(copies, truth, `ip ${seed}`);
  const items = copies.map((c) => ({
    offset: c.from,
    bytes: c.bytes,
    more: c.to < length,
  }));
  return { seed, items, truth, last, conflicts };
}

// One fragment (`final`) arrives last and completes the datagram;
// nothing else touches its bytes, so every other copy, forged ones
// included, arrives while the datagram is incomplete.
function ipCopies(t, truth, pieces) {
  const final = t.pick(pieces);
  const end = pieces[pieces.length - 1];
  const rest = pieces.filter((p) => p !== final);
  const whole = { from: 0, to: truth.length };
  const dups = rest.filter(() => t.chance(0.12));
  const same = freeRanges(t, whole, [final], t.int(0, 3), true,
    truth.length);
  let order = reorder(t, [...rest, ...dups, ...same]);
  if (end !== final && t.chance(0.35)) {
    order = [end, ...order.filter((p) => p !== end)];
  }
  const forged = freeRanges(t, whole, [final], t.int(0, 2), true,
    truth.length);
  const placed = insertForged(t, order.map((r) => copy(truth, r)),
    forged.map((r) => forge(truth, r)));
  return [...placed, copy(truth, final)];
}
