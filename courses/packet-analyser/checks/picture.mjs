// The sequence-space picture: where each TCP segment or IP fragment
// landed on the byte axis, in the order it arrived, and what the
// reassembler could hand on after each arrival.
//
//   picture(kind, data, opts) → an SVG string
//     kind  'tcp': offsets are stream offsets (0 = the first data
//           byte, one less than Wireshark's relative sequence number)
//           'ip':  offsets are byte offsets into the datagram's payload
//     data  the arrivals in arrival order:
//           [{ frame, from, to, bytes?, more?, delivered?, whole?, seq? }]
//           [from, to) is the byte range; `bytes` lets the picture find
//           bytes that differ from an earlier copy; `more` is the IP
//           more-fragments flag; `delivered` (TCP: stream offset one
//           past the last byte delivered) and `whole` (IP) are what an
//           analyser reported after this arrival, and the picture
//           checks them against its own count; `seq` is the absolute
//           sequence number, shown when opts.showSeq is set.
//     opts  { id, title, claim, policy, marks: [{ at, label }],
//             maxRows, showSeq, note }
//
//   fromPackets(kind, run, pick) → { data, opts }
//     run   { capture, analysis }: readCapture's result and analyse's
//     pick  TCP: { stream, dir: 'c2s'|'s2c' }
//           IP:  { datagram } (index into analysis.datagrams) or { id }
//
// Data and drawing are kept apart: fromPackets reads an analysis (the
// reference's or yours) and the rest of the file only draws.

// ------------------------------------------------------------- data

export function fromPackets(kind, run, pick) {
  if (kind === 'tcp') return tcpArrivals(run, pick);
  if (kind === 'ip') return ipArrivals(run, pick);
  throw new Error(`picture: kind must be 'tcp' or 'ip', not ${kind}`);
}

const SYN = 0x02;
const TWO_32 = 2 ** 32;

function tcpArrivals({ analysis }, { stream, dir }) {
  const s = analysis.streams[stream];
  if (!s) throw new Error(`picture: no TCP stream ${stream}`);
  const direction = s[dir];
  if (!direction) throw new Error(`picture: dir must be c2s or s2c`);
  if (direction.isn === null) {
    throw new Error(`picture: stream ${stream} ${dir} has no sequence `
      + 'numbers yet; is push written?');
  }
  const reached = deliveredByFrame(direction.deliveries ?? []);
  const data = [];
  let delivered = 0;
  for (const n of s.frames) {
    const packet = analysis.packets[n - 1];
    if (!sentBy(packet, s, dir) || packet.payload.length === 0) continue;
    const t = packet.transport;
    let rel = (t.seq - direction.isn) >>> 0;
    if (t.flags & SYN) rel += 1;
    if (rel < 1 || rel >= 2 ** 31) continue; // before the stream began
    delivered = Math.max(delivered, reached.get(n) ?? 0);
    const from = rel - 1;
    const bytes = packet.payload;
    data.push({ frame: n, from, to: from + bytes.length, bytes,
      delivered, seq: t.seq });
  }
  const wrap = (TWO_32 - ((direction.isn + 1) >>> 0)) % TWO_32;
  const end = Math.max(0, ...data.map((d) => d.to));
  const marks = wrap > 0 && wrap < end
    ? [{ at: wrap, label: `sequence number ${TWO_32 - 1} → 0` }] : [];
  const side = dir === 'c2s' ? 'client → server' : 'server → client';
  const title = `TCP stream ${stream}, ${side}`;
  return { data, opts: { title, marks, showSeq: marks.length > 0 } };
}

function deliveredByFrame(deliveries) {
  const reached = new Map();
  for (const { frame, to } of deliveries) {
    reached.set(frame, Math.max(reached.get(frame) ?? 0, to));
  }
  return reached;
}

function sentBy(packet, stream, dir) {
  const { ip, transport } = packet;
  const address = ip.version === 6 ? `[${ip.src}]` : ip.src;
  const fromClient = `${address}:${transport.sport}` === stream.client;
  return fromClient === (dir === 'c2s');
}

