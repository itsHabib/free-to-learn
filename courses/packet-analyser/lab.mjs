#!/usr/bin/env node
// The lab for "Read the wire: build a packet analyser".
// Run `node lab.mjs help` for the commands.
import {
  existsSync, mkdirSync, readFileSync, writeFileSync, readdirSync, cpSync,
  realpathSync, statSync,
} from 'node:fs';
import { randomUUID } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { dirname, join, resolve, relative, basename } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  LESSONS, lessonOf, loadCases, runGuarded, wallGuarded, sectionOf, pad,
} from './checks/run.mjs';
import { findTshark, runTshark, fieldArgs, norm, normCell, PREFS } from './checks/tshark.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const config = JSON.parse(readFileSync(join(root, 'course.json'), 'utf8'));
const ROUTES = ['write', 'supplied', 'ai'];
const say = (s = '') => console.log(s);
const stamp = () => new Date().toISOString().replaceAll(':', '-').replace(/\.\d+Z$/, 'Z');
const shownPath = (p) => relative(process.cwd(), p) || '.';

// Which lesson writes each function (the hole names peek reports).
const WRITER = new Map(config.lessons.flatMap((l) => l.writes.map((w) => [w.name, l])));

// ------------------------------------------------------------ project

function project(dir) {
  if (!dir) throw new Error('Name your project folder: node lab.mjs COMMAND PROJECT ...');
  const p = resolve(dir);
  if (!existsSync(join(p, 'PROJECT.json'))) {
    throw new Error(`${dir} is not a project folder. Make one with: node lab.mjs start ${dir} write (or supplied, or ai)`);
  }
  return p;
}

const readProject = (p) => JSON.parse(readFileSync(join(p, 'PROJECT.json'), 'utf8'));
const writeProject = (p, info) =>
  writeFileSync(join(p, 'PROJECT.json'), JSON.stringify(info, null, 2) + '\n');

function chooseLesson(n, usage) {
  if (n === undefined || !LESSONS.includes(String(Number(n)))) {
    throw new Error(`Choose a lesson from 1 to ${LESSONS.length}: ${usage}`);
  }
  return lessonOf(n);
}

function chooseRoute(route, usage) {
  if (!ROUTES.includes(route)) throw new Error(`Choose a route, write, supplied or ai: ${usage}`);
  return route;
}

// ------------------------------------------------------------ holes

// [signature line, line of "{", closing line] of a function, or null.
export function functionBounds(lines, name) {
  const top = new RegExp(`^(export )?(async )?function ${name}\\(`);
  const method = new RegExp(`^  (async )?${name}\\(`);
  const start = lines.findIndex((l) => top.test(l) || method.test(l));
  if (start < 0) return null;
  const close = method.test(lines[start]) ? '  }' : '}';
  let open = start;
  while (open < lines.length && !lines[open].trimEnd().endsWith('{')) open++;
  const end = lines.findIndex((l, i) => i > open && l === close);
  return open < lines.length && end > 0 ? { start, open, end } : null;
}

const isHole = (lines, b, name) => b.end === b.open + 2
  && lines[b.open + 1].trim() === `throw new Error('${name}: not written yet');`;

const stageFile = (n, file) => join(root, 'stages', pad(n), 'peek', file);

// Fills lesson n's functions that are still holes from stage n. Never
// touches a function that has anything else in it.
function fillHoles(p, l) {
  const filled = [];
  const left = [];
  for (const w of l.writes) {
    const path = join(p, 'peek', w.file);
    const mine = readFileSync(path, 'utf8').split('\n');
    const b = functionBounds(mine, w.name);
    if (!b || !isHole(mine, b, w.name)) {
      left.push(`${w.name} in peek/${w.file}${b ? '' : ' (not found)'}`);
      continue;
    }
    const stage = readFileSync(stageFile(l.id, w.file), 'utf8').split('\n');
    const s = functionBounds(stage, w.name);
    mine.splice(b.open + 1, 1, ...stage.slice(s.open + 1, s.end));
    writeFileSync(path, mine.join('\n'));
    filled.push(`${w.name} in peek/${w.file}`);
  }
  return { filled, left };
}

