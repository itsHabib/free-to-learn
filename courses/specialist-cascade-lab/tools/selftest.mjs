#!/usr/bin/env node
import { execFileSync, spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { deepEqual, equal, throws } from 'node:assert/strict';
import { stageBoards, routeDecision } from '../3d-stage.js';
import { getBoardById, ROUTE_IDS, scorePolicy, verifyRoute } from '../model.mjs';
import { checkM13 } from '../check.mjs';
import * as reference from '../reference/solution.mjs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
let passed = 0;

function pass(name, detail = '') {
  passed++;
  console.log(`PASS ${name}${detail ? `\n     ${detail}` : ''}`);
}

function runNode(args) {
  return execFileSync(process.execPath, args, { cwd: ROOT, encoding: 'utf8' });
}

for (const [id, snapshot] of Object.entries(stageBoards)) {
  const board = getBoardById(id);
  for (const guard of [false, true]) {
    const model = scorePolicy(board, { mode: 'bc', guard });
    const stage = routeDecision(snapshot, guard);
    const order = stage.eligible.map(index => ROUTE_IDS[index]);
    deepEqual(order, model.candidates.filter(c => c.available).map(c => c.routeId));
    equal(ROUTE_IDS[stage.winner], model.chosen);
    equal(!stage.rejection, verifyRoute(board, model.chosen).ok);
    for (const route of model.candidates) {
      const index = ROUTE_IDS.indexOf(route.routeId);
      equal(snapshot.gaps[index], route.geometry.minClearance);
      equal(snapshot.busy[index], route.geometry.congestionFrac);
    }
  }
}
pass('the stage replays each board’s measurements, ranking and final verdict with either pre-check setting');

const ref = runNode(['workspace/check.mjs', 'all', '--file', 'reference/solution.mjs']);
if (!ref.includes('Summary: 13/13 milestones passed')) throw new Error('Reference did not pass all 13 milestones.');
pass('the reference solution passes every milestone', '13 of 13 milestones');

for (const milestone of ['M12', 'M13']) {
  const red = spawnSync(process.execPath, ['check.mjs', milestone, '--file', 'starter/starter.mjs'], { cwd: ROOT, encoding: 'utf8' });
  if (red.status !== 1 || !red.stderr.includes(`TODO ${milestone}`)) throw new Error(`Expected a targeted TODO for ${milestone}.`);
}
pass('the untouched starter reports the first missing M12 and M13 functions');

throws(() => checkM13({ ...reference, classifyEpisode: row => ({ ...reference.classifyEpisode(row), train: true }) }), /M13.*host/i);
throws(() => checkM13({ ...reference, subtractHist: parent => parent }), /M13.*bin/i);
pass('M13 rejects host defects marked trainable and an unchanged parent histogram');

const cli = runNode(['lab.mjs', 'workshop4']);
for (const token of ['780/1000', '600/1000', '82%', '18%', 'auto_apply', 'operator_card', 'ood_abstain', 'preference_loss=0.000', 'lift=+0.18']) {
  if (!cli.includes(token)) throw new Error(`Workshop 4.0 CLI output is missing ${token}.`);
}
const replay = runNode(['lab.mjs', 'workshop5']);
for (const token of ['1 of 5', 'UNSCOPED_STAGE_OBJECTIVE', 'HOLD', 'SERIALIZATION', 'STALE_COUPLED_PARAMETER', 'Right bins']) {
  if (!replay.includes(token)) throw new Error(`M13 CLI output is missing ${token}.`);
}
pass('the M12 and M13 CLI replays exercise the lesson mechanisms');

runNode(['tools/check-numbers.mjs']);
pass('M12 and M13 numerical checks pass');

runNode(['tools/figures.mjs', '--check']);
const read = path => readFileSync(join(ROOT, path), 'utf8');
const course = JSON.parse(read('course.json'));
const reader = read('public/reader.mjs');
const index = read('public/index.html');
if (course.lessons.length !== 13) throw new Error('Expected 13 lessons in course.json.');
for (const [offset, entry] of course.lessons.entries()) {
  const id = String(offset + 1);
  if (entry.id !== id || !reader.includes(`id: '${id}'`) || !index.includes(`data-id="${id}"`)) throw new Error(`Reader is missing lesson ${id}.`);
}
pass('the manifest and reader index all 13 lessons');

for (const entry of course.lessons.slice(11)) {
  if (!entry.figures.length) throw new Error(`Lesson ${entry.id} needs a figure.`);
  const lesson = read(entry.lesson);
  for (const file of entry.figures) {
    const svg = read(file);
    if (!svg.includes('fill="#FAF8F4"') || !/<desc\b[^>]*>[^<]+<\/desc>/.test(svg)) throw new Error(`${file} needs a paper background and description.`);
    if (!lesson.includes(file.replace(/^lessons\//, ''))) throw new Error(`Lesson ${entry.id} is missing ${file}.`);
  }
  for (const [, block] of lesson.matchAll(/^```[^\n]*\n([\s\S]*?)^```/gm)) {
    const lines = block.trimEnd().split('\n').length;
    if (lines > 6) throw new Error(`Lesson ${entry.id} code block has ${lines} lines. Maximum is 6.`);
  }
}
pass('generated figures reproduce and M12–M13 figures, descriptions and code lengths pass');

const forbidden = /\b(?:cam|cad|3[- ]?d|cnc|manufactur\w*|machin(?:ing|ist|ery)|g[- ]?code|toolpaths?|spindles?|lathes?|mill(?:ing|ed)|feedrates?|workpieces?|toolheads?|stocks?|trad(?:e|es|er|ers|ing)|tickers?|brokers?|equities|futures|forex|financ(?:e|es|ial|ing)|securities|bank(?:ing|er)?|invest(?:ment|or)s?|portfolios?|dividends?|arbitrage|hedging|bearish|bullish|drawdowns?|profits?)\b/i;
const surfaces = ['README.md', 'course.json', 'lab.mjs', 'check.mjs', ...readdirSync(ROOT).filter(file => /^model.*\.mjs$/.test(file))];
for (const dir of ['lessons', 'bench', 'public', 'starter', 'workspace', 'reference', 'films']) {
  const files = readdirSync(join(ROOT, dir), { recursive: true });
  surfaces.push(...files.filter(file => /\.(?:md|svg|mjs|html|css|vtt)$/.test(file)).map(file => join(dir, file)));
}
for (const file of surfaces) {
  const text = read(file).replace('src="../3d-stage.js"', '');
  const hit = text.match(forbidden);
  if (hit) throw new Error(`Domain-purity failure in ${file}: ${hit[0]}`);
}
pass(`0 forbidden domain terms across ${surfaces.length} learner files`);

console.log(`\n${passed} of ${passed} selftest steps pass.`);