function ipArrivals({ capture, analysis }, pick) {
  const dg = pickDatagram(analysis.datagrams, pick);
  const data = dg.frames.map((n) => {
    const packet = analysis.packets[n - 1];
    const raw = capture.records[n - 1].data; // the frame as captured
    return { ...fragment(raw, packet.ip.start), frame: n,
      whole: dg.complete === true && dg.reassembledIn === n };
  });
  const id = `0x${dg.id.toString(16).padStart(4, '0')}`;
  const title = `IP datagram ${id}, ${dg.src} → ${dg.dst}`;
  return { data, opts: { title } };
}

function pickDatagram(datagrams, pick) {
  const found = 'datagram' in pick
    ? datagrams[pick.datagram]
    : datagrams.find((d) => d.id === pick.id);
  if (!found) throw new Error('picture: no such IP datagram');
  return found;
}

// One fragment's place, read from its IPv4 header at `at`.
function fragment(raw, at) {
  const word = (raw[at + 6] << 8) | raw[at + 7];
  const total = (raw[at + 2] << 8) | raw[at + 3];
  const start = at + (raw[at] & 0x0f) * 4;
  const end = Math.min(at + total, raw.length);
  const from = (word & 0x1fff) * 8; // counted in 8-byte units
  const bytes = raw.subarray(start, end);
  return { from, to: from + bytes.length, bytes,
    more: (word & 0x2000) !== 0 };
}

// ------------------------------------------------------------ model

// Replays the arrivals the way a reassembler holds bytes: one row of
// facts per arrival, then the state after the last one.
export function replay(kind, data, policy = 'first') {
  const size = Math.max(0, ...data.map((d) => d.to));
  const state = {
    kind, policy, length: null, prefix: 0,
    known: new Uint8Array(size), byte: new Uint8Array(size),
    owner: new Array(size).fill(0), // the frame whose copy is kept
  };
  const seen = [];
  const rows = data.map((item) => {
    const row = arrive(state, item, seen);
    seen.push(item);
    return row;
  });
  return { rows, end: endState(state, size) };
}

function arrive(state, item, seen) {
  const before = state.prefix;
  const runs = overlapRuns(state, item);
  place(state, item);
  if (item.more === false) state.length = item.to;
  while (state.known[state.prefix] === 1) state.prefix += 1;
  const differ = count(runs, 'differ');
  const same = count(runs, 'same') + count(runs, 'overlap');
  const fresh = count(runs, 'new');
  const exactOf = fresh === 0 && differ === 0
    ? seen.find((s) => s.from === item.from && s.to === item.to)
    : undefined;
  return {
    item, runs, differ, same, fresh, before, hole: holeBefore(state, item),
    prefix: state.prefix, exactOf: exactOf?.frame,
    whole: state.length !== null && state.prefix >= state.length,
  };
}

// The first missing range that keeps this arrival from being handed
// on, or null when it was handed on.
function holeBefore(state, item) {
  if (state.prefix >= item.to) return null;
  let to = state.prefix;
  while (to < item.from && state.known[to] === 0) to += 1;
  return { from: state.prefix, to };
}

// Splits [from, to) into runs of new bytes, bytes equal to the copy
// already held, and bytes that differ from it.
function overlapRuns(state, { from, to, bytes }) {
  const runs = [];
  for (let at = from; at < to; at++) {
    const kind = byteKind(state, at, bytes?.[at - from]);
    const owner = kind === 'new' ? null : state.owner[at];
    const last = runs[runs.length - 1];
    if (last && last.kind === kind && last.owner === owner) {
      last.to = at + 1;
    } else {
      runs.push({ from: at, to: at + 1, kind, owner });
    }
  }
  return runs;
}

function byteKind(state, at, value) {
  if (state.known[at] === 0) return 'new';
  if (value === undefined) return 'overlap';
  return state.byte[at] === value ? 'same' : 'differ';
}

function place(state, { frame, from, to, bytes }) {
  for (let at = from; at < to; at++) {
    const value = bytes?.[at - from] ?? 0;
    if (state.known[at] === 1 && state.policy !== 'last') continue;
    state.byte[at] = value;
    state.known[at] = 1;
    state.owner[at] = frame;
  }
}

