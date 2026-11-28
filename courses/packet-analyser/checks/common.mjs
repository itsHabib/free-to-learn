// What every lesson's checks share: the course's files, loading the
// learner's modules, printing values the way the expected files do,
// and comparing tables.
//
// A case passes by returning (optionally a short note such as "40
// frames"), and fails by throwing: a CheckFailure for a wrong result,
// or the learner's own error, "NAME: not written yet" for a hole.
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const COURSE = join(dirname(fileURLToPath(import.meta.url)), '..');
export const config = JSON.parse(
  readFileSync(join(COURSE, 'course.json'), 'utf8'));

const { FIELDS } = await import(
  pathToFileURL(join(COURSE, 'stages/10/peek/fields.mjs')).href);
export { FIELDS };
const NS = 1_000_000_000n;

// ------------------------------------------------------------ failures

export class CheckFailure extends Error {
  // { capture, frame, field, expected, got, more, message }
  constructor(fields) {
    super(fields.message ?? `${fields.field}: expected ${fields.expected}`);
    this.name = 'CheckFailure';
    this.fields = fields;
  }
}

export function fail(fields) {
  throw new CheckFailure(fields);
}

export const NOT_WRITTEN = /([\w.]+): not written yet/;

// The lesson section that teaches the cause of one failure, where it is
// not the case's own section: a failure carrying `see` points there.
// The self-test finds every SEE(...) in checks/ and checks the heading.
export const SEE = (lesson, section) => ({ lesson: String(lesson), section });

export function notWritten(name, why = '') {
  return new Error(`${name}: not written yet${why ? ` (${why})` : ''}`);
}

// ------------------------------------------------------- course files

export function captureBytes(name) {
  return new Uint8Array(readFileSync(join(COURSE, 'captures', name)));
}

export function truth(name) {
  return JSON.parse(readFileSync(join(COURSE, 'truth', `${name}.json`),
    'utf8'));
}

export function expectedText(name) {
  return readFileSync(join(COURSE, 'expected', name), 'utf8');
}

export function expectedJson(name) {
  return JSON.parse(expectedText(name));
}

// The columns lesson `n`'s plan asks for on one capture and policy.
export function planColumns(n, capture, policy = 'first') {
  const file = join(COURSE, 'expected/plan', `${String(n).padStart(2, '0')}.json`);
  const plan = JSON.parse(readFileSync(file, 'utf8'));
  const columns = [];
  for (const entry of plan) {
    if (entry.capture !== capture || entry.kind !== 'fields') continue;
    if ((entry.policy ?? 'first') !== policy) continue;
    for (const f of entry.fields) if (!columns.includes(f)) columns.push(f);
  }
  return columns;
}

export const b64 = (bytes) => Buffer.from(bytes).toString('base64');
export const fromB64 = (text) => new Uint8Array(Buffer.from(text, 'base64'));

// ------------------------------------------------- the learner's code

// Imports PROJECT/peek/FILE (or any file of the project) by path.
export function makeLoader(work) {
  const load = (path) => import(pathToFileURL(join(work, path)).href);
  return {
    work,
    load,
    peek: (file) => load(join('peek', file)),
    exists: (path) => existsSync(join(work, path)),
    text: (path) => readFileSync(join(work, path), 'utf8'),
  };
}

const ALWAYS_OPTIONAL = new Set(['gauge', 'crc']);

// readCapture and analyse from the learner's peek. A stage the lesson
// needs that the pipeline skipped (a hole of lesson `upTo` or before)
// is reported as not written, rather than as a wall of wrong fields.
export async function analyseFor(ctx, upTo, name, options = {}) {
  const { readCapture } = await ctx.peek('capture.mjs');
  const { analyse } = await ctx.peek('pipeline.mjs');
  const capture = readCapture(captureBytes(name));
  const analysis = analyse(capture, { policy: options.policy ?? 'first' });
  const needed = analysis.skipped.filter((s) =>
    s.lesson !== null && s.lesson <= upTo
      && (!ALWAYS_OPTIONAL.has(s.name) || options.need?.includes(s.name)));
  if (needed.length) throw notWritten(needed[0].name);
  return { capture, analysis };
}

// --------------------------------------------------------- printing

// A value the way `tshark -T fields` prints it, as the expected files
// hold it.
export function formatValue(name, value) {
  const type = FIELDS[name]?.type;
  if (type === 'time') return epoch(value);
  if (type === 'bool') return value ? 'True' : 'False';
  if (type === 'proto') return '1';
  if (type === 'bytes') return Buffer.from(value).toString('hex');
  const digits = FIELDS[name]?.hex;
  if (digits && typeof value === 'number') {
    return `0x${value.toString(16).padStart(digits, '0')}`;
  }
  return String(value);
}

