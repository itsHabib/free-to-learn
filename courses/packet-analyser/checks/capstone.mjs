// Lesson 10 checks: a gauge link decoder's output on gauge-b against
// the salted hashes in checks/answers.json. Reports which messages
// and which field groups differ, never a value.
//
// The decoder runs on the bytes each sender wrote (truth/gauge-b.json),
// so a framing or field mistake is not confused with a reassembly one.
import { createHash } from 'node:crypto';

// Field groups, compared separately so a report can say which
// part of a message is wrong.
export const GROUPS = {
  frame: ['gauge.version', 'gauge.type', 'gauge.length', 'gauge.seq'],
  crc: ['gauge.crc', 'gauge.crc.status'],
  body: ['gauge.station', 'gauge.name', 'gauge.time', 'gauge.count',
    'gauge.ack', 'gauge.alarm.sensor', 'gauge.alarm.level',
    'gauge.alarm.text'],
  readings: ['gauge.sensor', 'gauge.value'],
};
const PARTS = ['span', ...Object.keys(GROUPS)];

const sha = (...parts) => createHash('sha256')
  .update(parts.join('\n')).digest('hex').slice(0, 12);

const fromB64 = (s) => new Uint8Array(Buffer.from(s, 'base64'));

// Every source of gauge link bytes in a truth file: each TCP
// direction as one stream, each UDP flow as a list of datagrams.
export function sources(truth) {
  const out = [];
  for (const s of truth.streams) {
    out.push({ key: `tcp ${s.client} > ${s.server}`, stream: fromB64(s.c2s) });
    out.push({ key: `tcp ${s.server} > ${s.client}`, stream: fromB64(s.s2c) });
  }
  const flows = new Map();
  for (const d of truth.udp ?? []) {
    const key = `udp ${d.src} > ${d.dst}`;
    if (!flows.has(key)) flows.set(key, []);
    flows.get(key).push(fromB64(d.bytes));
  }
  for (const [key, list] of flows) out.push({ key, datagrams: list });
  return out;
}

// Runs a decoder over every source: { key: [{ start, end, fields }] }.
// A datagram's message spans the whole datagram.
export function decodeAll(decoder, truth) {
  const out = {};
  for (const src of sources(truth)) {
    if (src.stream) out[src.key] = decoder.stream(src.stream);
    if (src.datagrams) out[src.key] = src.datagrams.map((d) =>
      ({ start: 0, end: d.length, fields: decoder.datagram(d) }));
  }
  return out;
}

const value = (v) => (typeof v === 'bigint' ? Number(v) : v);

// One group's fields in a fixed order, absent fields left out.
export function canonical(fields, names) {
  const present = names.filter((n) => fields?.[n]?.length);
  return JSON.stringify(present.map((n) => [n, fields[n].map(value)]));
}

// The hash string for one message: span and each group, joined by dots.
export function messageHash(salt, key, index, m) {
  const span = sha(salt, 'span', key, index, `${m.start}-${m.end}`);
  const groups = Object.entries(GROUPS).map(([g, names]) =>
    sha(salt, g, key, index, canonical(m.fields, names)));
  return [span, ...groups].join('.');
}

export function hashAll(salt, decoded) {
  const out = {};
  for (const [key, list] of Object.entries(decoded)) {
    out[key] = list.map((m, i) => messageHash(salt, key, i, m));
  }
  return out;
}

const normal = (text) => String(text).trim().replace(/\s+/g, ' ')
  .toLowerCase();

export const answerHash = (salt, id, text) =>
  sha(salt, 'question', id, normal(text));

// Compares decoded output with the expected hashes. Returns, per
// source, the message counts and the indices whose span or groups
// differ (at most `limit` of each listed), plus a count per part.
export function compare(decoded, expected, { limit = 10 } = {}) {
  const got = hashAll(expected.salt, decoded);
  const report = [];
  for (const [key, want] of Object.entries(expected.sources)) {
    report.push(compareSource(key, got[key] ?? [], want, limit));
  }
  return { ok: report.every((r) => r.ok), sources: report };
}