function count(runs, kind) {
  return runs
    .filter((r) => r.kind === kind)
    .reduce((sum, r) => sum + r.to - r.from, 0);
}

// What is left after the last arrival: delivered, held, holes.
function endState(state, size) {
  const end = state.length ?? size;
  const whole = state.length !== null && state.prefix >= end;
  const runs = [];
  if (whole) return { runs: [{ from: 0, to: end, kind: 'whole' }], whole };
  if (state.kind === 'tcp' && state.prefix > 0) {
    runs.push({ from: 0, to: state.prefix, kind: 'delivered' });
  }
  const start = state.kind === 'tcp' ? state.prefix : 0;
  for (let at = start; at < end;) {
    const held = state.known[at] === 1;
    let to = at + 1;
    while (to < end && (state.known[to] === 1) === held) to += 1;
    runs.push({ from: at, to, kind: held ? 'held' : 'hole' });
    at = to;
  }
  const open = state.length === null && state.kind === 'ip';
  if (open) runs.push({ from: end, to: null, kind: 'hole' });
  return { runs, whole };
}

// ---------------------------------------------------------- drawing

const W = 360; // viewBox width: one unit is one CSS pixel at 360 px
const PAD = 10;
const PLOT_L = 70;
const PLOT_R = W - PAD;
const FONT = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
const INK = '#1a1a1a';
const MUTED = '#4a4a4a';
const BLUE = '#2f5f8f';
const RED = '#a1251b';
const GREEN = '#2e6b45';
const SMALL = 11.5;
const CHAR = 0.58; // average glyph width in em, for fitting text

export function picture(kind, data, opts = {}) {
  if (kind !== 'tcp' && kind !== 'ip') {
    throw new Error(`picture: kind must be 'tcp' or 'ip', not ${kind}`);
  }
  const policy = opts.policy ?? 'first';
  const id = opts.id ?? 'seq';
  const maxRows = opts.maxRows ?? 12;
  const shown = data.slice(0, maxRows);
  const { rows, end } = replay(kind, shown, policy);
  const axis = axisFor(kind, shown, end);
  const out = [];
  let y = header(out, opts, data.length, shown.length);
  y = drawAxis(out, axis, y, opts.marks ?? []);
  const top = y;
  for (const row of rows) y = drawRow(out, axis, row, y, kind, opts);
  y = drawEnd(out, axis, end, y, kind);
  const grid = gridLines(axis, top - 6, y, opts.marks ?? []);
  const height = Math.ceil(y + PAD);
  return wrap(id, height, opts, kind, rows, end, [...grid, ...out]);
}

function axisFor(kind, data, end) {
  const last = end.runs[end.runs.length - 1];
  const hi = Math.max(1, ...data.map((d) => d.to), last?.to ?? 0);
  const open = last?.to === null;
  return { lo: 0, hi, open, kind };
}

function x(axis, at) {
  const span = PLOT_R - PLOT_L - (axis.open ? 24 : 0);
  return PLOT_L + (Math.min(at, axis.hi) / axis.hi) * span;
}

function header(out, opts, total, shown) {
  let y = PAD + 13;
  for (const line of wrapText(opts.title ?? '', W - 2 * PAD, 13)) {
    out.push(text(PAD, y, line, { size: 13, weight: 600 }));
    y += 17;
  }
  const notes = [opts.note, shown < total
    ? `First ${shown} of ${total} arrivals shown.` : null];
  for (const note of notes.filter(Boolean)) {
    for (const line of wrapText(note, W - 2 * PAD, SMALL)) {
      out.push(text(PAD, y, line, { size: SMALL, fill: MUTED }));
      y += 15;
    }
  }
  return y + 4;
}

function drawAxis(out, axis, y, marks) {
  const unit = axis.kind === 'tcp' ? 'stream offset' : 'byte offset';
  out.push(text(PAD, y + 9, unit, { size: SMALL, fill: MUTED }));
  y += 26;
  for (const at of ticks(axis)) {
    const anchor = at === 0 ? 'start' : at === axis.hi ? 'end' : 'middle';
    out.push(text(x(axis, at), y, String(at), {
      size: SMALL, fill: MUTED, anchor }));
  }
  y += 6;
  for (const mark of marks) {
    const mx = x(axis, mark.at);
    const label = `${mark.label} at offset ${mark.at}`;
    const w = textWidth(label, SMALL);
    const left = clamp(mx - w / 2, PAD, W - PAD - w);
    out.push(text(left, y + 10, label, { size: SMALL, fill: INK }));
    y += 16;
  }
  return y + 8;
}

