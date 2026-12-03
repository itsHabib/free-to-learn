// Regression tests for the wave-4 cold-read pass: a strict content-policy scan,
// code-wall limits, and the prose claims the fixes added, checked against the engine.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { analyze, colorGraph } from '../allocator-engine.js';
import { fixtures } from '../fixtures.js';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const browserFiles = ['index.html', 'lesson-notes.html', 'app.js', 'activities.js', 'lab-runtime.js'];
const sheets = Array.from({ length: 8 }, (_, i) => read('lessons/0' + (i + 1) + '.md'));

globalThis.AllocatorLab = await import('../allocator-engine.js');
await import('../activities.js');
const { lessons, runRuleCheck } = globalThis.Activities;

test('Browser files pass a static script-src/style-src self scan', () => {
  for (const html of ['index.html', 'lesson-notes.html']) {
    const source = read(html);
    const scripts = [...source.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
    for (const [, attrs, body] of scripts) {
      assert.match(attrs, /\bsrc="[^":]+\.js"/, html + ' loads only local script files');
      assert.equal(body.trim(), '', html + ' has no inline script body');
    }
    assert.doesNotMatch(source, /<style\b/i, html + ' has no <style> block');
    assert.doesNotMatch(source, /\sstyle\s*=/i, html + ' has no style attribute');
    assert.doesNotMatch(source, /\son[a-z]+\s*=/i, html + ' has no handler attribute');
    assert.doesNotMatch(source, /src="(?:data|javascript|https?):|href="(?:data|javascript):/i, html + ' loads only same-origin assets');
  }
  for (const file of browserFiles.filter((f) => f.endsWith('.js'))) {
    const source = read(file);
    assert.doesNotMatch(source, /style\s*=/i, file + ' builds no style attribute');
    assert.doesNotMatch(source, /\.style\b|cssText|insertRule/, file + ' sets no inline style');
    assert.doesNotMatch(source, /\son[a-z]+\s*=|\.on[a-z]+\s*=/, file + ' uses addEventListener only');
    assert.doesNotMatch(source, /\beval\(|new Function|setTimeout\(\s*['"`]|javascript:/, file + ' runs no string code');
    assert.doesNotMatch(source, /<script/i, file + ' injects no script tag');
  }
  assert.doesNotMatch(read('styles.css'), /@import|url\(\s*['"]?(?:https?|data):/i, 'styles load nothing remote');
  for (const tool of readdirSync(new URL('tools/', root)).filter((f) => f.startsWith('build-'))) {
    assert.doesNotMatch(read('tools/' + tool), /style=|<script>|\son[a-z]+=/i, tool + ' emits clean HTML');
  }
});

test('No teaching code block is longer than six lines', () => {
  sheets.forEach((sheet, i) => {
    for (const [, body] of sheet.matchAll(/```text\n([\s\S]*?)\n```/g)) {
      assert.ok(body.split('\n').length <= 6, 'lesson ' + (i + 1) + ' code block');
    }
  });
  const source = read('activities.js');
  const programs = [...source.matchAll(/(?:program:|const graphExercise =)\s*\n?\s*'([^']*)'/g)].map(
    (m) => m[1],
  );
  assert.ok(programs.length >= 3);
  for (const p of programs) assert.ok(p.split('\\n').length <= 6, p.slice(0, 30));
  const guide = /<pre>(entry[\s\S]*?)<\/pre>/.exec(read('app.js'))[1];
  assert.ok(guide.split('\\n').length <= 6, 'instruction guide example');
});

test('Terms flagged by the cold reader are defined in bold, and confusing phrases are gone', () => {
  const all = sheets.join('\n');
  for (const [n, term] of [
    [1, 'busy moment'],
    [1, 'spill'],
    [1, 'store'],
    [1, 'load'],
    [2, 'block'],
    [4, 'possible spill'],
    [5, 'score'],
    [6, 'crowded'],
    [7, 'evicts'],
    [7, 'static single assignment (SSA)'],
    [8, 'live range'],
  ]) {
    assert.ok(sheets[n - 1].includes('**' + term + '**'), 'lesson ' + n + ' defines ' + term);
  }
  const surfaces = all + read('app.js') + read('activities.js');
  for (const gone of [
    'MOV r1',
    'three slots for',
    'Live-range liveness',
    'Weight hot',
    'unseen loop',
    'entry sets',
    'Already joined',
    'busy points',
    'loses its place',
    'expired',
    'both versions of tag',
    'workbench\'s Program',
    'in a pile',
  ]) {
    assert.ok(!surfaces.includes(gone), 'removed: ' + gone);
  }
  assert.ok(sheets[5].includes('final = mov kept'), 'lesson 6 shows the second copy it mentions');
  assert.match(read('app.js'), /defaultViews = \['traffic',/, 'lesson 1 opens on memory traffic');
  assert.deepEqual(
    lessons[0].choices.map((c) => c.label.match(/\d+ trips/)[0]),
    ['2 trips', '4 trips', '6 trips'],
    'lesson 1 choices match the sheet question',
  );
});

test('Prose added by the fixes matches the engine', () => {
  const pairs = analyze(fixtures.simplify).edges.map((e) => e.join('-'));
  for (const pair of ['a-x', 'b-y', 'c-z']) assert.ok(!pairs.includes(pair), 'lesson 4 partner ' + pair);
  assert.equal(pairs.length, 12);

  const unweighted = analyze(fixtures.cost, { weighted: false });
  assert.deepEqual([unweighted.spills, unweighted.traffic.total], [['a'], 20], 'lesson 5 weighting off');

  const forced = analyze(fixtures.coalesce, { coalesce: 'force' });
  assert.deepEqual(forced.spills, ['a']);
  assert.deepEqual([forced.traffic.loads, forced.traffic.stores], [2, 2], 'lesson 6 two writes, two reads');
  const guarded = analyze(fixtures.coalesce, { coalesce: 'safe' });
  assert.deepEqual(
    guarded.moves.decisions.map((d) => d.dest + ':' + d.accepted),
    ['kept:false', 'final:true'],
  );

  const scan = analyze(fixtures.scan, { method: 'scan' });
  assert.deepEqual([scan.traffic.loads, scan.traffic.stores], [2, 2], 'lesson 7 two writes, two reads');
  assert.equal(scan.trace.find((e) => e.kind === 'evict')?.node, 'tag');
  const ssa = fixtures.scan
    .replace('tag = input\n  use tag', 'tag1 = input\n  use tag1')
    .replace('tag = input\n  return tag', 'tag2 = input\n  return tag2');
  assert.equal(analyze(ssa, { method: 'scan' }).traffic.total, 0, 'lesson 7 SSA names close the gap');
});

test('The shortened loop check still separates right and wrong backward passes', () => {
  const ok = runRuleCheck(globalThis.AllocatorLab, 'loop', 'all', 'subtract');
  assert.equal(ok.ok, true);
  assert.deepEqual(ok.actual, ['pace', 'receipt', 'seed']);
  assert.equal(runRuleCheck(globalThis.AllocatorLab, 'loop', 'common', 'subtract').ok, false);
  assert.equal(runRuleCheck(globalThis.AllocatorLab, 'loop', 'all', 'include').ok, false);
});

test('Held-out transfer T2: loop-depth weighting and degree pick the spill candidate', () => {
  const six = ['a', 'b', 'c', 'd', 'e', 'f'];
  const edges = [
    ...['a', 'b', 'c', 'd'].map((x) => ['m', x]),
    ...six.map((x) => ['n', x]),
    ...six.flatMap((x, i) => six.slice(0, i).map((y) => [x, y])),
  ];
  const nodes = ['m', 'n', ...six];
  const expensive = Object.fromEntries(six.map((x) => [x, 1000]));
  const weighted = colorGraph(nodes, edges, 4, { ...expensive, m: 2 * 100, n: 6 * 10 }).trace[0];
  assert.deepEqual([weighted.kind, weighted.node], ['potential', 'n']);
  const flat = colorGraph(nodes, edges, 4, { ...expensive, m: 2, n: 6 }).trace[0];
  assert.deepEqual([flat.kind, flat.node], ['potential', 'm']);
});

test('Held-out transfer T3: a four-by-four bipartite conflict graph needs a possible spill but spills nothing', () => {
  const P = ['p1', 'p2', 'p3', 'p4'],
    Q = ['q1', 'q2', 'q3', 'q4'];
  const result = colorGraph([...P, ...Q], P.flatMap((p) => Q.map((q) => [p, q])), 4);
  assert.equal(result.trace[0].kind, 'potential');
  assert.deepEqual(result.spills, []);
  assert.equal(new Set(Object.values(result.colors)).size, 2);
});

test('Held-out transfer T4: weighted coloring already spills the sleeping value; a split saves one more trip', () => {
  const program =
    'start [0] -> work\n  id = input\nwork [2] -> work, after\n  p = input\n  q = input\n  r = input\n  s = input\n  use p q r s\nafter [0] ->\n  use id\n  return id';
  const plain = analyze(program);
  assert.deepEqual([plain.spills, plain.traffic.total], [['id'], 3]);
  const split = analyze(program, { split: { variable: 'id', block: 'work', after: 'start', before: 'after' } });
  assert.deepEqual([split.spills, split.traffic.total], [[], 2]);
});

test('Held-out transfer T5: a full scan evicts the active interval that ends last', async () => {
  const { linearScan } = await import('../allocator-engine.js');
  const spans = [['a', 0, 20], ['b', 1, 6], ['c', 2, 7], ['d', 3, 8], ['e', 4, 5]].map(
    ([node, start, end]) => ({ node, start, end }),
  );
  assert.deepEqual(linearScan(spans, 4).spills, ['a']);
});
