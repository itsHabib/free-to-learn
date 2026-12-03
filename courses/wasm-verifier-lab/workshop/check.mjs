import { isDeepStrictEqual } from 'node:util';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const outcome = (args, value) => ({args, expected: {value}});
const error = (args, message) => ({args, expected: {error: message}});
const labels = [
  {kind: 'block', params: [], results: ['i32']},
  {kind: 'loop', params: ['f64'], results: ['i64']},
  {kind: 'if', params: ['f32'], results: []},
];
const ledger = (status, calls, writes) => ({status, calls, writes});
const change = {table: ['i64→i64', 'i32→i32'], slot: 0, signature: 'i32→i32', base: 65529, offset: 4, size: 65536};

// Inspect the stack after a successful pop. The lesson's take functions
// change the list in place, so they need no return value.
const trackStack = (rule, args) => {
  rule(...args);
  return args[0];
};

const lessons = [
  {name: 'fits', cases: [
    outcome([65532, 4, 65536], true), outcome([65533, 4, 65536], false),
    outcome([-1, 1, 8], false), outcome([0, 8, 8], true),
  ]},
  {name: 'take', inspect: trackStack, cases: [
    outcome([['f32', 'i64'], 'i64'], ['f32']), outcome([['f64'], 'f64'], []),
    error([[], 'i32'], 'underflow'), error([['i32'], 'f32'], 'type mismatch'),
  ]},
  {name: 'labelArgs', cases: [
    outcome([labels, 1], ['f64']), outcome([labels, 2], ['i32']),
    outcome([labels, 0], []), error([labels, 3], 'unknown label'),
    error([labels, -1], 'unknown label'), error([labels, 0.5], 'unknown label'),
  ]},
  {name: 'takeAtFloor', inspect: trackStack, cases: [
    outcome([['f32'], 'i32', {height: 1, unreachable: true}], ['f32']),
    error([['f32'], 'i32', {height: 1, unreachable: false}], 'underflow'),
    outcome([['f32', 'i32'], 'i32', {height: 1, unreachable: true}], ['f32']),
    error([['f32', 'f64'], 'i32', {height: 1, unreachable: true}], 'type mismatch'),
  ]},
  {name: 'fits32', cases: [
    outcome([65528, 4, 4, 65536], true), outcome([65528, 5, 4, 65536], false),
    outcome([-1, 1, 4, 65536], false), outcome([4, 4294967295, 1, 65536], false),
    outcome([-4, 0, 4, 4294967296], true),
  ]},
  {name: 'requireSlot', cases: [
    outcome([change.table, 1, 'i32→i32'], 'i32→i32'), error([change.table, 0, 'i32→i32'], 'wrong signature'),
    error([[null], 0, 'i32→i32'], 'missing function'), error([change.table, -1, 'i32→i32'], 'missing function'),
  ]},
  {name: 'agrees', cases: [
    outcome([[['f64', 'i32'], ['f64', 'i32']], ['f64', 'i32']], true),
    outcome([[['i32', 'f64'], ['f64', 'i32']], ['i32', 'f64']], false),
    outcome([[['i64'], ['i64', 'i64']], ['i64']], false),
    outcome([[[], []], []], true),
  ]},
  {name: 'audit', cases: [
    outcome([change], ledger('wrong signature', 0, 0)),
    outcome([{...change, slot: 1}], ledger('bounds', 1, 0)),
    outcome([{...change, slot: 1, offset: 3}], ledger('done', 1, 1)),
    outcome([{...change, slot: 2, offset: 3}], ledger('missing function', 0, 0)),
    outcome([{...change, slot: 1, base: -1, offset: 1}], ledger('bounds', 1, 0)),
  ]},
];

function runCases(rules, lesson, number) {
  const rule = rules[lesson.name];
  if (typeof rule !== 'function') {
    console.error('Missing exported function ' + lesson.name + '.');
    return false;
  }
  let passed = 0;
  for (const {args, expected} of lesson.cases) {
    let actual;
    try {
      const input = structuredClone(args);
      const value = lesson.inspect ? lesson.inspect(rule, input) : rule(...input);
      actual = {value};
    } catch (caught) {
      actual = {error: caught?.message ?? String(caught)};
    }
    if (isDeepStrictEqual(actual, expected)) {
      passed++;
    } else {
      console.error(lesson.name + '(' + args.map(arg => JSON.stringify(arg)).join(', ') + ')');
      console.error('  Expected', expected, '\n  Received', actual);
    }
  }
  console.log('Lesson ' + number + ' · ' + lesson.name + ' · ' + passed + '/' + lesson.cases.length + ' checks passed');
  return passed === lesson.cases.length;
}

async function main([selection, file, ...extra]) {
  if (extra.length || !(selection === '--all' || /^[1-8]$/.test(selection))) {
    console.error('Usage: node workshop/check.mjs <1–8 or --all> [./my-rules.mjs]');
    return 2;
  }
  const source = file ? pathToFileURL(resolve(file)) : new URL('./starter.mjs', import.meta.url);
  if (!file) console.log('Checking the starter. Make your copy with: cp workshop/starter.mjs my-rules.mjs');
  const rules = await import(source.href);
  let passed = true;
  for (const [index, lesson] of lessons.entries()) {
    const number = index + 1;
    if (selection !== '--all' && Number(selection) !== number) continue;
    if (!runCases(rules, lesson, number)) passed = false;
  }
  return passed ? 0 : 1;
}

try {
  process.exitCode = await main(process.argv.slice(2));
} catch (caught) {
  console.error('Could not check the rules:', caught.message);
  process.exitCode = 1;
}