// Round numbers that do not crowd the two ends.
function ticks(axis) {
  const step = niceStep(axis.hi / 3);
  if (step <= 0) return [0, axis.hi];
  const list = [0];
  const endLabel = textWidth(String(axis.hi), SMALL);
  for (let at = step; at < axis.hi; at += step) {
    const half = textWidth(String(at), SMALL) / 2;
    const fromStart = x(axis, at) - x(axis, 0);
    const toEnd = x(axis, axis.hi) - x(axis, at);
    if (fromStart > half + 18 && toEnd > half + endLabel + 6) list.push(at);
  }
  list.push(axis.hi);
  return list;
}

// The round number (1, 2 or 5 times a power of ten) nearest to raw.
function niceStep(raw) {
  const power = 10 ** Math.floor(Math.log10(Math.max(raw, 1)));
  const steps = [1, 2, 5, 10].map((m) => m * power);
  const off = (s) => Math.abs(s - raw);
  return steps.reduce((best, s) => (off(s) < off(best) ? s : best));
}

function gridLines(axis, top, bottom, marks) {
  const lines = ticks(axis).map((at) => line(x(axis, at), top,
    x(axis, at), bottom, { stroke: '#d9d9d9' }));
  for (const mark of marks) {
    const mx = x(axis, mark.at);
    lines.push(line(mx, top, mx, bottom,
      { stroke: INK, dash: '5 3', width: 1.2 }));
  }
  return lines;
}

const BAR = 18;

function drawRow(out, axis, row, y, kind, opts) {
  const { item } = row;
  out.push(text(PAD, y + 13, `frame ${item.frame}`, { size: 12.5 }));
  for (const run of row.runs) out.push(runRect(axis, run, y));
  out.push(...ownerBreaks(axis, row.runs, y));
  const [x0, x1] = span(axis, item.from, item.to);
  out.push(rect(x0, y, x1 - x0, BAR, {
    fill: 'none', stroke: BLUE, width: 1.3,
    dash: row.exactOf ? '4 3' : null }));
  out.push(rangeLabel(x0, x1, y, range(item.from, item.to)));
  y += BAR + 14;
  for (const note of rowNotes(row, kind, opts)) {
    for (const part of wrapText(note.text, PLOT_R - PLOT_L, SMALL)) {
      out.push(mask(PLOT_L, y, part));
      out.push(text(PLOT_L, y, part,
        { size: SMALL, fill: note.fill, halo: true }));
      y += 14;
    }
  }
  return band(out, axis, row, y - 6, kind) + 14;
}

// A white box behind a line of text, so the grid and the dashed wrap
// line stop at the words instead of running through them.
function mask(left, baseline, words) {
  return rect(left - 2, baseline - 11, textWidth(words, SMALL) + 4, 14,
    { fill: '#ffffff' });
}

// A mark at least MIN_MARK wide, so a short range stays visible; its
// label still gives the true range.
const MIN_MARK = 8;
function span(axis, from, to) {
  let x0 = x(axis, from);
  let x1 = x(axis, to);
  if (x1 - x0 < MIN_MARK) {
    x1 = Math.min(x0 + MIN_MARK, PLOT_R);
    x0 = x1 - MIN_MARK;
  }
  return [x0, x1];
}

function runRect(axis, run, y) {
  const [x0, x1] = span(axis, run.from, run.to);
  const width = x1 - x0;
  if (run.kind === 'differ') {
    return rect(x0, y, width, BAR,
      { fill: 'url(#ID-hatch)', stroke: RED, width: 1.5 });
  }
  if (run.kind === 'same' || run.kind === 'overlap') {
    return rect(x0, y, width, BAR, { fill: 'url(#ID-dots)' });
  }
  return rect(x0, y, width, BAR, { fill: '#dbe7f3' });
}