// "peek/capture.mjs line 42: readPcap(bytes)" for each function to write.
function whereToWrite(p, l) {
  return l.writes.map((w) => {
    const lines = readFileSync(join(p, 'peek', w.file), 'utf8').split('\n');
    const b = functionBounds(lines, w.name);
    if (!b) return `${w.name}: not found in peek/${w.file}`;
    const sig = lines[b.start].replace(/^(export )?(async )?function /, '').replace(/\s*\{$/, '').trim();
    return `peek/${w.file} line ${b.start + 1}: ${sig}${isHole(lines, b, w.name) ? '' : ' (already written)'}`;
  });
}

// ------------------------------------------------------------ briefs

function briefText(dir, p, l) {
  const lines = [`# Brief: lesson ${l.id}, ${l.title}`, '',
    '## Interface', '',
    'Write these functions in the project\'s peek folder. Keep each signature as it is:', '',
    ...whereToWrite(p, l).map((w) => `- ${w.replace(/ \(already written\)$/, '')}`), '',
    `Lesson ${l.id} says what each one takes and returns.`, '',
    '## Constraints', '',
    '- Plain Node 22 or newer, ES modules, no packages.',
    '- Change only these functions; every other line stays as it is.',
    '- Each function at most 40 lines; lines at most 72 characters.',
    ...l.brief.map((c) => `- ${c.name[0].toUpperCase()}${c.name.slice(1)}.`), '',
    '## Check', '',
    `Run \`node lab.mjs check ${dir} ${l.id}\` and fix what it reports until every case passes.`, ''];
  return lines.join('\n');
}

const BRIEF_RULES = (l) => [
  ...l.writes.map((w) => ({ part: 'Interface', name: w.name, pattern: `\\b${w.name}\\b`,
    example: `${w.name} in peek/${w.file}` })),
  { part: 'Constraints', name: 'no packages', example: 'plain Node, no packages',
    pattern: '\\b(no|not|without|never|zero)\\b[^.\\n]{0,60}\\b(packages?|dependenc(y|ies)|librar(y|ies))\\b' },
  { part: 'Constraints', name: 'only these functions change', example: 'change only these functions',
    pattern: '\\bonly\\b[^.\\n]{0,40}\\bfunctions?\\b|\\bsignatures?\\b' },
  ...l.brief.map((c) => ({ part: 'Constraints', name: c.name, pattern: c.pattern, example: c.name })),
  { part: 'Check command', name: 'the check command', example: `node lab.mjs check PROJECT ${l.id}`,
    pattern: `node lab\\.mjs check \\S+ 0?${l.id}\\b` },
];

export function briefReport(l, text) {
  const rules = BRIEF_RULES(l).map((r) => ({ ...r, ok: new RegExp(r.pattern, 'i').test(text) }));
  return { rules, missing: rules.filter((r) => !r.ok).map((r) => r.name) };
}

function brief(dir, n) {
  const p = project(dir);
  const l = chooseLesson(n, `node lab.mjs brief ${dir} N`);
  const name = `briefs/${pad(l.id)}.md`;
  const file = join(p, name);
  if (!existsSync(file)) {
    throw new Error(`${dir}/${name} is missing. Write your brief there, or make one with: node lab.mjs next ${dir} ${l.id} ai`);
  }
  const { rules, missing } = briefReport(l, readFileSync(file, 'utf8'));
  say(`Brief ${name}: what the lab looks for (it does not judge the writing).`);
  for (const part of ['Interface', 'Constraints', 'Check command']) {
    say(part);
    for (const r of rules.filter((x) => x.part === part)) {
      say(r.ok ? `  found    ${r.name}` : `  MISSING  ${r.name}. For example: "${r.example}"`);
    }
  }
  const folder = saveAttempt(p, `brief${pad(l.id)}`, [name],
    { kind: 'brief', lesson: l.id, missing, at: new Date().toISOString() });
  say(missing.length ? `Missing: ${missing.join('; ')}. Add what is missing in your own words, then run this again.`
    : `The brief names the interface, the constraints and the check. Give it to your agent, then run node lab.mjs check ${dir} ${l.id}.`);
  say(`Saved a copy in ${shownPath(folder)}.`);
  process.exitCode = missing.length ? 1 : 0;
}

// ------------------------------------------------------- start, next

function emptyAnswers() {
  const qs = JSON.parse(readFileSync(join(root, 'checks/answers.json'), 'utf8')).questions;
  return JSON.stringify(Object.fromEntries(qs.map((q) => [q.id, ''])), null, 2) + '\n';
}

// What a route does for lesson l, and what it says.
function applyRoute(dir, p, l, route) {
  if (route === 'supplied') {
    const { filled, left } = fillHoles(p, l);
    say(filled.length ? `Filled from the supplied version: ${filled.join(', ')}.` : 'Nothing to fill.');
    if (left.length) say(`Left as they are (not holes, so yours): ${left.join(', ')}.`);
    return;
  }
  if (route === 'ai') {
    const name = `briefs/${pad(l.id)}.md`;
    mkdirSync(join(p, 'briefs'), { recursive: true });
    if (existsSync(join(p, name))) {
      say(`${dir}/${name} exists, so it was left as it is.`);
    } else {
      writeFileSync(join(p, name), briefText(dir, p, l), { flag: 'wx' });
      say(`Wrote ${dir}/${name}: the interface, the constraints and the check command.`);
    }
    say(`Read it, change it as you like, run node lab.mjs brief ${dir} ${l.id}, then give it to your agent.`);
    return;
  }
  say(`Write these, as lesson ${l.id} shows:`);
  for (const w of whereToWrite(p, l)) say(`  ${w}`);
}

function start(dir, route) {
  const usage = 'node lab.mjs start PROJECT write|supplied|ai';
  if (!dir) throw new Error(`Name a new folder for your project: ${usage}`);
  chooseRoute(route, usage);
  const p = resolve(dir);
  if (!existsSync(dirname(p))) throw new Error(`${dirname(dir) || '.'} does not exist: make the folder that will hold ${dir} first.`);
  mkdirSync(p); // refuses an existing path, so a project is never overwritten
  cpSync(join(root, 'starter/peek'), join(p, 'peek'), { recursive: true });
  cpSync(join(root, 'starter/transfer'), join(p, 'transfer'), { recursive: true });
  writeFileSync(join(p, 'gauge.lua'), readFileSync(join(root, 'starter/gauge.lua')), { flag: 'wx' });
  writeFileSync(join(p, 'answers.json'), emptyAnswers(), { flag: 'wx' });
  mkdirSync(join(p, 'briefs'));
  // courseRoot lets the transfer scripts find captures/ wherever the project is.
  writeProject(p, { course: config.id, courseRoot: root, started: new Date().toISOString(),
    routes: { 1: route } });
  say(`Made ${dir}: peek/ (every learner function not written yet), transfer/, gauge.lua, answers.json and briefs/.`);
  applyRoute(dir, p, lessonOf(1), route);
  say(`Check with: node lab.mjs check ${dir} 1`);
}

function next(dir, n, route) {
  const p = project(dir);
  const usage = `node lab.mjs next ${dir} N write|supplied|ai`;
  const l = chooseLesson(n, usage);
  chooseRoute(route, usage);
  const info = readProject(p);
  info.routes = { ...info.routes, [l.id]: route };
  info.courseRoot = root; // the course folder may have moved since start
  writeProject(p, info);
  say(`Lesson ${l.id}, ${l.title}, on the ${route} route.`);
  applyRoute(dir, p, l, route);
  if (l.transfer) say(`Its new case is in ${dir}/${l.transfer.file}; check it with node lab.mjs check ${dir} ${l.id} --transfer`);
  say(`Check with: node lab.mjs check ${dir} ${l.id}`);
}

function recover(dir, n) {
  const p = project(dir);
  const l = chooseLesson(n, `node lab.mjs recover ${dir} N`);
  const target = join(p, 'recovery', pad(l.id));
  // The finished code is for after you have tried: lessons 6 to 9 leave
  // part of a function for you to write.
  if (!attempts(p).some((r) => r.kind === 'check' && String(r.lesson) === String(l.id))) {
    throw new Error(`Run node lab.mjs check ${dir} ${l.id} once first: recover gives the finished code after an attempt.`);
  }
  if (existsSync(target)) {
    throw new Error(`${dir}/recovery/${pad(l.id)} exists. Nothing was overwritten; rename or move it to recover again.`);
  }
  mkdirSync(target, { recursive: true });
  cpSync(join(root, 'stages', pad(l.id), 'peek'), join(target, 'peek'), { recursive: true });
  say(`Wrote ${dir}/recovery/${pad(l.id)}/peek: peek as it stands after lesson ${l.id}. Your peek/ is untouched.`);
  say('Compare the two, and copy across only the function you need.');
}

// ------------------------------------------------------------ attempts

// A folder under PROJECT/attempts holding copies of `files` and a record.
// Each record gets `seq`, one more than any before it, so attempts made
// in the same second keep their order (folder names stop at seconds).
function saveAttempt(p, name, files, record, file = 'record.json') {
  const seq = attempts(p).reduce((n, r) => Math.max(n, r.seq ?? 0), 0) + 1;
  record = { seq, ...record };
  const folder = join(p, 'attempts', `${stamp()}-${name}-${randomUUID().slice(0, 8)}`);
  mkdirSync(folder, { recursive: true });
  for (const f of files) {
    const from = join(p, f);
    if (!existsSync(from)) continue;
    cpSync(from, join(folder, f), { recursive: true });
  }
  writeFileSync(join(folder, file), JSON.stringify(record, null, 2) + '\n', { flag: 'wx' });
  return folder;
}

function attempts(p) {
  const folder = join(p, 'attempts');
  if (!existsSync(folder)) return [];
  // In the order they were made: by seq, then (records without one) by
  // time and folder name.
  return readdirSync(folder).sort().map((name) => {
    try {
      return { name, ...JSON.parse(readFileSync(join(folder, name, 'record.json'), 'utf8')) };
    } catch {
      return null;
    }
  }).filter(Boolean).sort((a, b) => (a.seq ?? 0) - (b.seq ?? 0)
    || String(a.at ?? '').localeCompare(String(b.at ?? '')));
}

// ------------------------------------------------------------ check

// A hole of this lesson, of an earlier one, or a transfer still empty.
function holeSentence(r, lessonId, dir) {
  const l = WRITER.get(r.name);
  if (l && l.id !== String(lessonId)) {
    return `${r.name} is not written yet: it is lesson ${l.id}'s, and this lesson builds on it. ` +
      `Write it, or fill it with node lab.mjs next ${dir} ${l.id} supplied.`;
  }
  const why = /not written yet \((.+)\)$/.exec(r.message ?? '')?.[1];
  return `${r.name} is not written yet${why ? `: ${why}` : ''}.`;
}

function rereadLine(id, see) {
  const s = see ?? sectionOf(id);
  return s ? `Reread lesson ${s.lesson}, "${s.section}".` : null;
}

function describeFailure(f) {
  const at = f.frame !== undefined ? `frame ${f.frame}` : f.record !== undefined ? `record ${f.record}` : null;
  const where = [f.capture, at].filter(Boolean).join(', ');
  const more = f.more > 0 ? ` (and ${f.more} more difference${f.more === 1 ? '' : 's'})` : '';
  const head = f.message && f.message !== `${f.field}: expected ${f.expected}` ? `${f.message}. First: ` : '';
  return `${head}${where ? `${where}: ` : ''}${f.field}: expected ${f.expected}, got ${f.got}${more}`;
}

function resultLines(r, c, lessonId, dir) {
  const title = c?.title ?? '';
  if (r.kind === 'pass') return [`  PASS     ${r.id}  ${title}${r.note ? ` (${r.note})` : ''}`];
  if (r.kind === 'blocked') return [`  BLOCKED  ${r.id}  ${title}: ${r.note}. This is neither a pass nor a fail.`];
  const head = `  FAIL     ${r.id}  ${title}`;
  const body = {
    fail: () => describeFailure(r.failure),
    'not-written': () => holeSentence(r, lessonId, dir),
    error: () => `your code stopped with ${r.message}${r.where ? `, at ${r.where}` : ''}`,
    stopped: () => r.message === 'ran out of memory'
      ? 'it used more memory than the lab allows and was stopped: look for a loop that keeps adding to a list'
      : `it did not finish within ${r.limitMs / 1000} s and was stopped: look for a loop that never ends` +
        (String(lessonId) === '8' ? ', such as a compression pointer followed for ever' : ''),
  }[r.kind]?.() ?? r.message;
  const earlier = r.kind === 'not-written' && WRITER.get(r.name)
    && WRITER.get(r.name).id !== String(lessonId);
  const reread = earlier ? null : rereadLine(r.id, r.failure?.see);
  return [head, `           ${body}`, ...(reread ? [`           ${reread}`] : [])];
}

async function check(dir, n, o) {
  const p = project(dir);
  const l = chooseLesson(n, `node lab.mjs check ${dir} N [--transfer] [--case ID|list]`);
  const all = await loadCases(l.id);
  if (!all) throw new Error(`Lesson ${l.id}'s checks are not written yet.`);
  const transfer = o.transfer === true;
  if (o.case === 'list') return listCases(l, all);
  let cases = all.filter((c) => !!c.transfer === transfer);
  if (typeof o.case === 'string') {
    cases = all.filter((c) => c.id === o.case);
    if (!cases.length) throw new Error(`Lesson ${l.id} has no case ${o.case}. See them with: node lab.mjs check ${dir} ${l.id} --case list`);
  }
  if (!cases.length) throw new Error(`Lesson ${l.id} has no new case to check with --transfer.`);
  const files = config.workFiles.filter((f) => f !== 'briefs');
  const folder = saveAttempt(p, `check${pad(l.id)}${transfer ? '-transfer' : ''}`, files,
    { kind: 'check', lesson: l.id, transfer, started: new Date().toISOString() }, 'started.json');
  const results = await runGuarded(folder, l.id, cases);
  say(`Lesson ${l.id}: ${l.title}${transfer ? ', the new case' : ''}`);
  for (const r of results) for (const line of resultLines(r, cases.find((c) => c.id === r.id), l.id, dir)) say(line);
  const passed = results.filter((r) => r.kind === 'pass').length;
  const blocked = results.filter((r) => r.kind === 'blocked').length;
  const counted = results.length - blocked;
  const route = readProject(p).routes?.[l.id] ?? 'not recorded';
  const only = typeof o.case === 'string' ? o.case : null; // a partial run
  const { seq } = JSON.parse(readFileSync(join(folder, 'started.json'), 'utf8'));
  const record = { seq, kind: 'check', course: config.id, lesson: l.id, transfer, route, case: only,
    help_used: helpUsed(o), passed, blocked, of: results.length, results, at: new Date().toISOString() };
  writeFileSync(join(folder, 'record.json'), JSON.stringify(record, null, 2) + '\n', { flag: 'wx' });
  say(`${passed} of ${counted} cases pass in lesson ${l.id}${transfer ? "'s new case" : ''}` +
    `${blocked ? `; ${blocked} could not run on this computer` : ''}.`);
  say(`Saved this attempt in ${shownPath(folder)}. Route: ${route}.`);
  process.exitCode = passed === counted ? 0 : 1;
}

function listCases(l, all) {
  say(`Lesson ${l.id}: ${l.title}. Run one with --case ID.`);
  for (const c of all) {
    const s = sectionOf(c.id);
    say(`  ${c.id.padEnd(20)} ${c.title}${c.transfer ? ' (with --transfer)' : ''}`);
    if (s) say(`  ${''.padEnd(20)} taught in lesson ${s.lesson}, "${s.section}"`);
  }
}

// ------------------------------------------------------------ wall

async function wall(dir, n) {
  const p = project(dir);
  const l = chooseLesson(n, `node lab.mjs wall ${dir} N`);
  say(`Lesson ${l.id} wall: the obvious version beside yours. Counts, not seconds.`);
  say('');
  const out = await wallGuarded(join(p), l.id);
  if (out.error) throw new Error(`The wall could not finish: ${out.error}`);
  for (const line of out.lines) say(line);
}

// ------------------------------------------------------------ lessons

const LESSON_PAUSE = /^node lab\.mjs predict project ([a-z0-9-]+) [A-Z][A-Z_ ]*$/;

function lessonPrefix(text, committed) {
  const lines = text.split('\n');
  let fenced = false;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].startsWith('```')) fenced = !fenced;
    const match = LESSON_PAUSE.exec(lines[i]);
    if (!match || committed.has(match[1])) continue;
    const prefix = lines.slice(0, i + 1);
    if (fenced) prefix.push('```');
    return { lines: prefix, pending: match[1] };
  }
  return { lines, pending: null };
}

