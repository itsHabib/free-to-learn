import { deepStrictEqual } from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { after, test } from 'node:test';
import { analyze } from '../wasm-verifier.js';
import { lessons } from '../lessons.js';

const root = new URL('../', import.meta.url);
const types = ['i32', 'i64', 'f32', 'f64'];
let assertions = 0;

function equal(actual, expected, message) {
  assertions += 1;
  deepStrictEqual(actual, expected, message);
}

after(() => console.log(`Executed ${assertions} assertions in wasm-verifier.test.mjs`));

const op = (name, fields = {}) => ({ op: name, ...fields });
const constant = (type, value) => op(type + '.const', { value });
const i32 = value => constant('i32', value);
const br = depth => op('br', { depth });
const end = op('end');
const drop = op('drop');
const typesIn = frame => frame.stack.map(item => item.type);
const frameAt = (phase, pc) => phase.trace.find(frame => frame.pc === pc);
const run = (code, results = []) => analyze({ code, results });

test('branch establishes a polymorphic floor; runtime skips the add and the drop', () => {
  const { validation, runtime } = run([op('block'), br(0), op('i32.add'), drop, end]);
  equal(validation.ok, true);
  const branch = frameAt(validation, 1);
  equal(branch.stack, []);
  equal(branch.labels.at(-1).unreachable, true);
  equal(typesIn(frameAt(validation, 2)), ['i32']);
  equal(runtime.status, 'done');
  equal(runtime.trace.some(frame => [2, 3].includes(frame.pc)), false);
});

test('dead code cannot consume a value under the frame floor', () => {
  const result = run([constant('i64', 8), op('block'), i32(5), br(0), op('f64.add'), drop, end, drop]);
  equal(result.validation.ok, true);
  const branch = frameAt(result.validation, 3);
  equal(branch.labels.at(-1).height, 1);
  equal(typesIn(branch), ['i64']);
  equal(typesIn(frameAt(result.validation, 4)), ['i64', 'f64']);
  equal(result.runtime.status, 'done');
});

test('known concrete types still constrain a dead instruction', () => {
  const { validation, runtime } = run([op('unreachable'), constant('f64', 1), op('i32.add'), drop]);
  equal(validation.ok, false);
  equal(runtime.status, 'invalid');
});

test('unreachable traps when executed; return skips subsequent valid dead instructions', () => {
  const stopped = run([op('unreachable'), op('i32.add'), drop]);
  equal(stopped.validation.ok, true);
  equal(stopped.runtime.status, 'trap');
  const returned = run([i32(7), op('return'), op('f64.add'), drop], ['i32']);
  equal(returned.validation.ok, true);
  equal(returned.runtime.status, 'done');
  equal(returned.runtime.trace.some(frame => frame.op === 'f64.add'), false);
});

for (const type of types) {
  test(type + '.add checks both operand types, takes two values, and yields one', () => {
    const pair = [constant(type, 7), constant(type, 9)];
    const { validation, runtime } = run([...pair, op(type + '.add')], [type]);
    equal(validation.ok, true);
    equal(runtime.status, 'done');
    equal(typesIn(frameAt(validation, 2)), [type]);
    equal(Number(frameAt(runtime, 2).stack.at(-1).value), 16);
    equal(run([constant(type, 7), op(type + '.add')], [type]).validation.ok, false);
    for (const other of types.filter(candidate => candidate !== type)) {
      equal(run([constant(other, 7), constant(type, 9), op(type + '.add')], [type]).validation.ok, false);
      equal(run([constant(type, 7), constant(other, 9), op(type + '.add')], [type]).validation.ok, false);
    }
  });
}

test('integer arithmetic and f32 rounding keep their own precision', () => {
  const add = (type, left, right) => run([constant(type, left), constant(type, right), op(type + '.add')], [type]);
  equal(Number(frameAt(add('i32', -1, 1).runtime, 2).stack[0].value), 0);
  equal(BigInt(frameAt(add('i64', '9007199254740993', 2).runtime, 2).stack[0].value), 9007199254740995n);
  equal(frameAt(add('f32', 16777216, 1).runtime, 2).stack[0].value, 16777216);
  equal(frameAt(add('f64', 16777216, 1).runtime, 2).stack[0].value, 16777217);
});