// A line where the bytes underneath change from one earlier frame's
// copy to another's, so a double overlap shows both.
function ownerBreaks(axis, runs, y) {
  const lines = [];
  for (let i = 1; i < runs.length; i++) {
    const [a, b] = [runs[i - 1], runs[i]];
    if (a.owner === null || b.owner === null || a.owner === b.owner) continue;
    const bx = x(axis, b.from);
    lines.push(line(bx, y - 3, bx, y + BAR + 3, { stroke: INK, width: 1.6 }));
  }
  return lines;
}

// The range written inside the bar if it fits, else beside it.
function rangeLabel(x0, x1, y, label) {
  const w = textWidth(label, SMALL);
  const opts = { size: SMALL, halo: true };
  if (x1 - x0 >= w + 8) {
    return text((x0 + x1) / 2, y + 13, label, { ...opts, anchor: 'middle' });
  }
  if (x1 + 4 + w <= W - PAD) return text(x1 + 4, y + 13, label, opts);
  return text(x0 - 4, y + 13, label, { ...opts, anchor: 'end' });
}

function rowNotes(row, kind, opts) {
  const notes = [];
  const { item } = row;
  if (opts.showSeq && item.seq !== undefined) {
    notes.push({ text: `sequence number ${item.seq}`, fill: MUTED });
  }
  if (kind === 'ip') {
    const flag = item.more ? 'more fragments' : 'last fragment';
    notes.push({ text: `offset ${item.from}, ${flag}`, fill: MUTED });
  }
  notes.push(...overlapNotes(row, opts.policy ?? 'first'));
  if (kind === 'tcp') notes.push(pushNote(row));
  return notes;
}

// What push handed on for this segment: the bytes that just became
// contiguous, or nothing and the first missing range that blocks it.
function pushNote(row) {
  const reach = row.item.delivered ?? row.prefix;
  if (reach > row.before) {
    return { text: `push delivers ${range(row.before, reach)}`, fill: INK };
  }
  if (!row.hole) return { text: 'push delivers nothing new', fill: MUTED };
  const gap = range(row.hole.from, row.hole.to);
  return { text: `push delivers nothing: ${gap} missing`, fill: MUTED };
}

function overlapNotes(row, policy) {
  const kept = policy === 'last' ? 'this copy kept' : 'first copy kept';
  const notes = [];
  if (row.differ > 0) {
    const runs = row.runs.filter((r) => r.kind === 'differ');
    const owners = [...new Set(runs.map((r) => r.owner))];
    const named = owners.length === 1 ? `frame ${owners[0]}`
      : `frames ${owners.join(' and ')}`;
    const all = row.differ === row.item.to - row.item.from;
    const where = all ? '' : ` (${runs.map((r) =>
      range(r.from, r.to)).join(', ')})`;
    const text = `${row.differ} bytes differ from ${named}${where}: ${kept}`;
    notes.push({ text, fill: RED });
  }
  if (row.exactOf !== undefined) {
    const text = `exact retransmission of frame ${row.exactOf}`;
    notes.push({ text, fill: INK });
  } else if (row.same > 0 && row.fresh === 0 && row.differ === 0) {
    notes.push({ text: 'every byte already here: a copy', fill: INK });
  } else if (row.same > 0) {
    const text = `${row.same} bytes already here, the same`;
    notes.push({ text, fill: INK });
  }
  return notes;
}

// The delivered prefix after this arrival (TCP), or whether the
// datagram is whole yet (IP).
function band(out, axis, row, y, kind) {
  const { item } = row;
  const x0 = x(axis, 0);
  const full = x(axis, axis.hi) - x0;
  out.push(rect(x0, y, full, 15, { fill: '#f3f6f4', stroke: '#9fb3a6' }));
  const [reach, label] = bandLabel(row, kind);
  const fillW = x(axis, reach) - x0;
  if (fillW > 0) out.push(rect(x0, y, fillW, 15, { fill: GREEN }));
  const w = textWidth(label, SMALL);
  if (fillW >= w + 10) {
    out.push(text(x0 + 5, y + 11.5, label,
      { size: SMALL, fill: '#ffffff' }));
    return y + 15;
  }
  if (x0 + fillW + 5 + w <= W - PAD) {
    out.push(text(x0 + fillW + 5, y + 11.5, label,
      { size: SMALL, halo: true }));
    return y + 15;
  }
  out.push(text(x0, y + 28, label, { size: SMALL }));
  return y + 32;
}