function lessonLines(lines, file) {
  let folded = false;
  return lines.flatMap((line) => {
    if (line === '<details>') {
      folded = true;
      return [];
    }
    if (line === '</details>') {
      folded = false;
      return [];
    }
    if (!folded) return lessonLine(line);
    const summary = /^<summary>(.*)<\/summary>$/.exec(line);
    return summary ? [`[${summary[1]}. Open the folded section in ${file}.]`] : [];
  });
}

function lessonLine(line) {
  if (/^<!-- \/?code-example/.test(line)) return [];
  const listing = /^(```[\w-]+) (\{.*\})$/.exec(line);
  if (listing) {
    const meta = JSON.parse(listing[2]);
    const title = listing[1] === '```text' && /^node /.test(meta.title)
      ? `Example output from: ${meta.title}` : meta.title;
    return [title, meta.change, listing[1]].filter(Boolean);
  }
  const figure = /^!\[(.*)\]\((figures\/[^)]+)\)$/.exec(line);
  if (figure) return [`[Figure: lessons/${figure[2]}] ${figure[1]}`];
  return [line];
}

function readLesson(dir, n) {
  const p = project(dir);
  const l = chooseLesson(n, 'node lab.mjs lesson PROJECT N');
  const questions = practice();
  const committed = new Set(attempts(p)
    .filter((r) => r.kind === 'prediction' && questions[r.id]?.version === r.version)
    .map((r) => r.id));
  const file = `lessons/${pad(l.id)}.md`;
  const text = readFileSync(join(root, file), 'utf8');
  const { lines, pending } = lessonPrefix(text, committed);
  say(lessonLines(lines, file).join('\n').trimEnd());
  if (!pending) return;
  say('');
  say(`The rest of this lesson opens after you answer ${pending}.`);
  say(`Answer format: ${questions[pending].format}`);
  say(`Use your project folder in: node lab.mjs predict PROJECT ${pending} ANSWER`);
}