test('block branches carry results; loop branches carry parameters', () => {
  const withResult = { results: ['i32'] };
  const missing = run([op('block', withResult), br(0), end], ['i32']);
  equal(missing.validation.ok, false);
  const block = run([op('block', withResult), i32(17), br(0), end], ['i32']);
  equal(block.validation.ok, true);
  equal(block.runtime.status, 'done');
  const loop = run([op('loop', withResult), br(0), end], ['i32']);
  equal(loop.validation.ok, true);
  equal(loop.runtime.status, 'limit');
  const missingParameter = run([i32(8), op('loop', { params: ['i32'] }), drop, br(0), end]);
  equal(missingParameter.validation.ok, false);
});

test('depth one exits the enclosing block with its declared result', () => {
  const { validation, runtime } = run([
    op('block', { results: ['i32'] }), op('block'), i32(21), br(1), end, i32(99), end,
  ], ['i32']);
  equal(validation.ok, true);
  equal(runtime.status, 'done');
  equal(runtime.trace.some(frame => frame.pc === 5), false);
  equal(frameAt(runtime, 3).stack.at(-1).value, 21);
});

test('fall-through br_if preserves carried values', () => {
  const { validation, runtime } = run([
    op('block', { results: ['i32'] }), i32(4), i32(0), op('br_if', { depth: 0 }),
    i32(5), op('i32.add'), end,
  ], ['i32']);
  equal(validation.ok, true);
  equal(typesIn(frameAt(validation, 3)), ['i32']);
  equal(frameAt(runtime, 5).stack.at(-1).value, 9);
});

test('if validates both arms and executes only the selected arm', () => {
  const choose = (condition, alternative = i32(9)) => run([
    i32(condition), op('if', { results: ['i32'] }), i32(3), op('else'), alternative, end,
  ], ['i32']);
  const yes = choose(1);
  const no = choose(0);
  equal(yes.validation.ok, true);
  equal(no.validation.ok, true);
  equal(yes.runtime.trace.some(frame => frame.pc === 4), false);
  equal(no.runtime.trace.some(frame => frame.pc === 2), false);
  equal(frameAt(yes.runtime, 2).stack.at(-1).value, 3);
  equal(frameAt(no.runtime, 4).stack.at(-1).value, 9);
  equal(choose(1, constant('f32', 9)).validation.ok, false);
});

test('bad label depth, bad nesting, unfinished blocks and leftover operands reject', () => {
  for (const code of [[br(1)], [op('else')], [op('block')], [op('block'), op('else'), end], [i32(1)]]) {
    equal(run(code).validation.ok, false);
  }
  equal(run([i32(1)], ['i64']).validation.ok, false);
  equal(run([i32(1), op('if', { results: ['i32'] }), i32(2), end], ['i32']).validation.ok, false);
});

function store(address, offset = 0, align = 4, value = 0x12345678) {
  return [i32(address), i32(value), op('i32.store', { offset, align })];
}

test('last four bytes of a 64 KiB page admit exactly one complete store', () => {
  const result = run([...store(65530, 2), i32(65532), op('i32.load')], ['i32']);
  equal(result.validation.ok, true);
  equal(result.runtime.status, 'done');
  equal(result.runtime.writes, 1);
  const frame = frameAt(result.runtime, 2);
  equal([frame.access.start, frame.access.end, frame.access.byteLength], [65532, 65536, 65536]);
  equal([...frame.bytes], [0, 0, 0, 0, 0x78, 0x56, 0x34, 0x12]);
  equal(frameAt(result.runtime, 4).stack.at(-1).value, 0x12345678);
});

test('the first bad byte stops the entire write, preserving previous bytes', () => {
  const result = run([...store(65532), ...store(65532, 1, 1, -1)]);
  equal(result.validation.ok, true);
  equal(result.runtime.status, 'trap');
  equal(result.runtime.writes, 1);
  const good = frameAt(result.runtime, 2);
  const bad = frameAt(result.runtime, 5);
  equal([bad.access.start, bad.access.end, bad.access.ok], [65533, 65537, false]);
  equal([...bad.bytes], [...good.bytes]);
  equal([...bad.bytes].slice(-4), [0x78, 0x56, 0x34, 0x12]);
});

test('address and offset add in widened arithmetic before the byte-length comparison', () => {
  for (const [address, offset, expectedStart] of [[-1, 1, 2 ** 32], [-2, 0, 2 ** 32 - 2], [9, 0xffffffff, 2 ** 32 + 8]]) {
    const result = run(store(address, offset));
    equal(result.validation.ok, true);
    equal(result.runtime.status, 'trap');
    equal(result.runtime.writes, 0);
    const { access, bytes } = frameAt(result.runtime, 2);
    equal([access.start, access.end], [expectedStart, expectedStart + 4]);
    equal([...bytes], Array(8).fill(0));
  }
  const badRead = run([i32(65535), op('i32.load')], ['i32']);
  equal(badRead.runtime.status, 'trap');
  equal(frameAt(badRead.runtime, 1).access.ok, false);
});