function bandLabel(row, kind) {
  const { item } = row;
  if (kind === 'ip') {
    const whole = item.whole ?? row.whole;
    if (!whole) return [0, 'not whole yet: nothing passed up'];
    return [row.prefix, `whole: bytes ${range(0, row.prefix)} passed up`];
  }
  const reach = item.delivered ?? row.prefix;
  const check = reach === row.prefix ? '' : ` (contiguous: ${row.prefix})`;
  if (reach === 0) return [0, `nothing delivered yet${check}`];
  return [reach, `delivered ${range(0, reach)}${check}`];
}

function drawEnd(out, axis, end, y, kind) {
  y += 6;
  out.push(line(PAD, y - 10, W - PAD, y - 10, { stroke: '#8c8c8c' }));
  const label = 'at end';
  out.push(text(PAD, y + 13, label, { size: 12.5, weight: 600 }));
  const labels = [];
  for (const run of end.runs) {
    out.push(...endRun(axis, run, y));
    labels.push(endLabel(axis, run, end.runs.length));
  }
  return placeLabels(out, labels, y + BAR + 4);
}

function endRun(axis, run, y) {
  const x0 = x(axis, run.from);
  const x1 = run.to === null ? PLOT_R : x(axis, run.to);
  if (run.kind === 'hole') {
    return [rect(x0, y, x1 - x0, BAR, {
      fill: '#ffffff', stroke: INK, dash: '3 2', width: 1.2 })];
  }
  if (run.kind === 'held') {
    return [rect(x0, y, x1 - x0, BAR,
      { fill: '#dbe7f3', stroke: BLUE, width: 1.3 })];
  }
  return [rect(x0, y + 1.5, x1 - x0, BAR - 3, { fill: GREEN })];
}

function endLabel(axis, run, runs) {
  const length = run.to === null ? null : run.to - run.from;
  const span = run.to === null ? `${run.from}–end not known`
    : range(run.from, run.to);
  const words = {
    hole: `hole ${span}${length ? ` (${length} bytes)` : ''}`,
    held: `held ${span}`,
    delivered: runs === 1 ? `all ${length} bytes delivered, none held`
      : `delivered ${span}`,
    whole: `whole datagram, ${length} bytes`,
  };
  const x0 = x(axis, run.from);
  const x1 = run.to === null ? PLOT_R : x(axis, run.to);
  return { at: (x0 + x1) / 2, text: words[run.kind] };
}

// Labels under the end row, each beside its run: a label that would
// collide with the one before it drops to the next line, with a short
// leader up to its run.
function placeLabels(out, labels, y) {
  const lines = [];
  for (const label of labels) {
    const w = textWidth(label.text, SMALL);
    const left = clamp(label.at - w / 2, PLOT_L - 40, W - PAD - w);
    let n = 0;
    while ((lines[n] ?? -Infinity) > left - 8) n += 1;
    lines[n] = left + w;
    const ty = y + 12 + n * 15;
    out.push(line(label.at, y - 4, label.at, ty - 10,
      { stroke: MUTED, width: 1 }));
    out.push(mask(left, ty, label.text));
    out.push(text(left, ty, label.text, { size: SMALL, halo: true }));
  }
  return y + 12 + Math.max(0, lines.length - 1) * 15 + 6;
}

// --------------------------------------------------------- svg text