function compareSource(key, got, want, limit) {
  const counts = Object.fromEntries(PARTS.map((p) => [p, 0]));
  const differ = [];
  for (let i = 0; i < want.length; i++) {
    const parts = partsDiffering(got[i], want[i]);
    parts.forEach((p) => { counts[p] += 1; });
    if (parts.length) differ.push({ index: i, parts });
  }
  return {
    key, expected: want.length, got: got.length,
    ok: got.length === want.length && differ.length === 0,
    counts, first: differ.slice(0, limit),
  };
}

function partsDiffering(got, want) {
  if (!got) return PARTS;
  const g = got.split('.');
  const w = want.split('.');
  return PARTS.filter((_, i) => g[i] !== w[i]);
}

// One question: true when the answer's hash matches.
export function checkAnswer(expected, id, text) {
  const q = expected.questions.find((x) => x.id === id);
  if (!q) throw new Error(`no question ${id}`);
  return answerHash(expected.salt, id, text) === q.hash;
}

// The four answers as a decoder's own output implies them, worked out
// the way the questions word them. The protocol's codes are not written
// here: which sensor number is the water level and which the air
// temperature, and the time of the highest reading, are salted hashes
// in answers.json (`derived`), matched against what the decoder gives.
// Returns { values, problems }; values['high-water'] is { value, time }.
export function impliedAnswers(decoded, expected) {
  const { salt, derived, station: stationKey } = expected;
  const one = (m, n) => value(m?.fields?.[n]?.[0]);
  const all = Object.values(decoded ?? {}).flat().filter(Boolean);
  const good = all.filter((m) => one(m, 'gauge.crc.status') === 1
    && m.fields['gauge.sensor']?.length);
  const ids = [...new Set(good.flatMap((m) => m.fields['gauge.sensor'].map(value)))];
  const role = (r) => ids.find((id) => sha(salt, 'sensor', r, String(id)) === derived.sensors[r]);
  const readings = (id) => good.flatMap((m) => m.fields['gauge.sensor'].flatMap((s, i) =>
    (value(s) === id ? [{ value: value(m.fields['gauge.value']?.[i]), time: one(m, 'gauge.time') }] : [])));
  const values = {};
  const problems = {};
  const noSensor = (what) => `none of the sensor numbers in your decoder's readings with a good CRC is the ${what}`;
  const water = role('water');
  if (water === undefined) problems['high-water'] = noSensor('water level');
  else {
    const list = readings(water);
    const top = Math.max(...list.map((x) => x.value));
    values['high-water'] = { value: top, time: list.find((x) => x.value === top).time };
  }
  const air = role('air');
  if (air === undefined) problems.coldest = noSensor('air temperature');
  else values.coldest = Math.min(...readings(air).map((x) => x.value));
  const station = (decoded ?? {})[stationKey] ?? [];
  values.alarms = station.filter((m) => m?.fields?.['gauge.alarm.sensor']?.length).length;
  const sent = new Map();
  for (const m of station) {
    const seq = one(m, 'gauge.seq');
    if (seq !== undefined) sent.set(seq, (sent.get(seq) ?? 0) + 1);
  }
  const again = [...sent].filter(([, n]) => n > 1).map(([seq]) => seq);
  if (again.length === 1) values.unacked = again[0];
  else problems.unacked = `your decoder's output has ${again.length} sequence numbers ` +
    'the station sent more than once, not one';
  return { values, problems };
}

// The salted hash of one derived value (see impliedAnswers).
export const derivedHash = (salt, ...parts) => sha(salt, ...parts.map(String));

// Report lines for people.
export function describe(result) {
  return result.sources.flatMap((r) => {
    const head = `${r.ok ? 'ok  ' : 'FAIL'} ${r.key}: ` +
      `${r.got} messages, expected ${r.expected}`;
    if (r.ok) return [head];
    const parts = Object.entries(r.counts).filter(([, n]) => n)
      .map(([p, n]) => `${p} ${n}`).join(', ');
    const where = r.first.map((d) =>
      `  message ${d.index}: ${d.parts.join(', ')} differ`);
    return [head, `  differing: ${parts}`, ...where];
  });
}