test('a valid alignment hint permits an unaligned address; invalid immediates reject before execution', () => {
  for (const align of [1, 2, 4]) equal(run(store(1, 0, align)).runtime.status, 'done');
  for (const align of [0, 3, 8]) equal(run(store(0, 0, align)).validation.ok, false);
  for (const offset of [-1, 0.5, 2 ** 32]) equal(run(store(0, offset)).validation.ok, false);
});

function indirect(slot, table, suffix = []) {
  const signature = { params: ['i32'], results: ['i32'] };
  return analyze({ table, results: ['i32'], code: [i32(31), i32(slot), op('call_indirect', signature), ...suffix] });
}

test('host imports run only after slot, signature and full program validation succeed', () => {
  const good = indirect(0, ['echo32']);
  equal(good.validation.ok, true);
  equal(good.runtime.status, 'done');
  equal(good.runtime.calls, 1);
  equal(frameAt(good.runtime, 2).stack.at(-1).value, 31);
  for (const [slot, table] of [[0, ['echo64']], [0, [null]], [1, ['echo32']], [-1, ['echo32']]]) {
    const result = indirect(slot, table);
    equal(result.validation.ok, true);
    equal(result.runtime.status, 'trap');
    equal(result.runtime.calls, 0);
  }
  const badTail = indirect(0, ['echo32'], [op('f64.add')]);
  equal(badTail.validation.ok, false);
  equal(badTail.runtime.status, 'invalid');
  equal(badTail.runtime.calls, 0);
});

test('each execution starts with clean, deterministic memory and trace snapshots', () => {
  const code = [...store(65532), i32(65532), op('i32.load')];
  const first = run(code, ['i32']);
  equal(run(code, ['i32']), first);
  equal([...frameAt(first.runtime, 0).bytes], Array(8).fill(0));
  equal(frameAt(run([i32(65532), op('i32.load')], ['i32']).runtime, 1).stack.at(-1).value, 0);
});

// One function with no parameters or results, one code body, zero locals.
// The byte sequences below are independent encodings of the same small programs.
function nativeAccepts(instructions) {
  const body = [0, ...instructions, 0x0b];
  return WebAssembly.validate(Uint8Array.from([
    0, 0x61, 0x73, 0x6d, 1, 0, 0, 0,
    1, 4, 1, 0x60, 0, 0,
    3, 2, 1, 0,
    10, body.length + 2, 1, body.length, ...body,
  ]));
}

test('native WebAssembly independently agrees on dead and reachable type checks', () => {
  const cases = [
    [[op('block'), br(0), op('i32.add'), drop, end], [0x02, 0x40, 0x0c, 0, 0x6a, 0x1a, 0x0b], true],
    [[op('i32.add'), drop], [0x6a, 0x1a], false],
    [[op('unreachable'), constant('i64', 1), op('i32.add'), drop], [0x00, 0x42, 1, 0x6a, 0x1a], false],
    [[op('block'), end, drop], [0x02, 0x40, 0x0b, 0x1a], false],
    [[op('return'), op('f32.add'), drop], [0x0f, 0x92, 0x1a], true],
  ];
  for (const [code, bytes, expected] of cases) {
    equal(nativeAccepts(bytes), expected);
    equal(run(code).validation.ok, expected);
  }
});

test('each lesson offers a prediction with one answer and a repair backed by a working program', () => {
  equal(lessons.length, 8);
  for (const lesson of lessons) {
    equal(lesson.choices.filter(choice => choice.correct).length, 1, lesson.title);
    equal(lesson.choices.length >= 2, true, lesson.title);
    equal(lesson.repairs.length >= 2, true, lesson.title);
    equal(lesson.repairs.filter(repair => repair.correct).length, 1, lesson.title);
    const repair = lesson.repairs.find(candidate => candidate.correct);
    equal(analyze(repair.program).runtime.status, 'done', lesson.title);
  }
});

test('opening lesson links the skipped add to a later, reachable store in one trace', () => {
  const { validation, runtime } = analyze(lessons[0].program);
  equal(validation.ok, true);
  const deadAdd = validation.trace.find(frame => frame.op === 'i32.add');
  equal(deadAdd.labels.at(-1).unreachable, true);
  equal(typesIn(deadAdd), ['i32']);
  equal(runtime.trace.some(frame => frame.pc === deadAdd.pc), false);
  equal([runtime.status, runtime.writes], ['trap', 0]);
  const stopped = runtime.trace.at(-1);
  equal(stopped.op, 'i32.store');
  equal([stopped.access.start, stopped.access.end, stopped.access.byteLength], [65533, 65537, 65536]);
  equal([...stopped.bytes], Array(8).fill(0));
});