// ------------------------------------------------------- predictions

function practice() {
  const dir = join(root, 'practice');
  const files = existsSync(dir) ? readdirSync(dir).filter((f) => /^\d\d\.json$/.test(f)).sort() : [];
  return Object.assign({}, ...files.map((f) => JSON.parse(readFileSync(join(dir, f), 'utf8'))));
}

function item(id) {
  const q = practice()[id];
  if (!id || !q) throw new Error(`There is no question ${id ?? ''}. Each lesson names its questions.`);
  return q;
}

// An answer in the form answers compare in: a list of single letters
// becomes those letters sorted, so "d, b" is "b,d".
export function normal(answer) {
  const s = String(answer).trim().toLowerCase().replace(/\.$/, '');
  if (['none', 'neither', 'no file'].includes(s)) return 'none';
  const parts = s.split(/[^a-z]+/).filter(Boolean);
  if (parts.length && parts.every((x) => x.length === 1) && !/\d/.test(s)) {
    return [...new Set(parts)].sort().join(',');
  }
  return s.replace(/\s+/g, ' ');
}

export const accepts = (q, answer) =>
  [q.expected, ...(q.accept ?? [])].map(normal).includes(normal(answer));

function question(id) {
  const q = item(id);
  say(q.question);
  say('');
  say(`Answer format: ${q.format}`);
  say(`Commit your answer with: node lab.mjs predict PROJECT ${id} ANSWER`);
}