export function epoch(ns) {
  if (typeof ns !== 'bigint') return String(ns);
  return `${ns / NS}.${String(ns % NS).padStart(9, '0')}`;
}

export function cell(packet, name) {
  const values = packet?.fields?.[name] ?? [];
  return values.map((v) => formatValue(name, v)).join(',');
}

export function readTsv(text) {
  const lines = text.replace(/\n$/, '').split('\n');
  return { head: lines[0].split('\t'), rows: lines.slice(1).map((l) => l.split('\t')) };
}

// --------------------------------------------------------- comparing

// Every differing cell of `columns`, frame by frame, between the
// expected file and the learner's packets. Fails with the first.
export function compareFields(capture, packets, columns, text, { see } = {}) {
  const { head, rows } = readTsv(text);
  const missing = columns.filter((c) => !head.includes(c));
  if (missing.length) throw new Error(`course fault: no column ${missing[0]}`);
  if (packets.length !== rows.length) {
    fail({ capture, field: 'frames', expected: `${rows.length} frames`,
      got: `${packets.length} frames` });
  }
  const diffs = [];
  rows.forEach((row, i) => {
    for (const name of columns) {
      const want = row[head.indexOf(name)] ?? '';
      const got = cell(packets[i], name);
      if (want !== got) diffs.push({ frame: i + 1, field: name, want, got });
    }
  });
  report(capture, diffs, see);
  return `${rows.length} frames, ${columns.length} fields`;
}

// `see(field)`: the section a differing field points to, or null.
export function report(capture, diffs, see) {
  if (!diffs.length) return;
  const d = diffs[0];
  // Long cells are shown from a little before where they first differ.
  const w = String(d.want);
  const g = String(d.got);
  let at = 0;
  while (at < w.length && at < g.length && w[at] === g[at]) at++;
  const from = Math.max(0, at - 20);
  const where = see?.(d.field);
  fail({ capture, frame: d.frame, field: d.field, expected: shown(d.want, from),
    got: shown(d.got, from), more: diffs.length - 1, ...(where ? { see: where } : {}) });
}

// A cell fit for one terminal line: text with unprintable characters
// becomes a hex excerpt of its bytes, and long text is cut short. A
// long cell starts at character `from`, where it nears a difference.
export function shown(v, from = 0) {
  if (v === '') return '(absent)';
  const text = String(v);
  const unprintable = /[\u0000-\u001f\u007f-\u009f\ufffd]/.test(text);
  if (!unprintable && text.length <= 160) return text;
  const start = text.length > 160 || unprintable ? from : 0;
  const lead = start > 0 ? `from character ${start}: ` : '';
  const rest = text.slice(start);
  if (unprintable) {
    const bytes = Buffer.from(rest, 'utf8');
    const hex = [...bytes.subarray(0, 24)].map(hex2).join(' ');
    const more = bytes.length > 24 ? ' ...' : '';
    return `${lead}hex ${hex}${more} (${text.length} characters, not all printable)`;
  }
  const cut = rest.length > 160 ? `${rest.slice(0, 160)}...` : rest;
  return `${lead}${cut} (${text.length} characters)`;
}

// The same bytes? Fails naming the first byte that differs.
export function compareBytes(capture, field, got, want, where = {}) {
  const g = Buffer.from(got ?? []);
  const w = Buffer.from(want);
  if (g.equals(w)) return;
  let at = 0;
  while (at < g.length && at < w.length && g[at] === w[at]) at++;
  const detail = at < Math.min(g.length, w.length)
    ? `byte ${at} is 0x${hex2(w[at])}`
    : `${w.length} bytes`;
  const gotText = at < Math.min(g.length, w.length)
    ? `byte ${at} is 0x${hex2(g[at])}`
    : `${g.length} bytes`;
  fail({ capture, field, expected: detail, got: gotText, ...where });
}

const hex2 = (n) => n.toString(16).padStart(2, '0');

export function same(capture, field, got, want, where = {}) {
  const g = JSON.stringify(got, bigintText);
  const w = JSON.stringify(want, bigintText);
  if (g !== w) fail({ capture, field, expected: w, got: g ?? 'undefined', ...where });
}

function bigintText(_, v) {
  return typeof v === 'bigint' ? `${v}n` : v;
}