test('unseen exam distinguishes a call failure, a partial repair, and a complete repair', () => {
  const exam = lessons[7];
  const original = analyze(exam.program);
  equal(original.validation.ok, true);
  equal([original.runtime.status, original.runtime.calls, original.runtime.writes], ['trap', 0, 0]);
  equal(original.runtime.trace.at(-1).op, 'call_indirect');
  const attempts = exam.repairs.map(repair => ({ correct: repair.correct, runtime: analyze(repair.program).runtime }));
  const partial = attempts.find(attempt => !attempt.correct && attempt.runtime.calls === 1).runtime;
  equal([partial.status, partial.writes], ['trap', 0]);
  equal(partial.trace.at(-1).access.end, 65537);
  const addressOnly = attempts.find(attempt => !attempt.correct && attempt.runtime.calls === 0).runtime;
  equal(addressOnly.status, 'trap');
  equal(addressOnly.trace.at(-1).op, 'call_indirect');
  const fixed = attempts.find(attempt => attempt.correct).runtime;
  equal([fixed.status, fixed.calls, fixed.writes], ['done', 1, 1]);
  const write = fixed.trace.find(frame => frame.op === 'i32.store');
  equal([write.access.start, write.access.end], [65532, 65536]);
  equal([...write.bytes], [0, 0, 0, 0, 42, 0, 0, 0]);
});

async function pages(dir) {
  const found = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
    const url = new URL(encodeURIComponent(entry.name) + (entry.isDirectory() ? '/' : ''), dir);
    if (entry.isDirectory()) found.push(...await pages(url));
    if (entry.isFile() && entry.name.endsWith('.html')) found.push(url);
  }
  return found;
}

test('offline pages load only local styles and external ES modules under CSP', async () => {
  const htmlPages = await pages(root);
  equal(htmlPages.some(file => file.href === new URL('index.html', root).href), true);
  const forbidden = [];
  let moduleEntries = 0;
  for (const file of htmlPages) {
    const source = (await readFile(file, 'utf8')).replace(/<!--[\s\S]*?-->/g, '');
    const tags = source.match(/<[a-z][\w:-]*(?:\s+(?:"[^"]*"|'[^']*'|[^'">])*)?\s*\/?>/gi) ?? [];
    for (const tag of tags) {
      const name = tag.match(/^<([\w:-]+)/)[1].toLowerCase();
      const attrs = new Map([...tag.slice(name.length + 1).matchAll(/\s+([^\s"'<>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)]
        .map(([, key, quoted, single, bare]) => [key.toLowerCase(), quoted ?? single ?? bare ?? '']));
      for (const attr of attrs.keys()) {
        if (attr === 'style' || /^on/i.test(attr)) forbidden.push([file.pathname, name, attr]);
      }
      if (name === 'style') forbidden.push([file.pathname, 'style element']);
      if (name === 'script') {
        moduleEntries++;
        if (attrs.get('type') !== 'module' || !attrs.get('src')) forbidden.push([file.pathname, 'non-external module']);
      }
      if (name === 'script' || (name === 'link' && attrs.get('rel') === 'stylesheet')) {
        const resource = new URL(attrs.get('src') ?? attrs.get('href') ?? '', file);
        if (!resource.href.startsWith(root.href)) forbidden.push([file.pathname, resource.href]);
        else await readFile(resource);
      }
    }
    for (const [, body] of source.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script\s*>/gi)) {
      if (body.trim()) forbidden.push([file.pathname, 'inline script text']);
    }
    if (!/http-equiv\s*=\s*["']Content-Security-Policy["']/i.test(source)) forbidden.push([file.pathname, 'no CSP']);
    if (/['"]unsafe-(?:inline|eval)['"]/i.test(source)) forbidden.push([file.pathname, 'unsafe CSP directive']);
  }
  equal(forbidden, []);
  equal(moduleEntries > 0, true);
  const styles = await readFile(new URL('styles.css', root), 'utf8');
  equal(/#FAF8F4\b/i.test(styles), true);
  equal(/#1C1917\b/i.test(styles), true);
});

test('a rejected add identifies its snapshot as the stack before rejection', () => {
  const result = analyze(lessons[1].program);
  const final = result.validation.trace.at(-1);
  equal(final.op, 'i32.add');
  equal(final.beforeRejection, true);
  equal(final.stack, [{type: 'i32'}]);
});