function validateChoice(q, answer) {
  const choices = Array.from(q.question.matchAll(/^\(([a-z])\) /gm), ([, letter]) => letter);
  if (!choices.length) return;
  const value = normal(answer);
  const single = q.format === 'one letter';
  if (single ? choices.includes(value) : value === 'none' ||
      value.split(',').every((letter) => choices.includes(letter))) return;
  const format = single ? '' : ' You can give several letters or none.';
  throw new Error(`Choose from the listed answers: ${choices.join(', ')}.${format}`);
}

function predict(dir, id, answer, o) {
  const p = project(dir);
  const q = item(id);
  if (!answer.trim()) throw new Error(`Give an answer: node lab.mjs predict ${dir} ${id} ANSWER`);
  const correct = accepts(q, answer);
  if (!correct) validateChoice(q, answer);
  saveAttempt(p, `predict-${id}`, [], { kind: 'prediction', id, version: q.version,
    question: q.question, format: q.format, answer, help_used: helpUsed(o), correct, at: new Date().toISOString() });
  say(`Your answer, saved: ${answer}`);
  say(correct ? 'Correct.' : `Not this time. The answer is ${q.expected}.`);
  const wrong = (q.wrong ?? []).find((w) => normal(w.answer) === normal(answer));
  say(!correct && wrong ? wrong.feedback : q.reason);
  if (correct) return;
  const home = q.variantOf ? item(q.variantOf) : q;
  say(`Lesson ${home.lesson}, "${home.section}", explains it.` +
    (q.retry ? ` Then try a fresh case: node lab.mjs question ${q.retry}` : ''));
}

// ------------------------------------------------------------ status

function status(dir) {
  const p = project(dir);
  const info = readProject(p);
  const routes = Object.entries(info.routes ?? {}).map(([k, v]) => `lesson ${k} ${v}`);
  say(`Routes: ${routes.join(', ') || 'none recorded'}`);
  const records = attempts(p);
  if (!records.length) return say('No attempts yet.');
  // Per lesson: the latest full check, and a --case run after it, if
  // any, shown apart as partial, so one case run never stands for all.
  const full = new Map();
  const partial = new Map();
  const answered = new Map();
  for (const r of records) {
    const key = `${r.lesson}${r.transfer ? ' new case' : ''}`;
    if (r.kind === 'check' && r.case) partial.set(key, r);
    if (r.kind === 'check' && !r.case) {
      full.set(key, r);
      partial.delete(key);
    }
    if (r.kind === 'prediction') answered.set(r.id, [...(answered.get(r.id) ?? []), r]);
  }
  const counts = (r) => `${r.passed} of ${r.of - (r.blocked ?? 0)} pass` +
    `${r.blocked ? `, ${r.blocked} could not run here` : ''}`;
  const when = (r) => r.at.slice(0, 16).replace('T', ' ');
  say('Latest full check of each lesson:');
  const keys = [...new Set([...full.keys(), ...partial.keys()])]
    .sort((a, b) => parseFloat(a) - parseFloat(b));
  for (const key of keys) {
    const r = full.get(key);
    const p = partial.get(key);
    const head = r ? `${counts(r)} (${when(r)}, route ${r.route})` : 'no full check yet';
    const tail = p ? `; later, partial: --case ${p.case} alone, ${counts(p)} (${when(p)})` : '';
    say(`  lesson ${key}: ${head}${tail}`);
  }
  if (!answered.size) return say('No predictions committed yet.');
  say('Predictions:');
  for (const [id, list] of answered) {
    const first = list[0];
    say(`  ${id}: first answer ${JSON.stringify(first.answer)}, ${first.correct ? 'correct' : 'not correct'}` +
      (list.length > 1 ? `; answered ${list.length} times` : ''));
  }
}

// ------------------------------------------------------------ captures

function captureArg(name) {
  if (!name) throw new Error('Name a capture: a file in captures/ (such as harbour.pcapng) or a path.');
  if (existsSync(name) && statSync(name).isFile()) return resolve(name);
  const inCourse = join(root, 'captures', name);
  if (existsSync(inCourse)) return inCourse;
  throw new Error(`There is no capture ${name}: name a file in captures/ or give its path.`);
}

// The learner's peek --fields on a capture: { head, rows } or an error.
function peekFields(p, capture, names) {
  const r = spawnSync(process.execPath, [join(p, 'peek', 'peek.mjs'), capture, '--fields', names.join(',')],
    { encoding: 'utf8', timeout: 120000, maxBuffer: 256 * 1024 * 1024 });
  if (r.error?.code === 'ETIMEDOUT') throw new Error('Your peek did not finish within 120 s and was stopped.');
  if (r.status !== 0) throw new Error(`Your peek stopped: ${(r.stderr || '').trim().split('\n').at(-1)}`);
  const lines = r.stdout.replace(/\n$/, '').split('\n');
  return { head: lines[0].split('\t'), rows: lines.slice(1).map((l) => l.split('\t')) };
}

// ------------------------------------------------------- oracle: tcpdump

const TCPDUMP_FIELDS = ['frame.number', 'frame.time_epoch', 'frame.len', 'eth.src', 'eth.dst',
  'vlan.id', 'ip.src', 'ip.dst', 'ip.ttl', 'ip.id', 'ip.proto', 'ip.len', 'ip.checksum.status',
  'ipv6.src', 'ipv6.dst', 'tcp.srcport', 'tcp.dstport', 'tcp.flags', 'tcp.seq_raw', 'tcp.ack_raw',
  'tcp.window_size_value', 'tcp.len', 'tcp.checksum.status', 'udp.srcport', 'udp.dstport',
  'udp.checksum.status', 'arp.opcode', 'arp.src.proto_ipv4', 'arp.dst.proto_ipv4', 'arp.src.hw_mac'];

const APPLE_BUILD = /4\.99\.1[\s\S]*libpcap version 1\.10\.1/;

// tcpdump on the PATH, or where macOS and most Linux systems keep it
// (/usr/sbin is often missing from a short PATH).
const TCPDUMP_PLACES = ['tcpdump', '/usr/sbin/tcpdump', '/usr/bin/tcpdump'];
let tcpdumpFound;
export function tcpdumpPath() {
  if (tcpdumpFound !== undefined) return tcpdumpFound;
  tcpdumpFound = TCPDUMP_PLACES.find((t) => {
    const r = spawnSync(t, ['--version'], { encoding: 'utf8' });
    return !r.error;
  }) ?? null;
  return tcpdumpFound;
}