function wrap(id, height, opts, kind, rows, end, body) {
  const title = opts.title ?? 'Sequence-space picture';
  const desc = opts.claim ?? describe(kind, rows, end);
  const defs = [
    '<defs>',
    `<pattern id="${id}-hatch" width="6" height="6"`
      + ' patternUnits="userSpaceOnUse" patternTransform="rotate(45)">'
      + '<rect width="6" height="6" fill="#fbe3e0"/>'
      + `<line x1="0" y1="0" x2="0" y2="6" stroke="${RED}"`
      + ' stroke-width="2.4"/></pattern>',
    `<pattern id="${id}-dots" width="5" height="5"`
      + ' patternUnits="userSpaceOnUse">'
      + '<rect width="5" height="5" fill="#eeeeee"/>'
      + '<circle cx="2.5" cy="2.5" r="1" fill="#6b6b6b"/></pattern>',
    '</defs>',
  ].join('\n');
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${height}"`
      + ` role="img" aria-labelledby="${id}-t ${id}-d"`
      + ` font-family="${FONT}" font-size="12" fill="${INK}">`,
    `<title id="${id}-t">${escape(title)}</title>`,
    `<desc id="${id}-d">${escape(desc)}</desc>`,
    defs,
    `<rect width="${W}" height="${height}" fill="#FAF8F4"/>`,
    ...body.map((s) => s.replaceAll('#ID-', `#${id}-`)),
    '</svg>',
    '',
  ].join('\n');
}

// A sentence a screen reader can say instead of the picture.
function describe(kind, rows, end) {
  const parts = rows.map((r) => {
    const facts = [`frame ${r.item.frame} brings ${range(r.item.from,
      r.item.to)}`];
    if (r.differ > 0) facts.push(`${r.differ} of them differ`);
    if (r.exactOf !== undefined) facts.push(`an exact copy`);
    return facts.join(', ');
  });
  const last = end.runs.map((run) => `${run.kind} ${run.to === null
    ? `${run.from} onward` : range(run.from, run.to)}`).join(', ');
  const unit = kind === 'tcp' ? 'stream offsets' : 'datagram offsets';
  return `In ${unit}: ${parts.join('; ')}. At the end: ${last}.`;
}

function range(from, to) {
  return to - from === 1 ? `${from}` : `${from}–${to - 1}`;
}

function text(tx, ty, value, o = {}) {
  const attrs = [`x="${num(tx)}"`, `y="${num(ty)}"`];
  if (o.size) attrs.push(`font-size="${o.size}"`);
  if (o.weight) attrs.push(`font-weight="${o.weight}"`);
  if (o.fill) attrs.push(`fill="${o.fill}"`);
  if (o.anchor) attrs.push(`text-anchor="${o.anchor}"`);
  if (o.halo) {
    attrs.push('stroke="#ffffff" stroke-width="3.2"',
      'paint-order="stroke" stroke-linejoin="round"');
  }
  return `<text ${attrs.join(' ')}>${escape(value)}</text>`;
}

function rect(rx, ry, w, h, o = {}) {
  const attrs = [`x="${num(rx)}"`, `y="${num(ry)}"`,
    `width="${num(Math.max(w, 0))}"`, `height="${num(h)}"`];
  attrs.push(`fill="${o.fill ?? 'none'}"`);
  if (o.stroke) attrs.push(`stroke="${o.stroke}"`);
  if (o.width) attrs.push(`stroke-width="${o.width}"`);
  if (o.dash) attrs.push(`stroke-dasharray="${o.dash}"`);
  return `<rect ${attrs.join(' ')}/>`;
}

function line(x1, y1, x2, y2, o = {}) {
  const attrs = [`x1="${num(x1)}"`, `y1="${num(y1)}"`, `x2="${num(x2)}"`,
    `y2="${num(y2)}"`, `stroke="${o.stroke ?? INK}"`];
  if (o.width) attrs.push(`stroke-width="${o.width}"`);
  if (o.dash) attrs.push(`stroke-dasharray="${o.dash}"`);
  return `<line ${attrs.join(' ')}/>`;
}

function wrapText(value, width, size) {
  const max = Math.max(8, Math.floor(width / (size * CHAR)));
  const lines = [];
  let current = '';
  for (const word of value.split(' ').filter(Boolean)) {
    const next = current ? `${current} ${word}` : word;
    if (next.length > max && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function textWidth(value, size) {
  return value.length * size * CHAR;
}

function clamp(value, lo, hi) {
  return Math.max(lo, Math.min(hi, value));
}

function num(value) {
  return Number(value.toFixed(1)).toString();
}

function escape(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}
