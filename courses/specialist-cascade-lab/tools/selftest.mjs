#!/usr/bin/env node
import { execFileSync, spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { deepEqual, equal, throws } from 'node:assert/strict';
import { stageBoards, routeDecision } from '../3d-stage.js';
import { getBoardById, ROUTE_IDS, scorePolicy, verifyRoute } from '../model.mjs';
import { checkM13, checkM14, checkM15, checkM16, checkM17, checkM18, checkM19, checkM20, checkM21 } from '../check.mjs';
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
if (!ref.includes('Summary: 25/25 milestones passed')) throw new Error('Reference did not pass all 25 milestones.');
pass('the reference solution passes every milestone', '25 of 25 milestones');

if (readFileSync(join(ROOT, 'starter/starter.mjs'), 'utf8') !== readFileSync(join(ROOT, 'workspace/starter.mjs'), 'utf8')) {
  throw new Error('starter/starter.mjs and workspace/starter.mjs must stay identical.');
}
for (const milestone of ['M12', 'M13', 'M14', 'M15', 'M16', 'M17', 'M18', 'M19', 'M20', 'M21', 'M22', 'M23', 'M24', 'M25']) {
  const red = spawnSync(process.execPath, ['check.mjs', milestone, '--file', 'starter/starter.mjs'], { cwd: ROOT, encoding: 'utf8' });
  if (red.status !== 1 || !red.stderr.includes(`TODO ${milestone}`)) throw new Error(`Expected a targeted TODO for ${milestone}.`);
}
pass('the untouched starter and workspace match and report targeted TODOs for M12–M25');

throws(() => checkM13({ ...reference, classifyEpisode: row => ({ ...reference.classifyEpisode(row), train: true }) }), /M13.*host/i);
throws(() => checkM13({ ...reference, subtractHist: parent => parent }), /M13.*bin/i);
pass('M13 rejects host defects marked trainable and an unchanged parent histogram');

throws(() => checkM14({ ...reference, boundAutoscalerFilter: () => ({ lower: 20, upper: 40, verdict: 'impossible' }) }), /M14.*bound/i);
throws(() => checkM15({ ...reference, claimScalingDag: (nodes, rules) => reference.claimScalingDag(nodes, rules) }), /M15.*release/i);
throws(() => checkM16({ ...reference, reconcileFleetState: rows => reference.reconcileFleetState(rows.map(({ readbackHash, ...row }) => row)) }), /M16.*convergence/i);
throws(() => checkM17({ ...reference, screenSkuCatalog: (rows, test) => {
  rows.forEach(test);
  return reference.screenSkuCatalog(rows, test);
} }), /M17.*actual load tests/i);
throws(() => checkM17({ ...reference, evaluateHoldoutWear: (reads, cfg) =>
  ({ ...reference.evaluateHoldoutWear(reads, cfg), bundleCode: null }) }), /M17.*bundle/i);
throws(() => checkM17({ ...reference, evaluateHoldoutWear: (reads, cfg) =>
  reference.evaluateHoldoutWear(reads.map(r => ({ ...r, rules: [...r.rules].sort() })),
    { ...cfg, releaseBundle: [...(cfg.releaseBundle ?? [])].sort() }) }), /M17.*order/i);
pass('M14–M17 reject fixed bounds, forced release, false convergence, hidden load tests and untested bundles');

throws(() => checkM18({ ...reference, xrayAndRepairPolicy: (fn, opts) => ({ ...reference.xrayAndRepairPolicy(fn, opts), repairedCliffs: [{ axis: 'priority' }] }) }), /M18.*cliff/i);
throws(() => checkM19({ ...reference, diagnosePipelineCeiling: (ep, st) => reference.diagnosePipelineCeiling(ep, st, { singletonLimit: 1.0 }) }), /M19.*quarantine/i);
throws(() => checkM20({ ...reference, compileProofBundle: rep => {
  const out = reference.compileProofBundle(reference.xrayAndRepairPolicy());
  return { ...out, targets: { ...out.targets, c: out.targets.c + ' /* ??/ */' } };
} }), /M20.*trigraph/i);
throws(() => checkM21({ ...reference, runEvaporateLifecycle: opts => ({ ...reference.runEvaporateLifecycle(opts), activeMode: 'LOCAL_EVAPORATED' }) }), /M21.*DRIFT_REVERT_TO_TEACHER|M21.*TEACHER_ONLY/i);
pass('M18–M21 reject unrepaired cliffs, unquarantined IDs, C99 trigraphs and missed drift reverts');

const cli = runNode(['lab.mjs', 'workshop4']);
for (const token of ['780/1000', '600/1000', '82%', '18%', 'auto_apply', 'operator_card', 'ood_abstain', 'preference_loss=0.000', 'lift=+0.18']) {
  if (!cli.includes(token)) throw new Error(`Workshop 4.0 CLI output is missing ${token}.`);
}
const replay = runNode(['lab.mjs', 'workshop5']);
for (const token of ['1 of 5', 'UNSCOPED_STAGE_OBJECTIVE', 'HOLD', 'SERIALIZATION', 'STALE_COUPLED_PARAMETER', 'Right bins']) {
  if (!replay.includes(token)) throw new Error(`M13 CLI output is missing ${token}.`);
}
pass('the M12 and M13 CLI replays exercise the lesson mechanisms');

const allStages = runNode(['lab.mjs', 'autoscaler']);
for (const [stage, tokens] of Object.entries({
  m14: ['POST_SCALE_METRIC_LEAKAGE', 'CORRELATED_BURST_SPLIT', 'OVER_ZEALOUS_COOLDOWN_VETO', 'impossible', 'attainable_in_sample'],
  m15: ['0/1', '1/1', 'UPSTREAM_RULE_STARVATION', 'ORDER_ASYMMETRY', '75%'],
  m16: ['SILENT_COLD_START_SUPPRESSION', 'HUMAN_TAKEN_OVER_FREEZE', '1 of 64', 'converged=true'],
  m17: ['10 load tests', '240/240', '0 false positives', '0 false negatives', '50×', 'WORN_OUT_ROTATE_COHORT', 'UNVERIFIED_COMPOSITE_BUNDLE'],
})) {
  const one = runNode(['lab.mjs', 'autoscaler', '--' + stage]);
  deepEqual(one.match(/^M1[4-7]/gm), [stage.toUpperCase()]);
  for (const token of tokens) {
    if (!one.includes(token) || !allStages.includes(token)) throw new Error(stage + ' replay lacks ' + token);
  }
}
pass('the four individual autoscaler commands agree with the combined replay');

const allXray = runNode(['lab.mjs', 'xray']);
for (const [stage, tokens] of Object.entries({
  m18: ['18 cells', 'b_dead_shadow', '1 cliff -> 0 cliffs', 'QUEUE_BACKOFF'],
  m19: ['deliveryId', 'HIGH_CARDINALITY_MEMORIZATION', 'STAGE_CEILING_DROP', '23/24', '15/24', '62.5%', 'httpCode'],
  m20: ['3/3 mutants killed', 'under15Kb=true', 'c99TrigraphSafe=true', 'contractHash='],
  m21: ['depth2_tree', 'localShare=85%', '0.00126', 'DRIFT_REVERT_TO_TEACHER', 'LOCAL_EVAPORATED'],
})) {
  const one = runNode(['lab.mjs', 'xray', '--' + stage]);
  deepEqual(one.match(/^M(?:18|19|20|21)/gm), [stage.toUpperCase()]);
  for (const token of tokens) {
    if (!one.includes(token) || !allXray.includes(token)) throw new Error(stage + ' xray replay lacks ' + token);
  }
}
pass('the four individual xray commands agree with the combined replay');

runNode(['tools/check-numbers.mjs']);
pass('M12–M21 numerical checks pass');

runNode(['tools/figures.mjs', '--check']);
const read = path => readFileSync(join(ROOT, path), 'utf8');
const course = JSON.parse(read('course.json'));
const reader = read('public/reader.mjs');
const index = read('public/index.html');
const act6Html = read('public/act6-foundry/index.html');
const act6Js = read('public/act6-foundry/course.js');
if (course.lessons.length !== 25) throw new Error('Expected 25 lessons in course.json.');
for (const [offset, entry] of course.lessons.entries()) {
  const id = String(offset + 1);
  if (entry.id !== id) throw new Error(`Manifest order mismatch at lesson ${id}.`);
  if (offset < 21) {
    if (!reader.includes(`id: '${id}'`) || !index.includes(`data-id="${id}"`)) throw new Error(`Reader is missing lesson ${id}.`);
  } else {
    const section = entry.bench.split('#')[1];
    if (!act6Html.includes(`href="#${section}"`) || !act6Js.includes(section)) throw new Error(`Act VI foundry is missing ${section}.`);
  }
}
pass('the manifest, reader and Act VI foundry index all 25 lessons');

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
pass('generated figures reproduce and M12–M21 figures, descriptions and code lengths pass');

const simAct4 = read('bench/m14.html');
for (const entry of course.lessons.slice(13, 17)) {
  const section = entry.bench.split('#')[1];
  if (!read(entry.lesson).includes('../' + entry.bench) || !simAct4.includes(`id="${section}"`) ||
      !reader.includes(`section: '${section}'`) || !entry.modules.every(name => reader.includes(name))) {
    throw new Error('Check the reader, simulator and source links for M' + entry.id);
  }
}
const simAct5 = read('bench/m18.html');
for (const entry of course.lessons.slice(17, 21)) {
  const section = entry.bench.split('#')[1];
  if (!read(entry.lesson).includes('../' + entry.bench) || !simAct5.includes(`id="${section}"`) ||
      !reader.includes(`section: '${section}'`) || !reader.includes(`benchFile: 'm18.html'`) ||
      !entry.modules.every(name => reader.includes(name))) {
    throw new Error('Check the reader, simulator and source links for M' + entry.id);
  }
}
for (const file of ['bench/m14.html', 'bench/m14.css', 'bench/m14.mjs', 'bench/m18.html', 'bench/m18.css', 'bench/m18.mjs', 'public/index.html', 'public/reader.mjs']) {
  if (/<style\b|\s(?:style|on\w+)\s*=\s*["']|<script\b(?![^>]*\bsrc=)|<script\b[^>]*>\s*[^<\s]/i.test(read(file))) {
    throw new Error('Inline content in ' + file);
  }
}
for (const sim of [simAct4, simAct5]) {
  equal(sim.match(/name="prediction" required/g)?.length, 4);
  equal(sim.match(/class="feedback" role="status" aria-live="polite"/g)?.length, 4);
}
pass('Act IV and Act V section links, source modules, prediction controls and external scripts agree');

const forbidden = /\b(?:cam|cad|3[- ]?d|cnc|manufactur\w*|machin(?:ing|ist|ery)|g[- ]?code|toolpaths?|spindles?|lathes?|mill(?:ing|ed)|feedrates?|workpieces?|toolheads?|stocks?|trad(?:e|es|er|ers|ing)|tickers?|brokers?|equities|futures|forex|financ(?:e|es|ial|ing)|securities|bank(?:ing|er)?|invest(?:ment|or)s?|portfolios?|dividends?|arbitrage|hedging|bearish|bullish|drawdowns?|profits?)\b/i;
const surfaces = ['README.md', 'AGENT-TRACK.md', 'course.json', 'lab.mjs', 'check.mjs', ...readdirSync(ROOT).filter(file => /^model.*\.mjs$/.test(file))];
for (const dir of ['lessons', 'bench', 'public', 'starter', 'workspace', 'reference', 'films', 'agent-track']) {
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