function tcpdumpVersion() {
  const tool = tcpdumpPath();
  if (!tool) return null;
  const r = spawnSync(tool, ['--version'], { encoding: 'utf8' });
  return `${r.stdout ?? ''}${r.stderr ?? ''}`.trim();
}

// tcpdump's flag letters, in its order, with "." for ACK.
export function tcpdumpFlags(bits) {
  const letters = [[1, 'F'], [2, 'S'], [4, 'R'], [8, 'P'], [16, '.'], [32, 'U'], [64, 'E'], [128, 'W']];
  const text = letters.filter(([b]) => bits & b).map(([, t]) => t).join('');
  return text || 'none';
}

// One printed packet (its lines joined) → the fields tcpdump states.
export function parseTcpdumpPacket(text) {
  const f = {};
  const time = /^(\d+\.\d{6}) /.exec(text);
  if (time) f['frame.time_epoch'] = time[1];
  const link = /^\S+ ([0-9a-f:]{17}) > ([0-9a-f:]{17}), .*?length (\d+):/.exec(text);
  if (link) Object.assign(f, { 'eth.src': link[1], 'eth.dst': link[2], 'frame.len': link[3] });
  const vlan = /\bvlan (\d+), p \d+/.exec(text);
  if (vlan) f['vlan.id'] = vlan[1];
  const ip = /\(tos 0x[0-9a-f]+, ttl (\d+), id (\d+), offset \d+, flags \[[^\]]*\], proto \w+ \((\d+)\), length (\d+)(, bad cksum [0-9a-f]+)?/.exec(text);
  if (ip) {
    Object.assign(f, { 'ip.ttl': ip[1], 'ip.id': ip[2], 'ip.proto': ip[3], 'ip.len': ip[4],
      'ip.checksum.status': ip[5] ? '0' : '1' });
  }
  addEnds(f, text);
  addTcp(f, text);
  addArp(f, text);
  if (/\[udp sum ok\]/.test(text)) f['udp.checksum.status'] = '1';
  if (/\[bad udp cksum/.test(text)) f['udp.checksum.status'] = '0';
  return f;
}

// "192.0.2.10.49153" is an address and a port; "192.0.2.10" (a later
// fragment) an address alone. IPv6 addresses hold no dots.
function endpointOf(text) {
  const s = text.replace(/:$/, '');
  const v6 = s.includes(':');
  const dots = s.split('.');
  const hasPort = v6 ? dots.length === 2 : dots.length === 5;
  if (!hasPort) return { address: s, port: null, v6 };
  return { address: dots.slice(0, -1).join('.'), port: dots.at(-1), v6 };
}

function addEnds(f, text) {
  const ends = /\n\s+(\S+) > (\S+): /.exec(text) ?? /\): (\S+) > (\S+): /.exec(text);
  if (!ends || (!f['ip.ttl'] && !/IPv6|IP6/.test(text))) return;
  const src = endpointOf(ends[1]);
  const dst = endpointOf(ends[2]);
  f[src.v6 ? 'ipv6.src' : 'ip.src'] = src.address;
  f[dst.v6 ? 'ipv6.dst' : 'ip.dst'] = dst.address;
  const proto = /Flags \[/.test(text) ? 'tcp' : /\budp\b|UDP/.test(text) ? 'udp' : null;
  if (!proto || src.port === null || !/^\d+$/.test(src.port)) return;
  f[`${proto}.srcport`] = src.port;
  f[`${proto}.dstport`] = dst.port;
}

function addTcp(f, text) {
  const flags = /Flags \[([^\]]*)\]/.exec(text);
  if (!flags) return;
  f['tcp.flags'] = flags[1];
  const sum = /cksum 0x[0-9a-f]+ \((correct|incorrect)/.exec(text);
  if (sum) f['tcp.checksum.status'] = sum[1] === 'correct' ? '1' : '0';
  const seq = /, seq (\d+)/.exec(text);
  if (seq) f['tcp.seq_raw'] = seq[1];
  const ack = /, ack (\d+)/.exec(text);
  if (ack) f['tcp.ack_raw'] = ack[1];
  const win = /, win (\d+)/.exec(text);
  if (win) f['tcp.window_size_value'] = win[1];
  const len = /, length (\d+)/.exec(text.slice(flags.index));
  if (len) f['tcp.len'] = len[1];
}

function addArp(f, text) {
  const req = /Request who-has (\S+) tell (\S+?),/.exec(text);
  if (req) Object.assign(f, { 'arp.opcode': '1', 'arp.dst.proto_ipv4': req[1], 'arp.src.proto_ipv4': req[2] });
  const rep = /Reply (\S+) is-at ([0-9a-f:]{17})/.exec(text);
  if (rep) Object.assign(f, { 'arp.opcode': '2', 'arp.src.proto_ipv4': rep[1], 'arp.src.hw_mac': rep[2] });
}

export function splitTcpdump(stdout) {
  const packets = [];
  for (const line of stdout.split('\n')) {
    if (/^\d+\.\d{6} /.test(line)) packets.push(line);
    else if (packets.length && line) packets[packets.length - 1] += `\n${line}`;
  }
  return packets;
}

// The learner's value of a field, in tcpdump's form.
function peekValue(name, value) {
  if (!value) return '';
  if (name === 'frame.time_epoch') return value.replace(/^(\d+\.\d{6})\d*$/, '$1');
  if (name === 'tcp.flags') return tcpdumpFlags(Number(value));
  if (name === 'ip.id') return norm(value);
  // tcpdump has no word for unverified (2), and calls illegal (4) bad.
  if (name.endsWith('checksum.status')) {
    return { 2: '', 4: '0' }[value] ?? value;
  }
  return value;
}

function oracleTcpdump(dir, captureName) {
  const p = project(dir);
  const capture = captureArg(captureName);
  const version = tcpdumpVersion();
  if (!version) {
    say('tcpdump is not installed on this computer, so there is no second opinion to ask.');
    say('The expected files in expected/ are the check without it: node lab.mjs check PROJECT N.');
    return;
  }
  const apple = APPLE_BUILD.test(version);
  const build = version.split('\n').slice(0, 2).join(', ');
  const td = spawnSync(tcpdumpPath(), ['-r', capture, '-nn', '-vv', '-tt', '-e', '-S'],
    { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
  const printed = splitTcpdump(td.stdout ?? '');
  const stops = (td.stderr ?? '').split('\n').filter((l) => /^tcpdump: /.test(l));
  say(`tcpdump (${build}) on ${basename(capture)}.`);
  if (!printed.length) {
    say(`tcpdump could not read ${basename(capture)}: ${stops.join(' ') || 'it printed nothing'}`);
    if (apple && /pcap-?ng/i.test(stops.join(' '))) say(appleNote());
    return;
  }
  const ours = peekFields(p, capture, TCPDUMP_FIELDS);
  compareWithTcpdump(printed, ours);
  if (stops.length) {
    say(`tcpdump read ${printed.length} of ${ours.rows.length} frames, then stopped: ${stops.join(' ')}`);
    if (apple && /pcap-?ng/i.test(stops.join(' '))) say(appleNote());
  }
  if (apple) say("Times are compared to the microsecond: asked for nanoseconds, this build prints wrong times.");
}

function appleNote() {
  return "Apple's tcpdump 4.99.1 with libpcap 1.10.1 on macOS cannot read a pcapng section written " +
    'big-endian; the frames it could not read are checked against the expected files by node lab.mjs check.';
}

function compareWithTcpdump(printed, ours) {
  let agree = 0;
  let empty = 0;
  const differ = [];
  printed.forEach((text, i) => {
    const theirs = parseTcpdumpPacket(text);
    const row = ours.rows[i] ?? [];
    for (const [name, want] of Object.entries(theirs)) {
      const got = peekValue(name, row[ours.head.indexOf(name)] ?? '');
      if (got === want) agree++;
      else if (got === '') empty++;
      else differ.push(`frame ${i + 1}, ${name}: tcpdump says ${want}, your peek ${got}`);
    }
  });
  say(`${printed.length} frames compared, ${agree + empty + differ.length} values: ${agree} agree, ${differ.length} differ, ` +
    `${empty} your peek leaves empty (not decoded yet, or a checksum it could not verify).`);
  for (const d of differ.slice(0, 12)) say(`  ${d}`);
  if (differ.length > 12) say(`  ... and ${differ.length - 12} more.`);
  process.exitCode = differ.length ? 1 : 0;
}

// -------------------------------------------------------- oracle: tshark

const TSHARK_FIELDS = TCPDUMP_FIELDS.filter((f) => f !== 'frame.number')
  .concat(['dns.qry.name', 'dns.a', 'http.request.uri', 'tcp.stream']);

async function oracleTshark(dir, captureName, o) {
  const p = project(dir);
  const capture = captureArg(captureName);
  const tshark = findTshark();
  if (!tshark) {
    say('tshark was not found on this computer: not on PATH, not named by TSHARK, and no Wireshark disk image mounted.');
    say('It comes with Wireshark. The expected files are the check without it: node lab.mjs check PROJECT N.');
    return;
  }
  let names = ['frame.number', ...TSHARK_FIELDS];
  const extra = [];
  if (typeof o.lua === 'string') {
    const lua = resolve(o.lua);
    if (!existsSync(lua)) throw new Error(`There is no file ${o.lua}.`);
    extra.push('-X', `lua_script:${lua}`);
    const { FIELDS } = await import(pathToFileURL(join(p, 'peek', 'gauge.mjs')).href);
    names = names.concat(Object.keys(FIELDS).filter((n) => n.startsWith('gauge')));
  }
  const r = runTshark(tshark.path, ['-r', capture, ...extra, ...PREFS, ...fieldArgs(names)]);
  if (r.status !== 0) throw new Error(`tshark could not read ${basename(capture)}: ${(r.stderr || '').split('\n')[0]}`);
  const lines = r.stdout.replace(/\n$/, '').split('\n');
  const theirs = { head: lines[0].split('\t'), rows: lines.slice(1).map((l) => l.split('\t')) };
  const ours = peekFields(p, capture, names);
  say(`${tshark.version} on ${basename(capture)}${extra.length ? `, with ${o.lua}` : ''}.`);
  let agree = 0;
  const differ = [];
  theirs.rows.forEach((row, i) => names.forEach((name) => {
    const want = row[theirs.head.indexOf(name)] ?? '';
    const got = ours.rows[i]?.[ours.head.indexOf(name)] ?? '';
    if (normCell(want) === normCell(got)) agree++;
    else differ.push(`frame ${i + 1}, ${name}: tshark says ${want || '(absent)'}, your peek ${got || '(absent)'}`);
  }));
  say(`${theirs.rows.length} frames, ${names.length} fields: ${agree} agree, ${differ.length} differ.`);
  for (const d of differ.slice(0, 12)) say(`  ${d}`);
  if (differ.length > 12) say(`  ... and ${differ.length - 12} more.`);
  process.exitCode = differ.length ? 1 : 0;
}

// ------------------------------------------------------------ picture

async function picture(dir, n, captureName, o) {
  const p = project(dir);
  const l = chooseLesson(n, `node lab.mjs picture ${dir} N CAPTURE [--stream K]`);
  const capture = captureArg(captureName);
  const file = join(root, 'checks', 'picture.mjs');
  if (!existsSync(file)) return say('The sequence-space picture is not available yet.');
  const mod = await import(pathToFileURL(file).href);
  if (typeof mod.picture !== 'function' || typeof mod.fromPackets !== 'function') {
    return say('The sequence-space picture is not available yet.');
  }
  const kind = l.id === '5' ? 'ip' : 'tcp';
  const k = o.stream === undefined ? 0 : Number(o.stream);
  if (!Number.isInteger(k) || k < 0) throw new Error('--stream takes a whole number: a stream (or, in lesson 5, a datagram) index.');
  const policy = o.policy === 'last' ? 'last' : 'first';
  const { readCapture } = await import(pathToFileURL(join(p, 'peek', 'capture.mjs')).href);
  const { analyse } = await import(pathToFileURL(join(p, 'peek', 'pipeline.mjs')).href);
  let cap;
  let analysis;
  try {
    cap = readCapture(new Uint8Array(readFileSync(capture)));
    analysis = analyse(cap, { policy });
  } catch (error) {
    const hole = /^([\w.]+): not written yet/.exec(error.message);
    if (!hole) throw error;
    throw new Error(`Your ${hole[1]} is not written yet, and the picture draws your own analysis.`);
  }
  const pick = kind === 'ip' ? { datagram: k } : { stream: k, dir: o.dir === 'c2s' ? 'c2s' : 's2c' };
  const { data, opts } = mod.fromPackets(kind, { capture: cap, analysis }, pick);
  const svg = mod.picture(kind, data, { ...opts, policy });
  mkdirSync(join(p, 'pictures'), { recursive: true });
  const name = `pictures/${basename(capture)}-${kind}-${k}-${stamp()}-${randomUUID().slice(0, 4)}.svg`;
  writeFileSync(join(p, name), svg, { flag: 'wx' });
  say(`Wrote ${dir}/${name}, from your analysis (policy ${policy}). Open it in a browser.`);
}

// ------------------------------------------------------------ commands

const helpUsed = (o) => (typeof o['help-used'] === 'string' ? o['help-used'] : 'not declared');

export const COMMANDS = [
  { name: 'start', args: 'PROJECT write|supplied|ai', about: 'make your project folder: peek/ with every function to write still a hole, transfer/, gauge.lua; then lesson 1 on that route', run: ({ plain }) => start(plain[0], plain[1]) },
  { name: 'next', args: 'PROJECT N write|supplied|ai', about: "lesson N on a route: write lists the functions and where they are; supplied fills only those still holes; ai writes briefs/NN.md. Never overwrites your code", run: ({ plain }) => next(plain[0], plain[1], plain[2]) },
  { name: 'check', args: 'PROJECT N [--transfer] [--case ID|list] [--help-used TEXT]', about: "run lesson N's checks on your peek (--transfer: the lesson's new case); every run is saved under PROJECT/attempts", run: ({ plain, o }) => check(plain[0], plain[1], o) },
  { name: 'wall', args: 'PROJECT N', about: "run lesson N's obvious version beside yours and print what each gets wrong", run: ({ plain }) => wall(plain[0], plain[1]) },
  { name: 'lesson', args: 'PROJECT N', about: 'read the lesson up to its next prediction, and resume after you answer', run: ({ plain }) => readLesson(plain[0], plain[1]) },
  { name: 'question', args: 'ID', about: 'show a prediction question (the lessons name them)', run: ({ plain }) => question(plain[0]) },
  { name: 'predict', args: 'PROJECT ID ANSWER [--help-used TEXT]', about: 'commit an answer before reading on; then see the verdict, the answer and why', run: ({ plain, o }) => predict(plain[0], plain[1], plain.slice(2).join(' '), o) },
  { name: 'brief', args: 'PROJECT N', about: 'check that briefs/NN.md names the interface, the constraints and the check command', run: ({ plain }) => brief(plain[0], plain[1]) },
  { name: 'recover', args: 'PROJECT N', about: "copy peek as it stands after lesson N into PROJECT/recovery/NN, never over your work", run: ({ plain }) => recover(plain[0], plain[1]) },
  { name: 'status', args: 'PROJECT', about: 'your routes, the latest full check of each lesson (and any --case run after it, marked partial), and your predictions', run: ({ plain }) => status(plain[0]) },
  { name: 'oracle', args: 'tcpdump|tshark PROJECT CAPTURE [--lua FILE]', about: "compare your peek's fields with what tcpdump (or tshark) prints for the same capture", run: ({ plain, o }) => oracle(plain, o) },
  { name: 'picture', args: 'PROJECT N CAPTURE [--stream K] [--dir c2s|s2c] [--policy first|last]', about: 'draw where each segment (lesson 5: fragment) landed, from your analysis, as an SVG', run: ({ plain, o }) => picture(plain[0], plain[1], plain[2], o) },
  { name: 'help', args: '', about: 'show this list', run: () => say(usage()) },
];

function oracle([tool, dir, capture], o) {
  if (tool === 'tcpdump') return oracleTcpdump(dir, capture);
  if (tool === 'tshark') return oracleTshark(dir, capture, o);
  throw new Error('Choose tcpdump or tshark: node lab.mjs oracle tcpdump PROJECT CAPTURE');
}

export function usage() {
  const rows = COMMANDS.map((c) => [`  ${c.name}${c.args ? ` ${c.args}` : ''}`, c.about]);
  return ['Usage: node lab.mjs COMMAND ...', '',
    ...rows.flatMap(([left, about]) => [left, `      ${about}`])].join('\n');
}

const FLAGS = ['transfer'];

function options(rest) {
  const o = {};
  const plain = [];
  for (let i = 0; i < rest.length; i++) {
    const a = rest[i];
    if (!a.startsWith('--')) { plain.push(a); continue; }
    const eq = a.indexOf('=');
    if (eq > 2) o[a.slice(2, eq)] = a.slice(eq + 1);
    else if (!FLAGS.includes(a.slice(2)) && i + 1 < rest.length && !rest[i + 1].startsWith('--')) o[a.slice(2)] = rest[++i];
    else o[a.slice(2)] = true;
  }
  return { o, plain };
}

async function main([verb, ...rest]) {
  try {
    const { o, plain } = options(rest);
    const name = verb === '--help' || verb === '-h' ? 'help' : verb;
    const command = COMMANDS.find((c) => c.name === name);
    if (!verb) return say(usage());
    if (!command) {
      say(usage());
      process.exitCode = 2;
      return;
    }
    await command.run({ plain, o });
  } catch (e) {
    console.error(e.code === 'EEXIST' ? 'That folder exists already: choose a new name. Nothing was overwritten.' : e.message);
    process.exitCode = 2;
  }
}

function invoked() {
  try {
    return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}

if (invoked()) await main(process.argv.slice(2));
